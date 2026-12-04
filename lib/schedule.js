// Pure helpers for reminder times and dates (no Expo imports, unit-tested).

/** Parse "8:00", "08:30", "8:00 AM", "9 pm", "21:15" into { hour, minute } (24h) or null. */
export function parseTime(input) {
  if (input === null || input === undefined) return null;
  const m = String(input).trim().toLowerCase().match(/^(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?$/);
  if (!m) return null;
  let hour = Number(m[1]);
  const minute = m[2] === undefined ? 0 : Number(m[2]);
  const meridiem = m[3] ? m[3][0] : null;
  if (minute > 59) return null;
  if (meridiem) {
    if (hour < 1 || hour > 12) return null;
    if (meridiem === 'a' && hour === 12) hour = 0;
    if (meridiem === 'p' && hour !== 12) hour += 12;
  } else if (hour > 23) {
    return null;
  }
  return { hour, minute };
}

/** 24h -> "8:05 AM" */
export function formatTime(hour, minute) {
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}

/** Local calendar date as "YYYY-MM-DD". */
export function toDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Next time (strictly after `now`) the daily reminder at hour:minute fires. */
export function nextOccurrence(hour, minute, now = new Date()) {
  const next = new Date(now);
  next.setHours(hour, minute, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);
  return next;
}

/** A medicine counts as taken today if last_taken_on is today's local date. */
export function isTakenToday(medicine, now = new Date()) {
  return Boolean(medicine && medicine.last_taken_on === toDateKey(now));
}

/** Medicines sorted by time of day. */
export function sortByTime(medicines) {
  return [...medicines].sort((a, b) => a.hour * 60 + a.minute - (b.hour * 60 + b.minute));
}

/** Validate "YYYY-MM-DD" (a real calendar date) and return it, else null. */
export function parseDate(input) {
  const m = String(input ?? '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(y, mo - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== mo - 1 || date.getDate() !== d) return null;
  return m[0];
}

/** Events from today onwards, soonest first. */
export function upcomingEvents(events, now = new Date()) {
  const today = toDateKey(now);
  return events
    .filter((e) => e.event_date >= today)
    .sort((a, b) =>
      a.event_date === b.event_date
        ? String(a.event_time || '').localeCompare(String(b.event_time || ''))
        : a.event_date.localeCompare(b.event_date));
}

/** Basic phone check matching the database constraint. */
export function isValidPhone(phone) {
  return /^\+?[0-9 ()-]{6,20}$/.test(String(phone ?? '').trim());
}
