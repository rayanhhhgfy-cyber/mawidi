import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user || user.role !== "admin") return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const business = await db.business.update({ where: { id }, data: { active: !!body.active } });
  return NextResponse.json({ business });
}
