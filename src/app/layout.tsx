import type { Metadata } from "next";
import "./globals.css";
import { LangProvider } from "@/lib/i18n";
import Nav from "@/components/Nav";

export const metadata: Metadata = {
  title: "موعدي Mawidi — احجز موعدك بثواني",
  description: "منصة حجوزات عربية للعيادات والصالونات والمطاعم في الأردن. Arabic-first booking platform for clinics, salons and restaurants in Jordan.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <LangProvider>
          <Nav />
          <main className="min-h-[70vh]">{children}</main>
          <footer className="mt-20 bg-ink text-white">
            <div className="mx-auto max-w-6xl px-4 py-12 grid gap-8 md:grid-cols-3">
              <div>
                <div className="font-display text-2xl font-bold">موعدي <span className="text-coral">Mawidi</span></div>
                <p className="mt-2 text-white/70 text-sm">احجز موعدك بثواني — عيادات، صالونات، مطاعم وأكثر في إربد وعمّان.</p>
              </div>
              <div className="text-sm text-white/70 space-y-2">
                <div className="text-white font-bold">المنصة</div>
                <a className="block hover:text-coral" href="/#businesses">تصفح المنشآت</a>
                <a className="block hover:text-coral" href="/lookup">تتبع حجزك</a>
                <a className="block hover:text-coral" href="/register">أنشئ حساباً</a>
              </div>
              <div className="text-sm text-white/70 space-y-2">
                <div className="text-white font-bold">لأصحاب المنشآت</div>
                <a className="block hover:text-coral" href="/login">لوحة التحكم</a>
                <p>حجوزات على مدار الساعة، بدون مكالمات فائتة.</p>
              </div>
            </div>
            <div className="border-t border-white/10 py-4 text-center text-xs text-white/50">Mawidi © 2026 — Built by Rayyan Aljamal</div>
          </footer>
        </LangProvider>
      </body>
    </html>
  );
}
