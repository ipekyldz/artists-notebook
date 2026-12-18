import { Check, CloudOff, HardDriveDownload, LoaderCircle, Moon, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WEEKS } from '../data/weeks';
import { TABS } from '../lib/tabs';
import { formatTime } from '../lib/dates';
import { Button } from './ui';
import { SunFace } from './Deco';
import { LANGS, getLang, t } from '../i18n';
import { TAB_COLORS, weekColor } from '../lib/palette';

function SaveIndicator() {
  const { saveState } = useApp();
  if (saveState.status === 'error') {
    return (
      <span className="flex items-center gap-1 text-xs text-clay" title={t('Tarayıcı depolaması dolu olabilir. Yedek alın.')}>
        <CloudOff size={14} /> {t('Kaydedilemedi')}
      </span>
    );
  }
  if (saveState.status === 'pending') {
    return (
      <span className="flex items-center gap-1 text-xs text-muted">
        <LoaderCircle size={14} className="animate-spin" /> {t('Kaydediliyor')}
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1 text-xs text-muted" title={t('Tüm veriler bu tarayıcıda saklanır')}>
      <Check size={14} strokeWidth={3} className="text-sage" />
      {saveState.at ? t('Kaydedildi · {time}', { time: formatTime(saveState.at) }) : t('Tarayıcıda saklanıyor')}
    </span>
  );
}

export default function Header({ tab, onNavigate, onOpenBackup }) {
  const { data, toggleTheme, updateSettings } = useApp();
  const lang = getLang();
  const nextLang = LANGS.find((l) => l.id !== lang);
  const dark = data.settings.theme === 'dark';
  const n = data.settings.currentWeek;
  const week = WEEKS[n - 1];
  const wc = weekColor(n);

  return (
    <>
      <header className="sticky top-0 z-30 border-b-2 border-edge bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex h-[4.25rem] max-w-6xl items-center gap-3 px-4 sm:px-6">
          <button onClick={() => onNavigate('yolculuk')} className="group flex min-w-0 items-center gap-2.5 rounded-full text-left">
            <SunFace className="h-11 w-11 shrink-0 transition-transform duration-500 group-hover:rotate-45" />
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-display text-xl leading-none">{t('Sanatçı Defteri')}</span>
              <span
                className="mt-1 inline-block truncate rounded-full border-[1.5px] border-edge px-2 py-px text-[11px] font-bold"
                style={{ backgroundColor: wc.bg, color: wc.fg }}
              >
                {t('{n}. hafta', { n })} · {week.theme}
              </span>
            </span>
          </button>

          <nav className="ml-auto hidden items-center gap-1.5 md:flex" aria-label={t('Ana gezinme')}>
            {TABS.map(({ id, label, short, icon: Icon }) => (
              <button
                key={id}
                onClick={() => onNavigate(id)}
                aria-current={tab === id ? 'page' : undefined}
                style={tab === id ? { backgroundColor: TAB_COLORS[id], color: id === 'yolculuk' ? '#fff6dc' : '#1b1530' } : undefined}
                className={`flex items-center gap-2 whitespace-nowrap rounded-full border-2 px-3 py-1.5 text-sm font-bold transition xl:px-4 ${
                  tab === id ? 'border-edge shadow-pop-sm' : 'border-transparent text-ink-soft hover:border-edge hover:bg-surface hover:text-ink'
                }`}
              >
                <Icon size={16} strokeWidth={2.4} />
                <span className="xl:hidden">{short}</span>
                <span className="hidden xl:inline">{label}</span>
              </button>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1 md:ml-2">
            <div className="mr-1 hidden xl:block">
              <SaveIndicator />
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => updateSettings({ lang: nextLang.id })}
              aria-label={t('Dili değiştir: {lang}', { lang: nextLang.label })}
              title={nextLang.label}
              className="font-display text-sm"
              lang={nextLang.id}
            >
              {nextLang.short}
            </Button>
            <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label={dark ? t('Açık moda geç') : t('Karanlık moda geç')} title={dark ? t('Açık mod') : t('Karanlık mod')}>
              {dark ? <Sun size={19} /> : <Moon size={19} />}
            </Button>
            <Button variant="ghost" size="icon" onClick={onOpenBackup} aria-label={t('Yedekleme ve dışa aktarma')} title={t('Yedekle / Dışa aktar')}>
              <HardDriveDownload size={19} />
            </Button>
          </div>
        </div>
      </header>

      {/* Mobil alt gezinme */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-edge bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
        aria-label={t('Ana gezinme')}
      >
        <div className="grid grid-cols-4">
          {TABS.map(({ id, short, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              aria-current={tab === id ? 'page' : undefined}
              className={`flex flex-col items-center gap-1 py-2 text-[11px] font-bold transition ${tab === id ? 'text-ink' : 'text-muted'}`}
            >
              <span
                className={`grid h-8 w-12 place-items-center rounded-full border-2 transition ${tab === id ? 'border-edge shadow-pop-sm' : 'border-transparent'}`}
                style={tab === id ? { backgroundColor: TAB_COLORS[id], color: id === 'yolculuk' ? '#fff6dc' : '#1b1530' } : undefined}
              >
                <Icon size={18} strokeWidth={2.4} />
              </span>
              {short}
            </button>
          ))}
        </div>
      </nav>
    </>
  );
}
