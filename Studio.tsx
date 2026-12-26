"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Download, ImagePlus, Layers3, RotateCcw, ShoppingBag } from "lucide-react";
import { getColor, getProduct, PRODUCT_IDS } from "@/lib/catalog";
import type { ProductId } from "@/lib/types";
import { calculateRetailPrice, formatPrice } from "@/lib/pricing";
import { exportDesignPng } from "@/lib/export-design";
import type { DesignSnapshot } from "@/lib/types";
import { useStudio } from "@/store/useStudio";
import { Brand } from "@/components/Brand";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { PreviewPanel } from "./PreviewPanel";
import { ProductPanel } from "./ProductPanel";
import { PrintUploader } from "./PrintUploader";
import { LayersPanel } from "./LayersPanel";
import { ReviewPanel } from "./ReviewPanel";
import { CartDrawer } from "./CartDrawer";

const steps = [
  { title: "Параметры", description: "Изделие, цвет и размер" },
  { title: "Ваш принт", description: "Файлы, надписи и слои" },
  { title: "Готовый макет", description: "Проверка и 3D-осмотр" },
];

export function Studio({ requestedProduct }: { requestedProduct?: string }) {
  const step = useStudio((state) => state.step);
  const setStep = useStudio((state) => state.setStep);
  const setProduct = useStudio((state) => state.setProduct);
  const productId = useStudio((state) => state.productId);
  const colorId = useStudio((state) => state.colorId);
  const size = useStudio((state) => state.size);
  const quantity = useStudio((state) => state.quantity);
  const side = useStudio((state) => state.side);
  const prints = useStudio((state) => state.prints);
  const assets = useStudio((state) => state.assets);
  const hydrated = useStudio((state) => state.hydrated);
  const cartCount = useStudio((state) => state.cart.length);
  const setViewMode = useStudio((state) => state.setViewMode);
  const addToCart = useStudio((state) => state.addToCart);
  const resetDesign = useStudio((state) => state.resetDesign);
  const [printTab, setPrintTab] = useState<"add" | "layers">("add");
  const [exporting, setExporting] = useState(false);
  const [direction, setDirection] = useState(1);
  const heading = useRef<HTMLHeadingElement>(null);
  const reduced = useReducedMotion();
  const product = getProduct(productId);
  const color = getColor(productId, colorId);
  const toast = useToast();
  const design = useMemo<DesignSnapshot>(() => ({ productId, colorId, size, quantity, prints, assets }), [productId, colorId, size, quantity, prints, assets]);
  const price = calculateRetailPrice(design);

  useEffect(() => {
    if (requestedProduct && PRODUCT_IDS.includes(requestedProduct as ProductId)) {
      setProduct(requestedProduct as ProductId);
      setStep(0);
    }
  }, [requestedProduct, setProduct, setStep]);
  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [step]);

  const goTo = (next: number) => {
    setDirection(next >= step ? 1 : -1);
    if (next === 1) setViewMode("2d");
    if (next === 2) setViewMode("3d");
    setStep(next);
    requestAnimationFrame(() => document.querySelector("#studio-workspace")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" }));
  };
  const add = () => {
    addToCart();
    toast({ kind: "success", message: "Готовый макет добавлен в корзину", detail: `${product.shortName} · ${color.name} · ${size} × ${quantity}. Все слои сохранены.` });
    window.dispatchEvent(new Event("custom-lab-open-cart"));
  };
  const exportPng = async () => {
    setExporting(true);
    try { await exportDesignPng(design, side); toast({ kind: "success", message: `PNG вида ${side === "front" ? "спереди" : "сзади"} скачан` }); }
    catch (error) { toast({ kind: "error", message: "Экспорт не выполнен", detail: error instanceof Error ? error.message : "Попробуйте ещё раз" }); }
    finally { setExporting(false); }
  };

  return (
    <div id="studio" className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-line bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3 sm:gap-5"><Link href="/" aria-label="Custom Lab — на главную" className="rounded-lg"><Brand className="[&_.brand-wordmark]:hidden [&_.brand-wordmark]:min-[430px]:inline [&_.brand-wordmark]:text-sm [&_.brand-wordmark]:sm:text-[17px]" /></Link><span className="hidden h-6 w-px bg-line sm:block" /><span className="hidden text-[10px] font-semibold uppercase tracking-[0.14em] text-muted sm:inline">Конструктор макета</span></div>
          <div className="flex items-center gap-2"><span className="mr-1 hidden items-center gap-1.5 text-[10px] text-muted md:flex"><span className={`size-1.5 rounded-full ${hydrated ? "bg-lime" : "bg-muted"}`} />{hydrated ? "Проект сохранён" : "Восстановление…"}</span><ThemeToggle /><button onClick={() => window.dispatchEvent(new Event("custom-lab-open-cart"))} className="flex h-10 items-center gap-2 rounded-full border border-line bg-surface px-3.5 text-xs font-semibold" aria-label={`Открыть корзину, ${cartCount} позиций`}><ShoppingBag className="size-4" /><span className="hidden min-[390px]:inline">Корзина</span><span className="grid min-w-5 place-items-center rounded-full bg-lime px-1 py-0.5 text-[10px] text-graphite">{cartCount}</span></button><Link href="/" className="grid size-10 place-items-center rounded-full border border-line text-muted transition hover:text-foreground" aria-label="Выйти на главную"><ArrowLeft className="size-4" /></Link></div>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] px-3 py-5 sm:px-6 sm:py-7">
        <nav aria-label="Этапы конструктора" className="mb-6 grid grid-cols-3 gap-2 rounded-2xl border border-line bg-panel p-2">
          {steps.map((item, index) => <button key={item.title} onClick={() => goTo(index)} aria-current={step === index ? "step" : undefined} className={`relative flex min-h-14 items-center gap-2.5 rounded-xl px-2.5 text-left transition sm:px-4 ${step === index ? "bg-lime text-graphite" : index < step ? "bg-surface text-foreground" : "text-muted hover:bg-surface"}`}><span className={`grid size-6 shrink-0 place-items-center rounded-full border text-[10px] font-bold ${step === index ? "border-graphite/20 bg-graphite text-lime" : index < step ? "border-lime/30 bg-lime/10 text-lime" : "border-line"}`}>{index < step ? <Check className="size-3" /> : index + 1}</span><span className="min-w-0"><span className="block truncate text-[11px] font-bold sm:text-xs">{item.title}</span><span className={`mt-0.5 hidden truncate text-[9px] sm:block ${step === index ? "text-graphite/65" : "text-muted"}`}>{item.description}</span></span></button>)}
        </nav>

        <div id="studio-workspace" className="grid min-w-0 grid-cols-[minmax(0,1fr)] scroll-mt-24 items-start gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(370px,.7fr)] xl:gap-6">
          <div className="min-w-0 lg:sticky lg:top-24"><PreviewPanel />{step === 2 && <p className="mt-3 text-center text-[10px] text-muted">Финальный осмотр: тяните модель мышью или пальцем · 2D доступен для точной проверки координат</p>}</div>
          <section className="min-w-0 overflow-hidden rounded-[24px] border border-line bg-panel" aria-labelledby="step-heading">
            <div className="border-b border-line px-5 py-4"><p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-lime">Шаг {step + 1} из 3</p><h1 ref={heading} tabIndex={-1} id="step-heading" className="mt-1 font-display text-xl font-bold tracking-tight focus:outline-none">{steps[step].title}</h1><p className="mt-1 text-[11px] text-muted">{steps[step].description}</p></div>
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.div key={step} custom={direction} initial={reduced ? { opacity: 0 } : { opacity: 0, x: direction * 30 }} animate={{ opacity: 1, x: 0 }} exit={reduced ? { opacity: 0 } : { opacity: 0, x: direction * -22 }} transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }} className="p-4 sm:p-5">
                {step === 0 && <ProductPanel />}
                {step === 1 && <div className="space-y-5"><div className="grid grid-cols-2 rounded-xl border border-line bg-surface p-1" role="tablist" aria-label="Работа с принтами"><button role="tab" aria-selected={printTab === "add"} onClick={() => setPrintTab("add")} className={`flex min-h-10 items-center justify-center gap-2 rounded-lg text-xs font-semibold ${printTab === "add" ? "bg-surface-strong" : "text-muted"}`}><ImagePlus className="size-3.5" />Добавить</button><button role="tab" aria-selected={printTab === "layers"} onClick={() => setPrintTab("layers")} className={`flex min-h-10 items-center justify-center gap-2 rounded-lg text-xs font-semibold ${printTab === "layers" ? "bg-surface-strong" : "text-muted"}`}><Layers3 className="size-3.5" />Слои · {prints.length}</button></div>{printTab === "add" ? <><div><h2 className="text-xs font-semibold">Новый принт · {side === "front" ? "спереди" : "сзади"}</h2><p className="mt-1.5 text-[11px] leading-5 text-muted">2D включён для точного редактирования. Перетаскивайте слой в любое место внутри силуэта.</p></div><PrintUploader /></> : <LayersPanel />}<div className="rounded-xl bg-sky/[0.05] p-3 text-[10px] leading-5 text-muted">Можно пропустить этот шаг и заказать базу без печати. Для нескольких принтов добавляйте файлы по одному и переключайте сторону над моделью.</div></div>}
                {step === 2 && <ReviewPanel design={design} onEdit={() => goTo(1)} onAdd={add} onExport={() => void exportPng()} exporting={exporting} />}
              </motion.div>
            </AnimatePresence>
            <footer className="sticky bottom-0 grid grid-cols-[1fr_auto] items-center justify-between gap-3 border-t border-line bg-panel/95 p-4 backdrop-blur-xl sm:flex">
              <div>{step > 0 ? <Button variant="ghost" size="sm" onClick={() => goTo(step - 1)}><ArrowLeft className="size-3.5" />Назад</Button> : <Button variant="ghost" size="sm" onClick={() => { resetDesign(); setViewMode("3d"); toast({ kind: "info", message: "Начали проект заново" }); }}><RotateCcw className="size-3.5" />Сбросить</Button>}</div>
              <div className="text-right"><p className="text-[9px] text-muted">{step === 2 ? "Готово к заказу" : "Текущая сумма"}</p><p className="text-sm font-bold">{formatPrice(price.total)}</p></div>
              {step < 2 ? <Button className="col-span-2 w-full sm:col-auto sm:w-auto" onClick={() => goTo(step + 1)}>{step === 0 ? "Далее: принт" : "Далее: просмотр"}<ArrowRight className="size-4" /></Button> : <Button className="col-span-2 w-full sm:col-auto sm:w-auto" variant="secondary" onClick={() => void exportPng()} loading={exporting}><Download className="size-4" />PNG</Button>}
            </footer>
          </section>
        </div>
      </main>
      <CartDrawer />
    </div>
  );
}
