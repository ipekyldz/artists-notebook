// Sabah yazılarında geçen bazı kelimelerden günün "temasını" çıkarır.
// "yazmak", "sabah" gibi her sayfada geçen kelimeler bilerek listede yok.
// Tema, yolculuk resminde o günün izinin şeklini belirler. Metin hiçbir yere
// gönderilmez ve resme yazılmaz; yalnızca bu tarayıcıda kelimeler sayılır.

import { live, t } from '../i18n';

// words: Türkçe, en: İngilizce anahtar kelimeler. İkisi de her zaman aranır (yazı hangi dilde olursa olsun).
export const THEMES = [
  {
    id: 'su',
    get label() {
      return t('su ve deniz');
    },
    motif: 'wave',
    words: ['deniz', 'dalga', 'yüzme', 'yüzdü', 'okyanus', 'göl', 'nehir', 'yağmur', 'sahil', 'kumsal', 'balık', 'ırmak', 'su'],
    en: ['sea', 'ocean', 'wave', 'swim*', 'lake', 'river', 'rain', 'rainy', 'beach', 'shore', 'fish', 'water'],
  },
  {
    id: 'gok',
    get label() {
      return t('gökyüzü ve düşler');
    },
    motif: 'star',
    words: ['yıldız', 'gece', 'gökyüz', 'uyku', 'uyudu', 'rüya', 'hayal', 'uzay', 'bulut', 'ay'],
    en: ['star*', 'night', 'sky', 'dream*', 'moon', 'cloud*', 'space', 'sleep*', 'slept'],
  },
  {
    id: 'doga',
    get label() {
      return t('doğa');
    },
    motif: 'flower',
    words: ['çiçek', 'bahçe', 'bahar', 'ağaç', 'yaprak', 'orman', 'doğa', 'park', 'toprak', 'bitki', 'gül', 'papatya'],
    en: ['flower*', 'garden*', 'tree*', 'leaf', 'leaves', 'forest', 'nature', 'park', 'soil', 'plant*', 'rose*', 'daisy', 'blossom*'],
  },
  {
    id: 'isik',
    get label() {
      return t('ışık ve güneş');
    },
    motif: 'sun',
    words: ['güneş', 'ışık', 'sıcak', 'aydınlık', 'parlak', 'gündoğ', 'şafak', 'gökkuşağı'],
    en: ['sun', 'sunny', 'sunshine', 'sunlight', 'sunrise', 'light', 'warm*', 'bright*', 'dawn', 'rainbow'],
  },
  {
    id: 'muzik',
    get label() {
      return t('müzik ve hareket');
    },
    motif: 'spiral',
    words: ['müzik', 'şarkı', 'dans', 'ritim', 'melodi', 'yürü', 'koş*', 'hareket', 'piyano', 'gitar'],
    en: ['music*', 'song*', 'singing', 'sang', 'danc*', 'rhythm*', 'melod*', 'walk*', 'running', 'ran', 'piano', 'guitar'],
  },
  {
    id: 'sevgi',
    get label() {
      return t('sevgi');
    },
    motif: 'heart',
    words: ['sev*', 'aşk', 'kalp', 'anne', 'baba', 'arkadaş', 'aile', 'özle', 'sarıl', 'şefkat', 'kardeş'],
    en: ['love*', 'loving', 'heart', 'mom', 'mum', 'mother', 'dad', 'father', 'friend*', 'family', 'hug', 'hugs', 'hugged', 'sister', 'brother'],
  },
  {
    id: 'umut',
    get label() {
      return t('umut ve tesadüf');
    },
    motif: 'ladybug',
    words: ['umut', 'şans', 'dilek', 'uğur', 'mucize', 'tesadüf', 'eşzaman', 'şükür', 'minnet'],
    en: ['hope*', 'luck*', 'wish*', 'miracle*', 'coincidence*', 'serendipit*', 'grateful', 'gratitude', 'thankful'],
  },
  {
    id: 'yol',
    get label() {
      return t('yollar');
    },
    motif: 'pebbles',
    words: ['yolculuk', 'gezi', 'seyahat', 'tren', 'otobüs', 'şehir', 'sokak', 'yürüyüş', 'yol*'],
    en: ['journey*', 'travel*', 'trip', 'train*', 'bus', 'city', 'cities', 'street*', 'road*'],
  },
  {
    id: 'firtina',
    get label() {
      return t('zor duygular');
    },
    motif: 'scribble',
    words: ['korku', 'kork', 'öfke', 'kızgın', 'sinir', 'kaygı', 'endişe', 'yorgun', 'ağla', 'üzgün', 'üzül', 'sıkıl', 'stres', 'yalnız'],
    en: ['fear*', 'afraid', 'scared', 'anger', 'angry', 'anxi*', 'worr*', 'tired', 'exhaust*', 'cry', 'cried', 'crying', 'sad', 'sadness', 'upset', 'bored', 'stress*', 'lonely', 'alone'],
  },
  {
    id: 'yaratim',
    get label() {
      return t('yaratmak');
    },
    motif: 'dots',
    words: ['resim', 'boya', 'kalem', 'şiir', 'çiz*', 'renk', 'sanat', 'müze', 'kitap', 'roman', 'fotoğraf'],
    en: ['paint*', 'draw*', 'pencil*', 'poem*', 'poet*', 'art', 'artist*', 'color*', 'colour*', 'museum*', 'book*', 'novel*', 'photo*', 'sketch*'],
  },
];

const MOTIF_NAMES_TR = {
  wave: 'dalgalar',
  star: 'yıldızlar',
  flower: 'çiçekler',
  sun: 'güneşler',
  spiral: 'sarmallar',
  heart: 'kalpler',
  ladybug: 'uğur böcekleri',
  pebbles: 'çakıl taşları',
  scribble: 'karalamalar',
  dots: 'nokta desenleri',
};

export const MOTIF_NAMES = live(MOTIF_NAMES_TR, {
  wave: 'waves',
  star: 'stars',
  flower: 'flowers',
  sun: 'suns',
  spiral: 'spirals',
  heart: 'hearts',
  ladybug: 'ladybugs',
  pebbles: 'pebbles',
  scribble: 'scribbles',
  dots: 'dot patterns',
});

export const themeById = (id) => THEMES.find((theme) => theme.id === id) || null;

// Aynı metni tekrar tekrar taramamak için küçük bir önbellek
const cache = new Map();

/** Metindeki en baskın temayı döndürür (yoksa null). */
export function dominantTheme(text) {
  if (!text) return null;
  if (cache.has(text)) return cache.get(text);
  // Dil ne olursa olsun aynı sonuç çıksın (aynı yazılar aynı resmi versin) diye hep Türkçe kurallarıyla küçültülür
  const tokens = text.toLocaleLowerCase('tr-TR').split(/[^a-zçğıöşüâîû]+/u);
  const counts = {};
  for (const tok of tokens) {
    if (tok.length < 2) continue;
    for (const theme of THEMES) {
      // Kısa kelimeler tam eşleşmeli ("ay" ≠ "ayna"); uzunlar ve * ile bitenler kök gibi başlangıçtan eşleşir
      if ([...theme.words, ...theme.en].some((w) => (w.endsWith('*') ? tok.startsWith(w.slice(0, -1)) : w.length <= 3 ? tok === w : tok.startsWith(w))))
        counts[theme.id] = (counts[theme.id] || 0) + 1;
    }
  }
  let best = null;
  for (const [id, n] of Object.entries(counts)) if (!best || n > best.n) best = { id, n };
  const result = best?.id || null;
  if (cache.size > 400) cache.clear();
  cache.set(text, result);
  return result;
}
