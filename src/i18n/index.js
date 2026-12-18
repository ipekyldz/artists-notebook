// Çok basit iki dilli altyapı. Kaynak dil Türkçe: metinler kodda Türkçe yazılır ve t() ile geçer;
// İngilizce karşılıkları en.js sözlüğünde durur. Bulunamayan metin Türkçe gösterilir
// (geliştirme sırasında konsola uyarı düşer, scripts/i18n-check.mjs eksikleri listeler).
import EN from './en';

export const LANGS = [
  { id: 'tr', label: 'Türkçe', short: 'TR' },
  { id: 'en', label: 'English', short: 'EN' },
];

let current = 'tr';

/** Tarayıcı Türkçe ise Türkçe, değilse İngilizce. */
export const detectLang = () => (typeof navigator !== 'undefined' && /^tr\b/i.test(navigator.language || '') ? 'tr' : 'en');
export const isLang = (l) => l === 'tr' || l === 'en';
export const getLang = () => current;
export const locale = () => (current === 'en' ? 'en-US' : 'tr-TR');

export function setLang(lang) {
  current = isLang(lang) ? lang : 'tr';
  if (typeof document !== 'undefined') document.documentElement.lang = current;
}

const warned = new Set();

/** Metni etkin dile çevirir; {ad} yer tutucularını vars ile doldurur. */
export function t(text, vars) {
  let out = text;
  if (current === 'en') {
    const en = EN[text];
    if (en === undefined) {
      if (import.meta.env?.DEV && !warned.has(text)) {
        warned.add(text);
        console.warn('[i18n] İngilizce karşılığı yok:', text);
      }
    } else out = typeof en === 'function' ? en(vars || {}) : en;
  }
  return vars ? out.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : out;
}

/** Dile göre iki değerden birini seçer (ör. veri dosyaları). */
export const byLang = (tr, en) => (current === 'en' ? en : tr);

/**
 * İki dilli veri (dizi ya da nesne) için canlı görünüm: her erişimde etkin dildeki karşılığı okur.
 * Böylece WEEKS[0], WEEKS.map(...) gibi kullanımlar değişmeden iki dilde çalışır.
 */
export function live(tr, en) {
  return new Proxy(tr, {
    get(_, prop) {
      const target = current === 'en' ? en : tr;
      const v = Reflect.get(target, prop);
      return typeof v === 'function' ? v.bind(target) : v;
    },
    has: (_, prop) => prop in (current === 'en' ? en : tr),
    ownKeys: () => Reflect.ownKeys(current === 'en' ? en : tr),
    getOwnPropertyDescriptor: (_, prop) => Reflect.getOwnPropertyDescriptor(current === 'en' ? en : tr, prop),
  });
}
