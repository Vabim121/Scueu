import { getColor, getProduct } from "./catalog";
import type { DesignSnapshot, Side } from "./types";
import { recolorFabricContext } from "./fabric-color";

function load(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Браузер не разрешил экспорт удалённого фото"));
    image.src = src;
  });
}

export async function exportDesignPng(design: DesignSnapshot, side: Side) {
  const product = getProduct(design.productId);
  const color = getColor(design.productId, design.colorId);
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 1500;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Экспорт не поддерживается браузером");
  const photo = await load(product.photos[side]);
  const cover = Math.max(canvas.width / photo.naturalWidth, canvas.height / photo.naturalHeight);
  const width = photo.naturalWidth * cover;
  const height = photo.naturalHeight * cover;
  context.drawImage(photo, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
  if (color.id !== "white") recolorFabricContext(context, color.hex, canvas.width, canvas.height);
  const layers = await Promise.all(design.prints.filter((layer) => layer.side === side).map(async (layer) => {
    const asset = design.assets.find((item) => item.id === layer.assetId);
    return asset ? { layer, asset, image: await load(asset.src) } : null;
  }));
  for (const item of layers) {
    if (!item) continue;
    const printWidth = (item.layer.width / 100) * canvas.width;
    const printHeight = printWidth * item.asset.height / item.asset.width;
    context.save(); context.globalAlpha = item.layer.opacity;
    context.translate(item.layer.x * 12, item.layer.y * 15); context.rotate(item.layer.rotation * Math.PI / 180);
    context.drawImage(item.image, -printWidth / 2, -printHeight / 2, printWidth, printHeight); context.restore();
  }
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error("Не удалось сформировать PNG")), "image/png"));
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url; anchor.download = `custom-lab-${design.productId}-${side}.png`; anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}
