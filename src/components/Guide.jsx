import { Lock, ShieldCheck, TriangleAlert } from 'lucide-react';
import { PRIVACY } from '../data/privacy';
import { t } from '../i18n';
import { bright, C } from '../lib/palette';
import { Star } from './Deco';
import { Card } from './ui';

/** Defterin araçlarını tanıtan renkli kartlar. */
export function ToolList({ tools }) {
  return (
    <ol className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {tools.map((tool, i) => (
        <li key={tool.id} className="relative overflow-hidden rounded-2xl border-2 border-edge bg-surface shadow-pop-sm">
          <div className="grain flex items-center gap-3 border-b-2 border-edge px-4 py-3 text-night" style={{ backgroundColor: bright(i) }}>
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-edge bg-surface font-display text-lg leading-none text-ink">
              {i + 1}
            </span>
            <h5 className="min-w-0 font-display text-[1.15rem] leading-tight">{tool.title}</h5>
          </div>
          <p className="px-4 py-3.5 text-[0.95rem] leading-relaxed text-ink-soft">{tool.text}</p>
        </li>
      ))}
    </ol>
  );
}

const BULLETS = [C.pink, C.sun, C.sky, C.lime, C.lilac, C.tangerine];

/** Akılda tutulacaklar; renkli zeminde (onColor) koyu yazıyla. */
export function RememberList({ items, title = t('Akılda tut'), onColor = false }) {
  return (
    <div>
      <h4 className={`text-[11px] font-extrabold uppercase tracking-[0.14em] ${onColor ? '' : 'text-ink-soft'}`}>{title}</h4>
      <ul className="mt-3 space-y-2.5">
        {items.map((r, i) => (
          <li key={r} className={`flex gap-3 ${onColor ? 'font-medium' : 'text-ink'}`}>
            <Star color={BULLETS[i % BULLETS.length]} className="mt-0.5 h-5 w-5 shrink-0" />
            <span className="leading-relaxed">{r}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Verilerin nerede durduğunu anlatan gizlilik kartı. */
export function PrivacyCard() {
  return (
    <Card className="relative scroll-mt-24 overflow-hidden p-5 sm:p-8" id="gizlilik">
      <div className="flex items-center gap-4">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 border-edge bg-lime text-night shadow-pop-sm sm:h-16 sm:w-16">
          <Lock size={26} strokeWidth={2.6} />
        </span>
        <div>
          <p className="-rotate-2 font-hand text-2xl font-bold leading-none text-clay">{t('Gizlilik')}</p>
          <h2 className="poster-shadow mt-1 font-display text-3xl sm:text-4xl" style={{ '--ps': C.lime }}>
            {PRIVACY.title}
          </h2>
        </div>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border-2 border-edge bg-surface p-4 shadow-pop-sm sm:p-5">
          <h3 className="flex items-center gap-2 font-display text-lg">
            <ShieldCheck size={20} strokeWidth={2.4} className="text-sage-deep" /> {t('Nerede saklanıyor?')}
          </h3>
          <ul className="mt-3 space-y-2.5">
            {PRIVACY.points.map((line) => (
              <li key={line} className="flex gap-3 leading-relaxed text-ink">
                <Star color={C.lime} className="mt-0.5 h-5 w-5 shrink-0" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border-2 border-edge bg-surface p-4 shadow-pop-sm sm:p-5">
          <h3 className="flex items-center gap-2 font-display text-lg">
            <TriangleAlert size={20} strokeWidth={2.4} className="text-clay" /> {t('Bilmen gerekenler')}
          </h3>
          <ul className="mt-3 space-y-2.5">
            {PRIVACY.cautions.map((line) => (
              <li key={line} className="flex gap-3 leading-relaxed text-ink">
                <Star color={C.sun} className="mt-0.5 h-5 w-5 shrink-0" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}
