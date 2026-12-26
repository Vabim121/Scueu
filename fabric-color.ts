const variantCache = new Map<string, Promise<string>>();

function hexRgb(hex: string) {
  const value = hex.replace("#", "");
  const normalized = value.length === 3 ? value.split("").map((part) => part + part).join("") : value;
  return [0, 2, 4].map((offset) => Number.parseInt(normalized.slice(offset, offset + 2), 16));
}

/** One sRGB recolor algorithm for 2D, WebGL textures and exported production previews. */
export function recolorFabricPixels(pixels: Uint8ClampedArray, hex: string) {
  const [red, green, blue] = hexRgb(hex);
  const darkFabric = (red + green + blue) / 3 < 70;
  for (let index = 0; index < pixels.length; index += 4) {
    const sourceRed = pixels[index];
    const sourceGreen = pixels[index + 1];
    const sourceBlue = pixels[index + 2];
    const luminance = (sourceRed * 0.2126 + sourceGreen * 0.7152 + sourceBlue * 0.0722) / 255;
    if (luminance < 0.025 && Math.max(sourceRed, sourceGreen, sourceBlue) < 12) {
      pixels[index] = 0;
      pixels[index + 1] = 0;
      pixels[index + 2] = 0;
      continue;
    }
    const factor = luminance / 0.9;
    const sheen = Math.max(0, luminance - 0.74) * (darkFabric ? 72 : 48);
    const lift = darkFabric ? 5 : 0;
    pixels[index] = Math.min(255, red * factor + sheen + lift);
    pixels[index + 1] = Math.min(255, green * factor + sheen + lift);
    pixels[index + 2] = Math.min(255, blue * factor + sheen + lift);
  }
}

export function recolorFabricContext(context: CanvasRenderingContext2D, hex: string, width: number, height: number) {
  const image = context.getImageData(0, 0, width, height);
  recolorFabricPixels(image.data, hex);
  context.putImageData(image, 0, 0);
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Не удалось загрузить фотографию ткани"));
    image.src = src;
  });
}

export function recoloredGarmentImage(src: string, hex: string, white: boolean) {
  const key = `${src}|${hex}|${white}`;
  const cached = variantCache.get(key);
  if (cached) return cached;
  const task = loadImage(src).then((image) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 1500;
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) throw new Error("Canvas недоступен");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    if (!white) recolorFabricContext(context, hex, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", 0.92);
  });
  variantCache.set(key, task);
  task.catch(() => variantCache.delete(key));
  return task;
}
