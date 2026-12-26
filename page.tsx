import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Droplets, ScanSearch, ThermometerSun } from "lucide-react";
import { Header } from "@/components/Header";
import { Process } from "@/components/Process";
import { Footer } from "@/components/Footer";
import { Reveal } from "@/components/Motion";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Как это работает", description: "Как Custom Lab проверяет макет, печатает и закрепляет принт на одежде в Бузулуке. Сроки, подготовка файлов и уход за изделием." };

const details = [
  { icon: ScanSearch, title: "Что проверяет технолог", text: "Фактический размер в сантиметрах, разрешение, полупрозрачные края, мелкий текст и контраст с цветом ткани. Если элемент тоньше технологического минимума, предложим увеличить его или изменить исходник до оплаты." },
  { icon: ThermometerSun, title: "Как закрепляется DTF", text: "Изображение печатается на плёнке, покрывается термоклеем и переносится на ткань под прессом. Температуру и время подбирают под базу. После остывания снимают плёнку и контрольно проверяют края." },
  { icon: Droplets, title: "Как ухаживать за вещью", text: "Перед стиркой выверните наизнанку. Деликатный режим до 30 °C, без отбеливателя и агрессивного пятновыводителя по принту. Не сушите на батарее и не гладьте изображение; с лицевой стороны гладьте ткань вокруг него." },
];

export default function HowItWorksPage() {
  return <><Header /><main><section className="pb-10 pt-36 sm:pt-44"><div className="section-shell"><Link href="/" className="inline-flex items-center gap-2 text-xs text-muted hover:text-foreground"><ArrowLeft className="size-3.5" />На главную</Link><Reveal><p className="eyebrow mt-10 text-lime">Производство без чёрного ящика</p><h1 className="display-title mt-6 max-w-5xl text-[clamp(3rem,7vw,6.5rem)]">Как файл становится<br /><span className="text-muted">вашей одеждой.</span></h1><p className="mt-7 max-w-2xl text-base leading-8 text-muted">Конструктор показывает расположение и предварительную цену. За ним следует ручная проверка: мы не отправляем в печать нечитаемый макет только потому, что он прошёл форму.</p><Link href="/studio" className="mt-8 inline-block"><Button size="lg">Открыть конструктор<ArrowRight className="size-4" /></Button></Link></Reveal></div></section><Process /><section className="pb-24"><div className="section-shell grid gap-4 lg:grid-cols-3">{details.map((item, index) => <Reveal key={item.title} delay={index * 0.07}><article className="h-full rounded-[22px] border border-line bg-panel p-6"><item.icon className="size-5 text-sky" /><h2 className="mt-6 font-display text-xl font-bold">{item.title}</h2><p className="mt-3 text-sm leading-7 text-muted">{item.text}</p></article></Reveal>)}</div></section></main><Footer /></>;
}
