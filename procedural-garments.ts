import * as THREE from "three";
import type { ProductId } from "@/lib/types";

type Ring = { y: number; rx: number; rz: number; cx?: number; cz?: number };
type TubeOptions = { radiusStart: number; radiusEnd: number; depth?: number; wrinkles?: number; ribbed?: boolean };

function geometryFromGrid(positions: number[], uvs: number[], indices: number[]) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

function loftBody(rings: Ring[], radial = 64, steps = 5, wrinkle = 0.012, scoop = 0, crotch = 0) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const rows = (rings.length - 1) * steps;
  for (let row = 0; row <= rows; row += 1) {
    const scaled = row / steps;
    const index = Math.min(rings.length - 2, Math.floor(scaled));
    const t = scaled - index;
    const a = rings[index];
    const b = rings[index + 1];
    const y = THREE.MathUtils.lerp(a.y, b.y, t);
    const rx = THREE.MathUtils.lerp(a.rx, b.rx, t);
    const rz = THREE.MathUtils.lerp(a.rz, b.rz, t);
    const cx = THREE.MathUtils.lerp(a.cx ?? 0, b.cx ?? 0, t);
    const cz = THREE.MathUtils.lerp(a.cz ?? 0, b.cz ?? 0, t);
    for (let column = 0; column <= radial; column += 1) {
      const angle = (column / radial) * Math.PI * 2;
      const fold = wrinkle * (Math.sin(angle * 7 + y * 8) + Math.sin(angle * 11 - y * 5) * 0.45);
      positions.push(cx + (rx + fold) * Math.cos(angle), y - scoop * Math.max(0, Math.sin(angle)) * (row / rows) ** 8 + crotch * (1 - row / rows) ** 8 * (1 - Math.abs(Math.cos(angle))) + fold * 0.45 * Math.sin(angle * 3), cz + (rz + fold * 0.8) * Math.sin(angle));
      uvs.push(column / radial, row / rows);
    }
  }
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < radial; column += 1) {
      const a = row * (radial + 1) + column;
      const b = a + 1;
      const c = a + radial + 1;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  return geometryFromGrid(positions, uvs, indices);
}

function tubeAlong(points: THREE.Vector3[], options: TubeOptions, radial = 40, segments = 42) {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(segments, false);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let segment = 0; segment <= segments; segment += 1) {
    const t = segment / segments;
    const center = curve.getPointAt(t);
    const baseRadius = THREE.MathUtils.lerp(options.radiusStart, options.radiusEnd, t);
    const rib = options.ribbed ? 1 + Math.sin(t * Math.PI * 36) * 0.035 : 1;
    for (let column = 0; column <= radial; column += 1) {
      const angle = (column / radial) * Math.PI * 2;
      const cloth = (options.wrinkles ?? 0) * (Math.sin(t * 35 + angle * 4) + Math.sin(t * 19 - angle * 7) * 0.45);
      const radius = (baseRadius + cloth) * rib;
      const normal = frames.normals[segment];
      const binormal = frames.binormals[segment];
      const point = center.clone()
        .addScaledVector(normal, Math.cos(angle) * radius)
        .addScaledVector(binormal, Math.sin(angle) * radius * (options.depth ?? 0.82));
      positions.push(point.x, point.y, point.z);
      uvs.push(column / radial, t);
    }
  }
  for (let segment = 0; segment < segments; segment += 1) {
    for (let column = 0; column < radial; column += 1) {
      const a = segment * (radial + 1) + column;
      const b = a + 1;
      const c = a + radial + 1;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }
  return geometryFromGrid(positions, uvs, indices);
}

function seam(points: THREE.Vector3[], radius = 0.018, closed = false) {
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, closed), Math.max(24, points.length * 4), radius, 10, closed);
}

function ellipseSeam(rx: number, rz: number, y: number, radius: number, centerZ = 0, scoop = 0) {
  const points: THREE.Vector3[] = [];
  for (let index = 0; index < 48; index += 1) {
    const angle = (index / 48) * Math.PI * 2;
    points.push(new THREE.Vector3(Math.cos(angle) * rx, y - scoop * Math.max(0, Math.sin(angle)), centerZ + Math.sin(angle) * rz));
  }
  return seam(points, radius, true);
}

function pocketGeometry() {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const columns = 28;
  const rows = 18;
  for (let row = 0; row <= rows; row += 1) {
    const v = row / rows;
    const y = -0.94 + v * 0.58;
    const width = 1.2 - v * 0.18;
    for (let column = 0; column <= columns; column += 1) {
      const u = column / columns;
      const x = (u - 0.5) * width;
      const z = 0.345 * Math.sqrt(Math.max(0.1, 1 - (x / 0.88) ** 2)) + 0.035 + Math.sin(u * Math.PI) * 0.018;
      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const a = row * (columns + 1) + column;
      const b = a + 1;
      const c = a + columns + 1;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  return geometryFromGrid(positions, uvs, indices);
}

function hoodGeometry() {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const radial = 64;
  const rows = 24;
  for (let row = 0; row <= rows; row += 1) {
    const v = row / rows;
    for (let column = 0; column <= radial; column += 1) {
      const u = column / radial;
      const angle = u * Math.PI * 2;
      const taper = 1 - v * 0.78;
      const x = Math.cos(angle) * 0.47 * taper;
      const y = 1.39 + Math.sin(angle) * 0.49 * (1 - v * 0.72) + v * 0.02;
      const z = 0.09 - v * 0.62 + Math.cos(angle) * 0.045 * (1 - v);
      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < radial; column += 1) {
      const a = row * (radial + 1) + column;
      const b = a + 1;
      const c = a + radial + 1;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }
  return geometryFromGrid(positions, uvs, indices);
}

function tshirt() {
  const geometries: THREE.BufferGeometry[] = [];
  geometries.push(loftBody([
    { y: -1.52, rx: 0.84, rz: 0.25 }, { y: -1.4, rx: 0.85, rz: 0.28 },
    { y: -0.65, rx: 0.8, rz: 0.32 }, { y: 0.25, rx: 0.78, rz: 0.35 },
    { y: 0.78, rx: 0.88, rz: 0.34 }, { y: 1.03, rx: 0.82, rz: 0.28 },
    { y: 1.2, rx: 0.55, rz: 0.22 }, { y: 1.29, rx: 0.31, rz: 0.18 },
  ], 72, 6, 0.009, 0.13));
  geometries.push(ellipseSeam(0.85, 0.26, -1.5, 0.026));
  geometries.push(ellipseSeam(0.32, 0.19, 1.29, 0.034, 0, 0.13));
  for (const direction of [-1, 1]) {
    const shoulder = new THREE.Vector3(direction * 0.66, 0.86, 0);
    const elbow = new THREE.Vector3(direction * 1.1, 0.63, 0.015);
    const cuff = new THREE.Vector3(direction * 1.38, 0.36, 0.035);
    geometries.push(tubeAlong([shoulder, elbow, cuff], { radiusStart: 0.3, radiusEnd: 0.23, depth: 0.82, wrinkles: 0.007 }));
    const cuffEnd = cuff.clone().add(new THREE.Vector3(direction * 0.055, -0.065, 0.005));
    geometries.push(tubeAlong([cuff.clone().lerp(cuffEnd, 0.55), cuffEnd], { radiusStart: 0.235, radiusEnd: 0.23, depth: 0.82, ribbed: true }, 40, 8));
  }
  return { geometries, scale: 1.2 };
}

function hoodie() {
  const geometries: THREE.BufferGeometry[] = [];
  geometries.push(loftBody([
    { y: -1.5, rx: 0.89, rz: 0.3 }, { y: -1.35, rx: 0.91, rz: 0.35 },
    { y: -0.55, rx: 0.88, rz: 0.38 }, { y: 0.3, rx: 0.86, rz: 0.39 },
    { y: 0.82, rx: 0.94, rz: 0.36 }, { y: 1.08, rx: 0.78, rz: 0.3 },
    { y: 1.25, rx: 0.38, rz: 0.23 },
  ], 72, 6, 0.011));
  geometries.push(ellipseSeam(0.9, 0.31, -1.48, 0.035));
  geometries.push(ellipseSeam(0.39, 0.24, 1.24, 0.045));
  geometries.push(hoodGeometry());
  const hoodRim: THREE.Vector3[] = [];
  for (let index = 0; index < 64; index += 1) {
    const angle = (index / 64) * Math.PI * 2;
    hoodRim.push(new THREE.Vector3(Math.cos(angle) * 0.47, 1.39 + Math.sin(angle) * 0.49, 0.09 + Math.cos(angle) * 0.045));
  }
  geometries.push(seam(hoodRim, 0.028, true));
  geometries.push(pocketGeometry());
  const pocketEdge = [
    new THREE.Vector3(-0.6, -0.94, 0.29), new THREE.Vector3(-0.52, -0.36, 0.36),
    new THREE.Vector3(0.52, -0.36, 0.36), new THREE.Vector3(0.6, -0.94, 0.29),
  ];
  geometries.push(seam(pocketEdge, 0.014));
  for (const direction of [-1, 1]) {
    const points = [
      new THREE.Vector3(direction * 0.62, 0.82, 0),
      new THREE.Vector3(direction * 1.0, 0.38, 0.015),
      new THREE.Vector3(direction * 1.18, -0.35, 0.02),
      new THREE.Vector3(direction * 1.08, -1.24, 0.045),
    ];
    geometries.push(tubeAlong(points, { radiusStart: 0.31, radiusEnd: 0.19, depth: 0.88, wrinkles: 0.012 }));
    const cuffStart = points[points.length - 1];
    const cuffEnd = cuffStart.clone().add(new THREE.Vector3(-direction * 0.025, -0.25, 0.01));
    geometries.push(tubeAlong([cuffStart, cuffEnd], { radiusStart: 0.205, radiusEnd: 0.18, depth: 0.86, ribbed: true }, 40, 12));
    const string = [
      new THREE.Vector3(direction * 0.13, 1.21, 0.25),
      new THREE.Vector3(direction * 0.16, 0.95, 0.39),
      new THREE.Vector3(direction * 0.14, 0.65, 0.4),
    ];
    geometries.push(seam(string, 0.013));
  }
  return { geometries, scale: 1.05 };
}

function joggers() {
  const geometries: THREE.BufferGeometry[] = [];
  geometries.push(loftBody([
    { y: 0.8, rx: 0.53, rz: 0.27 }, { y: 1.0, rx: 0.62, rz: 0.31 },
    { y: 1.3, rx: 0.65, rz: 0.32 }, { y: 1.52, rx: 0.61, rz: 0.28 },
  ], 64, 7, 0.01, 0, 0.26));
  geometries.push(ellipseSeam(0.62, 0.29, 1.49, 0.03));
  geometries.push(loftBody([
    { y: 1.43, rx: 0.63, rz: 0.295 }, { y: 1.58, rx: 0.61, rz: 0.28 },
  ], 64, 10, 0.009));
  for (const direction of [-1, 1]) {
    const hip = new THREE.Vector3(direction * 0.34, 0.96, 0);
    const thigh = new THREE.Vector3(direction * 0.41, 0.15, 0.01);
    const knee = new THREE.Vector3(direction * 0.43, -0.62, 0.035);
    const ankle = new THREE.Vector3(direction * 0.42, -1.48, 0.02);
    geometries.push(tubeAlong([hip, thigh, knee, ankle], { radiusStart: 0.31, radiusEnd: 0.19, depth: 0.9, wrinkles: 0.012 }, 48, 58));
    const cuff = ankle.clone().add(new THREE.Vector3(0, -0.27, 0));
    geometries.push(tubeAlong([ankle, cuff], { radiusStart: 0.205, radiusEnd: 0.185, depth: 0.88, ribbed: true }, 40, 14));
    const pocket = [
      new THREE.Vector3(direction * 0.49, 1.35, 0.22),
      new THREE.Vector3(direction * 0.42, 1.12, 0.29),
      new THREE.Vector3(direction * 0.34, 0.84, 0.28),
    ];
    geometries.push(seam(pocket, 0.012));
    const string = [
      new THREE.Vector3(direction * 0.075, 1.48, 0.29),
      new THREE.Vector3(direction * 0.09, 1.23, 0.34),
      new THREE.Vector3(direction * 0.1, 0.96, 0.32),
    ];
    geometries.push(seam(string, 0.012));
  }
  return { geometries, scale: 1.1 };
}

export function createProceduralGarment(productId: ProductId) {
  if (productId === "hoodie") return hoodie();
  if (productId === "joggers") return joggers();
  return tshirt();
}
