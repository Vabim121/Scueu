"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpFromLine, CheckCheck, Layers2, PackageCheck } from "lucide-react";
import { Reveal } from "./Motion";

const steps = [
  { icon: ArrowUpFromLine, title: "Собираете макет", text: "Выбираете базу, загружаете исходники и размещаете любое число слоёв спереди и сзади.", detail: "PNG / JPG / WebP · предпросмотр цены" },
  { icon: Layers2, title: "Проверяем исходник", text: "Технолог смотрит чёткость, тонкие линии и реальный размер. Одна итерация правок макета бесплатна.", detail: "До запуска · без скрытой подготовки" },
  { icon: CheckCheck, title: "Печатаем и закрепляем", text: "Переносим DTF-плёнку на ткань под термопрессом и проверяем края после остывания.", detail: "Розница обычно 24–48 часов" },
  { icon: PackageCheck, title: "Вы получаете вещь", text: "Примеряете в мастерской, заказываете доставку по Бузулуку или забираете партию по спецификации.", detail: "Самовывоз · город · ПВЗ" },
];

function ConvergingCard({ index, progress, reduced }: { index: number; progress: ReturnType<typeof useScroll>["scrollYProgress"]; reduced: boolean | null }) {
  const startX = [-330, -90, 120, 330][index];
  const startY = [-180, 160, -150, 170][index];
  const endX = [-450, -150, 150, 450][index];
  const x = useTransform(progress, [0.08, 0.72], [reduced ? endX : startX, endX]);
  const y = useTransform(progress, [0.08, 0.72], [reduced ? 0 : startY, 0]);
  const rotate = useTransform(progress, [0.08, 0.72], [reduced ? 0 : [-8, 7, 5, -7][index], 0]);
  const scale = useTransform(progress, [0.08, 0.4, 0.72], [reduced ? 1 : 0.82, reduced ? 1 : 1.04, 1]);
  const step = steps[index];
  return <motion.article style={{ x, y, rotate, scale }} className="absolute left-1/2 top-1/2 ml-[-135px] mt-[-145px] w-[270px] rounded-[22px] border border-line bg-panel/95 p-5 shadow-[0_20px_70px_rgba(0,0,0,.3)] backdrop-blur-xl"><div className="flex items-center justify-between"><span className="grid size-10 place-items-center rounded-xl bg-lime/10 text-lime"><step.icon className="size-4" /></span><span className="font-mono text-xs text-muted">0{index + 1}</span></div><h3 className="mt-5 font-display text-lg font-bold">{step.title}</h3><p className="mt-2 text-xs leading-5 text-muted">{step.text}</p><p className="mt-4 border-t border-line pt-3 text-[9px] uppercase tracking-wider text-sky">{step.detail}</p></motion.article>;
}

export function Process() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const lineScale = useTransform(scrollYProgress, [0.15, 0.8], [0, 1]);
  const photoClip = useTransform(scrollYProgress, [0, 0.7], ["inset(20% 35% 20% 35% round 40px)", "inset(0% 0% 70% 0% round 0px)"]);
  const photoOpacity = useTransform(scrollYProgress, [0, 0.6], [0.18, 0.04]);
  return <section id="process" className="py-20 sm:py-24"><div className="section-shell"><Reveal className="relative z-10"><p className="eyebrow text-sky">02 / Как это работает</p><h2 className="display-title mt-5 max-w-4xl text-[clamp(2.6rem,5vw,4.8rem)]">От файла до вещи —<br /><span className="text-muted">четыре видимых шага.</span></h2></Reveal>
    <div ref={ref} className="relative mt-8 hidden h-[180vh] lg:block"><div className="sticky top-0 h-screen overflow-hidden"><motion.div style={{ clipPath: photoClip, opacity: photoOpacity }} className="absolute inset-0"><Image src="https://images.pexels.com/photos/27893029/pexels-photo-27893029.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1600&h=1000" alt="Печатный процесс в мастерской. Фото: HONG SON / Pexels" fill sizes="100vw" className="object-cover" /></motion.div><div className="absolute left-1/2 top-1/2 h-px w-[1200px] -translate-x-1/2 bg-line"><motion.div style={{ scaleX: lineScale }} className="h-full origin-left bg-lime shadow-[0_0_16px_rgba(182,255,59,.35)]" /></div>{steps.map((_, index) => <ConvergingCard key={index} index={index} progress={scrollYProgress} reduced={reduced} />)}<motion.p style={{ opacity: lineScale }} className="absolute bottom-[12%] left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.18em] text-muted">Скролл собирает производственную линию</motion.p></div></div>
    <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:hidden">{steps.map((step, index) => <Reveal key={step.title} delay={index * 0.05}><article className="h-full rounded-[20px] border border-line bg-panel p-5"><div className="flex items-center justify-between"><step.icon className="size-5 text-lime" /><span className="font-mono text-xs text-muted">0{index + 1}</span></div><h3 className="mt-5 font-display text-lg font-bold">{step.title}</h3><p className="mt-2 text-xs leading-5 text-muted">{step.text}</p><p className="mt-4 text-[9px] uppercase tracking-wider text-sky">{step.detail}</p></article></Reveal>)}</div>
  </div></section>;
}
