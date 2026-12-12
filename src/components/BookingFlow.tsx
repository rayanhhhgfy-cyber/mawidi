"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useLang } from "@/lib/i18n";
import { minToTime, minToTimeEn, todayStr } from "@/lib/slots";

export interface FlowData {
  business: { id: string; name: string; nameEn: string; depositPercent: number };
  services: Array<{ id: string; name: string; nameEn: string; durationMin: number; priceJod: number }>;
  staff: Array<{ id: string; name: string; title: string }>;
}
export default function BookingFlow({ business, services, staff }: FlowData) {
  const { lang, t } = useLang();
  const [serviceId, setServiceId] = useState(services[0]?.id || "");
  const [staffId, setStaffId] = useState<string>("");
  const [date, setDate] = useState(todayStr(1));
  const [slots, setSlots] = useState<number[]>([]);
  const [slot, setSlot] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ reference: string } | null>(null);
  const service = useMemo(() => services.find((s) => s.id === serviceId), [services, serviceId]);
  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => todayStr(i)), []);

  const loadSlots = useCallback(async () => {
    if (!serviceId || !date) return;
    const q = new URLSearchParams({ businessId: business.id, serviceId, date });
    if (staffId) q.set("staffId", staffId);
    const r = await fetch(`/api/slots?${q}`);
    const d = await r.json().catch(() => ({}));
    setSlots(d.slots || []); setSlot(null);
  }, [business.id, serviceId, staffId, date]);
  useEffect(() => { loadSlots(); }, [loadSlots]);
  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((d) => {
      if (d.user) { setName(d.user.name); setPhone(d.user.phone || ""); }
    }).catch(() => {});
  }, []);

  async function submit() {
    setError(""); setBusy(true);
    const r = await fetch("/api/bookings", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ businessId: business.id, serviceId, staffId: staffId || null, date, startMin: slot, name, phone }),
    });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setError(d.error || "حدث خطأ"); loadSlots(); return; }
    setDone({ reference: d.booking.reference });
  }

  if (done) return (
    <div className="card p-8 text-center">
      <div className="text-6xl">🎉</div>
      <h3 className="mt-3 font-display text-2xl font-bold">{t("bookingDone")}</h3>
      <p className="mt-2 text-ink/70">{lang === "ar" ? "سيصلك تأكيد من المنشأة قريباً. احتفظ برقم الحجز:" : "The business will confirm shortly. Keep your reference:"}</p>
      <div className="mx-auto mt-4 w-fit rounded-2xl bg-teal-light px-6 py-3 font-display text-2xl font-bold tracking-widest text-teal-dark" dir="ltr">{done.reference}</div>
      <p className="mt-4 text-sm text-ink/60">{service && (lang === "ar" ? service.name : service.nameEn)} — {date} — {slot != null && (lang === "ar" ? minToTime(slot) : minToTimeEn(slot))}</p>
    </div>
  );

  return (
    <div className="card p-6 md:p-8" id="book">
      <h3 className="font-display text-2xl font-bold">{t("book")}</h3>
      <div className="mt-6 space-y-7">
        <div>
          <div className="mb-3 font-bold">1. {t("chooseService")}</div>
          <div className="grid gap-2 sm:grid-cols-2">
            {services.map((s) => (
              <button key={s.id} onClick={() => setServiceId(s.id)}
                className={`rounded-2xl border p-4 text-start transition ${serviceId === s.id ? "border-coral bg-coral/5 ring-2 ring-coral/30" : "border-teal/15 hover:border-teal"}`}>
                <div className="font-bold">{lang === "ar" ? s.name : s.nameEn}</div>
                <div className="mt-1 text-sm text-ink/60">⏱ {s.durationMin} {t("min")} · <b className="text-teal">{s.priceJod} {t("jod")}</b></div>
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-3 font-bold">2. {t("chooseStaff")}</div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setStaffId("")} className={`chip ${staffId === "" ? "chip-on" : "chip-off"}`}>✨ {t("anyStaff")}</button>
            {staff.map((s) => (
              <button key={s.id} onClick={() => setStaffId(s.id)} className={`chip ${staffId === s.id ? "chip-on" : "chip-off"}`}>{s.name}</button>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-3 font-bold">3. {t("chooseDate")}</div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {days.map((d) => {
              const dt = new Date(`${d}T12:00:00`);
              const label = dt.toLocaleDateString(lang === "ar" ? "ar-JO" : "en-GB", { weekday: "short" });
              return (
                <button key={d} onClick={() => setDate(d)}
                  className={`min-w-16 rounded-2xl border px-3 py-2.5 text-center transition ${date === d ? "border-coral bg-coral text-white shadow-soft" : "border-teal/15 bg-white hover:border-coral"}`}>
                  <div className="text-xs font-semibold">{label}</div>
                  <div className="font-display text-lg font-bold">{dt.getDate()}</div>
                  <div className="text-[11px] opacity-70">{dt.toLocaleDateString(lang === "ar" ? "ar-JO" : "en-GB", { month: "short" })}</div>
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <div className="mb-3 font-bold">4. {t("chooseTime")}</div>
          {slots.length === 0 ? <p className="rounded-2xl bg-sand px-4 py-3 text-ink/60">{t("noSlots")}</p> : (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
              {slots.map((s) => (
                <button key={s} onClick={() => setSlot(s)} className={`slot ${slot === s ? "slot-on" : "slot-off"}`}>
                  {lang === "ar" ? minToTime(s) : minToTimeEn(s)}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t("yourName")} className="input" />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t("yourPhone")} className="input" dir="ltr" inputMode="tel" />
        </div>
        {service && (
          <div className="space-y-1 rounded-2xl bg-sand p-4 text-sm">
            <div className="flex justify-between"><span>{t("total")}</span><b>{service.priceJod} {t("jod")}</b></div>
            {business.depositPercent > 0
              ? <div className="flex justify-between text-coral"><span>{t("deposit")} ({business.depositPercent}%)</span><b>{(Math.round(service.priceJod * business.depositPercent) / 100).toFixed(2)} {t("jod")}</b></div>
              : <div className="flex justify-between text-teal"><span>{t("payAtVenue")}</span><span>✓</span></div>}
          </div>
        )}
        {error && <p className="rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-600">{error}</p>}
        <button disabled={busy || slot == null || !name || !phone} onClick={submit} className="btn-primary w-full !py-4 text-lg">
          {busy ? "…" : t("confirm")}
        </button>
      </div>
    </div>
  );
}
