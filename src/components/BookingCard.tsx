"use client";
import { useLang } from "@/lib/i18n";
import { minToTime, minToTimeEn } from "@/lib/slots";

export interface BookingView {
  id: string; reference: string; date: string; startMin: number; endMin: number;
  status: string; totalJod: number; depositJod: number; paymentStatus: string;
  guestName: string; guestPhone: string;
  business: { name: string; nameEn: string; emoji: string; slug: string };
  service: { name: string; nameEn: string; durationMin: number };
  staff: { name: string } | null;
  review?: { rating: number } | null;
}
const STATUS_STYLE: Record<string, string> = {
  pending: "bg-gold/20 text-yellow-800", confirmed: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-600", completed: "bg-teal-light text-teal-dark", no_show: "bg-ink/10 text-ink/60",
};
export function StatusBadge({ status }: { status: string }) {
  const { t } = useLang();
  const key = status as "pending" | "confirmed" | "cancelled" | "completed" | "no_show";
  return <span className={`badge ${STATUS_STYLE[status] || STATUS_STYLE.pending}`}>{t(key)}</span>;
}
export default function BookingCard({ b, children }: { b: BookingView; children?: React.ReactNode }) {
  const { lang, t } = useLang();
  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-start gap-3">
        <span className="text-4xl">{b.business.emoji}</span>
        <div className="min-w-48 flex-1">
          <div className="font-bold">{lang === "ar" ? b.business.name : b.business.nameEn}</div>
          <div className="text-sm text-ink/65">{lang === "ar" ? b.service.name : b.service.nameEn}{b.staff ? ` · ${b.staff.name}` : ""}</div>
          <div className="mt-1 text-sm font-semibold text-teal">
            🗓️ {b.date} · {lang === "ar" ? minToTime(b.startMin) : minToTimeEn(b.startMin)}
          </div>
          <div className="mt-1 text-xs text-ink/50">{t("reference")}: <span dir="ltr" className="font-bold">{b.reference}</span> · {b.guestName} · <span dir="ltr">{b.guestPhone}</span></div>
        </div>
        <div className="text-end">
          <StatusBadge status={b.status} />
          <div className="mt-2 font-display text-lg font-bold">{b.totalJod} {t("jod")}</div>
          {b.depositJod > 0 && <div className="text-xs text-coral">{t("deposit")}: {b.depositJod.toFixed(2)} {t("jod")}</div>}
        </div>
      </div>
      {children && <div className="mt-4 flex flex-wrap gap-2 border-t border-teal/10 pt-4">{children}</div>}
    </div>
  );
}
