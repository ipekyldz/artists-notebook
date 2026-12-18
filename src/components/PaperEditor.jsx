import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Lock, LockOpen, Minimize2 } from 'lucide-react';
import { DAILY_GOAL, formatNumber } from '../lib/text';
import { formatLong } from '../lib/dates';
import { AutoTextarea, Button, ProgressBar } from './ui';
import { C } from '../lib/palette';
import { t } from '../i18n';

const placeholder = () =>
  t('Aklından geçen her şeyi yaz. Düzeltme yok, geri dönüp okuma yok, yargılama yok. Sadece elinin akmasına izin ver…');

export function progressMessage(words) {
  if (words === 0) return t('Günlük hedef 750 kelime. Başlamak için ilk cümle yeterli.');
  if (words < 250) return t('Isınıyorsun, kalemi durdurma.');
  if (words < 500) return t('Üçte biri geride kaldı. Akışa bırak.');
  if (words < DAILY_GOAL) return t('Son düzlüktesin, neredeyse tamam.');
  return t('Hedef tamam! Bugünlük bu kadar yeterli — istersen devam et.');
}

export function WordProgress({ words, compact = false }) {
  const done = words >= DAILY_GOAL;
  return (
    <div
      className={compact ? '' : 'grain spray rounded-[1.4rem] border-2 border-edge p-4 text-night shadow-pop sm:p-5'}
      style={compact ? undefined : { backgroundColor: done ? C.lime : C.sun }}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="text-sm font-semibold">
          <span className="font-display text-4xl leading-none">{formatNumber(words)}</span> / {DAILY_GOAL} {t('kelime')}
        </p>
        <p className="text-sm font-semibold">
          <span className="font-display text-lg">{t('%{pct}', { pct: Math.min(100, Math.round((words / DAILY_GOAL) * 100)) })}</span> {t('tamam')}
        </p>
      </div>
      <ProgressBar value={words} max={DAILY_GOAL} color={C.pink} className="mt-3" ticks={[33.33, 66.66]} label={t('Günlük hedef ilerlemesi')} />
      {!compact && <p className={`mt-3 text-sm ${done ? 'font-bold' : 'font-medium'}`}>{progressMessage(words)}</p>}
    </div>
  );
}

/** Silmeyi kapatan "geri dönme yok" anahtarı. */
export function NoEraseToggle({ on, onToggle, size = 'sm' }) {
  return (
    <Button
      variant={on ? 'sun' : 'secondary'}
      size={size}
      onClick={onToggle}
      aria-pressed={on}
      title={on ? t('Silme kapalı. Açmak için tıkla.') : t('Silmeyi kapat: yalnızca ileri yaz')}
    >
      {on ? <Lock size={15} strokeWidth={2.6} /> : <LockOpen size={15} strokeWidth={2.4} />} {t('Geri dönme yok')}
    </Button>
  );
}

/** Yazı alanının üstünde duran, açıkça görünen "Geri dönme yok" anahtarı. */
export function NoEraseCard({ on, onToggle }) {
  return (
    <div
      className="grain flex items-center gap-4 rounded-[1.4rem] border-2 border-edge p-4 shadow-pop transition-colors duration-300 sm:p-5"
      style={{ backgroundColor: on ? C.sun : 'var(--surface)', color: on ? C.night : undefined }}
    >
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-edge bg-surface text-ink">
        {on ? <Lock size={20} strokeWidth={2.6} /> : <LockOpen size={20} strokeWidth={2.4} />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-display text-xl leading-tight">
          {t('Geri dönme yok')} {on ? `· ${t('açık')}` : ''}
        </p>
        <p className={`mt-0.5 text-sm leading-relaxed ${on ? 'font-medium' : 'text-ink-soft'}`}>
          {on
            ? t('Silme tuşu, kesme ve geri alma kapalı. Yazım hatalarını düzeltme, içindeki eleştirmeni dinleme; sadece ileri yaz.')
            : t('Açarsan silme tuşu çalışmaz: yazdığını düzeltemezsin, yalnızca ileri yazarsın. Eleştirmenini susturmanın en kolay yolu.')}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={t('Geri dönme yok: silmeyi kapat')}
        onClick={onToggle}
        className={`relative h-9 w-16 shrink-0 rounded-full border-2 border-edge transition-colors duration-200 ${on ? 'bg-night' : 'bg-cream'}`}
      >
        <span
          className={`absolute top-1/2 h-6 w-6 -translate-y-1/2 rounded-full border-2 border-edge shadow-pop-sm transition-all duration-200 ${on ? 'left-[calc(100%-1.75rem)] bg-sun' : 'left-1 bg-surface'}`}
        />
      </button>
    </div>
  );
}

export function PaperEditor({ value, onChange, large = false, autoFocus = false, color, noErase = false }) {
  const strip = color?.hex || C.pink;
  return (
    <div className="overflow-hidden rounded-[1.4rem] border-2 border-edge shadow-pop-lg">
      {/* Spiralli defter şeridi: günün rengini alır */}
      <div
        className="grain relative flex h-9 items-center justify-around border-b-2 border-edge px-5 transition-colors duration-500"
        style={{ backgroundColor: strip }}
      >
        {Array.from({ length: 14 }, (_, i) => (
          <span key={i} aria-hidden className={`h-3.5 w-3.5 rounded-full border-2 border-edge bg-paper ${i > 8 ? 'hidden sm:block' : ''} ${noErase && i > 10 ? 'sm:hidden' : ''}`} />
        ))}
        {noErase && (
          <span
            className="absolute right-3 top-1/2 flex -translate-y-1/2 rotate-2 items-center gap-1 rounded-full border-2 border-edge bg-surface px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-ink"
          >
            <Lock size={11} strokeWidth={3} /> {t('Silme kapalı')}
          </span>
        )}
      </div>
      <AutoTextarea
        noErase={noErase}
        value={value}
        onChange={onChange}
        autoFocus={autoFocus}
        placeholder={placeholder()}
        spellCheck={false}
        aria-label={t('Sabah Yazısı alanı')}
        className={`lined-paper ${large ? 'lined-large min-h-[80vh] text-[1.2rem] sm:text-[1.3rem]' : 'min-h-[65vh] text-[1.05rem] sm:text-[1.13rem]'} bg-sheet pb-16 pr-5 font-serif text-ink outline-none placeholder:italic placeholder:text-muted/60 sm:pr-10`}
      />
    </div>
  );
}

/** Tam ekran odak modu: yalnızca sayfa ve yumuşak bir ilerleme çizgisi. */
export function FocusMode({ dateKey, value, onChange, words, onClose, color, noErase, onToggleNoErase }) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const root = document.documentElement;
    root.requestFullscreen?.().catch(() => {});
    const onFs = () => !document.fullscreenElement && closeRef.current();
    const onKey = (e) => e.key === 'Escape' && !document.fullscreenElement && closeRef.current();
    document.addEventListener('fullscreenchange', onFs);
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('fullscreenchange', onFs);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    };
  }, []);

  const pct = Math.min(100, (words / DAILY_GOAL) * 100);

  return createPortal(
    <div className="animate-fade fixed inset-0 z-50 overflow-y-auto bg-paper" role="dialog" aria-modal="true" aria-label={t('Odak modu')}>
      <div className="sticky top-0 z-10 bg-gradient-to-b from-paper via-paper/90 to-transparent opacity-40 transition-opacity duration-300 hover:opacity-100 focus-within:opacity-100">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 py-4">
          <p className="truncate text-sm capitalize text-muted">{formatLong(dateKey)}</p>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden text-sm text-muted sm:inline">
              {formatNumber(words)} / {formatNumber(DAILY_GOAL)} {t('kelime')}
            </span>
            <NoEraseToggle on={noErase} onToggle={onToggleNoErase} />
            <Button variant="ghost" size="sm" onClick={onClose}>
              <Minimize2 size={15} /> {t('Çık')}
            </Button>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-3xl px-3 pb-24 sm:px-5">
        <PaperEditor value={value} onChange={onChange} large autoFocus color={color} noErase={noErase} />
      </div>
      <div className="fixed inset-x-0 bottom-0 h-2.5 border-t-2 border-edge bg-surface">
        <div className="stripes h-full transition-[width] duration-700 ease-out" style={{ width: `${pct}%`, backgroundColor: color?.hex || C.pink }} />
      </div>
    </div>,
    document.body,
  );
}
