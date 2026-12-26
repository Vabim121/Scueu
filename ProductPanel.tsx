"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Check, Minus, Plus, Ruler } from "lucide-react";
import { motion } from "framer-motion";
import { PRODUCTS, SIZES, getColor, getProduct } from "@/lib/catalog";
import { formatPrice } from "@/lib/pricing";
import { useStudio } from "@/store/useStudio";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

const measurements = {
  tshirt: [[48, 66], [51, 69], [54, 72], [57, 74], [60, 76], [63, 78]],
  hoodie: [[52, 64], [55, 67], [58, 70], [61, 72], [64, 74], [67, 76]],
  joggers: [[34, 98], [36, 100], [38, 102], [40, 104], [42, 106], [44, 108]],
};

export function ProductPanel() {
  const productId = useStudio((state) => state.productId);
  const colorId = useStudio((state) => state.colorId);
  const size = useStudio((state) => state.size);
  const quantity = useStudio((state) => state.quantity);
  const setProduct = useStudio((state) => state.setProduct);
  const setColor = useStudio((state) => state.setColor);
  const setSize = useStudio((state) => state.setSize);
  const setQuantity = useStudio((state) => state.setQuantity);
  const [guideOpen, setGuideOpen] = useState(false);
  const product = getProduct(productId);
  const color = getColor(productId, colorId);

  return (
    <div className="space-y-7">
      <section>
        <div className="mb-3 flex items-center justify-between"><h3 className="text-sm font-semibold">Изделие</h3><span className="text-[10px] text-muted">3 базы · все с 3D</span></div>
        <div className="grid grid-cols-3 gap-2">
          {PRODUCTS.map((item) => (
            <button key={item.id} onClick={() => setProduct(item.id)} className={`group relative overflow-hidden rounded-2xl border text-left transition-all duration-300 hover:-translate-y-1 ${productId === item.id ? "border-lime/65 bg-lime/[0.055]" : "border-line bg-surface hover:bg-surface-strong"}`} aria-pressed={productId === item.id}>
              <span className="relative block aspect-[4/3] overflow-hidden bg-black/50">
                <Image src={item.photos.front} alt="" fill sizes="160px" className="object-contain p-1 transition-transform duration-500 group-hover:scale-105" />
                {productId === item.id && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute right-2 top-2 grid size-5 place-items-center rounded-full bg-lime text-graphite"><Check className="size-3" strokeWidth={3} /></motion.span>}
              </span>
              <span className="block p-2.5"><span className="block text-[11px] font-semibold">{item.shortName}</span><span className="mt-1 block text-[9px] text-muted">от {formatPrice(item.basePrice)}</span></span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-[11px] leading-5 text-muted">{product.description} <span className="text-foreground/75">{product.fabric}</span></p>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between"><h3 className="text-sm font-semibold">Цвет ткани</h3><span className="font-mono text-[10px] uppercase text-muted">{color.name} · {color.hex}</span></div>
        <div className="grid grid-cols-4 gap-2 min-[430px]:grid-cols-7">
          {product.colors.map((item) => (
            <button key={item.id} onClick={() => setColor(item.id)} className={`group flex min-w-0 flex-col items-center gap-1.5 rounded-xl border p-1.5 transition ${colorId === item.id ? "border-lime/55 bg-lime/[0.05]" : "border-transparent hover:border-line"}`} aria-label={`${item.name}, ${item.hex}`} aria-pressed={colorId === item.id}>
              <span className={`grid size-9 place-items-center rounded-full border transition ${colorId === item.id ? "border-lime" : "border-line"}`}><motion.span whileTap={{ scale: 0.82 }} className="size-7 rounded-full border border-white/15 shadow-inner" style={{ backgroundColor: item.hex }} /></span>
              <span className={`w-full truncate text-center text-[8px] ${colorId === item.id ? "text-foreground" : "text-muted"}`}>{item.name}</span>
            </button>
          ))}
        </div>
        <p className="mt-2 text-[10px] leading-4 text-muted">Один sRGB-движок для 2D, 3D и экспорта: цвет ткани совпадает, фотографические складки сохраняются. Физический образец может отличаться от экрана.</p>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between"><h3 className="text-sm font-semibold">Размер</h3><button onClick={() => setGuideOpen(true)} className="flex items-center gap-1 text-[10px] font-semibold text-sky hover:underline"><Ruler className="size-3" />Таблица замеров</button></div>
        <div className="grid grid-cols-6 gap-1.5">
          {SIZES.map((item) => <button key={item} onClick={() => setSize(item)} className={`min-h-11 rounded-xl border text-[11px] font-semibold transition-all ${size === item ? "border-lime bg-lime text-graphite shadow-[0_5px_20px_rgba(182,255,59,.12)]" : "border-line bg-surface text-muted hover:text-foreground"}`} aria-pressed={size === item}>{item}</button>)}
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-4">
        <div className="flex items-center justify-between gap-3"><div><h3 className="text-sm font-semibold">Количество</h3><p className="mt-1 text-[10px] text-muted">Розничный заказ · 1–14 шт.</p></div><div className="flex items-center rounded-xl border border-line bg-panel p-1"><button onClick={() => setQuantity(quantity - 1)} disabled={quantity <= 1} className="grid size-9 place-items-center rounded-lg hover:bg-surface-strong disabled:opacity-25" aria-label="Уменьшить количество"><Minus className="size-4" /></button><input type="number" min="1" max="14" value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} className="w-11 bg-transparent text-center text-sm font-bold outline-none" aria-label="Количество" /><button onClick={() => setQuantity(quantity + 1)} disabled={quantity >= 14} className="grid size-9 place-items-center rounded-lg hover:bg-surface-strong disabled:opacity-25" aria-label="Увеличить количество"><Plus className="size-4" /></button></div></div>
        {quantity >= 10 && <Link href="/#wholesale" className="mt-3 flex items-center justify-between rounded-xl border border-sky/20 bg-sky/[0.05] p-3 text-[11px] text-sky transition hover:bg-sky/10"><span>От 15 шт. действует оптовая скидка до 20%</span><span>Рассчитать опт →</span></Link>}
      </section>

      <div className="flex items-center justify-between rounded-2xl border border-lime/20 bg-lime/[0.035] px-4 py-3 text-xs"><span className="text-muted">Вы выбрали</span><span className="text-right font-semibold">{product.shortName} · {color.name} · {size} · {quantity} шт.</span></div>

      <Modal open={guideOpen} onClose={() => setGuideOpen(false)} title={`Размеры · ${product.shortName}`} description="Замеры готового изделия, допуск ±1,5 см. В Бузулуке можно примерить базу перед печатью.">
        <div className="overflow-hidden rounded-xl border border-line"><table className="w-full text-left text-xs"><thead className="bg-surface text-muted"><tr><th className="p-3">Размер</th><th className="p-3">{productId === "joggers" ? "Полуобхват талии" : "Полуобхват груди"}</th><th className="p-3">Длина, см</th></tr></thead><tbody>{SIZES.map((item, index) => <tr key={item} className="border-t border-line"><td className="p-3 font-bold">{item}</td><td className="p-3 text-muted">{measurements[productId][index][0]} см</td><td className="p-3 text-muted">{measurements[productId][index][1]} см</td></tr>)}</tbody></table></div>
        <Button className="mt-5 w-full" onClick={() => setGuideOpen(false)}>Понятно, выбрать {size}</Button>
      </Modal>
    </div>
  );
}
