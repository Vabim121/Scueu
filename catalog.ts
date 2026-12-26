import type { Point, ProductId, Size } from "./types";

export const SIZES: Size[] = ["XS", "S", "M", "L", "XL", "XXL"];
export const PRODUCT_IDS: ProductId[] = ["tshirt", "hoodie", "joggers"];

export type GarmentColor = {
  id: string;
  name: string;
  hex: string;
};

export type Product = {
  id: ProductId;
  name: string;
  shortName: string;
  description: string;
  basePrice: number;
  wholesalePrice: number;
  fabric: string;
  printWidthCm: number;
  photos: { front: string; back: string };
  photoPosition: string;
  volume: { frontTexture: string; backTexture: string };
  silhouette: Point[];
  colors: GarmentColor[];
  credit: { author: string; url: string };
};

const coreColors: GarmentColor[] = [
  { id: "white", name: "Белый", hex: "#F2F1EC" },
  { id: "black", name: "Чёрный", hex: "#1B1D20" },
  { id: "gray", name: "Серый меланж", hex: "#92959A" },
  { id: "beige", name: "Бежевый", hex: "#C9BBA5" },
  { id: "olive", name: "Олив", hex: "#62694B" },
  { id: "burgundy", name: "Бордо", hex: "#662E3B" },
  { id: "blue", name: "Синий", hex: "#263E61" },
];

const pickColors = (ids: string[]) => coreColors.filter((color) => ids.includes(color.id));
const localCredit = { author: "Custom Lab · мокап по референсам заказчика", url: "/studio" };

export const PRODUCTS: Product[] = [
  {
    id: "tshirt",
    name: "Футболка плотная",
    shortName: "Футболка",
    description: "Кулирка 240 г/м², усиленный ворот, унисекс-крой.",
    basePrice: 1490,
    wholesalePrice: 1190,
    fabric: "100% хлопок · 240 г/м²",
    printWidthCm: 38,
    photos: { front: "/textures/tshirt-v2-front.webp", back: "/textures/tshirt-v2-back.webp" },
    volume: { frontTexture: "/textures/tshirt-v2-front.webp", backTexture: "/textures/tshirt-v2-back.webp" },
    photoPosition: "50% 50%",
    silhouette: [
      { x: 40, y: 6 }, { x: 60, y: 6 }, { x: 64, y: 8 }, { x: 80, y: 14 },
      { x: 88, y: 22 }, { x: 97.5, y: 42 }, { x: 79, y: 48.5 }, { x: 77, y: 46.5 },
      { x: 77.3, y: 64 }, { x: 79, y: 87.5 }, { x: 75, y: 88.8 }, { x: 25, y: 88.8 },
      { x: 20.5, y: 87.5 }, { x: 22.8, y: 64 }, { x: 23, y: 46.5 }, { x: 20.5, y: 48.5 },
      { x: 2.5, y: 42 }, { x: 12, y: 22 }, { x: 20, y: 14 }, { x: 36, y: 8 },
    ],
    colors: pickColors(["white", "black", "gray", "beige", "olive", "burgundy", "blue"]),
    credit: { ...localCredit, url: "/textures/tshirt-v2-front.webp" },
  },
  {
    id: "hoodie",
    name: "Худи оверсайз",
    shortName: "Худи",
    description: "Футер с начёсом, двойной капюшон, крой унисекс.",
    basePrice: 2990,
    wholesalePrice: 2390,
    fabric: "80% хлопок, 20% п/э · 320 г/м²",
    printWidthCm: 40,
    photos: { front: "/textures/hoodie-v2-front.webp", back: "/textures/hoodie-v2-back.webp" },
    volume: { frontTexture: "/textures/hoodie-v2-front.webp", backTexture: "/textures/hoodie-v2-back.webp" },
    photoPosition: "50% 50%",
    silhouette: [
      { x: 50, y: 5.3 }, { x: 59, y: 7 }, { x: 64, y: 11 }, { x: 67, y: 18 },
      { x: 65, y: 24 }, { x: 73, y: 27 }, { x: 82, y: 32 }, { x: 87, y: 40 },
      { x: 91, y: 52 }, { x: 94, y: 68 }, { x: 96, y: 76 }, { x: 94, y: 83 },
      { x: 91, y: 89 }, { x: 82, y: 89 }, { x: 81.8, y: 84 }, { x: 79.5, y: 79 },
      { x: 77.5, y: 72 }, { x: 76.8, y: 67 }, { x: 77, y: 76 }, { x: 77, y: 83 },
      { x: 76, y: 88.5 }, { x: 24, y: 88.5 }, { x: 23, y: 83 }, { x: 23, y: 76 },
      { x: 23.2, y: 67 }, { x: 22.5, y: 72 }, { x: 20.5, y: 79 }, { x: 18.2, y: 84 },
      { x: 18, y: 89 }, { x: 9, y: 89 }, { x: 6, y: 83 }, { x: 4, y: 76 },
      { x: 6, y: 68 }, { x: 9, y: 52 }, { x: 13, y: 40 }, { x: 18, y: 32 },
      { x: 27, y: 27 }, { x: 35, y: 24 }, { x: 33, y: 18 }, { x: 36, y: 11 }, { x: 41, y: 7 },
    ],
    colors: pickColors(["white", "black", "gray", "beige", "olive", "burgundy"]),
    credit: { ...localCredit, url: "/textures/hoodie-v2-front.webp" },
  },
  {
    id: "joggers",
    name: "Джоггеры tapered",
    shortName: "Джоггеры",
    description: "Мягкий футер, кулиска, карманы и плотные манжеты.",
    basePrice: 2690,
    wholesalePrice: 2150,
    fabric: "Футер двухнитка · 300 г/м²",
    printWidthCm: 32,
    photos: { front: "/textures/joggers-front.webp", back: "/textures/joggers-back.webp" },
    volume: { frontTexture: "/textures/joggers-front.webp", backTexture: "/textures/joggers-back.webp" },
    photoPosition: "50% 50%",
    silhouette: [
      { x: 29, y: 4 }, { x: 71, y: 4 }, { x: 73, y: 8 }, { x: 76, y: 14 },
      { x: 79, y: 25 }, { x: 80, y: 45 }, { x: 80, y: 72 }, { x: 79, y: 84 },
      { x: 76, y: 89 }, { x: 75, y: 92 }, { x: 64, y: 92 }, { x: 63, y: 88 },
      { x: 62, y: 84 }, { x: 59, y: 66 }, { x: 55, y: 48 }, { x: 51, y: 32 },
      { x: 50, y: 31 }, { x: 49, y: 32 }, { x: 45, y: 48 }, { x: 41, y: 66 },
      { x: 38, y: 84 }, { x: 37, y: 88 }, { x: 36, y: 92 }, { x: 25, y: 92 },
      { x: 24, y: 89 }, { x: 21, y: 84 }, { x: 20, y: 72 }, { x: 20, y: 45 },
      { x: 21, y: 25 }, { x: 24, y: 14 }, { x: 27, y: 8 },
    ],
    colors: pickColors(["white", "black", "gray", "beige", "olive", "burgundy", "blue"]),
    credit: { ...localCredit, url: "/textures/joggers-front.webp" },
  },
];

export const getProduct = (id: ProductId) => PRODUCTS.find((product) => product.id === id) ?? PRODUCTS[0];
export const getColor = (productId: ProductId, colorId: string) => {
  const product = getProduct(productId);
  return product.colors.find((color) => color.id === colorId) ?? product.colors[0];
};

export const DELIVERY_OPTIONS = [
  { id: "pickup", name: "Самовывоз из мастерской", detail: "Бузулук, ул. Ленина, 42 · бесплатно", price: 0 },
  { id: "city", name: "Доставка по Бузулуку", detail: "В день готовности · 1–2 часа", price: 250 },
  { id: "pickup-point", name: "ПВЗ в Бузулуке", detail: "СДЭК / Boxberry · 1–2 дня", price: 190 },
] as const;

export type DeliveryId = (typeof DELIVERY_OPTIONS)[number]["id"];
