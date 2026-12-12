import { NextResponse } from "next/server";
import { slotsFor } from "@/lib/booking";
export async function GET(req: Request) {
  const u = new URL(req.url);
  const businessId = u.searchParams.get("businessId") || "";
  const serviceId = u.searchParams.get("serviceId") || "";
  const staffId = u.searchParams.get("staffId") || null;
  const date = u.searchParams.get("date") || "";
  if (!businessId || !serviceId || !/^\d{4}-\d{2}-\d{2}$/.test(date))
    return NextResponse.json({ error: "بيانات ناقصة" }, { status: 400 });
  const result = await slotsFor(businessId, serviceId, staffId, date);
  if (!result) return NextResponse.json({ error: "المنشأة أو الخدمة غير موجودة" }, { status: 404 });
  return NextResponse.json({ slots: result.slots });
}
