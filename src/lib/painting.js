// Yolculuk resmi: kullanıcının renklerinden ve yazdıklarından doğan, her yeri dolu,
// boyalı bir tuval. Bilgi grafiği değil; her sabah yazısı resimde bir iz bırakır.
//
//  • Renk: günün rengi       • Boyut: o gün ne kadar yazıldığı
//  • Şekil: o günün teması    • Yer: tuvalin üstünden aşağı kıvrılan yolculuk çizgisi
//  • Zemin: haftaların renkleri suluboya gibi
//  • Sarı yıldızlar: gerçekleşen İlham Randevuları  • Beyaz parıltılar: olumlamalar
import { WEEKS } from '../data/weeks';
import { C, moodColor } from './palette';
import { weekPersonalColor } from './stats';
import { wordCount } from './text';
import { dominantTheme, themeById } from './themes';
import { t } from '../i18n';

export const ART_W = 1080;
export const ART_H = 1350;

const NIGHT = C.night;
const WHITE = '#fffaf0';
const DEFAULT_PALETTE = [C.pink, C.sun, C.sky, C.lime, C.lilac, C.tangerine, C.red, C.green];
const FALLBACK_MOTIFS = ['star', 'blob', 'spiral', 'blob', 'star', 'dots', 'pebbles', 'flower'];

/* ---------- Veri ---------- */

export function paintingModel(data) {
  const days = Object.entries(data.pages)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, p]) => {
      const words = wordCount(p.text);
      if (!words && !p.color) return null;
      return { key, week: p.week, words, color: moodColor(p.color)?.hex || null, theme: words ? dominantTheme(p.text) : null };
    })
    .filter(Boolean);

  const colorCounts = new Map();
  days.forEach((d) => d.color && colorCounts.set(d.color, (colorCounts.get(d.color) || 0) + 1));
  const palette = [...colorCounts.entries()].sort((a, b) => b[1] - a[1]).map(([hex, n]) => ({ hex, n }));

  const themeTotals = {};
  days.forEach((d) => d.theme && (themeTotals[d.theme] = (themeTotals[d.theme] || 0) + 1));

  const variant = Number.isInteger(data.settings.paintingVariant) ? data.settings.paintingVariant : 0;
  const signature = days.map((d) => `${d.key}${d.color || ''}${d.words}${d.theme || ''}`).join('|');

  return {
    name: data.settings.name?.trim() || '',
    year: (data.settings.startedAt || '').slice(0, 4) || String(new Date().getFullYear()),
    days,
    palette,
    weekColors: WEEKS.map((w) => weekPersonalColor(data, w.n).color?.hex || null),
    themeTotals,
    artistDates: Object.values(data.artistDates).filter((a) => a?.done).length,
    affirmations: data.affirmations?.length || 0,
    seed: hashString(`${signature}#${variant}`),
  };
}

/* ---------- Yardımcılar ---------- */

function hashString(str) {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i += 1) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  return h1 >>> 0;
}

function mulberry32(seed) {
  let a = seed || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rgb = (hex) => {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const toHex = (c) => `#${c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;
const mix = (a, b, t) => {
  const x = rgb(a);
  const y = rgb(b);
  return toHex(x.map((v, i) => v + (y[i] - v) * t));
};
const rgba = (hex, a) => {
  const [r, g, b] = rgb(hex);
  return `rgba(${r},${g},${b},${a})`;
};
const lum = (hex) => {
  const [r, g, b] = rgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
};
const dist = (a, b) => {
  const x = rgb(a);
  const y = rgb(b);
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
};

/** Bir renge en çok "çarpan" eşlikçi renk: paletten en uzak olan. */
function partner(hex, pool) {
  let best = lum(hex) > 0.6 ? NIGHT : WHITE;
  let bestD = dist(hex, best) * 0.8;
  for (const c of pool) {
    const d = dist(hex, c);
    if (d > bestD) {
      best = c;
      bestD = d;
    }
  }
  return best;
}

function polyline(ctx, pts, close = false) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  if (close) ctx.closePath();
}

function offsetPts(pts, d) {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const L = Math.hypot(dx, dy) || 1;
    return [p[0] - (dy / L) * d, p[1] + (dx / L) * d];
  });
}

/** Kıllı fırça darbesi: koyu-açık tonlarla üst üste ince çizgiler. */
function brush(ctx, rng, pts, width, hex, alpha = 0.92) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = rgba(hex, alpha);
  ctx.lineWidth = width;
  polyline(ctx, pts);
  ctx.stroke();
  const n = Math.max(6, Math.round(width / 3));
  for (let i = 0; i < n; i += 1) {
    const d = (rng() - 0.5) * width * 0.95;
    const shade = rng() < 0.55 ? mix(hex, WHITE, 0.12 + rng() * 0.4) : mix(hex, NIGHT, 0.06 + rng() * 0.25);
    ctx.strokeStyle = rgba(shade, 0.18 + rng() * 0.5);
    ctx.lineWidth = 0.6 + rng() * (width / n) * 1.6;
    // Kıllar fırçanın tamamını değil, rastgele bir bölümünü boyar
    const a = Math.floor(rng() * pts.length * 0.3);
    const b = pts.length - Math.floor(rng() * pts.length * 0.3);
    polyline(ctx, offsetPts(pts, d).slice(a, Math.max(a + 2, b)));
    ctx.stroke();
  }
}

/** Catmull-Rom eğrisiyle yumuşak yol. */
function spline(points, per = 24) {
  const out = [];
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    for (let j = 0; j < per; j += 1) {
      const t = j / per;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push(
        [0, 1].map(
          (k) =>
            0.5 *
            (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3),
        ),
      );
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

/** Yol üzerinde eşit aralıklı noktalar. */
function along(pts, spacing) {
  const out = [];
  let carry = 0; // son noktadan beri gidilen yol
  for (let i = 1; i < pts.length; i += 1) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const seg = Math.hypot(x1 - x0, y1 - y0);
    if (!seg) continue;
    let d = spacing - carry;
    while (d <= seg) {
      out.push([x0 + ((x1 - x0) * d) / seg, y0 + ((y1 - y0) * d) / seg]);
      d += spacing;
    }
    carry = seg - (d - spacing);
  }
  return out;
}

function dotsAlong(ctx, pts, spacing, r, color, close = false) {
  const path = close ? [...pts, pts[0]] : pts;
  ctx.fillStyle = color;
  for (const [x, y] of along(path, spacing)) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function blobPts(cx, cy, r, rng, n = 72) {
  const p1 = rng() * 6.28;
  const p2 = rng() * 6.28;
  const l1 = 2 + Math.floor(rng() * 3);
  const l2 = 4 + Math.floor(rng() * 4);
  const a1 = 0.06 + rng() * 0.12;
  const a2 = 0.03 + rng() * 0.06;
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 + a1 * Math.sin(a * l1 + p1) + a2 * Math.sin(a * l2 + p2));
    return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
  });
}

function starPts(cx, cy, R, rng, n, innerK = 0.42, rot = rng() * 6.28) {
  return Array.from({ length: n * 2 }, (_, i) => {
    const rr = i % 2 ? R * (innerK + rng() * 0.1) : R * (0.82 + rng() * 0.3);
    const a = rot + (i * Math.PI) / n;
    return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
  });
}

/** Fırça izli boya lekesi: şeklin içine kırpılmış, yön değiştiren darbeler. */
function paintPatch(ctx, rng, pts, hex, alpha = 1) {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  ctx.save();
  ctx.globalAlpha = alpha;
  polyline(ctx, pts, true);
  ctx.clip();
  ctx.fillStyle = hex;
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  const ang = rng() * Math.PI;
  const strokes = Math.min(70, 12 + ((x1 - x0) * (y1 - y0)) / 2500);
  ctx.lineCap = 'round';
  for (let i = 0; i < strokes; i += 1) {
    const x = x0 + rng() * (x1 - x0);
    const y = y0 + rng() * (y1 - y0);
    const len = 20 + rng() * 90;
    const a = ang + (rng() - 0.5) * 0.7;
    ctx.strokeStyle = rgba(rng() < 0.55 ? mix(hex, WHITE, 0.15 + rng() * 0.35) : mix(hex, NIGHT, 0.08 + rng() * 0.2), 0.2 + rng() * 0.4);
    ctx.lineWidth = 2 + rng() * 9;
    ctx.beginPath();
    ctx.moveTo(x - Math.cos(a) * len, y - Math.sin(a) * len);
    ctx.quadraticCurveTo(x + (rng() - 0.5) * 30, y + (rng() - 0.5) * 30, x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
  }
  ctx.restore();
}

function softFill(ctx, cx, cy, r, hex) {
  const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.05, cx, cy, r * 1.05);
  g.addColorStop(0, mix(hex, WHITE, 0.45));
  g.addColorStop(0.55, hex);
  g.addColorStop(1, mix(hex, NIGHT, 0.18));
  return g;
}

function glow(ctx, cx, cy, r, hex, a = 0.5) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, rgba(hex, a));
  g.addColorStop(1, rgba(hex, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}

function sparkle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const rr = i % 2 ? r * 0.22 : r;
    const a = -Math.PI / 2 + (i * Math.PI) / 4;
    ctx.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a));
  }
  ctx.closePath();
  ctx.fill();
}

/* ---------- Günlerin izleri (motifler) ---------- */

const MOTIFS = {
  star(ctx, rng, x, y, R, hex, acc) {
    glow(ctx, x, y, R * 1.5, hex, 0.35);
    const pts = starPts(x, y, R, rng, 6 + Math.floor(rng() * 5));
    polyline(ctx, pts, true);
    ctx.fillStyle = softFill(ctx, x, y, R, hex);
    ctx.fill();
    dotsAlong(ctx, pts, Math.max(6, R * 0.13), Math.max(1.6, R * 0.035), acc, true);
    glow(ctx, x, y, R * 0.35, WHITE, 0.8);
  },

  blob(ctx, rng, x, y, R, hex, acc) {
    const pts = blobPts(x, y, R * 0.85, rng);
    polyline(ctx, pts, true);
    ctx.fillStyle = softFill(ctx, x, y, R, hex);
    ctx.fill();
    ctx.strokeStyle = rgba(acc, 0.95);
    ctx.lineWidth = Math.max(2.5, R * 0.07);
    polyline(ctx, blobPts(x, y, R * 0.58, rng), true);
    ctx.stroke();
    if (rng() < 0.5) {
      ctx.fillStyle = acc;
      ctx.beginPath();
      ctx.arc(x, y, R * 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  spiral(ctx, rng, x, y, R, hex, acc) {
    const turns = 2 + rng() * 1.2;
    const rot = rng() * 6.28;
    const dir = rng() < 0.5 ? 1 : -1;
    const pts = Array.from({ length: 140 }, (_, i) => {
      const t = i / 139;
      const th = rot + dir * t * turns * Math.PI * 2;
      const r = R * (0.08 + 0.92 * t);
      return [x + r * Math.cos(th), y + r * Math.sin(th)];
    });
    brush(ctx, rng, pts, R * 0.3, hex);
    ctx.strokeStyle = rgba(acc, 0.9);
    ctx.lineWidth = Math.max(2, R * 0.05);
    polyline(ctx, pts);
    ctx.stroke();
  },

  wave(ctx, rng, x, y, R, hex, acc) {
    const ang = (rng() - 0.5) * 0.9;
    const len = R * 3.2;
    const pts = Array.from({ length: 70 }, (_, i) => {
      const t = i / 69;
      const lx = (t - 0.5) * len;
      const ly = Math.sin(t * Math.PI * 3 + rng() * 0.2) * R * 0.32;
      return [x + lx * Math.cos(ang) - ly * Math.sin(ang), y + lx * Math.sin(ang) + ly * Math.cos(ang)];
    });
    brush(ctx, rng, pts, R * 0.42, hex);
    dotsAlong(ctx, offsetPts(pts, -R * 0.38), Math.max(7, R * 0.16), Math.max(1.8, R * 0.04), acc);
    dotsAlong(ctx, offsetPts(pts, R * 0.38), Math.max(9, R * 0.2), Math.max(1.4, R * 0.03), WHITE);
  },

  flower(ctx, rng, x, y, R, hex, acc) {
    const k = 5 + Math.floor(rng() * 3);
    const rot = rng() * 6.28;
    for (let i = 0; i < k; i += 1) {
      const a = rot + (i / k) * Math.PI * 2;
      ctx.save();
      ctx.translate(x + Math.cos(a) * R * 0.5, y + Math.sin(a) * R * 0.5);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, 0, R * 0.46, R * 0.3, 0, 0, Math.PI * 2);
      ctx.fillStyle = softFill(ctx, 0, 0, R * 0.46, hex);
      ctx.fill();
      ctx.strokeStyle = rgba(mix(hex, NIGHT, 0.3), 0.7);
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = acc;
    ctx.beginPath();
    ctx.arc(x, y, R * 0.28, 0, Math.PI * 2);
    ctx.fill();
    dotsAlong(ctx, blobPts(x, y, R * 0.2, rng, 24), Math.max(5, R * 0.09), Math.max(1.4, R * 0.03), WHITE, true);
  },

  heart(ctx, rng, x, y, R, hex, acc) {
    const s = R / 17;
    const tilt = (rng() - 0.5) * 0.6;
    const pts = Array.from({ length: 80 }, (_, i) => {
      const t = (i / 80) * Math.PI * 2;
      const hx = 16 * Math.sin(t) ** 3 * s;
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s;
      return [x + hx * Math.cos(tilt) - hy * Math.sin(tilt), y + hx * Math.sin(tilt) + hy * Math.cos(tilt)];
    });
    glow(ctx, x, y, R * 1.4, hex, 0.3);
    polyline(ctx, pts, true);
    ctx.fillStyle = softFill(ctx, x, y, R, hex);
    ctx.fill();
    dotsAlong(ctx, pts, Math.max(6, R * 0.12), Math.max(1.6, R * 0.035), acc, true);
  },

  ladybug(ctx, rng, x, y, R) {
    const r = R * 0.78;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((rng() - 0.5) * 1.6);
    ctx.strokeStyle = NIGHT;
    ctx.lineWidth = Math.max(2, r * 0.06);
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i += 1) {
      for (const side of [-1, 1]) {
        const yy = -r * 0.35 + i * r * 0.45;
        ctx.beginPath();
        ctx.moveTo(side * r * 0.6, yy);
        ctx.lineTo(side * r * 1.15, yy + r * 0.1 * (i - 1));
        ctx.lineTo(side * r * 1.3, yy + r * 0.3);
        ctx.stroke();
      }
    }
    ctx.fillStyle = NIGHT;
    ctx.beginPath();
    ctx.arc(0, -r * 0.95, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.82, r, 0, 0, Math.PI * 2);
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.1, 0, 0, r * 1.1);
    g.addColorStop(0, '#ff6a55');
    g.addColorStop(0.6, '#e3262b');
    g.addColorStop(1, '#a3121a');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = Math.max(1.5, r * 0.04);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(0, r);
    ctx.stroke();
    // Kalp biçimli benekler
    ctx.fillStyle = NIGHT;
    for (const [sx, sy, ss] of [[-0.42, -0.3, 0.2], [0.42, -0.3, 0.2], [-0.45, 0.3, 0.17], [0.45, 0.3, 0.17], [-0.15, 0.68, 0.13], [0.15, 0.68, 0.13]]) {
      const hs = (r * ss) / 16;
      ctx.beginPath();
      for (let i = 0; i < 30; i += 1) {
        const t = (i / 30) * Math.PI * 2;
        ctx.lineTo(sx * r + 16 * Math.sin(t) ** 3 * hs, sy * r - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * hs);
      }
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.35, -r * 0.45, r * 0.18, r * 0.1, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },

  sun(ctx, rng, x, y, R, hex, acc) {
    const n = 12 + Math.floor(rng() * 6);
    const rot = rng() * 6.28;
    for (let i = 0; i < n; i += 1) {
      const a = rot + (i / n) * Math.PI * 2;
      const len = R * (i % 2 ? 0.85 : 1.05);
      const w = (Math.PI / n) * 0.8;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a - w) * R * 0.5, y + Math.sin(a - w) * R * 0.5);
      ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
      ctx.lineTo(x + Math.cos(a + w) * R * 0.5, y + Math.sin(a + w) * R * 0.5);
      ctx.closePath();
      ctx.fillStyle = i % 2 ? acc : mix(hex, WHITE, 0.2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(x, y, R * 0.55, 0, Math.PI * 2);
    ctx.fillStyle = softFill(ctx, x, y, R * 0.55, hex);
    ctx.fill();
    dotsAlong(ctx, blobPts(x, y, R * 0.42, rng, 40), Math.max(6, R * 0.1), Math.max(1.5, R * 0.03), acc, true);
  },

  pebbles(ctx, rng, x, y, R, hex, acc) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((rng() - 0.5) * 1.2);
    const k = 2 + Math.floor(rng() * 2);
    const h = R * 0.5;
    for (let i = 0; i < k; i += 1) {
      const w = R * (1.1 + rng() * 0.6);
      const yy = (i - (k - 1) / 2) * h * 1.25;
      const xx = (rng() - 0.5) * R * 0.5;
      ctx.beginPath();
      ctx.roundRect(xx - w / 2, yy - h / 2, w, h, h / 2);
      ctx.fillStyle = softFill(ctx, xx, yy, w / 2, i % 2 ? mix(hex, WHITE, 0.12) : hex);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(xx - w / 2 + h * 0.22, yy - h / 2 + h * 0.22, w - h * 0.44, h * 0.56, h * 0.28);
      ctx.strokeStyle = rgba(acc, 0.95);
      ctx.lineWidth = Math.max(2, R * 0.05);
      ctx.stroke();
    }
    ctx.restore();
  },

  scribble(ctx, rng, x, y, R, hex) {
    const loops = 3 + Math.floor(rng() * 3);
    const ang = rng() * 6.28;
    const pts = Array.from({ length: 160 }, (_, i) => {
      const t = i / 159;
      const lx = (t - 0.5) * R * 3 + Math.cos(t * loops * Math.PI * 2) * R * 0.26;
      const ly = Math.sin(t * loops * Math.PI * 2) * R * 0.3 + Math.sin(t * 4) * R * 0.35;
      return [x + lx * Math.cos(ang) - ly * Math.sin(ang), y + lx * Math.sin(ang) + ly * Math.cos(ang)];
    });
    glow(ctx, x, y, R * 1.3, hex, 0.35);
    ctx.lineCap = 'round';
    ctx.strokeStyle = rgba(mix(hex, NIGHT, 0.55), 0.85);
    ctx.lineWidth = Math.max(2.5, R * 0.06);
    polyline(ctx, pts);
    ctx.stroke();
  },

  dots(ctx, rng, x, y, R, hex, acc) {
    const cols = 3 + Math.floor(rng() * 2);
    const rows = 3 + Math.floor(rng() * 3);
    const gap = R * 0.34;
    const r = R * 0.12;
    const rot = (rng() - 0.5) * 0.8;
    for (let i = 0; i < cols; i += 1) {
      for (let j = 0; j < rows; j += 1) {
        const lx = (i - (cols - 1) / 2) * gap;
        const ly = (j - (rows - 1) / 2) * gap;
        const px = x + lx * Math.cos(rot) - ly * Math.sin(rot);
        const py = y + lx * Math.sin(rot) + ly * Math.cos(rot);
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        if ((i + j) % 3 === 0) {
          ctx.strokeStyle = acc;
          ctx.lineWidth = Math.max(1.5, r * 0.35);
          ctx.stroke();
        } else {
          ctx.fillStyle = (i + j) % 2 ? hex : mix(hex, WHITE, 0.3);
          ctx.fill();
        }
      }
    }
  },
};

/* ---------- Çizim ---------- */

let grainCanvas = null;
function grain() {
  if (grainCanvas) return grainCanvas;
  const size = 256;
  grainCanvas = document.createElement('canvas');
  grainCanvas.width = size;
  grainCanvas.height = size;
  const g = grainCanvas.getContext('2d');
  const img = g.createImageData(size, size);
  const rnd = mulberry32(11);
  for (let i = 0; i < img.data.length; i += 4) {
    const r = rnd();
    const light = r > 0.82;
    img.data[i] = light ? 255 : 27;
    img.data[i + 1] = light ? 250 : 21;
    img.data[i + 2] = light ? 240 : 48;
    img.data[i + 3] = light ? Math.round((r - 0.82) * 260) : r < 0.35 ? Math.round(r * 60) : 0;
  }
  g.putImageData(img, 0, 0);
  return grainCanvas;
}

async function fontsReady() {
  if (!document.fonts?.load) return;
  await Promise.all([
    document.fonts.load('700 48px "Caveat Variable"', 'ĞÜŞİÖÇğüşıöç'),
    document.fonts.load('700 18px "Bricolage Grotesque Variable"', 'ĞÜŞİÖÇğüşıöç'),
  ]).catch(() => {});
}

export async function drawPainting(canvas, model, scale = 1) {
  await fontsReady();
  const W = ART_W;
  const H = ART_H;
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const rng = mulberry32(model.seed);
  const R = (a, b) => a + rng() * (b - a);

  // Kullanıcının renkleri, seçilme sıklığıyla ağırlıklı
  const own = model.palette.map((p) => p.hex);
  const pool = own.length ? own : DEFAULT_PALETTE;
  const weighted = model.palette.length ? model.palette.flatMap((p) => Array(Math.min(8, p.n)).fill(p.hex)) : DEFAULT_PALETTE;
  const pick = () => weighted[Math.floor(rng() * weighted.length)];
  const weekHex = (i) => model.weekColors[i] || pool[i % pool.length];
  const dominant = own[0] || C.pink;
  const filled = model.days.length > 0;

  // 1) Zemin: baskın renk + haftaların suluboya lekeleri
  ctx.fillStyle = dominant;
  ctx.fillRect(0, 0, W, H);
  for (let pass = 0; pass < 2; pass += 1) {
    for (let i = 0; i < 12; i += 1) {
      const gx = (i % 3) + 0.5;
      const gy = Math.floor(i / 3) + 0.5;
      const cx = (gx / 3) * W + R(-140, 140);
      const cy = (gy / 4) * H + R(-130, 130);
      const hex = pass === 0 ? weekHex(i) : pick();
      glow(ctx, cx, cy, R(260, 460), hex, pass === 0 ? 1 : 0.6);
    }
  }
  for (let i = 0; i < 22; i += 1) glow(ctx, R(0, W), R(0, H), R(80, 240), pick(), R(0.3, 0.65));
  // Akrilik gibi fırça izli büyük boya lekeleri
  for (let i = 0; i < 16; i += 1) {
    const hex = rng() < 0.5 ? weekHex(Math.floor(rng() * 12)) : pick();
    paintPatch(ctx, rng, blobPts(R(0, W), R(0, H), R(70, 190), rng), hex, R(0.55, 0.9));
  }

  // 2) Akış alanı boyunca kuru fırça dokusu
  const f1 = R(0, 6);
  const f2 = R(0, 6);
  const flow = (x, y) => Math.sin(x * 0.0042 + f1) * 1.5 + Math.cos(y * 0.0051 + f2) * 1.5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 2600; i += 1) {
    let x = R(-20, W + 20);
    let y = R(-20, H + 20);
    const hex = rng() < 0.18 ? WHITE : pick();
    ctx.strokeStyle = rgba(rng() < 0.5 ? mix(hex, WHITE, 0.2) : hex, R(0.15, 0.45));
    ctx.lineWidth = R(1.5, 10);
    ctx.beginPath();
    ctx.moveTo(x, y);
    const steps = 4 + Math.floor(rng() * 10);
    for (let s = 0; s < steps; s += 1) {
      const a = flow(x, y);
      x += Math.cos(a) * 6;
      y += Math.sin(a) * 6;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // 3) Büyük kompozisyon: kurdeleler, büyük yıldız ve sarmallar
  const ribbons = filled ? 4 + Math.floor(rng() * 3) : 3;
  for (let i = 0; i < ribbons; i += 1) {
    const pts = spline(
      Array.from({ length: 5 }, (_, k) => [(-0.1 + (k / 4) * 1.2) * W + R(-80, 80), R(0.05, 0.95) * H]),
      30,
    );
    const hex = weekHex(Math.floor(rng() * 12));
    brush(ctx, rng, pts, R(46, 92), hex, 0.85);
    if (rng() < 0.6) dotsAlong(ctx, offsetPts(pts, R(-20, 20)), R(14, 22), R(2.5, 4), partner(hex, pool));
    else {
      ctx.strokeStyle = rgba(partner(hex, pool), 0.85);
      ctx.lineWidth = R(3, 6);
      polyline(ctx, pts);
      ctx.stroke();
    }
  }
  const bigStars = 1 + Math.floor(rng() * 2);
  for (let i = 0; i < bigStars; i += 1) MOTIFS.star(ctx, rng, R(0.15, 0.85) * W, R(0.12, 0.88) * H, R(150, 230), pick(), partner(dominant, pool));
  for (let i = 0; i < 3; i += 1) {
    const hex = pick();
    MOTIFS.spiral(ctx, rng, R(0.05, 0.95) * W, R(0.05, 0.95) * H, R(70, 140), hex, partner(hex, pool));
  }

  // 4) Yolculuk çizgisi: tuvalin üstünden aşağı kıvrılarak iner
  const turns = 6;
  const control = Array.from({ length: turns + 1 }, (_, i) => [
    (i % 2 ? R(0.74, 0.92) : R(0.08, 0.26)) * W,
    (0.07 + (i / turns) * 0.86) * H,
  ]);
  const path = spline(control, 40);
  if (filled) dotsAlong(ctx, path, 13, 2.6, rgba(WHITE, 0.85));

  // 5) Her gün bir iz
  const n = model.days.length;
  const samples = along(path, 4);
  // Uğur böceği güçlü bir figür; her umut günü çizilirse resmi kaplar. Üç umut gününden biri, en fazla dört tane.
  const LADYBUG_EVERY = 3;
  const LADYBUG_MAX = 4;
  let hopeDays = 0;
  let ladybugs = 0;
  model.days.forEach((d, i) => {
    const idx = Math.min(samples.length - 1, Math.floor(((i + 0.5) / n) * samples.length));
    const [px, py] = samples[idx] || [W / 2, H / 2];
    const [nx, ny] = samples[Math.min(samples.length - 1, idx + 2)] || [px + 1, py];
    const dx = nx - px;
    const dy = ny - py;
    const L = Math.hypot(dx, dy) || 1;
    const off = R(-150, 150);
    const x = px - (dy / L) * off;
    const y = py + (dx / L) * off;
    const hex = d.color || pick();
    const acc = partner(hex, pool);
    let motif = d.theme ? themeById(d.theme).motif : d.words ? FALLBACK_MOTIFS[Math.floor(rng() * FALLBACK_MOTIFS.length)] : 'dots';
    let size = d.words ? Math.max(30, Math.min(100, 26 + Math.sqrt(d.words) * 2.4)) : 24;
    if (motif === 'ladybug') {
      hopeDays += 1;
      if (ladybugs < LADYBUG_MAX && (hopeDays - 1) % LADYBUG_EVERY === 0) {
        ladybugs += 1;
        size *= 0.72;
      } else motif = 'dots'; // diğer umut günleri günün renginde küçük bir nokta deseni bırakır
    }
    MOTIFS[motif](ctx, rng, x, y, size, hex, acc);
  });

  // Bütünleştiren fırça katmanı: izleri tuvale "boyanmış" gibi oturtur
  for (let i = 0; i < 900; i += 1) {
    let x = R(0, W);
    let y = R(0, H);
    ctx.strokeStyle = rgba(rng() < 0.6 ? WHITE : NIGHT, R(0.04, 0.14));
    ctx.lineWidth = R(1, 5);
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 0; k < 6; k += 1) {
      const a = flow(x, y);
      x += Math.cos(a) * 7;
      y += Math.sin(a) * 7;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // 6) Dolgu desenleri: nokta sıraları ve halka zincirleri
  const fillers = filled ? 10 + Math.floor(n / 5) : 6;
  for (let i = 0; i < fillers; i += 1) {
    const x0 = R(0, W);
    const y0 = R(0, H);
    const ang = R(0, 6.28);
    const len = R(80, 220);
    const hex = rng() < 0.4 ? WHITE : pick();
    const pts = Array.from({ length: 30 }, (_, k) => {
      const t = k / 29;
      return [x0 + Math.cos(ang) * len * t + Math.sin(t * 6) * 10, y0 + Math.sin(ang) * len * t + Math.cos(t * 6) * 10];
    });
    if (rng() < 0.55) dotsAlong(ctx, pts, R(12, 20), R(3, 6), rgba(hex, 0.9));
    else {
      ctx.strokeStyle = rgba(hex, 0.9);
      ctx.lineWidth = R(2, 3.5);
      for (const [x, y] of along(pts, R(18, 26))) {
        ctx.beginPath();
        ctx.ellipse(x, y, R(6, 9), R(8, 12), ang, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  // 7) Randevular sarı yıldız, olumlamalar beyaz parıltı
  for (let i = 0; i < model.artistDates; i += 1) {
    const x = R(40, W - 40);
    const y = R(40, H - 40);
    const s = R(20, 34);
    glow(ctx, x, y, s * 2, C.sun, 0.45);
    polyline(ctx, starPts(x, y, s, rng, 5, 0.48), true);
    ctx.fillStyle = softFill(ctx, x, y, s, C.sun);
    ctx.fill();
    ctx.strokeStyle = rgba(C.tangerine, 0.9);
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  const sparkles = 24 + model.affirmations * 5;
  for (let i = 0; i < sparkles; i += 1) sparkle(ctx, R(0, W), R(0, H), R(5, i < model.affirmations * 5 ? 18 : 11), rgba(WHITE, R(0.7, 1)));

  // 8) Tebeşir beneklenmesi ve gren
  for (let i = 0; i < 2600; i += 1) {
    ctx.fillStyle = rgba(WHITE, R(0.12, 0.6));
    ctx.beginPath();
    ctx.arc(R(0, W), R(0, H), R(0.5, 1.9), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = ctx.createPattern(grain(), 'repeat');
  ctx.fillRect(0, 0, W, H);

  // 9) İmza etiketi
  const label = model.name || t('Sanatçı Defteri');
  ctx.save();
  ctx.translate(W - 44, H - 42);
  ctx.rotate(-0.035);
  ctx.font = '700 46px "Caveat Variable", cursive';
  const tw = ctx.measureText(label).width;
  const sub = `${t('12 haftalık yolculuk')} · ${model.year}`;
  ctx.font = '700 16px "Bricolage Grotesque Variable", sans-serif';
  const sw = ctx.measureText(sub).width;
  const bw = Math.max(tw, sw) + 40;
  ctx.fillStyle = rgba(NIGHT, 0.9);
  ctx.beginPath();
  ctx.roundRect(-bw + 5, -86 + 5, bw, 92, 16);
  ctx.fill();
  ctx.fillStyle = WHITE;
  ctx.beginPath();
  ctx.roundRect(-bw, -86, bw, 92, 16);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = NIGHT;
  ctx.stroke();
  ctx.fillStyle = NIGHT;
  ctx.textAlign = 'right';
  ctx.font = '700 46px "Caveat Variable", cursive';
  ctx.fillText(label, -20, -38);
  ctx.font = '700 16px "Bricolage Grotesque Variable", sans-serif';
  ctx.fillStyle = '#3b3352';
  ctx.fillText(sub, -20, -14);
  ctx.restore();
}
