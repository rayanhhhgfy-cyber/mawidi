// Booking engine: pure slot computation, unit-tested in tests/slots.test.ts.

export interface BusyInterval { startMin: number; endMin: number; staffId: string | null }
export interface SlotInput {
  openMin: number;
  closeMin: number;
  closed: boolean;
  durationMin: number;
  stepMin?: number;
  busy: BusyInterval[];
  staffIds: string[];        // all active staff of the business
  staffId: string | null;    // requested staff, or null for "any"
  nowMin?: number | null;    // if date is today, slots must start after this
}

export function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && bStart < aEnd;
}

/** Is [startMin,endMin) free for the requested staff (or any staff)? */
export function isFree(busy: BusyInterval[], staffIds: string[], staffId: string | null, startMin: number, endMin: number): boolean {
  if (staffId) {
    return !busy.some((b) => b.staffId === staffId && overlaps(startMin, endMin, b.startMin, b.endMin));
  }
  if (staffIds.length === 0) {
    return !busy.some((b) => overlaps(startMin, endMin, b.startMin, b.endMin));
  }
  // Any-staff: at least one staff member must be free for the whole interval.
  return staffIds.some((id) => !busy.some((b) => b.staffId === id && overlaps(startMin, endMin, b.startMin, b.endMin)));
}

/** Pick a concrete free staff member for an any-staff booking. */
export function pickStaff(busy: BusyInterval[], staffIds: string[], startMin: number, endMin: number): string | null {
  for (const id of staffIds) {
    if (!busy.some((b) => b.staffId === id && overlaps(startMin, endMin, b.startMin, b.endMin))) return id;
  }
  return null;
}

export function computeSlots(input: SlotInput): number[] {
  const { openMin, closeMin, closed, durationMin, busy, staffIds, staffId } = input;
  const step = input.stepMin ?? 30;
  if (closed || durationMin <= 0 || closeMin - openMin < durationMin) return [];
  const slots: number[] = [];
  for (let start = openMin; start + durationMin <= closeMin; start += step) {
    if (input.nowMin != null && start <= input.nowMin) continue;
    if (isFree(busy, staffIds, staffId, start, start + durationMin)) slots.push(start);
  }
  return slots;
}

export function minToTime(min: number): string {
  const h = Math.floor(min / 60), m = min % 60;
  const suffix = h < 12 ? "ص" : "م";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}
export function minToTimeEn(min: number): string {
  const h = Math.floor(min / 60), m = min % 60;
  const suffix = h < 12 ? "AM" : "PM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}
export function todayStr(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return toDateStr(d);
}
export function toDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function dayOfWeek(dateStr: string): number {
  return new Date(`${dateStr}T12:00:00`).getDay();
}
