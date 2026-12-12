"use client";
import { useRouter } from "next/navigation";
import { useLang } from "@/lib/i18n";
import { StatusBadge } from "@/components/BookingCard";

interface Biz { id: string; name: string; emoji: string; city: string; category: string; active: boolean; owner: { name: string; email: string }; _count: { bookings: number; reviews: number } }
interface Usr { id: string; name: string; email: string; role: string }
interface Bk { id: string; reference: string; date: string; status: string; guestName: string; totalJod: number; business: { name: string }; service: { name: string } }

export default function AdminPanel({ businesses, users, bookings, stats }: {
  businesses: Biz[]; users: Usr[]; bookings: Bk[];
  stats: { businesses: number; users: number; bookings: number; revenue: number };
}) {
  const { lang, t } = useLang();
  const router = useRouter();
  async function toggle(id: string, active: boolean) {
    await fetch(`/api/admin/businesses/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ active }) });
    router.refresh();
  }
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold">🛡️ {t("admin")}</h1>
      <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[[t("businesses"), stats.businesses, "🏪"], [lang === "ar" ? "المستخدمون" : "Users", stats.users, "👥"],
          [lang === "ar" ? "كل الحجوزات" : "All bookings", stats.bookings, "🗓️"],
          [lang === "ar" ? "إيرادات مكتملة" : "Completed revenue", `${stats.revenue} ${t("jod")}`, "💰"]].map(([label, value, icon]) => (
          <div key={String(label)} className="card p-5">
            <div className="text-2xl">{icon}</div>
            <div className="mt-1 font-display text-2xl font-bold">{value}</div>
            <div className="text-sm text-ink/60">{label}</div>
          </div>
        ))}
      </div>
      <h2 className="mt-10 font-display text-2xl font-bold">{t("businesses")}</h2>
      <div className="mt-4 space-y-3">
        {businesses.map((b) => (
          <div key={b.id} className="card flex flex-wrap items-center gap-3 p-4">
            <span className="text-3xl">{b.emoji}</span>
            <div className="min-w-48 flex-1">
              <b>{b.name}</b>
              <div className="text-sm text-ink/60">{b.city} · {b.owner.name} · {b._count.bookings} {lang === "ar" ? "حجز" : "bookings"} · {b._count.reviews} ⭐</div>
            </div>
            <span className={`badge ${b.active ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-600"}`}>{b.active ? (lang === "ar" ? "فعّالة" : "Active") : (lang === "ar" ? "معطّلة" : "Inactive")}</span>
            <button onClick={() => toggle(b.id, !b.active)} className={b.active ? "btn bg-red-50 px-4 py-2 text-sm font-bold text-red-600" : "btn-teal !px-4 !py-2 text-sm"}>
              {b.active ? (lang === "ar" ? "تعطيل" : "Deactivate") : (lang === "ar" ? "تفعيل" : "Activate")}
            </button>
          </div>
        ))}
      </div>
      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl font-bold">{lang === "ar" ? "المستخدمون" : "Users"}</h2>
          <div className="card mt-4 divide-y divide-teal/10">
            {users.map((u) => (
              <div key={u.id} className="flex items-center justify-between px-5 py-3">
                <span><b>{u.name}</b> <span className="text-sm text-ink/50" dir="ltr">{u.email}</span></span>
                <span className="badge bg-teal-light text-teal-dark">{u.role}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h2 className="font-display text-2xl font-bold">{lang === "ar" ? "أحدث الحجوزات" : "Latest bookings"}</h2>
          <div className="card mt-4 divide-y divide-teal/10">
            {bookings.map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-2 px-5 py-3 text-sm">
                <span><b>{b.business.name}</b> · {b.service.name}<br /><span className="text-ink/50">{b.guestName} · {b.date} · <span dir="ltr">{b.reference}</span></span></span>
                <StatusBadge status={b.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
