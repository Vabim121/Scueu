import { z } from "zod";

export const phoneSchema = z.string().trim().min(10, "Укажите телефон с кодом города или оператора").max(24).regex(/^[+\d\s()\-]+$/, "Только цифры, пробелы и + ( ) -");

export const printAssetSchema = z.object({
  id: z.string().max(100),
  name: z.string().max(100),
  src: z.string().startsWith("data:image/").max(8_000_000),
  originalSrc: z.string().startsWith("data:image/").max(8_000_000),
  width: z.number().int().positive().max(20000),
  height: z.number().int().positive().max(20000),
  lowResolution: z.boolean(),
  backgroundRemoved: z.boolean(),
});

export const printLayerSchema = z.object({
  id: z.string().max(100), assetId: z.string().max(100), name: z.string().max(100),
  side: z.enum(["front", "back"]), x: z.number(), y: z.number(), width: z.number().min(1).max(100),
  rotation: z.number(), opacity: z.number().min(0).max(1),
});

export const designSchema = z.object({
  productId: z.enum(["tshirt", "hoodie", "joggers"]),
  colorId: z.string().max(30), size: z.enum(["XS", "S", "M", "L", "XL", "XXL"]),
  quantity: z.number().int().min(1).max(14),
  prints: z.array(printLayerSchema).max(12),
  assets: z.array(printAssetSchema).max(12),
});

export const checkoutSchema = z.object({
  name: z.string().trim().min(2, "Укажите имя").max(80),
  phone: phoneSchema,
  city: z.string().trim().min(2, "Укажите город").max(100),
  address: z.string().trim().max(240),
  delivery: z.enum(["pickup", "city", "pickup-point"]),
  comment: z.string().trim().max(600),
}).superRefine((value, context) => {
  if (value.delivery !== "pickup" && value.address.length < 5) context.addIssue({ code: "custom", path: ["address"], message: "Укажите адрес доставки или выберите самовывоз" });
});

export type CheckoutValues = z.infer<typeof checkoutSchema>;

export const wholesaleSchema = z.object({
  organization: z.string().trim().min(2, "Укажите организацию").max(140),
  contactName: z.string().trim().min(2, "Укажите контактное лицо").max(100),
  phone: phoneSchema,
  email: z.string().trim().email("Проверьте email").max(160),
  productId: z.enum(["tshirt", "hoodie", "joggers"]),
  colorId: z.string().min(1).max(30),
  deadline: z.string().min(4, "Укажите желаемую дату"),
  comment: z.string().trim().max(1200),
  urgent: z.boolean(),
});
export type WholesaleValues = z.infer<typeof wholesaleSchema>;
