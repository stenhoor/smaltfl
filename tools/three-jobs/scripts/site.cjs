// site.cjs: put together what is published: the page that presents the prototype and its walkthroughs, the
// prototype itself beside it, the videos, their posters and the screenshots the page shows.
//
//   node scripts/site.cjs [--out out/site] [--videos out]
//
// It reads site/index.html (the page, with {{passes}}, {{changes}}, {{jobs}}, {{scenarios}}, {{real}}, {{acted}}, {{asks}} to fill),
// site/content.json (the words for those) and site/videos.json (one entry a walkthrough: id, job, variation, title,
// sub, scenario, steps), and writes OUT/index.html, OUT/app/ (a copy of app/), OUT/videos/<id>.mp4,
// OUT/posters/<id>.jpg and OUT/shots/. A video over 14 MB is encoded again a little smaller, since a host may refuse
// a larger file. It also writes OUT/prototype.html: app/index.html without its outer tags, for a host that wraps a
// page in a document of its own. Its last line is the list of files, as JSON.
//
// A pass with "form": "pictures" is told in pictures (picturesOf below): run scripts/site-shots.cjs first, which takes
// the numbered pictures and writes site/shots/overview-<n>.json (one a pass), the callouts each carries; its key is
// printed from those. The coffee company's pass (site/shots/coffee-1.json) is read the same way. A pass may name its
// page of the prototype ("page": "coffee/index.html"; else index.html), its own walkthrough ("video": "d1", shown under
// its title with its poster and its captions), and "stay": true to stand open beside the latest; a walkthrough's page
// is site/videos.json's "page".
const fs = require('node:fs'), path = require('node:path'), { execFileSync } = require('node:child_process');

const a = process.argv.slice(2);
const take = (k, d) => { const i = a.indexOf(k); return i < 0 ? d : a[i + 1]; };
const here = path.join(__dirname, '..');
const out = path.resolve(take('--out', path.join(here, 'out/site'))), vids = path.resolve(take('--videos', path.join(here, 'out')));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');
const copyDir = (from, to, skip = () => false) => {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const f = path.join(from, e.name), t = path.join(to, e.name);
    if (skip(f)) continue;
    if (e.isDirectory()) copyDir(f, t, skip); else fs.copyFileSync(f, t);
  }
};
const clock = (s) => { const t = Math.round(s); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
const seconds = (f) => { try { return +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim(); } catch (e) { return 0; } };

fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const content = JSON.parse(read('site/content.json')), videos = JSON.parse(read('site/videos.json'));

// The prototype, as it is; and the same page without its outer tags.
copyDir(path.join(here, 'app'), path.join(out, 'app'), (f) => /package\.json$/.test(f));
// this copy of the prototype knows the way back to the page that presents it (the frame shows it by its Demo control)
{
  const f = path.join(out, 'app/index.html'), html = fs.readFileSync(f, 'utf8');
  fs.writeFileSync(f, html.replace('<script src="js/data.js"></script>', '<script>window.__walkthroughs = "../index.html#walkthroughs";</script>\n<script src="js/data.js"></script>'));
}
const page = read('app/index.html');
const head = (page.match(/<head>([\s\S]*?)<\/head>/) || [, ''])[1].replace(/<meta charset[^>]*>\s*/i, '').replace(/<meta name="viewport"[^>]*>\s*/i, '');
const body = (page.match(/<body[^>]*>([\s\S]*?)<\/body>/) || [, ''])[1];
// the host's own gutters are asked away: the prototype is a whole window, with margins of its own
fs.writeFileSync(path.join(out, 'prototype.html'), '<meta name="claude:viewport-fit-sides" content="cover">\n' + head.trim() + '\n' + body.trim() + '\n');

// Videos and posters.
fs.mkdirSync(path.join(out, 'videos')); fs.mkdirSync(path.join(out, 'posters'));
for (const v of videos) {
  const src = path.join(vids, v.id + '.mp4'), to = path.join(out, 'videos', v.id + '.mp4');
  if (!fs.existsSync(src)) { v.missing = true; continue; }
  if (fs.statSync(src).size > 14e6) execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', src, '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', to]);
  else fs.copyFileSync(src, to);
  v.seconds = seconds(to); v.mb = fs.statSync(to).size / 1e6;
  const poster = path.join(vids, v.id + '.jpg'); if (fs.existsSync(poster)) fs.copyFileSync(poster, path.join(out, 'posters', v.id + '.jpg'));
}
if (fs.existsSync(path.join(here, 'site/shots'))) copyDir(path.join(here, 'site/shots'), path.join(out, 'shots'));
// the pictures of a page as it was before a pass on it: kept in the repository, since they cannot be taken again
if (fs.existsSync(path.join(here, 'site/before'))) copyDir(path.join(here, 'site/before'), path.join(out, 'shots'));
// the pictures of what a pass tried before choosing (site/tried/<pass>/), kept for the same reason
if (fs.existsSync(path.join(here, 'site/tried'))) for (const d of fs.readdirSync(path.join(here, 'site/tried'))) copyDir(path.join(here, 'site/tried', d), path.join(out, 'shots'));

// The page.
const pic = (name, alt) => `<img class="only-light" src="shots/${name}-light.png" alt="${esc(alt)}" loading="lazy"><img class="only-dark" src="shots/${name}-dark.png" alt="" loading="lazy">`;
const changes = content.changes.map((c) => `<article class="change"><figure>${pic(c.shot, c.alt)}</figure><blockquote>${esc(c.said)}</blockquote><p>${esc(c.now)}</p></article>`).join('\n    ');
const card = (v) => `<article class="vid" id="${v.id}">
        <div class="vid-frame">${v.missing ? '' : `<video controls preload="none" playsinline muted poster="posters/${v.id}.jpg" src="videos/${v.id}.mp4"></video>`}</div>
        <div class="vid-top"><span class="chip">${esc(v.variation)}</span><span class="num">${v.seconds ? clock(v.seconds) : ''}</span></div>
        <h4>${esc(v.title)}</h4>
        <p>${esc(v.sub)}</p>
        <details><summary>The steps</summary><ol>${v.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></details>
        <a class="try" href="app/${v.page || 'index.html'}#${v.scenario}">Try this scenario</a>
      </article>`;
const jobs = content.jobs.map((j) => `<div class="job" id="job-${j.id}">
    <div class="job-h"><span class="tag">${j.id.toUpperCase()}</span><h3>${esc(j.title)}</h3><p>${esc(j.said)}</p></div>
    <div class="vids">
      ${videos.filter((v) => v.job === j.id).map(card).join('\n      ')}
    </div>
  </div>`).join('\n  ');
const scenarios = content.scenarios.map((s) => `<tr><td><a href="app/index.html#${s.id}">${esc(s.title)}</a></td><td class="mono">${esc(s.today)}</td><td>${esc(s.find)}</td><td class="mono">${esc(s.walks)}</td></tr>`).join('\n        ');
const li = (list) => list.map((t) => `<li>${esc(t)}</li>`).join('\n        ');
const asks = content.asks.map((q) => `<li><b>${esc(q.ask)}</b><span>${esc(q.why)}</span></li>`).join('\n    ');
// A pass on one page (content.passes, the latest first): the page before and now, what the owner said, what changed.
const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const passOf = (p) => `<section class="wrap pass" id="pass-${p.id}">
  <div class="sect-h"><span class="tag">${esc(p.tag)}</span><h2>${esc(p.title)}</h2><p>${esc(p.lead)}</p></div>
  <div class="ba">
    <figure><figcaption>${esc(p.beforeSaid)}</figcaption><div class="shot">${pic(p.before, p.beforeAlt)}</div></figure>
    <figure><figcaption>${esc(p.afterSaid)}</figcaption><div class="shot">${pic(p.after, p.afterAlt)}</div></figure>
  </div>
  ${p.plan ? `<p class="plan"><b>The plan in one sentence.</b> ${esc(p.plan)}</p>` : ''}
  <div class="after"><a class="btn" href="app/index.html#${p.scenario}">${esc(p.open)} ${arrow}</a>${(p.also || []).map((a) => `<a class="more" href="app/index.html#${a.scenario}">${esc(a.label)}</a>`).join('')}</div>
  <ol class="said">
    ${p.said.map((x) => `<li><blockquote>${esc(x.said)}</blockquote><p>${esc(x.now)}</p></li>`).join('\n    ')}
  </ol>
  ${p.states ? `<h3 class="sub">${esc(p.statesTitle || 'The other states')}</h3>
  <div class="states${p.states.length === 4 ? ' four' : ''}">
    ${p.states.map((x) => `<figure${x.phone ? ' class="phone"' : ''}><div class="shot">${pic(x.shot, x.alt)}</div><figcaption>${esc(x.said)}</figcaption></figure>`).join('\n    ')}
  </div>` : ''}
  ${(p.tried || []).map((g) => `<h3 class="sub">${esc(g.title)}</h3>
  ${g.lead ? `<p class="tried-lead">${esc(g.lead)}</p>` : ''}
  <div class="tried${g.tall ? ' tall' : ''}">
    ${g.items.map((x) => `<figure${x.picked ? ' class="picked"' : ''}><div class="shot">${pic(x.shot, x.alt || x.name)}</div><figcaption><b>${esc(x.name)}</b>${x.tag ? `<span class="chip">${esc(x.tag)}</span>` : ''}<span>${esc(x.said)}</span>${x.open ? `<a class="open" href="app/index.html?look=${encodeURIComponent(x.open)}#${p.scenario}">Open it</a>` : ''}</figcaption></figure>`).join('\n    ')}
  </div>`).join('\n  ')}
  ${p.found || p.rules ? `<div class="study">
    ${p.found ? `<div><h3 class="sub">${esc(p.foundTitle || 'What the study found')}</h3><ul class="found">${p.found.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
    ${p.rules ? `<div><h3 class="sub">${esc(p.rulesTitle || 'What practice says')}</h3><ol class="rules">${p.rules.map((r) => `<li><b>${esc(r.rule)}</b><span>${esc(r.from)}</span></li>`).join('')}</ol></div>` : ''}
  </div>` : ''}
  ${p.method ? `<p class="note">${esc(p.method)}</p>` : ''}
  ${p.note ? `<p class="note">${esc(p.note)}</p>` : ''}
</section>`;
// ------------------------------------------------------------------------------------- a pass told in pictures ----
// A pass with form "pictures" (the fourth on the overview): a short head, then exhibits, each one large picture with its
// callouts numbered ON it (scripts/site-shots.cjs takes them and writes site/shots/overview-4.json: which callouts each
// picture carries, in their order, and what they measured), the page before it small, the owner's words it answers,
// and a key of a few words a number. Then small galleries of what was tried, and what is the owner's to overrule.
// every pass's manifest (site/shots/overview-<n>.json), merged: the pictures' names do not repeat across passes
const marksOf = (() => { const all = {}; try { for (const f of fs.readdirSync(path.join(here, 'site/shots'))) if (/^(overview|coffee)-\d+\.json$/.test(f)) Object.assign(all, JSON.parse(fs.readFileSync(path.join(here, 'site/shots', f), 'utf8'))); } catch (e) { /* no pictures yet */ } return all; })();
const shotFile = (name) => `shots/${name}.jpg`;
const img = (name, alt, cls) => `<a class="zoom${cls ? ' ' + cls : ''}" href="${shotFile(name)}" target="_blank" rel="noopener" aria-label="${esc(alt || name)}: open full size"><img src="${shotFile(name)}" alt="${esc(alt || '')}" loading="lazy"></a>`;
// The key of a picture: only the callouts the picture carries, numbered as on it; "{h}" is a measure of the callout.
function keyOf(name, key) {
  if (!key) return '';
  const got = marksOf[name];
  const ids = got ? got.marks.filter((id) => key[id]) : Object.keys(key);
  if (!ids.length) return '';
  const say = (id) => key[id].replace(/\{(\w+)\}/g, (m, k) => (got && got.measures && got.measures[id] && got.measures[id][k] !== undefined ? String(got.measures[id][k]) : '…'));
  return `<ol class="key">${ids.map((id) => `<li><span class="kn" aria-hidden="true">${(got ? got.marks.indexOf(id) : ids.indexOf(id)) + 1}</span>${esc(say(id))}</li>`).join('')}</ol>`;
}
const said = (x) => (x.quote ? `<blockquote class="ex-q">${esc(x.quote)}</blockquote>` : x.ask ? `<p class="ex-ask"><svg viewBox="0 0 24 24" aria-label="You asked" role="img"><path d="M5 5h14v10H10l-4 4v-4H5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>${esc(x.ask)}</p>` : '');

// The colour wheel, drawn from the themes' record (process/looks/night/palettes.json, the look's token blocks as built):
// the three state hues are fixed spokes (rose, amber, green, from the record's own colours), each with the guard the
// record keeps clear either side (rule.keepOff), shaded as kept for states; the rest of the ring is where a theme's own
// accents may live. Each theme is two marks joined by a line: its ground (a square) and its action colour (a circle),
// each at its real hue and as far out as it has colour (chroma, on a square-root scale so the near-neutrals part);
// an action colour under the record's neutral chroma is a hollow circle: neutral, at whatever hue it leans to.
function oklchOf(v) {
  if (Array.isArray(v)) return v;
  const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const n = parseInt(v.slice(1), 16), r = lin(n >> 16 & 255), g = lin(n >> 8 & 255), b = lin(n & 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
  return [L, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360];
}
function wheel(numbers) {
  const pal = JSON.parse(read('process/looks/night/palettes.json')), rule = pal.rule;
  const css = (v) => (Array.isArray(v) ? `oklch(${v[0]} ${v[1]} ${v[2]})` : v);
  const cob = pal.themes.find((t) => t.default) || pal.themes[0], d = cob.dark;
  const W = 640, H = 600, cx = 320, cy = 300, R = 214, ring = 24, Rin = R - ring - 8;
  const f = (v) => Math.round(v * 10) / 10;
  const pt = (h, r) => [cx + r * Math.cos(h * Math.PI / 180), cy - r * Math.sin(h * Math.PI / 180)];
  const arc = (h0, h1, r0, r1) => { const a = pt(h0, r1), b = pt(h1, r1), c = pt(h1, r0), e = pt(h0, r0), big = ((h1 - h0 + 360) % 360) > 180 ? 1 : 0;
    return `M${f(a[0])},${f(a[1])} A${r1},${r1} 0 ${big} 0 ${f(b[0])},${f(b[1])} L${f(c[0])},${f(c[1])} A${r0},${r0} 0 ${big} 1 ${f(e[0])},${f(e[1])}Z`; };
  const wedge = (h0, h1, r1) => { const a = pt(h0, r1), b = pt(h1, r1), big = ((h1 - h0 + 360) % 360) > 180 ? 1 : 0;
    return `M${cx},${cy} L${f(a[0])},${f(a[1])} A${r1},${r1} 0 ${big} 0 ${f(b[0])},${f(b[1])}Z`; };
  const CMAX = 0.2, rOf = (c) => 22 + Math.sqrt(Math.min(c, CMAX) / CMAX) * (Rin - 22);
  const states = [
    { name: 'Waits', v: d.bad, at: rule.rose }, { name: 'Unusual', v: d.warn, at: rule.amber }, { name: 'As usual', v: d.ok, at: rule.green },
  ].map((s) => Object.assign(s, { h: oklchOf(s.v)[2] }));
  const keep = rule.keepOff, parts = [];
  const inGuard = (h) => states.some((s) => Math.abs(((h - s.at + 540) % 360) - 180) < keep);
  // the guards, shaded from the centre out, under everything
  states.forEach((s) => parts.push(`<path d="${wedge(s.at - keep, s.at + keep, R)}" class="wh-guard"/>`));
  // chroma rings: how far out a colour sits
  [0.04, 0.1, 0.2].forEach((c) => parts.push(`<circle cx="${cx}" cy="${cy}" r="${f(rOf(c))}" class="${c === rule.neutral ? 'wh-neutral' : 'wh-cring'}"/>`));
  // the hue ring, faint where it is kept for states
  for (let h = 0; h < 360; h += 5) parts.push(`<path d="${arc(h, h + 5.4, R - ring, R)}" style="fill:oklch(.72 .13 ${h + 2.5})" opacity="${inGuard(h + 2.5) ? 0.28 : 1}"/>`);
  // the state spokes: fixed, at the record's own colours
  states.forEach((s) => {
    const [x1, y1] = pt(s.h, 14), [x2, y2] = pt(s.h, R + 4);
    parts.push(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" class="wh-spoke" style="stroke:${css(s.v)}"/>`);
    const [dx, dy] = pt(s.h, R - ring / 2); parts.push(`<circle cx="${f(dx)}" cy="${f(dy)}" r="9" style="fill:${css(s.v)}" class="wh-dot"/>`);
    const [lx, ly] = pt(s.h, R + 22), c = Math.cos(s.h * Math.PI / 180);
    parts.push(`<text x="${f(lx)}" y="${f(ly) + 5}" class="wh-l wh-b" text-anchor="${c > 0.3 ? 'start' : c < -0.3 ? 'end' : 'middle'}">${esc(s.name)}</text>`);
  });
  // the free arc's name, in the widest stretch between guards
  const gaps = [];
  const sorted = states.map((s) => s.at).sort((a, b) => a - b);
  sorted.forEach((a, i) => { const b = i + 1 < sorted.length ? sorted[i + 1] : sorted[0] + 360; gaps.push([a + keep, b - keep]); });
  const widest = gaps.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0];
  parts.push(`<path d="${arc(widest[0], widest[1], R + 5, R + 11)}" class="wh-free"/>`);
  const freeMid = ((widest[0] + widest[1]) / 2) % 360, [fx, fy] = pt(freeMid, R + 28);
  parts.push(`<text x="${f(fx)}" y="${f(fy) + 6}" class="wh-l wh-c" text-anchor="middle">Theme accents</text>`);
  const [gx, gy] = pt(states[2].at - 12, (R - ring) * 0.74);
  parts.push(`<text x="${f(gx)}" y="${f(gy)}" class="wh-l wh-m" text-anchor="middle">kept for</text><text x="${f(gx)}" y="${f(gy) + 15}" class="wh-l wh-m" text-anchor="middle">states</text>`);
  // the themes: ground (square) to action (circle), at their real hues and chroma
  const themes = pal.themes.map((t) => { const g = oklchOf(t.dark.bg), a = oklchOf(t.dark.btn); return { t, g, a, neutral: a[1] < rule.neutral }; });
  themes.forEach(({ t, g, a, neutral }) => {
    const [gx2, gy2] = pt(g[2], rOf(g[1])), [ax, ay] = pt(a[2], rOf(a[1]));
    parts.push(`<line x1="${f(gx2)}" y1="${f(gy2)}" x2="${f(ax)}" y2="${f(ay)}" class="wh-pair"/>`);
    parts.push(`<rect x="${f(gx2 - 5)}" y="${f(gy2 - 5)}" width="10" height="10" rx="2" style="fill:${css(t.dark.swatchLight || t.dark.bg)}" class="wh-gmark"/>`);
    parts.push(neutral ? `<circle cx="${f(ax)}" cy="${f(ay)}" r="7" class="wh-hollow" style="stroke:${css(t.dark.btn)}"/>`
      : `<circle cx="${f(ax)}" cy="${f(ay)}" r="9" style="fill:${css(t.dark.btn)}" class="wh-dot"/>`);
  });
  // names beside the action marks, laid out so that none overlaps another (pushed down in turn)
  const labels = themes.map(({ t, a, neutral }) => {
    const [ax, ay] = pt(a[2], rOf(a[1])), right = Math.cos(a[2] * Math.PI / 180) >= -0.15;
    return { text: t.label, x: ax + (right ? 14 : -14), y: ay + 5, anchor: right ? 'start' : 'end', w: t.label.length * 8 };
  }).sort((p, q) => p.y - q.y);
  const box = (l) => [l.anchor === 'start' ? l.x : l.x - l.w, l.y - 13, l.w, 17];
  labels.forEach((l, i) => { for (let j = 0; j < i; j++) { const a = box(l), b = box(labels[j]); if (a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3]) l.y = b[1] + b[3] + 13 + 2; } });
  labels.forEach((l) => parts.push(`<text x="${f(l.x)}" y="${f(l.y)}" class="wh-l wh-g" text-anchor="${l.anchor}">${esc(l.text)}</text>`));
  // numbered as the key beside it, in the pictures' own callout style (the guards and the free arc are named on it)
  const num = (n, x, y) => `<g class="wh-n"><circle cx="${f(x)}" cy="${f(y)}" r="11"/><text x="${f(x)}" y="${f(y) + 4.5}" text-anchor="middle">${n}</text></g>`;
  if (numbers) {
    const s0 = pt(states[0].h, R + 4); parts.push(num(1, s0[0] + 16, s0[1] - 14));
    const cobA = themes.find((x) => x.t === cob); const [px, py] = pt(cobA.a[2], rOf(cobA.a[1])); parts.push(num(2, px - 22, py + 2));
    const neu = themes.find((x) => x.neutral); if (neu) { const [nx, ny] = pt(neu.a[2], rOf(neu.a[1])); parts.push(num(3, nx + (Math.cos(neu.a[2] * Math.PI / 180) >= -0.15 ? -18 : 18), ny - 16)); }
  }
  const said = themes.map(({ t, g, a, neutral }) => `${t.label}: ground at ${Math.round(g[2])} degrees, action ${neutral ? 'neutral' : 'at ' + Math.round(a[2]) + ' degrees'}`).join('; ');
  return `<svg class="wheel" viewBox="0 0 ${W} ${H}" role="img" aria-label="The OKLCH hue wheel. The states keep fixed hues: ${states.map((s) => s.name.toLowerCase() + ' at ' + Math.round(s.h)).join(', ')} degrees, each with ${keep} degrees either side kept clear. A theme's own accents live in the rest. ${esc(said)}."><title>What a theme may change, and what it may not</title>${parts.join('')}</svg>`;
}

// The judges' scores, a line a lens: the first round a hollow dot, the last a filled one, a round between them a small
// quiet dot (rounds are given as round1, round2, round3: draw those that are there).
function judgedChart(j) {
  const NAMES = { glance: 'By looking', seven: 'At seven', signal: 'Evidence', craft: 'Craft', holds: 'Holds', owner: 'Owner’s eyes', first: 'First morning' };
  const rounds = ['round1', 'round2', 'round3'].map((k) => j[k]).filter(Boolean);
  const W = 640, row = 34, top = 30, H = top + j.lenses.length * row + 8, x0 = 130, x1 = 610;
  const X = (v) => x0 + (x1 - x0) * v / 10, f = (v) => Math.round(v * 10) / 10;
  const p = [];
  for (let v = 0; v <= 10; v++) p.push(`<line x1="${f(X(v))}" y1="${top - 6}" x2="${f(X(v))}" y2="${H - 8}" class="jd-grid${v % 5 ? '' : ' jd-grid5'}"/>` + (v % 5 ? '' : `<text x="${f(X(v))}" y="${top - 12}" text-anchor="middle" class="jd-ax">${v}</text>`));
  j.lenses.forEach((id, i) => {
    const y = top + i * row + row / 2, vs = rounds.map((r) => r[i]), a = vs[0], b = vs.length > 1 ? vs[vs.length - 1] : null;
    p.push(`<text x="${x0 - 14}" y="${y + 5}" text-anchor="end" class="jd-l">${esc(NAMES[id] || id)}</text><line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" class="jd-track"/>`);
    if (a != null && b != null) p.push(`<line x1="${f(X(a))}" y1="${y}" x2="${f(X(b))}" y2="${y}" class="jd-move"/>`);
    if (a != null) p.push(`<circle cx="${f(X(a))}" cy="${y}" r="7" class="jd-r1"/><text x="${f(X(a))}" y="${y - 12}" text-anchor="middle" class="jd-v">${a}</text>`);
    vs.slice(1, -1).forEach((m) => { if (m != null) p.push(`<circle cx="${f(X(m))}" cy="${y}" r="4" class="jd-rm"/>`); });
    if (b != null) p.push(`<circle cx="${f(X(b))}" cy="${y}" r="8" class="jd-r2"/><text x="${f(X(b))}" y="${y - 12}" text-anchor="middle" class="jd-v jd-v2">${b}</text>`);
  });
  const said = j.lenses.map((id, i) => `${NAMES[id] || id}: ` + rounds.map((r) => r[i]).join(', then ')).join('; ');
  const many = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'][j.lenses.length] || String(j.lenses.length);
  return `<svg class="judged" viewBox="0 0 ${W} ${H}" role="img" aria-label="The ${many} judges' scores out of ten, round by round: ${esc(said)}."><title>Judged out of ten</title>${p.join('')}</svg>`;
}

function exhibitOf(x, i) {
  const letter = String.fromCharCode(65 + i);
  const main = x.main ? `<figure class="ex-main">${img(x.main.shot, x.main.alt)}</figure>` : '';
  const wh = x.wheel ? `<figure class="ex-main ex-wheel">${wheel(true)}</figure>` : '';
  const key = x.main ? keyOf(x.main.shot, x.main.key) : x.wheelKey ? `<ol class="key">${x.wheelKey.map((t, j) => `<li><span class="kn" aria-hidden="true">${j + 1}</span>${esc(t)}</li>`).join('')}</ol>` : '';
  const before = x.before ? `<figure class="ex-before${x.before.tall ? ' tall' : ''}"><figcaption><span class="was">${esc(x.before.label || 'Before')}</span></figcaption>${img(x.before.shot, x.before.alt)}${keyOf(x.before.shot, x.before.key)}</figure>` : '';
  // wide: a very wide window (3440 px), shown across the whole column; the key and the before stand under it side by side
  const body = main || wh ? `<div class="ex-body${x.wide ? ' ex-wide' : x.full ? ' ex-wide ex-full' : ''}">${main}${wh}<div class="ex-side">${key}${before}</div></div>` : '';
  // a wide one (a close-up cut from a very wide window) stands across the column before the small ones
  // half: a small picture shown larger, two to a row (a tall folder cut out, a window)
  const fig = (m) => `<figure${m.narrow ? ' class="narrow"' : m.wide ? ' class="wide"' : m.half ? ' class="half"' : ''}><figcaption>${esc(m.label)}</figcaption>${img(m.shot, m.alt)}${keyOf(m.shot, m.key)}</figure>`;
  const wideMore = (x.more || []).filter((m) => m.wide), smallMore = (x.more || []).filter((m) => !m.wide);
  const more = (wideMore.length ? `<div class="ex-more ex-more-wide">${wideMore.map(fig).join('')}</div>` : '')
    + (smallMore.length ? `<div class="ex-more">${smallMore.map(fig).join('')}</div>` : '');
  // two pictures side by side, each with its own small label (a theme both ways, a setting both ways, a size each)
  const duos = (x.duos || []).length ? `<div class="ex-duos">${x.duos.map((d) => `<figure class="duo"><figcaption>${esc(d.label)}</figcaption><div class="duo-2">${[d.a, d.b].map((s) => `<div class="duo-1">${img(s.shot, s.alt || d.label + ': ' + s.label)}<span class="duo-l${s.now ? ' now' : ''}">${esc(s.label)}</span></div>`).join('')}</div></figure>`).join('')}</div>` : '';
  const judged = x.judged ? `<figure class="ex-judged">${judgedChart(x.judged)}<figcaption class="jd-key"><span class="jd-k"><i class="jd-r1"></i>Round 1</span>${x.judged.round3 && x.judged.round2 ? '<span class="jd-k"><i class="jd-rm"></i>Round 2</span>' : ''}${x.judged.round3 ? '<span class="jd-k"><i class="jd-r2"></i>Round 3</span>' : x.judged.round2 ? '<span class="jd-k"><i class="jd-r2"></i>Round 2</span>' : ''}</figcaption>${x.line ? `<p class="jd-line">${esc(x.line)}</p>` : ''}</figure>` : '';
  const grid = x.grid ? `<div class="ex-grid">${x.grid.map((g) => `<figure>${img(g.shot, g.label + (g.shot.endsWith('light') ? ', light' : ', dark'))}${g.bare ? '' : `<figcaption>${esc(g.label)}${g.tag ? ` <span class="chip">${esc(g.tag)}</span>` : ''}</figcaption>`}</figure>`).join('')}</div>` : '';
  const pairs = x.pairs ? `<div class="ex-pairs"><div class="ex-ph"><span></span><span class="was">${esc(x.pairBefore)}</span><span class="now">${esc(x.pairAfter)}</span></div>${x.pairs.map((p) => `<div class="ex-pair"><b>${esc(p.label)}</b>${img(p.before, p.label + ': ' + x.pairBefore.toLowerCase() + ', before')}${img(p.after, p.label + ': ' + x.pairAfter.toLowerCase() + ', now')}</div>`).join('')}</div>` : '';
  return `<article class="ex" id="ex-${x.id}">
    <header class="ex-h"><span class="ex-l" aria-hidden="true">${letter}</span><h3>${esc(x.title)}</h3>${said(x)}</header>
    ${body}${judged}${more}${duos}${grid}${pairs}
  </article>`;
}

// A pass's own walkthrough, under its title: the video with its poster, and its captions numbered as the cards' steps.
function passVideo(p) {
  const v = p.video && videos.find((x) => x.id === p.video);
  if (!v) return '';
  return `<div class="pv" id="pv-${v.id}">
    <div class="pv-frame">${v.missing ? '' : `<video controls preload="metadata" playsinline muted poster="posters/${v.id}.jpg" src="videos/${v.id}.mp4"></video>`}</div>
    <div class="pv-side"><div class="vid-top"><span class="chip">${esc(v.variation)}</span><span class="num">${v.seconds ? clock(v.seconds) : ''}</span></div>
      <ol class="pv-steps">${v.steps.map((t, i) => `<li><span class="kn" aria-hidden="true">${i + 1}</span>${esc(t)}</li>`).join('')}</ol>
      <a class="try" href="app/${v.page || 'index.html'}#${v.scenario}">Try this scenario</a></div>
  </div>`;
}
const picturesOf = (p) => `<section class="wrap pass pics" id="pass-${p.id}">
  <div class="sect-h"><span class="tag">${esc(p.tag)}</span><h2>${esc(p.title)}</h2><p>${esc(p.lead)}</p></div>
  ${passVideo(p)}
  <div class="after"><a class="btn" href="app/${p.page || 'index.html'}#${p.scenario}">${esc(p.open)} ${arrow}</a></div>
  ${p.exhibits.map(exhibitOf).join('\n  ')}
  ${p.tried && p.tried.length ? '<h3 class="sub tried-h">What was tried</h3>' : ''}
  ${(p.tried || []).map((g) => `<div class="tg"><h4>${esc(g.title)}</h4>${g.lead ? `<p class="tg-lead">${esc(g.lead)}</p>` : ''}<div class="tried${g.tall ? ' tall' : ''}${g.items.length <= 3 ? ' three' : ''}">
    ${g.items.map((x) => `<figure${x.picked ? ' class="picked"' : ''}><div class="shot">${img(x.shot, x.name, 'flat')}</div><figcaption><b>${esc(x.name)}</b>${x.round ? `<span class="rd">Round ${x.round}</span>` : x.rank ? `<span class="rd">${esc(x.rank)}</span>` : ''}${x.tag ? `<span class="chip pick">${esc(x.tag)}</span>` : ''}${x.try ? `<a class="open" href="app/index.html?try=${encodeURIComponent(x.try)}#${p.scenario}">Open it</a>` : ''}</figcaption></figure>`).join('\n    ')}
  </div></div>`).join('\n  ')}
  ${p.overrule ? `<div class="overrule"><h3>Yours to overrule</h3><ol>${p.overrule.map((t) => `<li>${esc(t)}</li>`).join('')}</ol></div>` : ''}
</section>`;

// The latest pass stands open, and any that says "stay" (new to the owner the same morning); each earlier one is folded
// under its title, so the page leads with what is new.
const passOrPics = (p) => (p.form === 'pictures' ? picturesOf(p) : passOf(p));
const passes = (content.passes || []).map((p, i) => (i === 0 || p.stay ? passOrPics(p)
  : `<details class="wrap older" id="older-${p.id}"><summary><span class="tag">${esc(p.tag)}</span><b>${esc(p.title)}</b><span class="more">Open</span></summary>\n${passOrPics(p)}\n</details>`)).join('\n\n');
const html = read('site/index.html').replace('{{passes}}', passes).replace('{{changes}}', changes).replace('{{jobs}}', jobs).replace('{{scenarios}}', scenarios)
  .replace('{{real}}', li(content.real)).replace('{{acted}}', li(content.acted)).replace('{{asks}}', asks);
fs.writeFileSync(path.join(out, 'index.html'), html);

const files = []; const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else files.push(path.relative(out, f)); } };
walk(out);
const size = files.reduce((n, f) => n + fs.statSync(path.join(out, f)).size, 0);
console.error(`${files.length} files, ${(size / 1e6).toFixed(1)} MB in ${out}; ` + videos.map((v) => v.id + (v.missing ? ' MISSING' : ' ' + clock(v.seconds) + ' ' + v.mb.toFixed(1) + 'MB')).join(', '));
console.log(JSON.stringify(files.filter((f) => f !== 'index.html')));
