"use client";

import { useEffect, useState } from "react";
import { Crop, RotateCcw } from "lucide-react";
import type { PrintAsset } from "@/lib/types";
import { transformAsset, type TransformOptions } from "@/lib/image-utils";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

const initial: TransformOptions = { zoom: 1, rotation: 0, offsetX: 0, offsetY: 0 };

export function TransformModal({ asset, open, onClose, onSave }: {
  asset?: PrintAsset;
  open: boolean;
  onClose: () => void;
  onSave: (asset: PrintAsset) => void;
}) {
  const [options, setOptions] = useState<TransformOptions>(initial);
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => setOptions(initial));
    return () => cancelAnimationFrame(frame);
  }, [open, asset?.id]);
  if (!asset) return null;

  const set = (key: keyof TransformOptions, value: number) => setOptions((current) => ({ ...current, [key]: value }));
  const save = async () => {
    setSaving(true);
    try {
      onSave(await transformAsset(asset, options));
      onClose();
    } catch (error) {
      toast({ kind: "error", message: "Не удалось применить кадрирование", detail: error instanceof Error ? error.message : undefined });
    } finally {
      setSaving(false);
    }
  };

  const controls: { key: keyof TransformOptions; label: string; min: number; max: number; step: number; unit: string }[] = [
    { key: "zoom", label: "Масштаб кадра", min: 1, max: 3, step: 0.01, unit: "×" },
    { key: "rotation", label: "Поворот исходника", min: -180, max: 180, step: 1, unit: "°" },
    { key: "offsetX", label: "Сдвиг по горизонтали", min: -50, max: 50, step: 1, unit: "%" },
    { key: "offsetY", label: "Сдвиг по вертикали", min: -50, max: 50, step: 1, unit: "%" },
  ];

  return (
    <Modal open={open} onClose={onClose} title="Кадр, масштаб и поворот" description="Рамка показывает итоговую область PNG. Всё за её пределами будет обрезано." className="sm:max-w-2xl">
      <div className="grid gap-6 sm:grid-cols-[1fr_220px]">
        <div className="grid place-items-center rounded-2xl border border-line bg-[var(--photo-stage)] p-4">
          <div className="relative max-h-[340px] w-full overflow-hidden rounded-xl border border-dashed border-sky/60 bg-[linear-gradient(45deg,rgba(255,255,255,.04)_25%,transparent_25%,transparent_75%,rgba(255,255,255,.04)_75%),linear-gradient(45deg,rgba(255,255,255,.04)_25%,transparent_25%,transparent_75%,rgba(255,255,255,.04)_75%)] bg-[length:20px_20px] bg-[position:0_0,10px_10px]" style={{ aspectRatio: `${asset.width}/${asset.height}` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset.src} alt="Предпросмотр кадрирования" className="size-full object-fill transition-transform duration-100" style={{ transform: `translate(${options.offsetX}%, ${options.offsetY}%) rotate(${options.rotation}deg) scale(${options.zoom})` }} />
          </div>
        </div>
        <div className="space-y-4">
          {controls.map((control) => (
            <label key={control.key} className="block text-xs text-muted">
              <span className="mb-1.5 flex justify-between gap-2"><span>{control.label}</span><span className="font-mono text-foreground">{options[control.key].toFixed(control.step < 1 ? 2 : 0)}{control.unit}</span></span>
              <input type="range" min={control.min} max={control.max} step={control.step} value={options[control.key]} onChange={(event) => set(control.key, Number(event.target.value))} />
            </label>
          ))}
          <Button variant="ghost" size="sm" className="w-full" onClick={() => setOptions(initial)}><RotateCcw className="size-3.5" />Сбросить кадр</Button>
        </div>
      </div>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onClose}>Отмена</Button>
        <Button onClick={() => void save()} loading={saving}><Crop className="size-4" />Применить к изображению</Button>
      </div>
    </Modal>
  );
}
