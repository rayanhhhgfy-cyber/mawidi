"use client";
import Link from "next/link";
import { useLang } from "@/lib/i18n";

export default function Hero({ totalBookings, businessCount }: { totalBookings: number; businessCount: number }) {
  const { lang, t } = useLang();
  return (
    <>
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="absolute inset-0 bg-gradient-to-bl from-teal via-ink to-ink" />
        <div className="pattern absolute inset-0 opacity-60" />
        <div className="absolute -top-24 -end-24 h-96 w-96 rounded-full bg-coral/30 blur-3xl" />
        <div className="absolute -bottom-32 start-10 h-80 w-80 rounded-full bg-gold/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 md:grid-cols-2 md:py-28">
          <div>
            <span className="badge bg-coral text-white">{lang === "ar" ? "🇯🇴 صُنع في الأردن" : "🇯🇴 Made in Jordan"}</span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-tight md:text-6xl">{t("heroTitle")}</h1>
            <p className="mt-4 max-w-lg text-lg text-white/75">{t("heroSub")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#businesses" className="btn-primary text-lg">{t("book")} ←</a>
              <Link href="/lookup" className="btn border border-white/30 px-6 py-3 text-white hover:bg-white/10">{t("lookup")}</Link>
            </div>
            <div className="mt-10 flex gap-8 text-center">
              <div><div className="font-display text-3xl font-bold text-gold">{businessCount}+</div><div className="text-xs text-white/60">{t("businesses")}</div></div>
              <div><div className="font-display text-3xl font-bold text-gold">{totalBookings}+</div><div className="text-xs text-white/60">{lang === "ar" ? "حجز منجز" : "bookings made"}</div></div>
              <div><div className="font-display text-3xl font-bold text-gold">24/7</div><div className="text-xs text-white/60">{lang === "ar" ? "حجز فوري" : "instant booking"}</div></div>
            </div>
          </div>
          <div className="relative hidden md:block">
            <div className="card rotate-2 p-6 text-ink shadow-soft">
              <div className="flex items-center justify-between">
                <div className="font-bold">🦷 {lang === "ar" ? "عيادة الابتسامة" : "Smile Dental"}</div>
                <span className="badge bg-teal-light text-teal">{t("confirmed")}</span>
              </div>
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between rounded-2xl bg-sand px-4 py-3"><span>{lang === "ar" ? "تنظيف وتلميع" : "Cleaning & polish"}</span><b>25 {t("jod")}</b></div>
                <div className="flex justify-between rounded-2xl bg-sand px-4 py-3"><span>{lang === "ar" ? "الموعد" : "When"}</span><b>{lang === "ar" ? "غداً 10:00 ص" : "Tomorrow 10:00 AM"}</b></div>
                <div className="flex justify-between rounded-2xl bg-sand px-4 py-3"><span>{t("reference")}</span><b dir="ltr">MWD-8K2QX</b></div>
              </div>
              <div className="btn-primary mt-5 w-full">{lang === "ar" ? "أضف إلى التقويم" : "Add to calendar"}</div>
            </div>
            <div className="card absolute -bottom-8 -start-6 -rotate-3 px-5 py-4 text-ink shadow-soft">
              <div className="text-sm font-bold">🔔 {lang === "ar" ? "تذكير قبل موعدك" : "Reminder before your visit"}</div>
              <div className="text-xs text-ink/60">{lang === "ar" ? "لن تنسى موعداً بعد اليوم" : "Never miss an appointment again"}</div>
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 pt-14">
        <h2 className="text-center font-display text-3xl font-bold">{t("howTitle")}</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[[t("step1"), "🔍"], [t("step2"), "🗓️"], [t("step3"), "🎉"]].map(([label, icon], i) => (
            <div key={i} className="card p-6 text-center">
              <div className="text-5xl">{icon}</div>
              <div className="mt-3 font-display text-sm font-bold text-coral">0{i + 1}</div>
              <div className="mt-1 text-lg font-bold">{label}</div>
            </div>
          ))}
        </div>
        <div className="relative mt-14 overflow-hidden rounded-[2rem] bg-gradient-to-l from-teal to-teal-dark p-8 text-white shadow-soft md:p-12">
          <div className="pattern absolute inset-0" />
          <div className="relative flex flex-wrap items-center gap-6">
            <div className="min-w-64 flex-1">
              <h3 className="font-display text-3xl font-bold">{t("forBusiness")}</h3>
              <p className="mt-2 max-w-xl text-white/80">{t("forBusinessSub")}</p>
            </div>
            <Link href="/login" className="btn bg-white px-7 py-3.5 text-lg text-teal-dark shadow-soft hover:scale-105">{t("dashboard")} ←</Link>
          </div>
        </div>
      </section>
    </>
  );
}
