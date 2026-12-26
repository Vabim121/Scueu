"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, ShoppingBag, X } from "lucide-react";
import { BrandMark } from "./Brand";
import { useStudio } from "@/store/useStudio";
import { ThemeToggle } from "./ThemeToggle";

const links = [
  { href: "/studio", label: "Конструктор" },
  { href: "/how-it-works", label: "Производство" },
  { href: "/#wholesale", label: "Опт" },
  { href: "/#contacts", label: "Контакты" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const count = useStudio((state) => state.cart.length);
  const openCart = () => {
    if (!document.querySelector("#studio")) {
      sessionStorage.setItem("custom-lab-open-cart", "1");
      router.push("/studio");
      return;
    }
    document.querySelector("#studio")?.scrollIntoView({ behavior: "smooth" });
    window.setTimeout(() => window.dispatchEvent(new Event("custom-lab-open-cart")), 350);
  };
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between rounded-2xl border border-line bg-background/75 px-4 shadow-[0_8px_40px_rgba(0,0,0,.12)] backdrop-blur-xl sm:px-5">
        <Link href="/#top" className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none" aria-label="Custom Lab — на главную">
          <BrandMark className="size-9 text-foreground" />
          <span className="hidden font-display text-lg font-extrabold tracking-[-0.04em] min-[380px]:inline">CUSTOM LAB<span className="text-lime">.</span></span>
        </Link>
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Основная навигация">
          {links.map((link) => <Link key={link.href} href={link.href} className="rounded-md text-[13px] font-medium text-muted transition hover:text-foreground focus-visible:outline-none">{link.label}</Link>)}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button onClick={openCart} className="relative flex h-10 items-center gap-2 rounded-full border border-line bg-surface px-3.5 text-xs font-semibold transition hover:border-lime/40 focus-visible:outline-none" aria-label={`Корзина, позиций: ${count}`}>
            <ShoppingBag className="size-4" /><span className="hidden sm:inline">Корзина</span>
            <span className="grid min-w-5 place-items-center rounded-full bg-lime px-1 py-0.5 text-[10px] font-bold text-graphite">{count}</span>
          </button>
          <button onClick={() => setOpen((value) => !value)} className="grid size-10 place-items-center rounded-full border border-line lg:hidden" aria-label={open ? "Закрыть меню" : "Открыть меню"} aria-expanded={open}>
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav initial={{ opacity: 0, y: -12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.98 }} className="mx-auto mt-2 grid max-w-[1440px] gap-1 rounded-2xl border border-line bg-panel p-3 shadow-xl lg:hidden" aria-label="Мобильная навигация">
            {links.map((link) => <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="rounded-xl px-4 py-3 text-sm font-medium text-muted hover:bg-surface hover:text-foreground">{link.label}</Link>)}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
