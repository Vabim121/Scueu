"use client";

import { Check, Download, Edit3, Layers3, ShoppingBag } from "lucide-react";
import { getColor, getProduct } from "@/lib/catalog";
import { calculateRetailPrice, formatPrice, layerAreaCm, printUnitPrice } from "@/lib/pricing";
import type { DesignSnapshot } from "@/lib/types";
import { Button } from "@/components/ui/Button";

export function ReviewPanel({ design, onEdit, onAdd, onExport, exporting }: {
  design: DesignSnapshot;
  onEdit: () => void;
  onAdd: () => void;
  onExport: () => void;
  exporting: boolean;
}) {
  const product = getProduct(design.productId);
  const color = getColor(design.productId, design.colorId);
  const price = calculateRetailPrice(design);
  const frontCount = design.prints.filter((layer) => layer.side === "front").length;
  const backCount = design.prints.length - frontCount;

  return (
    <div className="space-y-5">
      <div><span className="inline-flex items-center gap-1.5 rounded-full bg-lime/10 px-3 py-1.5 text-[10px] font-semibold text-lime"><Check className="size-3" />Конфигурация собрана</span><h2 className="mt-4 font-display text-2xl font-bold tracking-tight">Проверьте готовый вариант</h2><p className="mt-2 text-xs leading-5 text-muted">Вращайте модель, переключайте стороны и приближайте детали. В корзину попадёт именно эта конфигурация.</p></div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        {[['Изделие', product.shortName], ['Цвет', color.name], ['Размер', design.size], ['Количество', `${design.quantity} шт.`], ['Спереди', `${frontCount} принтов`], ['Сзади', `${backCount} принтов`]].map(([label, value]) => <div key={label} className="rounded-xl border border-line bg-surface p-3"><p className="text-[9px] uppercase tracking-wider text-muted">{label}</p><p className="mt-1.5 font-semibold">{value}</p></div>)}
      </div>
      <div className="rounded-2xl border border-line bg-surface p-4">
        <p className="flex items-center gap-2 text-xs font-semibold"><Layers3 className="size-4 text-sky" />Состав печати</p>
        {design.prints.length ? <div className="mt-3 space-y-2">{design.prints.map((layer, index) => {
          const asset = design.assets.find((item) => item.id === layer.assetId);
          const area = layerAreaCm(layer, asset, product.printWidthCm);
          return <div key={layer.id} className="flex items-center gap-3 border-t border-line pt-2 text-[11px] first:border-0 first:pt-0"><span className="font-mono text-[9px] text-muted">0{index + 1}</span><span className="min-w-0 flex-1 truncate">{layer.name}</span><span className="text-muted">{layer.side === "front" ? "Лицо" : "Спина"} · ~{area} см²</span><span>{formatPrice(printUnitPrice(area))}</span></div>;
        })}</div> : <p className="mt-2 text-[11px] leading-5 text-muted">Без печати — в заказ попадёт только базовое изделие. Можно вернуться и добавить принт.</p>}
      </div>
      <div className="rounded-2xl border border-line p-4 text-xs">
        <div className="flex justify-between text-muted"><span>Изделие × {design.quantity}</span><span>{formatPrice(price.base)}</span></div><div className="mt-2 flex justify-between text-muted"><span>Печать</span><span>{formatPrice(price.printing)}</span></div><div className="mt-3 flex items-end justify-between border-t border-line pt-3"><span className="font-semibold">Итого</span><span className="font-display text-2xl font-extrabold">{formatPrice(price.total)}</span></div><p className="mt-1 text-right text-[9px] text-muted">Самовывоз 0 ₽ · доставка на checkout</p>
      </div>
      <Button size="lg" className="w-full" onClick={onAdd}><ShoppingBag className="size-4" />Добавить в корзину · {formatPrice(price.total)}</Button>
      <div className="grid grid-cols-2 gap-2"><Button variant="secondary" onClick={onEdit}><Edit3 className="size-4" />Изменить</Button><Button variant="secondary" onClick={onExport} loading={exporting}><Download className="size-4" />PNG</Button></div>
    </div>
  );
}
