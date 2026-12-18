import { useMemo, useState } from 'react';
import { Eye, EyeOff, FileDown, FileText, Search, Trash2 } from 'lucide-react';
import { addDays, formatLong, formatShort, fromKey, todayKey } from '../lib/dates';
import { allPagesMarkdown, allPagesText, download, pageToMarkdown, pageToText } from '../lib/export';
import { DAILY_GOAL, formatNumber, wordCount } from '../lib/text';
import { Button, Card, ConfirmButton, inputClass } from './ui';
import { C, moodColor, weekColor } from '../lib/palette';
import { locale, t } from '../i18n';

function heatClass(words) {
  if (!words) return 'bg-beige';
  if (words < 250) return 'bg-bubble';
  if (words < DAILY_GOAL) return 'bg-pink';
  return 'bg-magenta';
}

/** Son 12 haftanın yazma takvimi (Pazartesi başlangıçlı). */
function WritingCalendar({ pages, onOpen }) {
  const today = todayKey();
  const mondayOffset = (fromKey(today).getDay() + 6) % 7; // 0 = Pazartesi
  const start = addDays(today, -(7 * 11 + mondayOffset));
  const days = Array.from({ length: 7 * 11 + mondayOffset + 1 }, (_, i) => addDays(start, i));

  return (
    <div className="overflow-x-auto pb-1">
      <div className="grid w-max grid-flow-col grid-rows-7 gap-1">
        {days.map((k) => {
          const w = wordCount(pages[k]?.text);
          const mood = w ? moodColor(pages[k]?.color) : null;
          return (
            <button
              key={k}
              onClick={() => onOpen(k)}
              title={`${formatShort(k)} · ${w ? `${t('{n} kelime', { n: formatNumber(w) })}${mood ? ` · ${mood.name}` : ''}` : t('yazılmadı')}`}
              style={mood ? { backgroundColor: mood.hex } : undefined}
              aria-label={`${formatLong(k)}: ${t('{n} kelime', { n: w })}`}
              className={`h-4 w-4 rounded-[5px] border-[1.5px] border-edge/30 transition hover:scale-125 hover:border-edge ${heatClass(w)} ${k === today ? 'ring-2 ring-cobalt ring-offset-1 ring-offset-surface' : ''}`}
            />
          );
        })}
      </div>
      <div className="mt-2 flex items-center gap-1.5 text-xs text-muted">
        <span>{t('Az')}</span>
        {[0, 100, 400, 800].map((w) => (
          <span key={w} className={`h-3.5 w-3.5 rounded-[4px] border-[1.5px] border-edge/30 ${heatClass(w)}`} />
        ))}
        <span>{t('750+ kelime')}</span>
      </div>
    </div>
  );
}

export default function PageArchive({ pages, onOpen, onDelete }) {
  const [query, setQuery] = useState('');
  // Önizlemeler varsayılan olarak bulanık: arşiv önce bir saklama çekmecesi
  const [reveal, setReveal] = useState(false);

  const entries = useMemo(() => {
    const q = query.trim().toLocaleLowerCase(locale());
    return Object.entries(pages)
      .filter(([, p]) => wordCount(p.text) > 0)
      .filter(([k, p]) => !q || p.text.toLocaleLowerCase(locale()).includes(q) || formatLong(k).toLocaleLowerCase(locale()).includes(q))
      .sort(([a], [b]) => b.localeCompare(a));
  }, [pages, query]);

  const total = Object.values(pages).filter((p) => wordCount(p.text) > 0).length;
  const stamp = todayKey();

  return (
    <div className="space-y-6">
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h2 className="poster-shadow font-display text-3xl" style={{ '--ps': C.bubble }}>{t('Yazma takvimi')}</h2>
            <p className="mt-1 text-sm text-muted">{t('Son 12 hafta. Bir güne tıklayarak o günün yazısını açabilirsin.')}</p>
            <div className="mt-4">
              <WritingCalendar pages={pages} onOpen={onOpen} />
            </div>
          </div>
          <div className="flex flex-wrap gap-2 lg:flex-col lg:items-stretch">
            <Button onClick={() => download(`${t('sabah-yazilari-arsiv')}-${stamp}.md`, allPagesMarkdown(pages), 'text/markdown')} disabled={!total}>
              <FileDown size={16} /> {t('Tümünü .md indir')}
            </Button>
            <Button onClick={() => download(`${t('sabah-yazilari-arsiv')}-${stamp}.txt`, allPagesText(pages))} disabled={!total}>
              <FileText size={16} /> {t('Tümünü .txt indir')}
            </Button>
          </div>
        </div>
      </Card>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('Yazılarında ara…')}
            className={`${inputClass} pl-10`}
            aria-label={t('Yazılarında ara')}
          />
        </div>
        <Button variant="ghost" onClick={() => setReveal((r) => !r)} aria-pressed={reveal}>
          {reveal ? <EyeOff size={16} /> : <Eye size={16} />}
          {reveal ? t('Önizlemeleri gizle') : t('Önizlemeleri göster')}
        </Button>
      </div>

      <p className="grain rounded-2xl border-2 border-edge px-4 py-3 text-sm font-medium leading-relaxed text-night shadow-pop-sm" style={{ backgroundColor: C.lemon }}>
        {t(
          'Sabah yazıları okunmak için değil, boşaltmak için. Önizlemeler bu yüzden bulanık; istediğinde açabilirsin. Arada bir geri dönüp okumak, yazılarında tekrar eden temaları ve isteklerini görmeni sağlar.',
        )}
      </p>

      {entries.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="font-hand text-4xl font-bold text-clay">{total ? t('Eşleşen yazı yok') : t('Arşivin henüz boş')}</p>
          <p className="mt-2 text-muted">{total ? t('Farklı bir kelime dene.') : t('İlk Sabah Yazını yazdığında burada görünecek.')}</p>
        </Card>
      ) : (
        <ul className="grid gap-3">
          {entries.map(([k, p]) => {
            const words = wordCount(p.text);
            return (
              <li key={k}>
                <Card className="group p-4 transition hover:-translate-y-0.5 sm:p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <button onClick={() => onOpen(k)} className="min-w-0 flex-1 text-left">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h3 className="font-display text-xl capitalize group-hover:text-clay">{formatLong(k)}</h3>
                        <span className="rounded-full border-2 border-edge px-2.5 py-0.5 text-xs font-bold" style={{ backgroundColor: weekColor(p.week).bg, color: weekColor(p.week).fg }}>{t('{n}. hafta', { n: p.week })}</span>
                        {words >= DAILY_GOAL && <span className="rounded-full border-2 border-edge bg-lime px-2.5 py-0.5 text-xs font-bold text-night">{t('Hedef ✓')}</span>}
                        {moodColor(p.color) && (
                          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-ink-soft">
                            <span className="h-4 w-4 rounded-full border-2 border-edge" style={{ backgroundColor: moodColor(p.color).hex }} />
                            {moodColor(p.color).name}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm text-muted">
                        {t('{n} kelime', { n: formatNumber(words) })}
                      </p>
                      <p className={`mt-2 line-clamp-2 font-serif text-ink-soft transition ${reveal ? '' : 'select-none blur-[5px]'}`}>
                        {p.text.slice(0, 280)}
                      </p>
                    </button>
                    <div className="flex shrink-0 gap-1">
                      <Button variant="ghost" size="sm" onClick={() => download(`${t('sabah-yazisi')}-${k}.md`, pageToMarkdown(k, p), 'text/markdown')} title={t('Markdown olarak indir')}>
                        .md
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => download(`${t('sabah-yazisi')}-${k}.txt`, pageToText(k, p))} title={t('Metin olarak indir')}>
                        .txt
                      </Button>
                      <ConfirmButton variant="ghost" size="sm" onConfirm={() => onDelete(k)} confirmLabel={t('Sil?')} aria-label={t('Yazıyı sil')} title={t('Sil')}>
                        <Trash2 size={15} />
                      </ConfirmButton>
                    </div>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
