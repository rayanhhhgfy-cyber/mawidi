import { db } from "./db";
import { computeSlots, dayOfWeek, isFree, pickStaff, todayStr } from "./slots";

export const ACTIVE_STATUSES = ["pending", "confirmed"];

export async function slotsFor(businessId: string, serviceId: string, staffId: string | null, date: string) {
  const [business, service, hours, staff, bookings] = await Promise.all([
    db.business.findUnique({ where: { id: businessId } }),
    db.service.findUnique({ where: { id: serviceId } }),
    db.workingHours.findUnique({ where: { businessId_dayOfWeek: { businessId, dayOfWeek: dayOfWeek(date) } } }),
    db.staff.findMany({ where: { businessId, active: true }, select: { id: true } }),
    db.booking.findMany({ where: { businessId, date, status: { in: ACTIVE_STATUSES } }, select: { startMin: true, endMin: true, staffId: true } }),
  ]);
  if (!business || !business.active || !service || service.businessId !== businessId || !hours) return null;
  const now = new Date();
  const nowMin = date === todayStr() ? now.getHours() * 60 + now.getMinutes() : null;
  if (date < todayStr()) return { slots: [] as number[], service, business };
  const slots = computeSlots({
    openMin: hours.openMin, closeMin: hours.closeMin, closed: hours.closed,
    durationMin: service.durationMin, busy: bookings,
    staffIds: staff.map((s) => s.id), staffId, nowMin,
  });
  return { slots, service, business };
}

export { isFree, pickStaff };
