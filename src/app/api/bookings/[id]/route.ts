import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { slotsFor } from "@/lib/booking";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const booking = await db.booking.findUnique({ where: { id }, include: { business: true } });
  if (!booking) return NextResponse.json({ error: "الحجز غير موجود" }, { status: 404 });
  const user = await currentUser();
  const isOwner = user && (user.role === "admin" || booking.business.ownerId === user.id);
  const isCustomer = user && booking.customerId === user.id;
  const isGuest = body.phone && body.phone === booking.guestPhone;

  // Reschedule (customer or guest with phone)
  if (body.action === "reschedule") {
    if (!isCustomer && !isGuest && !isOwner) return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
    const { date, startMin } = body;
    if (!date || typeof startMin !== "number") return NextResponse.json({ error: "بيانات ناقصة" }, { status: 400 });
    const result = await slotsFor(booking.businessId, booking.serviceId, booking.staffId, date);
    if (!result || !result.slots.includes(startMin))
      return NextResponse.json({ error: "الموعد الجديد غير متاح" }, { status: 409 });
    const updated = await db.booking.update({
      where: { id },
      data: { date, startMin, endMin: startMin + result.service.durationMin, status: "pending" },
      include: { business: true, service: true, staff: true },
    });
    return NextResponse.json({ booking: updated });
  }

  const status = body.status as string;
  if (!["confirmed", "cancelled", "completed", "no_show", "pending"].includes(status))
    return NextResponse.json({ error: "حالة غير صالحة" }, { status: 400 });
  if (status === "cancelled") {
    if (!isOwner && !isCustomer && !isGuest) return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  } else if (!isOwner) {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  }
  const updated = await db.booking.update({
    where: { id }, data: { status },
    include: { business: true, service: true, staff: true },
  });
  if (booking.customerId) {
    const labels: Record<string, string> = { confirmed: "تم تأكيد حجزك", cancelled: "تم إلغاء حجزك", completed: "اكتمل حجزك، قيّم تجربتك", no_show: "سجلنا عدم الحضور" };
    if (labels[status]) await db.notification.create({
      data: { userId: booking.customerId, title: labels[status], body: `${booking.business.name} — ${booking.date}`, kind: "booking" },
    });
  }
  return NextResponse.json({ booking: updated });
}
