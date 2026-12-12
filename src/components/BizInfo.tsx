"use client";
import { useLang } from "@/lib/i18n";
import { minToTime, minToTimeEn } from "@/lib/slots";

const DAYS_AR = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const DAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export default function BizInfo({ hours, staff, reviews }: {
  hours: Array<{ dayOfWeek: number; openMin: number; closeMin: number; closed: boolean }>;
  staff: Array<{ id: string; name: string; title: string }>;
  reviews: Array<{ id: string; authorName: string; rating: number; text: string }>;
}) {
  const { lang, t } = useLang();
  const today = new Date().getDay();
  return (
    <div className="space-y-6">
      <div className="card p-6">
        <h3 className="font-display text-xl font-bold">🕐 {t("hours")}</h3>
        <ul className="mt-4 space-y-2 text-sm">
          {hours.map((h) => (
            <li key={h.dayOfWeek} className={`flex justify-between rounded-xl px-3 py-2 ${h.dayOfWeek === today ? "bg-teal-light font-bold text-teal-dark" : ""}`}>
              <span>{lang === "ar" ? DAYS_AR[h.dayOfWeek] : DAYS_EN[h.dayOfWeek]}</span>
              <span>{h.closed ? t("closed") : `${lang === "ar" ? minToTime(h.openMin) : minToTimeEn(h.openMin)} – ${lang === "ar" ? minToTime(h.closeMin) : minToTimeEn(h.closeMin)}`}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="card p-6">
        <h3 className="font-display text-xl font-bold">👥 {t("staff")}</h3>
        <ul className="mt-4 space-y-3">
          {staff.map((s) => (
            <li key={s.id} className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-teal to-coral font-display font-bold text-white">{s.name.slice(0, 1)}</span>
              <span><span className="block font-bold">{s.name}</span><span className="block text-sm text-ink/60">{s.title}</span></span>
            </li>
          ))}
        </ul>
      </div>
      <div className="card p-6">
        <h3 className="font-display text-xl font-bold">⭐ {t("reviews")}</h3>
        <ul className="mt-4 space-y-4">
          {reviews.map((r) => (
            <li key={r.id} className="border-b border-teal/10 pb-3 last:border-0">
              <div className="flex items-center justify-between">
                <b>{r.authorName}</b>
                <span className="text-gold">{"★".repeat(r.rating)}<span className="text-ink/20">{"★".repeat(5 - r.rating)}</span></span>
              </div>
              <p className="mt-1 text-sm text-ink/70">{r.text}</p>
            </li>
          ))}
          {reviews.length === 0 && <p className="text-sm text-ink/60">{lang === "ar" ? "لا تقييمات بعد" : "No reviews yet"}</p>}
        </ul>
      </div>
    </div>
  );
}
