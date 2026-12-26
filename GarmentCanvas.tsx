"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type WheelEvent } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { Move, RotateCw, Scaling, Upload } from "lucide-react";
import { getColor, getProduct } from "@/lib/catalog";
import { recoloredGarmentImage } from "@/lib/fabric-color";
import type { PrintAsset, PrintLayer } from "@/lib/types";
import { useStudio } from "@/store/useStudio";

function DraggablePrint({ layer, asset, stageRef }: {
  layer: PrintLayer;
  asset?: PrintAsset;
  stageRef: React.RefObject<HTMLDivElement | null>;
}) {
  const selected = useStudio((state) => state.selectedPrintId === layer.id);
  const selectPrint = useStudio((state) => state.selectPrint);
  const updatePrint = useStudio((state) => state.updatePrint);
  const removePrint = useStudio((state) => state.removePrint);
  const gesture = useRef<{
    pointerId: number;
    mode: "move" | "resize" | "rotate";
    startX: number;
    startY: number;
    layer: PrintLayer;
    centerX?: number;
    centerY?: number;
    angle?: number;
  } | null>(null);

  const begin = (event: PointerEvent<HTMLElement>, mode: "move" | "resize" | "rotate") => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    event.preventDefault();
    event.stopPropagation();
    selectPrint(layer.id);
    event.currentTarget.setPointerCapture(event.pointerId);
    const rect = stageRef.current?.getBoundingClientRect();
    gesture.current = {
      pointerId: event.pointerId,
      mode,
      startX: event.clientX,
      startY: event.clientY,
      layer: { ...layer },
      centerX: rect ? rect.left + (layer.x / 100) * rect.width : undefined,
      centerY: rect ? rect.top + (layer.y / 100) * rect.height : undefined,
      angle: Math.atan2(event.clientY - (rect ? rect.top + (layer.y / 100) * rect.height : 0), event.clientX - (rect ? rect.left + (layer.x / 100) * rect.width : 0)),
    };
  };

  const onMove = (event: PointerEvent<HTMLElement>) => {
    const active = gesture.current;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!active || !rect || active.pointerId !== event.pointerId) return;
    event.preventDefault();
    if (active.mode === "move") {
      updatePrint(layer.id, {
        x: active.layer.x + ((event.clientX - active.startX) / rect.width) * 100,
        y: active.layer.y + ((event.clientY - active.startY) / rect.height) * 100,
      });
    } else if (active.mode === "resize") {
      const delta = ((event.clientX - active.startX) / rect.width) * 100;
      updatePrint(layer.id, { width: active.layer.width + delta * 1.6 });
    } else if (active.centerX !== undefined && active.centerY !== undefined && active.angle !== undefined) {
      const angle = Math.atan2(event.clientY - active.centerY, event.clientX - active.centerX);
      updatePrint(layer.id, { rotation: active.layer.rotation + ((angle - active.angle) * 180) / Math.PI });
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 5 : 1;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "+", "=", "-", "[", "]", "Delete"].includes(event.key)) event.preventDefault();
    if (event.key === "ArrowLeft") updatePrint(layer.id, { x: layer.x - step });
    if (event.key === "ArrowRight") updatePrint(layer.id, { x: layer.x + step });
    if (event.key === "ArrowUp") updatePrint(layer.id, { y: layer.y - step });
    if (event.key === "ArrowDown") updatePrint(layer.id, { y: layer.y + step });
    if (event.key === "+" || event.key === "=") updatePrint(layer.id, { width: layer.width + 2 });
    if (event.key === "-") updatePrint(layer.id, { width: layer.width - 2 });
    if (event.key === "[") updatePrint(layer.id, { rotation: layer.rotation - 5 });
    if (event.key === "]") updatePrint(layer.id, { rotation: layer.rotation + 5 });
    if (event.key === "Delete") removePrint(layer.id);
  };

  return (
    <div
      role="group"
      tabIndex={0}
      aria-label={`${layer.name}. Перетаскивайте, стрелки двигают, плюс и минус меняют размер, скобки поворачивают.`}
      className="print-layer absolute z-10 cursor-move focus-visible:outline-none"
      style={{ left: `${layer.x}%`, top: `${layer.y}%`, width: `${layer.width}%`, transform: `translate(-50%, -50%) rotate(${layer.rotation}deg)`, opacity: layer.opacity }}
      onPointerDown={(event) => begin(event, "move")}
      onPointerMove={onMove}
      onPointerUp={(event) => {
        gesture.current = null;
        if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
      }}
      onPointerCancel={() => { gesture.current = null; }}
      onFocus={() => selectPrint(layer.id)}
      onKeyDown={onKeyDown}
      onWheel={(event: WheelEvent<HTMLDivElement>) => {
        if (!selected) return;
        event.preventDefault();
        updatePrint(layer.id, { width: layer.width - event.deltaY * 0.018 });
      }}
    >
      {/* Data URLs are user-generated print assets, not remote catalog images. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset?.src} alt="" draggable={false} className="block h-auto w-full drop-shadow-[0_2px_3px_rgba(0,0,0,.18)]" />
      {selected && (
        <>
          <div className="pointer-events-none absolute -inset-2 border border-dashed border-sky/90 bg-sky/[0.025]" />
          <span className="pointer-events-none absolute -top-8 left-1/2 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-sky px-2 py-1 text-[9px] font-bold text-graphite"><Move className="size-2.5" />{layer.name}</span>
          <button
            className="print-handle absolute -right-3.5 -bottom-3.5 grid size-7 cursor-nwse-resize place-items-center rounded-full border-2 border-panel bg-lime text-graphite shadow-lg"
            onPointerDown={(event) => begin(event, "resize")}
            onPointerMove={onMove}
            onPointerUp={() => { gesture.current = null; }}
            aria-label="Изменить размер принта"
          ><Scaling className="size-3.5" /></button>
          <button
            className="print-handle absolute -top-12 left-1/2 grid size-7 -translate-x-1/2 cursor-grab place-items-center rounded-full border-2 border-panel bg-sky text-graphite shadow-lg after:absolute after:top-full after:h-5 after:w-px after:bg-sky"
            onPointerDown={(event) => begin(event, "rotate")}
            onPointerMove={onMove}
            onPointerUp={() => { gesture.current = null; }}
            aria-label="Повернуть принт"
          ><RotateCw className="size-3.5" /></button>
        </>
      )}
    </div>
  );
}

export function GarmentCanvas() {
  const productId = useStudio((state) => state.productId);
  const colorId = useStudio((state) => state.colorId);
  const side = useStudio((state) => state.side);
  const prints = useStudio((state) => state.prints);
  const assets = useStudio((state) => state.assets);
  const selectedPrintId = useStudio((state) => state.selectedPrintId);
  const selectPrint = useStudio((state) => state.selectPrint);
  const product = getProduct(productId);
  const color = getColor(productId, colorId);
  const [loadedPhotoKey, setLoadedPhotoKey] = useState<string>();
  const [photoVariant, setPhotoVariant] = useState<{ key: string; src: string }>();
  const stageRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const rotateX = useSpring(useMotionValue(0), { stiffness: 160, damping: 24 });
  const rotateY = useSpring(useMotionValue(0), { stiffness: 160, damping: 24 });
  const visiblePrints = prints.filter((layer) => layer.side === side);
  const photo = product.photos[side];
  const photoKey = `${productId}-${side}-${colorId}`;
  const loaded = loadedPhotoKey === photoKey && photoVariant?.key === photoKey;
  useEffect(() => {
    let active = true;
    recoloredGarmentImage(photo, color.hex, color.id === "white")
      .then((src) => { if (active) setPhotoVariant({ key: photoKey, src }); })
      .catch(() => { if (active) setPhotoVariant({ key: photoKey, src: photo }); });
    return () => { active = false; };
  }, [photo, color.hex, color.id, photoKey]);

  return (
    <div
      ref={stageRef}
      className="relative aspect-[4/5] w-full touch-pan-y select-none overflow-hidden rounded-[20px] border border-line bg-[var(--photo-stage)]"
      onPointerDown={(event) => { if (event.target === event.currentTarget) selectPrint(null); }}
      onPointerMove={(event) => {
        if (reduced || !stageRef.current || event.buttons) return;
        const rect = stageRef.current.getBoundingClientRect();
        rotateY.set(((event.clientX - rect.left) / rect.width - 0.5) * 3.5);
        rotateX.set(-((event.clientY - rect.top) / rect.height - 0.5) * 3.5);
      }}
      onPointerLeave={() => { rotateX.set(0); rotateY.set(0); }}
    >
      {!loaded && <div className="skeleton absolute inset-0 z-30" aria-label="Загрузка фотографии изделия" />}
      <motion.div className="absolute inset-0" style={{ rotateX, rotateY, transformPerspective: 1200 }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={photoKey} initial={{ opacity: 0, scale: 1.025 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="absolute inset-0" >
            {/* Recolored canvas variants are already optimized local WebP images. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={photoKey}
              src={photoVariant?.key === photoKey ? photoVariant.src : photoVariant?.src ?? photo}
              alt={`${product.name}, ${color.name.toLowerCase()}, вид ${side === "front" ? "спереди" : "сзади"}. ${product.credit.author}`}
              width={1200}
              height={1500}
              className="absolute inset-0 size-full object-cover"
              style={{ objectPosition: product.photoPosition }}
              onLoad={() => { if (photoVariant?.key === photoKey) setLoadedPhotoKey(photoKey); }}
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,.15),transparent_28%)] pointer-events-none" />
      {visiblePrints.length > 0 && selectedPrintId && (
        <svg className="pointer-events-none absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polygon points={product.silhouette.map((point) => `${point.x},${point.y}`).join(" ")} fill="none" stroke="rgba(90,200,250,.36)" strokeWidth=".22" strokeDasharray="1.2 1.2" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
      <div className="absolute inset-0">
        {visiblePrints.map((layer) => (
          <DraggablePrint key={layer.id} layer={layer} asset={assets.find((asset) => asset.id === layer.assetId)} stageRef={stageRef} />
        ))}
      </div>

      {prints.length === 0 && (
        <div className="pointer-events-none absolute inset-x-8 bottom-10 z-20 mx-auto flex max-w-xs items-center gap-3 rounded-2xl border border-white/15 bg-black/55 p-3.5 text-white shadow-xl backdrop-blur-lg">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-lime text-graphite"><Upload className="size-4" /></span>
          <div><p className="text-xs font-semibold">Загрузите свой принт</p><p className="mt-0.5 text-[10px] leading-4 text-white/65">Потом перетащите его в любое место изделия</p></div>
        </div>
      )}
      <div className="pointer-events-none absolute left-3 top-3 z-20 rounded-full border border-white/15 bg-black/45 px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-white/75 backdrop-blur-md">2D · фото-мокап</div>
      <div className="pointer-events-none absolute bottom-3 right-3 z-20 rounded-full border border-white/15 bg-black/45 px-2.5 py-1.5 text-[9px] font-medium text-white/70 backdrop-blur-md">{product.volume ? "Custom Lab · local mockup" : "Фото: Pexels"}</div>
    </div>
  );
}
