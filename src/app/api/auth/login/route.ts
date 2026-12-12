import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyPassword, setSession } from "@/lib/auth";
export async function POST(req: Request) {
  const { email, password } = await req.json().catch(() => ({}));
  const user = email ? await db.user.findUnique({ where: { email: String(email).toLowerCase() } }) : null;
  if (!user || !verifyPassword(String(password || ""), user.passwordHash))
    return NextResponse.json({ error: "البريد أو كلمة المرور غير صحيحة" }, { status: 401 });
  await setSession(user.id);
  return NextResponse.json({ user: { id: user.id, name: user.name, role: user.role } });
}
