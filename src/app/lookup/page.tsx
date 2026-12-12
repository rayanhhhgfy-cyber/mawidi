"use client";
import { useState } from "react";
import { useLang } from "@/lib/i18n";
import BookingCard, { BookingView } from "@/components/BookingCard";
import { todayStr } from "@/lib/slots";

export default function LookupPage() {
  const { lang, t } = useLang();
  const [reference, setReference] = useState("");
  const [phone, setPhone] = useState("");
  const [booking, setBooking] = useState<BookingView | null>(null);
  const [error, setError] = useState("");
  const [newDate, setNewDate] = useState(todayStr(1));
  const [slots, setSlots] = useState<number[]>([]);
  const [msg, setMsg] = useState("");

  async function search(e: React.FormEvent) {
    e.preventDefault(); setError(""); setMsg("");
    const r = await fetch(`/api/bookings?reference=${encodeURIComponent(reference)}&phone=${encodeURIComponent(phone)}`);
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { setError(d.error || "غير موجود"); setBooking(null); return; }
    setBooking(d.booking);
  }
  async function cancel() {
    if (!booking) return;
    const r = await fetch(`/api/bookings/${booking.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "cancelled", phone }),
    });
    const d = await r.json().catch(() => ({}));
    if (r.ok) { setBooking(d.booking); setMsg(lang === "ar" ? "تم إلغاء الحجز" : "Booking cancelled"); }
    else setError(d.error || "خطأ");
  }
  async function loadSlots() {
    if (!booking) return;
    const biz = await fetch(`/api/slots?businessId=${(booking as unknown as { businessId: string }).businessId}&serviceId=${(booking as unknown as { serviceId: string }).serviceId}&date=${newDate}`);
    const d = await biz.json().catch(() => ({}));
    setSlots(d.slots || []);
  }
  async function reschedule(startMin: number) {
    if (!booking) return;
    const r = await fetch(`/api/bookings/${booking.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reschedule", date: newDate, startMin, phone }),
    });
    const d = await r.json().catch(() => ({}));
    if (r.ok) { setBooking(d.booking); setSlots([]); setMsg(lang === "ar" ? "تم تغيير الموعد، بانتظار تأكيد المنشأة" : "Rescheduled, awaiting confirmation"); }
    else setError(d.error || "خطأ");
  }
  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <h1 className="text-center font-display text-3xl font-bold">🔎 {t("lookup")}</h1>
      <p className="mt-2 text-center text-ink/60">{lang === "ar" ? "أدخل رقم الحجز ورقم الهاتف الذي حجزت به" : "Enter your booking reference and phone number"}</p>
      <form onSubmit={search} className="card mt-8 space-y-3 p-6">
        <input required value={reference} onChange={(e) => setReference(e.target.value)} placeholder="MWD-XXXXX" className="input text-center font-display tracking-widest" dir="ltr" />
        <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t("yourPhone")} className="input" dir="ltr" />
        {error && <p className="rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-600">{error}</p>}
        <button className="btn-primary w-full !py-3.5">{lang === "ar" ? "ابحث" : "Search"}</button>
      </form>
      {msg && <p className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-center font-bold text-emerald-700">{msg}</p>}
      {booking && (
        <div className="mt-6">
          <BookingCard b={booking}>
            {["pending", "confirmed"].includes(booking.status) && (
              <>
                <button onClick={cancel} className="btn bg-red-50 px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-100">{t("cancel")}</button>
                <div className="flex flex-wrap items-center gap-2">
                  <input type="date" value={newDate} min={todayStr()} onChange={(e) => setNewDate(e.target.value)} className="input !w-auto !py-2" />
                  <button onClick={loadSlots} className="btn-teal !px-4 !py-2 text-sm">{t("reschedule")}</button>
                </div>
              </>
            )}
          </BookingCard>
          {slots.length > 0 && (
            <div className="card mt-4 p-5">
              <div className="mb-3 font-bold">{t("chooseTime")} — {newDate}</div>
              <div className="flex flex-wrap gap-2">
                {slots.map((s) => (
                  <button key={s} onClick={() => reschedule(s)} className="slot slot-off">
                    {`${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
