"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useLang } from "@/lib/i18n";
import BookingCard, { BookingView } from "@/components/BookingCard";
import { todayStr } from "@/lib/slots";

export default function MyPage() {
  const { lang, t } = useLang();
  const [bookings, setBookings] = useState<BookingView[]>([]);
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const [reviewFor, setReviewFor] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const r = await fetch("/api/bookings");
    const d = await r.json().catch(() => ({}));
    setBookings(d.bookings || []);
  }, []);
  useEffect(() => { load(); }, [load]);

  const today = todayStr();
  const upcoming = bookings.filter((b) => b.date >= today && ["pending", "confirmed"].includes(b.status));
  const past = bookings.filter((b) => !(b.date >= today && ["pending", "confirmed"].includes(b.status)));
  const shown = tab === "upcoming" ? upcoming : past;

  async function cancel(id: string) {
    await fetch(`/api/bookings/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "cancelled" }) });
    load();
  }
  async function sendReview(bookingId: string) {
    const r = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bookingId, rating, text }) });
    if (r.ok) { setReviewFor(null); setText(""); setMsg(lang === "ar" ? "شكراً لتقييمك!" : "Thanks for your review!"); load(); }
  }
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="font-display text-3xl font-bold">🗓️ {t("myBookings")}</h1>
      {msg && <p className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 font-bold text-emerald-700">{msg}</p>}
      <div className="mt-6 flex gap-2">
        <button onClick={() => setTab("upcoming")} className={`chip ${tab === "upcoming" ? "chip-on" : "chip-off"}`}>{t("upcoming")} ({upcoming.length})</button>
        <button onClick={() => setTab("past")} className={`chip ${tab === "past" ? "chip-on" : "chip-off"}`}>{t("past")} ({past.length})</button>
      </div>
      <div className="mt-6 space-y-4">
        {shown.length === 0 && (
          <div className="card p-10 text-center">
            <div className="text-5xl">📭</div>
            <p className="mt-3 text-ink/60">{lang === "ar" ? "لا حجوزات هنا بعد" : "No bookings here yet"}</p>
            <Link href="/#businesses" className="btn-primary mt-4">{t("book")}</Link>
          </div>
        )}
        {shown.map((b) => (
          <BookingCard key={b.id} b={b}>
            {["pending", "confirmed"].includes(b.status) && (
              <button onClick={() => cancel(b.id)} className="btn bg-red-50 px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-100">{t("cancel")}</button>
            )}
            <Link href={`/business/${b.business.slug}`} className="btn-ghost text-sm">{lang === "ar" ? "احجز مجدداً" : "Book again"}</Link>
            {b.status === "completed" && !b.review && (
              <button onClick={() => setReviewFor(reviewFor === b.id ? null : b.id)} className="btn-teal !px-4 !py-2 text-sm">⭐ {lang === "ar" ? "قيّم تجربتك" : "Leave a review"}</button>
            )}
            {b.review && <span className="badge bg-gold/20 text-yellow-800">⭐ {b.review.rating}/5</span>}
            {reviewFor === b.id && (
              <div className="w-full space-y-3 rounded-2xl bg-sand p-4">
                <div className="flex gap-1 text-3xl">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} onClick={() => setRating(n)} className={n <= rating ? "text-gold" : "text-ink/20"}>★</button>
                  ))}
                </div>
                <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} className="input" placeholder={lang === "ar" ? "كيف كانت تجربتك؟" : "How was your experience?"} />
                <button onClick={() => sendReview(b.id)} className="btn-primary !px-5 !py-2.5">{lang === "ar" ? "إرسال التقييم" : "Send review"}</button>
              </div>
            )}
          </BookingCard>
        ))}
      </div>
    </div>
  );
}
