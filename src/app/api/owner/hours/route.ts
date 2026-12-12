import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ownerBusiness } from "@/lib/owner";
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const ctx = await ownerBusiness(body.businessId);
  if (!ctx) return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  const hours = Array.isArray(body.hours) ? body.hours : [];
  for (const h of hours) {
    await db.workingHours.upsert({
      where: { businessId_dayOfWeek: { businessId: ctx.business.id, dayOfWeek: Number(h.dayOfWeek) } },
      update: { openMin: Number(h.openMin), closeMin: Number(h.closeMin), closed: !!h.closed },
      create: { businessId: ctx.business.id, dayOfWeek: Number(h.dayOfWeek), openMin: Number(h.openMin), closeMin: Number(h.closeMin), closed: !!h.closed },
    });
  }
  return NextResponse.json({ ok: true });
}
