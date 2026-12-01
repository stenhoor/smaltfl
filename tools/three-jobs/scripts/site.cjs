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
// The latest pass stands open; each earlier one is folded under its title, so the page leads with what is new.
const passes = (content.passes || []).map((p, i) => (i === 0 ? passOf(p)
  : `<details class="wrap older" id="older-${p.id}"><summary><span class="tag">${esc(p.tag)}</span><b>${esc(p.title)}</b><span class="more">Open</span></summary>\n${passOf(p)}\n</details>`)).join('\n\n');
const html = read('site/index.html').replace('{{passes}}', passes).replace('{{changes}}', changes).replace('{{jobs}}', jobs).replace('{{scenarios}}', scenarios)
  .replace('{{real}}', li(content.real)).replace('{{acted}}', li(content.acted)).replace('{{asks}}', asks);
fs.writeFileSync(path.join(out, 'index.html'), html);

const files = []; const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else files.push(path.relative(out, f)); } };
walk(out);
const size = files.reduce((n, f) => n + fs.statSync(path.join(out, f)).size, 0);
console.error(`${files.length} files, ${(size / 1e6).toFixed(1)} MB in ${out}; ` + videos.map((v) => v.id + (v.missing ? ' MISSING' : ' ' + clock(v.seconds) + ' ' + v.mb.toFixed(1) + 'MB')).join(', '));
console.log(JSON.stringify(files.filter((f) => f !== 'index.html')));
