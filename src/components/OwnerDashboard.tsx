"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "@/lib/i18n";
import BookingCard, { BookingView } from "@/components/BookingCard";
import { minToTime } from "@/lib/slots";

interface Biz {
  id: string; name: string; emoji: string; slug: string;
  services: Array<{ id: string; name: string; durationMin: number; priceJod: number }>;
  staff: Array<{ id: string; name: string; title: string }>;
  hours: Array<{ dayOfWeek: number; openMin: number; closeMin: number; closed: boolean }>;
  bookings: BookingView[];
  reviews: Array<{ id: string; authorName: string; rating: number; text: string }>;
}
const DAYS = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

export default function OwnerDashboard({ businesses, stats, today }: {
  businesses: Biz[];
  stats: { todayCount: number; pendingCount: number; revenueToday: number; revenueWeek: number; revenueMonth: number };
  today: string;
}) {
  const { lang, t } = useLang();
  const router = useRouter();
  const [bizId, setBizId] = useState(businesses[0]?.id || "");
  const [tab, setTab] = useState<"today" | "week" | "manage" | "reviews">("today");
  const biz = businesses.find((b) => b.id === bizId) || businesses[0];
  const [svcForm, setSvcForm] = useState({ name: "", durationMin: 30, priceJod: 10 });
  const [staffForm, setStaffForm] = useState({ name: "", title: "" });
  const [hours, setHours] = useState(biz?.hours || []);
  const [msg, setMsg] = useState("");

  const weekDates = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() + i);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }), []);

  if (!biz) return <div className="mx-auto max-w-3xl px-4 py-16 text-center text-ink/60">لا منشآت مرتبطة بحسابك بعد</div>;

  async function setStatus(id: string, status: string) {
    await fetch(`/api/bookings/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    router.refresh();
  }
  async function post(url: string, body: unknown) {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (r.ok) { setMsg(lang === "ar" ? "تم الحفظ ✓" : "Saved ✓"); router.refresh(); }
  }
  const actionBtns = (b: BookingView) => (
    <>
      {b.status === "pending" && <button onClick={() => setStatus(b.id, "confirmed")} className="btn bg-emerald-500 px-4 py-2 text-sm font-bold text-white hover:brightness-110">✓ {t("confirmed")}</button>}
      {["pending", "confirmed"].includes(b.status) && <>
        <button onClick={() => setStatus(b.id, "completed")} className="btn-teal !px-4 !py-2 text-sm">{t("completed")}</button>
        <button onClick={() => setStatus(b.id, "no_show")} className="btn bg-ink/5 px-4 py-2 text-sm font-bold hover:bg-ink/10">{t("no_show")}</button>
        <button onClick={() => setStatus(b.id, "cancelled")} className="btn bg-red-50 px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-100">{t("cancel")}</button>
      </>}
    </>
  );
  const todayBookings = biz.bookings.filter((b) => b.date === today).sort((a, b) => a.startMin - b.startMin);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="font-display text-3xl font-bold">📊 {t("dashboard")}</h1>
        <div className="ms-auto flex flex-wrap gap-2">
          {businesses.map((b) => (
            <button key={b.id} onClick={() => { setBizId(b.id); setHours(b.hours); }} className={`chip ${biz.id === b.id ? "chip-on" : "chip-off"}`}>{b.emoji} {b.name}</button>
          ))}
        </div>
      </div>
      <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[
          [lang === "ar" ? "حجوزات اليوم" : "Today's bookings", stats.todayCount, "🗓️"],
          [lang === "ar" ? "بانتظار التأكيد" : "Pending", stats.pendingCount, "⏳"],
          [lang === "ar" ? "إيراد اليوم" : "Revenue today", `${stats.revenueToday} ${t("jod")}`, "💰"],
          [lang === "ar" ? "إيراد الأسبوع" : "Revenue week", `${stats.revenueWeek} ${t("jod")}`, "📈"],
          [lang === "ar" ? "إيراد الشهر" : "Revenue month", `${stats.revenueMonth} ${t("jod")}`, "🏆"],
        ].map(([label, value, icon]) => (
          <div key={String(label)} className="card p-5">
            <div className="text-2xl">{icon}</div>
            <div className="mt-1 font-display text-2xl font-bold">{value}</div>
            <div className="text-sm text-ink/60">{label}</div>
          </div>
        ))}
      </div>
      {msg && <p className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 font-bold text-emerald-700">{msg}</p>}
      <div className="mt-8 flex flex-wrap gap-2">
        {([["today", lang === "ar" ? "حجوزات اليوم" : "Today"], ["week", lang === "ar" ? "تقويم الأسبوع" : "Week calendar"], ["manage", lang === "ar" ? "إدارة الخدمات والفريق" : "Manage"], ["reviews", t("reviews")]] as const).map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)} className={`chip ${tab === key ? "chip-on" : "chip-off"}`}>{label}</button>
        ))}
      </div>

      {tab === "today" && (
        <div className="mt-6 space-y-4">
          {todayBookings.length === 0 && <div className="card p-10 text-center text-ink/60">{lang === "ar" ? "لا حجوزات اليوم" : "No bookings today"}</div>}
          {todayBookings.map((b) => <BookingCard key={b.id} b={b}>{actionBtns(b)}</BookingCard>)}
          <h3 className="pt-4 font-display text-xl font-bold">{lang === "ar" ? "القادمة" : "Upcoming"}</h3>
          {biz.bookings.filter((b) => b.date > today && ["pending", "confirmed"].includes(b.status))
            .sort((a, b) => a.date.localeCompare(b.date) || a.startMin - b.startMin)
            .map((b) => <BookingCard key={b.id} b={b}>{actionBtns(b)}</BookingCard>)}
        </div>
      )}
      {tab === "week" && (
        <div className="mt-6 grid gap-4 md:grid-cols-7">
          {weekDates.map((date) => (
            <div key={date} className={`card p-3 ${date === today ? "ring-2 ring-coral" : ""}`}>
              <div className="text-center text-sm font-bold">{DAYS[new Date(`${date}T12:00:00`).getDay()]}</div>
              <div className="text-center font-display text-lg font-bold">{date.slice(8)}</div>
              <div className="mt-2 space-y-2">
                {biz.bookings.filter((b) => b.date === date && b.status !== "cancelled")
                  .sort((a, b) => a.startMin - b.startMin).map((b) => (
                    <div key={b.id} className="rounded-xl bg-teal-light px-2 py-1.5 text-xs">
                      <b>{minToTime(b.startMin)}</b> {b.service.name}<br />{b.guestName}
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}
      {tab === "manage" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="card p-6">
            <h3 className="font-display text-xl font-bold">{t("services")}</h3>
            <ul className="mt-4 space-y-2">
              {biz.services.map((s) => (
                <li key={s.id} className="flex items-center justify-between rounded-2xl bg-sand px-4 py-3">
                  <span><b>{s.name}</b> <span className="text-sm text-ink/60">· {s.durationMin} {t("min")} · {s.priceJod} {t("jod")}</span></span>
                  <button onClick={() => post("/api/owner/services", { businessId: biz.id, action: "delete", id: s.id })} className="text-red-500 font-bold">✕</button>
                </li>
              ))}
            </ul>
            <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_90px_90px_auto]">
              <input value={svcForm.name} onChange={(e) => setSvcForm({ ...svcForm, name: e.target.value })} placeholder={lang === "ar" ? "خدمة جديدة" : "New service"} className="input" />
              <input type="number" value={svcForm.durationMin} onChange={(e) => setSvcForm({ ...svcForm, durationMin: Number(e.target.value) })} className="input" title={t("min")} />
              <input type="number" value={svcForm.priceJod} onChange={(e) => setSvcForm({ ...svcForm, priceJod: Number(e.target.value) })} className="input" title={t("jod")} />
              <button onClick={() => { post("/api/owner/services", { businessId: biz.id, ...svcForm }); setSvcForm({ name: "", durationMin: 30, priceJod: 10 }); }} className="btn-primary !px-4">+</button>
            </div>
          </div>
          <div className="card p-6">
            <h3 className="font-display text-xl font-bold">{t("staff")}</h3>
            <ul className="mt-4 space-y-2">
              {biz.staff.map((s) => (
                <li key={s.id} className="flex items-center justify-between rounded-2xl bg-sand px-4 py-3">
                  <span><b>{s.name}</b> <span className="text-sm text-ink/60">· {s.title}</span></span>
                  <button onClick={() => post("/api/owner/staff", { businessId: biz.id, action: "delete", id: s.id })} className="text-red-500 font-bold">✕</button>
                </li>
              ))}
            </ul>
            <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
              <input value={staffForm.name} onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })} placeholder={lang === "ar" ? "اسم الموظف" : "Staff name"} className="input" />
              <input value={staffForm.title} onChange={(e) => setStaffForm({ ...staffForm, title: e.target.value })} placeholder={lang === "ar" ? "المسمى" : "Title"} className="input" />
              <button onClick={() => { post("/api/owner/staff", { businessId: biz.id, ...staffForm }); setStaffForm({ name: "", title: "" }); }} className="btn-primary !px-4">+</button>
            </div>
          </div>
          <div className="card p-6 lg:col-span-2">
            <h3 className="font-display text-xl font-bold">🕐 {t("hours")}</h3>
            <div className="mt-4 grid gap-2 md:grid-cols-2">
              {hours.map((h, i) => (
                <div key={h.dayOfWeek} className="flex items-center gap-2 rounded-2xl bg-sand px-4 py-2.5 text-sm">
                  <b className="w-20">{DAYS[h.dayOfWeek]}</b>
                  <label className="flex items-center gap-1"><input type="checkbox" checked={h.closed} onChange={(e) => setHours(hours.map((x, j) => j === i ? { ...x, closed: e.target.checked } : x))} /> {t("closed")}</label>
                  <input type="time" disabled={h.closed} value={`${String(Math.floor(h.openMin / 60)).padStart(2, "0")}:${String(h.openMin % 60).padStart(2, "0")}`}
                    onChange={(e) => { const [hh, mm] = e.target.value.split(":").map(Number); setHours(hours.map((x, j) => j === i ? { ...x, openMin: hh * 60 + mm } : x)); }} className="input !w-auto !px-2 !py-1.5" />
                  <span>–</span>
                  <input type="time" disabled={h.closed} value={`${String(Math.floor(h.closeMin / 60)).padStart(2, "0")}:${String(h.closeMin % 60).padStart(2, "0")}`}
                    onChange={(e) => { const [hh, mm] = e.target.value.split(":").map(Number); setHours(hours.map((x, j) => j === i ? { ...x, closeMin: hh * 60 + mm } : x)); }} className="input !w-auto !px-2 !py-1.5" />
                </div>
              ))}
            </div>
            <button onClick={() => post("/api/owner/hours", { businessId: biz.id, hours })} className="btn-primary mt-4">{lang === "ar" ? "حفظ ساعات العمل" : "Save hours"}</button>
          </div>
        </div>
      )}
      {tab === "reviews" && (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {biz.reviews.map((r) => (
            <div key={r.id} className="card p-5">
              <div className="flex justify-between"><b>{r.authorName}</b><span className="text-gold">{"★".repeat(r.rating)}</span></div>
              <p className="mt-1 text-ink/70">{r.text}</p>
            </div>
          ))}
          {biz.reviews.length === 0 && <p className="text-ink/60">{lang === "ar" ? "لا تقييمات بعد" : "No reviews yet"}</p>}
        </div>
      )}
    </div>
  );
}
