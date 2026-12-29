import { toJulianDayUTC } from './astro';

function pad(value) {
  return String(value).padStart(2, '0');
}

// Local date key "YYYY-MM-DD".
export function dateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// "YYYY-MM-DD" -> "Mon, 29 Dec 2026"
export function prettyDate(key) {
  const [y, m, d] = String(key).split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${days[dt.getUTCDay()]}, ${d} ${months[m - 1]} ${y}`;
}

// 0 = Sunday ... 6 = Saturday for "YYYY-MM-DD".
export function weekdayIndex(key) {
  const [y, m, d] = String(key).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function shiftDateKey(key, deltaDays) {
  const [y, m, d] = String(key).split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

export function jdForDateKey(key, hour, minute, tzHours) {
  const [y, m, d] = String(key).split('-').map(Number);
  return toJulianDayUTC(y, m, d, hour, minute, tzHours);
}

export function jdForNow(tzHours) {
  const now = new Date();
  return toJulianDayUTC(
    now.getFullYear(),
    now.getMonth() + 1,
    now.getDate(),
    now.getHours(),
    now.getMinutes(),
    tzHours
  );
}
