"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLang } from "@/lib/i18n";

const DEMOS = [
  { label: "👤 عميل تجريبي", email: "customer@mawidi.jo", password: "customer123" },
  { label: "🏪 صاحب منشأة", email: "owner@mawidi.jo", password: "owner123" },
  { label: "🛡️ مدير المنصة", email: "admin@mawidi.jo", password: "admin123" },
];
export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const { lang, t } = useLang();
  const router = useRouter();
  const [name, setName] = useState(""); const [email, setEmail] = useState("");
  const [phone, setPhone] = useState(""); const [password, setPassword] = useState("");
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);

  async function submit(e?: React.FormEvent, demo?: { email: string; password: string }) {
    e?.preventDefault(); setError(""); setBusy(true);
    const payload = demo || { name, email, phone, password };
    const r = await fetch(`/api/auth/${demo ? "login" : mode}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
    });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setError(d.error || "حدث خطأ"); return; }
    const dest = d.user.role === "admin" ? "/admin" : d.user.role === "owner" ? "/dashboard" : "/my";
    router.push(dest); router.refresh();
  }
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="card p-8">
        <div className="text-center">
          <span className="text-5xl">📅</span>
          <h1 className="mt-3 font-display text-3xl font-bold">{mode === "login" ? t("login") : t("register")}</h1>
          <p className="mt-1 text-ink/60">{lang === "ar" ? "موعدك الجاي أقرب مما تظن" : "Your next appointment is closer than you think"}</p>
        </div>
        <form onSubmit={submit} className="mt-7 space-y-3">
          {mode === "register" && <input required value={name} onChange={(e) => setName(e.target.value)} placeholder={t("yourName")} className="input" />}
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@email.com" className="input" dir="ltr" />
          {mode === "register" && <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t("yourPhone")} className="input" dir="ltr" />}
          <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="input" dir="ltr" />
          {error && <p className="rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-600">{error}</p>}
          <button disabled={busy} className="btn-primary w-full !py-3.5 text-lg">{busy ? "…" : mode === "login" ? t("login") : t("register")}</button>
        </form>
        <p className="mt-4 text-center text-sm text-ink/60">
          {mode === "login"
            ? <>{lang === "ar" ? "جديد على موعدي؟" : "New to Mawidi?"} <Link className="font-bold text-teal" href="/register">{t("register")}</Link></>
            : <>{lang === "ar" ? "عندك حساب؟" : "Have an account?"} <Link className="font-bold text-teal" href="/login">{t("login")}</Link></>}
        </p>
        {mode === "login" && (
          <div className="mt-7 border-t border-teal/10 pt-5">
            <p className="text-center text-sm font-bold text-ink/60">{lang === "ar" ? "جرّب بنقرة واحدة" : "One-click demo logins"}</p>
            <div className="mt-3 grid gap-2">
              {DEMOS.map((d) => (
                <button key={d.email} disabled={busy} onClick={() => submit(undefined, d)} className="btn-teal w-full !py-3">{d.label}</button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
