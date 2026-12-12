import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword, setSession } from "@/lib/auth";
export async function POST(req: Request) {
  const { name, email, phone, password } = await req.json().catch(() => ({}));
  if (!name || !email || !password || String(password).length < 6)
    return NextResponse.json({ error: "الاسم والبريد وكلمة مرور من 6 أحرف على الأقل مطلوبة" }, { status: 400 });
  const exists = await db.user.findUnique({ where: { email: String(email).toLowerCase() } });
  if (exists) return NextResponse.json({ error: "هذا البريد مسجل مسبقاً" }, { status: 409 });
  const user = await db.user.create({ data: { name, email: String(email).toLowerCase(), phone: phone || "", passwordHash: hashPassword(password), role: "customer" } });
  await setSession(user.id);
  return NextResponse.json({ user: { id: user.id, name: user.name, role: user.role } });
}
