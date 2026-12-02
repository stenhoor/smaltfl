// build.cjs: the look in force, from its sources (run: node process/looks/night/build.cjs).
// look.src.css -> app/looks/night/look.css and look.src.js -> app/looks/night/look.js. The source writes each dark block once, as
//   /*@dark*/ { ...declarations... } /*@end*/      (tokens: on :root)
//   /*@dark SELECTOR-TAIL*/ { ... } /*@end*/       (a rule: :root[data-look="night"] is put before SELECTOR-TAIL)
// and the builder writes it twice: under prefers-color-scheme dark (not forced light) and under data-theme="dark".
// Then it checks the contrast of the token blocks (contrast.cjs, which prints the whole table) and says what fails.
const fs = require('node:fs'), path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, 'look.src.css'), 'utf8');
const R = ':root[data-look="night"]';
const out = src.replace(/\/\*@dark([^*]*)\*\/\s*\{([\s\S]*?)\}\s*\/\*@end\*\//g, (all, tail, body) => {
  tail = tail.trim();
  const sels = (tail ? tail.split(/\s*,\s*/) : ['']);
  const a = sels.map((t) => R + ':not([data-theme="light"])' + (t ? ' ' + t : '')).join(',\n    ');
  const b = sels.map((t) => R + '[data-theme="dark"]' + (t ? ' ' + t : '')).join(',\n  ');
  return '@media (prefers-color-scheme: dark) {\n  ' + a + ' {' + body.replace(/\n/g, '\n  ') + '}\n}\n' + b + ' {' + body + '}';
});
const dest = path.join(__dirname, '../../../app/looks/night/look.css');
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, out);
console.log('wrote', dest, out.length, 'bytes');
// the script: the Twin's paths from the brand kit's own file
const svg = fs.readFileSync(path.join(__dirname, '../../../../../docs/public/twin-mark.svg'), 'utf8');
const paths = [...svg.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1]);
if (paths.length !== 3) throw new Error('twin paths? ' + paths.length);
const js = fs.readFileSync(path.join(__dirname, 'look.src.js'), 'utf8').replace('__TWIN__', JSON.stringify(paths));
fs.writeFileSync(path.join(__dirname, '../../../app/looks/night/look.js'), js);
console.log('wrote look.js', js.length, 'bytes');
// the contrast of the two token blocks (node process/looks/night/contrast.cjs prints the table)
const fails = require('./contrast.cjs').run({ quiet: true });
console.log(fails.length ? 'contrast: ' + fails.length + ' below the line\n  ' + fails.join('\n  ') : 'contrast: every role passes (dark and light)');
// each theme's solid marks (--lk-mark and its amber, rose and ink: rulings-5, 19), 3:1 on its panel and card, as
// palettes.cjs makes them (palettes.cjs writes them into palettes.css; run it after this)
const marks = require('./palettes.cjs').marksReport();
console.log('marks, the worst of panel and card:\n  ' + marks.lines.join('\n  '));
console.log(marks.fails.length ? 'marks: ' + marks.fails.length + ' below 3:1\n  ' + marks.fails.join('\n  ') : 'marks: every theme\'s marks hold 3:1 on its panel and card (dark and light, standard and high)');
if (marks.fails.length) process.exitCode = 1;
