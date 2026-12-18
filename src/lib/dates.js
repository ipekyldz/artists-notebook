// Tarihler yerel saat diliminde 'YYYY-AA-GG' anahtarı olarak tutulur.

const pad = (n) => String(n).padStart(2, '0');

export const toKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const todayKey = () => toKey(new Date());

export const fromKey = (key) => {
  const [y, m, d] = String(key).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};

export const isDateKey = (key) => /^\d{4}-\d{2}-\d{2}$/.test(String(key));

export const addDays = (key, days) => {
  const d = fromKey(key);
  d.setDate(d.getDate() + days);
  return toKey(d);
};

export const formatLong = (key) =>
  fromKey(key).toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export const formatMedium = (key) =>
  fromKey(key).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

export const formatShort = (key) => fromKey(key).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });

export const formatWeekday = (key) => fromKey(key).toLocaleDateString('tr-TR', { weekday: 'long' });

export const formatTime = (date) => date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

export const greeting = (date = new Date()) => {
  const h = date.getHours();
  if (h < 5) return 'İyi geceler';
  if (h < 12) return 'Günaydın';
  if (h < 18) return 'İyi günler';
  return 'İyi akşamlar';
};
