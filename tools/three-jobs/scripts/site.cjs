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
// the numbered pictures and writes site/shots/overview-4.json, the callouts each carries; its key is printed from that.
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
        <a class="try" href="app/index.html#${v.scenario}">Try this scenario</a>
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
const marksOf = (() => { try { return JSON.parse(fs.readFileSync(path.join(here, 'site/shots/overview-4.json'), 'utf8')); } catch (e) { return {}; } })();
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

// The colour wheel, drawn from the themes' record (process/looks/night/palettes.json): the brand's blue, the hues its
// harmonies land on and the page's states at their real hues, the free arc, and each theme's ground near the centre.
function wheel(numbers) {
  const pal = JSON.parse(read('process/looks/night/palettes.json'));
  const cob = pal.themes.find((t) => t.default) || pal.themes[0];
  const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const hueOf = (v) => {
    if (Array.isArray(v)) return v[2];
    const n = parseInt(v.slice(1), 16), r = lin(n >> 16 & 255), g = lin(n >> 8 & 255), b = lin(n & 255);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
    return (Math.atan2(B, A) * 180 / Math.PI + 360) % 360;
  };
  const css = (v) => (Array.isArray(v) ? `oklch(${v[0]} ${v[1]} ${v[2]})` : v);
  const d = cob.dark, brand = hueOf(d.btn), free = pal.rule.freeArc;
  const W = 640, H = 560, cx = 320, cy = 282, R = 196, ring = 26;
  const pt = (h, r) => [cx + r * Math.cos(h * Math.PI / 180), cy - r * Math.sin(h * Math.PI / 180)];
  const f = (v) => Math.round(v * 10) / 10;
  const arc = (h0, h1, r0, r1) => { const a = pt(h0, r1), b = pt(h1, r1), c = pt(h1, r0), e = pt(h0, r0), big = ((h1 - h0 + 360) % 360) > 180 ? 1 : 0;
    return `M${f(a[0])},${f(a[1])} A${r1},${r1} 0 ${big} 0 ${f(b[0])},${f(b[1])} L${f(c[0])},${f(c[1])} A${r0},${r0} 0 ${big} 1 ${f(e[0])},${f(e[1])}Z`; };
  const parts = [];
  // the hue ring, quiet where a theme may not go
  for (let h = 0; h < 360; h += 5) {
    const inFree = h >= free[0] && h < free[1];
    parts.push(`<path d="${arc(h, h + 5.4, R - ring, R)}" style="fill:oklch(.72 .13 ${h + 2.5})" opacity="${inFree ? 1 : 0.5}"/>`);
  }
  parts.push(`<path d="${arc(free[0], free[1], R + 6, R + 16)}" class="wh-free"/>`);
  const FREE_AT = free[1] - 18, [fl0, fl1] = pt(FREE_AT, R + 30);
  parts.push(`<text x="${f(fl0)}" y="${f(fl1) + 5}" class="wh-l wh-c" text-anchor="start">Free arc</text>`);
  // the grounds: a circle of low colour, each theme's ground at its hue, as far out as it has colour
  const G = 82;
  const [gl0, gl1] = pt(112, G - 24);
  parts.push(`<circle cx="${cx}" cy="${cy}" r="${G}" class="wh-ground"/><text x="${f(gl0)}" y="${f(gl1) + 4}" class="wh-l wh-m" text-anchor="middle">Grounds</text>`);
  // the spokes: the brand's blue and its harmonies, each to the state that sits on its hue
  const states = [
    { h: hueOf(d.warn), at: brand + 180, step: '+180°', name: 'Unusual', fill: d.warn },
    { h: hueOf(d.bad), at: brand + 120, step: '+120°', name: 'Waits', fill: d.bad },
    { h: hueOf(d.ok), at: brand - 120, step: '−120°', name: 'As usual', fill: d.ok },
    { h: hueOf(d.focus), at: brand + 137.5, step: 'golden', name: 'Focus', fill: d.focus },
  ];
  const spoke = (h, cls, r = R - ring - 4) => { const [x, y] = pt(h, G + 6), [x2, y2] = pt(h, r); return `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x2)}" y2="${f(y2)}" class="${cls}"/>`; };
  parts.push(spoke(brand, 'wh-brand', R + 4));
  states.forEach((s) => parts.push(spoke(s.at % 360, 'wh-spoke')));
  const dot = (h, r, fill, rr) => { const [x, y] = pt(h, r); return `<circle cx="${f(x)}" cy="${f(y)}" r="${rr}" style="fill:${css(fill)}" class="wh-dot"/>`; };
  const label = (h, r, text, cls) => { const [x, y] = pt(h, r); const c = Math.cos(h * Math.PI / 180); return `<text x="${f(x)}" y="${f(y) + 5}" class="wh-l ${cls || ''}" text-anchor="${c > 0.3 ? 'start' : c < -0.3 ? 'end' : 'middle'}">${esc(text)}</text>`; };
  states.forEach((s) => { parts.push(dot(s.h, R - ring / 2, s.fill, 9)); parts.push(label(s.h, R + 24, s.name)); const [sx, sy] = pt(s.at % 360, (G + R - ring) / 2 + 8); parts.push(`<text x="${f(sx + 8)}" y="${f(sy) + 4}" class="wh-l wh-m wh-s">${esc(s.step)}</text>`); });
  parts.push(dot(brand, R - ring / 2, d.btn, 11)); parts.push(label(brand, R + 26, 'Smalt', 'wh-b'));
  const here = hueOf(d.here); parts.push(dot(here, R - ring / 2, d.here, 8)); parts.push(label(here, R + 24, 'Here'));
  // the four grounds
  const maxC = Math.max(...pal.themes.map((t) => t.dark.bg[1]));
  pal.themes.forEach((t) => {
    const g = t.dark.bg, r = 16 + (G - 30) * g[1] / maxC;
    const [x, y] = pt(g[2], r);
    parts.push(`<circle cx="${f(x)}" cy="${f(y)}" r="9" style="fill:${css(t.dark.swatchLight || g)}" class="wh-dot"/>`);
    const c = Math.cos(g[2] * Math.PI / 180), right = c >= -0.2;
    parts.push(`<text x="${f(x + (right ? 14 : -14))}" y="${f(y) + 4}" class="wh-l wh-g" text-anchor="${right ? 'start' : 'end'}">${esc(t.label)}</text>`);
  });
  // numbered as the key under it, in the pictures' own callout style
  const num = (n, x, y) => `<g class="wh-n"><circle cx="${f(x)}" cy="${f(y)}" r="11"/><text x="${f(x)}" y="${f(y) + 4.5}" text-anchor="middle">${n}</text></g>`;
  if (numbers) {
    const b = pt(brand, R + 26); parts.push(num(1, b[0] - 38, b[1] + 1));
    const a = pt(states[0].at % 360, G + 22); parts.push(num(2, a[0] - 16, a[1]));
    parts.push(num(3, fl0 - 16, fl1));
    parts.push(num(4, gl0 - 44, gl1));
  }
  return `<svg class="wheel" viewBox="0 0 ${W} ${H}" role="img" aria-label="The OKLCH hue wheel. The brand's blue sits at ${Math.round(brand)} degrees; turned by 180, 120 and the golden 137.5 degrees it lands on amber for unusual, rose for what waits, green for as usual and the kiln orange of the focus ring, so the states are already the blue's harmony. The arc from ${free[0]} to ${free[1]} degrees is free for a theme's own blues. The four themes' grounds sit near the centre, with little colour, at their own hues: so a theme turns the ground, never the accents."><title>Why a theme turns the ground</title>${parts.join('')}</svg>`;
}

function exhibitOf(x, i) {
  const letter = String.fromCharCode(65 + i);
  const main = x.main ? `<figure class="ex-main">${img(x.main.shot, x.main.alt)}</figure>` : '';
  const wh = x.wheel ? `<figure class="ex-main ex-wheel">${wheel(true)}</figure>` : '';
  const key = x.main ? keyOf(x.main.shot, x.main.key) : x.wheelKey ? `<ol class="key">${x.wheelKey.map((t, j) => `<li><span class="kn" aria-hidden="true">${j + 1}</span>${esc(t)}</li>`).join('')}</ol>` : '';
  const before = x.before ? `<figure class="ex-before"><figcaption><span class="was">${esc(x.before.label || 'Before')}</span></figcaption>${img(x.before.shot, x.before.alt)}${keyOf(x.before.shot, x.before.key)}</figure>` : '';
  const body = main || wh ? `<div class="ex-body">${main}${wh}<div class="ex-side">${key}${before}</div></div>` : '';
  const more = (x.more || []).length ? `<div class="ex-more">${x.more.map((m) => `<figure${m.narrow ? ' class="narrow"' : ''}><figcaption>${esc(m.label)}</figcaption>${img(m.shot, m.alt)}${keyOf(m.shot, m.key)}</figure>`).join('')}</div>` : '';
  const grid = x.grid ? `<div class="ex-grid">${x.grid.map((g) => `<figure>${img(g.shot, g.label + (g.shot.endsWith('light') ? ', light' : ', dark'))}<figcaption>${esc(g.label)}${g.tag ? ` <span class="chip">${esc(g.tag)}</span>` : ''}</figcaption></figure>`).join('')}</div>` : '';
  const pairs = x.pairs ? `<div class="ex-pairs"><div class="ex-ph"><span></span><span class="was">${esc(x.pairBefore)}</span><span class="now">${esc(x.pairAfter)}</span></div>${x.pairs.map((p) => `<div class="ex-pair"><b>${esc(p.label)}</b>${img(p.before, p.label + ' in words, as the first round chose')}${img(p.after, p.label + ' in pictures, now')}</div>`).join('')}</div>` : '';
  return `<article class="ex" id="ex-${x.id}">
    <header class="ex-h"><span class="ex-l" aria-hidden="true">${letter}</span><h3>${esc(x.title)}</h3>${said(x)}</header>
    ${body}${more}${grid}${pairs}
  </article>`;
}

const picturesOf = (p) => `<section class="wrap pass pics" id="pass-${p.id}">
  <div class="sect-h"><span class="tag">${esc(p.tag)}</span><h2>${esc(p.title)}</h2><p>${esc(p.lead)}</p></div>
  <div class="after"><a class="btn" href="app/index.html#${p.scenario}">${esc(p.open)} ${arrow}</a></div>
  ${p.exhibits.map(exhibitOf).join('\n  ')}
  <h3 class="sub tried-h">What was tried</h3>
  ${(p.tried || []).map((g) => `<div class="tg"><h4>${esc(g.title)}</h4><div class="tried${g.tall ? ' tall' : ''}">
    ${g.items.map((x) => `<figure${x.picked ? ' class="picked"' : ''}><div class="shot">${img(x.shot, x.name, 'flat')}</div><figcaption><b>${esc(x.name)}</b><span class="rd">Round ${x.round}</span>${x.tag ? `<span class="chip pick">${esc(x.tag)}</span>` : ''}${x.try ? `<a class="open" href="app/index.html?try=${encodeURIComponent(x.try)}#${p.scenario}">Open it</a>` : ''}</figcaption></figure>`).join('\n    ')}
  </div></div>`).join('\n  ')}
  ${p.overrule ? `<div class="overrule"><h3>Yours to overrule</h3><ol>${p.overrule.map((t) => `<li>${esc(t)}</li>`).join('')}</ol></div>` : ''}
</section>`;

// The latest pass stands open; each earlier one is folded under its title, so the page leads with what is new.
const passOrPics = (p) => (p.form === 'pictures' ? picturesOf(p) : passOf(p));
const passes = (content.passes || []).map((p, i) => (i === 0 ? passOrPics(p)
  : `<details class="wrap older" id="older-${p.id}"><summary><span class="tag">${esc(p.tag)}</span><b>${esc(p.title)}</b><span class="more">Open</span></summary>\n${passOrPics(p)}\n</details>`)).join('\n\n');
const html = read('site/index.html').replace('{{passes}}', passes).replace('{{changes}}', changes).replace('{{jobs}}', jobs).replace('{{scenarios}}', scenarios)
  .replace('{{real}}', li(content.real)).replace('{{acted}}', li(content.acted)).replace('{{asks}}', asks);
fs.writeFileSync(path.join(out, 'index.html'), html);

const files = []; const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else files.push(path.relative(out, f)); } };
walk(out);
const size = files.reduce((n, f) => n + fs.statSync(path.join(out, f)).size, 0);
console.error(`${files.length} files, ${(size / 1e6).toFixed(1)} MB in ${out}; ` + videos.map((v) => v.id + (v.missing ? ' MISSING' : ' ' + clock(v.seconds) + ' ' + v.mb.toFixed(1) + 'MB')).join(', '));
console.log(JSON.stringify(files.filter((f) => f !== 'index.html')));
