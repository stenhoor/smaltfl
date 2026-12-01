const c = require('./col.cjs'); const H = (x) => c.hex(c.parse(x));
const S = {
  dark: {
    pane: H('oklch(.2 .034 265)'), card: H('oklch(.18 .032 265)'), panel: H('oklch(.25 .036 265)'), tile: H('oklch(.285 .036 265)'), tileTop: H('oklch(.305 .038 265)'),
    ink: H('oklch(.965 .01 265)'), ink2: H('oklch(.885 .02 265)'), muted: H('oklch(.77 .03 265)'),
    rose: '#ff86b5', roseField: '#511f31', link: '#9db4f5', here: '#5cbde8', focus: '#ff8a5c', warn: '#e8b866', ok: '#67d391', btn: '#3a68d8', onBtn: '#ffffff', pill: '#ff86b5', onPill: '#2b0716',
  },
  light: {
    pane: H('oklch(.968 .013 265)'), card: H('oklch(.988 .005 265)'), panel: '#ffffff', tile: '#ffffff', tileTop: '#ffffff',
    ink: H('oklch(.2 .05 265)'), ink2: H('oklch(.36 .05 265)'), muted: H('oklch(.49 .045 265)'),
    rose: '#a3195b', roseField: '#ffe4ed', link: '#003399', here: '#0b6a91', hereMark: '#0e7fae', focus: '#003399', warn: '#8a5a12', ok: '#1d6b3a', btn: '#003399', onBtn: '#ffffff', pill: '#a3195b', onPill: '#ffffff',
  },
};
S.dark.band = c.hex(c.over(c.oklchToRgb(.47,.15,0), 0.6, S.dark.panel));
S.light.band = c.hex(c.over(c.oklchToRgb(.9,.06,0), 0.95, '#ffffff'));
S.dark.bandSel = c.hex(c.over([92, 189, 232], 0.1, S.dark.card));
S.light.bandSel = c.hex(c.over([14, 127, 174], 0.05, S.light.card));
S.dark.wpill = S.dark.roseField; S.light.wpill = S.light.roseField;
const f = (x) => x.toFixed(2);
for (const k of ['dark', 'light']) {
  const t = S[k]; const out = [];
  const row = (name, fg, bgs, need) => out.push(name.padEnd(30) + bgs.map((b) => b + ' ' + f(c.contrast(t[fg] || fg, t[b] || b)) + ((c.contrast(t[fg] || fg, t[b] || b) < need) ? ' FAIL' : '')).join('  '));
  console.log('== ' + k, JSON.stringify(t));
  row('ink (4.5)', 'ink', ['pane', 'card', 'panel', 'tile', 'band', 'roseField'], 4.5);
  row('ink-2 (4.5)', 'ink2', ['pane', 'card', 'panel', 'tile', 'band', 'roseField'], 4.5);
  row('muted (4.5)', 'muted', ['pane', 'card', 'panel', 'tile', 'band', 'roseField', 'bandSel'], 4.5);
  row('rose text (4.5)', 'rose', ['card', 'panel', 'wpill', 'roseField'], 4.5);
  row('Paused pill text (4.5)', 'onPill', ['pill'], 4.5);
  row('Paused pill vs band (3)', 'pill', ['band'], 3);
  row('link (4.5)', 'link', ['panel', 'pane', 'card'], 4.5);
  row('cerulean text (4.5)', 'here', ['card', 'panel', 'tile'], 4.5);
  row('cerulean marks (3)', t.hereMark ? 'hereMark' : 'here', ['card', 'bandSel', 'tile', 'panel', 'pane'], 3);
  row('focus ring (3)', 'focus', ['pane', 'card', 'panel', 'tile', 'tileTop', 'roseField', 'band', 'bandSel', 'btn'], 3);
  row('Decide text (4.5)', 'onBtn', ['btn'], 4.5);
  row('Decide vs panel (3)', 'btn', ['panel'], 3);
  row('amber glyph (3)', 'warn', ['tile', 'card', 'panel'], 3);
  row('green tick (3)', 'ok', ['panel', 'pane'], 3);
  row('rose glyph (3)', 'rose', ['roseField', 'band'], 3);
  console.log(out.join('\n'));
  console.log('rose cell vs raised tile  dE2000', f(c.de2000(t.roseField, t.tile)), ' (vs tile top', f(c.de2000(t.roseField, t.tileTop)) + ')  dE76', f(c.de76(t.roseField, t.tile)), '  vs field dE2000', f(c.de2000(t.roseField, t.card)));
}
