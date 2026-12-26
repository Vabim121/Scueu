"use client";

import { useState } from "react";
import { useDropzone } from "react-dropzone";
import { AlertTriangle, Check, Crop, FileImage, ImagePlus, LoaderCircle, Sparkles, Type, UploadCloud, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { createTextAsset, fileToAsset, removeImageBackground, validateImageFile } from "@/lib/image-utils";
import type { PrintAsset } from "@/lib/types";
import { useStudio } from "@/store/useStudio";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { TransformModal } from "./TransformModal";

export function PrintUploader() {
  const [mode, setMode] = useState<"file" | "text">("file");
  const [pending, setPending] = useState<PrintAsset>();
  const [reading, setReading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [processLabel, setProcessLabel] = useState("Подготавливаем нейросеть");
  const [cropOpen, setCropOpen] = useState(false);
  const [text, setText] = useState("СДЕЛАНО В БУЗУЛУКЕ");
  const [textColor, setTextColor] = useState("#B6FF3B");
  const [font, setFont] = useState<"sans" | "display" | "mono">("display");
  const addPrint = useStudio((state) => state.addPrint);
  const side = useStudio((state) => state.side);
  const viewMode = useStudio((state) => state.viewMode);
  const toast = useToast();

  const readFile = async (file: File) => {
    const validation = validateImageFile(file);
    if (validation) { toast({ kind: "error", message: "Файл не принят", detail: validation }); return; }
    setReading(true);
    try { setPending(await fileToAsset(file)); }
    catch (error) { toast({ kind: "error", message: "Ошибка загрузки", detail: error instanceof Error ? error.message : "Попробуйте другой файл" }); }
    finally { setReading(false); }
  };

  const onDrop = (accepted: File[]) => { if (accepted[0]) void readFile(accepted[0]); };
  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    multiple: false,
    noClick: true,
    noKeyboard: true,
    maxSize: 15 * 1024 * 1024,
    accept: { "image/jpeg": [".jpg", ".jpeg"], "image/png": [".png"], "image/webp": [".webp"] },
    onDropRejected: (rejections) => toast({ kind: "error", message: "Файл не принят", detail: rejections[0]?.errors[0]?.code === "file-too-large" ? "Максимальный размер — 15 МБ." : "Поддерживаются JPG, PNG и WebP." }),
  });

  const removeBackground = async () => {
    if (!pending) return;
    setRemoving(true);
    setProcessLabel("Загружаем модель при первом запуске");
    try {
      const result = await removeImageBackground(pending, (key, current, total) => {
        setProcessLabel(key.includes("fetch") ? `Загрузка модели ${Math.round((current / Math.max(total, 1)) * 100)}%` : "Отделяем объект от фона");
      });
      setPending(result);
      toast({ kind: "success", message: "Фон удалён локально в браузере", detail: "Проверьте края изображения перед добавлением." });
    } catch (error) {
      toast({ kind: "error", message: "Фон не удалён", detail: error instanceof Error ? error.message : "Можно оставить исходник как есть.", duration: 7000 });
    } finally { setRemoving(false); }
  };

  const commit = (asset: PrintAsset) => {
    try {
      addPrint(asset);
      setPending(undefined);
      toast({ kind: "success", message: `Принт добавлен ${side === "front" ? "спереди" : "сзади"}`, detail: viewMode === "3d" ? "Принт уже на 3D-модели. Для свободного перемещения переключитесь на 2D; размер и поворот доступны в слоях." : "Перетащите его на изделии. Можно добавить следующий слой." });
    } catch (error) { toast({ kind: "error", message: "Слой не добавлен", detail: error instanceof Error ? error.message : undefined }); }
  };

  const addText = async () => {
    setReading(true);
    try { commit(await createTextAsset(text, textColor, font)); }
    catch (error) { toast({ kind: "error", message: "Текст не добавлен", detail: error instanceof Error ? error.message : undefined }); }
    finally { setReading(false); }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 rounded-xl border border-line bg-surface p-1" role="tablist" aria-label="Тип принта">
        <button role="tab" aria-selected={mode === "file"} onClick={() => setMode("file")} className={`flex min-h-9 items-center justify-center gap-2 rounded-lg text-xs font-semibold transition ${mode === "file" ? "bg-surface-strong text-foreground shadow-sm" : "text-muted"}`}><FileImage className="size-3.5" />Изображение</button>
        <button role="tab" aria-selected={mode === "text"} onClick={() => setMode("text")} className={`flex min-h-9 items-center justify-center gap-2 rounded-lg text-xs font-semibold transition ${mode === "text" ? "bg-surface-strong text-foreground shadow-sm" : "text-muted"}`}><Type className="size-3.5" />Надпись / номер</button>
      </div>

      {mode === "text" ? (
        <div className="space-y-4 rounded-2xl border border-line bg-surface p-4">
          <label><span className="field-label">Текст принта · до 48 знаков</span><input className="field" value={text} maxLength={48} onChange={(event) => setText(event.target.value)} placeholder="Например, 07 или БУЗУЛУК" /></label>
          <div className="grid grid-cols-[1fr_auto] gap-3">
            <label><span className="field-label">Начертание</span><select className="field" value={font} onChange={(event) => setFont(event.target.value as typeof font)}><option value="display">Manrope ExtraBold</option><option value="sans">Inter Bold</option><option value="mono">Моноширинный</option></select></label>
            <label><span className="field-label">Цвет</span><input type="color" value={textColor} onChange={(event) => setTextColor(event.target.value)} className="h-[46px] w-14 cursor-pointer rounded-xl border border-line bg-surface p-1.5" aria-label="Цвет надписи" /></label>
          </div>
          <Button className="w-full" onClick={() => void addText()} loading={reading} disabled={!text.trim()}><Type className="size-4" />Добавить {side === "front" ? "спереди" : "сзади"}</Button>
          <p className="text-[11px] leading-5 text-muted">Текст создаётся как прозрачный PNG. После добавления его можно дублировать, кадрировать и поворачивать.</p>
        </div>
      ) : (
        <>
          <div {...getRootProps()} className={`relative rounded-2xl border border-dashed p-4 transition-colors ${isDragActive ? "border-lime bg-lime/5" : "border-line bg-surface"}`}>
            <input {...getInputProps()} aria-label="Загрузить принт" />
            <AnimatePresence mode="wait">
              {reading || removing ? (
                <motion.div key="processing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-3 text-center">
                  <div className="skeleton mx-auto mb-4 h-36 w-full max-w-[260px] rounded-xl" />
                  <LoaderCircle className="mx-auto size-5 animate-spin text-lime" />
                  <p className="mt-3 text-xs font-semibold">{reading ? "Читаем и оптимизируем файл" : "Удаляем фон на устройстве"}</p>
                  <p className="mt-1 text-[11px] text-muted">{reading ? "Исходное разрешение сохранено в метаданных" : processLabel}</p>
                </motion.div>
              ) : pending ? (
                <motion.div key="preview" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                  <div className="relative grid min-h-44 place-items-center overflow-hidden rounded-xl border border-line bg-[linear-gradient(45deg,rgba(255,255,255,.04)_25%,transparent_25%,transparent_75%,rgba(255,255,255,.04)_75%),linear-gradient(45deg,rgba(255,255,255,.04)_25%,transparent_25%,transparent_75%,rgba(255,255,255,.04)_75%)] bg-[length:20px_20px] bg-[position:0_0,10px_10px] p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={pending.src} alt="Загруженный принт" className="max-h-44 max-w-full object-contain" />
                    <button onClick={() => setPending(undefined)} className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-black/55 text-white" aria-label="Убрать загруженный файл"><X className="size-3.5" /></button>
                    {pending.backgroundRemoved && <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-lime px-2 py-1 text-[9px] font-bold text-graphite"><Check className="size-3" />PNG с прозрачностью</span>}
                  </div>
                  <div className="mt-3 flex items-start justify-between gap-3">
                    <div className="min-w-0"><p className="truncate text-xs font-semibold">{pending.name}</p><p className="mt-0.5 text-[10px] text-muted">{pending.width} × {pending.height} px · оптимизировано для проекта</p></div>
                    <Button variant="ghost" size="sm" onClick={() => setCropOpen(true)}><Crop className="size-3.5" />Кадр</Button>
                  </div>
                  {pending.lowResolution && <div className="mt-3 flex gap-2 rounded-xl border border-amber-400/20 bg-amber-400/[0.07] p-3 text-[11px] leading-5 text-amber-200"><AlertTriangle className="mt-0.5 size-4 shrink-0" /><span>Длинная сторона меньше 1500 px. На крупном принте возможна потеря чёткости — лучше загрузить исходник больше.</span></div>}
                  <div className="mt-4 grid gap-2">
                    {!pending.backgroundRemoved && <Button variant="secondary" onClick={() => void removeBackground()}><Sparkles className="size-4 text-lime" />Убрать фон</Button>}
                    <Button onClick={() => commit(pending)}><ImagePlus className="size-4" />{pending.backgroundRemoved ? "Добавить на изделие" : "Оставить как есть"}</Button>
                  </div>
                  {!pending.backgroundRemoved && <p className="mt-2 text-center text-[10px] leading-4 text-muted">Удаление фона требует сеть для первой загрузки модели. Исходник никуда не отправляется.</p>}
                </motion.div>
              ) : (
                <motion.button key="dropzone" type="button" onClick={open} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex min-h-44 w-full flex-col items-center justify-center rounded-xl px-5 text-center transition hover:bg-surface-strong">
                  <span className="grid size-11 place-items-center rounded-2xl border border-line bg-panel text-lime"><UploadCloud className="size-5" /></span>
                  <span className="mt-3 text-sm font-semibold">{isDragActive ? "Отпустите файл здесь" : "Перетащите принт сюда"}</span>
                  <span className="mt-1 text-xs text-muted">или нажмите, чтобы выбрать</span>
                  <span className="mt-3 text-[10px] uppercase tracking-wider text-muted">JPG · PNG · WebP / до 15 МБ</span>
                </motion.button>
              )}
            </AnimatePresence>
          </div>
          <div className="flex items-center gap-2 text-[10px] leading-4 text-muted"><span className="size-1.5 rounded-full bg-sky" />Рекомендуем PNG от 1500 px по длинной стороне. Добавляйте файлы по одному — каждый станет отдельным слоем.</div>
        </>
      )}
      <TransformModal asset={pending} open={cropOpen} onClose={() => setCropOpen(false)} onSave={setPending} />
    </div>
  );
}
