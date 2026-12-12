import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ownerBusiness } from "@/lib/owner";
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const ctx = await ownerBusiness(body.businessId);
  if (!ctx) return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  if (body.action === "delete") {
    await db.staff.update({ where: { id: body.id }, data: { active: false } });
    return NextResponse.json({ ok: true });
  }
  if (!body.name) return NextResponse.json({ error: "اسم الموظف مطلوب" }, { status: 400 });
  const staff = body.id
    ? await db.staff.update({ where: { id: body.id }, data: { name: body.name, title: body.title || "" } })
    : await db.staff.create({ data: { businessId: ctx.business.id, name: body.name, title: body.title || "" } });
  return NextResponse.json({ staff });
}
