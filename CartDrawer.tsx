"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Edit3, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { getColor, getProduct } from "@/lib/catalog";
import { calculateRetailPrice, formatPrice } from "@/lib/pricing";
import { useStudio } from "@/store/useStudio";
import { Button } from "@/components/ui/Button";
import { CheckoutModal } from "./CheckoutModal";

export function CartDrawer() {
  const [open, setOpen] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const cart = useStudio((state) => state.cart);
  const updateQuantity = useStudio((state) => state.updateCartQuantity);
  const remove = useStudio((state) => state.removeFromCart);
  const load = useStudio((state) => state.loadCartItem);
  const total = cart.reduce((sum, item) => sum + calculateRetailPrice(item).total, 0);
  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener("custom-lab-open-cart", handler);
    if (sessionStorage.getItem("custom-lab-open-cart")) {
      sessionStorage.removeItem("custom-lab-open-cart");
      const frame = requestAnimationFrame(() => setOpen(true));
      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("custom-lab-open-cart", handler);
      };
    }
    return () => window.removeEventListener("custom-lab-open-cart", handler);
  }, []);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <AnimatePresence>
        {open && <div className="fixed inset-0 z-[80]"><motion.button aria-label="Закрыть корзину" className="absolute inset-0 bg-black/65 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} /><motion.aside initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-line bg-panel shadow-2xl" role="dialog" aria-modal="true" aria-label="Корзина">
          <header className="flex items-center justify-between border-b border-line p-5"><div><h2 className="font-display text-xl font-bold">Корзина</h2><p className="mt-1 text-xs text-muted">{cart.length ? `${cart.length} сохранённых макета` : "Здесь появятся ваши макеты"}</p></div><button autoFocus onClick={() => setOpen(false)} className="rounded-full border border-line p-2 text-muted" aria-label="Закрыть"><X className="size-5" /></button></header>
          <div className="flex-1 overflow-y-auto p-4">
            {!cart.length ? <div className="grid h-full min-h-80 place-items-center text-center"><div><span className="mx-auto grid size-14 place-items-center rounded-2xl border border-line bg-surface text-muted"><ShoppingBag className="size-6" /></span><p className="mt-4 text-sm font-semibold">Корзина пуста</p><p className="mx-auto mt-2 max-w-xs text-xs leading-5 text-muted">Соберите изделие и добавьте макет. Все слои сохранятся вместе с позицией.</p><Button className="mt-5" variant="secondary" onClick={() => setOpen(false)}>Вернуться в конструктор</Button></div></div> : <div className="space-y-3"><AnimatePresence initial={false}>{cart.map((item) => { const product = getProduct(item.productId); const color = getColor(item.productId, item.colorId); const price = calculateRetailPrice(item); return <motion.article layout key={item.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 30 }} className="rounded-2xl border border-line bg-surface p-3"><div className="flex gap-3"><div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-[var(--photo-stage)]"><Image src={product.photos.front} alt="" fill sizes="80px" className="object-cover" /></div><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{product.shortName}</p><p className="mt-1 text-[11px] text-muted">{color.name} · {item.size} · {item.prints.length} {item.prints.length === 1 ? "принт" : "принта"}</p><p className="mt-2 text-sm font-bold">{formatPrice(price.total)}</p></div></div><div className="mt-3 flex items-center justify-between border-t border-line pt-2.5"><div className="flex items-center gap-1"><button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="grid size-7 place-items-center rounded-lg border border-line disabled:opacity-25" disabled={item.quantity <= 1} aria-label="Уменьшить"><Minus className="size-3" /></button><span className="w-8 text-center text-xs font-semibold">{item.quantity}</span><button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="grid size-7 place-items-center rounded-lg border border-line disabled:opacity-25" disabled={item.quantity >= 14} aria-label="Увеличить"><Plus className="size-3" /></button></div><div className="flex items-center gap-1"><button onClick={() => { load(item.id); setOpen(false); document.querySelector("#studio")?.scrollIntoView({ behavior: "smooth" }); }} className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-[10px] font-semibold text-sky" aria-label="Редактировать макет"><Edit3 className="size-3.5" />Изменить</button><button onClick={() => remove(item.id)} className="grid size-8 place-items-center rounded-lg text-muted hover:text-red-400" aria-label="Удалить позицию"><Trash2 className="size-4" /></button></div></div></motion.article>; })}</AnimatePresence></div>}
          </div>
          {cart.length > 0 && <footer className="border-t border-line p-5"><div className="mb-4 flex items-end justify-between"><span className="text-xs text-muted">Итого без доставки</span><span className="font-display text-2xl font-extrabold">{formatPrice(total)}</span></div><Button size="lg" className="w-full" onClick={() => { setOpen(false); setCheckout(true); }}>Оформить заказ<ArrowRight className="size-4" /></Button><p className="mt-2 text-center text-[10px] text-muted">Доставка рассчитывается на следующем шаге</p></footer>}
        </motion.aside></div>}
      </AnimatePresence>
      <CheckoutModal open={checkout} onClose={() => setCheckout(false)} />
    </>
  );
}
