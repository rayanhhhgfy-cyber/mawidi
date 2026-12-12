import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ownerBusiness } from "@/lib/owner";
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const ctx = await ownerBusiness(body.businessId);
  if (!ctx) return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  if (body.action === "delete") {
    await db.service.update({ where: { id: body.id }, data: { active: false } });
    return NextResponse.json({ ok: true });
  }
  const data = { businessId: ctx.business.id, name: body.name, nameEn: body.nameEn || body.name, durationMin: Number(body.durationMin) || 30, priceJod: Number(body.priceJod) || 0 };
  if (!data.name) return NextResponse.json({ error: "اسم الخدمة مطلوب" }, { status: 400 });
  const service = body.id
    ? await db.service.update({ where: { id: body.id }, data })
    : await db.service.create({ data });
  return NextResponse.json({ service });
}
