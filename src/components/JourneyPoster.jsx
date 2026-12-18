import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, RotateCcw, Share2, Shuffle, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { download } from '../lib/export';
import { C, MOOD_COLORS } from '../lib/palette';
import { ART_H, ART_W, drawPainting, paintingModel } from '../lib/painting';
import { MOTIF_NAMES, THEMES } from '../lib/themes';
import { todayKey } from '../lib/dates';
import { locale, t } from '../i18n';
import { Button, Card, Field, buttonClass, inputClass } from './ui';
import { Sparkle, Star } from './Deco';

const HOW = [
  [() => t('Renk'), () => t('Her sabah yazına seçtiğin renk, o günün izinin rengi olur. Haftaların renkleri zemine suluboya gibi yayılır.')],
  [() => t('Şekil'), () => t('O gün neden söz ettiğine göre: denizden yazdığın gün dalga, sevgiden yazdığın gün kalp olur. Umuttan yazdığın günlerin arasına da yer yer bir uğur böceği konar.')],
  [() => t('Boyut'), () => t('Ne kadar çok yazdıysan iz o kadar büyük.')],
  [() => t('Yol'), () => t('Günler, tuvalin üstünden aşağı kıvrılan beyaz noktalı bir yolculuk çizgisi boyunca dizilir.')],
  [() => t('Işıltı'), () => t('Gerçekleşen her İlham Randevusu sarı bir yıldız, her olumlaman beyaz bir parıltı ekler.')],
];

const HI_SCALE = 2; // indirilen dosya: 2160 × 2700 piksel

/** İndirilecek yüksek çözünürlüklü JPG'yi hazırlar; büyük tuvali çizemeyen cihazda normal boyuta düşer. */
async function renderFile(model) {
  for (const scale of [HI_SCALE, 1]) {
    const canvas = document.createElement('canvas');
    await drawPainting(canvas, model, scale);
    const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.92));
    canvas.width = 0; // belleği hemen geri ver (özellikle telefonlarda)
    canvas.height = 0;
    if (blob?.size) return { blob, url: URL.createObjectURL(blob), w: ART_W * scale, h: ART_H * scale };
  }
  throw new Error('Resim dosyaya dönüştürülemedi');
}

const later = (url) => setTimeout(() => URL.revokeObjectURL(url), 60_000);
const mb = (bytes) => (bytes / 1024 / 1024).toLocaleString(locale(), { maximumFractionDigits: 1 });
const isTouch = () => typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;

/** Kullanıcının renklerinden ve yazdıklarından doğan yolculuk resmi. */
export default function JourneyPoster() {
  const { data, updateSettings } = useApp();
  const canvasRef = useRef(null);
  const [file, setFile] = useState(null); // { model, blob, url, w, h }: indirmeye hazır dosya
  const [failedFor, setFailedFor] = useState(null);
  const [retrying, setRetrying] = useState(false);
  const [note, setNote] = useState('');
  const fileRef = useRef(null);
  const model = useMemo(() => paintingModel(data), [data]);
  const used = MOOD_COLORS.filter((m) => model.palette.some((p) => p.hex === m.hex));
  const themes = THEMES.filter((t) => model.themeTotals[t.id]);

  useEffect(() => {
    let alive = true;
    const t = setTimeout(() => {
      if (alive && canvasRef.current) drawPainting(canvasRef.current, model).catch((e) => console.error('Resim çizilemedi', e));
    }, 120);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [model]);

  // Dosya, tıklamadan önce arka planda hazırlanır. Böylece indirme düğmesi gerçek bir bağlantı olur ve
  // tarayıcılar (özellikle Safari ve telefonlar) indirmeyi "kullanıcı tıklamadı" diye engellemez.
  useEffect(() => {
    let alive = true;
    const t = setTimeout(() => {
      renderFile(model)
        .then((f) => {
          if (!alive) return URL.revokeObjectURL(f.url);
          if (fileRef.current) later(fileRef.current.url);
          fileRef.current = { ...f, model };
          setFile(fileRef.current);
        })
        .catch((e) => {
          console.error('İndirme dosyası hazırlanamadı', e);
          if (alive) setFailedFor(model);
        });
    }, 600);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [model]);
  useEffect(() => () => fileRef.current && later(fileRef.current.url), []);

  const fileName = `${t('sanatci-defteri-resmim')}-${todayKey()}.jpg`;
  const ready = file?.model === model ? file : null;
  const failed = !ready && failedFor === model;
  const shareFile = useMemo(() => {
    if (!ready || !isTouch() || !navigator.canShare) return null;
    const f = new File([ready.blob], fileName, { type: 'image/jpeg' });
    try {
      return navigator.canShare({ files: [f] }) ? f : null;
    } catch {
      return null;
    }
  }, [ready, fileName]);

  useEffect(() => setNote(''), [model]);

  const retry = async () => {
    setRetrying(true);
    try {
      const f = await renderFile(model);
      download(fileName, f.blob);
      later(f.url);
      setNote(t('İndirme başladı. Dosya genellikle İndirilenler klasörüne düşer.'));
    } catch {
      setNote(t('Bu tarayıcı resmi dosyaya çeviremedi. Başka bir tarayıcıda (Chrome, Safari, Firefox) tekrar dene.'));
    } finally {
      setRetrying(false);
    }
  };

  const share = async () => {
    try {
      await navigator.share({ files: [shareFile], title: 'Yolculuk resmim' });
    } catch (e) {
      if (e?.name !== 'AbortError') setNote(t('Paylaşım açılamadı; "Resmi indir" ile kaydedebilirsin.'));
    }
  };

  const reroll = () => updateSettings({ paintingVariant: (data.settings.paintingVariant || 0) + 1 });

  return (
    <Card className="relative overflow-hidden p-5 sm:p-8">
      <div className="grid items-start gap-8 md:grid-cols-[minmax(0,22rem)_1fr] lg:grid-cols-[minmax(0,27rem)_1fr]">
        <div className="relative mx-auto w-full max-w-md md:mx-0">
          <canvas
            ref={canvasRef}
            width={ART_W}
            height={ART_H}
            className="block h-auto w-full -rotate-1 rounded-2xl border-2 border-edge shadow-pop-lg"
            role="img"
            aria-label={t('Yolculuk resmi: {n} günün izinden oluşan boyalı bir tuval', { n: model.days.length })}
          />
          <Star color={C.sun} className="animate-wobble absolute -right-4 -top-5 h-12 w-12" />
        </div>

        <div className="min-w-0">
          <p className="-rotate-1 font-hand text-2xl font-bold text-clay">{t('Senin renklerinle, senin günlerinle')}</p>
          <h2 className="poster-shadow font-display text-4xl" style={{ '--ps': C.lime }}>
            {t('Yolculuk resmin')}
          </h2>
          <p className="mt-3 max-w-xl leading-relaxed text-ink-soft">
            {t(
              'Her sabah yazın bu tuvalde bir iz bırakıyor. Resim sen yazdıkça kendi kendine boyanıyor; yolculuğun sonunda tamamen sana ait, başka kimsede olmayan bir tablo çıkacak.',
            )}
          </p>

          <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {HOW.map(([title, text], i) => (
              <li key={i} className="rounded-2xl border-2 border-edge bg-cream p-3 text-sm leading-relaxed">
                <span className="mr-1.5 inline-flex items-center gap-1 font-display text-base">
                  <Sparkle color={[C.pink, C.sun, C.sky, C.lime, C.lilac][i]} className="h-4 w-4" /> {title()}
                </span>
                <span className="text-ink-soft">{text()}</span>
              </li>
            ))}
          </ul>

          {model.days.length > 0 ? (
            <div className="mt-5 space-y-3">
              {themes.length > 0 && (
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink-soft">{t('Resminde neler var')}</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {themes.map((theme) => (
                      <li key={theme.id} className="rounded-full border-2 border-edge bg-surface px-2.5 py-0.5 text-sm font-bold">
                        {theme.label} → {MOTIF_NAMES[theme.motif]} <span className="text-muted">×{model.themeTotals[theme.id]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {used.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink-soft">{t('Renklerin')}</span>
                  {used.map((m) => (
                    <span key={m.id} title={m.name} className="h-6 w-6 rounded-full border-2 border-edge" style={{ backgroundColor: m.hex }} />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="mt-5 flex items-start gap-2 text-sm font-semibold text-ink-soft">
              <Sparkles size={16} className="mt-0.5 shrink-0 text-clay" />
              {t('Tuvalin şimdilik sadece bir zemin. İlk Sabah Yazını yazıp bir renk seçtiğinde ilk izin belirecek.')}
            </p>
          )}

          <p className="mt-4 max-w-xl text-xs leading-relaxed text-muted">
            {t('Yazdıkların resme yazılmaz ve bu tarayıcıdan çıkmaz; resim için yalnızca bazı kelimelere bakılır.')}
          </p>

          <Field label={t('Resmin imzası')} hint={t('İsteğe bağlı. Sağ alt köşedeki etikette görünür.')} className="mt-5 max-w-sm">
            <input
              className={inputClass}
              value={data.settings.name || ''}
              maxLength={40}
              onChange={(e) => updateSettings({ name: e.target.value })}
              placeholder={t('ör. adın ya da takma adın')}
            />
          </Field>

          <div className="mt-6 flex flex-wrap gap-3">
            {ready ? (
              <a
                href={ready.url}
                download={fileName}
                className={buttonClass('primary', 'lg')}
                onClick={() => setNote(t('İndirme başladı. Dosya genellikle İndirilenler klasörüne düşer.'))}
              >
                <Download size={18} strokeWidth={2.6} /> {t('Resmi indir (JPG)')}
              </a>
            ) : failed ? (
              <Button variant="primary" size="lg" onClick={retry} disabled={retrying}>
                <RotateCcw size={18} strokeWidth={2.6} /> {retrying ? t('Hazırlanıyor…') : t('Tekrar dene ve indir')}
              </Button>
            ) : (
              <Button variant="primary" size="lg" disabled aria-busy="true">
                <Download size={18} strokeWidth={2.6} /> {t('Hazırlanıyor…')}
              </Button>
            )}
            {shareFile && (
              <Button size="lg" onClick={share}>
                <Share2 size={18} strokeWidth={2.4} /> {t('Fotoğraflara kaydet / paylaş')}
              </Button>
            )}
            <Button size="lg" onClick={reroll} title={t('Aynı izlerle yeni bir yerleşim dener')}>
              <Shuffle size={18} strokeWidth={2.4} /> {t('Başka bir kompozisyon')}
            </Button>
          </div>
          <p className="mt-3 text-xs font-semibold text-muted" aria-live="polite">
            {note ||
              (ready
                ? t('JPG · {w} × {h} piksel · {mb} MB', { w: ready.w, h: ready.h, mb: mb(ready.blob.size) }) +
                  (shareFile ? ` · ${t('Telefonda galeriye kaydetmek için "Fotoğraflara kaydet"e dokun.')}` : '')
                : failed
                  ? t('Resim hazırlanırken bir sorun oldu.')
                  : t('Yüksek çözünürlüklü dosya hazırlanıyor…'))}
          </p>
        </div>
      </div>
    </Card>
  );
}
