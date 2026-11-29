(() => {
'use strict';
// Every number below is read from the tour's record (month.json of the built demo).
const D = /*@data*/null;
const TODAY = '2024-03-27';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const dt = (iso) => new Date(iso + 'T12:00:00Z');
const fmt = (n) => n.toLocaleString('en-US');

// ── the day against its usual: the last 28 days a soft shape, the usual range darker, the day a line ──
{
  const vals = D.days.filter((d) => d < TODAY).slice(-28).map((d) => D.rows.access_reviews[d]), lo = 1433, hi = 1437;
  const x0 = 8, x1 = 268, base = 38, X = (v) => x0 + (x1 - x0) * v / 1500, mid = X((lo + hi) / 2);
  const hill = (sig, from, to) => { const p = []; for (let px = from; px <= to; px += 1.5) { let y = 0; for (const v of vals) { const u = (px - X(v)) / sig; y += Math.exp(-0.5 * u * u); } p.push([px, base - 32 * y / vals.length]); } return `M${from},${base} L` + p.map((q) => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' L') + ` L${p[p.length - 1][0].toFixed(1)},${base}Z`; };
  $('#vs').innerHTML = `
    <line class="axis" x1="0" y1="${base + .5}" x2="332" y2="${base + .5}"/>
    ${[0, 500, 1000, 1500].map((v) => `<line class="tick" x1="${X(v)}" y1="${base}" x2="${X(v)}" y2="${base + 4}"/><text class="ax" x="${X(v)}" y="${base + 16}" text-anchor="${v ? 'middle' : 'start'}">${fmt(v)}</text>`).join('')}
    <path class="soft" d="${hill(13, mid - 44, mid + 44)}"/>
    <path class="usual" d="${hill(13, X(lo) - 4, X(hi) + 4)}"/>
    <line class="gone" x1="${x0 + 12}" y1="${base - 14}" x2="${mid - 38}" y2="${base - 14}"/>
    <line class="line" x1="${x0}" y1="${base}" x2="${x0}" y2="4"/>
    <circle class="dot" cx="${x0}" cy="${base}" r="4.5"/>`;
}

// ── 40 outputs: 29 went out, 11 wait ──
$('#waffle').innerHTML = D.outputs27.map((o, i) => `<i${i >= D.outputs27.length - D.waiting27.length ? ' class="w"' : ''}></i>`).join('');

// ── what readers get, the last six days and today ──
{
  const six = D.days.filter((d) => d < TODAY).slice(-6).map((d) => D.rows.access_reviews[d]), max = Math.max(...six), H = 24, w = 10, gap = (92 - 7 * w) / 6, y = (v) => H - (H - 2) * v / max;
  for (const el of $$('.seven')) {
    const k = el.dataset.k, x = (i) => (i * (w + gap)).toFixed(2);
    const bars = six.map((v, i) => `<rect class="b${k === 'fill' && i < 5 ? ' f' : ''}" x="${x(i)}" y="${y(v).toFixed(1)}" width="${w}" height="${(H - y(v)).toFixed(1)}" rx="1.5"/>`).join('');
    const last = k === 'asis' ? `<rect class="none" x="${(+x(6) + .6).toFixed(2)}" y="${(y(max) + .6).toFixed(1)}" width="${w - 1.2}" height="${(H - y(max) - 1.2).toFixed(1)}" rx="1.5"/>` : `<rect class="${k === 'keep' ? 'kept' : 'filled'}" x="${(+x(6) + .5).toFixed(2)}" y="${(y(max) + .5).toFixed(1)}" width="${w - 1}" height="${(H - y(max) - 1).toFixed(1)}" rx="1.5" fill="url(#${k === 'keep' ? 'pt-hatch' : 'pt-dots'})"/>`;
    el.innerHTML = bars + last + `<line class="base" x1="0" y1="${H + .5}" x2="92" y2="${H + .5}"/>`;
  }
  const SAY = { asis: 'Readers get today’s file as it arrived: 0 applications.', keep: 'Something is wrong in the rows: readers keep the last good day until a corrected file arrives.', fill: 'Tue 26’s rows stand in for today, each row marked as filled.' };
  for (const r of $$('.opt input')) r.addEventListener('change', () => { $('#opt-say').textContent = SAY[r.value]; });
}

// ── March, a bar a day ──
{
  const S = { 5: 'decided', 6: 'decided', 7: 'unusual', 10: 'unusual', 11: 'decided', 17: 'unusual', 18: 'unusual', 19: 'unusual', 21: 'decided', 23: 'decided', 27: 'paused', 28: 'future', 29: 'future', 30: 'future', 31: 'future' };
  const W = { decided: 'decided', unusual: 'unusual, published', paused: 'paused, today', future: 'still to come' };
  $('#mstrip').innerHTML = Array.from({ length: 31 }, (_, i) => { const n = i + 1, d = `2024-03-${String(n).padStart(2, '0')}`, s = S[n] || 'normal', label = `${WD[dt(d).getUTCDay()]} Mar ${n}: ${W[s] || 'normal'}`; return `<a href="${s === 'future' ? '#' : 'home.html#day/' + d}" data-s="${s}" title="${label}" aria-label="${label}" tabindex="${n === 27 ? 0 : -1}"${n === 27 ? ' aria-current="date"' : ''}></a>`; }).join('');
  // one stop for the keyboard; the arrows move along the days
  $('#mstrip').addEventListener('keydown', (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!step) return;
    const all = $$('a', e.currentTarget), t = all[all.indexOf(document.activeElement) + step];
    if (t) { e.preventDefault(); all.forEach((a) => { a.tabIndex = a === t ? 0 : -1; }); t.focus(); }
  });
}

// ── the wires, and tracing a node ──
const canvas = $('#canvas'), svg = $('#wires'), lanes = $('#lanes'), files = $('.files', lanes);
const HELD = new Set(['evi', 'pos', 'prod', 'out']);
const EDGES = [['hr', 'apps'], ['inv', 'apps'], ['apps', 'pos'], ['feeds', 'evi'], ['own', 'pos'], ['ar', 'evi', 1], ['evi', 'pos', 1], ['pos', 'prod', 1], ['prod', 'out', 1]];
const el = (id) => lanes.querySelector(`[data-id="${id}"]`);
const wide = () => getComputedStyle(files).display !== 'none';
function box(id) {
  let e = el(id); if (id === 'feeds' && wide()) e = files;
  if (!e || !e.getClientRects().length) return null;
  const r = e.getBoundingClientRect(), c = canvas.getBoundingClientRect();
  return { l: r.left - c.left, r: r.right - c.left, t: r.top - c.top, b: r.bottom - c.top, cx: (r.left + r.right) / 2 - c.left, cy: (r.top + r.bottom) / 2 - c.top };
}
function route(A, B, o) { // leave by the side that faces the next node; o.near leaves a tall source at the point nearest the next node, o.dy enters beside the hold
  const f = (n) => n.toFixed(1), dy2 = o.dy || 0;
  if (B.l >= A.r - 2) { const y1 = o.near ? Math.min(Math.max(B.cy, A.t + 10), A.b - 10) : A.cy, y2 = B.cy + dy2, dx = Math.max(12, (B.l - A.r) / 2); return { d: `M${f(A.r)},${f(y1)} C${f(A.r + dx)},${f(y1)} ${f(B.l - dx)},${f(y2)} ${f(B.l)},${f(y2)}`, mid: [(A.r + B.l) / 2, (y1 + y2) / 2], end: [B.l, y2, 0] }; }
  if (B.t >= A.b - 2) { const x1 = Math.min(Math.max(B.cx, A.l + 16), A.r - 16), dy = Math.max(9, (B.t - A.b) / 2); return { d: `M${f(x1)},${f(A.b)} C${f(x1)},${f(A.b + dy)} ${f(B.cx)},${f(B.t - dy)} ${f(B.cx)},${f(B.t)}`, mid: [(x1 + B.cx) / 2, (A.b + B.t) / 2], end: [B.cx, B.t, 90] }; }
  const dx = Math.max(12, (A.l - B.r) / 2); return { d: `M${f(A.l)},${f(A.cy)} C${f(A.l - dx)},${f(A.cy)} ${f(B.r + dx)},${f(B.cy)} ${f(B.r)},${f(B.cy)}`, mid: [(A.l + B.r) / 2, (A.cy + B.cy) / 2], end: [B.r, B.cy, 180] };
}
// the hold's path draws once, when the page arrives; later layouts redraw only what moved
let drawn = '', arriving = !matchMedia('(prefers-reduced-motion:reduce)').matches;
setTimeout(() => { arriving = false; svg.classList.remove('first'); }, 1500);
function layout() {
  const onLine = ['evi', 'pos', 'prod', 'out'];
  for (const id of onLine) el(id).style.marginTop = '';
  if (wide()) { const a = box('ar'); for (const id of onLine) { const b = box(id); el(id).style.marginTop = Math.round(a.cy - b.cy) + 'px'; } }
  const c = canvas.getBoundingClientRect(); svg.setAttribute('viewBox', `0 0 ${c.width} ${c.height}`);
  let out = '', n = 0;
  for (const [a, b, hold] of EDGES) {
    const A = box(a), B = box(b); if (!A || !B) continue; const r = route(A, B, { near: a === 'feeds', dy: hold || !HELD.has(b) ? 0 : A.cy < B.cy ? -9 : 9 });
    out += `<path class="wire${hold ? ' hold' : ''}" data-a="${a}" data-b="${b}" d="${r.d}"${hold ? ` pathLength="1" style="--n:${n++}"` : ''}/>`;
    if (a === 'ar') out += `<rect class="gate" data-a="${a}" data-b="${b}" x="${(r.mid[0] - 4.5).toFixed(1)}" y="${(r.mid[1] - 4.5).toFixed(1)}" width="9" height="9" rx="2" transform="rotate(45 ${r.mid[0].toFixed(1)} ${r.mid[1].toFixed(1)})"><title>Its check stops the day here</title></rect>`;
    if (b === 'out') out += `<path class="tip" data-a="${a}" data-b="${b}" d="M0,0 L-7,-4.5 L-7,4.5Z" transform="translate(${r.end[0].toFixed(1)} ${r.end[1].toFixed(1)}) rotate(${r.end[2]})"/>`;
  }
  if (out !== drawn) { svg.classList.toggle('first', arriving); svg.innerHTML = out; drawn = out; }
  if (at) trace(at);
}
const UP = {}, DOWN = {};
for (const [a, b] of EDGES) { (DOWN[a] = DOWN[a] || []).push(b); (UP[b] = UP[b] || []).push(a); }
const walk = (id, G, acc = new Set()) => { for (const n of G[id] || []) if (!acc.has(n)) { acc.add(n); walk(n, G, acc); } return acc; };
let at = null;
function trace(id) {
  at = id; const up = walk(id, UP), down = walk(id, DOWN), lit = new Set([id, ...up, ...down]);
  canvas.classList.add('tracing');
  for (const e of $$('[data-id]', lanes)) { e.classList.toggle('lit', lit.has(e.dataset.id)); e.classList.toggle('is-at', e.dataset.id === id); }
  files.classList.toggle('lit', lit.has('feeds'));
  for (const w of $$('[data-a]', svg)) { const a = w.dataset.a, b = w.dataset.b; w.classList.toggle('lit', lit.has(a) && lit.has(b) && (b === id || up.has(b) || a === id || down.has(a))); }
}
function untrace() { at = null; canvas.classList.remove('tracing'); for (const e of $$('.lit,.is-at', canvas)) e.classList.remove('lit', 'is-at'); }
const idOf = (t) => { const n = t.closest('[data-id]'); if (n && lanes.contains(n)) return n.dataset.id; return t.closest('.files') ? 'feeds' : null; };
lanes.addEventListener('pointerover', (e) => { if (e.pointerType === 'touch') return; const id = idOf(e.target); if (id) { if (id !== at) trace(id); } else if (at) untrace(); });
lanes.addEventListener('pointerleave', () => { if (!lanes.contains(document.activeElement)) untrace(); });
lanes.addEventListener('focusin', (e) => { const id = idOf(e.target); if (id) trace(id); });
lanes.addEventListener('focusout', (e) => { if (!lanes.contains(e.relatedTarget)) untrace(); });
new ResizeObserver(() => layout()).observe(canvas);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
layout();

document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#cmd').focus(); return; }
  if (e.target.closest('input:not([type=radio]),textarea,[contenteditable]') || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (k === 'd') $('#decide').focus(); else if (k === 'n') $('#new').focus(); else if (k === 'r') $('#replay').focus(); else if (k === 'escape' && at) { untrace(); if (document.activeElement) document.activeElement.blur(); }
});
if (location.hash === '#decide') $('#decide').focus();
})();
