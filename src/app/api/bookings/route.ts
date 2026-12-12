import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { slotsFor, ACTIVE_STATUSES } from "@/lib/booking";
import { pickStaff } from "@/lib/slots";

function makeRef() {
  return "MWD-" + Math.random().toString(36).slice(2, 7).toUpperCase();
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { businessId, serviceId, staffId, date, startMin, name, phone, notes } = body;
  if (!businessId || !serviceId || !date || typeof startMin !== "number" || !name || !phone)
    return NextResponse.json({ error: "أكمل جميع الحقول" }, { status: 400 });
  const user = await currentUser();

  try {
    const booking = await db.$transaction(async (tx) => {
      const result = await slotsFor(businessId, serviceId, staffId || null, date);
      if (!result) throw new Error("NOT_FOUND");
      if (!result.slots.includes(startMin)) throw new Error("SLOT_TAKEN");
      const { service, business } = result;
      let assignedStaff: string | null = staffId || null;
      if (!assignedStaff) {
        const [staff, busy] = await Promise.all([
          tx.staff.findMany({ where: { businessId, active: true }, select: { id: true } }),
          tx.booking.findMany({ where: { businessId, date, status: { in: ACTIVE_STATUSES } }, select: { startMin: true, endMin: true, staffId: true } }),
        ]);
        assignedStaff = pickStaff(busy, staff.map((s) => s.id), startMin, startMin + service.durationMin);
      }
      const depositJod = Math.round(service.priceJod * business.depositPercent) / 100;
      const created = await tx.booking.create({
        data: {
          reference: makeRef(), businessId, serviceId, staffId: assignedStaff,
          customerId: user?.id || null, guestName: name, guestPhone: phone,
          date, startMin, endMin: startMin + service.durationMin, status: "pending",
          paymentStatus: business.depositPercent > 0 ? "deposit_due" : "pay_at_venue",
          totalJod: service.priceJod, depositJod, notes: notes || "",
        },
        include: { business: true, service: true, staff: true },
      });
      await tx.notification.create({
        data: { userId: business.ownerId, title: "حجز جديد", body: `${name} حجز ${service.name} بتاريخ ${date}`, kind: "booking" },
      });
      if (user) await tx.notification.create({
        data: { userId: user.id, title: "تم استلام حجزك", body: `${business.name} — ${service.name} بتاريخ ${date}. رقم الحجز ${created.reference}`, kind: "booking" },
      });
      return created;
    });
    return NextResponse.json({ booking });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    if (msg === "SLOT_TAKEN") return NextResponse.json({ error: "هذا الموعد لم يعد متاحاً، اختر وقتاً آخر" }, { status: 409 });
    if (msg === "NOT_FOUND") return NextResponse.json({ error: "المنشأة أو الخدمة غير موجودة" }, { status: 404 });
    throw e;
  }
}

export async function GET(req: Request) {
  const u = new URL(req.url);
  const reference = u.searchParams.get("reference");
  const phone = u.searchParams.get("phone");
  if (reference && phone) {
    const booking = await db.booking.findFirst({
      where: { reference: reference.toUpperCase(), guestPhone: phone },
      include: { business: true, service: true, staff: true },
    });
    if (!booking) return NextResponse.json({ error: "لم نجد حجزاً بهذه البيانات" }, { status: 404 });
    return NextResponse.json({ booking });
  }
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "سجل الدخول أولاً" }, { status: 401 });
  const where = user.role === "admin" ? {} : user.role === "owner" ? { business: { ownerId: user.id } } : { customerId: user.id };
  const bookings = await db.booking.findMany({
    where, orderBy: [{ date: "desc" }, { startMin: "asc" }], take: 300,
    include: { business: true, service: true, staff: true, review: true },
  });
  return NextResponse.json({ bookings });
}
