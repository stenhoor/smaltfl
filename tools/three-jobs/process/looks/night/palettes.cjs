#!/usr/bin/env node
// palettes.cjs: the night look's themes, written and checked by one rule (plain Node, no dependency, no file outside
// this folder but the sheet it writes).
//
//   node process/looks/night/palettes.cjs [--check] [--table FILE] [--only NAME,NAME] [--tried]
//
// Reads palettes.json beside it: each theme's values for dark and light, set by eye and entered as they are (a colour is
// [L, C, H] in OKLCH or a '#hex'; in a gradient, ok(L C H / a)). A theme is its ground AND its own accents (ruling 9 of
// the page's first round: "a theme changes the blue"): ONE action colour (the button: btn, btnHi, onBtn; links: link,
// actionWash, onAction), ONE "where you are" (here, hereMark, band, bandColor) and ONE data ink (data, dataA); the
// focus ring is the look's own by night ('look': no token is written) and a theme's ink by day. For each theme it
//   1. expands them into EVERY colour token of the look (look.src.css's two token blocks) and one more,
//      --lk-shade-rgb (the theme's own near-black for shadows, three numbers);
//   2. makes the theme's HIGH contrast values by the 'high' ladder (palettes.json): the grounds, lines and text moved
//      to the ladder's lightness keeping their chroma and hue (but the keys a theme's highKeep names), the states lifted
//      in lightness at their fixed hue until 4.5:1, hairlines, tints and the tiles' rings firmer (x hair), the days to
//      come and every dimmed label at 7:1 (dimFor), the button solved again for its panel and, with a dark label, for the
//      masthead's rose band;
//   3. checks the rule: rose, amber and green never move in hue (standard: the look's own values exactly); no
//      chromatic role within 35 degrees of them or of the focus ring's hue (a role under chroma .04, rule.neutral, is
//      a neutral, has no hue to keep apart and is exempt: Pewter's steel, Walnut's cream and parchment); chromatic
//      accents in the free arc (190 to 325); the ladder of lightness in order; WCAG 2 for every pair that matters
//      (text 4.5:1, marks 3:1): the button's label on the button, the button on the surfaces it is drawn on (the
//      panel's pinned foot and the decision sheet; never the masthead's rose band, so that ratio is told and not
//      checked), "where you are" on tile, card, panel, the week band and the rose band, the data ink on every surface it is
//      drawn on; in high, the days to come and muted text at 7:1; APCA Lc for body text (APCA-W3 0.0.98G-4g, tested
//      below against its published examples), muted Lc >= 75 in high; data ink and "where you are" at least 15 OKLab
//      units (x100) from the green of "as usual", in normal vision and simulated deuteranopia and protanopia (Machado,
//      Oliveira and Fernandes 2009, severity 1.0, in linear sRGB: the matrices as colorspacious 1.1.2 publishes them;
//      cb.cjs tests the simulation against colorspacious's own output); rose the most saturated FIELD (each of its
//      fields, the waiting cell, the masthead's band and the pill, above the week band, the action's wash, "where you
//      are" as a wash and the amber and green washes; a button is not a field) and the most saturated mark (its ink
//      above the link, "where you are" and the data ink); the status page's three bars ("went out", "decided", the
//      paused day) told apart; the rose wash's edge on the paper. A NEUTRAL data ink (Walnut's parchment grey,
//      Pewter's steel: ruling 21 of the second round) is told from the green and from "decided" by lightness and by
//      shape: rule.neutralStep units of OKLab lightness from the green in each simulated vision (15 OKLab in normal
//      vision still), rule.decidedStep units from the status page's decided bar, whose quiet neighbours the look draws
//      lower (greenApart, decidedApart below); the high ladder keeps it a neutral and holds its quiet alpha at 3:1. Each theme is checked twice: with its own accents and
//      with Brand blue (the look's own over its ground). A failure of the look's own smalt and cerulean (on Cobalt, or
//      with Brand blue: the button on the decision sheet, "where you are" beside the rose's chroma) is reported as the
//      look's and not counted: it is the look's to decide;
//   4. writes app/looks/night/palettes.css: the switch's swatches (--sw-<theme>-*, Brand blue's under
//      [data-accent="brand"]); for each theme but the default, its ground under :root[data-look="night"][data-palette=
//      "<name>"] and its accents under the same with :not([data-accent="brand"]) (light, then dark twice as the look's
//      builder writes its dark blocks: under prefers-color-scheme dark with light not forced, and under
//      data-theme="dark"), so that Brand blue simply leaves the look's own accents; then, for all four themes, the
//      tokens the HIGH setting changes under [data-contrast="high"] (the default's under :not([data-palette]); a
//      theme's accents again apart, and Brand blue's high accents, Cobalt's, under [data-accent="brand"]), light and
//      dark each under its own scheme so neither leaks into the other.
// --check writes nothing. --table FILE writes the tables as Markdown. --tried also writes and checks the candidates that
// lost (palettes.json "tried", each its base theme with other accents), for a picture: never for the sheet that ships.
// Exit code 1 on any rule problem or contrast failure of the themes (the look's own are reported apart).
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
    // the solid marks (a bar of a month, a lane's fill): the look's own, set by hand for Cobalt (rulings-5, 19)
    p.mark = hx(t['--lk-mark'], t); p.markWarn = hx(t['--lk-mark-warn'], t); p.markBad = hx(t['--lk-mark-bad'], t); p.markInk = hx(t['--lk-mark-ink'], t);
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
// A NEUTRAL DATA INK (ruling 21 of the second round: Walnut's parchment grey, Pewter's steel, chroma under rule.neutral)
// has no hue to hold it apart from the green of "as usual" or from the ink of "decided": it is told from them by
// LIGHTNESS and by SHAPE. From the green (the tick glyph; the data ink is bars, dots and bands): 15 OKLab in normal
// vision, and in each simulated vision at least rule.neutralStep units (x100) of OKLab lightness. From the status page's
// decided bar (ink): at least rule.decidedStep units of lightness, and the look draws a quiet day's bar lower than a
// decided day's (look.src.css, "a strip of days"). A chromatic data ink keeps 15 OKLab for both.
const okL = (c) => linToOklab(linOf(c))[0];
const neutralData = (p) => lchOf(p.data)[1] < R.neutral;
/** The data ink c (8-bit, laid over its ground) apart from the green ok in every vision, by the neutral rule. */
function greenApart(c, ok, margin) {
  const m = margin == null ? 0.5 : margin;
  return Object.entries(VISION).every(([v, fn]) => (v === 'normal' ? dE(fn(c), fn(ok)) >= R.awayFromGreen + m : Math.abs(okL(fn(c)) - okL(fn(ok))) * 100 >= R.neutralStep + m));
}
/** The status page's quiet ("went out") bar apart from its decided bar: 15 OKLab, or for a neutral ink a step of lightness. */
const decidedApart = (outBar, decided, neutral, margin) => (neutral ? Math.abs(okL(outBar) - okL(decided)) * 100 >= R.decidedStep + (margin || 0) : dE(outBar, decided) >= 15 + (margin || 0));

// ──────────────────────────────────────────────────────────────────────────────────────── the solid marks ────
// The marks that stand for a quantity on a panel (--lk-mark, --lk-mark-warn, --lk-mark-bad, --lk-mark-ink: the file's
// lanes, its month's bars, a column's values; rulings-5, 19): each theme has its own, in dark and in light, each at
// least 3:1 against that theme's panel and card. Cobalt's are the look's own (look.src.css, set by eye). Another
// theme's are made by one rule: --lk-mark is the theme's quiet data ink laid over its panel, made solid (as Cobalt's
// is), amber and rose at their fixed hues and Cobalt's chroma, the ink mark at the
// theme's own chart ink hue and Cobalt's (near neutral) chroma; each at Cobalt's lightness where that holds 3:1 on the
// theme's panel and card, else stepped away from them (lighter by night, darker by day) until it does. A theme may set
// any of them in palettes.json (mark, markWarn, markBad, markInk) and is then only checked.
const MARK_KEYS = ['mark', 'markWarn', 'markBad', 'markInk'];
const MARK_GROUNDS = ['panel', 'card'];
const MARK_NEED = 3;
function solveMark(L0, C, H, s, grounds) {
  const holds = (L) => grounds.every((g) => wcag(rgb([L, C, H]), g) >= MARK_NEED + 0.05);
  let L = L0;
  for (let i = 0; i < 120 && !holds(L); i++) L += s === 'dark' ? 0.005 : -0.005;
  return [+L.toFixed(4), +C.toFixed(4), +H.toFixed(2)];
}
/** A theme's marks for scheme s (p: its values; base: Cobalt's values for the same scheme). Fills what p lacks. */
function withMarks(s, p, base) {
  if (MARK_KEYS.every((k) => p[k] !== undefined)) return p;
  const grounds = MARK_GROUNDS.map((k) => rgb(p[k]));
  const out = { ...p };
  // Cobalt's own mark is its quiet data ink laid over its panel, made solid (#98b8fd at .55 over #1d222c is #617298,
  // the look's #6276a1; by day #6a7ec5 against #6685c2): every theme's mark is made the same way, so that its bars are
  // the beige or the steel of its Keep bar and Why's curve
  if (out.mark === undefined) { const [L, C, H] = lchOf(hexOf(over(rgb(p.data), p.dataA[0], rgb(p.panel)))); out.mark = solveMark(L, C, H, s, grounds); }
  for (const [k, from] of [['markWarn', base.markWarn], ['markBad', base.markBad]]) if (out[k] === undefined) { const [L, C, H] = lchOf(from); out[k] = solveMark(L, C, H, s, grounds); }
  if (out.markInk === undefined) { const [L, C] = lchOf(base.markInk), [, , H] = lchOf(p.chart); out.markInk = solveMark(L, C, H, s, grounds); }
  return out;
}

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
    '--raise': D ? `inset 0 1px 0 ${a(p.lit, 0.07)}, 0 0 0 1px ${a(p.hairc, Math.min(1, 0.1 * (p.firm || 1)))}, 0 1px 2px ${a(sh, 0.4)}, 0 8px 18px -8px ${a(sh, 0.6)}`
      : `0 0 0 1px ${a(sh, Math.min(1, 0.08 * (p.firm || 1)))}, 0 1px 2px ${a(sh, 0.06)}, 0 6px 16px -6px ${a(sh, 0.16)}`,
    '--float': D ? `inset 0 1px 0 ${a(p.lit, 0.08)}, 0 0 0 1px ${a(p.hairc, 0.15)}, 0 2px 4px ${a(sh, 0.4)}, 0 20px 48px -8px ${a(sh, 0.75)}`
      : `0 0 0 1px ${a(sh, 0.09)}, 0 2px 4px ${a(sh, 0.06)}, 0 18px 40px -10px ${a(sh, 0.26)}`,
    '--btn-shadow': D ? `inset 0 1px 0 rgb(255 255 255 / .22), 0 1px 2px ${a(sh, 0.5)}` : `inset 0 1px 0 rgb(255 255 255 / .2), 0 1px 2px ${a(sh, 0.3)}`,
    '--glass': a(p.surface, 0.86), '--scrim': a(sh, D ? 0.62 : 0.3),
    '--dim': p.dim || (D ? '.36' : '.46'),
    '--chart-ink': a(p.chart, D ? 0.84 : 0.78), '--chart-mid': a(p.chart, D ? 0.42 : 0.34), '--chart-soft': a(p.chart, D ? 0.14 : 0.12),
    '--chart-grid': a(p.hairc, D ? 0.08 : 0.07), '--chart-axis': a(p.hairc, Math.min(1, (D ? 0.2 : 0.16) * (p.firm || 1))), '--chart-label': css(p.muted),
    '--lk-here': css(p.here), '--lk-here-mark': css(p.hereMark), '--lk-here-rgb': t3(p.hereMark),
    // the keyboard's focus ring is the theme's own ink with a line of its ground inside (as the look's: never a hue)
    '--lk-focus': css(p.ink), '--lk-focus-line': D ? 'rgb(var(--lk-shade-rgb) / .9)' : '#ffffff',
    '--lk-do': css(p.btn), '--lk-do-hi': css(p.btnHi), '--lk-on-do': css(p.onBtn),
    '--lk-do-shadow': D ? `inset 0 1px 0 rgb(255 255 255 / .24), inset 0 -1px 0 ${a(sh, 0.3)}, 0 1px 2px ${a(sh, 0.55)}, 0 4px 10px -6px ${a(p.btn, 0.45)}`
      : `inset 0 1px 0 rgb(255 255 255 / .18), 0 1px 2px ${a(sh, 0.3)}, 0 8px 18px -8px ${a(p.btn, 0.6)}`,
    '--lk-data': a(p.data, p.dataA[0]), '--lk-data-strong': a(p.data, p.dataA[1]), '--lk-data-rgb': t3(p.data),
    '--lk-mark': css(p.mark), '--lk-mark-warn': css(p.markWarn), '--lk-mark-bad': css(p.markBad), '--lk-mark-ink': css(p.markInk),
    '--lk-tile': D ? `linear-gradient(180deg, ${css(p.tileTop)}, ${css(p.tile)} 60%)` : css(p.tile),
    '--lk-lit': `inset 0 1px 0 ${a(p.lit, D ? 0.09 : 0.9)}`,
    '--lk-tile-lift': D ? `inset 0 1px 0 ${a(p.lit, 0.1)}, 0 0 0 1px ${a(p.hairc, Math.min(1, 0.06 * (p.firm || 1) * (p.firm ? 1.6 : 1)))}, 0 1px 2px ${a(sh, 0.4)}, 0 4px 10px -8px ${a(sh, 0.6)}`
      : `0 0 0 1px ${a(sh, Math.min(1, 0.085 * (p.firm || 1)))}, 0 1px 2px ${a(sh, 0.05)}, 0 4px 10px -8px ${a(sh, 0.16)}`,
    '--lk-tile-hover': D ? `inset 0 1px 0 ${a(p.lit, 0.14)}, 0 0 0 1px ${a(p.hairc, Math.min(1, 0.14 * (p.firm || 1)))}, 0 2px 4px ${a(sh, 0.45)}, 0 12px 24px -10px ${a(sh, 0.8)}`
      : `0 0 0 1px ${a(sh, 0.1)}, 0 2px 4px ${a(sh, 0.08)}, 0 12px 24px -10px ${a(sh, 0.3)}`,
    '--lk-band': a(p.bandColor || p.hereMark, p.band),
    '--lk-rose': css(p.roseField),
    '--lk-rose-glow': D ? `radial-gradient(120% 95% at 50% 0%, ${a(p.bad, 0.16)}, ${a(p.bad, 0.03)} 62%, ${a(p.bad, 0)} 90%)`
      : 'radial-gradient(120% 90% at 50% 0%, rgb(255 255 255 / .2), rgb(255 255 255 / 0) 70%)',
    '--lk-rose-edge': `inset 0 0 0 1.5px ${css(p.bad)}`,
    '--lk-rose-lift': D ? `0 0 0 1px ${a(p.bad, 0.08)}, 0 10px 26px -10px ${a(p.bad, 0.4)}` : `0 6px 16px -8px ${a(p.bad, 0.35)}`,
    '--lk-rose-tick': css(p.roseTick),
    '--lk-tick-glow': D ? `drop-shadow(0 0 3px ${a(p.bad, 0.85)})` : `drop-shadow(0 0 2px ${a(p.bad, 0.45)})`,
    '--lk-band-rose': D ? `linear-gradient(180deg, oklch(${bandL(p).toFixed(3)} .125 2), oklch(${(bandL(p) - 0.03).toFixed(3)} .115 2))` : 'linear-gradient(180deg, oklch(.9 .06 0 / .95), oklch(.93 .045 0 / .85))',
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
    '--lk-pane-edge': D ? `0 0 0 1px ${a(p.hairc, Math.min(1, 0.09 * (p.firm || 1)))}, inset 0 1px 0 ${a(p.lit, 0.07)}, 0 30px 60px -30px ${a(sh, 0.8)}`
      : `0 0 0 1px ${a(sh, 0.08)}, 0 1px 2px ${a(sh, 0.04)}, 0 24px 48px -28px ${a(sh, 0.3)}`,
    '--lk-wave': css(p.link), '--lk-chip': css(p.hereMark),
    // a link's underline at rest (rulings 21 of the third round): where the action colour is a neutral (Walnut, Pewter)
    // a link is told from body text by its line, so the theme sets linkLine; a chromatic action keeps the kit's
    // underline on hover alone
    '--lk-link-line': p.linkLine || 'transparent',
    '--lk-more': a(D ? sh : p.hairc, D ? 0.55 : 0.12),
    '--lk-shade-rgb': t3(sh),
  };
}

/** A theme's accents (ruling 9): its ONE action colour (the button and links), its ONE "where you are" and its ONE data
 * ink, with the focus ring and the mark's two colours. Everything else is its ground. */
const ACCENT = new Set(['--action', '--action-wash', '--on-action', '--on-action-tint', '--action-rgb',
  '--lk-here', '--lk-here-mark', '--lk-here-rgb', '--lk-band',
  '--lk-do', '--lk-do-hi', '--lk-on-do', '--lk-do-shadow', '--lk-data', '--lk-data-strong', '--lk-data-rgb', '--lk-wave', '--lk-chip', '--lk-link-line', '--lk-mark']);
/** The accent keys of the record (what Brand blue takes from the look's own values). */
const ACCENT_KEYS = ['link', 'linkLine', 'actionWash', 'onAction', 'here', 'hereMark', 'band', 'bandColor', 'btn', 'btnHi', 'onBtn', 'data', 'dataA', 'mark'];
/** A theme with Brand blue: its ground, the look's own accents (Cobalt's, standard or high). */
function branded(theme, cobalt) {
  const out = { ...theme, name: theme.name, label: theme.label + ' with Brand blue', brand: true, dark: { ...theme.dark }, light: { ...theme.light } };
  for (const s of ['dark', 'light']) { for (const k of ACCENT_KEYS) delete out[s][k]; for (const k of ACCENT_KEYS) if (cobalt[s][k] !== undefined) out[s][k] = cobalt[s][k]; }
  return out;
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
/** The dark button's lightness: its label on it 4.5:1 and it 3:1 on the panel and on the masthead's rose band, the
 * most of the smallest margin. A white label looks below; a dark label (a pale button) looks above. */
function buttonOn(x, label, panel, band) {
  const [L0, C, H] = lchOf(x), lab = rgb(label), dark = lum(lab) < 0.2;
  let best = null;
  for (let L = dark ? Math.max(0.55, L0 - 0.1) : 0.4; L <= (dark ? 0.98 : 0.7); L += 0.0025) {
    const c = rgb([L, C, H]), score = Math.min(wcag(lab, c) / 4.5, wcag(c, panel) / 3, dark ? wcag(c, band) / 3 : 9);
    if (!best || score > best.score) best = { L, score };
  }
  return [+best.L.toFixed(4), +C.toFixed(4), +H.toFixed(2)];
}
/** The masthead's rose band's lightness by night: Cobalt's step (BAND_L over a panel of .25) above the theme's own panel.
 * .49 since the second round (it was .45): under deuteranopia the band turned a dull khaki and the blue Decide led the
 * panel; .49 is as light as it goes while the cerulean echo keeps 3:1 on it and the second ink 4.5:1 (contrast.cjs). */
const BAND_L = 0.49;
const bandL = (p) => BAND_L + (lchOf(p.panel)[0] - 0.25);
/** The masthead's rose band (--lk-band-rose) laid over the panel: its top, the strongest. */
const roseBand = (s, panel, p) => (s === 'dark' ? rgb([p ? bandL(p) : BAND_L, 0.125, 2]) : over(rgb([0.9, 0.06, 0]), 0.95, panel));
function highOf(theme) {
  const out = { ...theme, dark: { ...theme.dark }, light: { ...theme.light } };
  for (const s of ['dark', 'light']) {
    const p = out[s], lad = spec.high[s];
    for (const k of Object.keys(lad)) if (!((theme.highKeep || {})[s] || []).includes(k) && (Array.isArray(p[k]) || (typeof p[k] === 'string' && p[k][0] === '#')) ) {
      if (typeof lad[k] === 'number' && !(s === 'light' && GROUND_KEYS.includes(k) && rgb(p[k]).every((v) => v === 255))) p[k] = withL(p[k], lad[k]);
    }
    const grounds = [p.bg, p.surface, p.card, p.panel, p.tile].map(rgb);
    for (const k of ['bad', 'warn', 'ok']) p[k] = stateOn(p[k], s, grounds, lad.states);
    // the solid marks are made again on the high ladder's grounds (each theme's own, Cobalt's too)
    for (const k of MARK_KEYS) delete p[k];
    p.dataA = lad.dataA; p.hair = p.hair.map((v) => Math.min(1, v * lad.hair)); p.tint = p.tint.map((v) => Math.min(1, v * lad.hair));
    p.firm = lad.hair; p.dim = lad.dim;
    // the days to come and every dimmed label: the least opacity that keeps ink-2 at 7:1 on the card and the window
    if (lad.dimFor) {
      const ink2 = rgb(p.ink2), on = [p.card, p.bg].map(rgb);
      let d = 0.3;
      while (d < 1 && Math.min(...on.map((g) => wcag(over(ink2, d, g), g))) < lad.dimFor) d += 0.01;
      p.dim = (Math.ceil(d * 100) / 100).toFixed(2).replace(/^0/, '');
    }
    // the data ink is made firmer; a neutral one (Pewter's) stays a neutral
    if (lad.dataC) p.data = (([L, C, H]) => [lad.dataL || L, +(C < R.neutral ? C : Math.min(C * lad.dataC, lad.dataCmax || 1)).toFixed(4), H])(lchOf(p.data));
    if (s === 'dark') { p.btn = buttonOn(p.btn, p.onBtn, rgb(p.panel), roseBand(s, rgb(p.panel), p)); p.btnHi = withL(p.btn, lchOf(p.btn)[0] + (lum(rgb(p.onBtn)) < 0.2 ? -0.02 : 0.01)); }
    // the ladder moves lightness, which can bring "where you are" and the data ink nearer the green of "as usual":
    // turn each the fewest degrees toward blue that keeps it 15.5 OKLab units away in every vision
    const ok = rgb(p.ok);
    const far = (c) => Object.values(VISION).every((fn) => dE(fn(c), fn(ok)) >= R.awayFromGreen + 0.5);
    // step its lightness away from the green's (hue and chroma kept), then, if that is not enough, turn it toward blue
        const turn = (x, ok2) => {
      let [L, C, H] = lchOf(x); const L0 = L; if (C > R.neutral) C = Math.max(C, s === 'light' ? 0.11 : C);   // a neutral stays one
      for (let i = 1; i <= 16 && !ok2([L, C, H]); i++) for (const d of [-1, 1]) if (!ok2([L, C, H])) { L = L0 + d * i * 0.005; if (ok2([L, C, H])) break; L = L0; }
      if (!ok2([L, C, H])) L = L0;
      for (let i = 0; i < 20 && !ok2([L, C, H]); i++) H += 1;
      return [+L.toFixed(4), +C.toFixed(4), +H.toFixed(2)];
    };
    for (const k of ['here', 'hereMark']) if (!far(rgb(p[k]))) p[k] = turn(p[k], (c) => far(rgb(c)));
    // a neutral data ink (rule.neutral) is held from the green by its own rule (greenApart: lightness in the simulations)
    const dataFar = neutralData(p) ? (c) => greenApart(c, ok) : far;
    // the quiet data ink holds 3:1 on every surface it is drawn on at the high ladder's alpha (a neutral by day may
    // need a step darker): step its lightness away from the grounds until it does
    { const DRAWN_G = [p.surface, p.card, p.tile, p.panel].concat(s === 'dark' ? [p.tileTop] : []).map(rgb);
      const holds3 = (x) => DRAWN_G.every((gk) => wcag(over(rgb(x), p.dataA[0], gk), gk) >= 3.05);
      let [L, C, H] = lchOf(p.data);
      for (let i = 0; i < 40 && !holds3([L, C, H]); i++) L += s === 'dark' ? 0.005 : -0.005;
      p.data = [+L.toFixed(4), +C.toFixed(4), +H.toFixed(2)]; }
    if (![p.panel, p.bg].every((gk) => dataFar(over(rgb(p.data), p.dataA[1], rgb(gk))))) p.data = turn(p.data, (c) => [p.panel, p.bg].every((gk) => dataFar(over(rgb(c), p.dataA[1], rgb(gk)))));
    // the status page's "went out" bar (quiet data ink) must stay 15 apart from its "decided" bar (ink): where the
    // ladder brought them together, step the data ink's lightness away from the ink's, keeping 3:1 on every surface
    if (s === 'light') {
      const card = rgb(p.card), decided = over(rgb(p.chart), 0.78, card);
      const apart = (x) => decidedApart(over(rgb(x), p.dataA[0], card), decided, neutralData({ data: x }), 0.5);
      const holds = (x) => [p.card, p.panel, p.tile, p.surface].every((gk) => wcag(over(rgb(x), p.dataA[0], rgb(gk)), rgb(gk)) >= 3.05);
      let [L, C, H] = lchOf(p.data);
      for (let i = 0; i < 40 && !apart([L, C, H]) && holds([L + 0.005, C, H]); i++) L += 0.005;
      p.data = [+L.toFixed(4), +C.toFixed(4), +H.toFixed(2)];
    }
  }
  // the marks on the high grounds, from Cobalt's standard marks by the same rule
  const base = spec.themes.find((t) => t.default);
  for (const s of ['dark', 'light']) out[s] = withMarks(s, out[s], base[s]);
  return out;
}

// ─────────────────────────────────────────────────────────────────────────────────────── the rule's checks ────
const LOOK_STATES = spec.themes.find((t) => t.default);
function check(theme, high) {
  const problems = [], fails = [], lookFails = [], md = [], cv = [];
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
    // no chromatic role near a state or the focus ring's hue; chromatic accents in the free arc. A role under chroma
    // R.neutral (.04) is a neutral (Pewter's steel, Walnut's cream and parchment): it has no hue to keep apart, and is
    // exempt. The focus ring is the look's own in dark ('look': kiln, or whatever the look sets) and the theme's own
    // action in light (as the kit has it: the ring is the action's colour), so it is held apart only from the others.
    const focus = p.ink;
    const [fC, fH] = lchOf(focus).slice(1), focusIsDo = hexOf(rgb(focus)) === hexOf(rgb(p.btn));
    for (const k of ['link', 'here', 'hereMark', 'btn', 'btnHi', 'data', 'actionWash', 'chart', 'hairc', 'lit', 'shade', 'roseTick', 'panelLight']) {
      if (typeof p[k] === 'string' && p[k][0] !== '#') continue;
      const [, C, H] = lchOf(p[k]);
      if (C <= R.neutral) continue;
      for (const [nm, hh] of [['rose', R.rose], ['amber', R.amber], ['green', R.green]]) if (hueGap(H, hh) < R.keepOff) problems.push(`${s} ${k} (C ${C.toFixed(3)}, H ${H.toFixed(0)}) within ${R.keepOff} deg of ${nm}`);
      if (fC > R.neutral && !(focusIsDo && ['btn', 'btnHi', 'link'].includes(k)) && ['link', 'here', 'hereMark', 'btn', 'data'].includes(k) && hueGap(H, fH) < R.keepOff && !theme.brand && !theme.default)
        problems.push(`${s} ${k} (H ${H.toFixed(0)}) within ${R.keepOff} deg of the focus ring (H ${fH.toFixed(0)})`);
      if (['link', 'here', 'hereMark', 'btn', 'data'].includes(k) && (H < R.freeArc[0] || H > R.freeArc[1])) problems.push(`${s} ${k} hue ${H.toFixed(0)} outside the free arc`);
    }
    // a link looks like a link (rulings 21 of the third round): a neutral action colour has no hue to tell a link from
    // body text, so the theme underlines its links at rest (linkLine)
    if (lchOf(p.link)[1] <= R.neutral && !p.linkLine) problems.push(`${s} link is a neutral (C ${lchOf(p.link)[1].toFixed(3)}) with no linkLine: links would read as body text`);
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
    // the solid marks (rulings-5, 19): each 3:1 on the panel and the card; --lk-mark in the data ink's family (its hue
    // within 12 degrees where the data ink has a hue); amber and rose marks at their states' hues
    for (const [k, nm] of [['mark', 'mark'], ['markWarn', 'mark, amber'], ['markBad', 'mark, rose'], ['markInk', 'mark, ink']]) {
      if (p[k] === undefined) { problems.push(`${s} ${nm} not set`); continue; }
      row(`${nm} (${hexOf(rgb(p[k]))})`, rgb(p[k]), MARK_NEED, MARK_GROUNDS);
    }
    if (p.mark !== undefined && lchOf(p.data)[1] > R.neutral && hueGap(lchOf(p.mark)[2], lchOf(p.data)[2]) > 12)
      problems.push(`${s} mark (H ${lchOf(p.mark)[2].toFixed(0)}) is not in the data ink's family (H ${lchOf(p.data)[2].toFixed(0)})`);
    for (const [k, st] of [['markWarn', 'warn'], ['markBad', 'bad']]) if (p[k] !== undefined && hueGap(lchOf(p[k])[2], lchOf(p[st])[2]) > 20)
      problems.push(`${s} ${k} (H ${lchOf(p[k])[2].toFixed(0)}) is not at its state's hue (H ${lchOf(p[st])[2].toFixed(0)})`);
    const btn = rgb(p.btn), band = over(rgb(p.bandColor || p.hereMark), p.band, g.card), rband = roseBand(s, g.panel, p);
    one(`the button's label (${css(p.onBtn)} on ${hexOf(btn)})`, wcag(rgb(p.onBtn), btn), 4.5, 'button');
    one(`the button (${hexOf(btn)}) on the panel`, wcag(btn, g.panel), 3, 'panel');
    { // the button on the surfaces it is drawn on: the panel's pinned foot (the panel, above) and the decision sheet
      // (the floating sheet). It never stands on the masthead's rose band: that ratio is told, not checked
      // (the look's own smalt, on Cobalt and with Brand blue, is reported and not counted, as everywhere: the look's to decide)
      const v = wcag(btn, rgb(p.float || p.panel)), mine = !theme.default && !theme.brand;
      if (v < 3) (mine ? fails : lookFails).push(`${theme.name}${theme.brand ? ' brand' : ''}${high ? ' high' : ''} ${s} the button on the decision sheet ${f(v)}`);
      tbl.push(`| the button (${hexOf(btn)}) on the decision sheet (${hexOf(rgb(p.float || p.panel))}) | 3:1 | sheet: ${f(v)}${v < 3 ? (mine ? ' **FAIL**' : ' (the look\'s own button: reported, not counted)') : ''} |${grounds.slice(1).map(() => '').join(' |')} |`);
      tbl.push(`| the button against the masthead's rose band (${hexOf(rband)}), where it is never drawn | | band: ${f(wcag(btn, rband))} (told, not checked) |${grounds.slice(1).map(() => '').join(' |')} |`);
    }
    one('where you are, marks, on the rose band (the masthead\'s echo)', wcag(rgb(p.hereMark), rband), 3, 'band');
    if (high) {
      // High: every dim label and the days to come at 7:1, muted text at 7:1
      const dimmed = Math.min(...[g.card, g.window].map((x) => wcag(over(rgb(p.ink2), +p.dim, x), x)));
      one(`the days to come (ink-2 at ${p.dim}), worst of card and window`, dimmed, 7, 'worst');
      one('muted text on the panel and the card, the worse', Math.min(wcag(rgb(p.muted), g.panel), wcag(rgb(p.muted), g.card)), 7, 'worst');
    }
    one(`muted text on the week band (${p.band} of where you are)`, wcag(rgb(p.muted), band), 4.5, 'band');
    one('where you are, marks, on the week band', wcag(rgb(p.hereMark), band), 3, 'band');
    one('the week band against the card (a lift, OKLab x100)', dE(band, g.card), 0, 'dE');
    one('rose on the rose field', wcag(rgb(p.bad), rgb(p.roseField)), 4.5, 'field');
    one(`the rose wash (${hexOf(rgb(p.badWash))}) against the window`, wcag(rgb(p.badWash), g.window), 0, 'ratio');
    one('the rose wash against the window (OKLab x100)', dE(rgb(p.badWash), g.window), 0, 'dE');
    one('focus ring (the ink), worst ground', Math.min(...[...Object.values(g), rgb(p.roseField)].map((x) => wcag(rgb(p.ink), x))), 3, 'worst');
    // the status page's three bars
    const outBar = over(rgb(p.data), p.dataA[0], g.card), decided = D ? over(rgb(p.ink), 0.62, g.card) : over(rgb(p.chart), 0.78, g.card);
    const neutral = neutralData(p);
    if (neutral) {
      const step = Math.abs(okL(outBar) - okL(decided)) * 100;
      one(`status bars: went out vs decided, a neutral data ink: lightness step (x100, ${R.decidedStep}) and shape (the quiet bar lower)`, step, 0, 'dL');
      if (!decidedApart(outBar, decided, true)) fails.push(`${theme.name}${high ? ' high' : ''} ${s} status bars went-out vs decided only ${f(step)} apart in lightness`);
    } else {
      one('status bars: went out vs decided (OKLab x100, 15)', dE(outBar, decided), 0, 'dE');
      if (!decidedApart(outBar, decided, false)) fails.push(`${theme.name}${high ? ' high' : ''} ${s} status bars went-out vs decided only ${f(dE(outBar, decided))} apart`);
    }
    one('status bars: went out vs the paused day (OKLab x100)', dE(outBar, rgb(p.bad)), 0, 'dE');
    // loudness. Rose is the most saturated FIELD: each of its fields (the waiting cell, the masthead's band, the pill)
    // more saturated than every other field on the page (the week band, the action's wash, "where you are" as a wash,
    // the amber and green washes). A button is not a field (it is the one action, drawn small) and is not counted. And
    // rose is the most saturated mark: its ink above the link, "where you are" and the data ink
    const chroma = (x) => lchOf(x)[1];
    // (a field is laid over its ground first: 8-bit sRGB, so its chroma is read from OKLab directly)
    const chromaOf = (c) => { const [, A, B] = linToOklab(linOf(c)); return Math.hypot(A, B); };
    const roseFields = [['cell', rgb(p.roseField)], ['band', rband], ['pill', rgb(p.bad)]].map(([k, c]) => [k, chromaOf(c)]);
    const otherFields = [['week band', band], ['action wash', rgb(p.actionWash)], ['here wash', over(rgb(p.here), D ? 0.12 : 0.1, g.card)],
      ['amber wash', rgb(p.warnWash)], ['green wash', rgb(p.okWash)]].map(([k, c]) => [k, chromaOf(c)]).sort((x, y) => y[1] - x[1]);
    const leastRose = roseFields.slice().sort((x, y) => x[1] - y[1])[0];
    const loudField = otherFields[0][1] >= leastRose[1];
    const tag = `${theme.name}${theme.brand ? ' brand' : ''}${high ? ' high' : ''} ${s}`;
    if (loudField) fails.push(`${tag} the field ${otherFields[0][0]} (C ${otherFields[0][1].toFixed(3)}) as saturated as rose's ${leastRose[0]} (C ${leastRose[1].toFixed(3)})`);
    tbl.push(`| loudness of fields (OKLCH C): rose ${roseFields.map(([k, c]) => k + ' ' + c.toFixed(3)).join(', ')}; next ${otherFields.map(([k, c]) => k + ' ' + c.toFixed(3)).join(', ')}${loudField ? ' **FAIL**' : ''} | | |${grounds.slice(1).map(() => '').join(' |')} |`);
    const marks = ['link', 'hereMark', 'data'].map((k) => [k, chroma(p[k])]).sort((x, y) => y[1] - x[1]);
    const loudMark = marks[0][1] >= chroma(p.bad);
    if (loudMark) (!theme.default && !theme.brand ? fails : lookFails).push(`${tag} the mark ${marks[0][0]} (C ${marks[0][1].toFixed(3)}) as saturated as rose (C ${chroma(p.bad).toFixed(3)})`);
    tbl.push(`| loudness of marks (OKLCH C): rose ${chroma(p.bad).toFixed(3)}; next ${marks.map(([k, c]) => k + ' ' + c.toFixed(3)).join(', ')}${loudMark ? (!theme.default && !theme.brand ? ' **FAIL**' : ' (the look\'s own: reported)') : ''} | | |${grounds.slice(1).map(() => '').join(' |')} |`);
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
        // a neutral data ink: 15 OKLab in normal vision, a step of lightness in each simulation (greenApart)
        const nStep = Math.abs(okL(di) - okL(gr)) * 100;
        if (neutral && v !== 'normal') { if (nStep < R.neutralStep) fails.push(`${theme.name}${high ? ' high' : ''} ${s} ${v}: neutral data ink on ${gk} only ${f(nStep)} from green in lightness`); }
        else if (a1 < R.awayFromGreen) fails.push(`${theme.name}${high ? ' high' : ''} ${s} ${v}: data ink on ${gk} ${f(a1)} from green`);
        if (a2 < R.awayFromGreen) fails.push(`${theme.name}${high ? ' high' : ''} ${s} ${v}: where you are ${f(a2)} from green`);
        cells.push(`${a1.toFixed(1)}${neutral && v !== 'normal' ? ` (dL ${nStep.toFixed(1)})` : ''} / ${a2.toFixed(1)}`);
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
  return { problems, fails, lookFails, md: md.join('\n') };
}

// ─────────────────────────────────────────────────────────────────────────────────────────────── writing ────
const lines = (o, ind) => Object.entries(o).map(([k, v]) => `${ind}${k}: ${v};`).join('\n');
/** One set of tokens for light and one for dark, under a selector, each scheme in its own place (the look builder's
 * way). lightOnly: the light set stands under no query (dark, below it, wins where it applies); else each scheme is
 * under its own query and its own data-theme, so that neither leaks into the other. */
function schemes(sel, L, D, lightOnly) {
  const out = [];
  if (Object.keys(L).length) out.push(lightOnly ? `${sel} {\n${lines(L, '  ')}\n}` : `@media (prefers-color-scheme: light) {\n  ${sel}:not([data-theme="dark"]) {\n${lines(L, '    ')}\n  }\n}\n${sel}[data-theme="light"] {\n${lines(L, '  ')}\n}`);
  if (Object.keys(D).length) out.push(`@media (prefers-color-scheme: dark) {\n  ${sel}:not([data-theme="light"]) {\n${lines(D, '    ')}\n  }\n}\n${sel}[data-theme="dark"] {\n${lines(D, '  ')}\n}`);
  return out.join('\n') + '\n';
}
const ACC = ':not([data-accent="brand"])';
function standardCss(theme, T) {
  const sel = `:root[data-look="night"][data-palette="${theme.name}"]`;
  const [gl, al] = split(T.light), [gd, ad] = split(T.dark);
  // the ground first; the accents under :not([data-accent="brand"]), so Brand blue simply leaves them to the look
  return `/* ── ${theme.label}: ${theme.idea} */\n` + schemes(sel, gl, gd, true)
    + `/* ${theme.label}'s own accents: ${theme.accents || ''} */\n` + schemes(sel + ACC, al, ad, true);
}
function highCss(theme, T, H, brandH) {
  const sel = theme.default ? ':root[data-look="night"][data-contrast="high"]:not([data-palette])' : `:root[data-look="night"][data-palette="${theme.name}"][data-contrast="high"]`;
  const diff = (s) => Object.fromEntries(Object.entries(H[s]).filter(([k, v]) => T[s][k] !== v));
  const L = diff('light'), D = diff('dark');
  const head = `/* ── ${theme.label}, high contrast: ${Object.keys(L).length} tokens in light and ${Object.keys(D).length} in dark move by the 'high' ladder */\n`;
  if (theme.default) return head + schemes(sel, L, D);
  const [gl, al] = split(L), [gd, ad] = split(D);
  let out = head + schemes(sel, gl, gd) + schemes(sel + ACC, al, ad);
  // Brand blue on this theme, high: the look's accents as the high setting makes them for Cobalt
  if (brandH) out += `/* ${theme.label} with Brand blue, high contrast: Cobalt's high accents */\n` + schemes(sel + '[data-accent="brand"]', brandH.light, brandH.dark);
  return out;
}

/** A theme's tokens, light and dark. A value of 'look' (the dark focus ring) writes no token: the look's own shows. */
const dropLook = (o) => o;
const tokensOf = (theme) => ({ light: dropLook(block('light', theme.light), theme.light), dark: dropLook(block('dark', theme.dark), theme.dark) });
/** Split a block into its ground and its accents (ACCENT): the accents are written apart, so that Brand blue
 * (data-accent="brand") leaves them out and the look's own smalt and cerulean show over the theme's ground. */
const split = (o) => [Object.fromEntries(Object.entries(o).filter(([k]) => !ACCENT.has(k))), Object.fromEntries(Object.entries(o).filter(([k]) => ACCENT.has(k)))];

function main() {
  const args = process.argv.slice(2);
  const flag = (n) => { const i = args.indexOf(n); return i < 0 ? null : args.splice(i, 2)[1]; };
  const tableFile = flag('--table'), only = flag('--only'), checkOnly = args.includes('--check');
  console.log('APCA-W3 against its published examples:', APCA_TESTS.map(([t, b, w]) => `${t} on ${b} ${apca(parseHex(t), parseHex(b)).toFixed(3)} (published ${w})`).join('; '), apcaOk ? '-> used' : '-> NOT used');
  let md = `# Contrast tables of the night look's themes\n\nWritten by process/looks/night/palettes.cjs from palettes.json. WCAG 2 ratios (4.5:1 text, 3:1 marks); APCA Lc (APCA-W3 0.0.98G-4g${apcaOk ? ', checked against its published examples' : ', NOT verified'}); OKLab distances x100; colour vision simulated with Machado, Oliveira and Fernandes (2009), severity 1.0, in linear sRGB (colorspacious 1.1.2's matrices; cb.cjs tests the simulation against colorspacious's output). Cobalt's standard values are the look's own, read from look.src.css's token blocks (palettes.json keeps only its gradients). Each theme is checked with its own accents and with Brand blue (the look's own accents over its ground); a failure of the look's own smalt (on Cobalt, or with Brand blue) is reported as the look's and not counted.\n`;
  let std = '', hi = '', allP = [], allF = [], allL = [];
  const summary = [];
  // every theme's solid marks (rulings-5, 19): Cobalt's are the look's own; the others are made from them
  for (const t of spec.themes) for (const sc of ['dark', 'light']) t[sc] = withMarks(sc, t[sc], spec.themes.find((x) => x.default)[sc]);
  const cobalt = spec.themes.find((t) => t.default), cobaltH = highOf(cobalt);
  const Tc = tokensOf(cobalt), Hc = tokensOf(cobaltH);
  const accentDiff = (s) => Object.fromEntries(Object.entries(split(Hc[s])[1]).filter(([k, v]) => Tc[s][k] !== v));
  const brandHigh = { light: accentDiff('light'), dark: accentDiff('dark') };
  // the switch's swatches (js/shell.js): each theme's ground, panel, button, "where you are" and rose, as tokens that
  // stand whatever theme is on, in the scheme on screen; with Brand blue, every theme's button and "where you are" are
  // the look's own
  const swOf = (t, pre) => [['ground', t[pre].bg], ['panel', t[pre].panel], ['do', t[pre].btn], ['on', t[pre].onBtn], ['here', t[pre].hereMark], ['rose', t[pre].bad], ['field', t[pre].roseField], ['edge', t[pre].line], ['light', t[pre].swatchLight || t[pre].surface]];
  const sw = (pre) => Object.fromEntries(spec.themes.flatMap((t) => swOf(t, pre).map(([k, v]) => [`--sw-${t.name}-${k}`, css(v)])));
  const swBrand = (pre) => Object.fromEntries(spec.themes.flatMap((t) => [['do', cobalt[pre].btn], ['on', cobalt[pre].onBtn], ['here', cobalt[pre].hereMark]].map(([k, v]) => [`--sw-${t.name}-${k}`, css(v)])));
  // the candidates that lost (palettes.json "tried": each its base theme with other accents) are written only with --tried, for a picture
  const baseOf = (t) => spec.themes.find((b) => b.name === t.base) || {};
  const tried = args.includes("--tried") ? (spec.tried || []).map((t) => ({ ...baseOf(t), ...t, label: t.label || t.name, default: false, dark: { ...baseOf(t).dark, ...t.dark }, light: { ...baseOf(t).light, ...t.light } })) : [];
  for (const theme of spec.themes.concat(tried)) {
    if (only && !only.split(',').includes(theme.name)) continue;
    const hTheme = highOf(theme), T = tokensOf(theme), H = tokensOf(hTheme);
    const runs = [[theme, false], [hTheme, true]];
    if (!theme.default) runs.push([branded(theme, cobalt), false], [branded(hTheme, cobaltH), true]);
    for (const [th, isHigh] of runs) {
      const c = check(th, isHigh);
      const name = `${theme.label}${th.brand ? ' with Brand blue' : ''}${isHigh ? ', high contrast' : ''}`;
      md += `\n## ${name}${theme.default ? ' (the default)' : ''}\n` + c.md + '\n';
      console.log(`\n== ${theme.name}${th.brand ? ' brand' : ''}${isHigh ? ' high' : ''}${theme.default && !isHigh ? ' (the look\'s own tokens)' : ''}: rule ${c.problems.length ? c.problems.join('; ') : 'all checks pass'} | contrast ${c.fails.length ? [...new Set(c.fails)].join('; ') : 'all pairs pass'}${c.lookFails.length ? ' | the look\'s own (not counted): ' + [...new Set(c.lookFails)].join('; ') : ''}`);
      summary.push(`| ${name} | ${c.problems.length} | ${new Set(c.fails).size} | ${c.lookFails.length ? [...new Set(c.lookFails)].join('; ') : ''} |`);
      allP = allP.concat(c.problems.map((x) => theme.name + (th.brand ? ' brand' : '') + (isHigh ? ' high' : '') + ': ' + x)); allF = allF.concat(c.fails); allL = allL.concat(c.lookFails);
    }
    if (!theme.default) std += '\n' + standardCss(theme, T);
    hi += '\n' + highCss(theme, T, H, theme.default ? null : brandHigh);
  }
  md = md.replace('\n', `\n\n| theme | rule problems | contrast failures | the look's own (reported, not counted) |\n|---|---|---|---|\n${summary.join('\n')}\n\n`);
  if (!checkOnly && !only) {
    fs.writeFileSync(sheet, `/*
 * looks/night/palettes.css: the look's themes, WRITTEN by process/looks/night/palettes.cjs from palettes.json. Do not
 * edit: change the record and run it again. index.html loads it after look.css and sets, before the first paint,
 * data-palette="verdigris|walnut|pewter" on <html> (none for Cobalt, the default: the look's own tokens),
 * data-contrast="high" for the contrast setting and data-accent="brand" for Brand blue; js/shell.js offers all three.
 * Each theme sets every colour token of the look and --lk-shade-rgb (its near-black for shadows); its accents (the
 * one action, "where you are", the data ink, the focus ring by day, the mark) stand in a block of their own under
 * :not([data-accent="brand"]), so that Brand blue leaves the look's own smalt and cerulean over the theme's ground.
 * Rose, amber and green are the look's own in every theme. The dark focus ring is the look's own (no token here).
 */

/* ── the switch's swatches: a tiny picture of each theme, in the scheme on screen */
${schemes(':root[data-look="night"]', sw('light'), sw('dark'), true)}/* with Brand blue: every theme's button and "where you are" are the look's own */
${schemes(':root[data-look="night"][data-accent="brand"]', swBrand('light'), swBrand('dark'), true)}${std}
/* ═══════════════════════════════════════════════════════════════ the contrast setting: high, over each theme ═══ */
${hi}`);
    console.log('\nwrote', path.relative(process.cwd(), sheet));
  }
  if (tableFile) { fs.writeFileSync(tableFile, md); console.log('wrote', tableFile); }
  console.log(`\n${allP.length} rule problems, ${allF.length} contrast failures${allL.length ? `; the look's own, reported and not counted: ${[...new Set(allL)].length}` : ''}`);
  process.exitCode = allP.length || allF.length ? 1 : 0;
}

/** The solid marks of every theme, standard and high, dark and light, against their panel and card (rulings-5, 19):
 *  the build of the look prints it (build.cjs). Returns { lines, fails }. Cobalt's are read from look.src.css afresh. */
function marksReport() {
  const lines = [], fails = [];
  const base = spec.themes.find((t) => t.default);
  for (const t0 of spec.themes) {
    const t = { ...t0, dark: withMarks('dark', { ...t0.dark }, base.dark), light: withMarks('light', { ...t0.light }, base.light) };
    for (const [th, hi] of [[t, false], [highOf(t), true]]) for (const sc of ['dark', 'light']) {
      const p = th[sc];
      const worst = MARK_KEYS.map((k) => [k, Math.min(...MARK_GROUNDS.map((g) => wcag(rgb(p[k]), rgb(p[g]))))]);
      const bad = worst.filter(([, v]) => v < MARK_NEED);
      bad.forEach(([k, v]) => fails.push(`${t.name}${hi ? ' high' : ''} ${sc} ${k} ${v.toFixed(2)}`));
      lines.push(`${(t.name + (hi ? ' high' : '')).padEnd(15)} ${sc.padEnd(5)} ` + worst.map(([k, v]) => `${k} ${hexOf(rgb(p[k]))} ${v.toFixed(2)}`).join('  '));
    }
  }
  return { lines, fails };
}

module.exports = { spec, rgb, lchOf, hexOf, parseHex, over, wcag, dE, linOf, ofLin, simulate, CVD, VISION, highOf, marksReport };
if (require.main === module) main();
