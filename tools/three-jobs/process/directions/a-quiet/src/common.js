// Search or ask (Ctrl K): the same palette on every page
(() => {
'use strict';
const pal = document.getElementById('pal'); if (!pal) return;
const q = pal.querySelector('input'), all = [...pal.querySelectorAll('.pal-r')];
all.forEach((r, i) => { r.id = 'pal-' + i; });
const rows = () => all.filter((r) => !r.hidden);
let on = 0, last = null;
const mark = () => rows().forEach((r, i) => { r.classList.toggle('on', i === on); r.setAttribute('aria-selected', String(i === on)); if (i === on) q.setAttribute('aria-activedescendant', r.id); });
const filter = () => {
  const t = q.value.trim().toLowerCase();
  all.forEach((r) => { r.hidden = !!t && !r.textContent.toLowerCase().includes(t); });
  pal.querySelectorAll('.pal-g').forEach((g) => { let n = g.nextElementSibling, any = false; while (n && n.classList.contains('pal-r')) { if (!n.hidden) any = true; n = n.nextElementSibling; } g.hidden = !any; });
  on = 0; mark();
};
const open = () => { last = document.activeElement; pal.hidden = false; q.value = ''; filter(); q.focus(); };
const close = () => { pal.hidden = true; if (last && last.focus) last.focus(); };
window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); e.stopImmediatePropagation(); if (pal.hidden) open(); else close(); return; }
  if (pal.hidden) return;
  if (e.key === 'Escape') { e.preventDefault(); close(); }
  else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = rows().length; if (n) { on = (on + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; mark(); } }
  else if (e.key === 'Enter') { const r = rows()[on]; if (r) r.click(); }
  else if (e.key === 'Tab') e.preventDefault();
  e.stopImmediatePropagation();
}, true);
q.addEventListener('input', filter);
pal.addEventListener('pointerdown', (e) => { if (e.target === pal) close(); });
pal.addEventListener('pointermove', (e) => { const r = e.target.closest('.pal-r'); if (r && !r.classList.contains('on')) { on = rows().indexOf(r); mark(); } });
document.querySelectorAll('#cmd,[data-cmd]').forEach((b) => b.addEventListener('click', open));
})();
