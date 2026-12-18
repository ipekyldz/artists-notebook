import { addDays, todayKey } from './dates';
import { wordCount } from './text';
import { moodColor } from './palette';

const hasWriting = (page) => !!page && wordCount(page.text) > 0;

/** Belirli bir haftaya ait (yazılmış) Sabah Yazısı günleri. */
export function pagesForWeek(pages, week) {
  return Object.entries(pages)
    .filter(([, p]) => p.week === week && hasWriting(p))
    .sort(([a], [b]) => a.localeCompare(b));
}

export function artistDateStatus(ad) {
  if (ad?.done) return 'done';
  if (ad?.title?.trim()) return 'planned';
  return 'none';
}

export function weekStats(data, week) {
  const pages = pagesForWeek(data.pages, week);
  const tasks = data.tasks[week] || {};
  return {
    pageDays: pages.length,
    words: pages.reduce((s, [, p]) => s + wordCount(p.text), 0),
    artistDate: artistDateStatus(data.artistDates[week]),
    checkinDone: !!data.checkins[week]?.completedAt,
    tasksDone: Object.values(tasks).filter(Boolean).length,
  };
}

export function totalStats(data) {
  const written = Object.entries(data.pages).filter(([, p]) => hasWriting(p));
  const words = written.reduce((s, [, p]) => s + wordCount(p.text), 0);
  return {
    days: written.length,
    words,
    streak: currentStreak(data.pages),
    completedWeeks: Object.values(data.checkins).filter((c) => c?.completedAt).length,
    artistDates: Object.values(data.artistDates).filter((a) => a?.done).length,
  };
}

/** Bugün (ya da henüz yazılmadıysa dünden) geriye doğru kesintisiz yazılan gün sayısı. */
export function currentStreak(pages) {
  let key = todayKey();
  if (!hasWriting(pages[key])) key = addDays(key, -1);
  let count = 0;
  while (hasWriting(pages[key])) {
    count += 1;
    key = addDays(key, -1);
  }
  return count;
}

/** Bir haftaya ait günlerin renkleri (tarih sırasıyla); rengi seçilmemiş yazılı günler null. */
export function weekDayColors(pages, week) {
  return Object.entries(pages)
    .filter(([, p]) => p.week === week && (p.color || hasWriting(p)))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, p]) => moodColor(p.color));
}

/** En sık seçilen renk; eşitlikte en son seçilen kazanır. */
function mostFrequent(colors) {
  const count = new Map();
  colors.forEach((c, i) => c && count.set(c.id, { c, n: (count.get(c.id)?.n || 0) + 1, last: i }));
  let best = null;
  for (const v of count.values()) if (!best || v.n > best.n || (v.n === best.n && v.last > best.last)) best = v;
  return best?.c || null;
}

/** Haftanın kişisel rengi: değerlendirmede seçilen ya da günlerden en çok çıkan. */
export function weekPersonalColor(data, week) {
  const chosen = moodColor(data.checkins[week]?.color);
  const auto = mostFrequent(weekDayColors(data.pages, week));
  return { color: chosen || auto, chosen, auto };
}

/** Tüm yolculukta en çok seçilen renk ve renklerin sayımı. */
export function colorSummary(data) {
  const all = Object.entries(data.pages)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, p]) => moodColor(p.color))
    .filter(Boolean);
  const counts = {};
  all.forEach((c) => (counts[c.id] = (counts[c.id] || 0) + 1));
  return { dominant: mostFrequent(all), counts, total: all.length };
}
