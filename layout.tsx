import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter, Manrope } from "next/font/google";
import { ToastProvider } from "@/components/ui/Toast";
import { StudioHydration } from "@/components/StudioHydration";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter", display: "swap" });
const manrope = Manrope({ subsets: ["latin", "cyrillic"], variable: "--font-manrope", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://custom-lab-buzuluk.ru"),
  title: { default: "Custom Lab — печать на одежде в Бузулуке за 24–48 часов", template: "%s · Custom Lab" },
  description: "Онлайн-конструктор принтов на футболках, худи и джоггерах в Бузулуке. Своё производство, примерка, розница и опт от 15 штук.",
  keywords: ["печать на футболках Бузулук", "кастомная одежда", "печать логотипов", "корпоративная одежда Бузулук", "Custom Lab"],
  openGraph: {
    title: "Custom Lab — лаборатория кастома в Бузулуке",
    description: "Загрузите принт, соберите макет и получите изделие за 24–48 часов. Розница и опт.",
    type: "website",
    locale: "ru_RU",
    siteName: "Custom Lab",
    images: [{ url: "https://images.pexels.com/photos/37704838/pexels-photo-37704838.jpeg?auto=compress&cs=tinysrgb&w=1200&h=630&fit=crop", width: 1200, height: 630, alt: "Конструктор одежды Custom Lab" }],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0B0C0E" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" data-theme="dark" suppressHydrationWarning>
      <body className={`${inter.variable} ${manrope.variable} bg-background text-foreground antialiased`}>
        <ToastProvider>{children}</ToastProvider>
        <StudioHydration />
      </body>
    </html>
  );
}
