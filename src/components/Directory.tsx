"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useLang, DictKey } from "@/lib/i18n";

export interface BizCard {
  id: string; slug: string; name: string; nameEn: string; category: string; city: string;
  address: string; emoji: string; gradient: string; rating: number; reviewCount: number; fromPrice: number | null;
}
const CATS: Array<{ key: string; label: DictKey; icon: string }> = [
  { key: "all", label: "all", icon: "✨" }, { key: "clinic", label: "clinic", icon: "🦷" },
  { key: "barber", label: "barber", icon: "💈" }, { key: "salon", label: "salon", icon: "💅" },
  { key: "restaurant", label: "restaurant", icon: "🍽️" }, { key: "physio", label: "physio", icon: "🏃" },
  { key: "detailing", label: "detailing", icon: "🚗" },
];
export default function Directory({ businesses }: { businesses: BizCard[] }) {
  const { lang, t } = useLang();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const filtered = useMemo(() => businesses.filter((b) =>
    (cat === "all" || b.category === cat) &&
    (q.trim() === "" || `${b.name} ${b.nameEn} ${b.city} ${b.address}`.toLowerCase().includes(q.trim().toLowerCase()))
  ), [businesses, q, cat]);
  return (
    <section id="businesses" className="mx-auto max-w-6xl px-4 py-14">
      <h2 className="font-display text-3xl font-bold md:text-4xl">{lang === "ar" ? "منشآت تقبل الحجز الآن" : "Businesses taking bookings now"}</h2>
      <div className="mt-6 flex flex-col gap-4">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search")} className="input !rounded-full !px-6 !py-4 text-lg shadow-card" />
        <div className="flex flex-wrap gap-2">
          {CATS.map((c) => (
            <button key={c.key} onClick={() => setCat(c.key)} className={`chip ${cat === c.key ? "chip-on" : "chip-off"}`}>{c.icon} {t(c.label)}</button>
          ))}
        </div>
      </div>
      {filtered.length === 0 && <p className="mt-10 text-center text-ink/60">{lang === "ar" ? "لا نتائج مطابقة — جرّب كلمة أخرى" : "No matches — try another search"}</p>}
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((b) => (
          <Link key={b.id} href={`/business/${b.slug}`} className="card group overflow-hidden transition hover:-translate-y-1 hover:shadow-soft">
            <div className={`relative h-36 bg-gradient-to-br ${b.gradient}`}>
              <div className="pattern absolute inset-0" />
              <span className="absolute bottom-4 start-5 text-6xl drop-shadow-lg transition group-hover:scale-110">{b.emoji}</span>
              <span className="badge absolute end-4 top-4 bg-white/90 text-ink">⭐ {b.rating.toFixed(1)} ({b.reviewCount})</span>
            </div>
            <div className="p-5">
              <h3 className="text-lg font-bold">{lang === "ar" ? b.name : b.nameEn}</h3>
              <p className="mt-1 text-sm text-ink/60">📍 {b.city} — {b.address}</p>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm font-semibold text-teal">{b.fromPrice != null && b.fromPrice > 0 ? `${lang === "ar" ? "يبدأ من" : "From"} ${b.fromPrice} ${t("jod")}` : lang === "ar" ? "حجز طاولة" : "Table booking"}</span>
                <span className="btn-primary !px-4 !py-2 text-sm">{t("book")}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
