import { DELIVERY_OPTIONS, getProduct, type DeliveryId } from "./catalog";
import type { DesignSnapshot, PriceBreakdown, PrintAsset, PrintLayer } from "./types";

const roundTen = (value: number) => Math.round(value / 10) * 10;

export function layerAreaCm(layer: PrintLayer, asset: PrintAsset | undefined, printWidthCm: number) {
  const ratio = asset ? asset.height / asset.width : 1;
  const widthCm = (layer.width / 100) * printWidthCm;
  return Math.round(widthCm * widthCm * ratio);
}

export function printUnitPrice(area: number) {
  if (area <= 0) return 0;
  if (area <= 100) return 290;
  if (area <= 400) return 490;
  if (area <= 900) return 790;
  return roundTen(790 + (area - 900) * 0.55);
}

export function calculateRetailPrice(
  design: DesignSnapshot,
  deliveryId: DeliveryId = "pickup",
): PriceBreakdown {
  const product = getProduct(design.productId);
  const printAreas = design.prints.map((layer) =>
    layerAreaCm(layer, design.assets.find((asset) => asset.id === layer.assetId), product.printWidthCm),
  );
  const printingPerUnit = printAreas.reduce((sum, area) => sum + printUnitPrice(area), 0);
  const base = product.basePrice * design.quantity;
  const printing = printingPerUnit * design.quantity;
  const delivery = DELIVERY_OPTIONS.find((option) => option.id === deliveryId)?.price ?? 0;
  const subtotal = base + printing + delivery;
  return {
    base,
    printing,
    delivery,
    subtotal,
    discount: 0,
    total: subtotal,
    perUnit: product.basePrice + printingPerUnit,
    printAreas,
  };
}

export function wholesaleDiscount(quantity: number) {
  if (quantity >= 100) return 0.2;
  if (quantity >= 50) return 0.15;
  if (quantity >= 15) return 0.1;
  return 0;
}

export function calculateWholesalePrice(input: {
  design: DesignSnapshot;
  quantity: number;
  urgent?: boolean;
}) {
  const { design, quantity, urgent = false } = input;
  const product = getProduct(design.productId);
  const printAreas = design.prints.map((layer) =>
    layerAreaCm(layer, design.assets.find((asset) => asset.id === layer.assetId), product.printWidthCm),
  );
  const printingPerUnit = printAreas.reduce((sum, area) => sum + printUnitPrice(area), 0);
  const discountRate = wholesaleDiscount(quantity);
  const beforeDiscount = (product.wholesalePrice + printingPerUnit) * quantity;
  const discount = Math.round(beforeDiscount * discountRate);
  const urgency = urgent ? Math.round((beforeDiscount - discount) * 0.12) : 0;
  const total = beforeDiscount - discount + urgency;
  return {
    quantity,
    garment: product.wholesalePrice * quantity,
    printing: printingPerUnit * quantity,
    beforeDiscount,
    discountRate,
    discount,
    urgency,
    total,
    perUnit: quantity ? Math.round(total / quantity) : 0,
  };
}

export const formatPrice = (value: number) => `${new Intl.NumberFormat("ru-RU").format(value)} ₽`;
