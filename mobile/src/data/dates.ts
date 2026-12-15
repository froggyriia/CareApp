// Bookings store a full local date as 'YYYY-MM-DD' (ISO, no time zone),
// so the same day number in different months never collides.
// Firestore can keep this string as-is.

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const pad = (n: number) => String(n).padStart(2, '0');

// Date -> 'YYYY-MM-DD' using the local calendar day
export const toISODate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// 'YYYY-MM-DD' -> Date at local midnight
export const fromISODate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

// today + n days, as 'YYYY-MM-DD'
export const isoDaysFromToday = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return toISODate(d);
};

export const weekdayOf = (iso: string) => WEEKDAYS[fromISODate(iso).getDay()];
export const dayOf = (iso: string) => fromISODate(iso).getDate();

// 'Tue 15 Dec'
export const formatShort = (iso: string) => {
  const d = fromISODate(iso);
  return `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;
};
