"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";
import { usePathname, useRouter } from "next/navigation";

type Me = { id: string; name: string; role: string } | null;
export default function Nav() {
  const { lang, setLang, t } = useLang();
  const [me, setMe] = useState<Me>(null);
  const [notes, setNotes] = useState<Array<{ id: string; title: string; body: string; read: boolean }>>([]);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((d) => setMe(d.user)).catch(() => {});
    fetch("/api/notifications").then((r) => r.json()).then((d) => setNotes(d.notifications || [])).catch(() => {});
  }, [pathname]);
  const unread = notes.filter((n) => !n.read).length;
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setMe(null); router.push("/"); router.refresh();
  }
  return (
    <header className="sticky top-0 z-40 bg-ink/95 backdrop-blur text-white shadow-soft">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-coral text-xl shadow-soft">📅</span>
          <span className="leading-tight">
            <span className="block font-display text-lg font-bold">{t("brand")}</span>
            <span className="block text-[11px] text-white/60">{t("tagline")}</span>
          </span>
        </Link>
        <nav className="ms-auto hidden items-center gap-1 text-sm font-semibold md:flex">
          <Link className="rounded-full px-3 py-2 hover:bg-white/10" href="/#businesses">{t("businesses")}</Link>
          <Link className="rounded-full px-3 py-2 hover:bg-white/10" href="/lookup">{t("lookup")}</Link>
          {me?.role === "customer" && <Link className="rounded-full px-3 py-2 hover:bg-white/10" href="/my">{t("myBookings")}</Link>}
          {me?.role === "owner" && <Link className="rounded-full px-3 py-2 hover:bg-white/10" href="/dashboard">{t("dashboard")}</Link>}
          {me?.role === "admin" && <Link className="rounded-full px-3 py-2 hover:bg-white/10" href="/admin">{t("admin")}</Link>}
        </nav>
        <div className="relative ms-auto md:ms-0">
          <button aria-label={t("notifications")} onClick={() => setOpen(!open)} className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-white/10">
            🔔{unread > 0 && <span className="absolute -top-0.5 -end-0.5 grid h-5 w-5 place-items-center rounded-full bg-coral text-[11px] font-bold">{unread}</span>}
          </button>
          {open && (
            <div className="absolute end-0 top-12 w-80 max-w-[85vw] rounded-3xl bg-white p-3 text-ink shadow-soft">
              <div className="px-2 pb-2 font-bold">{t("notifications")}</div>
              {notes.length === 0 && <p className="px-2 pb-2 text-sm text-ink/60">{lang === "ar" ? "لا إشعارات بعد" : "No notifications yet"}</p>}
              {notes.slice(0, 6).map((n) => (
                <div key={n.id} className={`rounded-2xl px-3 py-2 ${n.read ? "" : "bg-teal-light"}`}>
                  <div className="text-sm font-bold">{n.title}</div>
                  <div className="text-sm text-ink/70">{n.body}</div>
                </div>
              ))}
            </div>
          )}
        </div>
        <button onClick={() => setLang(lang === "ar" ? "en" : "ar")} className="rounded-full border border-white/25 px-3 py-1.5 text-sm font-bold hover:bg-white/10">
          {lang === "ar" ? "EN" : "عربي"}
        </button>
        {me ? (
          <div className="flex items-center gap-2">
            <span className="hidden text-sm font-semibold sm:block">{me.name}</span>
            <button onClick={logout} className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-bold hover:bg-coral">{t("logout")}</button>
          </div>
        ) : (
          <Link href="/login" className="btn-primary !px-4 !py-2 text-sm">{t("login")}</Link>
        )}
      </div>
      <nav className="flex gap-1 overflow-x-auto px-4 pb-3 text-sm font-semibold md:hidden">
        <Link className="rounded-full bg-white/10 px-3 py-1.5" href="/#businesses">{t("businesses")}</Link>
        <Link className="rounded-full bg-white/10 px-3 py-1.5" href="/lookup">{t("lookup")}</Link>
        {me?.role === "customer" && <Link className="rounded-full bg-white/10 px-3 py-1.5" href="/my">{t("myBookings")}</Link>}
        {me?.role === "owner" && <Link className="rounded-full bg-white/10 px-3 py-1.5" href="/dashboard">{t("dashboard")}</Link>}
        {me?.role === "admin" && <Link className="rounded-full bg-white/10 px-3 py-1.5" href="/admin">{t("admin")}</Link>}
      </nav>
    </header>
  );
}
