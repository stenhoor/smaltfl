// Assembles home.html and day.html, each self-contained, from the parts in src/.
//   node _work/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), src = join(here, 'src'), out = join(here, '..');
const lucide = join(here, '..', '..', '..', 'node_modules', 'lucide-static', 'icons');
const read = (f) => readFileSync(join(src, f), 'utf8');

// ── tokens: the brief's roles, exactly; neutral tints by alpha of ink ──
const light = `
  color-scheme:light;
  --bg:#f4f5f8;--surface:#ffffff;--sunk:#eceff5;--line:#d6dbe4;--edge-control:#7a8295;
  --muted:#5c6375;--ink-2:#3f4656;--ink:#151922;
  --action:#003399;--action-wash:#e0e6f3;--on-action:#ffffff;--on-action-tint:rgb(255 255 255/.16);
  --bad:#a3195b;--bad-wash:#f8e3ec;--warn:#8a5a12;--warn-wash:#f8eedb;--ok:#1d6b3a;--ok-wash:#e2f0e6;
  --ink-rgb:21 25 34;
  --hair:rgb(21 25 34/.08);--hair-2:rgb(21 25 34/.13);
  --tint-1:rgb(21 25 34/.032);--tint-2:rgb(21 25 34/.058);--tint-3:rgb(21 25 34/.09);
  --raise-bg:#ffffff;--float-bg:#ffffff;--well:#f7f8fa;--tile:rgb(21 25 34/.034);--tile-2:rgb(21 25 34/.075);
  --raise:0 0 0 1px rgb(21 25 34/.09),0 1px 2px rgb(21 25 34/.05),0 4px 10px -4px rgb(21 25 34/.10);
  --float:0 0 0 1px rgb(21 25 34/.09),0 2px 4px rgb(21 25 34/.05),0 14px 36px -8px rgb(21 25 34/.22);
  --btn-shadow:inset 0 1px 0 rgb(255 255 255/.16),0 1px 2px rgb(21 25 34/.28);
  --bar-glass:rgb(255 255 255/.88);--scrim:rgb(21 25 34/.3);
  --dim:.5;`;
const dark = `
  color-scheme:dark;
  --bg:#0f131a;--surface:#171c25;--sunk:#1e2430;--line:#434955;--edge-control:#8a93a6;
  --muted:#98a1b3;--ink-2:#c3c9d6;--ink:#e8ebf1;
  --action:#8fa8ff;--action-wash:#1d2742;--on-action:#0f131a;--on-action-tint:rgb(15 19 26/.14);
  --bad:#ff86b5;--bad-wash:#3a1828;--warn:#e3b55f;--warn-wash:#33280f;--ok:#67d391;--ok-wash:#142a1c;
  --ink-rgb:232 235 241;
  --hair:rgb(232 235 241/.085);--hair-2:rgb(232 235 241/.14);
  --tint-1:rgb(232 235 241/.04);--tint-2:rgb(232 235 241/.065);--tint-3:rgb(232 235 241/.1);
  --raise-bg:#1e2430;--float-bg:#232a37;--well:#131821;--tile:rgb(0 0 0/.2);--tile-2:rgb(232 235 241/.05);
  --raise:0 0 0 1px rgb(232 235 241/.1),0 1px 2px rgb(0 0 0/.3),0 6px 14px -6px rgb(0 0 0/.4);
  --float:0 0 0 1px rgb(232 235 241/.14),0 2px 4px rgb(0 0 0/.3),0 18px 44px -8px rgb(0 0 0/.65);
  --btn-shadow:inset 0 1px 0 rgb(255 255 255/.3),0 1px 2px rgb(0 0 0/.4);
  --bar-glass:rgb(23 28 37/.88);--scrim:rgb(0 0 0/.55);
  --dim:.44;`;
const tokens = `:root{
  --sans:"Geist","Inter",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
  --mono:"Geist Mono",ui-monospace,"SF Mono",SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;
  --ease:cubic-bezier(.22,1,.36,1);${light}
}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){${dark}
}}
:root[data-theme="dark"]{${dark}
}`;

const icon = (n, c = '') => `<svg class="i${c ? ' ' + c : ''}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
// icons a page's script names at run time
const EXTRA = {
  home: ['arrow-down-to-line', 'shield-check', 'check', 'pause', 'hourglass', 'triangle-alert', 'flag', 'sliders-horizontal', 'rotate-cw', 'layers-2', 'undo-2', 'trending-up', 'square-check', 'chevron-left', 'chevron-right', 'arrow-up-right', 'user-round'],
  day: ['pause', 'square-check', 'triangle-alert', 'hourglass'],
};
const sprite = (text, extra = []) => {
  const names = [...new Set([...[...text.matchAll(/#i-([a-z0-9-]+)/g)].map((m) => m[1]), ...extra])].sort();
  const sym = names.map((n) => {
    const raw = readFileSync(join(lucide, n + '.svg'), 'utf8');
    const inner = raw.replace(/<!--[\s\S]*?-->/g, '').replace(/<svg[\s\S]*?>/, '').replace('</svg>', '').replace(/\s+/g, ' ').replace(/> </g, '><').trim();
    return `<symbol id="i-${n}" viewBox="0 0 24 24">${inner}</symbol>`;
  }).join('');
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">${sym}</svg>`;
};
const icons = (html) => html.replace(/\{\{i:([a-z0-9-]+)(?: ([a-z0-9 -]+))?\}\}/g, (_, n, c) => icon(n, c));

const shell = (page, bar, body) => `
<div class="app">
  <aside class="rail" aria-label="Larkspur estate">
    <button class="ws" aria-label="Larkspur estate: switch flow"><span class="mark">{{i:equal-approximately}}</span><b>Larkspur estate</b>{{i:chevrons-up-down}}</button>
    <button class="cmd" id="cmd" aria-keyshortcuts="Control+K">{{i:search}}<span>Search or ask</span><span class="keys"><kbd>Ctrl</kbd><kbd>K</kbd></span></button>
    <nav class="nav" aria-label="Views">
      <a href="home.html"${page === 'home' ? ' aria-current="page"' : ''}>{{i:layout-dashboard}}<span>Overview</span></a>
      <a href="day.html"${page === 'day' ? ' aria-current="page"' : ''}>{{i:workflow}}<span>Pipeline</span><b class="count" title="1 day paused">{{i:pause fill}}1</b></a>
      <a href="#">{{i:shapes}}<span>Data model</span></a>
      <a href="#">{{i:table-2}}<span>Outputs</span></a>
      <a href="#">{{i:key-round}}<span>Access</span></a>
      <a href="#">{{i:scroll-text}}<span>Audit log</span></a>
    </nav>
    <div class="rail-h" id="flows-h">Flows</div>
    <nav class="flows" aria-labelledby="flows-h">
      <a href="#" data-flow="hr" title="Normal">{{i:circle}}<span>HR organisation</span></a>
      <a href="#" data-flow="inv" title="Normal">{{i:circle}}<span>Inventory</span></a>
      <a href="day.html" data-flow="feeds" class="is-paused" title="Paused">{{i:circle-pause}}<span>Evidence feeds</span></a>
      <a href="#" data-flow="apps" title="Normal">{{i:circle}}<span>Applications</span></a>
    </nav>
    <div class="rail-space"></div>
    <button class="who" aria-label="Owner: switch person"><span class="avatar">{{i:user-round}}</span><b>Owner</b>{{i:chevrons-up-down}}</button>
  </aside>
  <main class="pane">
    <header class="bar">
      <button class="bar-flow" aria-label="Larkspur estate: switch flow"><span class="mark">{{i:equal-approximately}}</span><span class="bar-names"><b>Larkspur estate</b><span>Wed Mar 27</span></span>{{i:chevron-down i-14}}</button>
      ${bar}
    </header>
    ${body}
  </main>
  <nav class="tabs" aria-label="Views">
    <a href="home.html"${page === 'home' ? ' aria-current="page"' : ''}>{{i:layout-dashboard}}Overview</a>
    <a href="day.html"${page === 'day' ? ' aria-current="page"' : ''}>{{i:workflow}}Pipeline<i class="dot" title="1 day paused"></i></a>
    <a href="#">{{i:shapes}}Data model</a>
    <a href="#">{{i:table-2}}Outputs</a>
    <a href="#">{{i:ellipsis}}More</a>
  </nav>
</div>
<div class="pal" id="pal" hidden>
  <div class="pal-box" role="dialog" aria-modal="true" aria-label="Search or ask">
    <div class="pal-in">{{i:search}}<input id="pal-q" type="text" placeholder="Search or ask" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="pal-list" aria-label="Search or ask"><kbd>Esc</kbd></div>
    <div class="pal-list" id="pal-list" role="listbox" aria-label="Suggestions">
      <div class="pal-g">Today</div>
      <a class="pal-r" role="option" href="day.html#decide"><span class="pip pip-paused">{{i:pause fill}}</span><span>Decide on Wed Mar 27</span><kbd>D</kbd></a>
      <a class="pal-r" role="option" href="day.html"><span class="pip pip-plain">{{i:file-text}}</span><span>Access reviews</span><em>File</em></a>
      <div class="pal-g">Ask</div>
      <a class="pal-r" role="option" href="day.html"><span class="pip pip-plain">{{i:message-circle-question}}</span><span>Why is today paused?</span><em>Answer</em></a>
      <div class="pal-g">Go to</div>
      <a class="pal-r" role="option" href="day.html"><span class="pip pip-plain">{{i:workflow}}</span><span>Pipeline</span><em>View</em></a>
      <a class="pal-r" role="option" href="#"><span class="pip pip-plain">{{i:table-2}}</span><span>Outputs</span><em>View</em></a>
      <a class="pal-r" role="option" href="#"><span class="pip pip-plain">{{i:presentation}}</span><span>Status page</span><em>View</em></a>
      <a class="pal-r" role="option" href="#"><span class="pip pip-plain">{{i:plus}}</span><span>New flow</span><kbd>N</kbd></a>
    </div>
    <div class="pal-f"><span><kbd>{{i:arrow-up}}</kbd><kbd>{{i:arrow-down}}</kbd>Move</span><span><kbd>{{i:corner-down-left}}</kbd>Open</span></div>
  </div>
</div>`;

const data = read('data.json');
const page = (name, title) => {
  const css = read('base.css').replace('/*@tokens*/', tokens) + '\n' + read('shared.css') + '\n' + read(name + '.css');
  const js = read(name + '.js').replace('/*@data*/null', data) + '\n' + read('common.js');
  const bar = read(name + '.bar.html'), body = read(name + '.body.html');
  let html = icons(shell(name, bar, body));
  const all = html + js;
  const doc = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="color-scheme" content="light dark">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<style>
${css}
</style>
</head>
<body data-page="${name}">
${sprite(all, EXTRA[name])}
${html}
<script>
${js}
</script>
</body>
</html>
`;
  writeFileSync(join(out, name + '.html'), doc);
  console.log(name + '.html', (doc.length / 1024).toFixed(1) + ' KB');
};
const which = process.argv[2];
if (!which || which === 'home') page('home', 'Overview · Larkspur estate');
if (!which || which === 'day') page('day', 'Wed Mar 27 · Pipeline · Larkspur estate');
