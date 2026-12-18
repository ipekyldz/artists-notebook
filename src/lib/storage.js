import { isDateKey, todayKey } from './dates';
import { isMoodId } from './palette';
import { detectLang, isLang } from '../i18n';

export const STORAGE_KEY = 'sanatci-defteri:v1';
export const SCHEMA_VERSION = 1;
export const APP_ID = 'sanatci-defteri';

const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const str = (x) => (typeof x === 'string' ? x : '');
const clampWeek = (w) => {
  const n = Math.round(Number(w));
  return n >= 1 && n <= 12 ? n : 1;
};

const prefersDark = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-color-scheme: dark)').matches;

export function createDefaultData() {
  return {
    version: SCHEMA_VERSION,
    settings: {
      currentWeek: 1,
      theme: prefersDark() ? 'dark' : 'light',
      startedAt: todayKey(),
      noErase: false, // "geri dönme yok": Sabah Yazısı'nda silme kapalı
      name: '', // yolculuk resminin imzası
      paintingVariant: 0, // "başka bir kompozisyon" ile değişen resim varyasyonu
      reminderTime: '07:30', // takvime eklenen sabah hatırlatmasının saati
      lang: detectLang(), // arayüz dili: 'tr' ya da 'en'
    },
    pages: {}, // { 'YYYY-AA-GG': { text, week, color, createdAt, updatedAt } }
    artistDates: {}, // { [hafta]: { title, date, place, budget, notes, done, mood, reflection } }
    checkins: {}, // { [hafta]: { daysWritten, artistDate, synchronicity, synchronicityNote, insight, other, completedAt } }
    tasks: {}, // { [hafta]: { [görevIndex]: true } }
    affirmations: [], // [{ id, date, week, affirmation, blurt, answer, createdAt }]
  };
}

/** Bilinmeyen/eksik veriyi güvenli, tutarlı bir yapıya dönüştürür (içe aktarma için de kullanılır). */
export function normalizeData(raw) {
  const base = createDefaultData();
  if (!isObj(raw)) return base;

  const settings = isObj(raw.settings) ? raw.settings : {};
  const pages = {};
  if (isObj(raw.pages)) {
    for (const [key, p] of Object.entries(raw.pages)) {
      if (!isDateKey(key) || !isObj(p) || typeof p.text !== 'string') continue;
      pages[key] = {
        text: p.text,
        week: clampWeek(p.week),
        ...(isMoodId(p.color) ? { color: p.color } : {}),
        createdAt: str(p.createdAt) || new Date().toISOString(),
        updatedAt: str(p.updatedAt) || new Date().toISOString(),
      };
    }
  }

  const byWeek = (src, fn) => {
    const out = {};
    if (!isObj(src)) return out;
    for (const [k, v] of Object.entries(src)) {
      const w = Number(k);
      if (w >= 1 && w <= 12 && isObj(v)) out[w] = fn(v);
    }
    return out;
  };

  return {
    version: SCHEMA_VERSION,
    settings: {
      ...base.settings,
      currentWeek: clampWeek(settings.currentWeek ?? 1),
      theme: settings.theme === 'dark' || settings.theme === 'light' ? settings.theme : base.settings.theme,
      startedAt: isDateKey(settings.startedAt) ? settings.startedAt : base.settings.startedAt,
      noErase: settings.noErase === true,
      name: str(settings.name).slice(0, 40),
      paintingVariant: Number.isInteger(settings.paintingVariant) ? settings.paintingVariant : 0,
      reminderTime: /^([01]\d|2[0-3]):[0-5]\d$/.test(String(settings.reminderTime)) ? settings.reminderTime : '07:30',
      // Dil seçeneği gelmeden önce kaydedilmiş veriler Türkçe arayüzde yazılmıştı: onlar Türkçe kalsın.
      // Yeni kullanıcı (kayıt yok) tarayıcının diline göre başlar.
      lang: isLang(settings.lang) ? settings.lang : raw?.settings ? 'tr' : base.settings.lang,
    },
    pages,
    artistDates: byWeek(raw.artistDates, (v) => ({ ...v })),
    checkins: byWeek(raw.checkins, (v) => {
      const c = { ...v };
      if (!isMoodId(c.color)) delete c.color;
      return c;
    }),
    tasks: byWeek(raw.tasks, (v) => {
      const t = {};
      for (const [i, done] of Object.entries(v)) if (done) t[i] = true;
      return t;
    }),
    affirmations: Array.isArray(raw.affirmations)
      ? raw.affirmations
          .filter((a) => isObj(a) && str(a.affirmation).trim())
          .map((a, i) => ({
            id: str(a.id) || `a${Date.now().toString(36)}${i}`,
            date: isDateKey(a.date) ? a.date : todayKey(),
            week: clampWeek(a.week),
            affirmation: str(a.affirmation),
            blurt: str(a.blurt),
            answer: str(a.answer),
            createdAt: str(a.createdAt) || new Date().toISOString(),
          }))
      : [],
  };
}

export function loadData() {
  try {
    const s = localStorage.getItem(STORAGE_KEY);
    return s ? normalizeData(JSON.parse(s)) : createDefaultData();
  } catch {
    return createDefaultData();
  }
}

export function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (err) {
    console.error('Kaydedilemedi:', err);
    return false;
  }
}

/** İçe aktarılan dosyanın bu uygulamaya ait bir yedek olup olmadığını kabaca denetler. */
export function looksLikeBackup(raw) {
  return isObj(raw) && (raw.app === APP_ID || (isObj(raw.pages) && isObj(raw.settings)));
}
