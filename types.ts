export type ProductId = "tshirt" | "hoodie" | "joggers";
export type Side = "front" | "back";
export type ViewMode = "2d" | "3d";
export type Size = "XS" | "S" | "M" | "L" | "XL" | "XXL";

export type Point = { x: number; y: number };

export type PrintAsset = {
  id: string;
  name: string;
  src: string;
  originalSrc: string;
  width: number;
  height: number;
  lowResolution: boolean;
  backgroundRemoved: boolean;
};

export type PrintLayer = {
  id: string;
  assetId: string;
  name: string;
  side: Side;
  x: number;
  y: number;
  width: number;
  rotation: number;
  opacity: number;
};

export type DesignSnapshot = {
  productId: ProductId;
  colorId: string;
  size: Size;
  quantity: number;
  prints: PrintLayer[];
  assets: PrintAsset[];
};

export type CartItem = DesignSnapshot & {
  id: string;
  createdAt: number;
};

export type PriceBreakdown = {
  base: number;
  printing: number;
  delivery: number;
  subtotal: number;
  discount: number;
  total: number;
  perUnit: number;
  printAreas: number[];
};
