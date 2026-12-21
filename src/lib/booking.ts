import { business } from "./business";

export type Day = { iso: string; weekday: string; date: string; month: string; long: string };

/** The next open days, in club time, starting no earlier than opening day. */
export function openDays(count: number, now = new Date()): Day[] {
  const { opensOn, closedWeekdays } = business.consultation;
  const tomorrow = new Date(now.getTime() + (5.5 + 24) * 3600e3).toISOString().slice(0, 10);
  const d = new Date(`${tomorrow > opensOn ? tomorrow : opensOn}T00:00:00Z`);
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", ...o }).format(d);
  const out: Day[] = [];
  for (; out.length < count; d.setUTCDate(d.getUTCDate() + 1)) {
    if (closedWeekdays.includes(d.getUTCDay())) continue;
    out.push({
      iso: d.toISOString().slice(0, 10), weekday: f({ weekday: "short" }), date: f({ day: "numeric" }), month: f({ month: "short" }),
      long: f({ weekday: "long", day: "numeric", month: "long" }),
    });
  }
  return out;
}

/** Stand-in for a real calendar: a few times on each day already look taken. */
export const demoTaken = (iso: string, slot: number) => (Number(iso.slice(8)) + slot) % 4 === 0;
