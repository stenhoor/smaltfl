#!/usr/bin/env node
// palettes.cjs: themes of the night look, written by one rule (plain Node, no dependency).
//
//   node process/looks/night/palettes.cjs [--check] [--table FILE] [--only NAME,NAME]
//
// Reads palettes.json beside it: a theme is its name, the ground's hue and chroma for dark and light (and the light
// behind the rail and the frame), its action hue ("do this") and its "where you are" hue. For each theme it
//   1. builds every token of the look's two token blocks (look.src.css, light and dark) from a fixed lightness ladder:
//      grounds, raised surfaces, lines, text and muted text tinted toward the ground; the hairlines, tints, shadows,
//      the panel's top light and the ground's gradients in the ground's own hue; the data ink, the band, the button,
//      the link and the cerulean from the theme's two accent hues; rose, amber and green at their fixed hue;
//   2. converts OKLCH to sRGB, clamping chroma into the gamut along constant lightness and hue (bisection);
//   3. checks the rule: no chromatic role (C > .06) within 35 degrees of rose 355, amber 80 or green 155; the ground's
//      chroma under its caps (dark .036, light .02, a warm ground .015, never olive 90-110); the written grounds on the
//      ladder; WCAG 2 contrast for every role pair that matters, and APCA Lc for body text (APCA-W3 0.0.98G-4g, the
//      published constants, tested below against the published examples before it is used);
//   4. simulates protanopia and deuteranopia (Machado, Oliveira and Fernandes 2009, severity 1.0, applied in linear
//      sRGB) and says how far apart the three states stay on each theme's panel;
//   5. writes app/tries/pal-<name>/try.css (the tokens, light, then dark twice as the look's builder writes its dark
//      blocks: under prefers-color-scheme dark with light not forced, and under data-theme="dark") and an empty
//      try.js, for every theme but the present one ("cobalt", which only gets its table).
// --check writes nothing. --table FILE also writes the contrast tables as Markdown to FILE.
'use strict';
const fs = require('node:fs'), path = require('node:path');
const here = __dirname, appDir = path.join(here, '../../../app');
const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); return i < 0 ? null : args.splice(i, 2)[1]; };
const tableFile = flag('--table'), only = flag('--only'), checkOnly = args.includes('--check');
const spec = JSON.parse(fs.readFileSync(path.join(here, 'palettes.json'), 'utf8'));

// ───────────────────────────────────────────────────────────────────────────────────────── colour maths ────
// OKLab (Björn Ottosson, 2020), sRGB (IEC 61966-2-1).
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
/** Chroma clamped into sRGB along constant L and H. Returns { L, C, H, clamped }. */
function clampLch(L, C, H) {
  if (inGamut(lchToLin(L, C, H))) return { L, C, H, clamped: false };
  let lo = 0, hi = C;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (inGamut(lchToLin(L, m, H))) lo = m; else hi = m; }
  return { L, C: lo, H, clamped: true };
}
const enc = (v) => { v = Math.min(1, Math.max(0, v)); return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055; };
const dec = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
/** An OKLCH colour as 8-bit sRGB, after the gamut clamp. */
function rgbOf(L, C, H) { const k = clampLch(L, C, H); return lchToLin(k.L, k.C, k.H).map((v) => Math.round(enc(v) * 255)); }
const hexOf = (rgb) => '#' + rgb.map((v) => v.toString(16).padStart(2, '0')).join('');
const parseHex = (h) => { h = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const linOf = (rgb) => rgb.map((v) => dec(v / 255));
function lchOfRgb(rgb) { const [L, a, b] = linToOklab(linOf(rgb)); return { L, C: Math.hypot(a, b), H: (Math.atan2(b, a) * 180 / Math.PI + 360) % 360 }; }
const over = (fg, alpha, bg) => fg.map((v, i) => Math.round(v * alpha + bg[i] * (1 - alpha)));
// WCAG 2 relative luminance and ratio
const lum = (rgb) => { const [r, g, b] = linOf(rgb); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const wcag = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
// APCA-W3 0.0.98G-4g (Myndex), the published constants. Lc for text on bg; negative is light text on a dark ground.
function apca(txt, bg) {
  const Y = (rgb) => { const [r, g, b] = rgb.map((v) => (v / 255) ** 2.4); let y = 0.2126729 * r + 0.7151522 * g + 0.0721750 * b; if (y < 0.022) y += (0.022 - y) ** 1.414; return y; };
  const yt = Y(txt), yb = Y(bg);
  if (Math.abs(yb - yt) < 0.0005) return 0;
  if (yb > yt) { const s = (yb ** 0.56 - yt ** 0.57) * 1.14; return s < 0.1 ? 0 : (s - 0.027) * 100; }
  const s = (yb ** 0.65 - yt ** 0.62) * 1.14; return s > -0.1 ? 0 : (s + 0.027) * 100;
}
// the published examples of apca-w3's README: #888 on #fff 63.056, #fff on #888 -68.541, #000 on #aaa 58.146, #aaa on #000 -56.24
const APCA_TESTS = [['#888888', '#ffffff', 63.056], ['#ffffff', '#888888', -68.541], ['#000000', '#aaaaaa', 58.146], ['#aaaaaa', '#000000', -56.24]];
const apcaOk = APCA_TESTS.every(([t, b, want]) => Math.abs(apca(parseHex(t), parseHex(b)) - want) < 0.05);
// colour vision deficiency: Machado, Oliveira and Fernandes (2009), severity 1.0, on linear sRGB
const CVD = {
  protanopia: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deuteranopia: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
};
const simulate = (rgb, m) => { const l = linOf(rgb); return m.map((row) => Math.round(enc(row[0] * l[0] + row[1] * l[1] + row[2] * l[2]) * 255)); };
const dE = (a, b) => { const x = linToOklab(linOf(a)), y = linToOklab(linOf(b)); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) * 100; };
const hueGap = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

// ───────────────────────────────────────────────────────────────────────────────────────────── the rule ────
// The ladder: [lightness, the ground's chroma times this]. Every theme but 'high' uses 'standard'.
const LADDER = {
  dark: {
    standard: { bg: [.155, 1], surface: [.2, 1], well: [.18, .94], card: [.18, .94], sunk: [.27, 1.06], panel: [.25, 1.06], float: [.3, 1.18],
      tileTop: [.305, 1.12], tile: [.285, 1.06], line: [.45, 1.06], edge: [.68, 1], muted: [.77, .88], ink2: [.885, .59], ink: [.965, .29] },
    high: { bg: [.115, 1], surface: [.155, 1], well: [.135, .94], card: [.135, .94], sunk: [.235, 1.06], panel: [.205, 1.06], float: [.26, 1.18],
      tileTop: [.265, 1.12], tile: [.245, 1.06], line: [.55, 1.06], edge: [.78, 1], muted: [.86, .7], ink2: [.935, .45], ink: [.985, .2] },
  },
  light: {
    standard: { bg: [.945, 1], surface: [.968, .65], sunk: [.935, 1], well: [.955, .9], line: [.86, 1.2], edge: [.56, 2], muted: [.49, 2.25], ink2: [.36, 2.5], ink: [.2, 2.5], card: [.988, .25] },
    high: { bg: [.93, 1], surface: [.958, .65], sunk: [.915, 1], well: [.945, .9], line: [.74, 1.2], edge: [.42, 2], muted: [.37, 2.25], ink2: [.27, 2.5], ink: [.13, 2.5], card: [.992, .25] },
  },
};
// the states: the present look's own values; the hue stays, the lightness moves only where contrast asks
const STATES = {
  dark: { rose: '#ff86b5', amber: '#e8b866', green: '#67d391' },
  light: { rose: '#a3195b', amber: '#8a5a12', green: '#1d6b3a' },
};

/** A state at its fixed hue, lightness stepped (up in dark, down in light) until it reads 4.5:1 on every ground. */
function stateOn(hex, scheme, grounds, lift) {
  const o = lchOfRgb(parseHex(hex));
  let L = o.L + lift, rgb = rgbOf(L, o.C, o.H), moved = lift !== 0;
  const worst = () => Math.min(...grounds.map((g) => wcag(rgb, g)));
  for (let i = 0; i < 60 && worst() < 4.5; i++) { L += scheme === 'dark' ? 0.005 : -0.005; rgb = rgbOf(L, o.C, o.H); moved = true; }
  return { rgb, L, C: o.C, H: o.H, moved: moved ? (L - o.L).toFixed(3) : '0' };
}
/** The button's lightness: white on it 4.5:1 and it 3:1 on the panel, the most of the smaller of the two. */
function buttonOn(H, C, panel) {
  let best = null;
  for (let L = 0.40; L <= 0.70; L += 0.0025) {
    const rgb = rgbOf(L, C, H), a = wcag([255, 255, 255], rgb), b = wcag(rgb, panel);
    const score = Math.min(a / 4.5, b / 3);
    if (!best || score > best.score) best = { L, rgb, score, onBtn: a, onPanel: b };
  }
  return best;
}

function build(theme) {
  const ladderName = theme.ladder || 'standard', high = ladderName === 'high';
  const T = { dark: {}, light: {} }, R = { dark: {}, light: {} }, problems = [], roles = [];
  const role = (scheme, name, L, C, H) => { const k = clampLch(L, C, H); const rgb = rgbOf(L, C, H); R[scheme][name] = rgb; roles.push({ scheme, name, L, C: k.C, H, clamped: k.clamped }); return rgb; };
  const trip = (rgb) => rgb.join(' ');
  const hx = hexOf;
  const a = (rgb, al) => 'rgb(' + trip(rgb) + ' / ' + al + ')';
  const Ha = theme.action.h, Hw = theme.here.h;

  // ── dark ──
  {
    const g = theme.dark, Hg = g.h, Cg = g.c, lad = LADDER.dark[ladderName], s = 'dark';
    for (const [k, [L, f]] of Object.entries(lad)) role(s, k, L, Cg * f, Hg);
    const D = R.dark;
    const tint = role(s, 'tint', .82, Math.min(.09, Cg * 2.6), Hg);          // hairlines and washes of the ground
    const chartT = role(s, 'chartTint', .87, Math.min(.06, Cg * 1.8), Hg);   // the chart's mid and soft ink
    const chartI = role(s, 'chartInk', .93, Math.min(.035, Cg * 1.05), Hg);  // the chart's ink
    const hi = role(s, 'hiLight', .925, Math.min(.04, Cg * 1.2), Hg);         // the inset light on a raised edge
    const shadow = role(s, 'shadow', .11, Math.min(.045, Cg * 1.3), Hg);      // shadows and the scrim
    const railA = role(s, 'railA', .165, Math.min(.05, Cg * 1.5), Hg), railB = role(s, 'railB', .13, Math.min(.045, Cg * 1.3), Hg);
    const topL = role(s, 'topLight', .77, Math.min(.12, Cg * 3.5), Hg);       // the panel's top light
    const roseTick = role(s, 'roseTick', .7, Math.min(.06, Cg * 1.8), Hg);    // a quiet tick on the rose field
    const glow = role(s, 'glow', .47, g.glow.c, g.glow.h), deep = role(s, 'deep', .27, g.deep.c, g.deep.h);
    const link = role(s, 'link', high ? .84 : .785, .105, Ha);
    const wash = role(s, 'actionWash', .33, .085, Ha), onA = role(s, 'onAction', .17, .045, Ha);
    const btn = buttonOn(Ha, .17, D.panel); R.dark.button = btn.rgb; roles.push({ scheme: s, name: 'button', L: btn.L, C: clampLch(btn.L, .17, Ha).C, H: Ha });
    const btnHi = role(s, 'buttonHi', btn.L + .008, .17, Ha);
    const where = role(s, 'here', high ? .82 : .765, theme.here.c || .11, Hw), bandA = theme.here.band || .1;
    const grounds = [D.bg, D.surface, D.card, D.panel, D.tile];
    const st = {}; for (const k of ['rose', 'amber', 'green']) { st[k] = stateOn(STATES.dark[k], s, grounds, high ? .04 : 0); R.dark[k] = st[k].rgb; }
    const roseField = parseHex('#511f31'); R.dark.roseField = roseField;
    R.dark.band = over(where, bandA, D.card); R.dark.bandRose = over(rgbOf(.47, .15, 10), .6, D.panel);
    T.dark = {
      'color-scheme': 'dark',
      '--bg': hx(D.bg), '--surface': hx(D.surface), '--sunk': hx(D.sunk), '--well': hx(D.well),
      '--line': hx(D.line), '--edge-control': hx(D.edge),
      '--muted': hx(D.muted), '--ink-2': hx(D.ink2), '--ink': hx(D.ink),
      '--action': hx(link), '--action-wash': hx(wash), '--on-action': hx(onA), '--on-action-tint': a(onA, .14),
      '--bad': hx(st.rose.rgb), '--bad-wash': hx(roseField), '--warn': hx(st.amber.rgb), '--warn-wash': hx(rgbOf(.3, .055, 78)), '--ok': hx(st.green.rgb), '--ok-wash': hx(rgbOf(.29, .055, 155)),
      '--ink-rgb': trip(D.ink), '--bad-rgb': trip(st.rose.rgb), '--warn-rgb': trip(st.amber.rgb), '--ok-rgb': trip(st.green.rgb), '--action-rgb': trip(link),
      '--hair': a(tint, .095), '--hair-2': a(tint, .155),
      '--tint-1': a(tint, .045), '--tint-2': a(tint, .075), '--tint-3': a(tint, .115),
      '--raise-bg': hx(D.panel), '--float-bg': hx(D.float),
      '--raise': `inset 0 1px 0 ${a(hi, .07)}, 0 0 0 1px ${a(tint, .1)}, 0 1px 2px ${a(shadow, .4)}, 0 8px 18px -8px ${a(shadow, .6)}`,
      '--float': `inset 0 1px 0 ${a(hi, .08)}, 0 0 0 1px ${a(tint, .15)}, 0 2px 4px ${a(shadow, .4)}, 0 20px 48px -8px ${a(shadow, .75)}`,
      '--btn-shadow': `inset 0 1px 0 rgb(255 255 255 / .22), 0 1px 2px ${a(shadow, .5)}`,
      '--glass': a(D.surface, .86), '--scrim': a(shadow, .62),
      '--dim': high ? '.42' : '.36',
      '--chart-ink': a(chartI, .84), '--chart-mid': a(chartT, .42), '--chart-soft': a(chartT, .14),
      '--chart-grid': a(tint, .08), '--chart-axis': a(tint, .2), '--chart-label': hx(D.muted),
      '--lk-here': hx(where), '--lk-here-mark': hx(where), '--lk-here-rgb': trip(where),
      '--lk-focus': '#ff8a5c',
      '--lk-do': hx(btn.rgb), '--lk-do-hi': hx(btnHi), '--lk-on-do': '#ffffff',
      '--lk-do-shadow': `inset 0 1px 0 rgb(255 255 255 / .24), inset 0 -1px 0 ${a(shadow, .3)}, 0 1px 2px ${a(shadow, .55)}, 0 4px 10px -6px ${a(btn.rgb, .45)}`,
      '--lk-data': a(link, .55), '--lk-data-strong': a(link, .72), '--lk-data-rgb': trip(link),
      '--lk-tile': `linear-gradient(180deg, ${hx(D.tileTop)}, ${hx(D.tile)} 60%)`,
      '--lk-lit': `inset 0 1px 0 ${a(hi, .09)}`,
      '--lk-tile-lift': `inset 0 1px 0 ${a(hi, .1)}, 0 0 0 1px ${a(tint, .06)}, 0 1px 2px ${a(shadow, .4)}, 0 4px 10px -8px ${a(shadow, .6)}`,
      '--lk-tile-hover': `inset 0 1px 0 ${a(hi, .14)}, 0 0 0 1px ${a(tint, .14)}, 0 2px 4px ${a(shadow, .45)}, 0 12px 24px -10px ${a(shadow, .8)}`,
      '--lk-band': a(where, bandA),
      '--lk-rose': hx(roseField),
      '--lk-rose-glow': `radial-gradient(120% 95% at 50% 0%, ${a(st.rose.rgb, .2)}, ${a(st.rose.rgb, .04)} 62%, ${a(st.rose.rgb, 0)} 90%)`,
      '--lk-rose-edge': `inset 0 0 0 1.5px ${hx(st.rose.rgb)}`,
      '--lk-rose-lift': `0 0 0 1px ${a(st.rose.rgb, .06)}, 0 10px 26px -10px ${a(st.rose.rgb, .34)}`, '--lk-rose-tick': hx(roseTick),
      '--lk-tick-glow': `drop-shadow(0 0 3px ${a(st.rose.rgb, .85)})`,
      '--lk-band-rose': 'linear-gradient(180deg, oklch(.47 .15 10 / .6), oklch(.44 .14 10 / .5))',
      '--lk-pill': hx(st.rose.rgb), '--lk-on-pill': '#2b0716',
      '--lk-card': hx(D.card),
      '--lk-panel-top': `linear-gradient(180deg, ${a(topL, .07)}, ${a(topL, 0)} 280px)`,
      '--lk-card-edge': `0 0 0 1px ${a(tint, .085)}, inset 0 1px 0 ${a(hi, .04)}`,
      '--lk-field-light': 'linear-gradient(transparent, transparent)',
      '--lk-panel-lift': `inset 0 1px 0 ${a(hi, .09)}, 0 0 0 1px ${a(tint, .12)}, 0 2px 4px ${a(shadow, .35)}, 0 26px 52px -22px ${a(shadow, .85)}`,
      '--lk-beak-shadow': `drop-shadow(-3px 4px 6px ${a(shadow, .5)})`,
      '--lk-ground': `radial-gradient(780px 560px at 0% -8%, ${a(glow, .62)}, transparent 68%),\n               radial-gradient(1100px 760px at 0% 112%, ${a(deep, .9)}, transparent 70%),\n               radial-gradient(1000px 600px at 100% -10%, ${a(glow, .26)}, transparent 70%),\n               radial-gradient(900px 600px at 100% 110%, ${a(deep, .6)}, transparent 70%)`,
      '--lk-rail': `linear-gradient(180deg, ${a(railA, .42)} 0%, ${a(railB, .62)} 60%, ${a(railB, .56)} 100%)`,
      '--lk-rail-edge': `inset 0 0 0 1px ${a(tint, .07)}, inset 0 1px 0 ${a(hi, .1)}, 0 20px 44px -22px rgb(0 0 0 / .7)`,
      '--lk-pane-light': `radial-gradient(900px 400px at 26% -22%, ${a(glow, .22)}, transparent 70%),\n                   radial-gradient(760px 520px at -8% 112%, ${a(deep, .34)}, transparent 70%)`,
      '--lk-pane-edge': `0 0 0 1px ${a(tint, .09)}, inset 0 1px 0 ${a(hi, .07)}, 0 30px 60px -30px rgb(0 0 0 / .8)`,
      '--lk-wave': hx(link), '--lk-chip': hx(where),
      '--lk-more': a(shadow, .55),
    };
    R.dark.btnInfo = btn; R.dark.states = st;
  }

  // ── light ──
  {
    const g = theme.light, Hg = g.h, Cg = g.c, lad = LADDER.light[ladderName], s = 'light';
    for (const [k, [L, f]] of Object.entries(lad)) role(s, k, L, Cg * f, Hg);
    const P = R.light; P.panel = [255, 255, 255]; P.tile = [255, 255, 255];
    const deepC = Math.min(.13, Cg * 6.5) * (Math.min(...[355, 80, 155].map((x) => hueGap(Hg, x))) < 35 ? .5 : 1);
    const deep = role(s, 'deep', .27, deepC, Hg);                                   // hairlines, tints and shadows
    const glowA = role(s, 'glowA', .78, g.glow.c, g.glow.h), glowB = role(s, 'glowB', .87, g.glow.c * .55, g.glow.h);
    const glass = role(s, 'glass', .985, Cg * .4, Hg), scrim = role(s, 'scrim', .22, deepC, Hg);
    const action = role(s, 'action', high ? .3 : .36, .19, Ha), actionHi = role(s, 'actionHi', high ? .33 : .395, .19, Ha);
    const wash = role(s, 'actionWash', .93, .035, Ha);
    const where = role(s, 'here', high ? .42 : .5, .1, Hw), whereMark = role(s, 'hereMark', high ? .48 : .57, .11, Hw);
    const grounds = [P.bg, P.surface, P.card, P.panel];
    const st = {}; for (const k of ['rose', 'amber', 'green']) { st[k] = stateOn(STATES.light[k], s, grounds, high ? -.05 : 0); R.light[k] = st[k].rgb; }
    const roseField = parseHex('#ffe4ed'); R.light.roseField = roseField;
    R.light.band = over(whereMark, .05, P.card); R.light.button = action; R.light.bandRose = over(rgbOf(.9, .06, 0), .95, P.panel);
    T.light = {
      '--bg': hx(P.bg), '--surface': hx(P.surface), '--sunk': hx(P.sunk), '--well': hx(P.well),
      '--line': hx(P.line), '--edge-control': hx(P.edge),
      '--muted': hx(P.muted), '--ink-2': hx(P.ink2), '--ink': hx(P.ink),
      '--action': hx(action), '--action-wash': hx(wash), '--on-action': '#ffffff', '--on-action-tint': 'rgb(255 255 255 / .16)',
      '--bad': hx(st.rose.rgb), '--bad-wash': hx(roseField), '--warn': hx(st.amber.rgb), '--warn-wash': '#f8eedb', '--ok': hx(st.green.rgb), '--ok-wash': '#e2f0e6',
      '--ink-rgb': trip(P.ink), '--bad-rgb': trip(st.rose.rgb), '--warn-rgb': trip(st.amber.rgb), '--ok-rgb': trip(st.green.rgb), '--action-rgb': trip(action),
      '--hair': a(deep, high ? .14 : .09), '--hair-2': a(deep, high ? .2 : .145),
      '--tint-1': a(deep, .035), '--tint-2': a(deep, .06), '--tint-3': a(deep, .095),
      '--raise-bg': '#ffffff', '--float-bg': '#ffffff',
      '--raise': `0 0 0 1px ${a(deep, .08)}, 0 1px 2px ${a(deep, .06)}, 0 6px 16px -6px ${a(deep, .16)}`,
      '--float': `0 0 0 1px ${a(deep, .09)}, 0 2px 4px ${a(deep, .06)}, 0 18px 40px -10px ${a(deep, .26)}`,
      '--btn-shadow': `inset 0 1px 0 rgb(255 255 255 / .2), 0 1px 2px ${a(deep, .3)}`,
      '--glass': a(glass, .86), '--scrim': a(scrim, .3),
      '--dim': high ? '.56' : '.46',
      '--chart-ink': a(P.ink, .78), '--chart-mid': a(P.ink, .34), '--chart-soft': a(P.ink, .12),
      '--chart-grid': a(deep, .07), '--chart-axis': a(deep, high ? .24 : .16), '--chart-label': hx(P.muted),
      '--lk-here': hx(where), '--lk-here-mark': hx(whereMark), '--lk-here-rgb': trip(whereMark),
      '--lk-focus': hx(action),
      '--lk-do': hx(action), '--lk-do-hi': hx(actionHi), '--lk-on-do': '#ffffff',
      '--lk-do-shadow': `inset 0 1px 0 rgb(255 255 255 / .18), 0 1px 2px ${a(deep, .3)}, 0 8px 18px -8px ${a(action, .6)}`,
      '--lk-data': a(action, .55), '--lk-data-strong': a(action, .55), '--lk-data-rgb': trip(action),
      '--lk-tile': '#ffffff',
      '--lk-lit': 'inset 0 1px 0 rgb(255 255 255 / .9)',
      '--lk-tile-lift': `0 0 0 1px ${a(deep, .085)}, 0 1px 2px ${a(deep, .05)}, 0 4px 10px -8px ${a(deep, .16)}`,
      '--lk-tile-hover': `0 0 0 1px ${a(deep, .1)}, 0 2px 4px ${a(deep, .08)}, 0 12px 24px -10px ${a(deep, .3)}`,
      '--lk-band': a(whereMark, .05),
      '--lk-rose': 'oklch(.885 .066 0)', '--lk-rose-glow': 'radial-gradient(120% 90% at 50% 0%, rgb(255 255 255 / .2), rgb(255 255 255 / 0) 70%)',
      '--lk-rose-edge': `inset 0 0 0 1.5px ${hx(st.rose.rgb)}`,
      '--lk-rose-lift': `0 6px 16px -8px ${a(st.rose.rgb, .35)}`, '--lk-rose-tick': 'rgb(120 30 72 / .75)',
      '--lk-tick-glow': `drop-shadow(0 0 2px ${a(st.rose.rgb, .45)})`,
      '--lk-band-rose': 'linear-gradient(180deg, oklch(.9 .06 0 / .95), oklch(.93 .045 0 / .85))',
      '--lk-pill': hx(st.rose.rgb), '--lk-on-pill': '#ffffff',
      '--lk-card': hx(P.card),
      '--lk-panel-top': 'linear-gradient(180deg, rgb(255 255 255 / 0), rgb(255 255 255 / 0))',
      '--lk-card-edge': `0 0 0 1px ${a(deep, high ? .14 : .08)}`,
      '--lk-field-light': 'linear-gradient(transparent, transparent)',
      '--lk-panel-lift': `0 0 0 1px ${a(deep, high ? .14 : .08)}, 0 1px 2px ${a(deep, .06)}, 0 14px 34px -14px ${a(deep, .28)}`,
      '--lk-beak-shadow': `drop-shadow(-2px 3px 4px ${a(deep, .14)})`,
      '--lk-ground': `radial-gradient(900px 620px at 0% -10%, ${a(glowA, .5)}, transparent 65%),\n               radial-gradient(1100px 700px at 100% 115%, ${a(glowB, .7)}, transparent 62%)`,
      '--lk-rail': 'transparent', '--lk-rail-edge': 'none',
      '--lk-pane-light': `radial-gradient(1000px 420px at 82% -160px, ${a(glowA, .2)}, transparent 70%)`,
      '--lk-pane-edge': `0 0 0 1px ${a(deep, .08)}, 0 1px 2px ${a(deep, .04)}, 0 24px 48px -28px ${a(deep, .3)}`,
      '--lk-wave': hx(action), '--lk-chip': hx(whereMark),
      '--lk-more': a(deep, .12),
    };
    R.light.states = st;
  }

  // ── the rule's checks ──
  const S = spec.states, caps = spec.caps;
  for (const r of roles) {
    if (r.C <= S.chromatic) continue;
    if (['roseField', 'rose', 'amber', 'green'].includes(r.name)) continue;
    for (const [nm, h] of [['rose', S.rose], ['amber', S.amber], ['green', S.green]]) {
      if (hueGap(r.H, h) < S.keepOff) problems.push(`${r.scheme} ${r.name} (C ${r.C.toFixed(3)}, H ${r.H}) within ${S.keepOff} deg of ${nm}`);
    }
  }
  for (const s of ['dark', 'light']) {
    const g = theme[s], cap = s === 'dark' ? caps.dark : caps.light;
    if (g.c > cap) problems.push(`${s} ground chroma ${g.c} over its cap ${cap}`);
    if (g.h > caps.warmFrom && g.h < caps.warmTo && g.c > caps.warm) problems.push(`${s} warm ground chroma ${g.c} over ${caps.warm}`);
    if (g.h >= caps.olive[0] && g.h <= caps.olive[1] && g.c > .006) problems.push(`${s} ground hue ${g.h} is olive`);
    for (const [k, [L]] of Object.entries(LADDER[s][ladderName])) {
      const got = lchOfRgb(R[s][k]).L;
      if (Math.abs(got - L) > .006) problems.push(`${s} ${k} written at L ${got.toFixed(3)}, ladder ${L}`);
    }
  }
  for (const h of [Ha, Hw]) if (h < 190 || h > 325) problems.push(`accent hue ${h} outside the free arc 190 to 325`);
  return { T, R, problems, roles, ladderName };
}

// ─────────────────────────────────────────────────────────────────────────────────────── the tables ────
function tables(theme, R) {
  const lines = [], md = [], fails = [];
  const f = (x) => x.toFixed(2);
  for (const s of ['dark', 'light']) {
    const r = R[s];
    const grounds = s === 'dark' ? { window: r.bg, pane: r.surface, card: r.card, panel: r.panel } : { window: r.bg, pane: r.surface, card: r.card, panel: r.panel };
    const btn = r.button;
    const rows = [
      ['text (ink)', r.ink, 4.5], ['text (ink-2)', r.ink2, 4.5], ['muted text', r.muted, 4.5],
      ['link', s === 'dark' ? r.link : r.action, 4.5], ['where you are', r.here, 4.5],
      ['rose', r.rose, 4.5], ['amber', r.amber, 4.5], ['green', r.green, 4.5],
    ];
    md.push(`\n**${theme.name}, ${s}** (window ${hexOf(r.bg)}, pane ${hexOf(r.surface)}, card ${hexOf(r.card)}, panel ${hexOf(r.panel)})\n`);
    md.push('| role | hex | window | pane | card | panel |'); md.push('|---|---|---|---|---|---|');
    for (const [name, fg, need] of rows) {
      const cells = Object.values(grounds).map((g) => { const v = wcag(fg, g); if (v < need) fails.push(`${theme.name} ${s} ${name} ${f(v)}`); return f(v) + (v < need ? ' FAIL' : ''); });
      md.push(`| ${name} | ${hexOf(fg)} | ${cells.join(' | ')} |`);
    }
    const lab = wcag([255, 255, 255], btn), bp = wcag(btn, r.panel);
    if (lab < 4.5) fails.push(`${theme.name} ${s} button label ${f(lab)}`); if (bp < 3) fails.push(`${theme.name} ${s} button on panel ${f(bp)}`);
    md.push(`| the button's label on the button | #ffffff on ${hexOf(btn)} | ${f(lab)} | | | |`);
    md.push(`| the button on the panel (3:1) | ${hexOf(btn)} | | | | ${f(bp)}${bp < 3 ? ' FAIL' : ''} |`);
    // marks
    const mk = s === 'dark' ? r.here : r.hereMark, onBand = wcag(r.muted, r.band), hereBand = wcag(mk, r.band);
    const rf = wcag(r.rose, r.roseField);
    md.push(`| muted text on the week band | | | | ${f(onBand)} | |`);
    md.push(`| cerulean mark on the week band (3:1) | ${hexOf(mk)} | | | ${f(hereBand)} | |`);
    md.push(`| rose text on the rose field | ${hexOf(r.rose)} on ${hexOf(r.roseField)} | ${f(rf)} | | | |`);
    if (onBand < 4.5) fails.push(`${theme.name} ${s} muted on band ${f(onBand)}`); if (hereBand < 3) fails.push(`${theme.name} ${s} here mark on band ${f(hereBand)}`); if (rf < 4.5) fails.push(`${theme.name} ${s} rose on rose field ${f(rf)}`);
    if (s === 'dark') { const rt = wcag(r.roseTick, r.roseField); md.push(`| quiet tick on the rose field (3:1) | ${hexOf(r.roseTick)} | ${f(rt)} | | | |`); if (rt < 3) fails.push(`${theme.name} dark rose tick ${f(rt)}`);
      const fo = Math.min(...[r.bg, r.surface, r.card, r.panel, r.tile, r.roseField].map((g) => wcag([255, 138, 92], g))); md.push(`| focus ring #ff8a5c, worst ground, the ring drawn outside a control (3:1) | | ${f(fo)} | | | |`); if (fo < 3) fails.push(`${theme.name} dark focus ${f(fo)}`); }
    if (apcaOk) {
      const lc = (fg) => Math.abs(apca(fg, r.panel)).toFixed(1);
      md.push(`| APCA Lc on the panel: ink / ink-2 / muted | | | | | ${lc(r.ink)} / ${lc(r.ink2)} / ${lc(r.muted)} |`);
    }
    // colour vision
    const cv = ['normal', 'deuteranopia', 'protanopia'].map((k) => {
      const sim = (x) => (k === 'normal' ? x : simulate(x, CVD[k]));
      const ro = sim(r.rose), am = sim(r.amber), gr = sim(r.green), pa = sim(r.panel);
      return `${k}: rose-amber ${dE(ro, am).toFixed(0)}, rose-green ${dE(ro, gr).toFixed(0)}, amber-green ${dE(am, gr).toFixed(0)}; on the panel ${f(wcag(ro, pa))} / ${f(wcag(am, pa))} / ${f(wcag(gr, pa))}`;
    });
    md.push(`\nStates apart (OKLab distance x100) and on the panel (rose / amber / green): ${cv.join('. ')}.`);
    lines.push(md.join('\n'));
  }
  return { md: md.join('\n'), fails };
}

// ────────────────────────────────────────────────────────────────────────────────────────── write ────
function cssOf(theme, T) {
  const sel = `:root[data-look="night"][data-try~="pal-${theme.name}"]`;
  const block = (o, ind) => Object.entries(o).map(([k, v]) => `${ind}${k}: ${v};`).join('\n');
  return `/* app/tries/pal-${theme.name}/try.css: the theme "${theme.label}", WRITTEN by process/looks/night/palettes.cjs from
   palettes.json. Do not edit: change the table and run it again (node process/looks/night/palettes.cjs).
   ${theme.idea}
   Ground: dark oklch(L ${theme.dark.c} ${theme.dark.h}), light oklch(L ${theme.light.c} ${theme.light.h}); action hue ${theme.action.h},
   where you are ${theme.here.h}; ladder ${theme.ladder || 'standard'}. Rose, amber and green keep their hue (355, 80, 155).
   Every token of the look's two token blocks is set; light first, dark twice (as the look's builder writes it). */

${sel} {
${block(T.light, '  ')}
}

@media (prefers-color-scheme: dark) {
  ${sel}:not([data-theme="light"]) {
${block(T.dark, '    ')}
  }
}
${sel}[data-theme="dark"] {
${block(T.dark, '  ')}
}
`;
}

console.log('APCA-W3 against its published examples:', APCA_TESTS.map(([t, b, w]) => `${t} on ${b} ${apca(parseHex(t), parseHex(b)).toFixed(3)} (published ${w})`).join('; '), apcaOk ? '-> used' : '-> NOT used (WCAG alone)');
let md = `# Contrast tables of the night look's themes\n\nWritten by process/looks/night/palettes.cjs. WCAG 2 ratios (4.5:1 text, 3:1 marks). APCA ${apcaOk ? 'Lc (APCA-W3 0.0.98G-4g, checked against its published examples) for body text on the panel' : 'not used'}. Colour vision simulated with Machado, Oliveira and Fernandes (2009), severity 1.0, in linear sRGB.\n`;
let allFails = [], allProblems = [];
for (const theme of spec.themes) {
  if (only && !only.split(',').includes(theme.name)) continue;
  const { T, R, problems } = build(theme);
  const t = tables(theme, R);
  md += `\n## ${theme.label} (${theme.name})${theme.present ? ', the look as it is' : ''}\n\n${theme.idea}\n` + t.md + '\n';
  const st = R.dark.states, sl = R.light.states;
  console.log(`\n== ${theme.name}  button dark L ${R.dark.btnInfo.L.toFixed(3)} (${hexOf(R.dark.button)}: label ${R.dark.btnInfo.onBtn.toFixed(2)}, on panel ${R.dark.btnInfo.onPanel.toFixed(2)})  states moved dark ${['rose', 'amber', 'green'].map((k) => k + ' ' + st[k].moved).join(' ')} | light ${['rose', 'amber', 'green'].map((k) => k + ' ' + sl[k].moved).join(' ')}`);
  console.log('   rule:', problems.length ? problems.join('; ') : 'all checks pass', '| contrast:', t.fails.length ? t.fails.join('; ') : 'all pairs pass');
  allFails = allFails.concat(t.fails); allProblems = allProblems.concat(problems.map((p) => theme.name + ': ' + p));
  if (!checkOnly && !theme.present) {
    const dir = path.join(appDir, 'tries', 'pal-' + theme.name);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'try.css'), cssOf(theme, T));
    fs.writeFileSync(path.join(dir, 'try.js'), `/* app/tries/pal-${theme.name}/try.js: empty on purpose. The theme "${theme.label}" is tokens alone (try.css, written by\n   process/looks/night/palettes.cjs); it replaces no part of the overview. */\n`);
  }
}
if (tableFile) { fs.writeFileSync(tableFile, md); console.log('\nwrote', tableFile); }
console.log(`\n${allProblems.length} rule problems, ${allFails.length} contrast failures`);
process.exitCode = allProblems.length || allFails.length ? 1 : 0;
