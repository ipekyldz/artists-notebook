// Sabah yazılarında geçen bazı kelimelerden günün "temasını" çıkarır.
// "yazmak", "sabah" gibi her sayfada geçen kelimeler bilerek listede yok.
// Tema, yolculuk resminde o günün izinin şeklini belirler. Metin hiçbir yere
// gönderilmez ve resme yazılmaz; yalnızca bu tarayıcıda kelimeler sayılır.

export const THEMES = [
  {
    id: 'su',
    label: 'su ve deniz',
    motif: 'wave',
    words: ['deniz', 'dalga', 'yüzme', 'yüzdü', 'okyanus', 'göl', 'nehir', 'yağmur', 'sahil', 'kumsal', 'balık', 'ırmak', 'su'],
  },
  {
    id: 'gok',
    label: 'gökyüzü ve düşler',
    motif: 'star',
    words: ['yıldız', 'gece', 'gökyüz', 'uyku', 'uyudu', 'rüya', 'hayal', 'uzay', 'bulut', 'ay'],
  },
  {
    id: 'doga',
    label: 'doğa',
    motif: 'flower',
    words: ['çiçek', 'bahçe', 'bahar', 'ağaç', 'yaprak', 'orman', 'doğa', 'park', 'toprak', 'bitki', 'gül', 'papatya'],
  },
  {
    id: 'isik',
    label: 'ışık ve güneş',
    motif: 'sun',
    words: ['güneş', 'ışık', 'sıcak', 'aydınlık', 'parlak', 'gündoğ', 'şafak', 'gökkuşağı'],
  },
  {
    id: 'muzik',
    label: 'müzik ve hareket',
    motif: 'spiral',
    words: ['müzik', 'şarkı', 'dans', 'ritim', 'melodi', 'yürü', 'koş*', 'hareket', 'piyano', 'gitar'],
  },
  {
    id: 'sevgi',
    label: 'sevgi',
    motif: 'heart',
    words: ['sev*', 'aşk', 'kalp', 'anne', 'baba', 'arkadaş', 'aile', 'özle', 'sarıl', 'şefkat', 'kardeş'],
  },
  {
    id: 'umut',
    label: 'umut ve tesadüf',
    motif: 'ladybug',
    words: ['umut', 'şans', 'dilek', 'uğur', 'mucize', 'tesadüf', 'eşzaman', 'şükür', 'minnet'],
  },
  {
    id: 'yol',
    label: 'yollar',
    motif: 'pebbles',
    words: ['yolculuk', 'gezi', 'seyahat', 'tren', 'otobüs', 'şehir', 'sokak', 'yürüyüş', 'yol*'],
  },
  {
    id: 'firtina',
    label: 'zor duygular',
    motif: 'scribble',
    words: ['korku', 'kork', 'öfke', 'kızgın', 'sinir', 'kaygı', 'endişe', 'yorgun', 'ağla', 'üzgün', 'üzül', 'sıkıl', 'stres', 'yalnız'],
  },
  {
    id: 'yaratim',
    label: 'yaratmak',
    motif: 'dots',
    words: ['resim', 'boya', 'kalem', 'şiir', 'çiz*', 'renk', 'sanat', 'müze', 'kitap', 'roman', 'fotoğraf'],
  },
];

export const MOTIF_NAMES = {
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

export const themeById = (id) => THEMES.find((t) => t.id === id) || null;

// Aynı metni tekrar tekrar taramamak için küçük bir önbellek
const cache = new Map();

/** Metindeki en baskın temayı döndürür (yoksa null). */
export function dominantTheme(text) {
  if (!text) return null;
  if (cache.has(text)) return cache.get(text);
  const tokens = text.toLocaleLowerCase('tr-TR').split(/[^a-zçğıöşüâîû]+/u);
  const counts = {};
  for (const tok of tokens) {
    if (tok.length < 2) continue;
    for (const t of THEMES) {
      // Kısa kelimeler tam eşleşmeli ("ay" ≠ "ayna"); uzunlar ve * ile bitenler kök gibi başlangıçtan eşleşir
      if (t.words.some((w) => (w.endsWith('*') ? tok.startsWith(w.slice(0, -1)) : w.length <= 3 ? tok === w : tok.startsWith(w))))
        counts[t.id] = (counts[t.id] || 0) + 1;
    }
  }
  let best = null;
  for (const [id, n] of Object.entries(counts)) if (!best || n > best.n) best = { id, n };
  const result = best?.id || null;
  if (cache.size > 400) cache.clear();
  cache.set(text, result);
  return result;
}
