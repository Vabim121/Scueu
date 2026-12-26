"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Copy, Crop, Layers3, RotateCw, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { getProduct } from "@/lib/catalog";
import { layerAreaCm, printUnitPrice, formatPrice } from "@/lib/pricing";
import type { PrintAsset } from "@/lib/types";
import { useStudio } from "@/store/useStudio";
import { Button } from "@/components/ui/Button";
import { TransformModal } from "./TransformModal";

export function LayersPanel() {
  const prints = useStudio((state) => state.prints);
  const assets = useStudio((state) => state.assets);
  const selectedId = useStudio((state) => state.selectedPrintId);
  const productId = useStudio((state) => state.productId);
  const selectPrint = useStudio((state) => state.selectPrint);
  const setSide = useStudio((state) => state.setSide);
  const updatePrint = useStudio((state) => state.updatePrint);
  const updateAsset = useStudio((state) => state.updateAsset);
  const removePrint = useStudio((state) => state.removePrint);
  const duplicatePrint = useStudio((state) => state.duplicatePrint);
  const reorderPrint = useStudio((state) => state.reorderPrint);
  const [editing, setEditing] = useState<PrintAsset>();
  const selected = prints.find((layer) => layer.id === selectedId);
  const product = getProduct(productId);

  if (!prints.length) return (
    <div className="rounded-2xl border border-dashed border-line px-5 py-10 text-center">
      <Layers3 className="mx-auto size-6 text-muted" /><p className="mt-3 text-sm font-semibold">Пока нет слоёв</p><p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-muted">Добавьте логотип на груди, надпись на спине и номер на рукаве — это три независимых принта.</p>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h3 className="flex items-center gap-2 text-sm font-semibold"><Layers3 className="size-4 text-lime" />Слои макета</h3><span className="text-[10px] text-muted">{prints.length} / 12</span></div>
      <div className="space-y-2">
        <AnimatePresence initial={false}>
          {[...prints].reverse().map((layer) => {
            const asset = assets.find((item) => item.id === layer.assetId);
            const index = prints.findIndex((item) => item.id === layer.id);
            const area = layerAreaCm(layer, asset, product.printWidthCm);
            return (
              <motion.div layout key={layer.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 20 }} className={`rounded-xl border p-2.5 transition ${selectedId === layer.id ? "border-sky/55 bg-sky/[0.055]" : "border-line bg-surface"}`}>
                <div className="flex items-center gap-2.5">
                  <button className="flex min-w-0 flex-1 items-center gap-2.5 text-left" onClick={() => { selectPrint(layer.id); setSide(layer.side); }} aria-pressed={selectedId === layer.id}>
                    <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-white/10 p-1">
                      {asset && (
                        // Data-URL thumbnails cannot benefit from remote image optimization.
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={asset.src} alt="" className="max-h-full max-w-full object-contain" />
                      )}
                    </span>
                    <span className="min-w-0"><span className="block truncate text-xs font-semibold">{layer.name}</span><span className="mt-0.5 block text-[10px] text-muted">{layer.side === "front" ? "Спереди" : "Сзади"} · ~{area} см² · {formatPrice(printUnitPrice(area))}</span></span>
                  </button>
                  <div className="flex shrink-0 items-center">
                    <button onClick={() => reorderPrint(layer.id, 1)} disabled={index === prints.length - 1} className="p-1.5 text-muted hover:text-foreground disabled:opacity-20" aria-label="Поднять слой"><ArrowUp className="size-3.5" /></button>
                    <button onClick={() => reorderPrint(layer.id, -1)} disabled={index === 0} className="p-1.5 text-muted hover:text-foreground disabled:opacity-20" aria-label="Опустить слой"><ArrowDown className="size-3.5" /></button>
                    <button onClick={() => asset && setEditing(asset)} className="p-1.5 text-muted hover:text-foreground" aria-label="Кадрировать исходник"><Crop className="size-3.5" /></button>
                    <button onClick={() => duplicatePrint(layer.id)} className="p-1.5 text-muted hover:text-foreground" aria-label="Дублировать слой"><Copy className="size-3.5" /></button>
                    <button onClick={() => removePrint(layer.id)} className="p-1.5 text-muted hover:text-red-400" aria-label="Удалить слой"><Trash2 className="size-3.5" /></button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="space-y-4 rounded-2xl border border-line bg-surface p-4">
              <div className="flex items-center justify-between gap-3"><p className="truncate text-xs font-semibold">Настройки: {selected.name}</p><button onClick={() => updatePrint(selected.id, { side: selected.side === "front" ? "back" : "front" })} className="shrink-0 text-[10px] font-semibold text-sky hover:underline">Перенести {selected.side === "front" ? "на спину" : "на лицо"}</button></div>
              <label className="block text-[11px] text-muted"><span className="mb-1 flex justify-between">Размер на изделии <span className="font-mono text-foreground">{Math.round(selected.width / 100 * product.printWidthCm)} см</span></span><input type="range" min="6" max="72" step="0.5" value={selected.width} onChange={(event) => updatePrint(selected.id, { width: Number(event.target.value) })} /></label>
              <label className="block text-[11px] text-muted"><span className="mb-1 flex justify-between"><span className="flex items-center gap-1"><RotateCw className="size-3" />Поворот</span><span className="font-mono text-foreground">{Math.round(selected.rotation)}°</span></span><input type="range" min="-180" max="180" step="1" value={selected.rotation} onChange={(event) => updatePrint(selected.id, { rotation: Number(event.target.value) })} /></label>
              <label className="block text-[11px] text-muted"><span className="mb-1 flex justify-between">Непрозрачность <span className="font-mono text-foreground">{Math.round(selected.opacity * 100)}%</span></span><input type="range" min="0.2" max="1" step="0.01" value={selected.opacity} onChange={(event) => updatePrint(selected.id, { opacity: Number(event.target.value) })} /></label>
              <p className="text-[10px] leading-4 text-muted">На превью: тяните слой, колёсико меняет размер, круглая ручка сверху поворачивает. Ограничитель не даст выйти за силуэт.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <TransformModal asset={editing} open={Boolean(editing)} onClose={() => setEditing(undefined)} onSave={(asset) => { updateAsset(asset); setEditing(undefined); }} />
    </div>
  );
}
