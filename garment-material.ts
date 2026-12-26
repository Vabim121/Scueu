import * as THREE from "three";
import type { GarmentTextureSet } from "./garment-textures";

let weaveTexture: THREE.CanvasTexture | undefined;

function getWeaveTexture() {
  if (weaveTexture) return weaveTexture;
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Не удалось создать фактуру ткани");
  const image = context.createImageData(128, 128);
  for (let y = 0; y < 128; y += 1) {
    for (let x = 0; x < 128; x += 1) {
      const index = (y * 128 + x) * 4;
      const value = 128 + Math.sin(x * 2.7 + y * 1.3) * 18 + Math.sin(y * 3.1 - x * 0.7) * 12 + ((x + y) % 4) * 4;
      image.data[index] = value;
      image.data[index + 1] = value;
      image.data[index + 2] = value;
      image.data[index + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  weaveTexture = new THREE.CanvasTexture(canvas);
  weaveTexture.wrapS = THREE.RepeatWrapping;
  weaveTexture.wrapT = THREE.RepeatWrapping;
  weaveTexture.repeat.set(12, 12);
  weaveTexture.colorSpace = THREE.NoColorSpace;
  return weaveTexture;
}

export function createGarmentMaterial(hex: string, textures: GarmentTextureSet) {
  const fabricColor = new THREE.Color(hex);
  const lightness = fabricColor.getHSL({ h: 0, s: 0, l: 0 }).l;
  const material = new THREE.MeshPhysicalMaterial({
    color: fabricColor,
    roughness: 0.88,
    metalness: 0,
    sheen: 0.38,
    sheenColor: new THREE.Color("#DCE7F0"),
    sheenRoughness: 0.76,
    bumpMap: getWeaveTexture(),
    bumpScale: 0.018,
    side: THREE.DoubleSide,
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.frontPrint = { value: textures.front };
    shader.uniforms.backPrint = { value: textures.back };
    shader.uniforms.innerShade = { value: lightness < 0.25 ? 0.72 : 0.48 };
    shader.vertexShader = `
      varying vec3 vGarmentLocalPosition;
      varying vec3 vGarmentLocalNormal;
    ${shader.vertexShader}`;
    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
       vGarmentLocalPosition = position;
       vGarmentLocalNormal = normal;`,
    );
    shader.fragmentShader = `
      uniform sampler2D frontPrint;
      uniform sampler2D backPrint;
      uniform float innerShade;
      varying vec3 vGarmentLocalPosition;
      varying vec3 vGarmentLocalNormal;
    ${shader.fragmentShader}`;
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <color_fragment>",
      `#include <color_fragment>
       vec3 garmentNormal = normalize(vGarmentLocalNormal);
       float frontFace = step(0.0, garmentNormal.z);
       float projectedX = vGarmentLocalPosition.x / 3.2 + 0.5;
       vec2 printUv = vec2(mix(1.0 - projectedX, projectedX, frontFace), 0.5 + vGarmentLocalPosition.y / 4.0);
       vec4 frontArtwork = texture2D(frontPrint, printUv);
       vec4 backArtwork = texture2D(backPrint, printUv);
       vec4 artwork = mix(backArtwork, frontArtwork, frontFace);
       float projection = smoothstep(0.06, 0.34, abs(garmentNormal.z));
       float inside = step(0.0, printUv.x) * step(printUv.x, 1.0) * step(0.0, printUv.y) * step(printUv.y, 1.0);
       diffuseColor.rgb = mix(diffuseColor.rgb, artwork.rgb, artwork.a * projection * inside);
       if (!gl_FrontFacing) diffuseColor.rgb *= innerShade;`,
    );
  };
  material.customProgramCacheKey = () => "custom-lab-garment-projection-v3";
  return material;
}
