"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useDropzone } from "react-dropzone";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Building2, CheckCircle2, Clock3, Download, FileCheck2, FileText, Minus, PackageCheck, Paperclip, Plus, Send, Truck, X } from "lucide-react";
import { getColor, getProduct, PRODUCTS, SIZES } from "@/lib/catalog";
import { calculateWholesalePrice, formatPrice, wholesaleDiscount } from "@/lib/pricing";
import { wholesaleSchema, type WholesaleValues } from "@/lib/validation";
import type { DesignSnapshot, Size } from "@/lib/types";
import { useStudio } from "@/store/useStudio";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { Reveal } from "./Motion";

const emptyRun = (): Record<Size, number> => ({ XS: 0, S: 0, M: 15, L: 0, XL: 0, XXL: 0 });
const MIN_DEADLINE = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
const b2b = [
  { icon: FileCheck2, title: "Договор и документы", text: "Счёт, договор, УПД для юрлиц и ИП. Работаем по безналичному расчёту." },
  { icon: PackageCheck, title: "Образец перед партией", text: "Печатаем и закрепляем один экземпляр. Запускаем тираж после вашего подтверждения." },
  { icon: Clock3, title: "Срок в спецификации", text: "Обычно 3–7 рабочих дней после макета и базы. Срочный выпуск рассчитываем отдельно." },
  { icon: Truck, title: "Бузулук и район", text: "Доставим партию в школу, колледж или на объект. Отгрузка из мастерской без маркетплейсов." },
];

export function Wholesale() {
  const prints = useStudio((state) => state.prints);
  const assets = useStudio((state) => state.assets);
  const [sizeRun, setSizeRun] = useState<Record<Size, number>>(emptyRun);
  const [files, setFiles] = useState<File[]>([]);
  const [success, setSuccess] = useState<{ number: string; total: number }>();
  const toast = useToast();
  const { register, handleSubmit, control, setValue, reset, formState: { errors, isSubmitting } } = useForm<WholesaleValues>({
    resolver: zodResolver(wholesaleSchema),
    defaultValues: { organization: "", contactName: "", phone: "", email: "", productId: "tshirt", colorId: "white", deadline: "", comment: "", urgent: false },
  });
  const productId = useWatch({ control, name: "productId" });
  const colorId = useWatch({ control, name: "colorId" });
  const urgent = useWatch({ control, name: "urgent" });
  const product = getProduct(productId);
  const quantity = SIZES.reduce((sum, size) => sum + (sizeRun[size] || 0), 0);
  const design = useMemo<DesignSnapshot>(() => ({ productId, colorId, size: "M", quantity: 1, prints, assets }), [productId, colorId, prints, assets]);
  const estimate = calculateWholesalePrice({ design, quantity, urgent });
  const discount = wholesaleDiscount(quantity);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    multiple: true, maxFiles: 5, maxSize: 15 * 1024 * 1024,
    accept: { "image/*": [".jpg", ".jpeg", ".png", ".webp", ".svg"], "application/pdf": [".pdf"], "application/postscript": [".ai", ".eps"] },
    onDrop: (accepted, rejected) => {
      setFiles((current) => [...current, ...accepted].slice(0, 5));
      if (rejected.length) toast({ kind: "error", message: "Часть файлов не добавлена", detail: "До 5 файлов: изображение, PDF, AI или EPS, каждый до 15 МБ." });
    },
  });

  const changeSize = (size: Size, value: number) => setSizeRun((current) => ({ ...current, [size]: Math.max(0, Math.min(1000, Math.round(value || 0))) }));
  const setProduct = (id: WholesaleValues["productId"]) => {
    setValue("productId", id, { shouldValidate: true });
    const next = getProduct(id);
    if (!next.colors.some((color) => color.id === colorId)) setValue("colorId", next.colors[0].id);
  };

  const downloadEstimate = () => {
    const rows = [["Custom Lab — предварительная смета"], ["Изделие", product.name], ["Цвет", getColor(productId, colorId).name], ["Принтов на изделии", String(prints.length)], ...SIZES.filter((size) => sizeRun[size] > 0).map((size) => [`Размер ${size}`, String(sizeRun[size])]), ["Количество", String(quantity)], ["Скидка", `${Math.round(discount * 100)}%`], ["Срочность", urgent ? "12%" : "нет"], ["Итого, RUB", String(estimate.total)], ["Цена за шт., RUB", String(estimate.perUnit)], ["Примечание", "Предварительный расчёт. Итог зависит от проверки исходников и наличия базы."]];
    const csv = `\uFEFF${rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(";")).join("\n")}`;
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = `custom-lab-smeta-${quantity}.csv`; anchor.click(); URL.revokeObjectURL(url);
  };

  const submit = handleSubmit(async (values) => {
    if (quantity < 15) { toast({ kind: "error", message: "Добавьте минимум 15 изделий", detail: `Сейчас в размерной сетке ${quantity} шт.` }); return; }
    const form = new FormData();
    form.append("payload", JSON.stringify({ ...values, sizeRun, design }));
    files.forEach((file) => form.append("files", file));
    try {
      const response = await fetch("/api/wholesale", { method: "POST", body: form });
      const result = await response.json() as { requestNumber?: string; estimate?: { total: number }; error?: string };
      if (!response.ok || !result.requestNumber) throw new Error(result.error ?? "Сервер не принял заявку");
      setSuccess({ number: result.requestNumber, total: result.estimate?.total ?? estimate.total });
    } catch (error) { toast({ kind: "error", message: "Заявка не отправлена", detail: error instanceof Error ? error.message : "Проверьте соединение. Данные формы сохранены.", duration: 7000 }); }
  });

  return (
    <section id="wholesale" className="relative overflow-hidden py-20 sm:py-28">
      <div className="absolute inset-0 -z-10 bg-surface/40" />
      <div className="section-shell">
        <Reveal className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end"><div><p className="eyebrow text-sky">03 / Custom Lab для команд</p><h2 className="display-title mt-5 max-w-4xl text-[clamp(2.7rem,5.6vw,5.2rem)]">Опт от 15 штук.<br /><span className="text-muted">Смета без переписки.</span></h2></div><p className="max-w-md text-sm leading-6 text-muted">Формы для классов и колледжей, спецодежда, merch для компаний Бузулука и района. Размеры, логотип и дедлайн — в одной заявке.</p></Reveal>
        <Reveal delay={0.08} className="mt-10 grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(350px,.85fr)]">
          <div className="rounded-[24px] border border-line bg-panel p-4 sm:p-6">
            {success ? <div className="grid min-h-[560px] place-items-center text-center"><div><span className="mx-auto grid size-16 place-items-center rounded-full bg-lime/10 text-lime"><CheckCircle2 className="size-8" /></span><h3 className="mt-5 font-display text-2xl font-bold">Запрос КП сохранён</h3><p className="mt-2 font-mono text-sm text-lime">{success.number}</p><p className="mx-auto mt-4 max-w-md text-sm leading-6 text-muted">Предварительная сумма — {formatPrice(success.total)}. Технолог проверит вложения, наличие базы и пришлёт коммерческое предложение на указанный email.</p><div className="mt-6 flex flex-wrap justify-center gap-2"><Button onClick={() => { setSuccess(undefined); reset(); setFiles([]); setSizeRun(emptyRun()); }}>Новая заявка</Button><Button variant="secondary" onClick={downloadEstimate}><Download className="size-4" />Скачать расчёт</Button></div></div></div> :
            <form onSubmit={(event) => void submit(event)} noValidate className="space-y-6">
              <div className="flex items-center gap-3 border-b border-line pb-5"><span className="grid size-10 place-items-center rounded-xl bg-sky/10 text-sky"><Building2 className="size-5" /></span><div><h3 className="text-sm font-bold">Параметры партии</h3><p className="mt-1 text-[11px] text-muted">Поля со звёздочкой обязательны</p></div></div>
              <div className="grid gap-4 sm:grid-cols-2"><label><span className="field-label">Организация / школа / колледж *</span><input className="field" placeholder="Например, МБОУ СОШ № 4" {...register("organization")} />{errors.organization && <span className="field-error">{errors.organization.message}</span>}</label><label><span className="field-label">Контактное лицо *</span><input className="field" autoComplete="name" {...register("contactName")} />{errors.contactName && <span className="field-error">{errors.contactName.message}</span>}</label><label><span className="field-label">Телефон *</span><input className="field" type="tel" autoComplete="tel" placeholder="+7 900 000-00-00" {...register("phone")} />{errors.phone && <span className="field-error">{errors.phone.message}</span>}</label><label><span className="field-label">Email для КП *</span><input className="field" type="email" autoComplete="email" placeholder="name@company.ru" {...register("email")} />{errors.email && <span className="field-error">{errors.email.message}</span>}</label></div>
              <div className="grid gap-4 sm:grid-cols-2"><label><span className="field-label">Изделие *</span><select className="field" value={productId} onChange={(event) => setProduct(event.target.value as WholesaleValues["productId"])}>{PRODUCTS.map((item) => <option key={item.id} value={item.id}>{item.name} · {formatPrice(item.wholesalePrice)}</option>)}</select></label><label><span className="field-label">Цвет *</span><select className="field" {...register("colorId")}>{product.colors.map((color) => <option key={color.id} value={color.id}>{color.name}</option>)}</select></label></div>
              <fieldset><div className="mb-3 flex items-end justify-between"><legend className="field-label mb-0">Размерная сетка *</legend><span className={`text-xs font-bold ${quantity >= 15 ? "text-lime" : "text-amber-300"}`}>{quantity} шт.</span></div><div className="overflow-hidden rounded-xl border border-line"><div className="grid grid-cols-6 bg-surface text-center text-[10px] font-semibold text-muted">{SIZES.map((size) => <div key={size} className="border-r border-line p-2 last:border-0">{size}</div>)}</div><div className="grid grid-cols-6">{SIZES.map((size) => <div key={size} className="border-r border-line p-1.5 last:border-0"><input type="number" min="0" max="1000" value={sizeRun[size]} onChange={(event) => changeSize(size, Number(event.target.value))} className="w-full min-w-0 bg-transparent py-2 text-center text-xs font-bold outline-none" aria-label={`Количество размера ${size}`} /><div className="flex justify-center gap-1"><button type="button" onClick={() => changeSize(size, sizeRun[size] - 1)} className="grid size-5 place-items-center rounded text-muted hover:bg-surface" aria-label={`Убавить ${size}`}><Minus className="size-2.5" /></button><button type="button" onClick={() => changeSize(size, sizeRun[size] + 1)} className="grid size-5 place-items-center rounded text-muted hover:bg-surface" aria-label={`Прибавить ${size}`}><Plus className="size-2.5" /></button></div></div>)}</div></div>{quantity < 15 && <p className="mt-2 text-[11px] text-amber-300">Ещё {15 - quantity} шт. до оптовых условий. Для меньшего тиража используйте розничный конструктор.</p>}</fieldset>
              <div className="grid gap-4 sm:grid-cols-2"><label><span className="field-label">Желаемая дата готовности *</span><input className="field" type="date" min={MIN_DEADLINE} {...register("deadline")} />{errors.deadline && <span className="field-error">{errors.deadline.message}</span>}</label><label className="flex cursor-pointer items-center gap-3 self-end rounded-xl border border-line bg-surface p-3"><input type="checkbox" {...register("urgent")} className="size-4 accent-[#b6ff3b]" /><span><span className="block text-xs font-semibold">Нужен срочный выпуск</span><span className="mt-1 block text-[10px] text-muted">+12% к смете, после подтверждения мощности</span></span></label></div>
              <div><span className="field-label">Логотип, эскиз или ТЗ · до 5 файлов</span><div {...getRootProps()} className={`rounded-xl border border-dashed p-4 text-center transition ${isDragActive ? "border-lime bg-lime/5" : "border-line bg-surface"}`}><input {...getInputProps()} /><Paperclip className="mx-auto size-5 text-muted" /><p className="mt-2 text-xs font-semibold">Перетащите файлы или нажмите</p><p className="mt-1 text-[10px] text-muted">JPG, PNG, WebP, SVG, PDF, AI, EPS · до 15 МБ каждый</p></div>{files.length > 0 && <div className="mt-2 space-y-1.5">{files.map((file, index) => <div key={`${file.name}-${file.lastModified}`} className="flex items-center gap-2 rounded-lg bg-surface px-3 py-2 text-[11px]"><FileText className="size-3.5 text-sky" /><span className="min-w-0 flex-1 truncate">{file.name}</span><span className="text-muted">{(file.size / 1024 / 1024).toFixed(1)} МБ</span><button type="button" onClick={() => setFiles((current) => current.filter((_, i) => i !== index))} aria-label={`Удалить ${file.name}`}><X className="size-3.5" /></button></div>)}</div>}</div>
              <label><span className="field-label">Комментарий</span><textarea className="field min-h-24" maxLength={1200} placeholder="Нанесение на рукаве, индивидуальные номера, упаковка по классам, реквизиты для счёта" {...register("comment")} /></label>
              <Button type="submit" size="lg" className="w-full" loading={isSubmitting} disabled={quantity < 15}><Send className="size-4" />Запросить КП · {formatPrice(estimate.total)}</Button>
            </form>}
          </div>

          <div className="space-y-5">
            <div className="animated-border rounded-[24px] bg-panel p-5 sm:p-6">
              <p className="eyebrow text-lime">Автоматическая смета</p><div className="mt-5 flex items-end justify-between"><div><p className="font-display text-4xl font-extrabold tracking-tight">{formatPrice(estimate.total)}</p><p className="mt-1 text-xs text-muted">{formatPrice(estimate.perUnit)} / изделие</p></div><span className="rounded-full bg-lime px-3 py-1.5 text-xs font-bold text-graphite">−{Math.round(discount * 100)}%</span></div>
              <div className="mt-5 space-y-2 border-y border-line py-4 text-xs"><div className="flex justify-between text-muted"><span>База · {quantity} шт.</span><span>{formatPrice(estimate.garment)}</span></div><div className="flex justify-between text-muted"><span>Печать · {prints.length} слоёв из конструктора</span><span>{formatPrice(estimate.printing)}</span></div><div className="flex justify-between text-muted"><span>Скидка за тираж</span><span className="text-lime">−{formatPrice(estimate.discount)}</span></div>{urgent && <div className="flex justify-between text-muted"><span>Срочный выпуск</span><span>+{formatPrice(estimate.urgency)}</span></div>}</div>
              <div className="mt-4 grid grid-cols-3 gap-2">{[{ range: "15–49", value: 0.1 }, { range: "50–99", value: 0.15 }, { range: "100+", value: 0.2 }].map((tier) => <div key={tier.range} className={`rounded-xl border p-2.5 text-center ${discount === tier.value ? "border-lime/50 bg-lime/[0.07]" : "border-line"}`}><p className="text-[10px] text-muted">{tier.range} шт.</p><p className="mt-1 text-sm font-bold">−{tier.value * 100}%</p></div>)}</div>
              <Link href="/studio" className="mt-4 flex items-center justify-between rounded-xl bg-surface p-3 text-[11px] text-muted transition hover:text-foreground"><span>{prints.length ? "Изменить принты для этой сметы" : "Добавить принты в конструкторе"}</span><ArrowRight className="size-3.5 text-sky" /></Link>
              <button onClick={downloadEstimate} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-2 text-[11px] font-semibold text-sky hover:underline"><Download className="size-3.5" />Скачать предварительную смету CSV</button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">{b2b.map((item) => <div key={item.title} className="rounded-2xl border border-line bg-panel p-4"><item.icon className="size-4 text-sky" /><h3 className="mt-3 text-xs font-bold">{item.title}</h3><p className="mt-1.5 text-[11px] leading-5 text-muted">{item.text}</p></div>)}</div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
