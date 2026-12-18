import { WEEKS } from '../data/weeks';
import { APP_ID } from './storage';
import { formatLong, formatMedium, todayKey } from './dates';
import { wordCount } from './text';
import { moodColor } from './palette';

export function download(filename, content, mime = 'text/plain') {
  const blob = content instanceof Blob ? content : new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Adres hemen silinirse büyük dosyaların indirmesi bazı tarayıcılarda yarıda kalır
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

const capitalize = (s) => s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1);

export function pageToMarkdown(dateKey, page) {
  const w = wordCount(page?.text);
  const mood = moodColor(page?.color);
  return `# Sabah Yazısı — ${capitalize(formatLong(dateKey))}\n\n_${page?.week ?? '?'}. hafta · ${w} kelime${mood ? ` · Günün rengi: ${mood.name}` : ''}_\n\n${(page?.text ?? '').trim()}\n`;
}

export function pageToText(dateKey, page) {
  const w = wordCount(page?.text);
  const title = `Sabah Yazısı — ${capitalize(formatLong(dateKey))}`;
  return `${title}\n${'='.repeat(title.length)}\n${page?.week ?? '?'}. hafta · ${w} kelime\n\n${(page?.text ?? '').trim()}\n`;
}

const sortedPages = (pages) => Object.entries(pages).sort(([a], [b]) => a.localeCompare(b));

export function allPagesMarkdown(pages) {
  const entries = sortedPages(pages).filter(([, p]) => wordCount(p.text) > 0);
  const head = `# Sabah Yazıları Arşivi\n\n_${entries.length} gün · dışa aktarma: ${formatMedium(todayKey())}_\n`;
  const body = entries.map(([k, p]) => pageToMarkdown(k, p).replace(/^# /, '## ')).join('\n---\n\n');
  return `${head}\n${body}`;
}

export function allPagesText(pages) {
  return sortedPages(pages)
    .filter(([, p]) => wordCount(p.text) > 0)
    .map(([k, p]) => pageToText(k, p))
    .join('\n\n* * *\n\n');
}

const CHECKIN_ANSWERS = { evet: 'Evet', kismen: 'Kısmen', hayir: 'Hayır' };
const line = (label, value) => (value && String(value).trim() ? `- **${label}:** ${String(value).trim()}\n` : '');

/** Tüm defterin (haftalar + sabah yazıları) okunabilir Markdown dökümü. */
export function fullMarkdown(data) {
  let md = `# Sanatçı Defteri\n\n_Dışa aktarma: ${formatMedium(todayKey())} · Aktif hafta: ${data.settings.currentWeek}_\n\n`;

  for (const w of WEEKS) {
    const ad = data.artistDates[w.n];
    const ci = data.checkins[w.n];
    const tasks = data.tasks[w.n] || {};
    const hasAny = ad || ci || Object.keys(tasks).length;
    const wc = moodColor(ci?.color);
    md += `## ${w.n}. Hafta · ${w.theme}\n\n_${w.title}_${wc ? ` · Haftanın rengi: ${wc.name}` : ''}\n\n`;
    if (!hasAny) {
      md += '_Henüz kayıt yok._\n\n';
      continue;
    }
    if (Object.keys(tasks).length) {
      md += '### Haftanın görevleri\n\n';
      w.tasks.forEach((t, i) => (md += `- [${tasks[i] ? 'x' : ' '}] ${t}\n`));
      md += '\n';
    }
    if (ad) {
      md += '### İlham Randevusu\n\n';
      md += line('Etkinlik', ad.title) + line('Tarih', ad.date && formatMedium(ad.date)) + line('Mekân', ad.place);
      md += line('Bütçe', ad.budget) + line('Notlar', ad.notes) + line('Durum', ad.done ? 'Gerçekleşti' : 'Planlandı');
      md += line('His', ad.mood) + line('Nasıl hissettirdi?', ad.reflection);
      md += '\n';
    }
    if (ci) {
      md += '### Haftalık Değerlendirme\n\n';
      md += line('Sabah Yazısı yazılan gün', ci.daysWritten != null ? `${ci.daysWritten} / 7` : '');
      md += line('İlham Randevusu', CHECKIN_ANSWERS[ci.artistDate]);
      md += line('Beklenmedik an', [ci.synchronicity === 'evet' ? 'Evet' : ci.synchronicity === 'hayir' ? 'Hayır' : '', ci.synchronicityNote].filter(Boolean).join(' — '));
      md += line('En önemli farkındalık', ci.insight) + line('Diğer notlar', ci.other);
      md += line('Tamamlandı', ci.completedAt && formatMedium(ci.completedAt.slice(0, 10)));
      md += '\n';
    }
  }

  if (data.affirmations?.length) {
    md += '## Olumlama defteri\n\n';
    for (const a of [...data.affirmations].reverse()) {
      md += `- **${a.affirmation}** _(${formatMedium(a.date)})_`;
      if (a.blurt) md += `\n  - İç itiraz: ~~${a.blurt}~~`;
      if (a.answer) md += `\n  - Yeni olumlama: ${a.answer}`;
      md += '\n';
    }
    md += '\n';
  }

  md += `---\n\n${allPagesMarkdown(data.pages)}`;
  return md;
}

export function backupJSON(data) {
  return JSON.stringify({ app: APP_ID, exportedAt: new Date().toISOString(), ...data }, null, 2);
}
