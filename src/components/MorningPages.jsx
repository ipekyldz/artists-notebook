import { useState } from 'react';
import { Archive, CalendarDays, ChevronLeft, ChevronRight, FileDown, FileText, Heart, Lock, Maximize2, PenLine, Shuffle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GUIDE } from '../data/guide';
import { getWeek } from '../data/weeks';
import { addDays, formatLong, todayKey } from '../lib/dates';
import { download, pageToMarkdown, pageToText } from '../lib/export';
import { wordCount } from '../lib/text';
import { Button, ColorPicker, PageHeader } from './ui';
import { Mug } from './Deco';
import { C, moodColor } from '../lib/palette';
import { FocusMode, NoEraseCard, PaperEditor, WordProgress } from './PaperEditor';
import { PRIVACY } from '../data/privacy';
import { t } from '../i18n';
import Affirmations from './Affirmations';
import PageArchive from './PageArchive';
import MorningReminder from './MorningReminder';

export default function MorningPages() {
  const { data, updatePage, deletePage, setPageColor, updateSettings } = useApp();
  const [view, setView] = useState('yaz');
  const [dateKey, setDateKey] = useState(todayKey);
  const [focus, setFocus] = useState(false);
  // Güne göre değişen bir başlangıç noktası, sonra butonla karıştırılabilir
  const [tip, setTip] = useState(() => new Date().getDate());
  // Kullanıcının kendi olumlamaları önce, ardından haftanın notları ve soruları
  const ownAffirmations = [...new Set(data.affirmations.flatMap((a) => [a.answer, a.affirmation]).filter(Boolean))];
  const thisWeek = getWeek(data.settings.currentWeek);
  const reminders = [...ownAffirmations, ...thisWeek.prompts, ...thisWeek.notes, ...GUIDE.remember];
  const noErase = data.settings.noErase;
  const toggleNoErase = () => updateSettings({ noErase: !noErase });

  const today = todayKey();
  const page = data.pages[dateKey];
  const text = page?.text ?? '';
  const words = wordCount(text);
  const isToday = dateKey === today;
  const color = moodColor(page?.color);
  const onChange = (value) => updatePage(dateKey, value);

  const openDate = (k) => {
    setDateKey(k > today ? today : k);
    setView('yaz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div>
      <PageHeader
        eyebrow={t('Her sabah, kendinle')}
        title={t('Sabah Yazısı')}
        description={t('Uyanır uyanmaz aklından geçenleri durmadan yaz. Güzel yazmak zorunda değilsin; bu, zihnini boşaltıp güne hafiflemiş başlamanın yolu.')}
        art={<Mug className="h-full w-full" />}
        accent={C.sun}
      >
        <div className="inline-flex rounded-full border-2 border-edge bg-surface p-1 shadow-pop" role="tablist">
          {[
            ['yaz', t('Yaz'), PenLine],
            ['olumla', t('Olumlamalar'), Heart],
            ['arsiv', t('Arşiv'), Archive],
          ].map(([id, label, Icon]) => (
            <button
              key={id}
              role="tab"
              aria-selected={view === id}
              onClick={() => setView(id)}
              className={`flex items-center gap-2 rounded-full border-2 px-4 py-1.5 text-sm font-bold transition ${
                view === id ? 'border-edge bg-pink text-night' : 'border-transparent text-ink-soft hover:text-ink'
              }`}
            >
              <Icon size={15} /> <span className={id === 'olumla' ? 'hidden sm:inline' : ''}>{label}</span>
              {id === 'olumla' && <span className="sm:hidden">{t('Olumla')}</span>}
            </button>
          ))}
        </div>
      </PageHeader>

      {view === 'olumla' ? (
        <Affirmations />
      ) : view === 'arsiv' ? (
        <PageArchive pages={data.pages} onOpen={openDate} onDelete={deletePage} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_17rem]">
          <div className="min-w-0 space-y-4">
            {/* Tarih çubuğu */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" onClick={() => setDateKey(addDays(dateKey, -1))} aria-label={t('Önceki gün')}>
                  <ChevronLeft size={18} />
                </Button>
                <div className="px-1">
                  <p className="font-display text-xl capitalize leading-tight">{formatLong(dateKey)}</p>
                  <p className="text-xs font-medium text-muted">
                    {isToday ? t('Bugün') : t('Geçmiş bir gün')}
                    {' · '}
                    {page ? t('{n}. haftaya kayıtlı', { n: page.week }) : t('{n}. haftaya kaydedilecek', { n: data.settings.currentWeek })}
                  </p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setDateKey(addDays(dateKey, 1))} disabled={isToday} aria-label={t('Sonraki gün')}>
                  <ChevronRight size={18} />
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {!isToday && (
                  <Button size="sm" onClick={() => setDateKey(today)}>
                    {t('Bugüne dön')}
                  </Button>
                )}
                <label className="pop pop-sm relative inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border-2 border-edge bg-surface px-3 text-sm font-bold text-ink">
                  <CalendarDays size={15} /> {t('Tarih seç')}
                  <input
                    type="date"
                    max={today}
                    value={dateKey}
                    onChange={(e) => e.target.value && setDateKey(e.target.value > today ? today : e.target.value)}
                    className="absolute inset-0 cursor-pointer opacity-0"
                    aria-label={t('Tarih seç')}
                  />
                </label>
                <Button variant="ink" size="sm" onClick={() => setFocus(true)}>
                  <Maximize2 size={15} /> {t('Odak modu')}
                </Button>
              </div>
            </div>

            {/* Günün rengi */}
            <div className="rounded-[1.4rem] border-2 border-edge bg-surface p-4 shadow-pop sm:p-5">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3">
                <p className="font-display text-xl">{isToday ? t('Bugün hangi renktesin?') : t('O gün hangi renkteydin?')}</p>
                <p className="text-xs font-medium text-muted">{t('Seçtiğin renkler yolculuk resmini boyar.')}</p>
              </div>
              <ColorPicker value={page?.color || null} onChange={(c) => setPageColor(dateKey, c)} label={t('Günün rengi')} size="sm" />
            </div>

            <NoEraseCard on={noErase} onToggle={toggleNoErase} />

            <PaperEditor value={text} onChange={onChange} color={color} noErase={noErase} />
            <p className="flex items-start gap-2 text-sm text-ink-soft">
              <Lock size={15} strokeWidth={2.4} className="mt-0.5 shrink-0" />
              <span>
                {PRIVACY.short}{' '}
                <a href="#/yolculuk/gizlilik" className="font-bold underline decoration-2 underline-offset-2">
                  {t('Gizlilik hakkında')}
                </a>
              </span>
            </p>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <WordProgress words={words} />

            <div className="rounded-[1.4rem] border-2 border-edge bg-surface p-4 shadow-pop sm:p-5">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink-soft">{t('Bu sayfayı dışa aktar')}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button size="sm" disabled={!words} onClick={() => download(`${t('sabah-yazisi')}-${dateKey}.md`, pageToMarkdown(dateKey, page), 'text/markdown')}>
                  <FileDown size={15} /> .md
                </Button>
                <Button size="sm" disabled={!words} onClick={() => download(`${t('sabah-yazisi')}-${dateKey}.txt`, pageToText(dateKey, page))}>
                  <FileText size={15} /> .txt
                </Button>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted">{t('Yazdıkların her harfte otomatik olarak bu tarayıcıya kaydedilir.')}</p>
            </div>

            <div className="grain spray relative rounded-[1.4rem] border-2 border-edge p-4 text-sm leading-relaxed text-night shadow-pop sm:p-5" style={{ backgroundColor: C.lilac }}>
              <div className="flex items-center justify-between gap-2">
                <p className="-rotate-1 font-hand text-2xl font-bold">
                  {(() => {
                    const i = tip % reminders.length;
                    if (i < ownAffirmations.length) return t('Senin olumlaman');
                    if (i < ownAffirmations.length + thisWeek.prompts.length) return t('Yazmaya bir soru');
                    return t('Hatırlatma');
                  })()}
                </p>
                <button
                  onClick={() => setTip((n) => n + 1)}
                  className="rounded-full border-2 border-edge bg-surface p-1.5 text-ink transition hover:bg-lemon hover:text-night"
                  aria-label={t('Başka bir hatırlatma')}
                  title={t('Başka bir hatırlatma')}
                >
                  <Shuffle size={14} />
                </button>
              </div>
              <p className="mt-2 font-display text-xl leading-snug">{reminders[tip % reminders.length]}</p>
              <p className="mt-3 text-xs font-medium opacity-80">{t('Kötü yazmak serbest. Sıkıcı, dağınık, tekrar eden cümleler tam olarak olması gerekenler.')}</p>
            </div>

            <MorningReminder />
          </aside>
        </div>
      )}

      {focus && (
        <FocusMode
          dateKey={dateKey}
          value={text}
          onChange={onChange}
          words={words}
          onClose={() => setFocus(false)}
          color={color}
          noErase={noErase}
          onToggleNoErase={toggleNoErase}
        />
      )}
    </div>
  );
}
