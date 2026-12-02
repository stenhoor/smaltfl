// contrast.cjs: the night look's contrast, read from its own token blocks (run: node process/looks/night/contrast.cjs).
//
// Each role is a token of look.src.css (light block, dark block); a colour with an alpha is laid over the surface it
// stands on. Text needs 4.5:1, marks and controls 3:1 (WCAG 2.2). Prints a table a scheme and exits 1 on a failure.
// build.cjs requires it and prints only what fails. A theme sets the same token names, so the same rows hold for it.
'use strict';
const fs = require('node:fs'), path = require('node:path');
const c = require('./col.cjs');

function surfaces(scheme) {
  const css = fs.readFileSync(path.join(__dirname, 'look.src.css'), 'utf8');
  const T = c.tokens(css)[scheme];
  const R = (name, under, stop) => c.hex(c.resolve(T[name], T, under, stop));
  const t = {};
  t.pane = R('--surface');
  t.card = R('--lk-card');
  t.panel = R('--raise-bg');
  t.tile = R('--lk-tile', t.card, -1);
  t.tileTop = R('--lk-tile', t.card, 0);
  t.ink = R('--ink'); t.ink2 = R('--ink-2'); t.muted = R('--muted');
  t.rose = R('--bad'); t.roseField = R('--lk-rose', t.card); t.link = R('--action');
  t.here = R('--lk-here'); t.hereMark = R('--lk-here-mark'); t.focus = R('--lk-focus');
  t.warn = R('--warn'); t.ok = R('--ok');
  t.btn = R('--lk-do'); t.onBtn = R('--lk-on-do'); t.pill = R('--lk-pill'); t.onPill = R('--lk-on-pill');
  t.band = R('--lk-band-rose', t.panel, 0);                 // the rose masthead, at its top
  t.bandSel = R('--lk-band', t.card);                       // the selected week's band on the calendar's field
  t.bandTile = R('--lk-band', t.tile);                      // ... and over a raised tile's edge
  t.dataTile = R('--lk-data', t.tile); t.dataTileTop = R('--lk-data', t.tileTop); t.dataPane = R('--lk-data', t.pane); t.dataCard = R('--lk-data', t.card); t.dataPanel = R('--lk-data', t.panel);
  t.wpill = t.roseField;
  return t;
}

function table(scheme) {
  const t = surfaces(scheme), rows = [], fails = [];
  const f = (x) => x.toFixed(2);
  const row = (name, fg, bgs, need) => {
    const cells = bgs.map((b) => {
      const r = c.contrast(t[fg], t[b]);
      if (r < need) fails.push(scheme + ': ' + name + ' on ' + b + ' ' + f(r));
      return b + ' ' + f(r) + (r < need ? ' FAIL' : '');
    });
    rows.push(name.padEnd(30) + cells.join('  '));
  };
  row('ink (4.5)', 'ink', ['pane', 'card', 'panel', 'tile', 'band', 'roseField', 'bandSel'], 4.5);
  row('ink-2 (4.5)', 'ink2', ['pane', 'card', 'panel', 'tile', 'band', 'roseField', 'bandSel'], 4.5);
  // on the rose field and the rose band the look sets --muted to the second ink (rulings 10: the field a step lighter
  // than every tile), so the label colour there is ink-2, checked in the row above
  row('muted (4.5)', 'muted', ['pane', 'card', 'panel', 'tile', 'bandSel'], 4.5);
  row('rose text (4.5)', 'rose', ['card', 'panel', 'wpill', 'roseField'], 4.5);
  row('Paused pill text (4.5)', 'onPill', ['pill'], 4.5);
  row('Paused pill vs band (3)', 'pill', ['band'], 3);
  row('link (4.5)', 'link', ['panel', 'pane', 'card'], 4.5);
  row('cerulean text (4.5)', 'here', ['card', 'panel', 'tile'], 4.5);
  row('cerulean marks (3)', 'hereMark', ['card', 'bandSel', 'tile', 'panel', 'pane'], 3);
  row('echo on the rose band (3)', 'here', ['band'], 3);
  // the ring stands 2 px outside what it marks (the kit's outline-offset), so on the filled button it lies on the
  // panel, not on the button's fill: the panel is its ground there
  row('focus ring (3)', 'focus', ['pane', 'card', 'panel', 'tile', 'tileTop', 'roseField', 'band', 'bandSel'], 3);
  row('Decide text (4.5)', 'onBtn', ['btn'], 4.5);
  row('Decide vs panel (3)', 'btn', ['panel'], 3);
  row('amber glyph (3)', 'warn', ['tile', 'card', 'panel', 'bandSel'], 3);
  row('green tick (3)', 'ok', ['panel', 'pane'], 3);
  row('rose glyph (3)', 'rose', ['roseField', 'band'], 3);
  row('data ink (3)', 'dataTile', ['tile'], 3);
  row('data ink, tile top (3)', 'dataTileTop', ['tileTop'], 3);
  row('data ink, pane (3)', 'dataPane', ['pane'], 3);
  rows.push('data ink on card / panel'.padEnd(30) + 'card ' + f(c.contrast(t.dataCard, t.card)) + '  panel ' + f(c.contrast(t.dataPanel, t.panel)) + '   (ticks on the field, squares on the panel)');
  rows.push('week band vs field'.padEnd(30) + 'dE2000 ' + f(c.de2000(t.bandSel, t.card)) + '   band ' + t.bandSel + ' on field ' + t.card + ' (a band you can see: over 2)');
  rows.push('lightness: rose field, band'.padEnd(30) + 'L ' + f(c.rgbToOklch(c.parse(t.roseField)).L) + ' / ' + f(c.rgbToOklch(c.parse(t.band)).L) + '  vs tile top ' + f(c.rgbToOklch(c.parse(t.tileTop)).L) + ', panel ' + f(c.rgbToOklch(c.parse(t.panel)).L) + '   (dark: what waits now the lightest field, rulings 10)');
  if (scheme === 'dark') {
    const Lr = c.rgbToOklch(c.parse(t.roseField)).L, Lb = c.rgbToOklch(c.parse(t.band)).L, Lt = Math.max(c.rgbToOklch(c.parse(t.tileTop)).L, c.rgbToOklch(c.parse(t.panel)).L);
    if (Lr - Lt < 0.1) fails.push(scheme + ': rose field only ' + f(Lr - Lt) + ' lighter than a tile (0.10)');
    if (Lb - Lt < 0.1) fails.push(scheme + ': rose band only ' + f(Lb - Lt) + ' lighter than the panel (0.10)');
  }
  // the keyboard's ring has no hue (rulings 20): it never reads as amber, rose or where you are
  const fc = c.rgbToOklch(c.parse(t.focus)).C;
  rows.push('focus ring chroma'.padEnd(30) + 'C ' + fc.toFixed(3) + '   (a neutral: under 0.03)');
  if (fc >= 0.03) fails.push(scheme + ': focus ring has a hue (chroma ' + fc.toFixed(3) + ')');
  rows.push('rose cell vs raised tile'.padEnd(30) + 'dE2000 ' + f(c.de2000(t.roseField, t.tile)) + '   vs tile top ' + f(c.de2000(t.roseField, t.tileTop)) + '   vs field ' + f(c.de2000(t.roseField, t.card)));
  rows.push('where you are vs green'.padEnd(30) + 'OKLab ' + f(c.oklabDistance(t.hereMark, t.ok)) + '   data ink vs green ' + f(c.oklabDistance(t.dataPanel, t.ok)) + '   (each at least 15)');
  return { scheme, t, rows, fails };
}

function run(opts) {
  const all = ['dark', 'light'].map(table);
  if (!(opts && opts.quiet)) {
    all.forEach((x) => {
      console.log('== ' + x.scheme + '  ' + Object.keys(x.t).map((k) => k + ' ' + x.t[k]).join(' · '));
      console.log(x.rows.join('\n'));
    });
  }
  return all.reduce((a, x) => a.concat(x.fails), []);
}

module.exports = { run, surfaces };
if (require.main === module) {
  const fails = run();
  console.log(fails.length ? '\n' + fails.length + ' below the line:\n  ' + fails.join('\n  ') : '\nall pass');
  process.exit(fails.length ? 1 : 0);
}
