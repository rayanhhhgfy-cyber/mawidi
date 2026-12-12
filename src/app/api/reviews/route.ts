import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";
export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "سجل الدخول أولاً" }, { status: 401 });
  const { bookingId, rating, text } = await req.json().catch(() => ({}));
  const booking = await db.booking.findUnique({ where: { id: bookingId }, include: { review: true } });
  if (!booking || booking.customerId !== user.id) return NextResponse.json({ error: "الحجز غير موجود" }, { status: 404 });
  if (booking.status !== "completed") return NextResponse.json({ error: "يمكن التقييم بعد اكتمال الحجز" }, { status: 400 });
  if (booking.review) return NextResponse.json({ error: "قيّمت هذا الحجز مسبقاً" }, { status: 409 });
  const review = await db.review.create({
    data: { businessId: booking.businessId, bookingId, customerId: user.id, authorName: user.name, rating: Math.min(5, Math.max(1, Number(rating) || 5)), text: String(text || "") },
  });
  return NextResponse.json({ review });
}
