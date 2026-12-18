// Poster süsleri ve küçük çizimler. Hepsi dekoratiftir (aria-hidden).
import { t } from '../i18n';
// Konturlar her temada koyu kalır; çıkartma gibi dursunlar.
import { C } from '../lib/palette';

const INK = C.night;

/** n köşeli yıldız / patlama için çokgen noktaları. */
function starPoints(n, R, r, cx = 50, cy = 50, rot = -90) {
  const pts = [];
  for (let i = 0; i < n * 2; i += 1) {
    const rad = i % 2 === 0 ? R : r;
    const a = ((rot + (i * 180) / n) * Math.PI) / 180;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}

const svgProps = (className, style) => ({
  className,
  style,
  'aria-hidden': true,
  focusable: 'false',
  xmlns: 'http://www.w3.org/2000/svg',
});

/** Tombul beş köşeli yıldız. */
export function Star({ color = C.pink, outline = true, className = '', style }) {
  return (
    <svg viewBox="0 0 100 100" {...svgProps(className, style)}>
      <polygon
        points={starPoints(5, 44, 24)}
        fill={color}
        stroke={outline ? INK : color}
        strokeWidth={outline ? 4 : 8}
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Dikenli güneş / patlama. */
export function Burst({ color = C.sun, points = 14, outline = true, className = '', style }) {
  return (
    <svg viewBox="0 0 100 100" {...svgProps(className, style)}>
      <polygon
        points={starPoints(points, 48, 36)}
        fill={color}
        stroke={outline ? INK : 'none'}
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Dört köşeli parıltı. */
export function Sparkle({ color = C.lemon, outline = true, className = '', style }) {
  return (
    <svg viewBox="0 0 100 100" {...svgProps(className, style)}>
      <polygon
        points={starPoints(4, 48, 13)}
        fill={color}
        stroke={outline ? INK : 'none'}
        strokeWidth="4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Dalgalı çizgi (toka gibi). */
export function Squiggle({ color = C.sky, className = '', style, width = 7 }) {
  return (
    <svg viewBox="0 0 100 30" fill="none" {...svgProps(className, style)}>
      <path
        d="M5 15 Q 14 3 23 15 T 41 15 T 59 15 T 77 15 T 95 15"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Zikzak. */
export function Zigzag({ color = C.pink, className = '', style, width = 6 }) {
  return (
    <svg viewBox="0 0 100 30" fill="none" {...svgProps(className, style)}>
      <polyline
        points="4,24 18,6 32,24 46,6 60,24 74,6 88,24 96,14"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Saç tokası: içi boş uzun damla. */
export function Clip({ color = C.lime, className = '', style }) {
  return (
    <svg viewBox="0 0 40 100" fill="none" {...svgProps(className, style)}>
      <path d="M20 6 C 30 6 34 14 33 24 L 22 92 Q 20 96 18 92 L 7 24 C 6 14 10 6 20 6 Z" stroke={color} strokeWidth="6" strokeLinejoin="round" />
    </svg>
  );
}

/** Posterlerdeki gibi serpiştirilmiş konfeti çizgileri. */
export function Confetti({ className = '', style, colors = [C.pink, C.sun, C.sky, C.lime, C.lilac] }) {
  const bits = [
    [8, 12, 25], [26, 30, -40], [44, 8, 60], [70, 18, -15], [88, 6, 35],
    [14, 52, -60], [36, 64, 10], [60, 48, 70], [82, 58, -30], [94, 36, 50],
    [6, 88, 40], [28, 92, -20], [52, 84, 30], [74, 94, -55], [90, 80, 15],
  ];
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" {...svgProps(className, style)}>
      {bits.map(([x, y, r], i) => (
        <line
          key={i}
          x1={x - 3}
          y1={y}
          x2={x + 3}
          y2={y}
          stroke={colors[i % colors.length]}
          strokeWidth="2.2"
          strokeLinecap="round"
          transform={`rotate(${r} ${x} ${y})`}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}

/* ---------- Çizimler ---------- */

/** Güneş yüzlü maskot: dikenli güneş, gözleri kapalı, yanakları al. */
export function SunFace({ className = '', style, face = C.pink, rays = C.sun }) {
  return (
    <svg viewBox="0 0 120 120" {...svgProps(className, style)}>
      <polygon points={starPoints(16, 58, 43, 60, 60)} fill={rays} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="60" cy="60" r="35" fill={face} stroke={INK} strokeWidth="3" />
      <path d="M40 30 L 52 44 L 60 30 L 68 44 L 80 30" fill="none" stroke={C.lemon} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M42 58 q7 7 14 0 M64 58 q7 7 14 0" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="41" cy="71" r="7" fill={C.red} opacity="0.55" />
      <circle cx="79" cy="71" r="7" fill={C.red} opacity="0.55" />
      <path d="M52 76 q8 7 16 0" fill={C.red} stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Buharı tüten kupa: sabahın ilk sayfaları. */
export function Mug({ className = '', style }) {
  return (
    <svg viewBox="0 0 120 120" {...svgProps(className, style)}>
      <ellipse cx="54" cy="104" rx="44" ry="9" fill={C.bubble} stroke={INK} strokeWidth="3" />
      <path d="M82 54 q24 -2 24 20 q0 22 -26 20" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" />
      <path d="M82 54 q24 -2 24 20 q0 22 -26 20" fill="none" stroke={C.cobalt} strokeWidth="5" strokeLinecap="round" />
      <path d="M22 44 h64 v40 q0 16 -16 16 h-32 q-16 0 -16 -16 z" fill={C.cobalt} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx="54" cy="44" rx="32" ry="7" fill="#5a2a1c" stroke={INK} strokeWidth="3" />
      <polygon points={starPoints(5, 11, 6, 54, 72)} fill={C.sun} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M40 30 q-7 -8 0 -14 t0 -14 M56 30 q-7 -8 0 -14 t0 -14 M72 30 q-7 -8 0 -14 t0 -14" fill="none" stroke={C.pink} strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/** Yalnız sanatçıya bir bilet. */
export function Ticket({ className = '', style }) {
  return (
    <svg viewBox="0 0 120 120" {...svgProps(className, style)}>
      <g transform="rotate(-10 60 60)">
        <path
          d="M10 34 h100 v16 a10 10 0 0 0 0 20 v16 h-100 v-16 a10 10 0 0 0 0 -20 z"
          fill={C.sun}
          stroke={INK}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <line x1="40" y1="38" x2="40" y2="82" stroke={INK} strokeWidth="2.5" strokeDasharray="4 5" strokeLinecap="round" />
        <polygon points={starPoints(5, 11, 6, 25, 60)} fill={C.pink} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <text x="75" y="59" textAnchor="middle" fontFamily="Baloo 2 Variable, sans-serif" fontWeight="800" fontSize="12" fill={INK}>
          {t('1 KİŞİLİK')}
        </text>
        <text x="75" y="73" textAnchor="middle" fontFamily="Baloo 2 Variable, sans-serif" fontWeight="800" fontSize="10" fill={C.red}>
          {t('YALNIZ SEN')}
        </text>
      </g>
    </svg>
  );
}

/** Saksıda açan çiçek: haftanın büyümesi. */
export function Flower({ className = '', style }) {
  const petals = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <svg viewBox="0 0 120 120" {...svgProps(className, style)}>
      <path d="M60 62 C 58 76 62 84 60 92" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" />
      <path d="M60 62 C 58 76 62 84 60 92" fill="none" stroke={C.green} strokeWidth="4" strokeLinecap="round" />
      <path d="M60 82 q16 -16 26 -6 q-12 14 -26 6 z" fill={C.lime} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      {petals.map((a) => (
        <ellipse key={a} cx="60" cy="22" rx="10" ry="15" fill={C.bubble} stroke={INK} strokeWidth="3" transform={`rotate(${a} 60 40)`} />
      ))}
      <circle cx="60" cy="40" r="13" fill={C.sun} stroke={INK} strokeWidth="3" />
      <circle cx="56" cy="38" r="2" fill={INK} />
      <circle cx="64" cy="38" r="2" fill={INK} />
      <path d="M32 92 h56 l-7 24 h-42 z" fill={C.tangerine} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <rect x="28" y="88" width="64" height="10" rx="3" fill={C.red} stroke={INK} strokeWidth="3" />
    </svg>
  );
}

/** Kalem. */
export function Pencil({ className = '', style }) {
  return (
    <svg viewBox="0 0 120 120" {...svgProps(className, style)}>
      <g transform="rotate(35 60 60)">
        <rect x="48" y="4" width="24" height="14" rx="5" fill={C.pink} stroke={INK} strokeWidth="3" />
        <rect x="48" y="16" width="24" height="10" fill={C.lilac} stroke={INK} strokeWidth="3" />
        <rect x="48" y="26" width="24" height="62" fill={C.sun} stroke={INK} strokeWidth="3" />
        <line x1="60" y1="28" x2="60" y2="86" stroke={INK} strokeWidth="2" opacity="0.35" />
        <polygon points="48,88 72,88 60,112" fill={C.cream} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <polygon points="56,104 64,104 60,112" fill={INK} />
      </g>
    </svg>
  );
}

/** Haftaya göre değişen küçük köşe süsü. */
export function WeekMotif({ n, color, className = '' }) {
  const k = n % 5;
  if (k === 1) return <Star color={color} className={className} />;
  if (k === 2) return <Squiggle color={color} className={className} />;
  if (k === 3) return <Sparkle color={color} className={className} />;
  if (k === 4) return <Zigzag color={color} className={className} />;
  return <Burst color={color} points={10} className={className} />;
}
