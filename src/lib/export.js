import { WEEKS } from '../data/weeks';
import { APP_ID } from './storage';
import { formatLong, formatMedium, todayKey } from './dates';
import { wordCount } from './text';
import { moodColor } from './palette';
import { locale, t } from '../i18n';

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

const capitalize = (s) => s.charAt(0).toLocaleUpperCase(locale()) + s.slice(1);
const meta = (page, w) => `${t('{n}. hafta', { n: page?.week ?? '?' })} · ${t('{n} kelime', { n: w })}`;

export function pageToMarkdown(dateKey, page) {
  const w = wordCount(page?.text);
  const mood = moodColor(page?.color);
  return `# ${t('Sabah Yazısı')} — ${capitalize(formatLong(dateKey))}\n\n_${meta(page, w)}${mood ? ` · ${t('Günün rengi')}: ${mood.name}` : ''}_\n\n${(page?.text ?? '').trim()}\n`;
}

export function pageToText(dateKey, page) {
  const w = wordCount(page?.text);
  const title = `${t('Sabah Yazısı')} — ${capitalize(formatLong(dateKey))}`;
  return `${title}\n${'='.repeat(title.length)}\n${meta(page, w)}\n\n${(page?.text ?? '').trim()}\n`;
}

const sortedPages = (pages) => Object.entries(pages).sort(([a], [b]) => a.localeCompare(b));

export function allPagesMarkdown(pages) {
  const entries = sortedPages(pages).filter(([, p]) => wordCount(p.text) > 0);
  const head = `# ${t('Sabah Yazıları Arşivi')}\n\n_${t('{n} gün', { n: entries.length })} · ${t('dışa aktarma')}: ${formatMedium(todayKey())}_\n`;
  const body = entries.map(([k, p]) => pageToMarkdown(k, p).replace(/^# /, '## ')).join('\n---\n\n');
  return `${head}\n${body}`;
}

export function allPagesText(pages) {
  return sortedPages(pages)
    .filter(([, p]) => wordCount(p.text) > 0)
    .map(([k, p]) => pageToText(k, p))
    .join('\n\n* * *\n\n');
}

const answer = (v) => ({ evet: t('Evet'), kismen: t('Kısmen'), hayir: t('Hayır') })[v] || '';
const line = (label, value) => (value && String(value).trim() ? `- **${label}:** ${String(value).trim()}\n` : '');

/** Tüm defterin (haftalar + sabah yazıları) okunabilir Markdown dökümü. */
export function fullMarkdown(data) {
  let md = `# ${t('Sanatçı Defteri')}\n\n_${t('Dışa aktarma')}: ${formatMedium(todayKey())} · ${t('Aktif hafta')}: ${data.settings.currentWeek}_\n\n`;

  for (const w of WEEKS) {
    const ad = data.artistDates[w.n];
    const ci = data.checkins[w.n];
    const tasks = data.tasks[w.n] || {};
    const hasAny = ad || ci || Object.keys(tasks).length;
    const wc = moodColor(ci?.color);
    md += `## ${t('{n}. Hafta', { n: w.n })} · ${w.theme}\n\n_${w.title}_${wc ? ` · ${t('Haftanın rengi')}: ${wc.name}` : ''}\n\n`;
    if (!hasAny) {
      md += `_${t('Henüz kayıt yok.')}_\n\n`;
      continue;
    }
    if (Object.keys(tasks).length) {
      md += `### ${t('Haftanın görevleri')}\n\n`;
      w.tasks.forEach((task, i) => (md += `- [${tasks[i] ? 'x' : ' '}] ${task}\n`));
      md += '\n';
    }
    if (ad) {
      md += `### ${t('İlham Randevusu')}\n\n`;
      md += line(t('Etkinlik'), ad.title) + line(t('Tarih'), ad.date && formatMedium(ad.date)) + line(t('Mekân'), ad.place);
      md += line(t('Bütçe'), ad.budget) + line(t('Notlar'), ad.notes) + line(t('Durum'), ad.done ? t('Gerçekleşti') : t('Planlandı'));
      md += line(t('His'), ad.mood && t(ad.mood)) + line(t('Nasıl hissettirdi?'), ad.reflection);
      md += '\n';
    }
    if (ci) {
      md += `### ${t('Haftalık Değerlendirme')}\n\n`;
      md += line(t('Sabah Yazısı yazılan gün'), ci.daysWritten != null ? `${ci.daysWritten} / 7` : '');
      md += line(t('İlham Randevusu'), answer(ci.artistDate));
      md += line(t('Beklenmedik an'), [answer(ci.synchronicity), ci.synchronicityNote].filter(Boolean).join(' — '));
      md += line(t('En önemli farkındalık'), ci.insight) + line(t('Diğer notlar'), ci.other);
      md += line(t('Tamamlandı'), ci.completedAt && formatMedium(ci.completedAt.slice(0, 10)));
      md += '\n';
    }
  }

  if (data.affirmations?.length) {
    md += `## ${t('Olumlama defteri')}\n\n`;
    for (const a of [...data.affirmations].reverse()) {
      md += `- **${a.affirmation}** _(${formatMedium(a.date)})_`;
      if (a.blurt) md += `\n  - ${t('İç itiraz')}: ~~${a.blurt}~~`;
      if (a.answer) md += `\n  - ${t('Yeni olumlama')}: ${a.answer}`;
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
