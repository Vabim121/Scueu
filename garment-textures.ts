import * as THREE from "three";
import type { GarmentColor, Product } from "@/lib/catalog";
import type { PrintAsset, PrintLayer, Side } from "@/lib/types";

const WIDTH = 1024;
const HEIGHT = 1280;
const imageCache = new Map<string, Promise<HTMLImageElement>>();

function loadImage(src: string) {
  const cached = imageCache.get(src);
  if (cached) return cached;
  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Не удалось загрузить изображение принта"));
    image.src = src;
  });
  imageCache.set(src, promise);
  promise.catch(() => imageCache.delete(src));
  return promise;
}

async function composePrintSide(side: Side, prints: PrintLayer[], assets: PrintAsset[]) {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d", { alpha: true });
  if (!context) throw new Error("Canvas 2D недоступен");
  context.clearRect(0, 0, WIDTH, HEIGHT);
  const visible = prints.filter((layer) => layer.side === side);
  const images = await Promise.all(visible.map(async (layer) => {
    const asset = assets.find((item) => item.id === layer.assetId);
    return asset ? { layer, asset, image: await loadImage(asset.src) } : null;
  }));
  for (const item of images) {
    if (!item) continue;
    const width = (item.layer.width / 100) * WIDTH;
    const height = width * item.asset.height / item.asset.width;
    context.save();
    context.globalAlpha = item.layer.opacity;
    context.translate((item.layer.x / 100) * WIDTH, (item.layer.y / 100) * HEIGHT);
    context.rotate(item.layer.rotation * Math.PI / 180);
    context.drawImage(item.image, -width / 2, -height / 2, width, height);
    context.restore();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
}

export async function createGarmentTextureSet(_product: Product, _color: GarmentColor, prints: PrintLayer[], assets: PrintAsset[]) {
  const [front, back] = await Promise.all([
    composePrintSide("front", prints, assets),
    composePrintSide("back", prints, assets),
  ]);
  return { front, back };
}

export type GarmentTextureSet = Awaited<ReturnType<typeof createGarmentTextureSet>>;

export function disposeTextureSet(textures?: GarmentTextureSet) {
  textures?.front.dispose();
  textures?.back.dispose();
}
