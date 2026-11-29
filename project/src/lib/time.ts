export const MINUTES_PER_DAY = 1440;

export function minutesToLabel(min: number): string {
  const clamped = ((min % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const h24 = Math.floor(clamped / 60);
  const m = clamped % 60;
  const period = h24 < 12 ? 'AM' : 'PM';
  let h12 = h24 % 12;
  if (h12 === 0) h12 = 12;
  return `${h12}:${m.toString().padStart(2, '0')} ${period}`;
}

export function nowInMinutes(): number {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

// H:MM or HH:MM, digits only; "24:00" is the one out-of-range time allowed
// because minutesToTimeStr produces it for the end of day.
const TIME_STR_RE = /^(2[0-3]|[01]?\d):[0-5]\d$|^24:00$/;

export function timeStrToMinutes(s: string): number {
  if (!TIME_STR_RE.test(s)) return NaN;
  const [h, m] = s.split(':').map(Number);
  return h * 60 + m;
}

export function minutesToTimeStr(min: number): string {
  const clamped = Math.max(0, Math.min(1440, Math.round(min)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

export function minutesToDuration(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} hr`;
  return `${h} hr ${m} min`;
}
