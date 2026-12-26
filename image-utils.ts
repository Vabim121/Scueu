import type { PrintAsset } from "./types";
import { uid } from "./utils";

export const MAX_FILE_SIZE = 15 * 1024 * 1024;
export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function validateImageFile(file: File) {
  if (!ACCEPTED_TYPES.includes(file.type)) return "Нужен файл JPG, PNG или WebP.";
  if (file.size > MAX_FILE_SIZE) return "Файл больше 15 МБ. Сожмите изображение и попробуйте снова.";
  return null;
}

async function bitmapToSource(bitmap: ImageBitmap, maxSide = 1800, format: "image/webp" | "image/png" = "image/webp") {
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas недоступен в этом браузере");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return {
    src: canvas.toDataURL(format, 0.9),
    width: bitmap.width,
    height: bitmap.height,
  };
}

export async function fileToAsset(file: File): Promise<PrintAsset> {
  const error = validateImageFile(file);
  if (error) throw new Error(error);
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("Не удалось прочитать изображение. Проверьте файл.");
  }
  const lowResolution = Math.max(bitmap.width, bitmap.height) < 1500;
  const source = await bitmapToSource(bitmap);
  bitmap.close();
  return {
    id: uid("asset"),
    name: file.name.replace(/\.[^.]+$/, "").slice(0, 80) || "Принт",
    src: source.src,
    originalSrc: source.src,
    width: source.width,
    height: source.height,
    lowResolution,
    backgroundRemoved: false,
  };
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Не удалось загрузить изображение для обработки"));
    image.src = src;
  });
}

export type TransformOptions = {
  zoom: number;
  rotation: number;
  offsetX: number;
  offsetY: number;
};

export async function transformAsset(asset: PrintAsset, options: TransformOptions): Promise<PrintAsset> {
  const image = await loadImage(asset.src);
  const scaleDown = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scaleDown));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scaleDown));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas недоступен");
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.translate(canvas.width / 2 + (options.offsetX / 100) * canvas.width, canvas.height / 2 + (options.offsetY / 100) * canvas.height);
  context.rotate((options.rotation * Math.PI) / 180);
  const cover = Math.max(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight) * options.zoom;
  context.scale(cover, cover);
  context.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2);
  return {
    ...asset,
    src: asset.backgroundRemoved ? canvas.toDataURL("image/png") : canvas.toDataURL("image/webp", 0.92),
    width: canvas.width,
    height: canvas.height,
  };
}

export async function removeImageBackground(
  asset: PrintAsset,
  onProgress?: (key: string, current: number, total: number) => void,
): Promise<PrintAsset> {
  const { removeBackground } = await import("@imgly/background-removal");
  const response = await fetch(asset.src);
  const input = await response.blob();
  let result: Blob;
  try {
    result = await removeBackground(input, {
      output: { format: "image/png", quality: 1 },
      progress: onProgress,
    });
  } catch {
    throw new Error("Не удалось скачать модель или обработать фото. Проверьте сеть — исходник сохранён.");
  }
  const bitmap = await createImageBitmap(result);
  const source = await bitmapToSource(bitmap, 1800, "image/png");
  bitmap.close();
  return {
    ...asset,
    src: source.src,
    width: source.width,
    height: source.height,
    backgroundRemoved: true,
  };
}

export async function restoreAssetBackground(asset: PrintAsset): Promise<PrintAsset> {
  const image = await loadImage(asset.originalSrc);
  return {
    ...asset,
    src: asset.originalSrc,
    width: image.naturalWidth,
    height: image.naturalHeight,
    backgroundRemoved: false,
  };
}

export async function createTextAsset(text: string, color: string, font: "sans" | "display" | "mono"): Promise<PrintAsset> {
  const value = text.trim().slice(0, 48);
  if (!value) throw new Error("Введите текст для принта");
  await document.fonts.ready;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas недоступен");
  const family = font === "mono" ? "monospace" : font === "display" ? "Manrope, sans-serif" : "Inter, sans-serif";
  context.font = `800 150px ${family}`;
  const metrics = context.measureText(value);
  canvas.width = Math.ceil(metrics.width + 48);
  canvas.height = 220;
  const output = canvas.getContext("2d");
  if (!output) throw new Error("Canvas недоступен");
  output.font = `800 150px ${family}`;
  output.textAlign = "center";
  output.textBaseline = "middle";
  output.fillStyle = color;
  output.fillText(value, canvas.width / 2, canvas.height / 2 + 4);
  return {
    id: uid("text"),
    name: value,
    src: canvas.toDataURL("image/png"),
    originalSrc: canvas.toDataURL("image/png"),
    width: canvas.width,
    height: canvas.height,
    lowResolution: false,
    backgroundRemoved: true,
  };
}
