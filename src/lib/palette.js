// Poster paleti: her haftanın kendi renk bloğu var.
// bg: zemin, fg: üstündeki yazı, accent: vurgu (başlık gölgesi, düğme, süs).

export const C = {
  pink: '#ff5ea8',
  bubble: '#ffb8d9',
  red: '#f2272e',
  cobalt: '#2f5bea',
  grape: '#6a3fd0',
  sun: '#ffc629',
  lemon: '#fff27a',
  green: '#17a057',
  forest: '#0f5b3a',
  sky: '#7cc8ff',
  lilac: '#c9a6ff',
  lime: '#c4ee5a',
  tangerine: '#ff7a1a',
  magenta: '#d6247a',
  cream: '#fff6dc',
  night: '#1b1530',
};

export const WEEK_COLORS = {
  1: { bg: C.cobalt, fg: C.cream, accent: C.sun },
  2: { bg: C.grape, fg: C.cream, accent: C.pink },
  3: { bg: C.red, fg: C.cream, accent: C.lemon },
  4: { bg: C.sun, fg: C.night, accent: C.pink },
  5: { bg: C.sky, fg: C.night, accent: C.pink },
  6: { bg: C.forest, fg: C.cream, accent: C.lime },
  7: { bg: C.pink, fg: C.night, accent: C.lemon },
  8: { bg: C.tangerine, fg: C.night, accent: C.lemon },
  9: { bg: C.lilac, fg: C.night, accent: C.pink },
  10: { bg: C.green, fg: C.night, accent: C.lemon },
  11: { bg: C.magenta, fg: C.cream, accent: C.sky },
  12: { bg: C.lime, fg: C.night, accent: C.pink },
};

export const weekColor = (n) => WEEK_COLORS[n] || WEEK_COLORS[1];

export const TAB_COLORS = {
  yolculuk: C.cobalt,
  sayfalar: C.pink,
  bulusma: C.sun,
  degerlendirme: C.lime,
};

/** Liste öğelerine sırayla verilen açık renkler (koyu yazı için). */
export const BRIGHTS = [C.pink, C.sun, C.sky, C.lime, C.lilac, C.tangerine, C.bubble, C.lemon];
export const bright = (i) => BRIGHTS[i % BRIGHTS.length];

/**
 * Kişisel renkler: kullanıcı her sabah yazısına bunlardan birini seçer.
 * Her rengin bir duygu adı var; yolculuk posteri bu seçimlerden oluşur.
 */
export const MOOD_COLORS = [
  { id: 'gunes', name: 'Neşeli', hex: C.sun },
  { id: 'limon', name: 'Umutlu', hex: C.lemon },
  { id: 'turuncu', name: 'Enerjik', hex: C.tangerine },
  { id: 'kirmizi', name: 'Ateşli', hex: C.red },
  { id: 'pembe', name: 'Coşkulu', hex: C.pink },
  { id: 'seker', name: 'Şefkatli', hex: C.bubble },
  { id: 'magenta', name: 'Cesur', hex: C.magenta },
  { id: 'lila', name: 'Hayalci', hex: C.lilac },
  { id: 'mor', name: 'Düşünceli', hex: C.grape },
  { id: 'kobalt', name: 'Kararlı', hex: C.cobalt },
  { id: 'gok', name: 'Huzurlu', hex: C.sky },
  { id: 'lime', name: 'Meraklı', hex: C.lime },
  { id: 'yesil', name: 'Dengeli', hex: C.green },
  { id: 'orman', name: 'Derin', hex: C.forest },
  { id: 'gece', name: 'Ağır', hex: C.night },
];

const MOOD_BY_ID = Object.fromEntries(MOOD_COLORS.map((m) => [m.id, m]));
export const moodColor = (id) => (id ? MOOD_BY_ID[id] || null : null);
export const isMoodId = (id) => typeof id === 'string' && !!MOOD_BY_ID[id];

/** Bir rengin üstünde okunur yazı rengi (koyu ya da krem). */
export function inkOn(hex) {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const lin = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  return L > 0.28 ? C.night : C.cream;
}
