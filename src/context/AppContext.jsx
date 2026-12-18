import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createDefaultData, loadData, normalizeData, saveData } from '../lib/storage';
import { todayKey } from '../lib/dates';
import { setLang } from '../i18n';

const AppContext = createContext(null);

const clampWeek = (w) => Math.min(12, Math.max(1, Math.round(w)));
const now = () => new Date().toISOString();

export function AppProvider({ children }) {
  const [data, setData] = useState(loadData);
  // Dil, çocuklar çizilmeden önce ayarlanır; t() ve tarih biçimleri bunu okur
  setLang(data.settings.lang);
  const [saveState, setSaveState] = useState({ status: 'saved', at: null });
  const dataRef = useRef(data);
  const isFirst = useRef(true);

  // Otomatik kayıt (kısa gecikmeyle, her tuş vuruşunda yazmamak için)
  useEffect(() => {
    dataRef.current = data;
    if (isFirst.current) {
      isFirst.current = false;
      return undefined;
    }
    setSaveState((s) => ({ ...s, status: 'pending' }));
    const t = setTimeout(() => {
      const ok = saveData(data);
      setSaveState({ status: ok ? 'saved' : 'error', at: new Date() });
    }, 350);
    return () => clearTimeout(t);
  }, [data]);

  // Sekme kapanırken ya da arka plana geçerken bekleyen değişiklikleri hemen yaz
  useEffect(() => {
    const flush = () => saveData(dataRef.current);
    const onVisibility = () => document.visibilityState === 'hidden' && flush();
    window.addEventListener('beforeunload', flush);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('beforeunload', flush);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Tema
  useEffect(() => {
    const dark = data.settings.theme === 'dark';
    document.documentElement.classList.toggle('dark', dark);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#1e1836' : '#f3f6c4');
  }, [data.settings.theme]);

  const actions = useMemo(
    () => ({
      setCurrentWeek: (w) => setData((d) => ({ ...d, settings: { ...d.settings, currentWeek: clampWeek(w) } })),

      toggleTheme: () =>
        setData((d) => ({ ...d, settings: { ...d.settings, theme: d.settings.theme === 'dark' ? 'light' : 'dark' } })),

      updatePage: (dateKey, text) =>
        setData((d) => {
          const pages = { ...d.pages };
          const prev = pages[dateKey];
          if (text === '' && !prev?.color) {
            delete pages[dateKey];
          } else {
            pages[dateKey] = {
              ...prev,
              text,
              week: prev?.week ?? d.settings.currentWeek,
              createdAt: prev?.createdAt ?? now(),
              updatedAt: now(),
            };
          }
          return { ...d, pages };
        }),

      /** Günün rengi; boş bir güne de renk verilebilir (yazmaya renk seçerek başlamak için). */
      setPageColor: (dateKey, color) =>
        setData((d) => {
          const pages = { ...d.pages };
          const prev = pages[dateKey];
          if (!color && !prev?.text) {
            delete pages[dateKey];
          } else {
            const next = {
              text: '',
              ...prev,
              week: prev?.week ?? d.settings.currentWeek,
              createdAt: prev?.createdAt ?? now(),
              updatedAt: now(),
            };
            if (color) next.color = color;
            else delete next.color;
            pages[dateKey] = next;
          }
          return { ...d, pages };
        }),

      updateSettings: (patch) => setData((d) => ({ ...d, settings: { ...d.settings, ...patch } })),

      addAffirmation: ({ affirmation, blurt = '', answer = '' }) =>
        setData((d) => ({
          ...d,
          affirmations: [
            {
              id: `a${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
              date: todayKey(),
              week: d.settings.currentWeek,
              affirmation: affirmation.trim(),
              blurt: blurt.trim(),
              answer: answer.trim(),
              createdAt: now(),
            },
            ...d.affirmations,
          ],
        })),

      deleteAffirmation: (id) => setData((d) => ({ ...d, affirmations: d.affirmations.filter((a) => a.id !== id) })),

      deletePage: (dateKey) =>
        setData((d) => {
          const pages = { ...d.pages };
          delete pages[dateKey];
          return { ...d, pages };
        }),

      updateArtistDate: (week, patch) =>
        setData((d) => ({
          ...d,
          artistDates: { ...d.artistDates, [week]: { ...d.artistDates[week], ...patch, updatedAt: now() } },
        })),

      clearArtistDate: (week) =>
        setData((d) => {
          const artistDates = { ...d.artistDates };
          delete artistDates[week];
          return { ...d, artistDates };
        }),

      updateCheckin: (week, patch) =>
        setData((d) => ({
          ...d,
          checkins: { ...d.checkins, [week]: { ...d.checkins[week], ...patch, updatedAt: now() } },
        })),

      toggleTask: (week, index) =>
        setData((d) => {
          const tasks = { ...(d.tasks[week] || {}) };
          if (tasks[index]) delete tasks[index];
          else tasks[index] = true;
          return { ...d, tasks: { ...d.tasks, [week]: tasks } };
        }),

      replaceData: (raw) => setData(normalizeData(raw)),

      resetData: () =>
        setData((d) => {
          const fresh = createDefaultData();
          return { ...fresh, settings: { ...fresh.settings, theme: d.settings.theme } };
        }),
    }),
    [],
  );

  const value = useMemo(() => ({ data, saveState, ...actions }), [data, saveState, actions]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
