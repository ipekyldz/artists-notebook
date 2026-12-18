import { useRef, useState } from 'react';
import { FileDown, FileJson, Trash2, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { todayKey } from '../lib/dates';
import { backupJSON, download, fullMarkdown } from '../lib/export';
import { looksLikeBackup, normalizeData } from '../lib/storage';
import { wordCount } from '../lib/text';
import { Button, ConfirmButton, Modal } from './ui';

const summarize = (d) => ({
  pages: Object.values(d.pages).filter((p) => wordCount(p.text) > 0).length,
  dates: Object.keys(d.artistDates).length,
  checkins: Object.keys(d.checkins).length,
});

function Section({ title, children }) {
  return (
    <section className="border-t-2 border-dashed border-edge/25 pt-5 first:border-0 first:pt-0 dark:border-ink/20">
      <h3 className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink-soft">{title}</h3>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export default function BackupDialog({ open, onClose }) {
  const { data, replaceData, resetData } = useApp();
  const fileRef = useRef(null);
  const [pending, setPending] = useState(null); // { data, name }
  const [message, setMessage] = useState(null); // { tone, text }
  const stamp = todayKey();
  const current = summarize(data);
  const bytes = new Blob([JSON.stringify(data)]).size;

  const close = () => {
    setPending(null);
    setMessage(null);
    onClose();
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const raw = JSON.parse(await file.text());
      if (!looksLikeBackup(raw)) throw new Error('format');
      setPending({ data: normalizeData(raw), name: file.name });
      setMessage(null);
    } catch {
      setPending(null);
      setMessage({ tone: 'error', text: 'Bu dosya geçerli bir Sanatçı Defteri yedeği gibi görünmüyor.' });
    }
  };

  const applyImport = () => {
    replaceData(pending.data);
    setPending(null);
    setMessage({ tone: 'ok', text: 'Yedek yüklendi. Tüm verilerin geri geldi.' });
  };

  return (
    <Modal open={open} onClose={close} title="Yedekle ve dışa aktar">
      <div className="space-y-6">
        <p className="text-sm leading-relaxed text-ink-soft">
          Tüm verilerin yalnızca bu cihazda, bu tarayıcıda saklanıyor; hiçbir sunucuya gönderilmiyor ({current.pages} sabah yazısı, {current.dates} randevu, {current.checkins}{' '}
          değerlendirme · {(bytes / 1024).toFixed(1).replace('.', ',')} KB). Tarayıcı verilerini temizlersen kaybolmaması için düzenli yedek al.
        </p>

        <Section title="Dışa aktar">
          <div className="grid gap-2 sm:grid-cols-2">
            <Button variant="primary" onClick={() => download(`sanatci-defteri-yedek-${stamp}.json`, backupJSON(data), 'application/json')}>
              <FileJson size={16} /> JSON yedeği indir
            </Button>
            <Button onClick={() => download(`sanatci-defteri-${stamp}.md`, fullMarkdown(data), 'text/markdown')}>
              <FileDown size={16} /> Markdown defter
            </Button>
          </div>
          <p className="mt-2 text-xs text-muted">
            JSON geri yüklemek içindir; Markdown ise okunabilir, yazdırılabilir bir defter dökümüdür. İkisi de düz metindir, yazdıkların
            içinde açıkça durur; onları güvendiğin bir yerde sakla.
          </p>
        </Section>

        <Section title="İçe aktar">
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={onFile} />
          <Button onClick={() => fileRef.current?.click()}>
            <Upload size={16} /> JSON yedeği seç
          </Button>
          {pending && (
            <div className="animate-rise mt-4 rounded-xl border-2 border-edge bg-cream p-4 text-sm">
              <p className="font-bold">{pending.name}</p>
              <p className="mt-1 text-ink-soft">
                {summarize(pending.data).pages} sabah yazısı · {summarize(pending.data).dates} randevu · {summarize(pending.data).checkins} değerlendirme
              </p>
              <p className="mt-2 text-clay">Yüklemek, bu tarayıcıdaki mevcut verilerin yerini alır.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <ConfirmButton variant="primary" size="sm" onConfirm={applyImport} confirmLabel="Eminim, yükle">
                  Mevcut verilerin yerine yükle
                </ConfirmButton>
                <Button variant="ghost" size="sm" onClick={() => setPending(null)}>
                  Vazgeç
                </Button>
              </div>
            </div>
          )}
          {message && (
            <p className={`mt-3 text-sm ${message.tone === 'error' ? 'text-clay' : 'text-sage-deep'}`} role="status">
              {message.text}
            </p>
          )}
        </Section>

        <Section title="Sıfırla">
          <ConfirmButton
            variant="danger"
            size="sm"
            onConfirm={() => {
              resetData();
              setMessage({ tone: 'ok', text: 'Tüm veriler silindi. Yolculuk yeniden başlıyor.' });
            }}
            confirmLabel="Geri alınamaz. Tümünü sil?"
          >
            <Trash2 size={14} /> Tüm verileri sil
          </ConfirmButton>
          <p className="mt-2 text-xs text-muted">Önce bir JSON yedeği almanı öneririm.</p>
        </Section>
      </div>
    </Modal>
  );
}
