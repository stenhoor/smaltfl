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
