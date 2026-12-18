import { useState } from 'react';
import { CalendarDays, Check, Clock, MapPin, NotebookPen, RotateCcw, Shuffle, Sparkles, Wallet } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BUDGETS, IDEAS } from '../data/ideas';
import { WEEKS } from '../data/weeks';
import { formatMedium } from '../lib/dates';
import { AutoTextarea, Button, Card, Chip, ConfirmButton, Field, PageHeader, Tile, WeekBadge, WeekSwitcher, inputClass } from './ui';
import { Burst, Sparkle, Star, Ticket } from './Deco';
import { bright, C } from '../lib/palette';
import { t } from '../i18n';

// Kayıtta Türkçe anahtar saklanır (dil değişince seçim kaybolmasın), ekranda t() ile gösterilir
const MOODS = ['Huzurlu', 'Neşeli', 'Meraklı', 'İlham dolu', 'Çocuksu', 'Tuhaf', 'Dirençli', 'Yorgun'];

function pickIdea(filter, exclude) {
  const pool = IDEAS.filter((i) => filter === 'hepsi' || i.budget === filter);
  const choices = pool.length > 1 ? pool.filter((i) => i.title !== exclude) : pool;
  return choices[Math.floor(Math.random() * choices.length)];
}

function Inspiration({ onPick }) {
  const [filter, setFilter] = useState('hepsi');
  const [idea, setIdea] = useState(null);

  return (
    <Tile color={C.grape} fg={C.cream} className="overflow-hidden p-5 sm:p-6">
      <Burst color={C.sun} points={12} className="animate-spin-slow pointer-events-none absolute -right-8 -top-8 h-32 w-32" />
      <Star color={C.pink} className="animate-wobble pointer-events-none absolute right-20 top-4 h-9 w-9" />
      <div className="relative">
        <p className="-rotate-2 font-hand text-3xl font-bold leading-none" style={{ color: C.sun }}>{t('Kararsız mısın?')}</p>
        <h2 className="mt-1 font-display text-4xl">{t('Fikir havuzu')}</h2>
        <p className="mt-1 max-w-[16rem] text-sm font-medium opacity-85">{t('{n} randevu fikri arasından rastgele bir öneri al.', { n: IDEAS.length })}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          <Chip active={filter === 'hepsi'} onClick={() => setFilter('hepsi')}>{t('Hepsi')}</Chip>
          {Object.entries(BUDGETS).map(([id, label]) => (
            <Chip key={id} active={filter === id} onClick={() => setFilter(id)}>
              {label}
            </Chip>
          ))}
        </div>

        <Button variant="sun" size="lg" className="mt-5 w-full" onClick={() => setIdea((cur) => pickIdea(filter, cur?.title))}>
          {idea ? <Shuffle size={18} /> : <Sparkles size={18} />} {idea ? t('Başka bir fikir') : t('İlham Ver')}
        </Button>

        {idea && (
          <div key={idea.title} className="animate-rise mt-5 rounded-2xl border-2 border-edge bg-surface p-5 text-ink shadow-pop-sm">
            <p className="font-display text-2xl leading-tight">{idea.title}</p>
            <p className="mt-2 leading-relaxed text-ink-soft">{idea.desc}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full border-2 border-edge bg-lemon px-2.5 py-0.5 font-bold text-night">
                <Wallet size={12} /> {BUDGETS[idea.budget]}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border-2 border-edge bg-sky px-2.5 py-0.5 font-bold text-night">
                <Clock size={12} /> {idea.time}
              </span>
            </div>
            <Button variant="sage" size="sm" className="mt-4" onClick={() => onPick(idea)}>
              <Check size={15} /> {t('Bu fikri seç')}
            </Button>
          </div>
        )}
      </div>
    </Tile>
  );
}

export default function ArtistDate({ week, onWeekChange }) {
  const { data, updateArtistDate, clearArtistDate } = useApp();
  const ad = data.artistDates[week] || {};
  const w = WEEKS[week - 1];
  const set = (patch) => updateArtistDate(week, patch);

  const pick = (idea) => {
    set({
      title: idea.title,
      notes: ad.notes?.trim() ? ad.notes : idea.desc,
      budget: ad.budget?.trim() ? ad.budget : BUDGETS[idea.budget],
    });
  };

  const history = WEEKS.filter((x) => data.artistDates[x.n]?.title?.trim());

  return (
    <div>
      <PageHeader
        eyebrow={t('Haftada bir, yalnızca sen')}
        title={t('İlham Randevusu')}
        description={t('Kendinle baş başa, bir-iki saatlik meraklı bir keşif. Kimseyi davet etme; bu randevu yalnızca sana ait.')}
        art={<Ticket className="h-full w-full" />}
        accent={C.sun}
      >
        <WeekSwitcher week={week} onChange={onWeekChange} currentWeek={data.settings.currentWeek} />
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card className="p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink-soft">
                  {t('{n}. Hafta', { n: week })} · {w.theme}
                </p>
                <h2 className="poster-shadow mt-1 font-display text-4xl" style={{ '--ps': C.sun }}>{t('Randevu planı')}</h2>
              </div>
              <div className="flex gap-2">
                <Chip active={!ad.done} color={C.sun} onClick={() => set({ done: false })}>
                  <CalendarDays size={14} /> {t('Planlandı')}
                </Chip>
                <Chip active={!!ad.done} color={C.lime} onClick={() => set({ done: true })}>
                  <Check size={14} /> {t('Gerçekleşti')}
                </Chip>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Field label={t('Etkinlik')} icon={Sparkles} className="sm:col-span-2">
                <input
                  className={`${inputClass} text-lg font-bold`}
                  value={ad.title || ''}
                  onChange={(e) => set({ title: e.target.value })}
                  placeholder={t("ör. Kadıköy'de sahaf turu")}
                />
              </Field>
              <Field label={t('Tarih')} icon={CalendarDays}>
                <input type="date" className={inputClass} value={ad.date || ''} onChange={(e) => set({ date: e.target.value })} />
              </Field>
              <Field label={t('Mekân')} icon={MapPin}>
                <input className={inputClass} value={ad.place || ''} onChange={(e) => set({ place: e.target.value })} placeholder={t('Nereye gideceksin?')} />
              </Field>
              <Field label={t('Bütçe')} icon={Wallet} className="sm:col-span-2">
                <input className={inputClass} value={ad.budget || ''} onChange={(e) => set({ budget: e.target.value })} placeholder={t('ör. 150 TL ya da ücretsiz')} />
              </Field>
              <Field label={t('Notlar ve hazırlık')} icon={NotebookPen} className="sm:col-span-2">
                <AutoTextarea
                  className={inputClass}
                  value={ad.notes || ''}
                  onChange={(v) => set({ notes: v })}
                  placeholder={t('Yanına ne alacaksın? Telefonu sessize almak gibi küçük niyetler…')}
                />
              </Field>
            </div>
          </Card>

          <Card className="relative p-5 sm:p-7">
            <Sparkle color={C.pink} className="absolute -right-4 -top-5 h-12 w-12" />
            <p className="-rotate-2 font-hand text-2xl font-bold text-clay">{t('Randevudan sonra')}</p>
            <h2 className="poster-shadow font-display text-4xl" style={{ '--ps': C.pink }}>{t('Nasıl hissettirdi?')}</h2>
            {!ad.done && <p className="mt-1 text-sm text-muted">{t('Randevuna çıktıktan sonra burayı doldurabilirsin.')}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              {MOODS.map((m, i) => (
                <Chip key={m} color={bright(i)} active={ad.mood === m} onClick={() => set({ mood: ad.mood === m ? '' : m })}>
                  {t(m)}
                </Chip>
              ))}
            </div>
            <AutoTextarea
              className={`${inputClass} mt-4 font-serif text-[1.05rem] leading-relaxed`}
              minRows={5}
              value={ad.reflection || ''}
              onChange={(v) => set({ reflection: v })}
              placeholder={t('Neler gördün, neler duydun? İçindeki sanatçı ne istedi? Seni şaşırtan bir şey oldu mu?')}
            />
            {(ad.title || ad.reflection) && (
              <div className="mt-4 flex justify-end">
                <ConfirmButton variant="ghost" size="sm" onConfirm={() => clearArtistDate(week)} confirmLabel={t('Bu haftanın kartı silinsin mi?')}>
                  <RotateCcw size={14} /> {t('Kartı temizle')}
                </ConfirmButton>
              </div>
            )}
          </Card>
        </div>

        <aside className="space-y-6">
          <Inspiration onPick={pick} />

          <Card className="p-5 sm:p-6">
            <h2 className="font-display text-2xl">{t('Randevu geçmişi')}</h2>
            {history.length === 0 ? (
              <p className="mt-2 text-sm text-muted">{t('Planladığın randevular burada birikecek.')}</p>
            ) : (
              <ul className="mt-3 space-y-1">
                {history.map((x) => {
                  const h = data.artistDates[x.n];
                  return (
                    <li key={x.n}>
                      <button
                        onClick={() => onWeekChange(x.n)}
                        className={`flex w-full items-start gap-3 rounded-xl border-2 p-2.5 text-left transition hover:border-edge ${x.n === week ? 'border-edge bg-cream' : 'border-transparent'}`}
                      >
                        <WeekBadge n={x.n} size="sm" />
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-bold">{h.title}</span>
                          <span className="block text-xs text-muted">
                            {h.done ? t('Gerçekleşti') : t('Planlandı')}
                            {h.date ? ` · ${formatMedium(h.date)}` : ''}
                            {h.mood ? ` · ${t(h.mood)}` : ''}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </aside>
      </div>
    </div>
  );
}
