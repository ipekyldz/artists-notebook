import { useMemo, useState } from 'react';
import { ArrowDown, ArrowRight, Plus, Trash2, Wand2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WEEKS } from '../data/weeks';
import { formatMedium } from '../lib/dates';
import { C, weekColor } from '../lib/palette';
import { Button, Card, ConfirmButton, Tile, inputClass } from './ui';
import { Sparkle, Star } from './Deco';
import { t } from '../i18n';

function Step({ n, color, title, hint, children }) {
  return (
    <div className="flex gap-3.5">
      <span
        className="grain mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-edge font-display text-lg leading-none text-night"
        style={{ backgroundColor: color }}
      >
        {n}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-display text-lg leading-tight">{title}</p>
        {hint && <p className="mt-0.5 text-sm text-muted">{hint}</p>}
        <div className="mt-2.5">{children}</div>
      </div>
    </div>
  );
}

/** Olumlama defteri: olumlama, içinden yükselen itiraz ve itirazdan doğan yeni olumlama. */
export default function Affirmations() {
  const { data, addAffirmation, deleteAffirmation } = useApp();
  const week = WEEKS[data.settings.currentWeek - 1];
  const [affirmation, setAffirmation] = useState('');
  const [blurt, setBlurt] = useState('');
  const [answer, setAnswer] = useState('');
  const [saved, setSaved] = useState(false);

  const entries = data.affirmations;
  const blurtCount = entries.filter((e) => e.blurt).length;
  const grouped = useMemo(() => {
    const out = [];
    for (const e of entries) {
      const last = out[out.length - 1];
      if (last && last.date === e.date) last.items.push(e);
      else out.push({ date: e.date, items: [e] });
    }
    return out;
  }, [entries]);

  const save = () => {
    if (!affirmation.trim()) return;
    addAffirmation({ affirmation, blurt, answer });
    // Aynı olumlamaya yeni bir itiraz eklemek kolay olsun diye olumlama alanı kalır
    setBlurt('');
    setAnswer('');
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_19rem]">
      <div className="min-w-0 space-y-6">
        <Card className="relative p-5 sm:p-7">
          <Star color={C.pink} className="animate-wobble absolute -right-4 -top-5 h-12 w-12" />
          <p className="-rotate-1 font-hand text-2xl font-bold text-clay">{t('Yaz, dinle, çevir')}</p>
          <h2 className="poster-shadow font-display text-4xl" style={{ '--ps': C.pink }}>
            {t('Olumlama defteri')}
          </h2>

          <div className="mt-6 space-y-6">
            <Step n={1} color={C.sun} title={t('Olumlamanı yaz')} hint={t('Kendinle ilgili olumlu bir cümle. Adını da katabilirsin.')}>
              <input
                className={`${inputClass} text-lg font-bold`}
                value={affirmation}
                onChange={(e) => setAffirmation(e.target.value)}
                placeholder={t('ör. Ben yaratıcı bir insanım.')}
                aria-label={t('Olumlama')}
              />
              {!affirmation.trim() && (
                <button
                  type="button"
                  onClick={() => setAffirmation(week.affirmation)}
                  className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-clay hover:underline"
                >
                  <Wand2 size={14} /> {t('Haftanın olumlamasıyla başla')}
                </button>
              )}
            </Step>

            <Step
              n={2}
              color={C.pink}
              title={t('İçinden fırlayan itirazı yakala')}
              hint={t('Olumlamayı yazarken aklından geçen ilk karşı cümle; içindeki eleştirmenin sesi.')}
            >
              <input
                className={`${inputClass} font-hand text-2xl font-bold`}
                value={blurt}
                onChange={(e) => setBlurt(e.target.value)}
                placeholder={t('ör. Yok canım, ben kim, sanat kim…')}
                aria-label={t('İç itiraz')}
              />
            </Step>

            <Step n={3} color={C.lime} title={t('Onu yeni bir olumlamaya çevir')} hint={t('İtirazın tam tersini, olumlu ve şimdiki zamanda yaz.')}>
              <input
                className={`${inputClass} text-lg font-bold`}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && save()}
                placeholder={t('ör. Yaratmak benim de hakkım.')}
                aria-label={t('Yeni olumlama')}
              />
            </Step>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button variant="primary" size="lg" onClick={save} disabled={!affirmation.trim()}>
              <Plus size={18} strokeWidth={2.6} /> {t('Deftere ekle')}
            </Button>
            {saved && (
              <span className="animate-fade font-hand text-2xl font-bold text-clay" role="status">
                {t('Eklendi! Bir itiraz daha var mı?')}
              </span>
            )}
          </div>
        </Card>

        {grouped.length === 0 ? (
          <Card className="p-10 text-center">
            <p className="font-hand text-4xl font-bold text-clay">{t('Defterin henüz boş')}</p>
            <p className="mt-2 text-muted">{t('İlk olumlamanı yazdığında burada birikecek.')}</p>
          </Card>
        ) : (
          <div className="space-y-6">
            {grouped.map((g) => (
              <section key={g.date}>
                <h3 className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink-soft">{formatMedium(g.date)}</h3>
                <ul className="grid gap-3">
                  {g.items.map((e) => {
                    const wc = weekColor(e.week);
                    return (
                      <li key={e.id}>
                        <Card className="group relative p-4 sm:p-5">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <span
                                className="inline-block rounded-full border-2 border-edge px-2 py-px text-[11px] font-bold"
                                style={{ backgroundColor: wc.bg, color: wc.fg }}
                              >
                                {t('{n}. hafta', { n: e.week })}
                              </span>
                              <p className="mt-2 font-display text-xl leading-snug">{e.affirmation}</p>
                              {e.blurt && (
                                <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                                  <p className="font-hand text-2xl font-bold leading-tight text-ink-soft line-through decoration-red decoration-[3px]">
                                    {e.blurt}
                                  </p>
                                  {e.answer && (
                                    <>
                                      <ArrowRight size={20} strokeWidth={2.6} className="hidden shrink-0 text-clay sm:block" />
                                      <ArrowDown size={18} strokeWidth={2.6} className="shrink-0 text-clay sm:hidden" />
                                      <p className="rounded-xl border-2 border-edge bg-lime px-3 py-1 font-bold text-night">{e.answer}</p>
                                    </>
                                  )}
                                </div>
                              )}
                              {!e.blurt && e.answer && <p className="mt-2 font-bold text-ink-soft">{e.answer}</p>}
                            </div>
                            <ConfirmButton variant="ghost" size="sm" onConfirm={() => deleteAffirmation(e.id)} confirmLabel={t('Sil?')} aria-label={t('Sil')} title={t('Sil')}>
                              <Trash2 size={15} />
                            </ConfirmButton>
                          </div>
                        </Card>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>

      <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
        <Tile color={C.pink} fg={C.night} className="p-5">
          <Sparkle color={C.lemon} className="absolute -right-3 -top-4 h-11 w-11" />
          <p className="relative text-[11px] font-extrabold uppercase tracking-[0.14em] opacity-80">{t('Nasıl çalışır?')}</p>
          <p className="relative mt-2 font-display text-xl leading-snug">{t('İtirazın, üzerinde çalışacağın malzemedir.')}</p>
          <p className="relative mt-3 text-sm font-medium leading-relaxed">
            {t(
              'Olumlamanı yaz ve içinden yükselen ilk karşı cümleyi saklamadan not et. O cümle çoğu zaman bir yerden öğrendiğin bir inançtır. Sonra ona nazikçe yanıt veren yeni bir olumlama yaz.',
            )}
          </p>
        </Tile>

        <Tile color={C.sky} fg={C.night} className="p-5 shadow-pop-sm">
          <div className="relative grid grid-cols-2 gap-3 text-center">
            <div>
              <p className="font-display text-4xl leading-none">{entries.length}</p>
              <p className="mt-1 text-xs font-bold">{t('olumlama', { n: entries.length })}</p>
            </div>
            <div>
              <p className="font-display text-4xl leading-none">{blurtCount}</p>
              <p className="mt-1 text-xs font-bold">{t('yakalanan itiraz', { n: blurtCount })}</p>
            </div>
          </div>
        </Tile>

        <p className="px-1 text-sm leading-relaxed text-ink-soft">
          {t('Yazdığın olumlamalar, Yaz sekmesindeki hatırlatma kartında da karşına çıkar.')}
        </p>
      </aside>
    </div>
  );
}
