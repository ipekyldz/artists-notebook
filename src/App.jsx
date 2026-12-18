import { useCallback, useEffect, useState } from 'react';
import { useApp } from './context/AppContext';
import { TABS } from './lib/tabs';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import MorningPages from './components/MorningPages';
import ArtistDate from './components/ArtistDate';
import CheckIn from './components/CheckIn';
import BackupDialog from './components/BackupDialog';
import { Squiggle, Star, Zigzag } from './components/Deco';
import { C } from './lib/palette';
import { t } from './i18n';

// Adres biçimi: #/sekme ya da #/sekme/bölüm (ör. #/yolculuk/gizlilik)
const parseHash = () => {
  const [id, anchor] = window.location.hash.replace(/^#\/?/, '').split('/');
  return { id: TABS.some((tab) => tab.id === id) ? id : 'yolculuk', anchor };
};
const readHash = () => parseHash().id;

/** Sekme değişince en üste, adreste bir bölüm varsa sayfa çizildikten sonra o bölüme kaydırır. */
function scrollForHash() {
  const { anchor } = parseHash();
  if (!anchor) return window.scrollTo({ top: 0 });
  // Yumuşak kaydırma, o sırada çizilen yolculuk resmi yüzünden yarıda kesilebiliyor; anında kaydırılır
  setTimeout(() => document.getElementById(anchor)?.scrollIntoView({ block: 'start' }), 250);
}

export default function App() {
  const { data } = useApp();
  const currentWeek = data.settings.currentWeek;
  const [tab, setTab] = useState(readHash);
  const [viewWeek, setViewWeek] = useState(currentWeek);
  const [backupOpen, setBackupOpen] = useState(false);

  useEffect(() => {
    const onHash = () => {
      setTab(readHash());
      scrollForHash();
    };
    if (parseHash().anchor) scrollForHash();
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Aktif hafta değişince planlayıcı ve değerlendirme de ona odaklansın
  useEffect(() => setViewWeek(currentWeek), [currentWeek]);

  const navigate = useCallback((id, week) => {
    if (week) setViewWeek(week);
    if (window.location.hash !== `#/${id}`) window.location.hash = `/${id}`;
    setTab(id);
    window.scrollTo({ top: 0 });
  }, []);

  const changeWeek = (w) => setViewWeek(Math.min(12, Math.max(1, w)));
  const closeBackup = useCallback(() => setBackupOpen(false), []);

  // Sekme başlığı ve açıklama etkin dilde
  useEffect(() => {
    document.title = t('Sanatçı Defteri · 12 Haftalık Yaratıcılık Defteri');
    document.querySelector('meta[name="description"]')?.setAttribute(
      'content',
      t('Sanatçı Defteri: 12 haftalık kişisel yaratıcılık defteri. Sabah Yazısı, İlham Randevuları, olumlamalar ve haftalık değerlendirmeler.'),
    );
  }, []);

  return (
    <div className="min-h-screen pb-24 md:pb-12">
      <Header tab={tab} onNavigate={navigate} onOpenBackup={() => setBackupOpen(true)} />
      <main key={tab} className="animate-rise mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-10">
        {tab === 'yolculuk' && <Dashboard onNavigate={navigate} />}
        {tab === 'sayfalar' && <MorningPages />}
        {tab === 'bulusma' && <ArtistDate week={viewWeek} onWeekChange={changeWeek} />}
        {tab === 'degerlendirme' && <CheckIn week={viewWeek} onWeekChange={changeWeek} />}
      </main>
      <footer className="mx-auto mt-16 max-w-6xl px-4 text-center text-xs text-muted sm:px-6">
        <div className="mb-4 flex items-center justify-center gap-3" aria-hidden>
          <Zigzag color={C.pink} className="h-4 w-16" />
          <Star color={C.sun} className="animate-wobble h-6 w-6" />
          <Squiggle color={C.cobalt} className="h-4 w-16" />
        </div>
        {t('Sanatçı Defteri · 12 haftalık kişisel yaratıcılık defteri. Veriler yalnızca bu tarayıcıda saklanır.')}
      </footer>
      <BackupDialog open={backupOpen} onClose={closeBackup} />
    </div>
  );
}
