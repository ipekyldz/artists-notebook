import { bright, C } from '../lib/palette';
import { Star } from './Deco';

/** Defterin araçlarını tanıtan renkli kartlar. */
export function ToolList({ tools }) {
  return (
    <ol className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {tools.map((t, i) => (
        <li key={t.id} className="relative overflow-hidden rounded-2xl border-2 border-edge bg-surface shadow-pop-sm">
          <div className="grain flex items-center gap-3 border-b-2 border-edge px-4 py-3 text-night" style={{ backgroundColor: bright(i) }}>
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-edge bg-surface font-display text-lg leading-none text-ink">
              {i + 1}
            </span>
            <h5 className="min-w-0 font-display text-[1.15rem] leading-tight">{t.title}</h5>
          </div>
          <p className="px-4 py-3.5 text-[0.95rem] leading-relaxed text-ink-soft">{t.text}</p>
        </li>
      ))}
    </ol>
  );
}

const BULLETS = [C.pink, C.sun, C.sky, C.lime, C.lilac, C.tangerine];

/** Akılda tutulacaklar; renkli zeminde (onColor) koyu yazıyla. */
export function RememberList({ items, title = 'Akılda tut', onColor = false }) {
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
