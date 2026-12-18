import { useRef, useState } from 'react';
import { CalendarHeart, Check, CircleDashed, Flame, PenLine, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WEEKS } from '../data/weeks';
import { formatLong, greeting, todayKey } from '../lib/dates';
import { artistDateStatus, totalStats, weekDayColors, weekStats } from '../lib/stats';
import { DAILY_GOAL, formatNumber, wordCount } from '../lib/text';
import { Button, Card, DayDots, Label, ProgressBar, Tile, inputClass } from './ui';
import { Burst, Clip, Confetti, Pencil, Sparkle, Squiggle, Star, SunFace, WeekMotif } from './Deco';
import { C, weekColor } from '../lib/palette';
import WeekDetail from './WeekDetail';
import JourneyPoster from './JourneyPoster';
import { PrivacyCard, RememberList, ToolList } from './Guide';
import { GUIDE } from '../data/guide';
import { t } from '../i18n';

const AD_LABEL = {
  done: () => t('Gerçekleşti'),
  planned: () => t('Planlandı'),
  none: () => t('Henüz planlanmadı'),
};

function StatCard({ label, color, fg, children, footer, deco }) {
  return (
    <Tile color={color} fg={fg} className="flex flex-col overflow-hidden p-5">
      {deco && <div className="pointer-events-none absolute -right-3 -top-3 h-16 w-16 opacity-90">{deco}</div>}
      <Label className="relative pr-10 opacity-80">{label}</Label>
      <div className="relative mt-3 flex-1">{children}</div>
      {footer && <div className="relative mt-4 text-sm font-medium opacity-85">{footer}</div>}
    </Tile>
  );
}

export default function Dashboard({ onNavigate }) {
  const { data, setCurrentWeek } = useApp();
  const current = data.settings.currentWeek;
  const [selected, setSelected] = useState(current);
  const detailRef = useRef(null);

  const week = WEEKS[current - 1];
  const wc = weekColor(current);
  const stats = weekStats(data, current);
  const totals = totalStats(data);
  const todayWords = wordCount(data.pages[todayKey()]?.text);
  const ad = data.artistDates[current];
  const pct = Math.round((totals.completedWeeks / 12) * 100);

  const selectWeek = (n) => {
    setSelected(n);
    requestAnimationFrame(() => {
      const el = detailRef.current;
      if (el && el.getBoundingClientRect().top > window.innerHeight * 0.7) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const changeCurrent = (n) => {
    setCurrentWeek(n);
    setSelected(n);
  };

  return (
    <div className="space-y-7 sm:space-y-10">
      {/* Karşılama posteri: aktif haftanın renginde */}
      <Tile color={wc.bg} fg={wc.fg} className="animate-rise overflow-hidden p-6 shadow-pop-lg sm:p-10">
        <Confetti className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[42%] opacity-80 md:block" colors={[wc.accent, C.cream, C.pink, C.lemon]} />
        <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto]">
          <div className="min-w-0">
            <Label className="opacity-85">{t('Sanatçı Defteri · 12 haftalık yolculuk')}</Label>
            <p className="mt-4 -rotate-2 font-hand text-3xl font-bold leading-none sm:text-4xl" style={{ color: wc.accent }}>
              {greeting()},
            </p>
            <p className="mt-1 text-sm font-semibold capitalize opacity-80">{formatLong(todayKey())}</p>
            <h1 className="mt-5 font-display leading-[0.95]">
              <span className="block text-2xl opacity-90 sm:text-3xl">{t('{n}. Hafta', { n: current })}</span>
              <span className="poster-shadow block text-6xl uppercase sm:text-8xl" style={{ '--ps': wc.fg === C.night ? wc.accent : C.night }}>
                {week.theme}
              </span>
            </h1>
            <p className="mt-3 text-lg font-bold">{week.title}</p>
            <p className="mt-3 max-w-2xl leading-relaxed opacity-90">{week.summary}</p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                onClick={() => onNavigate('sayfalar')}
                className="pop inline-flex h-12 items-center gap-2 rounded-full border-2 border-edge px-6 font-bold text-night"
                style={{ backgroundColor: wc.accent }}
              >
                <PenLine size={18} strokeWidth={2.4} />
                {todayWords > 0 ? t('Bugünün yazısına devam et') : t('Bugünün Sabah Yazısını yaz')}
              </button>
              <Button size="lg" variant="secondary" className="pop-sm" onClick={() => onNavigate('bulusma', current)}>
                <CalendarHeart size={18} strokeWidth={2.4} /> {t('Randevunu planla')}
              </Button>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3 border-t-2 border-dashed pt-5" style={{ borderColor: `color-mix(in oklab, ${wc.fg} 40%, transparent)` }}>
              <label htmlFor="current-week" className="text-sm font-bold">
                {t('Hangi haftadasın?')}
              </label>
              <select
                id="current-week"
                value={current}
                onChange={(e) => changeCurrent(Number(e.target.value))}
                className={`${inputClass.replace('w-full ', '')} w-auto py-2 pr-9 font-semibold`}
              >
                {WEEKS.map((w) => (
                  <option key={w.n} value={w.n}>
                    {t('{n}. Hafta', { n: w.n })} — {w.theme}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="relative mx-auto hidden h-64 w-64 md:block lg:h-72 lg:w-72" aria-hidden>
            <SunFace className="animate-spin-slow absolute inset-0 h-full w-full" face={C.pink} rays={wc.accent} />
            <Star color={C.lemon} className="animate-wobble absolute -left-6 top-2 h-16 w-16" />
            <Sparkle color={C.cream} className="absolute -right-2 bottom-6 h-12 w-12" />
            <Squiggle color={C.sky} className="absolute -bottom-4 left-2 h-8 w-28" />
            <Clip color={C.lime} className="absolute -right-4 top-0 h-20 w-8 rotate-12" />
          </div>
        </div>
      </Tile>

      {/* Özet kartları */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label={t('Genel ilerleme')}
          color={C.cobalt}
          fg={C.cream}
          footer={t('Tamamlanan: %{pct} · Şu an {n}. haftadasın', { pct, n: current })}
          deco={<Sparkle color={C.sun} />}
        >
          <p className="font-display text-5xl leading-none">
            {totals.completedWeeks}
            <span className="text-xl opacity-80"> {t('/ 12 hafta')}</span>
          </p>
          <ProgressBar value={totals.completedWeeks} max={12} color={C.sun} className="mt-4" label={t('Genel ilerleme')} />
        </StatCard>

        <StatCard
          label={t('Bu hafta · Sabah Yazısı')}
          color={C.pink}
          fg={C.night}
          footer={todayWords > 0 ? t('Bugün {words} / {goal} kelime', { words: formatNumber(todayWords), goal: DAILY_GOAL }) : t('Bugün henüz yazılmadı')}
          deco={<Star color={C.lemon} />}
        >
          <p className="font-display text-5xl leading-none">
            {stats.pageDays}
            <span className="text-xl opacity-75"> {t('/ 7 gün')}</span>
          </p>
          <div className="mt-4">
            <DayDots count={Math.min(7, stats.pageDays)} color={C.lemon} empty={C.bubble} colors={weekDayColors(data.pages, current).slice(0, 7)} />
          </div>
        </StatCard>

        <StatCard
          label={t('Bu hafta · İlham Randevusu')}
          color={C.sun}
          fg={C.night}
          deco={<Burst color={C.tangerine} points={10} />}
          footer={
            <button onClick={() => onNavigate('bulusma', current)} className="font-bold underline decoration-2 underline-offset-4 hover:no-underline">
              {stats.artistDate === 'none' ? t('Şimdi planla →') : t('Ayrıntıları aç →')}
            </button>
          }
        >
          <div className="flex items-center gap-2">
            {stats.artistDate === 'done' ? (
              <Check size={26} strokeWidth={3} />
            ) : stats.artistDate === 'planned' ? (
              <CalendarHeart size={26} strokeWidth={2.4} />
            ) : (
              <CircleDashed size={26} strokeWidth={2.4} className="opacity-70" />
            )}
            <p className="font-display text-2xl leading-tight">{AD_LABEL[stats.artistDate]()}</p>
          </div>
          {ad?.title && <p className="mt-2 line-clamp-2 text-sm font-medium">{ad.title}</p>}
        </StatCard>

        <StatCard
          label={t('Alışkanlık serisi')}
          color={C.forest}
          fg={C.cream}
          footer={t('{days} gün · {words} kelime toplam', { days: formatNumber(totals.days), words: formatNumber(totals.words), n: totals.days })}
          deco={<Sparkle color={C.lime} />}
        >
          <div className="flex items-center gap-2">
            <Flame size={30} strokeWidth={2.4} style={{ color: totals.streak > 0 ? C.sun : undefined }} className={totals.streak > 0 ? '' : 'opacity-60'} />
            <p className="font-display text-5xl leading-none">
              {totals.streak}
              <span className="text-xl opacity-80"> {t('gün üst üste', { n: totals.streak })}</span>
            </p>
          </div>
          <p className="mt-3 text-sm font-medium">{t('{n} İlham Randevusu gerçekleşti', { n: totals.artistDates })}</p>
        </StatCard>
      </div>

      {/* Yolculuk haritası: haftalar bir poster duvarı gibi */}
      <Card className="p-5 sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="-rotate-2 font-hand text-2xl font-bold text-clay">{t('12 haftalık harita')}</p>
            <h2 className="poster-shadow font-display text-4xl" style={{ '--ps': C.sun }}>
              {t('Yolculuğun')}
            </h2>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold text-ink-soft">
            <span className="flex items-center gap-1.5">
              <span className="grid h-5 w-5 place-items-center rounded-full border-2 border-edge bg-surface text-ink"><Check size={11} strokeWidth={4} /></span> {t('Tamamlandı')}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="rounded-full border-2 border-edge bg-lemon px-1.5 text-[10px] font-extrabold text-night">{t('ŞU AN')}</span> {t('Aktif hafta')}
            </span>
            <span className="flex items-center gap-1.5">{t('Bir haftaya tıkla, ayrıntısı açılsın')}</span>
          </div>
        </div>

        <ol className="mt-7 grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {WEEKS.map((w) => {
            const s = weekStats(data, w.n);
            const c = weekColor(w.n);
            const isCurrent = w.n === current;
            const isSel = w.n === selected;
            return (
              <li key={w.n}>
                <button
                  onClick={() => selectWeek(w.n)}
                  aria-pressed={isSel}
                  className={`grain spray group relative flex h-full min-h-36 w-full flex-col overflow-hidden rounded-2xl border-2 border-edge p-3.5 text-left transition duration-200 sm:min-h-40 sm:p-4 ${
                    isSel ? '-translate-x-0.5 -translate-y-1 shadow-pop-lg' : 'shadow-pop-sm hover:-translate-y-0.5 hover:shadow-pop'
                  }`}
                  style={{ backgroundColor: c.bg, color: c.fg }}
                >
                  <WeekMotif n={w.n} color={c.accent} className="pointer-events-none absolute -bottom-2 -right-2 h-14 w-14 opacity-90 transition-transform duration-500 group-hover:rotate-12" />
                  <div className="relative flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] opacity-85">{t('Hafta {nn}', { nn: String(w.n).padStart(2, '0') })}</span>
                    {s.checkinDone ? (
                      <span className="grid h-7 w-7 place-items-center rounded-full border-2 border-edge bg-surface text-ink">
                        <Check size={15} strokeWidth={3.5} />
                      </span>
                    ) : isCurrent ? (
                      <span className="rotate-6 rounded-full border-2 border-edge bg-lemon px-2 py-0.5 text-[10px] font-extrabold text-night">{t('ŞU AN')}</span>
                    ) : null}
                  </div>
                  <span className="relative mt-2 font-display text-2xl uppercase leading-none sm:text-[1.7rem]">{w.theme}</span>
                  <span className="relative mt-auto flex items-center gap-2 pt-4">
                    <DayDots count={Math.min(7, s.pageDays)} size="sm" color={c.accent} empty="transparent" colors={weekDayColors(data.pages, w.n).slice(0, 7)} />
                    {artistDateStatus(data.artistDates[w.n]) === 'done' && <Sparkles size={14} aria-label={t('Randevu gerçekleşti')} />}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div ref={detailRef} className="mt-9 scroll-mt-24 border-t-2 border-dashed border-edge/30 pt-8 dark:border-ink/20">
          <WeekDetail n={selected} onNavigate={onNavigate} />
        </div>
      </Card>

      {/* Kişisel renklerden ve yazılardan doğan yolculuk resmi */}
      <JourneyPoster />

      {/* Defterin araçları ve ilkeleri */}
      <Card className="relative overflow-hidden p-5 sm:p-8">
        <div className="flex items-center gap-4">
          <Pencil className="h-16 w-16 shrink-0 sm:h-20 sm:w-20" />
          <div>
            <p className="-rotate-2 font-hand text-2xl font-bold leading-none text-clay">{t('Başlamadan önce')}</p>
            <h2 className="poster-shadow mt-1 font-display text-4xl" style={{ '--ps': C.sky }}>
              {GUIDE.title}
            </h2>
          </div>
        </div>
        <p className="mt-4 max-w-3xl leading-relaxed text-ink-soft">{GUIDE.summary}</p>
        <div className="mt-6">
          <ToolList tools={GUIDE.tools} />
        </div>
        <Tile color={C.lemon} fg={C.night} className="mt-6 p-5 shadow-pop-sm">
          <RememberList items={GUIDE.remember} onColor />
        </Tile>
      </Card>

      {/* Verilerin nerede durduğu */}
      <PrivacyCard />
    </div>
  );
}
