// captions.cjs: read the walkthrough scripts (scripts/journeys/<id>.cjs) and write site/videos.json, the list the
// presenting page is built from: each walkthrough's job, variation, scenario, its opening title card and its captions
// in order, and the page of the prototype it opens (a script's own "page: '…'", else index.html). The captions are the
// scripts' own, so the page never says something a video does not.
//
//   node scripts/captions.cjs            # writes site/videos.json and prints one line a walkthrough
const fs = require('node:fs'), path = require('node:path');
const here = path.join(__dirname, '..');
const VARIATION = { a1: 'Quick', a2: 'Detailed', a3: 'Something is off', b1: 'Quick', b2: 'Detailed', b3: 'The data is fine', b4: 'The rule should change',
  c1: 'Quick', c2: 'Detailed', c3: 'Into the data', c4: 'Is the number right?', d1: 'The first morning' };
// A JavaScript string literal at the start of `text` ('…', "…" or `…`), unescaped; null where there is none.
function literal(text) {
  const q = text[0];
  if (q !== "'" && q !== '"' && q !== '`') return null;
  let out = '';
  for (let i = 1; i < text.length; i++) {
    const c = text[i];
    if (c === '\\') { const n = text[++i]; out += n === 'n' ? ' ' : n === 'u' ? String.fromCharCode(parseInt(text.slice(i + 1, i + 5), 16)) : n; if (n === 'u') i += 4; continue; }
    if (c === q) return { value: out, rest: text.slice(i + 1) };
    out += c;
  }
  return null;
}
const videos = [];
for (const file of fs.readdirSync(path.join(here, 'scripts/journeys')).filter((f) => /^[a-d]\d\.cjs$/.test(f)).sort()) {
  const id = file.slice(0, 2), src = fs.readFileSync(path.join(here, 'scripts/journeys', file), 'utf8');
  const scenario = (/scenario:\s*'([^']+)'/.exec(src) || [])[1] || '';
  const page = (/\bpage:\s*'([^']+)'/.exec(src) || [])[1] || 'index.html';
  let title = '', sub = '';
  const steps = [];
  const call = /(?:\bv\.(title|say)|(?:await|=)\s+(say))\(\s*/g;      // v.say('…'), or a script's own say('…') around it
  for (let m; (m = call.exec(src));) {
    const first = literal(src.slice(call.lastIndex));
    if (!first || !first.value) continue;
    if ((m[1] || m[2]) === 'say') { steps.push(first.value); continue; }
    if (title) continue;                                   // the first title card names the walkthrough; later ones are time jumps and the end
    title = first.value;
    const second = literal(first.rest.replace(/^\s*,\s*/, ''));
    sub = second ? second.value : '';
  }
  videos.push({ id, job: id[0], variation: VARIATION[id] || '', title, sub, scenario, page, steps });
  console.log(id, '|', page + '#' + scenario, '|', title, '|', steps.length, 'captions');
}
fs.writeFileSync(path.join(here, 'site/videos.json'), JSON.stringify(videos, null, 2) + '\n');
