import type { Point, PrintAsset, PrintLayer, ProductId } from "./types";
import { getProduct } from "./catalog";
import { clamp } from "./utils";

export const STAGE_ASPECT = 0.8;

export function pointInPolygon(point: Point, polygon: Point[]) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i];
    const b = polygon[j];
    const intersects =
      a.y > point.y !== b.y > point.y &&
      point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y || 0.0001) + a.x;
    if (intersects) inside = !inside;
  }
  return inside;
}

export function layerPoints(layer: PrintLayer, asset?: PrintAsset): Point[] {
  const ratio = asset ? asset.height / asset.width : 1;
  const halfW = layer.width / 2;
  const halfH = (layer.width * STAGE_ASPECT * ratio) / 2;
  const angle = (layer.rotation * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const local = [
    { x: -halfW, y: -halfH },
    { x: halfW, y: -halfH },
    { x: halfW, y: halfH },
    { x: -halfW, y: halfH },
  ];
  const corners = local.map((point) => ({
    x: layer.x + point.x * cos - point.y * sin,
    y: layer.y + point.x * sin + point.y * cos,
  }));
  const edgeMidpoints = corners.map((point, index) => {
    const next = corners[(index + 1) % corners.length];
    return { x: (point.x + next.x) / 2, y: (point.y + next.y) / 2 };
  });
  return [...corners, ...edgeMidpoints, { x: layer.x, y: layer.y }];
}

export function isLayerInside(layer: PrintLayer, asset: PrintAsset | undefined, productId: ProductId) {
  const polygon = getProduct(productId).silhouette;
  return layerPoints(layer, asset).every((point) => pointInPolygon(point, polygon));
}

/** Keeps the last valid transform when a drag, resize or rotation crosses the silhouette. */
export function constrainLayer(
  current: PrintLayer,
  candidate: PrintLayer,
  asset: PrintAsset | undefined,
  productId: ProductId,
): PrintLayer {
  const safe = {
    ...candidate,
    width: clamp(candidate.width, 6, 72),
    x: clamp(candidate.x, 0, 100),
    y: clamp(candidate.y, 0, 100),
    rotation: ((candidate.rotation + 180) % 360 + 360) % 360 - 180,
  };
  if (isLayerInside(safe, asset, productId)) return safe;
  if (!isLayerInside(current, asset, productId)) return fitLayer(safe, asset, productId);

  let low = 0;
  let high = 1;
  for (let i = 0; i < 18; i += 1) {
    const t = (low + high) / 2;
    const test = {
      ...safe,
      x: current.x + (safe.x - current.x) * t,
      y: current.y + (safe.y - current.y) * t,
      width: current.width + (safe.width - current.width) * t,
      rotation: current.rotation + (safe.rotation - current.rotation) * t,
    };
    if (isLayerInside(test, asset, productId)) low = t;
    else high = t;
  }
  return {
    ...safe,
    x: current.x + (safe.x - current.x) * low,
    y: current.y + (safe.y - current.y) * low,
    width: current.width + (safe.width - current.width) * low,
    rotation: current.rotation + (safe.rotation - current.rotation) * low,
  };
}

export function fitLayer(layer: PrintLayer, asset: PrintAsset | undefined, productId: ProductId): PrintLayer {
  const product = getProduct(productId);
  const defaultY = productId === "joggers" ? 43 : 43;
  const defaultX = productId === "joggers" ? 37 : 50;
  const centered = { ...layer, x: defaultX, y: defaultY };
  for (let width = Math.min(layer.width, 45); width >= 6; width -= 1) {
    const test = { ...centered, width };
    if (isLayerInside(test, asset, productId)) return test;
  }
  const xs = product.silhouette.map((point) => point.x);
  const ys = product.silhouette.map((point) => point.y);
  return {
    ...layer,
    x: productId === "joggers" ? 37 : (Math.min(...xs) + Math.max(...xs)) / 2,
    y: productId === "joggers" ? 43 : (Math.min(...ys) + Math.max(...ys)) / 2,
    width: 6,
  };
}

export const silhouetteClipPath = (points: Point[]) =>
  `polygon(${points.map((point) => `${point.x}% ${point.y}%`).join(", ")})`;
