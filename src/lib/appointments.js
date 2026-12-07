// Clinic hours, time slots and date helpers — all in Pakistan time (Asia/Karachi)

export const TZ = "Asia/Karachi";
export const CLINIC = { openHour: 10, closeHour: 18, slotMinutes: 30, closedWeekday: "Sun" };

export const STATUS = {
  pending:   { label: "Waiting for vet", style: "bg-peach text-amber-800" },
  confirmed: { label: "Confirmed",       style: "bg-mint text-green-800" },
  completed: { label: "Completed",       style: "bg-lavender text-ink" },
  cancelled: { label: "Cancelled",       style: "bg-black/5 text-muted" },
};

// "2026-12-08" for a Date, in Pakistan time
export function karachiDate(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(date);
}

// The next N days the clinic is open: [{ date: "2026-12-08", label: "Tue 8" }, ...]
export function openDays(count = 7) {
  const days = [];
  for (let i = 0; days.length < count && i < 14; i++) {
    const d = new Date(Date.now() + i * 86400000);
    const weekday = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "short" }).format(d);
    if (weekday === CLINIC.closedWeekday) continue;
    const dayNum = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, day: "numeric" }).format(d);
    days.push({ date: karachiDate(d), label: i === 0 ? "Today" : `${weekday} ${dayNum}` });
  }
  return days;
}

// All slots for a day as ISO strings with the Pakistan offset, e.g. "2026-12-08T10:30:00+05:00"
export function slotsForDay(date) {
  const slots = [];
  for (let m = CLINIC.openHour * 60; m < CLINIC.closeHour * 60; m += CLINIC.slotMinutes) {
    const hh = String(Math.floor(m / 60)).padStart(2, "0");
    const mm = String(m % 60).padStart(2, "0");
    slots.push(`${date}T${hh}:${mm}:00+05:00`);
  }
  return slots;
}

// "10:30 am"
export function formatTime(iso) {
  return new Date(iso).toLocaleTimeString("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" }).toLowerCase();
}

// "Tue 8 Dec, 10:30 am"
export function formatDateTime(iso) {
  const d = new Date(iso);
  const day = d.toLocaleDateString("en-GB", { timeZone: TZ, weekday: "short", day: "numeric", month: "short" });
  return `${day}, ${formatTime(iso)}`;
}

// Has this time already passed?
export function isPast(iso) {
  return new Date(iso).getTime() <= Date.now();
}

// Is this appointment still coming up? (includes the last hour, so "now" still counts)
export function isUpcoming(iso, graceMinutes = 0) {
  return new Date(iso).getTime() >= Date.now() - graceMinutes * 60000;
}
