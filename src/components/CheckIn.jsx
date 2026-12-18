import { ArrowRight, Check, RotateCcw, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WEEKS } from '../data/weeks';
import { formatMedium } from '../lib/dates';
import { pagesForWeek, weekDayColors, weekPersonalColor } from '../lib/stats';
import { AutoTextarea, Button, Card, Chip, ColorPicker, DayDots, PageHeader, Tile, WeekSwitcher, inputClass } from './ui';
import { Flower, Sparkle, Star } from './Deco';
import { bright, C, inkOn, weekColor } from '../lib/palette';

function Question({ n, title, hint, children }) {
  return (
    <Card className="p-5 sm:p-7">
      <div className="flex gap-4">
        <span
          className="grain grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-edge font-display text-2xl leading-none text-night shadow-pop-sm"
          style={{ backgroundColor: bright(n - 1) }}
        >
          {n}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-xl leading-tight sm:text-2xl">{title}</h3>
          {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
          <div className="mt-4">{children}</div>
        </div>
      </div>
    </Card>
  );
}

/** Haftanın kişisel rengi: günlerden çıkan ya da elle seçilen. Yolculuk resminin zemininde kullanılır. */
function WeekColorCard({ week, color, onChange }) {
  const { data } = useApp();
  const days = weekDayColors(data.pages, week);
  const { color: personal, chosen, auto } = weekPersonalColor(data, week);

  return (
    <Card className="relative overflow-hidden p-5 sm:p-7">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="-rotate-1 font-hand text-2xl font-bold text-clay">Resmin için</p>
          <h3 className="font-display text-2xl leading-tight">Bu haftanın rengi</h3>
          <p className="mt-1 max-w-md text-sm text-ink-soft">
            {auto ? (
              <>
                Günlerinden en çok <span className="font-bold">{auto.name}</span> çıktı.{' '}
              </>
            ) : (
              'Bu haftanın günlerine henüz renk seçilmedi. '
            )}
            {chosen ? 'Şu an kendi seçtiğin renk kullanılıyor.' : 'İstersen haftayı başka bir renkle özetle.'}
          </p>
          {days.length > 0 && (
            <div className="mt-3 flex items-center gap-2 text-xs font-bold text-ink-soft">
              Günlerin <DayDots count={0} colors={days.slice(0, 7)} />
            </div>
          )}
        </div>
        <div
          className={`grain grid h-24 w-24 shrink-0 rotate-3 place-items-center rounded-[1.4rem] border-2 border-edge p-2 text-center shadow-pop ${personal ? '' : 'bg-cream'}`}
          style={personal ? { backgroundColor: personal.hex, color: inkOn(personal.hex) } : undefined}
        >
          <span className="font-hand text-2xl font-bold leading-none">{personal ? personal.name : '?'}</span>
        </div>
      </div>
      <div className="mt-5">
        <ColorPicker value={color} onChange={onChange} label="Haftanın rengi" size="sm" />
      </div>
      {chosen && auto && chosen.id !== auto.id && (
        <button onClick={() => onChange(null)} className="mt-1 text-sm font-bold text-clay hover:underline">
          Günlerden çıkan renge dön ({auto.name})
        </button>
      )}
    </Card>
  );
}

export default function CheckIn({ week, onWeekChange }) {
  const { data, updateCheckin, setCurrentWeek } = useApp();
  const ci = data.checkins[week] || {};
  const w = WEEKS[week - 1];
  const set = (patch) => updateCheckin(week, patch);

  const recordedDays = Math.min(7, pagesForWeek(data.pages, week).length);
  const ad = data.artistDates[week];
  const suggestedAD = ad?.done ? 'evet' : null;
  const completed = !!ci.completedAt;
  const isCurrent = data.settings.currentWeek === week;

  const complete = () => {
    set({
      completedAt: new Date().toISOString(),
      daysWritten: ci.daysWritten ?? recordedDays,
    });
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  };

  const goNext = () => {
    const next = Math.min(12, week + 1);
    setCurrentWeek(next);
    onWeekChange(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div>
      <PageHeader
        eyebrow="Haftanın sonunda"
        title="Haftalık Değerlendirme"
        description="Birkaç dakikanı ayır ve haftana nazikçe bak. Bu bir sınav değil; yolculuğun nereye aktığını görmenin bir yolu."
        art={<Flower className="h-full w-full" />}
        accent={C.lime}
      >
        <WeekSwitcher week={week} onChange={onWeekChange} currentWeek={data.settings.currentWeek} />
      </PageHeader>

      <div className="mb-6 flex flex-wrap items-center gap-2" aria-label="Haftaların değerlendirme durumu">
        {WEEKS.map((x) => {
          const d = !!data.checkins[x.n]?.completedAt;
          const c = weekColor(x.n);
          return (
            <button
              key={x.n}
              onClick={() => onWeekChange(x.n)}
              title={`${x.n}. Hafta · ${x.theme}${d ? ' · tamamlandı' : ''}`}
              aria-current={x.n === week ? 'true' : undefined}
              className={`grid h-10 w-10 place-items-center rounded-full border-2 border-edge font-display text-base transition ${
                x.n === week ? '-translate-y-1 shadow-pop' : 'opacity-75 hover:-translate-y-0.5 hover:opacity-100'
              }`}
              style={{ backgroundColor: c.bg, color: c.fg }}
            >
              {d ? <Check size={17} strokeWidth={3.5} /> : x.n}
            </button>
          );
        })}
      </div>

      <div className="mx-auto max-w-3xl space-y-4">
        <Tile color={weekColor(week).bg} fg={weekColor(week).fg} className="overflow-hidden px-5 py-5 sm:px-7">
          <Star color={weekColor(week).accent} className="animate-wobble absolute -right-2 -top-3 h-14 w-14" />
          <p className="relative text-[11px] font-extrabold uppercase tracking-[0.14em] opacity-85">{week}. Hafta · {w.theme}</p>
          <p className="relative font-display text-3xl leading-tight">{w.title}</p>
          <p className="relative mt-4 text-[11px] font-extrabold uppercase tracking-[0.14em] opacity-85">Bu hafta akılda tut</p>
          <div className="relative mt-2 flex flex-wrap gap-1.5">
            {w.notes.map((note) => (
              <span key={note} className="rounded-full border-2 border-edge bg-surface px-2.5 py-0.5 text-xs font-bold text-ink">
                {note}
              </span>
            ))}
          </div>
        </Tile>

        <WeekColorCard week={week} color={ci.color || null} onChange={(c) => set({ color: c })} />

        <Question n={1} title="Bu hafta kaç gün Sabah Yazısı yazdın?" hint={`Kayıtlarına göre bu haftaya ait ${recordedDays} gün var.`}>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 8 }, (_, i) => (
              <Chip key={i} active={ci.daysWritten === i} onClick={() => set({ daysWritten: i })} className="min-w-11 justify-center">
                {i}
              </Chip>
            ))}
          </div>
          {ci.daysWritten !== recordedDays && (
            <button onClick={() => set({ daysWritten: recordedDays })} className="mt-3 text-sm font-medium text-clay hover:underline">
              Kayıtlardaki sayıyı kullan ({recordedDays})
            </button>
          )}
        </Question>

        <Question
          n={2}
          title="İlham Randevuna çıktın mı?"
          hint={ad?.title ? `Planın: ${ad.title}${ad.done ? ' (gerçekleşti olarak işaretli)' : ''}` : 'Bu hafta için planlanmış bir randevu yok.'}
        >
          <div className="flex flex-wrap gap-2">
            {[
              ['evet', 'Evet'],
              ['kismen', 'Kısmen'],
              ['hayir', 'Hayır'],
            ].map(([id, label]) => (
              <Chip key={id} active={ci.artistDate === id} onClick={() => set({ artistDate: id })}>
                {label}
              </Chip>
            ))}
          </div>
          {suggestedAD && !ci.artistDate && (
            <button onClick={() => set({ artistDate: 'evet' })} className="mt-3 text-sm font-medium text-clay hover:underline">
              Planlayıcıya göre "Evet" seç
            </button>
          )}
        </Question>

        <Question n={3} title="Bu hafta seni gülümseten beklenmedik bir an oldu mu?" hint="Yolda gördüğün bir şey, birinin bir sözü, küçük bir rastlantı…">
          <div className="flex flex-wrap gap-2">
            <Chip active={ci.synchronicity === 'evet'} color={C.lime} onClick={() => set({ synchronicity: 'evet' })}>
              <Sparkles size={14} /> Evet
            </Chip>
            <Chip active={ci.synchronicity === 'hayir'} onClick={() => set({ synchronicity: 'hayir' })}>
              Hayır
            </Chip>
          </div>
          <AutoTextarea
            className={`${inputClass} mt-4 font-serif leading-relaxed`}
            value={ci.synchronicityNote || ''}
            onChange={(v) => set({ synchronicityNote: v })}
            placeholder="Ne oldu? Sana ne hissettirdi?"
          />
        </Question>

        <Question n={4} title="Yaratıcılığın açısından bu haftanın en önemli farkındalığı neydi?">
          <AutoTextarea
            className={`${inputClass} font-serif text-[1.05rem] leading-relaxed`}
            minRows={5}
            value={ci.insight || ''}
            onChange={(v) => set({ insight: v })}
            placeholder="Bu hafta kendinle ilgili fark ettiğin, seni şaşırtan ya da rahatlatan şey…"
          />
        </Question>

        <Question n={5} title="Eklemek istediğin başka bir şey var mı?" hint="İsteğe bağlı: zorlandığın anlar, kutlamak istediğin küçük zaferler.">
          <AutoTextarea className={`${inputClass} leading-relaxed`} value={ci.other || ''} onChange={(v) => set({ other: v })} placeholder="Serbest notlar…" />
        </Question>

        <Card className={`relative p-5 sm:p-7 ${completed ? 'grain spray !bg-lime text-night' : ''}`}>
          {completed && <Sparkle color={C.sun} className="absolute -right-4 -top-5 h-12 w-12" />}
          {completed ? (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full border-2 border-edge bg-night text-lime">
                  <Check size={22} strokeWidth={3.5} />
                </span>
                <div>
                  <p className="font-display text-2xl">{week}. hafta tamamlandı</p>
                  <p className="text-sm font-medium opacity-75">{formatMedium(ci.completedAt.slice(0, 10))}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" onClick={() => set({ completedAt: null })}>
                  <RotateCcw size={14} /> Geri al
                </Button>
                {isCurrent && week < 12 && (
                  <Button variant="ink" onClick={goNext}>
                    {week + 1}. haftaya geç <ArrowRight size={16} />
                  </Button>
                )}
                {week === 12 && <span className="font-hand text-3xl font-bold">Yolculuğu tamamladın!</span>}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-ink-soft">Yanıtların otomatik kaydediliyor. Hazır olduğunda haftayı kapatabilirsin.</p>
              <Button variant="primary" size="lg" onClick={complete}>
                <Check size={18} /> Haftayı tamamla
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
