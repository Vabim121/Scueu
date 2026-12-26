"use client";

import Image from "next/image";
import { useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight, MapPin, Sparkles } from "lucide-react";
import { Magnetic } from "./Motion";
import { Button } from "./ui/Button";

const workshop = "https://images.pexels.com/photos/27893067/pexels-photo-27893067.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1800&h=1200";
const shirt = "https://images.pexels.com/photos/9558766/pexels-photo-9558766.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=900&h=1200";

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const router = useRouter();
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const visualY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 170]);
  const visualScale = useTransform(scrollYProgress, [0, 1], [1, reduced ? 1 : 0.84]);
  const visualRotate = useTransform(scrollYProgress, [0, 1], [-2, reduced ? -2 : 5]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 90]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.05, reduced ? 1.05 : 1.2]);
  const transition = { duration: 0.85, ease: [0.16, 1, 0.3, 1] as const };

  return (
    <section ref={ref} id="top" className="relative flex min-h-[100svh] items-center overflow-hidden pb-16 pt-28 sm:pb-20 sm:pt-32">
      <motion.div style={{ scale: bgScale }} className="absolute inset-0 -z-30"><Image src={workshop} alt="Процесс шелкографии в мастерской. Фото: HONG SON / Pexels" fill priority sizes="100vw" className="object-cover opacity-[0.16] grayscale" /></motion.div>
      <div className="absolute inset-0 -z-20 bg-[linear-gradient(90deg,var(--background)_0%,color-mix(in_srgb,var(--background)_88%,transparent)_45%,color-mix(in_srgb,var(--background)_45%,transparent)_100%),linear-gradient(to_top,var(--background),transparent_55%)]" />
      <div className="grid-bg absolute inset-0 -z-10 opacity-50" />
      <div className="noise absolute inset-0 z-20" />
      <motion.div aria-hidden="true" animate={reduced ? undefined : { rotate: 360 }} transition={{ duration: 45, repeat: Infinity, ease: "linear" }} className="absolute -right-40 top-10 -z-10 size-[620px] rounded-full border border-lime/10 before:absolute before:inset-16 before:rounded-full before:border before:border-sky/10 after:absolute after:inset-40 after:rounded-full after:border after:border-line" />
      <div className="absolute left-[15%] top-[22%] -z-10 size-64 rounded-full bg-lime/[0.055] blur-[100px]" />

      <div className="section-shell grid items-center gap-12 lg:grid-cols-[1.1fr_.9fr] lg:gap-8">
        <motion.div style={{ y: copyY }} className="relative z-10">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...transition, delay: 0.1 }} className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted backdrop-blur-md"><MapPin className="size-3.5 text-lime" />Бузулук · Оренбургская область<span className="ml-1 size-1.5 rounded-full bg-lime shadow-[0_0_12px_#b6ff3b]" /></motion.div>
          <h1 className="display-title mt-7 text-[clamp(3.35rem,7.4vw,7.1rem)]">
            <span className="block overflow-hidden pb-1"><motion.span className="block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ ...transition, delay: 0.16 }}>Свой принт.</motion.span></span>
            <span className="block overflow-hidden pb-2"><motion.span className="block text-lime" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ ...transition, delay: 0.25 }}>За 24 часа.</motion.span></span>
          </h1>
          <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ ...transition, delay: 0.38 }} className="mt-6 max-w-xl text-base leading-7 text-muted sm:text-lg sm:leading-8">Custom Lab — лаборатория кастома в Бузулуке. Футболки, худи и джоггеры с вашим изображением. Печать за 24–48 часов, без ожидания маркетплейсов.</motion.p>
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ ...transition, delay: 0.47 }} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Magnetic><Button size="lg" onClick={() => router.push("/studio")}>Собрать заказ<ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></Button></Magnetic>
            <Magnetic><Button size="lg" variant="secondary" onClick={() => document.querySelector("#wholesale")?.scrollIntoView({ behavior: "smooth" })}>Опт от 15 шт.<span className="text-sky">−10…20%</span></Button></Magnetic>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ ...transition, delay: 0.62 }} className="mt-10 grid max-w-xl grid-cols-3 gap-3 border-t border-line pt-5">
            {[['24–48 ч', 'после макета'], ['1–14 шт.', 'розница'], ['15+ шт.', 'опт и B2B']].map(([value, label]) => <div key={label}><p className="font-display text-lg font-bold tracking-tight sm:text-xl">{value}</p><p className="mt-1 text-[10px] uppercase tracking-wider text-muted">{label}</p></div>)}
          </motion.div>
        </motion.div>

        <motion.div style={{ y: visualY, scale: visualScale, rotate: visualRotate }} initial={{ opacity: 0, x: 80, clipPath: "inset(0 0 100% 0 round 24px)" }} animate={{ opacity: 1, x: 0, clipPath: "inset(0 0 0% 0 round 24px)" }} transition={{ duration: 1.15, delay: 0.25, ease: [0.16, 1, 0.3, 1] }} className="animated-border relative mx-auto hidden aspect-[4/5] w-full max-w-[500px] overflow-hidden rounded-[24px] bg-panel shadow-[0_40px_100px_rgba(0,0,0,.45)] sm:block lg:max-w-none">
          <Image src={shirt} alt="Чёрная базовая футболка для кастомизации. Фото: MART PRODUCTION / Pexels" fill priority sizes="(max-width: 1024px) 50vw, 42vw" className="object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/10" />
          <motion.div animate={reduced ? undefined : { y: [0, -8, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} className="absolute left-5 top-5 rounded-2xl border border-white/15 bg-black/35 p-3.5 text-white backdrop-blur-xl"><div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.15em] text-white/65"><Sparkles className="size-3 text-lime" />Live configurator</div><p className="mt-2 text-xs font-semibold">Фото → принт → производство</p></motion.div>
          <div className="absolute inset-x-5 bottom-5 rounded-2xl border border-white/15 bg-black/40 p-4 text-white backdrop-blur-xl"><div className="flex items-center justify-between gap-4"><div><p className="text-[9px] uppercase tracking-[0.16em] text-lime">Custom Lab / Buzuluk</p><p className="mt-2 text-sm font-semibold">Не ждать посылку.<br />Забрать в своём городе.</p></div><span className="grid size-11 shrink-0 place-items-center rounded-full bg-lime font-display text-[11px] font-extrabold text-graphite">24H</span></div></div>
        </motion.div>
      </div>
      <motion.a href="/studio" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="absolute bottom-5 left-1/2 z-30 hidden -translate-x-1/2 items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-muted lg:flex"><ArrowDown className="size-3.5 animate-bounce" />Листайте к конструктору</motion.a>
    </section>
  );
}
