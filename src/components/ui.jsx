import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { WEEKS } from '../data/weeks';
import { C, inkOn, MOOD_COLORS, moodColor, weekColor } from '../lib/palette';
import { t } from '../i18n';

export function Card({ className = '', as: Tag = 'div', ...props }) {
  return <Tag className={`rounded-[1.4rem] border-2 border-edge bg-surface shadow-pop ${className}`} {...props} />;
}

/** Renkli poster bloğu: doygun zemin, grenli sprey dokusu. */
export function Tile({ color, fg, className = '', style, as: Tag = 'div', ...props }) {
  return (
    <Tag
      className={`grain spray rounded-[1.4rem] border-2 border-edge shadow-pop ${className}`}
      style={{ backgroundColor: color, color: fg, ...style }}
      {...props}
    />
  );
}

const VARIANTS = {
  primary: 'pop border-2 border-edge bg-pink text-night',
  secondary: 'pop pop-sm border-2 border-edge bg-surface text-ink',
  ghost: 'border-2 border-transparent text-ink-soft hover:border-edge hover:bg-surface hover:text-ink',
  sage: 'pop pop-sm border-2 border-edge bg-lime text-night',
  sun: 'pop border-2 border-edge bg-sun text-night',
  ink: 'pop border-2 border-edge bg-night text-cream-ink',
  danger: 'border-2 border-cherry text-cherry hover:bg-cherry hover:text-white dark:border-red dark:text-red dark:hover:text-white',
};
const SIZES = {
  sm: 'h-8 px-3 text-sm gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-6 text-base gap-2',
  icon: 'h-10 w-10',
};

/** Düğme görünümü; bağlantıları (<a>) düğme gibi göstermek için de kullanılır. */
export const buttonClass = (variant = 'secondary', size = 'md', className = '') =>
  `inline-flex shrink-0 items-center justify-center rounded-full font-bold transition duration-200 disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40 ${VARIANTS[variant]} ${SIZES[size]} ${className}`;

export function Button({ variant = 'secondary', size = 'md', className = '', type = 'button', ...props }) {
  return <button type={type} className={buttonClass(variant, size, className)} {...props} />;
}

/** İki adımlı onay: ilk tıkta uyarır, ikinci tıkta işlemi yapar. */
export function ConfirmButton({ onConfirm, children, confirmLabel = t('Emin misin? Tekrar tıkla'), ...props }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return undefined;
    const timer = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(timer);
  }, [armed]);
  return (
    <Button
      {...props}
      onClick={() => {
        if (armed) {
          setArmed(false);
          onConfirm();
        } else setArmed(true);
      }}
    >
      {armed ? confirmLabel : children}
    </Button>
  );
}

const TONES = { sage: C.green, clay: C.pink, sun: C.sun, cobalt: C.cobalt, lime: C.lime };

export function ProgressBar({ value, max = 100, tone = 'sage', color, className = '', label, ticks = [] }) {
  const pct = Math.max(0, Math.min(100, max ? (value / max) * 100 : 0));
  return (
    <div
      className={`relative h-4 w-full overflow-hidden rounded-full border-2 border-edge bg-surface ${className}`}
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="stripes h-full rounded-full border-r-2 border-edge transition-[width] duration-700 ease-out"
        style={{ width: `${pct}%`, backgroundColor: color || TONES[tone] || C.green, borderRightWidth: pct > 0 && pct < 100 ? 2 : 0 }}
      />
      {ticks.map((tick) => (
        <span key={tick} className="absolute top-0 h-full w-0.5 bg-edge/35" style={{ left: `${tick}%` }} />
      ))}
    </div>
  );
}

export const inputClass =
  'w-full rounded-xl border-2 border-edge bg-surface px-3.5 py-2.5 text-ink placeholder:text-muted/80 outline-none transition focus:shadow-[3px_3px_0_var(--color-pink)] focus:ring-0';

export function Field({ label, hint, icon: Icon, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-ink">
        {Icon && <Icon size={15} className="text-clay" aria-hidden />}
        {label}
      </span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

/** İçeriğe göre uzayan metin alanı. */
export function AutoTextarea({ value, onChange, className = '', minRows = 3, noErase = false, ...props }) {
  const ref = useRef(null);

  // "Geri dönme yok": silme, kesme, geri alma ve seçili metnin üzerine yazma engellenir
  useEffect(() => {
    const el = ref.current;
    if (!el || !noErase) return undefined;
    const onBeforeInput = (e) => {
      const type = e.inputType || '';
      if (type.startsWith('delete') || type.startsWith('history')) {
        e.preventDefault();
        return;
      }
      if (el.selectionStart !== el.selectionEnd) {
        e.preventDefault();
        el.setSelectionRange(el.selectionEnd, el.selectionEnd);
      }
    };
    const block = (e) => e.preventDefault();
    const onKeyDown = (e) => {
      if (e.key === 'Backspace' || e.key === 'Delete' || ((e.metaKey || e.ctrlKey) && /^[zy]$/i.test(e.key))) e.preventDefault();
    };
    el.addEventListener('beforeinput', onBeforeInput);
    el.addEventListener('cut', block);
    el.addEventListener('drop', block);
    el.addEventListener('keydown', onKeyDown);
    return () => {
      el.removeEventListener('beforeinput', onBeforeInput);
      el.removeEventListener('cut', block);
      el.removeEventListener('drop', block);
      el.removeEventListener('keydown', onKeyDown);
    };
  }, [noErase]);

  const resize = () => {
    const el = ref.current;
    if (!el) return;
    const scrollY = window.scrollY;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight + 4}px`;
    if (window.scrollY !== scrollY) window.scrollTo({ top: scrollY });
  };

  useLayoutEffect(resize, [value]);
  useEffect(() => {
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  return (
    <textarea
      ref={ref}
      rows={minRows}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`block w-full resize-none ${className}`}
      {...props}
    />
  );
}

export function Chip({ active, color = C.sun, className = '', children, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={!!active}
      style={active ? { backgroundColor: color } : undefined}
      className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-sm font-semibold transition ${
        active
          ? 'border-edge text-night shadow-pop-sm'
          : 'border-edge/25 bg-surface text-ink-soft hover:border-edge hover:text-ink dark:border-ink/25 dark:hover:border-ink/60'
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

/** Hafta numarasını haftanın rengiyle gösteren yuvarlak rozet. */
export function WeekBadge({ n, size = 'md', className = '' }) {
  const c = weekColor(n);
  const s = size === 'lg' ? 'h-14 w-14 text-2xl' : size === 'sm' ? 'h-7 w-7 text-sm' : 'h-10 w-10 text-lg';
  return (
    <span
      className={`grain grid shrink-0 place-items-center rounded-full border-2 border-edge font-display leading-none ${s} ${className}`}
      style={{ backgroundColor: c.bg, color: c.fg }}
    >
      {n}
    </span>
  );
}

export function WeekSwitcher({ week, onChange, currentWeek }) {
  const w = WEEKS[week - 1];
  return (
    <div className="inline-flex items-center gap-1 rounded-full border-2 border-edge bg-surface p-1 shadow-pop">
      <Button variant="ghost" size="icon" onClick={() => onChange(week - 1)} disabled={week <= 1} aria-label={t('Önceki hafta')}>
        <ChevronLeft size={18} />
      </Button>
      <div className="flex min-w-36 items-center gap-2.5 px-1">
        <WeekBadge n={week} />
        <div className="leading-tight">
          <div className="text-[11px] font-bold uppercase tracking-wider text-muted">
            {t('{n}. Hafta', { n: week })}
            {week === currentWeek ? ` · ${t('aktif')}` : ''}
          </div>
          <div className="font-display text-lg">{w.theme}</div>
        </div>
      </div>
      <Button variant="ghost" size="icon" onClick={() => onChange(week + 1)} disabled={week >= 12} aria-label={t('Sonraki hafta')}>
        <ChevronRight size={18} />
      </Button>
    </div>
  );
}

export function PageHeader({ eyebrow, title, description, art, accent = C.pink, children }) {
  return (
    <div className="mb-7 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex min-w-0 items-end gap-4 sm:gap-5">
        {art && <div className="animate-bob hidden h-24 w-24 shrink-0 sm:block lg:h-28 lg:w-28">{art}</div>}
        <div className="min-w-0">
          {eyebrow && <p className="-rotate-2 font-hand text-2xl font-bold leading-none text-clay sm:text-[1.8rem]">{eyebrow}</p>}
          <h1 className="poster-shadow mt-1 font-display text-4xl leading-[1.05] tracking-tight sm:text-[3.4rem]" style={{ '--ps': accent }}>
            {title}
          </h1>
          {description && <p className="mt-3 max-w-2xl leading-relaxed text-ink-soft">{description}</p>}
        </div>
      </div>
      {children && <div className="shrink-0">{children}</div>}
    </div>
  );
}

/** Posterlerdeki küçük büyük harfli etiket. */
export function Label({ children, className = '' }) {
  return <p className={`text-[11px] font-extrabold uppercase tracking-[0.14em] ${className}`}>{children}</p>;
}

export function Modal({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={title}>
      <div className="animate-fade absolute inset-0 bg-night/50 backdrop-blur-[2px]" onClick={onClose} />
      <div className="animate-rise relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-[1.8rem] border-2 border-edge bg-surface p-6 shadow-pop-lg sm:rounded-[1.8rem] sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className="poster-shadow font-display text-3xl" style={{ '--ps': C.sun }}>
            {title}
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label={t('Kapat')}>
            <X size={18} />
          </Button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

/** Bir haftanın 7 gününü nokta olarak gösterir. */
export function DayDots({ count, size = 'md', color = C.pink, empty, colors = [] }) {
  const s = size === 'sm' ? 'h-2.5 w-2.5 border-[1.5px]' : 'h-4 w-4 border-2';
  return (
    <div className={`flex ${size === 'sm' ? 'gap-1' : 'gap-1.5'}`} aria-label={t('7 günün {count} gününde yazıldı', { count })}>
      {Array.from({ length: 7 }, (_, i) => {
        // Günün kişisel rengi varsa o, yoksa varsayılan dolgu
        const fill = colors[i]?.hex || (i < count ? color : empty);
        return (
          <span
            key={i}
            title={colors[i]?.name}
            className={`${s} rounded-full border-edge transition ${fill ? '' : 'bg-surface'}`}
            style={{ backgroundColor: fill }}
          />
        );
      })}
    </div>
  );
}

/** Duygu adlı poster renklerinden birini seçtiren yuvarlak paletler. */
export function ColorPicker({ value, onChange, label = t('Renk seç'), size = 'md', allowClear = true }) {
  const [hover, setHover] = useState(null);
  const shown = moodColor(hover) || moodColor(value);
  const dot = size === 'sm' ? 'h-7 w-7' : 'h-9 w-9';
  return (
    <div>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2" onMouseLeave={() => setHover(null)}>
        {MOOD_COLORS.map((m) => {
          const on = value === m.id;
          return (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={m.name}
              title={m.name}
              onMouseEnter={() => setHover(m.id)}
              onFocus={() => setHover(m.id)}
              onBlur={() => setHover(null)}
              onClick={() => onChange(on && allowClear ? null : m.id)}
              className={`grid ${dot} place-items-center rounded-full border-2 border-edge transition ${
                on ? '-translate-y-0.5 scale-110 shadow-pop-sm' : 'hover:-translate-y-0.5 hover:scale-105'
              } dark:outline dark:outline-1 dark:-outline-offset-1 dark:outline-white/15`}
              style={{ backgroundColor: m.hex, color: inkOn(m.hex) }}
            >
              {on && <Check size={size === 'sm' ? 14 : 17} strokeWidth={3.5} />}
            </button>
          );
        })}
      </div>
      <p className="mt-2 h-5 text-sm font-semibold text-ink-soft" aria-live="polite">
        {shown ? (
          <>
            <span className="font-hand text-xl font-bold text-ink">{shown.name}</span>
            {value && hover && hover !== value
              ? ` · ${t('seçmek için tıkla')}`
              : value === shown.id && allowClear
                ? ` · ${t('kaldırmak için tekrar tıkla')}`
                : ''}
          </>
        ) : (
          t('Bir renk seç')
        )}
      </p>
    </div>
  );
}
