import { CalendarHeart, Check, ClipboardCheck, MapPin, PenLine } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WEEKS } from '../data/weeks';
import { t } from '../i18n';
import { bright, C, weekColor } from '../lib/palette';
import { RememberList } from './Guide';
import { Pencil, Sparkle, Star } from './Deco';
import { Button, ProgressBar, Tile, WeekBadge } from './ui';

export default function WeekDetail({ n, onNavigate }) {
  const { data, toggleTask, setCurrentWeek } = useApp();
  const w = WEEKS[n - 1];
  const c = weekColor(n);
  const isCurrent = data.settings.currentWeek === n;
  const done = data.tasks[n] || {};
  const doneCount = w.tasks.filter((_, i) => done[i]).length;

  return (
    <div key={n} className="animate-rise">
      <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <WeekBadge n={n} size="lg" className="shadow-pop-sm" />
            <div>
              <p className="-rotate-1 font-hand text-2xl font-bold leading-none text-clay">{t('{n}. Hafta', { n })} · {w.theme}</p>
              <h3 className="mt-1 font-display text-2xl leading-tight sm:text-3xl">{w.title}</h3>
            </div>
          </div>
          <p className="mt-4 leading-relaxed text-ink-soft">{w.summary}</p>

          <div className="mt-6">
            <RememberList items={w.notes} title={t('Bu hafta akılda tut')} />
          </div>

          <Tile as="figure" color={c.bg} fg={c.fg} className="mt-7 -rotate-1 px-6 py-5 shadow-pop">
            <Sparkle color={c.accent} className="absolute -right-3 -top-4 h-11 w-11" />
            <figcaption className="relative text-[11px] font-extrabold uppercase tracking-[0.14em] opacity-85">{t('Haftanın olumlaması')}</figcaption>
            <blockquote className="relative mt-1 font-hand text-[1.9rem] font-bold leading-snug">“{w.affirmation}”</blockquote>
          </Tile>

          <div className="mt-7 flex flex-wrap gap-2.5">
            {isCurrent ? (
              <span className="inline-flex h-10 items-center gap-2 rounded-full border-2 border-edge bg-lemon px-4 text-sm font-bold text-night">
                <MapPin size={16} strokeWidth={2.4} /> {t('Şu an bu haftadasın')}
              </span>
            ) : (
              <Button variant="primary" onClick={() => setCurrentWeek(n)}>
                <MapPin size={16} strokeWidth={2.4} /> {t('Bu haftadayım')}
              </Button>
            )}
            <Button onClick={() => onNavigate('bulusma', n)}>
              <CalendarHeart size={16} strokeWidth={2.4} /> {t('Randevu')}
            </Button>
            <Button onClick={() => onNavigate('degerlendirme', n)}>
              <ClipboardCheck size={16} strokeWidth={2.4} /> {t('Değerlendirme')}
            </Button>
          </div>
        </div>

        <div className="relative self-start rounded-[1.4rem] border-2 border-edge bg-cream p-5 shadow-pop sm:p-6">
          <Star color={C.sun} className="animate-wobble absolute -right-4 -top-5 h-12 w-12" />
          <div className="flex items-center justify-between gap-3">
            <h4 className="font-display text-2xl">{t('Haftanın görevleri')}</h4>
            <span className="rounded-full border-2 border-edge bg-surface px-2.5 py-0.5 text-sm font-bold">
              {doneCount} / {w.tasks.length}
            </span>
          </div>
          <ProgressBar value={doneCount} max={w.tasks.length} color={c.bg} className="mt-3" label={t('Görev ilerlemesi')} />
          <p className="mt-3 text-sm text-ink-soft">{t('Hepsini yapmak zorunda değilsin; sana seslenenleri seç.')}</p>
          <ul className="mt-4 space-y-1.5">
            {w.tasks.map((task, i) => (
              <li key={task}>
                <button
                  type="button"
                  onClick={() => toggleTask(n, i)}
                  aria-pressed={!!done[i]}
                  className="group flex w-full gap-3 rounded-xl border-2 border-transparent p-2.5 text-left transition hover:border-edge hover:bg-surface"
                >
                  <span
                    className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg border-2 border-edge transition ${
                      done[i] ? 'text-night shadow-pop-sm' : 'bg-surface'
                    }`}
                    style={done[i] ? { backgroundColor: C.lime } : undefined}
                  >
                    {done[i] && <Check size={15} strokeWidth={3.5} />}
                  </span>
                  <span className={`text-[0.95rem] leading-relaxed ${done[i] ? 'text-muted line-through decoration-2' : 'text-ink'}`}>{task}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <section className="mt-12" aria-labelledby={`prompts-${n}`}>
        <div className="flex items-center gap-3">
          <Pencil className="h-14 w-14 shrink-0" />
          <div>
            <p className="-rotate-1 font-hand text-2xl font-bold leading-none text-clay">{t('Takıldığın sabahlar için')}</p>
            <h4 id={`prompts-${n}`} className="poster-shadow mt-1 font-display text-3xl" style={{ '--ps': c.bg }}>
              {t('Haftanın soruları')}
            </h4>
          </div>
        </div>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {w.prompts.map((q, i) => (
            <li key={q} className="relative overflow-hidden rounded-2xl border-2 border-edge bg-surface p-5 shadow-pop-sm">
              <span
                className="grain grid h-9 w-9 place-items-center rounded-full border-2 border-edge font-display text-lg leading-none text-night"
                style={{ backgroundColor: bright(i + n) }}
              >
                {i + 1}
              </span>
              <p className="mt-3 font-hand text-[1.65rem] font-bold leading-tight">{q}</p>
            </li>
          ))}
        </ol>
        <p className="mt-5 flex items-start gap-2 text-sm leading-relaxed text-muted">
          <PenLine size={15} className="mt-0.5 shrink-0" />
          {t('Ne yazacağını bilemediğin bir sabah bu sorulardan biriyle başla; sonra kalemin istediği yere gitmesine izin ver.')}
        </p>
      </section>
    </div>
  );
}
