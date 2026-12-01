#!/usr/bin/env node
// palettes.cjs: the night look's themes, written and checked by one rule (plain Node, no dependency, no file outside
// this folder but the sheet it writes).
//
//   node process/looks/night/palettes.cjs [--check] [--table FILE] [--only NAME,NAME]
//
// Reads palettes.json beside it: each theme's values for dark and light, set by eye and entered as they are (a colour is
// [L, C, H] in OKLCH or a '#hex'; in a gradient, ok(L C H / a)). For each theme it
//   1. expands them into EVERY colour token of the look (look.src.css's two token blocks) and one more,
//      --lk-shade-rgb (the theme's own near-black for shadows, three numbers);
//   2. makes the theme's HIGH contrast values by the 'high' ladder (palettes.json): the grounds, lines and text moved
//      to the ladder's lightness keeping their chroma and hue, the states lifted in lightness at their fixed hue until
//      4.5:1, the quiet marks and hairlines firmer, the button solved again for its panel;
//   3. checks the rule: rose, amber and green never move in hue (standard: the look's own values exactly); no
//      chromatic role (C > .06) within 35 degrees of them; "do this", "where you are" and the data ink in the free arc
//      (190 to 325); the ladder of lightness in order; WCAG 2 for every pair that matters (text 4.5:1, marks 3:1),
//      APCA Lc for body text (APCA-W3 0.0.98G-4g, tested below against its published examples), muted Lc >= 75 in
//      high; data ink and "where you are" at least 15 OKLab units (x100) from the green of "as usual", in normal vision
//      and simulated deuteranopia and protanopia (Machado, Oliveira and Fernandes 2009, severity 1.0, in linear sRGB:
//      the matrices as colorspacious 1.1.2 publishes them; cb.cjs tests the simulation against colorspacious's own
//      output); the status page's three bars ("went out", "decided", the paused day) told apart; the rose wash's edge
//      on the paper;
//   4. writes app/looks/night/palettes.css: for each theme but the default, its tokens under
//      :root[data-look="night"][data-palette="<name>"] (light, then dark twice as the look's builder writes its dark
//      blocks: under prefers-color-scheme dark with light not forced, and under data-theme="dark"); then, for all four
//      themes, the tokens the HIGH setting changes under [data-contrast="high"] (the default's under :not([data-palette])),
//      light and dark each under its own scheme so neither leaks into the other.
// --check writes nothing. --table FILE writes the tables as Markdown. Exit code 1 on any rule problem or contrast failure.
'use strict';
const fs = require('node:fs'), path = require('node:path');
const here = __dirname, sheet = path.join(here, '../../../app/looks/night/palettes.css');
const spec = JSON.parse(fs.readFileSync(path.join(here, 'palettes.json'), 'utf8'));

// ─────────────────────────────────────────────────────────── Cobalt, the default, read from the look itself ────
// The default theme's values are the look's own token blocks (look.src.css), not the record's copy: every role the
// look sets is read from it, so the high setting made for Cobalt, its table and the switch's swatch follow the real
// default whenever the look changes. What the look does not say as one colour (the grounds' gradients) stays the record's.
(function cobaltFromLook() {
  const col = require('./col.cjs');
  const T = col.tokens(fs.readFileSync(path.join(here, 'look.src.css'), 'utf8'));
  const theme = spec.themes.find((t) => t.default);
  if (!theme) return;
  const hx = (v, toks) => col.hex(col.parse(col.colours(v, toks)[0]));
  const alphaOf = (v, toks) => +col.parse(col.colours(v, toks)[0]).alpha.toFixed(3);
  const rgbHex = (v) => '#' + v.trim().split(/\s+/).map((n) => (+n).toString(16).padStart(2, '0')).join('');
  for (const s of ['dark', 'light']) {
    const t = T[s], p = theme[s];
    const take = { bg: '--bg', surface: '--surface', sunk: '--sunk', well: '--well', line: '--line', edge: '--edge-control',
      muted: '--muted', ink2: '--ink-2', ink: '--ink', link: '--action', actionWash: '--action-wash', onAction: '--on-action',
      bad: '--bad', badWash: '--bad-wash', warn: '--warn', warnWash: '--warn-wash', ok: '--ok', okWash: '--ok-wash',
      panel: '--raise-bg', float: '--float-bg', card: '--lk-card', here: '--lk-here', hereMark: '--lk-here-mark',
      focus: '--lk-focus', btn: '--lk-do', btnHi: '--lk-do-hi', onBtn: '--lk-on-do', roseField: '--lk-rose',
      chart: '--chart-ink', hairc: '--hair' };
    for (const [k, name] of Object.entries(take)) if (t[name]) p[k] = hx(t[name], t);
    const tile = col.colours(t['--lk-tile'], t);
    p.tile = col.hex(col.parse(tile[tile.length - 1])); if (s === 'dark') p.tileTop = col.hex(col.parse(tile[0]));
    p.data = rgbHex(t['--lk-data-rgb']); p.dataA = [alphaOf(t['--lk-data'], t), alphaOf(t['--lk-data-strong'], t)];
    p.band = alphaOf(t['--lk-band'], t); p.shade = rgbHex(t['--lk-shade-rgb']);
    p.hair = [alphaOf(t['--hair'], t), alphaOf(t['--hair-2'], t)];
    p.tint = ['--tint-1', '--tint-2', '--tint-3'].map((n) => alphaOf(t[n], t));
    p.lit = hx(t['--lk-lit'], t); p.roseTick = t['--lk-rose-tick'];
    if (s === 'dark') p.panelLight = hx(t['--lk-panel-top'], t);
  }
})();

// ─────────────────────────────────────────────────────────────────────────────────────────── colour maths ────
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
function clampLch(L, C, H) {
  if (inGamut(lchToLin(L, C, H))) return [L, C, H];
  let lo = 0, hi = C;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (inGamut(lchToLin(L, m, H))) lo = m; else hi = m; }
  return [L, lo, H];
}
const enc = (v) => { v = Math.min(1, Math.max(0, v)); return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055; };
const dec = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const parseHex = (h) => { h = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const hexOf = (rgb) => '#' + rgb.map((v) => v.toString(16).padStart(2, '0')).join('');
const linOf = (rgb) => rgb.map((v) => dec(v / 255));
const ofLin = (lin) => lin.map((v) => Math.round(enc(v) * 255));
/** Any colour of the record ([L, C, H] or '#hex') as 8-bit sRGB, after the gamut clamp. */
const rgb = (x) => (typeof x === 'string' ? parseHex(x) : ofLin(lchToLin(...clampLch(x[0], x[1], x[2]))));
function lchOf(x) { const [L, a, b] = linToOklab(linOf(rgb(x))); return [L, Math.hypot(a, b), (Math.atan2(b, a) * 180 / Math.PI + 360) % 360]; }
const over = (fg, alpha, bg) => fg.map((v, i) => Math.round(v * alpha + bg[i] * (1 - alpha)));
const lum = (c) => { const [r, g, b] = linOf(c); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const wcag = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const dE = (a, b) => { const x = linToOklab(linOf(a)), y = linToOklab(linOf(b)); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) * 100; };
const hueGap = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
// APCA-W3 0.0.98G-4g (Myndex), the published constants. Lc for text on bg; negative is light text on a dark ground.
function apca(txt, bg) {
  const Y = (c) => { const [r, g, b] = c.map((v) => (v / 255) ** 2.4); let y = 0.2126729 * r + 0.7151522 * g + 0.0721750 * b; if (y < 0.022) y += (0.022 - y) ** 1.414; return y; };
  const yt = Y(txt), yb = Y(bg);
  if (Math.abs(yb - yt) < 0.0005) return 0;
  if (yb > yt) { const s = (yb ** 0.56 - yt ** 0.57) * 1.14; return s < 0.1 ? 0 : (s - 0.027) * 100; }
  const s = (yb ** 0.65 - yt ** 0.62) * 1.14; return s > -0.1 ? 0 : (s + 0.027) * 100;
}
const APCA_TESTS = [['#888888', '#ffffff', 63.056], ['#ffffff', '#888888', -68.541], ['#000000', '#aaaaaa', 58.146], ['#aaaaaa', '#000000', -56.24]];
const apcaOk = APCA_TESTS.every(([t, b, want]) => Math.abs(apca(parseHex(t), parseHex(b)) - want) < 0.05);
// Colour vision deficiency: Machado, Oliveira and Fernandes (2009), severity 1.0, on linear sRGB, as colorspacious 1.1.2
// (cvd.py, machado_et_al_2009_matrices[...][100]) publishes the matrices and applies them.
const CVD = {
  deuteranopia: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
  protanopia: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
};
const simulate = (c, m) => { const l = linOf(c); return ofLin(m.map((row) => row[0] * l[0] + row[1] * l[1] + row[2] * l[2])); };
const R = spec.rule;
const VISION = { normal: (c) => c, deuteranopia: (c) => simulate(c, CVD.deuteranopia), protanopia: (c) => simulate(c, CVD.protanopia) };

// ───────────────────────────────────────────────────────────────────────────────────── the tokens of a theme ────
const css = (x) => (typeof x === 'string' ? x : `oklch(${x[0]} ${x[1]} ${x[2]})`);
const t3 = (x) => rgb(x).join(' ');
const a = (x, al) => `rgb(${t3(x)} / ${+al.toFixed(3)})`;
const gradient = (s) => s.replace(/ok\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\/\s*([\d.]+)\s*\)/g, (m, L, C, H, al) => a([+L, +C, +H], +al));

function block(s, p) {
  const D = s === 'dark', sh = p.shade;
  return {
    ...(D ? { 'color-scheme': 'dark' } : {}),
    '--bg': css(p.bg), '--surface': css(p.surface), '--sunk': css(p.sunk), '--well': css(p.well),
    '--line': css(p.line), '--edge-control': css(p.edge),
    '--muted': css(p.muted), '--ink-2': css(p.ink2), '--ink': css(p.ink),
    '--action': css(p.link), '--action-wash': css(p.actionWash), '--on-action': css(p.onAction), '--on-action-tint': a(p.onAction, D ? 0.14 : 0.16),
    '--bad': css(p.bad), '--bad-wash': css(p.badWash), '--warn': css(p.warn), '--warn-wash': css(p.warnWash), '--ok': css(p.ok), '--ok-wash': css(p.okWash),
    '--ink-rgb': t3(p.ink), '--bad-rgb': t3(p.bad), '--warn-rgb': t3(p.warn), '--ok-rgb': t3(p.ok), '--action-rgb': t3(p.link),
    '--hair': a(p.hairc, p.hair[0]), '--hair-2': a(p.hairc, p.hair[1]),
    '--tint-1': a(p.hairc, p.tint[0]), '--tint-2': a(p.hairc, p.tint[1]), '--tint-3': a(p.hairc, p.tint[2]),
    '--raise-bg': css(p.panel), '--float-bg': css(p.float),
    '--raise': D ? `inset 0 1px 0 ${a(p.lit, 0.07)}, 0 0 0 1px ${a(p.hairc, 0.1)}, 0 1px 2px ${a(sh, 0.4)}, 0 8px 18px -8px ${a(sh, 0.6)}`
      : `0 0 0 1px ${a(sh, 0.08)}, 0 1px 2px ${a(sh, 0.06)}, 0 6px 16px -6px ${a(sh, 0.16)}`,
    '--float': D ? `inset 0 1px 0 ${a(p.lit, 0.08)}, 0 0 0 1px ${a(p.hairc, 0.15)}, 0 2px 4px ${a(sh, 0.4)}, 0 20px 48px -8px ${a(sh, 0.75)}`
      : `0 0 0 1px ${a(sh, 0.09)}, 0 2px 4px ${a(sh, 0.06)}, 0 18px 40px -10px ${a(sh, 0.26)}`,
    '--btn-shadow': D ? `inset 0 1px 0 rgb(255 255 255 / .22), 0 1px 2px ${a(sh, 0.5)}` : `inset 0 1px 0 rgb(255 255 255 / .2), 0 1px 2px ${a(sh, 0.3)}`,
    '--glass': a(p.surface, 0.86), '--scrim': a(sh, D ? 0.62 : 0.3),
    '--dim': p.dim || (D ? '.36' : '.46'),
    '--chart-ink': a(p.chart, D ? 0.84 : 0.78), '--chart-mid': a(p.chart, D ? 0.42 : 0.34), '--chart-soft': a(p.chart, D ? 0.14 : 0.12),
    '--chart-grid': a(p.hairc, D ? 0.08 : 0.07), '--chart-axis': a(p.hairc, Math.min(1, (D ? 0.2 : 0.16) * (p.firm || 1))), '--chart-label': css(p.muted),
    '--lk-here': css(p.here), '--lk-here-mark': css(p.hereMark), '--lk-here-rgb': t3(p.hereMark),
    '--lk-focus': css(p.focus),
    '--lk-do': css(p.btn), '--lk-do-hi': css(p.btnHi), '--lk-on-do': css(p.onBtn),
    '--lk-do-shadow': D ? `inset 0 1px 0 rgb(255 255 255 / .24), inset 0 -1px 0 ${a(sh, 0.3)}, 0 1px 2px ${a(sh, 0.55)}, 0 4px 10px -6px ${a(p.btn, 0.45)}`
      : `inset 0 1px 0 rgb(255 255 255 / .18), 0 1px 2px ${a(sh, 0.3)}, 0 8px 18px -8px ${a(p.btn, 0.6)}`,
    '--lk-data': a(p.data, p.dataA[0]), '--lk-data-strong': a(p.data, p.dataA[1]), '--lk-data-rgb': t3(p.data),
    '--lk-tile': D ? `linear-gradient(180deg, ${css(p.tileTop)}, ${css(p.tile)} 60%)` : css(p.tile),
    '--lk-lit': `inset 0 1px 0 ${a(p.lit, D ? 0.09 : 0.9)}`,
    '--lk-tile-lift': D ? `inset 0 1px 0 ${a(p.lit, 0.1)}, 0 0 0 1px ${a(p.hairc, 0.06)}, 0 1px 2px ${a(sh, 0.4)}, 0 4px 10px -8px ${a(sh, 0.6)}`
      : `0 0 0 1px ${a(sh, 0.085)}, 0 1px 2px ${a(sh, 0.05)}, 0 4px 10px -8px ${a(sh, 0.16)}`,
    '--lk-tile-hover': D ? `inset 0 1px 0 ${a(p.lit, 0.14)}, 0 0 0 1px ${a(p.hairc, 0.14)}, 0 2px 4px ${a(sh, 0.45)}, 0 12px 24px -10px ${a(sh, 0.8)}`
      : `0 0 0 1px ${a(sh, 0.1)}, 0 2px 4px ${a(sh, 0.08)}, 0 12px 24px -10px ${a(sh, 0.3)}`,
    '--lk-band': a(p.bandColor || p.hereMark, p.band),
    '--lk-rose': css(p.roseField),
    '--lk-rose-glow': D ? `radial-gradient(120% 95% at 50% 0%, ${a(p.bad, 0.2)}, ${a(p.bad, 0.04)} 62%, ${a(p.bad, 0)} 90%)`
      : 'radial-gradient(120% 90% at 50% 0%, rgb(255 255 255 / .2), rgb(255 255 255 / 0) 70%)',
    '--lk-rose-edge': `inset 0 0 0 1.5px ${css(p.bad)}`,
    '--lk-rose-lift': D ? `0 0 0 1px ${a(p.bad, 0.06)}, 0 10px 26px -10px ${a(p.bad, 0.34)}` : `0 6px 16px -8px ${a(p.bad, 0.35)}`,
    '--lk-rose-tick': css(p.roseTick),
    '--lk-tick-glow': D ? `drop-shadow(0 0 3px ${a(p.bad, 0.85)})` : `drop-shadow(0 0 2px ${a(p.bad, 0.45)})`,
    '--lk-band-rose': D ? 'linear-gradient(180deg, oklch(.47 .15 10 / .6), oklch(.44 .14 10 / .5))' : 'linear-gradient(180deg, oklch(.9 .06 0 / .95), oklch(.93 .045 0 / .85))',
    '--lk-pill': css(p.bad), '--lk-on-pill': D ? '#2b0716' : '#ffffff',
    '--lk-card': css(p.card),
    '--lk-panel-top': D ? `linear-gradient(180deg, ${a(p.panelLight, 0.07)}, ${a(p.panelLight, 0)} 280px)` : 'linear-gradient(180deg, rgb(255 255 255 / 0), rgb(255 255 255 / 0))',
    '--lk-card-edge': D ? `0 0 0 1px ${a(p.hairc, 0.085 * (p.firm || 1))}, inset 0 1px 0 ${a(p.lit, 0.04)}` : `0 0 0 1px ${a(sh, 0.08 * (p.firm || 1))}`,
    '--lk-field-light': 'linear-gradient(transparent, transparent)',
    '--lk-panel-lift': D ? `inset 0 1px 0 ${a(p.lit, 0.09)}, 0 0 0 1px ${a(p.hairc, 0.12 * (p.firm || 1))}, 0 2px 4px ${a(sh, 0.35)}, 0 26px 52px -22px ${a(sh, 0.85)}`
      : `0 0 0 1px ${a(sh, 0.08 * (p.firm || 1))}, 0 1px 2px ${a(sh, 0.06)}, 0 14px 34px -14px ${a(sh, 0.28)}`,
    '--lk-beak-shadow': D ? `drop-shadow(-3px 4px 6px ${a(sh, 0.5)})` : `drop-shadow(-2px 3px 4px ${a(sh, 0.14)})`,
    '--lk-ground': gradient(p.ground),
    '--lk-rail': gradient(p.rail), '--lk-rail-edge': D ? `inset 0 0 0 1px ${a(p.hairc, 0.07)}, inset 0 1px 0 ${a(p.lit, 0.1)}, 0 20px 44px -22px ${a(sh, 0.7)}` : 'none',
    '--lk-pane-light': gradient(p.paneLight),
    '--lk-pane-edge': D ? `0 0 0 1px ${a(p.hairc, 0.09)}, inset 0 1px 0 ${a(p.lit, 0.07)}, 0 30px 60px -30px ${a(sh, 0.8)}`
      : `0 0 0 1px ${a(sh, 0.08)}, 0 1px 2px ${a(sh, 0.04)}, 0 24px 48px -28px ${a(sh, 0.3)}`,
    '--lk-wave': css(p.link), '--lk-chip': css(p.hereMark),
    '--lk-more': a(D ? sh : p.hairc, D ? 0.55 : 0.12),
    '--lk-shade-rgb': t3(sh),
  };
}

// ────────────────────────────────────────────────────────────────────────────────── the high contrast ladder ────
const withL = (x, L) => { const [, C, H] = lchOf(x); return [+L.toFixed(4), +C.toFixed(4), +H.toFixed(2)]; };
const GROUND_KEYS = ['bg', 'surface', 'card', 'well', 'sunk', 'panel', 'float', 'tile', 'tileTop'];
/** A state at its fixed hue, lightness stepped (up in dark, down in light) from lift until it reads 4.5:1 on every ground. */
function stateOn(x, s, grounds, lift) {
  const [L0, C, H] = lchOf(x);
  let L = L0 + lift, c = rgb([L, C, H]);
  for (let i = 0; i < 80 && Math.min(...grounds.map((g) => wcag(c, g))) < 4.5; i++) { L += s === 'dark' ? 0.005 : -0.005; c = rgb([L, C, H]); }
  return [+L.toFixed(4), +C.toFixed(4), +H.toFixed(2)];
}
/** The dark button's lightness: white on it 4.5:1 and it 3:1 on the panel, the most of the smaller margin. */
function buttonOn(x, panel) {
  const [, C, H] = lchOf(x);
  let best = null;
  for (let L = 0.4; L <= 0.7; L += 0.0025) {
    const c = rgb([L, C, H]), score = Math.min(wcag([255, 255, 255], c) / 4.5, wcag(c, panel) / 3);
    if (!best || score > best.score) best = { L, score };
  }
  return [+best.L.toFixed(4), +C.toFixed(4), +H.toFixed(2)];
}
function highOf(theme) {
  const out = { ...theme, dark: { ...theme.dark }, light: { ...theme.light } };
  for (const s of ['dark', 'light']) {
    const p = out[s], lad = spec.high[s];
    for (const k of Object.keys(lad)) if (Array.isArray(p[k]) || (typeof p[k] === 'string' && p[k][0] === '#')) {
      if (typeof lad[k] === 'number' && !(s === 'light' && GROUND_KEYS.includes(k) && rgb(p[k]).every((v) => v === 255))) p[k] = withL(p[k], lad[k]);
    }
    const grounds = [p.bg, p.surface, p.card, p.panel, p.tile].map(rgb);
    for (const k of ['bad', 'warn', 'ok']) p[k] = stateOn(p[k], s, grounds, lad.states);
    p.dataA = lad.dataA; p.hair = p.hair.map((v) => Math.min(1, v * lad.hair)); p.tint = p.tint.map((v) => Math.min(1, v * lad.hair));
    p.firm = lad.hair; p.dim = lad.dim;
    if (lad.dataC) p.data = (([L, C, H]) => [lad.dataL || L, +Math.min(C * lad.dataC, lad.dataCmax || 1).toFixed(4), H])(lchOf(p.data));
    if (s === 'dark') { p.btn = buttonOn(p.btn, rgb(p.panel)); p.btnHi = withL(p.btn, lchOf(p.btn)[0] + 0.01); }
    // the ladder moves lightness, which can bring "where you are" and the data ink nearer the green of "as usual":
    // turn each the fewest degrees toward blue that keeps it 15.5 OKLab units away in every vision
    const ok = rgb(p.ok);
    const far = (c) => Object.values(VISION).every((fn) => dE(fn(c), fn(ok)) >= R.awayFromGreen + 0.5);
    // step its lightness away from the green's (hue and chroma kept), then, if that is not enough, turn it toward blue
        const turn = (x, ok2) => {
      let [L, C, H] = lchOf(x); const L0 = L; C = Math.max(C, s === 'light' ? 0.11 : C);
      for (let i = 1; i <= 16 && !ok2([L, C, H]); i++) for (const d of [-1, 1]) if (!ok2([L, C, H])) { L = L0 + d * i * 0.005; if (ok2([L, C, H])) break; L = L0; }
      if (!ok2([L, C, H])) L = L0;
      for (let i = 0; i < 20 && !ok2([L, C, H]); i++) H += 1;
      return [+L.toFixed(4), +C.toFixed(4), +H.toFixed(2)];
    };
    for (const k of ['here', 'hereMark']) if (!far(rgb(p[k]))) p[k] = turn(p[k], (c) => far(rgb(c)));
    if (![p.panel, p.bg].every((gk) => far(over(rgb(p.data), p.dataA[1], rgb(gk))))) p.data = turn(p.data, (c) => [p.panel, p.bg].every((gk) => far(over(rgb(c), p.dataA[1], rgb(gk)))));
    // the status page's "went out" bar (quiet data ink) must stay 15 apart from its "decided" bar (ink): where the
    // ladder brought them together, step the data ink's lightness away from the ink's, keeping 3:1 on every surface
    if (s === 'light') {
      const card = rgb(p.card), decided = over(rgb(p.chart), 0.78, card);
      const apart = (x) => dE(over(rgb(x), p.dataA[0], card), decided) >= 15.5;
      const holds = (x) => [p.card, p.panel, p.tile, p.surface].every((gk) => wcag(over(rgb(x), p.dataA[0], rgb(gk)), rgb(gk)) >= 3.05);
      let [L, C, H] = lchOf(p.data);
      for (let i = 0; i < 40 && !apart([L, C, H]) && holds([L + 0.005, C, H]); i++) L += 0.005;
      p.data = [+L.toFixed(4), +C.toFixed(4), +H.toFixed(2)];
    }
  }
  return out;
}

// ─────────────────────────────────────────────────────────────────────────────────────── the rule's checks ────
const LOOK_STATES = spec.themes.find((t) => t.default);
function check(theme, high) {
  const problems = [], fails = [], md = [], cv = [];
  const f = (x) => x.toFixed(2);
  for (const s of ['dark', 'light']) {
    const p = theme[s], D = s === 'dark';
    const g = { window: rgb(p.bg), pane: rgb(p.surface), card: rgb(p.card), panel: rgb(p.panel), tile: rgb(p.tile) };
    if (D) g.tileTop = rgb(p.tileTop);
    const grounds = Object.keys(g);
    // states never move in hue; in standard they are the look's own values
    for (const k of ['bad', 'warn', 'ok']) {
      const want = LOOK_STATES[s][k];
      if (!high && hexOf(rgb(p[k])) !== hexOf(rgb(want))) problems.push(`${s} ${k} ${hexOf(rgb(p[k]))} is not the look's ${want}`);
      if (hueGap(lchOf(p[k])[2], lchOf(want)[2]) > 3) problems.push(`${s} ${k} moved in hue (${lchOf(p[k])[2].toFixed(0)} from ${lchOf(want)[2].toFixed(0)})`);
    }
    // no chromatic role near a state; accents in the free arc
    for (const k of ['link', 'here', 'hereMark', 'btn', 'btnHi', 'data', 'actionWash', 'chart', 'hairc', 'lit', 'shade', 'roseTick', 'panelLight']) {
      if (typeof p[k] === 'string' && p[k][0] !== '#') continue;
      const [, C, H] = lchOf(p[k]);
      if (C <= R.chromatic) continue;
      for (const [nm, hh] of [['rose', R.rose], ['amber', R.amber], ['green', R.green]]) if (hueGap(H, hh) < R.keepOff) problems.push(`${s} ${k} (C ${C.toFixed(3)}, H ${H.toFixed(0)}) within ${R.keepOff} deg of ${nm}`);
      if (['link', 'here', 'hereMark', 'btn', 'data'].includes(k) && (H < R.freeArc[0] || H > R.freeArc[1])) problems.push(`${s} ${k} hue ${H.toFixed(0)} outside the free arc`);
    }
    // the ladder
    const Ls = (ks) => ks.map((k) => lchOf(p[k])[0]);
    const up = (ks) => Ls(ks).every((v, i, l) => i === 0 || v >= l[i - 1] - 1e-6);
    const grLadder = D ? ['bg', 'card', 'surface', 'panel', 'tile', 'tileTop'] : ['bg', 'surface', 'card', 'panel'];
    const txLadder = D ? ['line', 'edge', 'muted', 'ink2', 'ink'] : ['ink', 'ink2', 'muted', 'edge', 'line'];
    if (!up(grLadder)) problems.push(`${s} grounds out of order: ${grLadder.map((k, i) => k + ' ' + Ls(grLadder)[i].toFixed(3)).join(', ')}`);
    if (!up(txLadder)) problems.push(`${s} text out of order: ${txLadder.map((k, i) => k + ' ' + Ls(txLadder)[i].toFixed(3)).join(', ')}`);

    // contrast
    const tbl = [];
    const row = (label, fg, need, on) => {
      const cells = grounds.map((k) => {
        if (on && !on.includes(k)) return '';
        const v = wcag(fg, g[k]);
        if (v < need) fails.push(`${theme.name}${high ? ' high' : ''} ${s} ${label} on ${k} ${f(v)}`);
        return f(v) + (v < need ? ' **FAIL**' : '');
      });
      tbl.push(`| ${label} | ${need}:1 | ${cells.join(' | ')} |`);
    };
    const one = (label, v, need, where) => {
      if (need && v < need) fails.push(`${theme.name}${high ? ' high' : ''} ${s} ${label} ${f(v)}`);
      tbl.push(`| ${label} | ${need ? need + ':1' : ''} | ${where}: ${f(v)}${need && v < need ? ' **FAIL**' : ''} |${grounds.slice(1).map(() => '').join(' |')} |`);
    };
    row('ink', rgb(p.ink), 4.5); row('ink-2', rgb(p.ink2), 4.5); row('muted', rgb(p.muted), 4.5);
    row('link (smalt)', rgb(p.link), 4.5, ['window', 'pane', 'card', 'panel']);
    row('where you are, text', rgb(p.here), 4.5, ['card', 'panel']);
    row('where you are, marks', rgb(p.hereMark), 3, ['card', 'panel', 'tile']);
    row('rose', rgb(p.bad), 4.5); row('amber', rgb(p.warn), D ? 4.5 : 3); row('green', rgb(p.ok), D ? 4.5 : 3);
    for (const [nm, al] of [['data ink, quiet', p.dataA[0]], ['data ink, strong', p.dataA[1]]]) {
      // every surface a data mark is drawn on: the calendar's card, a raised tile (its lit top in dark as well as its
      // foot: a cell's thumbnail spans both), the panel and the pane (the sidebar's month of marks)
      const DRAWN = ['pane', 'card', 'tile', 'tileTop', 'panel'];
      const cells = grounds.map((k) => { const v = wcag(over(rgb(p.data), al, g[k]), g[k]); if (DRAWN.includes(k) && v < 3) fails.push(`${theme.name}${high ? ' high' : ''} ${s} ${nm} on ${k} ${f(v)}`); return f(v) + (v < 3 && DRAWN.includes(k) ? ' **FAIL**' : ''); });
      tbl.push(`| ${nm} (${al} of ${hexOf(rgb(p.data))}) | 3:1 | ${cells.join(' | ')} |`);
    }
    const btn = rgb(p.btn), band = over(rgb(p.bandColor || p.hereMark), p.band, g.card);
    one(`the button's label (${css(p.onBtn)} on ${hexOf(btn)})`, wcag(rgb(p.onBtn), btn), 4.5, 'button');
    one(`the button (${hexOf(btn)}) on the panel`, wcag(btn, g.panel), 3, 'panel');
    one(`muted text on the week band (${p.band} of where you are)`, wcag(rgb(p.muted), band), 4.5, 'band');
    one('where you are, marks, on the week band', wcag(rgb(p.hereMark), band), 3, 'band');
    one('the week band against the card (a lift, OKLab x100)', dE(band, g.card), 0, 'dE');
    one('rose on the rose field', wcag(rgb(p.bad), rgb(p.roseField)), 4.5, 'field');
    one(`the rose wash (${hexOf(rgb(p.badWash))}) against the window`, wcag(rgb(p.badWash), g.window), 0, 'ratio');
    one('the rose wash against the window (OKLab x100)', dE(rgb(p.badWash), g.window), 0, 'dE');
    if (D) one('focus ring #ff8a5c, worst ground', Math.min(...[...Object.values(g), rgb(p.roseField)].map((x) => wcag(parseHex('#ff8a5c'), x))), 3, 'worst');
    // the status page's three bars
    const outBar = over(rgb(p.data), p.dataA[0], g.card), decided = D ? over(rgb(p.ink), 0.62, g.card) : over(rgb(p.chart), 0.78, g.card);
    one('status bars: went out vs decided (OKLab x100, 15)', dE(outBar, decided), 0, 'dE');
    if (dE(outBar, decided) < 15) fails.push(`${theme.name}${high ? ' high' : ''} ${s} status bars went-out vs decided only ${f(dE(outBar, decided))} apart`);
    one('status bars: went out vs the paused day (OKLab x100)', dE(outBar, rgb(p.bad)), 0, 'dE');
    // loudness: the rose against the most chromatic other role
    const chroma = (x) => lchOf(x)[1];
    const others = ['btn', 'link', 'hereMark', 'data'].map((k) => [k, chroma(p[k])]).sort((x, y) => y[1] - x[1]);
    tbl.push(`| loudness (OKLCH C): rose ${chroma(p.bad).toFixed(3)}, rose field ${chroma(p.roseField).toFixed(3)}; next ${others.map(([k, c]) => k + ' ' + c.toFixed(3)).join(', ')} | | |${grounds.slice(1).map(() => '').join(' |')} |`);
    let lcs = '';
    if (apcaOk) {
      const lc = (x) => Math.abs(apca(rgb(x), g.panel));
      lcs = `APCA Lc on the panel: ink ${lc(p.ink).toFixed(1)}, ink-2 ${lc(p.ink2).toFixed(1)}, muted ${lc(p.muted).toFixed(1)}`;
      if (high && lc(p.muted) < 75) fails.push(`${theme.name} high ${s} muted APCA Lc ${lc(p.muted).toFixed(1)} under 75`);
    }
    // colour vision: data ink and where you are against green, on the window and the panel
    const cvRows = [];
    for (const [v, fn] of Object.entries(VISION)) {
      const gr = fn(rgb(p.ok)), cells = [];
      for (const gk of ['window', 'panel']) {
        const di = fn(over(rgb(p.data), p.dataA[1], g[gk])), wh = fn(rgb(p.hereMark));
        const a1 = dE(di, gr), a2 = dE(wh, gr);
        if (a1 < R.awayFromGreen) fails.push(`${theme.name}${high ? ' high' : ''} ${s} ${v}: data ink on ${gk} ${f(a1)} from green`);
        if (a2 < R.awayFromGreen) fails.push(`${theme.name}${high ? ' high' : ''} ${s} ${v}: where you are ${f(a2)} from green`);
        cells.push(`${a1.toFixed(1)} / ${a2.toFixed(1)}`);
      }
      const ro = fn(rgb(p.bad)), am = fn(rgb(p.warn));
      cvRows.push(`| ${v} | ${cells.join(' | ')} | ${dE(ro, am).toFixed(0)} / ${dE(ro, gr).toFixed(0)} / ${dE(am, gr).toFixed(0)} |`);
    }
    cv.push({ s, rows: cvRows });
    md.push(`\n**${theme.label}${high ? ', high contrast' : ''}, ${s}** (window ${hexOf(g.window)}, pane ${hexOf(g.pane)}, card ${hexOf(g.card)}, panel ${hexOf(g.panel)}, tile ${hexOf(g.tile)}). ${lcs}.\n`);
    md.push(`| role | needs | ${grounds.join(' | ')} |`); md.push(`|---|---|${grounds.map(() => '---').join('|')}|`);
    md.push(...tbl);
    md.push(`\nColour vision (OKLab distance x100; 15 the floor): data ink (strong) / where you are, from the green of "as usual"; and the states apart (rose-amber / rose-green / amber-green, carried by glyphs and words where they are small).\n`);
    md.push('| vision | on the window | on the panel | states apart |'); md.push('|---|---|---|---|'); md.push(...cvRows);
  }
  return { problems, fails, md: md.join('\n') };
}

// ─────────────────────────────────────────────────────────────────────────────────────────────── writing ────
const lines = (o, ind) => Object.entries(o).map(([k, v]) => `${ind}${k}: ${v};`).join('\n');
function standardCss(theme, T) {
  const sel = `:root[data-look="night"][data-palette="${theme.name}"]`;
  return `/* ── ${theme.label}: ${theme.idea} */
${sel} {
${lines(T.light, '  ')}
}
@media (prefers-color-scheme: dark) {
  ${sel}:not([data-theme="light"]) {
${lines(T.dark, '    ')}
  }
}
${sel}[data-theme="dark"] {
${lines(T.dark, '  ')}
}
`;
}
function highCss(theme, T, H) {
  const sel = theme.default ? ':root[data-look="night"][data-contrast="high"]:not([data-palette])' : `:root[data-look="night"][data-palette="${theme.name}"][data-contrast="high"]`;
  const diff = (s) => Object.fromEntries(Object.entries(H[s]).filter(([k, v]) => T[s][k] !== v));
  const L = diff('light'), D = diff('dark');
  return `/* ── ${theme.label}, high contrast: ${Object.keys(L).length} tokens in light and ${Object.keys(D).length} in dark move by the 'high' ladder */
@media (prefers-color-scheme: light) {
  ${sel}:not([data-theme="dark"]) {
${lines(L, '    ')}
  }
}
${sel}[data-theme="light"] {
${lines(L, '  ')}
}
@media (prefers-color-scheme: dark) {
  ${sel}:not([data-theme="light"]) {
${lines(D, '    ')}
  }
}
${sel}[data-theme="dark"] {
${lines(D, '  ')}
}
`;
}

const tokensOf = (theme) => ({ light: block('light', theme.light), dark: block('dark', theme.dark) });

function main() {
  const args = process.argv.slice(2);
  const flag = (n) => { const i = args.indexOf(n); return i < 0 ? null : args.splice(i, 2)[1]; };
  const tableFile = flag('--table'), only = flag('--only'), checkOnly = args.includes('--check');
  console.log('APCA-W3 against its published examples:', APCA_TESTS.map(([t, b, w]) => `${t} on ${b} ${apca(parseHex(t), parseHex(b)).toFixed(3)} (published ${w})`).join('; '), apcaOk ? '-> used' : '-> NOT used');
  let md = `# Contrast tables of the night look's themes\n\nWritten by process/looks/night/palettes.cjs from palettes.json. WCAG 2 ratios (4.5:1 text, 3:1 marks); APCA Lc (APCA-W3 0.0.98G-4g${apcaOk ? ', checked against its published examples' : ', NOT verified'}); OKLab distances x100; colour vision simulated with Machado, Oliveira and Fernandes (2009), severity 1.0, in linear sRGB (colorspacious 1.1.2's matrices; cb.cjs tests the simulation against colorspacious's output). Cobalt's standard values are the look's own, read from look.src.css's token blocks (palettes.json keeps only its gradients).\n`;
  let std = '', hi = '', allP = [], allF = [];
  // the switch's swatches (js/shell.js): each theme's ground, panel, button, "where you are" and rose, as tokens that
  // stand whatever theme is on, in the scheme on screen (and the high setting's, where it is on)
  const sw = (pre, th) => Object.fromEntries(spec.themes.flatMap((t) => { const x = (th ? highOf(t) : t)[pre]; return [['ground', x.bg], ['panel', x.panel], ['do', x.btn], ['here', x.hereMark], ['rose', x.bad], ['field', x.roseField], ['edge', x.line], ['light', x.swatchLight || x.surface]].map(([k, v]) => [`--sw-${t.name}-${k}`, css(v)]); }));
  for (const theme of spec.themes) {
    if (only && !only.split(',').includes(theme.name)) continue;
    const hTheme = highOf(theme), T = tokensOf(theme), H = tokensOf(hTheme);
    for (const [th, isHigh] of [[theme, false], [hTheme, true]]) {
      const c = check(th, isHigh);
      md += `\n## ${theme.label}${isHigh ? ', high contrast' : ''}${theme.default ? ' (the default)' : ''}\n` + c.md + '\n';
      // the default's standard values are the look's own (read from look.src.css above): checked and failed like any other
      console.log(`\n== ${theme.name}${isHigh ? ' high' : ''}${theme.default && !isHigh ? ' (the look\'s own tokens)' : ''}: rule ${c.problems.length ? c.problems.join('; ') : 'all checks pass'} | contrast ${c.fails.length ? [...new Set(c.fails)].join('; ') : 'all pairs pass'}`);
      allP = allP.concat(c.problems.map((x) => theme.name + (isHigh ? ' high' : '') + ': ' + x)); allF = allF.concat(c.fails);
    }
    if (!theme.default) std += '\n' + standardCss(theme, T);
    hi += '\n' + highCss(theme, T, H);
  }
  if (!checkOnly && !only) {
    fs.writeFileSync(sheet, `/*
 * looks/night/palettes.css: the look's themes, WRITTEN by process/looks/night/palettes.cjs from palettes.json. Do not
 * edit: change the record and run it again. index.html loads it after look.css and sets, before the first paint,
 * data-palette="verdigris|walnut|pewter" on <html> (none for Cobalt, the default: the look's own tokens) and
 * data-contrast="high" for the contrast setting; js/shell.js offers both. Each theme sets every colour token of the
 * look and --lk-shade-rgb (its near-black for shadows); rose, amber and green are the look's own in every theme.
 */

/* ── the switch's swatches: a tiny picture of each theme, in the scheme on screen */
:root[data-look="night"] {
${lines(sw('light'), '  ')}
}
@media (prefers-color-scheme: dark) {
  :root[data-look="night"]:not([data-theme="light"]) {
${lines(sw('dark'), '    ')}
  }
}
:root[data-look="night"][data-theme="dark"] {
${lines(sw('dark'), '  ')}
}
${std}
/* ═══════════════════════════════════════════════════════════════ the contrast setting: high, over each theme ═══ */
${hi}`);
    console.log('\nwrote', path.relative(process.cwd(), sheet));
  }
  if (tableFile) { fs.writeFileSync(tableFile, md); console.log('wrote', tableFile); }
  console.log(`\n${allP.length} rule problems, ${allF.length} contrast failures`);
  process.exitCode = allP.length || allF.length ? 1 : 0;
}

module.exports = { spec, rgb, lchOf, hexOf, parseHex, over, wcag, dE, linOf, ofLin, simulate, CVD, VISION, highOf };
if (require.main === module) main();
