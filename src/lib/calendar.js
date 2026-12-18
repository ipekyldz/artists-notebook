// Sabah hatırlatması: kullanıcının kendi takvimine eklediği bir .ics dosyası.
// Sunucu yok; her sabah seçilen saatte, o haftanın içeriğinden bir mesajla bildirim gelir.
import { WEEKS } from '../data/weeks';
import { addDays, fromKey, toKey } from './dates';
import { t } from '../i18n';

export const DEFAULT_REMINDER_TIME = '07:30';
export const isTime = (value) => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(value));

const DURATION_MIN = 20;

/** Haftanın yedi gününe yedi farklı mesaj: üç soru, olumlama ve notlar sırayla. */
function weekMessages(w) {
  return [
    { kind: t('Soru'), text: w.prompts[0] },
    { kind: t('Hatırlatma'), text: w.notes[0] },
    { kind: t('Soru'), text: w.prompts[1] },
    { kind: t('Olumlama'), text: w.affirmation },
    { kind: t('Soru'), text: w.prompts[2] },
    { kind: t('Hatırlatma'), text: w.notes[1] },
    { kind: t('Hatırlatma'), text: w.notes[2] },
  ];
}

/**
 * Bugünden (saat geçtiyse yarından) başlayıp 12. haftanın sonuna kadar her gün için bir hatırlatma.
 * Hafta, kullanıcının şu anki haftasından başlar ve her yedi günde bir ilerler.
 */
export function reminderDays(currentWeek, time, now = new Date()) {
  const [h, m] = time.split(':').map(Number);
  const passed = now.getHours() * 60 + now.getMinutes() >= h * 60 + m;
  const start = passed ? addDays(toKey(now), 1) : toKey(now);
  const total = (12 - currentWeek + 1) * 7;
  return Array.from({ length: total }, (_, i) => {
    const w = WEEKS[Math.min(12, currentWeek + Math.floor(i / 7)) - 1];
    return { date: addDays(start, i), week: w, message: weekMessages(w)[i % 7] };
  });
}

/* ---------- iCalendar (RFC 5545) ---------- */

const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** Satırları 75 baytta katlar (Türkçe harfler UTF-8'de iki bayt olduğu için bayt sayılır). */
function fold(line) {
  const enc = new TextEncoder();
  const out = [];
  let cur = '';
  let bytes = 0;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    if (bytes + b > (out.length ? 74 : 75)) {
      out.push(cur);
      cur = '';
      bytes = 0;
    }
    cur += ch;
    bytes += b;
  }
  out.push(cur);
  return out.join('\r\n ');
}

const stamp = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const local = (dateKey, time, plusMin = 0) => {
  const d = fromKey(dateKey);
  const [h, m] = time.split(':').map(Number);
  d.setHours(h, m + plusMin, 0, 0);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}00`;
};

/** Takvime eklenecek .ics metni. Saatler "yerel saat" olarak yazılır; takvim kendi saat dilimini kullanır. */
export function reminderCalendar({ currentWeek, time, url, now = new Date() }) {
  const days = reminderDays(currentWeek, time, now);
  const dtstamp = stamp(now);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Sanatci Defteri//Sabah Hatirlatmasi//TR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${esc(`${t('Sanatçı Defteri')} · ${t('Sabah Yazısı')}`)}`,
  ];
  for (const d of days) {
    const title = `✏️ ${t('Sabah Yazısı')} · ${d.message.text}`;
    const body = [
      `${t('{n}. Hafta', { n: d.week.n })} · ${d.week.theme} — ${d.week.title}`,
      '',
      `${d.message.kind}: ${d.message.text}`,
      '',
      t('Uyanınca aklından geçenleri yaz; hedef yaklaşık 750 kelime. Düzeltme yok, sadece ileri.'),
      url ? t('Yazmaya başla: {url}', { url }) : '',
    ]
      .join('\n')
      .trim();
    lines.push(
      'BEGIN:VEVENT',
      `UID:sabah-${d.date}@sanatci-defteri`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART:${local(d.date, time)}`,
      `DTEND:${local(d.date, time, DURATION_MIN)}`,
      `SUMMARY:${esc(title)}`,
      `DESCRIPTION:${esc(body)}`,
      ...(url ? [`URL:${esc(url)}`] : []),
      'TRANSP:TRANSPARENT',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'TRIGGER:PT0M',
      `DESCRIPTION:${esc(title)}`,
      'END:VALARM',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return { ics: `${lines.map(fold).join('\r\n')}\r\n`, days };
}
