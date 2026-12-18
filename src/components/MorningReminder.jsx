import { useMemo, useState } from 'react';
import { BellRing, CalendarPlus, ChevronDown } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEFAULT_REMINDER_TIME, isTime, reminderCalendar } from '../lib/calendar';
import { formatShort } from '../lib/dates';
import { download } from '../lib/export';
import { Button, inputClass } from './ui';
import { t } from '../i18n';

const HELP = [
  [() => t('iPhone / iPad'), () => t('İnen dosyaya dokun (görmezsen Dosyalar › İndirilenler), sonra "Tümünü Ekle"ye bas.')],
  [() => t('Mac'), () => t('Dosyayı çift tıkla. Takvim sorarsa yeni bir takvim seç; böylece hepsini tek seferde silebilirsin.')],
  [() => t('Google Takvim'), () => t('Bilgisayardan Google Takvim › Ayarlar › İçe aktar ve dışa aktar › dosyayı seç. Telefondaki uygulama dosyayı doğrudan açamıyor.')],
  [() => t('Outlook'), () => t('Dosyayı aç ya da Takvim › Takvim ekle › Dosyadan yükle.')],
  [() => t('Saati değiştirirsen'), () => t('Önce eski hatırlatmaları takviminden sil, sonra yeni dosyayı ekle; yoksa iki kez bildirim gelir.')],
];

/** Kullanıcının kendi takvimine eklediği, her sabah o haftanın içeriğiyle gelen hatırlatma. */
export default function MorningReminder() {
  const { data, updateSettings } = useApp();
  const time = isTime(data.settings.reminderTime) ? data.settings.reminderTime : DEFAULT_REMINDER_TIME;
  const week = data.settings.currentWeek;
  const [done, setDone] = useState(false);
  const [help, setHelp] = useState(false);
  const url = `${window.location.origin}${window.location.pathname}#/sayfalar`;
  const cal = useMemo(() => reminderCalendar({ currentWeek: week, time, url }), [week, time, url]);
  const first = cal.days[0];
  const last = cal.days[cal.days.length - 1];

  const add = () => {
    download(`${t('sanatci-defteri-sabah-hatirlatmasi')}.ics`, cal.ics, 'text/calendar');
    setDone(true);
    setHelp(true);
  };

  return (
    <div className="rounded-[1.4rem] border-2 border-edge bg-surface p-4 shadow-pop sm:p-5" id="hatirlatma">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-edge bg-sun text-night">
          <BellRing size={18} strokeWidth={2.6} />
        </span>
        <div>
          <p className="font-display text-xl leading-tight">{t('Sabah hatırlatması')}</p>
          <p className="text-xs font-medium text-muted">{t('Takvimine eklenir, her sabah bildirim gelir.')}</p>
        </div>
      </div>

      <label className="mt-4 flex items-center justify-between gap-3">
        <span className="text-sm font-bold">{t('Saat')}</span>
        <input
          type="time"
          step={300}
          value={time}
          onChange={(e) => {
            if (isTime(e.target.value)) {
              updateSettings({ reminderTime: e.target.value });
              setDone(false);
            }
          }}
          className={`${inputClass} w-32 py-1.5 text-center font-bold`}
          aria-label={t('Hatırlatma saati')}
        />
      </label>

      {/* Telefonda görünecek bildirimin küçük bir önizlemesi */}
      <div className="mt-4 rounded-2xl border-2 border-edge bg-cream p-3 shadow-pop-sm" aria-label={t('İlk bildirimin önizlemesi')}>
        <p className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
          <span>{t('Takvim')}</span>
          <span>
            {formatShort(first.date)} · {time}
          </span>
        </p>
        <p className="mt-1 text-sm font-bold leading-snug">✏️ {t('Sabah Yazısı')} · {first.message.text}</p>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-ink-soft">
        {t(
          '{from} – {to} arası {n} sabah. Her gün o haftanın bir sorusu, notu ya da olumlaması gelir; haftalar, şu anki haftandan ({week}. hafta) başlayıp her yedi günde bir ilerler.',
          { from: formatShort(first.date), to: formatShort(last.date), n: cal.days.length, week },
        )}
      </p>

      <Button variant="primary" className="mt-4 w-full" onClick={add}>
        <CalendarPlus size={17} strokeWidth={2.6} /> {t('Takvimime ekle')}
      </Button>
      <p className="mt-2 text-xs font-semibold text-muted" aria-live="polite">
        {done ? t('Dosya indi. Şimdi açıp takvimine ekle; adımlar aşağıda.') : t('E-posta ya da telefon numarası istemez; dosya bu tarayıcıda hazırlanır.')}
      </p>

      <button
        type="button"
        onClick={() => setHelp((h) => !h)}
        aria-expanded={help}
        className="mt-3 flex w-full items-center justify-between rounded-xl px-1 py-1 text-sm font-bold text-ink hover:text-clay"
      >
        {t('Nasıl eklenir?')}
        <ChevronDown size={16} className={`transition-transform ${help ? 'rotate-180' : ''}`} />
      </button>
      {help && (
        <ul className="mt-2 space-y-2 text-xs leading-relaxed">
          {HELP.map(([title, text], i) => (
            <li key={i}>
              <span className="font-bold text-ink">{title()}:</span> <span className="text-ink-soft">{text()}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
