import { t } from '../i18n';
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
const mood = (id, name, hex) => ({
  id,
  hex,
  get name() {
    return t(name);
  },
});

export const MOOD_COLORS = [
  mood('gunes', 'Neşeli', C.sun),
  mood('limon', 'Umutlu', C.lemon),
  mood('turuncu', 'Enerjik', C.tangerine),
  mood('kirmizi', 'Ateşli', C.red),
  mood('pembe', 'Coşkulu', C.pink),
  mood('seker', 'Şefkatli', C.bubble),
  mood('magenta', 'Cesur', C.magenta),
  mood('lila', 'Hayalci', C.lilac),
  mood('mor', 'Düşünceli', C.grape),
  mood('kobalt', 'Kararlı', C.cobalt),
  mood('gok', 'Huzurlu', C.sky),
  mood('lime', 'Meraklı', C.lime),
  mood('yesil', 'Dengeli', C.green),
  mood('orman', 'Derin', C.forest),
  mood('gece', 'Ağır', C.night),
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
