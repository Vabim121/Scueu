"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { Box, Expand, Image as ImageIcon, RotateCcw, Sparkles } from "lucide-react";
import { getColor, getProduct } from "@/lib/catalog";
import { useStudio } from "@/store/useStudio";
import { useToast } from "@/components/ui/Toast";
import { GarmentCanvas } from "./GarmentCanvas";

const Garment3D = dynamic(() => import("./Garment3D"), { ssr: false, loading: () => <div className="skeleton aspect-[4/5] rounded-[20px]" /> });

export function PreviewPanel() {
  const productId = useStudio((state) => state.productId);
  const colorId = useStudio((state) => state.colorId);
  const side = useStudio((state) => state.side);
  const viewMode = useStudio((state) => state.viewMode);
  const setSide = useStudio((state) => state.setSide);
  const setViewMode = useStudio((state) => state.setViewMode);
  const product = getProduct(productId);
  const color = getColor(productId, colorId);
  const [webglFailed, setWebglFailed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const toast = useToast();
  const previewInView = useInView(containerRef, { once: true, margin: "320px" });

  useEffect(() => {
    if (viewMode === "3d" && !product.volume) {
      setViewMode("2d");
      toast({ kind: "info", message: `Для ${product.shortName.toLowerCase()} пока точный 2D-макет`, detail: "Объёмные mesh-модели сейчас доступны для футболки и худи. Front/back, слои и tilt работают без ограничений." });
    }
  }, [product.volume, product.shortName, viewMode, setViewMode, toast]);

  useEffect(() => {
    if (viewMode !== "3d") return;
    try {
      const canvas = document.createElement("canvas");
      const supported = Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
      const frame = requestAnimationFrame(() => {
        setWebglFailed(!supported);
        if (!supported) toast({ kind: "info", message: "WebGL недоступен", detail: "Показываем 2D front/back с плавным tilt. Макет полностью сохранён." });
      });
      return () => cancelAnimationFrame(frame);
    } catch {
      const frame = requestAnimationFrame(() => setWebglFailed(true));
      return () => cancelAnimationFrame(frame);
    }
  }, [viewMode, toast]);

  const fullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await containerRef.current?.requestFullscreen();
    } catch { toast({ kind: "error", message: "Полноэкранный режим заблокирован браузером" }); }
  };

  return (
    <div ref={containerRef} className="glass min-w-0 rounded-[24px] bg-panel p-2.5 sm:p-3 fullscreen:grid fullscreen:place-items-center fullscreen:bg-background fullscreen:p-8">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex rounded-xl border border-line bg-surface p-1" aria-label="Режим предпросмотра">
          <button onClick={() => setViewMode("2d")} className={`flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-[11px] font-semibold transition ${viewMode === "2d" ? "bg-surface-strong text-foreground" : "text-muted"}`} aria-pressed={viewMode === "2d"}><ImageIcon className="size-3.5" />2D</button>
          <button onClick={() => setViewMode("3d")} disabled={!product.volume} title={product.volume ? "Объёмная 3D-модель" : "3D пока доступно для футболки и худи"} className={`flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-[11px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-30 ${viewMode === "3d" ? "bg-lime text-graphite" : "text-muted"}`} aria-pressed={viewMode === "3d"}><Box className="size-3.5" />3D{product.volume && <Sparkles className="size-3" />}</button>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-xl border border-line bg-surface p-1" aria-label="Сторона изделия">
            <button onClick={() => setSide("front")} className={`min-h-9 rounded-lg px-3 text-[11px] font-semibold transition ${side === "front" ? "bg-lime text-graphite" : "text-muted"}`} aria-pressed={side === "front"}>Спереди</button>
            <button onClick={() => setSide("back")} className={`min-h-9 rounded-lg px-3 text-[11px] font-semibold transition ${side === "back" ? "bg-lime text-graphite" : "text-muted"}`} aria-pressed={side === "back"}>Сзади</button>
          </div>
          <button onClick={() => void fullscreen()} className="grid size-10 place-items-center rounded-xl border border-line text-muted transition hover:text-foreground" aria-label="На весь экран"><Expand className="size-4" /></button>
        </div>
      </div>
      <div className="mx-auto min-w-0 w-full max-w-[680px] fullscreen:max-w-[760px]">
        {viewMode === "3d" && !webglFailed && product.volume ? (previewInView ? <Garment3D /> : <div className="skeleton aspect-[4/5] rounded-[20px]" />) : <GarmentCanvas />}
      </div>
      <div className="flex items-center justify-between gap-3 px-2 pb-1 pt-3 text-[10px] text-muted">
        <p className="truncate">{product.name} · {color.name}</p>
        <p className="hidden shrink-0 items-center gap-1.5 min-[430px]:flex"><RotateCcw className="size-3" />{viewMode === "3d" && !webglFailed ? "Вращение в 3D · позиция принта редактируется в 2D" : "Tilt-превью · реальное фото"}</p>
      </div>
    </div>
  );
}
