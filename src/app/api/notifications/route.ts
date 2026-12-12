import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { todayStr, tomorrowStr } from "@/lib/dates";

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ notifications: [] });
  const stored = await db.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 20 });
  // Reminder-due computed on read: confirmed/pending bookings today or tomorrow.
  const upcoming = await db.booking.findMany({
    where: { customerId: user.id, status: { in: ["pending", "confirmed"] }, date: { in: [todayStr(), tomorrowStr()] } },
    include: { business: true, service: true },
  });
  const reminders = upcoming.map((b) => ({
    id: `reminder-${b.id}`, read: false, kind: "reminder",
    title: b.date === todayStr() ? "تذكير: موعدك اليوم" : "تذكير: موعدك غداً",
    body: `${b.business.name} — ${b.service.name}`,
    createdAt: new Date().toISOString(),
  }));
  return NextResponse.json({ notifications: [...reminders, ...stored] });
}
