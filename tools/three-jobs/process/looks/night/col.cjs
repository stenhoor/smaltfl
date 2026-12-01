// col.cjs: the colour arithmetic the night look's builder and its contrast check use (plain Node, no dependency).
//
//   const c = require('./col.cjs');
//   c.parse('oklch(.2 .034 265)')  -> [r, g, b] in 0..255 (with .alpha, 1 unless the colour says otherwise)
//   c.hex([r, g, b])               -> '#rrggbb'
//   c.oklchToRgb(L, C, H)          -> [r, g, b], chroma clamped into sRGB along constant L and H
//   c.over(fg, alpha, bg)          -> fg laid over bg at alpha (each a colour string or an [r, g, b])
//   c.contrast(a, b)               -> the WCAG 2 contrast ratio
//   c.de76(a, b), c.de2000(a, b)   -> CIELAB colour differences (D65)
//   c.oklabDistance(a, b)          -> the OKLab distance, times 100
//   c.tokens(css)                  -> { light, dark }: the custom properties of look.src.css's two token blocks, as text
//   c.resolve(value, tokens, under)-> a token's colour as an opaque [r, g, b], var() resolved, laid over `under`
//
// OKLab is Björn Ottosson's (2020), sRGB is IEC 61966-2-1, the WCAG ratio is WCAG 2.2's; the code is the same as
// palettes.cjs's, which is checked against the present look's hand-picked values.
'use strict';

function oklabToLin(L, a, b) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
}
function linToOklab([r, g, b]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s];
}
const lchToLin = (L, C, H) => oklabToLin(L, C * Math.cos(H * Math.PI / 180), C * Math.sin(H * Math.PI / 180));
const inGamut = (lin) => lin.every((v) => v >= -1e-5 && v <= 1 + 1e-5);
const enc = (v) => { v = Math.min(1, Math.max(0, v)); return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055; };
const dec = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const linOf = (rgb) => rgb.map((v) => dec(v / 255));

/** An OKLCH colour as 8-bit sRGB, its chroma clamped into the gamut along constant lightness and hue (bisection). */
function oklchToRgb(L, C, H) {
  let c = C;
  if (!inGamut(lchToLin(L, C, H))) {
    let lo = 0, hi = C;
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (inGamut(lchToLin(L, m, H))) lo = m; else hi = m; }
    c = lo;
  }
  return lchToLin(L, c, H).map((v) => Math.round(enc(v) * 255));
}
function rgbToOklch(rgb) {
  const [L, a, b] = linToOklab(linOf(rgb));
  return { L, C: Math.hypot(a, b), H: (Math.atan2(b, a) * 180 / Math.PI + 360) % 360 };
}

const withAlpha = (rgb, a) => { const out = rgb.slice(0, 3); out.alpha = a == null ? 1 : a; return out; };
const num = (s, pct) => (/%$/.test(s) ? parseFloat(s) / 100 * pct : parseFloat(s));

/** A colour as written in CSS (#rgb, #rrggbb, rgb(), oklch(), with or without an alpha), or an [r, g, b]. */
function parse(x) {
  if (Array.isArray(x)) return withAlpha(x, x.alpha);
  const s = String(x).trim().toLowerCase();
  let m;
  if ((m = /^#([0-9a-f]{3,8})$/.exec(s))) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = h.split('').map((ch) => ch + ch).join('');
    const rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
    return withAlpha(rgb, h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1);
  }
  if ((m = /^rgba?\(([^)]*)\)$/.exec(s))) {
    const [body, a] = m[1].split('/');
    const p = body.trim().split(/[\s,]+/).filter(Boolean);
    return withAlpha(p.slice(0, 3).map((v) => Math.round(num(v, 255))), a != null ? num(a.trim(), 1) : (p[3] != null ? num(p[3], 1) : 1));
  }
  if ((m = /^oklch\(([^)]*)\)$/.exec(s))) {
    const [body, a] = m[1].split('/');
    const [L, C, H] = body.trim().split(/\s+/);
    return withAlpha(oklchToRgb(num(L, 1), num(C, 0.4), parseFloat(H)), a != null ? num(a.trim(), 1) : 1);
  }
  if (s === 'transparent') return withAlpha([0, 0, 0], 0);
  if (s === 'white') return withAlpha([255, 255, 255], 1);
  if (s === 'black') return withAlpha([0, 0, 0], 1);
  throw new Error('col.cjs cannot read the colour ' + JSON.stringify(x));
}

const hex = (x) => '#' + parse(x).map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

/** fg laid over bg at alpha (bg opaque). */
function over(fg, alpha, bg) {
  const f = parse(fg), b = parse(bg);
  return withAlpha(f.map((v, i) => Math.round(v * alpha + b[i] * (1 - alpha))), 1);
}

const lum = (rgb) => { const [r, g, b] = linOf(parse(rgb)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
function contrast(a, b) { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }

// CIELAB (D65) for the two classic differences
function lab(x) {
  const [r, g, b] = linOf(parse(x));
  const X = (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047, Y = 0.2126729 * r + 0.7151522 * g + 0.0721750 * b, Z = (0.0193339 * r + 0.1191920 * g + 0.9503041 * b) / 1.08883;
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  const fx = f(X), fy = f(Y), fz = f(Z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
function de76(a, b) { const p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); }
/** CIEDE2000 (Sharma, Wu and Dalal 2005), kL = kC = kH = 1. */
function de2000(a, b) {
  const [L1, a1, b1] = lab(a), [L2, a2, b2] = lab(b);
  const rad = Math.PI / 180, C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2), Cm = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)));
  const a1p = (1 + G) * a1, a2p = (1 + G) * a2, C1p = Math.hypot(a1p, b1), C2p = Math.hypot(a2p, b2);
  const h = (x, y) => (x === 0 && y === 0 ? 0 : (Math.atan2(y, x) / rad + 360) % 360);
  const h1p = h(a1p, b1), h2p = h(a2p, b2);
  const dLp = L2 - L1, dCp = C2p - C1p;
  let dhp = 0;
  if (C1p * C2p !== 0) { dhp = h2p - h1p; if (dhp > 180) dhp -= 360; else if (dhp < -180) dhp += 360; }
  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin(dhp * rad / 2);
  const Lpm = (L1 + L2) / 2, Cpm = (C1p + C2p) / 2;
  let hpm = h1p + h2p;
  if (C1p * C2p !== 0) { if (Math.abs(h1p - h2p) > 180) hpm += h1p + h2p < 360 ? 360 : -360; hpm /= 2; }
  const T = 1 - 0.17 * Math.cos((hpm - 30) * rad) + 0.24 * Math.cos(2 * hpm * rad) + 0.32 * Math.cos((3 * hpm + 6) * rad) - 0.2 * Math.cos((4 * hpm - 63) * rad);
  const dTheta = 30 * Math.exp(-(((hpm - 275) / 25) ** 2));
  const RC = 2 * Math.sqrt(Cpm ** 7 / (Cpm ** 7 + 25 ** 7));
  const SL = 1 + (0.015 * (Lpm - 50) ** 2) / Math.sqrt(20 + (Lpm - 50) ** 2), SC = 1 + 0.045 * Cpm, SH = 1 + 0.015 * Cpm * T;
  const RT = -Math.sin(2 * dTheta * rad) * RC;
  return Math.sqrt((dLp / SL) ** 2 + (dCp / SC) ** 2 + (dHp / SH) ** 2 + RT * (dCp / SC) * (dHp / SH));
}
function oklabDistance(a, b) { const x = linToOklab(linOf(parse(a))), y = linToOklab(linOf(parse(b))); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) * 100; }

// ─────────────────────────────────────────────────────────────────────────────── the look's token blocks ────
/** The custom properties of look.src.css's first light block (`:root[data-look="night"] { ... }`) and its dark block
 *  (`/*@dark*\/ { ... } /*@end*\/`), as raw text. Comments are dropped. */
function tokens(css) {
  const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');
  const read = (body) => {
    const out = {};
    const re = /(--[\w-]+)\s*:\s*([^;]+);/g; let m;
    while ((m = re.exec(strip(body)))) out[m[1]] = m[2].trim().replace(/\s+/g, ' ');
    return out;
  };
  const light = /:root\[data-look="night"\]\s*\{([\s\S]*?)\n\}/.exec(css);
  const dark = /\/\*@dark\*\/\s*\{([\s\S]*?)\}\s*\/\*@end\*\//.exec(css);
  if (!light || !dark) throw new Error('col.cjs: the look\'s two token blocks were not found');
  const L = read(light[1]);
  return { light: L, dark: Object.assign({}, L, read(dark[1])) };
}
/** The colour functions in a value, in order (a gradient's stops, a shadow's colours), var() resolved first. */
function colours(value, toks, depth) {
  let v = String(value);
  for (let i = 0; i < 8 && /var\(/.test(v); i++) v = v.replace(/var\((--[\w-]+)(?:\s*,\s*([^()]*))?\)/g, (all, name, fb) => (toks[name] != null ? toks[name] : (fb || '')));
  return v.match(/#[0-9a-fA-F]{3,8}\b|rgba?\([^()]*\)|oklch\([^()]*\)/g) || [];
}
/** A token's first colour (or the stop asked for: 0 the first, -1 the last), laid over `under` where it is not opaque. */
function resolve(value, toks, under, stop) {
  const list = colours(value, toks);
  if (!list.length) throw new Error('col.cjs: no colour in ' + JSON.stringify(value));
  const pick = parse(list[stop === -1 ? list.length - 1 : (stop || 0)]);
  if (pick.alpha >= 1 || under == null) return withAlpha(pick, 1);
  return over(pick, pick.alpha, under);
}

module.exports = { parse, hex, oklchToRgb, rgbToOklch, over, contrast, lum, de76, de2000, oklabDistance, tokens, colours, resolve };
