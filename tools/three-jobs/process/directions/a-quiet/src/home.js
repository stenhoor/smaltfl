(() => {
'use strict';
// Every number below is read from the tour's record (month.json of the built demo); the stories are its entries in plain words.
const D = /*@data*/null;
const TODAY = '2024-03-27';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ic = (n, c = '') => `<svg class="i${c ? ' ' + c : ''}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], WDL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MO = ['Jan', 'Feb', 'Mar', 'Apr'], MONTH = ['January', 'February', 'March', 'April'];
const dt = (iso) => new Date(iso + 'T12:00:00Z');
const short = (iso) => `${WD[dt(iso).getUTCDay()]} ${dt(iso).getUTCDate()}`;
const long = (iso) => `${WD[dt(iso).getUTCDay()]} ${MO[dt(iso).getUTCMonth()]} ${dt(iso).getUTCDate()}`;
const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const fmt = (n) => n.toLocaleString('en-US');

// the day's files, in their flows, then the flow's own steps
const MARKS = [
  ['hr_org_units', 'Org units', 'hr'], ['hr_people', 'People', 'hr'],
  ['cmdb_apps', 'CMDB', 'inv'], ['cloud_assets', 'Cloud assets', 'inv'],
  ['findings', 'Findings', 'feeds'], ['tls', 'TLS', 'feeds'], ['waf', 'WAF', 'feeds'], ['pentest_schedule', 'Pen tests', 'feeds'], ['encryption', 'Encryption', 'feeds'], ['key_rotation', 'Key rotation', 'feeds'], ['backup_jobs', 'Backups', 'feeds'], ['dr_exercises', 'DR exercises', 'feeds'], ['mfa', 'MFA', 'feeds'], ['access_reviews', 'Access reviews', 'feeds'], ['logging_coverage', 'Logging', 'feeds'], ['privileged_vault', 'Vault', 'feeds'], ['edr_coverage', 'EDR', 'feeds'],
  ['control_catalog', 'Control catalogue', 'own'], ['control_requirements', 'Requirements', 'own'], ['exceptions', 'Exceptions', 'own'],
  ['s_apps', 'Applications', 'steps', 1], ['s_evidence', 'Evidence', 'steps', 1], ['s_posture', 'Posture', 'steps', 1], ['s_product', 'Product', 'steps', 1],
];
const SM = 'Sloane Marsden';
const A = { t: '05:25', k: 'arrive', b: '20 files arrived' }, PASS = { k: 'pass', b: 'Every check passed' }, OUT = { k: 'out', b: '40 outputs published' };
const KIND = { arrive: ['arrow-down-to-line', 'plain'], pass: ['shield-check', 'plain'], out: ['check', 'plain'], hold: ['pause', 'paused', 'fill'], wait: ['hourglass', 'paused'], odd: ['triangle-alert', 'unusual'], event: ['flag', 'plain'], rule: ['sliders-horizontal', 'plain'], again: ['rotate-cw', 'plain'], fill: ['layers-2', 'decided'], keep: ['undo-2', 'decided'], level: ['trending-up', 'decided'], pub: ['check', 'decided'] };
const WORD = { paused: 'Paused', decided: 'Decided', unusual: 'Unusual', normal: 'Normal', future: 'To come' };
const GLYPH = { paused: ['pause', 'fill'], decided: ['square-check'], unusual: ['triangle-alert'] };

// the days that needed a look
const N = {
  '2024-02-06': { s: 'unusual', flow: 'feeds', hits: ['dr_exercises'], lab: 'DR exercises', title: 'DR exercises: fewer blank results than usual',
    steps: [A, { k: 'odd', b: 'DR exercises', p: '0.29% of results blank, usually 0.3 to 4.2%', pic: { k: 'share', v: 0.29, lo: 0.3, hi: 4.2, max: 5 } }, OUT] },
  '2024-02-12': { s: 'unusual', flow: 'feeds', hits: ['waf'], lab: 'WAF', title: 'WAF: fewer in monitor mode than usual',
    steps: [A, { k: 'odd', b: 'WAF', p: '0.6% in monitor mode, usually 0.7 to 4.4%', pic: { k: 'share', v: 0.6, lo: 0.7, hi: 4.4, max: 5 } }, OUT] },
  '2024-02-16': { s: 'decided', flow: 'hr', hits: ['hr_org_units'], lab: 'Org units', title: 'HR’s extract dropped a department', out: 'Corrected', who: SM, held: '6h 20m', ev: 'A department dissolved, its teams moved', evs: 'A department dissolved',
    steps: [A, { k: 'hold', b: 'Org units held', p: 'The owner chain check failed on 95 rows', rail: 'hold' }, { t: '11:20', k: 'again', b: 'HR sent the file again', rail: 'hold' }, { t: '11:45', k: 'pub', b: 'Published', by: SM, q: 'Every team has a department again, and every owner chain is whole.' }] },
  '2024-02-20': { s: 'unusual', flow: 'feeds', hits: ['findings'], lab: 'Findings', title: 'Findings: the status “fixed” almost gone',
    steps: [A, { k: 'odd', b: 'Findings', p: 'Status “fixed” almost gone' }, OUT] },
  '2024-02-26': { s: 'decided', flow: 'feeds', hits: ['mfa'], lab: 'MFA', title: 'MFA arrived empty', out: 'Kept, then corrected', who: SM, held: '2h 45m',
    steps: [A, { k: 'hold', b: 'MFA held', p: '0 rows; 2,317 the day before', pic: { k: 'rows', f: 'mfa' }, rail: 'hold' }, { t: '08:10', k: 'keep', b: 'Kept Sun 25', by: SM, q: '…the vendor runs it again tonight.' }, { day: 'Tue 27', t: '02:40', k: 'again', b: 'File sent again' }, { t: '04:50', k: 'pub', b: 'Published', p: '11 outputs released' }] },
  '2024-03-05': { s: 'decided', flow: 'feeds', hits: ['logging_coverage'], lab: 'Logging', title: 'A third of logging moved to the cloud', out: 'Published as is', who: SM, held: '3h 05m', ev: 'Log pipelines move to the cloud', evs: 'Log migration',
    steps: [A, { k: 'hold', b: 'Logging held', p: 'Pipeline log-east up 60%', rail: 'hold' }, { t: '08:20', k: 'event', b: 'Log pipelines move to the cloud', p: 'Planned for Monday night', rail: 'hold' }, { t: '08:30', k: 'pub', b: 'Published as is', by: SM, q: '…as planned: the change is real.', p: '11 outputs released' }] },
  '2024-03-06': { s: 'decided', flow: 'feeds', hits: ['logging_coverage'], lab: 'Logging', title: 'Logging held at its new level', out: 'New level accepted', who: 'Owner', held: '3h 15m',
    steps: [A, { k: 'hold', b: 'Logging held again', p: 'Pipeline log-east up 60%', rail: 'hold' }, { t: '08:40', k: 'level', b: 'New level accepted', by: 'Owner', q: 'The migration is done: the cloud pipelines carry the data centres’ logs from now on.', p: 'It stops pausing' }] },
  '2024-03-07': { s: 'unusual', flow: 'steps', hits: ['s_posture'], lab: 'Posture', title: 'Platform impact: log-dc’s share fell',
    steps: [A, { k: 'odd', b: 'Platform impact', p: 'log-dc 9.1%, usually 10 to 13%', pic: { k: 'share', v: 9.1, lo: 10, hi: 13, max: 20 } }, OUT] },
  '2024-03-10': { s: 'unusual', flow: 'feeds', hits: ['access_reviews'], lab: 'Access reviews', title: 'Access reviews unlike any earlier day',
    steps: [A, { k: 'odd', b: 'Access reviews', p: 'Rows unlike any earlier day' }, OUT] },
  '2024-03-11': { s: 'decided', flow: 'feeds', hits: ['backup_jobs'], lab: 'Backups', title: 'Backups mislabelled a third of its jobs', out: 'Filled, then corrected', who: SM, held: '3h 05m',
    steps: [A, { k: 'hold', b: 'Backups held', p: '“COMPLETED” 64%, usually 94 to 97%', pic: { k: 'share', v: 64, lo: 94, hi: 97, max: 100 }, rail: 'hold' }, { t: '08:30', k: 'fill', b: 'Filled from Sun 10', by: SM, q: '…the export mislabelled them.' }, { day: 'Wed 13', t: '03:10', k: 'again', b: 'File sent again' }, { t: '04:30', k: 'pub', b: 'Published' }] },
  '2024-03-17': { s: 'unusual', flow: 'inv', hits: ['cmdb_apps'], lab: 'CMDB', title: 'CMDB unlike any earlier day',
    steps: [A, { k: 'odd', b: 'CMDB', p: 'Cloud applications in build, unlike any earlier day' }, OUT] },
  '2024-03-18': { s: 'unusual', flow: 'feeds', hits: ['tls', 'key_rotation', 's_posture', 's_product'], lab: 'TLS', title: 'TLS passing fell to 88%',
    steps: [A, { k: 'odd', b: 'TLS', p: '88% passing, usually 91 to 95%', pic: { k: 'share', v: 88, lo: 91, hi: 95, max: 100 } }, { k: 'odd', b: 'Key rotation', p: 'Unlike any earlier day' }, OUT] },
  '2024-03-19': { s: 'unusual', flow: 'feeds', hits: ['findings', 'encryption'], lab: 'Findings', title: 'Findings and Encryption unlike earlier days',
    steps: [A, { k: 'odd', b: 'Findings', p: 'Rows unlike earlier days' }, { k: 'odd', b: 'Encryption', p: 'Unlike any earlier day' }, OUT] },
  '2024-03-21': { s: 'decided', flow: 'feeds', hits: ['tls'], lab: 'TLS', title: 'TLS listed 815 applications twice', out: 'Corrected', who: SM, held: '9h 05m',
    steps: [A, { k: 'hold', b: 'TLS held', p: '1,630 rows; 815 repeat a key', pic: { k: 'rows', f: 'tls' }, rail: 'hold' }, { t: '14:10', k: 'again', b: 'File sent again', rail: 'hold' }, { t: '14:30', k: 'pub', b: 'Published', by: SM, q: 'Every certificate once', p: '11 outputs released' }] },
  '2024-03-23': { s: 'decided', flow: 'feeds', hits: ['edr_coverage'], lab: 'EDR', title: 'EDR coverage arrived empty', out: 'Filled', who: SM, held: '26h 50m',
    steps: [A, { k: 'hold', b: 'EDR held', p: '0 rows; 1,991 the day before', pic: { k: 'rows', f: 'edr_coverage' }, rail: 'hold' }, { day: 'Sun 24', t: '08:15', k: 'fill', b: 'Filled from Sun 24', by: SM, q: 'Nothing is deployed at the weekend, so Sunday’s file stands for Saturday too', p: '40 outputs published' }] },
  '2024-03-25': { s: 'normal', rule: 'WAF holds a day above a tenth failing', rules: 'WAF rule tightened',
    steps: [A, { k: 'rule', b: 'WAF rule in force', p: 'Held above a tenth failing; it was 15%' }, PASS, OUT] },
  '2024-03-27': { s: 'paused', flow: 'feeds', hits: ['access_reviews'], lab: 'Access reviews', title: 'Access reviews arrived empty',
    steps: [A, { k: 'hold', b: 'Access reviews held', p: '0 rows, usually 1,433 to 1,437', pic: { k: 'rows', f: 'access_reviews' }, rail: 'hold' }, { k: 'out', b: '29 of 40 outputs published', rail: 'hold' }, { k: 'wait', b: '11 wait for a decision', p: 'Readers see Tue Mar 26' }] },
};
// one row a cause, newest first
const CAUSES = {
  '2024-03': [
    { d: '2024-03-27', name: 'Access reviews', what: 'Arrived empty', out: 'Waiting', min: 0 },
    { d: '2024-03-23', name: 'EDR', what: 'Arrived empty', out: 'Filled', min: 1610 },
    { d: '2024-03-21', name: 'TLS', what: '815 listed twice', out: 'Corrected', min: 545 },
    { d: '2024-03-11', name: 'Backups', what: 'A third mislabelled', out: 'Corrected', min: 185 },
    { d: '2024-03-05', also: ['2024-03-06'], name: 'Logging', what: 'Moved to cloud', out: 'Accepted', min: 185 },
  ],
  '2024-02': [
    { d: '2024-02-26', name: 'MFA', what: 'Arrived empty', out: 'Corrected', min: 165 },
    { d: '2024-02-16', name: 'Org units', what: 'A department dropped', out: 'Corrected', min: 380 },
  ],
};
const info = (d) => {
  if (d > TODAY) return { s: 'future', title: 'Still to come', steps: [] };
  const x = N[d]; if (x && x.title) return x;
  return { s: 'normal', title: 'A normal ' + WDL[dt(d).getUTCDay()], steps: [A, PASS, OUT], ...(x || {}) };
};

// ── drawings ──
const svgEl = (el, html) => { el.innerHTML = html; };
// the day against its usual: the last 28 days a soft shape, the usual range darker, the day a line
function versus(el, vals, lo, hi) {
  const x0 = 6, x1 = 226, base = 40, X = (v) => x0 + (x1 - x0) * v / 1500, mid = X((lo + hi) / 2);
  const hill = (sig, from, to) => { const p = []; for (let px = from; px <= to; px += 1.5) { let y = 0; for (const v of vals) { const u = (px - X(v)) / sig; y += Math.exp(-0.5 * u * u); } p.push([px, base - 32 * y / vals.length]); } return `M${from},${base} L` + p.map((q) => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' L') + ` L${p[p.length - 1][0].toFixed(1)},${base}Z`; };
  svgEl(el, `
    <line class="axis" x1="0" y1="${base + .5}" x2="272" y2="${base + .5}"/>
    ${[500, 1000, 1500].map((v) => `<line class="tick" x1="${X(v)}" y1="${base}" x2="${X(v)}" y2="${base + 4}"/>`).join('')}
    <path class="soft" d="${hill(12, mid - 40, mid + 40)}"/>
    <path class="usual" d="${hill(12, X(lo) - 3.5, X(hi) + 3.5)}"/>
    <line class="gone" x1="${x0 + 12}" y1="${base - 14}" x2="${mid - 34}" y2="${base - 14}"/>
    <line class="line" x1="${x0}" y1="${base}" x2="${x0}" y2="6"/>
    <circle class="dot" cx="${x0}" cy="${base}" r="4.5"/>`);
}
function spark(el, vals, id, odd) { // the range so far as a band in the middle half; the line; the last day as a point
  const W = 168, H = 44, lo = Math.min(...vals), hi = Math.max(...vals), pad = (hi - lo) / 2, y = (v) => 3 + (H - 6) * (1 - (v - (lo - pad)) / ((hi + pad) - (lo - pad))), x = (i) => 2 + (W - 8) * i / (vals.length - 1);
  const pts = vals.map((v, i) => [x(i), y(v)]), line = 'M' + pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L'), last = pts[pts.length - 1];
  svgEl(el, `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop class="a0" offset="0"/><stop class="a1" offset="1"/></linearGradient></defs>
    <path d="${line} L${last[0].toFixed(1)},${H} L${pts[0][0]},${H}Z" fill="url(#${id})"/>
    <path class="ln" d="${line}"/>${odd != null ? `<circle class="odd" cx="${pts[odd][0].toFixed(1)}" cy="${pts[odd][1].toFixed(1)}" r="3"/>` : ''}<circle class="end" cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="3.5"/>`);
}
const ticks = (d) => { const x = info(d), hits = new Set(x.hits || []); let prev = ''; return `<span class="ticks" data-s="${x.s}" aria-hidden="true">` + MARKS.map(([id, , g, st]) => { const c = [st ? 's' : '', g !== prev ? 'gs' : '', hits.has(id) ? 'hit' : ''].filter(Boolean).join(' '); prev = g; return `<i${c ? ` class="${c}"` : ''}></i>`; }).join('') + '</span>'; };
// the same strip, larger, with the fault named
function stripSvg(x) {
  const hits = new Set(x.hits || []), any = hits.size > 0, H = any ? 36 : 12, by = H - 1; let px = 0, prev = '', out = '', lx = null;
  for (const [id, , g, st] of MARKS) { if (prev && g !== prev) px += 7; prev = g; const hit = hits.has(id); if (hit && lx === null) lx = px + 3; out += st && !hit ? `<circle class="t" cx="${px + 3}" cy="${by - 3}" r="3"/>` : `<rect class="${hit ? 'hit' : 't'}" x="${px}" y="${hit ? by - 20 : by - 6}" width="6" height="${hit ? 20 : 6}" rx="${hit ? 2 : 1.5}"/>`; px += 9; }
  const W = px - 3, anchor = lx < 50 ? 'start' : lx > W - 50 ? 'end' : 'middle', tx = anchor === 'start' ? Math.max(0, lx - 3) : anchor === 'end' ? Math.min(W, lx + 3) : lx;
  return `<svg class="sv" data-s="${x.s}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${out}${any ? `<text x="${tx}" y="10" text-anchor="${anchor}">${x.lab}${hits.size > 1 ? ` <tspan class="cap">+${hits.size - 1}</tspan>` : ''}</text>` : ''}</svg>`;
}
function pic(p, d, s) {
  if (p.k === 'share') {
    const W = 230, x0 = 4, x1 = 226, X = (v) => x0 + (x1 - x0) * v / p.max, xv = X(p.v), mid = (X(p.lo) + X(p.hi)) / 2, pc = (v) => v + '%';
    return `<svg class="pic" data-s="${s}" viewBox="0 0 ${W} 32" role="img" aria-label="${pc(p.v)} where ${p.lo} to ${pc(p.hi)} is usual">
      <line class="trk" x1="${x0}" y1="20" x2="${x1}" y2="20"/><line class="bnd" x1="${X(p.lo).toFixed(1)}" y1="20" x2="${X(p.hi).toFixed(1)}" y2="20"/>
      <line class="val" x1="${xv.toFixed(1)}" y1="12" x2="${xv.toFixed(1)}" y2="28"/><circle class="vd" cx="${xv.toFixed(1)}" cy="20" r="3.5"/>
      <text class="tv" x="${xv.toFixed(1)}" y="8" text-anchor="${xv < 24 ? 'start' : 'middle'}">${pc(p.v)}</text>
      ${p.max !== 100 ? `<text x="${x1}" y="8" text-anchor="end">of ${pc(p.max)}</text>` : ''}</svg>`;
  }
  const all = D.days, i = all.indexOf(d), ds = all.slice(Math.max(0, i - 13), i + 1), vals = ds.map((k) => D.rows[p.f][k]), max = Math.max(...vals), W = 230, H = 40, n = ds.length, bw = (W - (n - 1) * 3) / n, top = 15, v = vals[n - 1], usual = vals[n - 2];
  const bars = vals.map((val, j) => { const h = (H - top) * val / max, x = j * (bw + 3), on = j === n - 1; if (on && val === 0) { const hh = (H - top) * usual / max; return `<rect class="slot" x="${(x + .6).toFixed(1)}" y="${(H - hh + .6).toFixed(1)}" width="${(bw - 1.2).toFixed(1)}" height="${(hh - 1.2).toFixed(1)}" rx="2"/>`; } return `<rect class="bar${on ? ' on' : ''}" x="${x.toFixed(1)}" y="${(H - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="2"/>`; }).join('');
  return `<svg class="pic" data-s="${s}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${fmt(v)} rows; the 13 days before had ${fmt(Math.min(...vals.slice(0, -1)))} to ${fmt(Math.max(...vals.slice(0, -1)))}">${bars}<text class="tv" x="${W}" y="9" text-anchor="end">${fmt(v)} rows</text></svg>`;
}

// ── the figures ──
const marchDays = D.days.filter((d) => d >= '2024-03-01' && d < TODAY);
versus($('#vs'), D.days.filter((d) => d < TODAY).slice(-28).map((d) => D.rows.access_reviews[d]), 1433, 1437);
spark($('#spark'), marchDays.map((d) => D.score[d]), 'g-score', marchDays.indexOf('2024-03-18'));
spark($('#cover'), marchDays.map((d) => D.cover[d]), 'g-cover');
$('#files-today').innerHTML = ticks(TODAY);
$('#waffle').innerHTML = D.outputs27.map((o, i) => `<i${i >= D.outputs27.length - D.waiting27.length ? ' class="w"' : ''}></i>`).join('');

// ── the calendar ──
const grid = $('#grid'), peek = $('#peek'), hc = $('#hc'), chips = $('#chips'), notes = $('#notes');
const state = { ym: '2024-03', sel: null, focus: TODAY };
const daysOf = (ym) => { const [y, m] = ym.split('-').map(Number), n = new Date(Date.UTC(y, m, 0)).getUTCDate(); return Array.from({ length: n }, (_, i) => iso(y, m, i + 1)); };
const glyph = (s, c = '') => GLYPH[s] ? ic(GLYPH[s][0], [c, GLYPH[s][1] || ''].join(' ').trim()) : '';
const pip = (s) => GLYPH[s] ? `<span class="pip pip-${s}">${glyph(s)}</span>` : '';
function renderMonth() {
  const ds = daysOf(state.ym), [y, m] = state.ym.split('-').map(Number), lead = (dt(ds[0]).getUTCDay() + 6) % 7;
  const past = ds.filter((d) => d <= TODAY), count = (s) => past.filter((d) => info(d).s === s).length, own = count('normal') + count('unusual');
  $('#cal-title').textContent = `${MONTH[m - 1]} ${y}`;
  $('#prev').disabled = state.ym === '2024-02'; $('#next').disabled = state.ym === '2024-03';
  $('#prev').setAttribute('aria-label', 'February 2024'); $('#next').setAttribute('aria-label', state.ym === '2024-02' ? 'March 2024' : 'Next month');
  grid.innerHTML = (lead >= 3 ? `<p class="cal-say" style="grid-column:1/span ${lead}"><b>${own} of ${past.length}</b> days went out on their own</p>` : lead ? `<span style="grid-column:1/span ${lead}"></span>` : '') + ds.map((d) => {
    const x = info(d), n = dt(d).getUTCDate(), today = d === TODAY, label = `${long(d)}: ${today ? 'today, ' : ''}${WORD[x.s]}${x.s !== 'normal' && x.s !== 'future' ? '. ' + x.title : ''}${x.ev ? '. ' + x.ev : ''}${x.rule ? '. ' + x.rule : ''}`;
    return `<button class="day${x.ev ? ' ev' : ''}${x.rule ? ' rule' : ''}" data-d="${d}" data-s="${x.s}" tabindex="${d === state.focus ? 0 : -1}" aria-label="${label}" aria-pressed="${d === state.sel}"${x.s === 'future' ? ' aria-disabled="true"' : ''}><span class="day-top"><span><span class="day-n">${n}</span>${today ? '<span class="day-t">Today</span>' : ''}</span>${pip(x.s)}</span>${x.s === 'future' ? '' : ticks(d)}</button>`;
  }).join('');
  const evs = past.filter((d) => info(d).ev).length, rules = past.filter((d) => info(d).rule).length;
  chips.innerHTML = ['paused', 'decided', 'unusual'].filter((s) => count(s)).map((s) => `<button class="chip" data-lit="${s}" aria-label="${count(s)} ${WORD[s].toLowerCase()}: show on the calendar">${glyph(s)}<b>${count(s)}</b><span>${WORD[s]}</span></button>`).join('');
  notes.innerHTML = past.filter((d) => info(d).ev || info(d).rule).map((d) => { const x = info(d); return `<button data-note="${d}" aria-label="${long(d)}: ${x.ev || x.rule}"><i class="mk ${x.ev ? 'mk-ev' : 'mk-rule'}" aria-hidden="true"></i><b>${short(d)}</b>${x.ev ? x.evs : x.rules}</button>`; }).join('');
  renderPeek();
}
function renderPeek() {
  if (state.sel) return renderStory(state.sel);
  const rows = CAUSES[state.ym] || [], ds = daysOf(state.ym).filter((d) => d <= TODAY), odd = ds.filter((d) => info(d).s === 'unusual'), held = ds.filter((d) => ['paused', 'decided'].includes(info(d).s)).length, going = ds.filter((d) => info(d).ev || info(d).rule);
  const dn = (d) => dt(d).getUTCDate();
  peek.innerHTML = `<div class="peek-h"><h3>Needed a decision</h3><span class="mono">${held}</span><span class="cap">time held</span></div>
    <ul>${rows.map((r) => { const x = info(r.d), tone = x.s === 'paused' ? 'paused' : 'decided'; return `<li><button class="cause" data-go="${r.d}" data-also="${(r.also || []).join(' ')}" data-s="${x.s}" aria-label="${long(r.d)}: ${r.name}, ${r.what.toLowerCase()}. ${r.out}${x.held ? ', held ' + x.held : ''}"><span class="pip pip-${tone}">${ic(GLYPH[x.s][0], GLYPH[x.s][1] || '')}</span><span class="cause-1"><b>${r.name}</b><span class="mono">${dn(r.d)}${(r.also || []).map((a) => '–' + dn(a)).join('')}</span></span><span class="cause-2"><span>${r.what}</span><em>${r.out}</em></span><span class="held" title="${x.held ? 'Held ' + x.held : 'Held since 05:25'}"><i style="width:${(100 * r.min / 1620).toFixed(1)}%"></i></span></button></li>`; }).join('')}</ul>`;
}
function renderStory(d) {
  const x = info(d), m = dt(d).getUTCMonth(), score = D.score[d];
  let lastDay = '';
  const steps = x.steps.map((s) => { const [icon, tone, fill] = KIND[s.k]; const day = s.day && s.day !== lastDay ? `<span class="tl-day">${s.day}</span>` : ''; if (s.day) lastDay = s.day;
    return `<li${s.rail ? ` data-rail="${s.rail}"` : ''}><span class="tl-t">${s.t || ''}</span><span class="tl-n"><span class="pip pip-${tone}">${ic(icon, fill || '')}</span></span><div class="tl-b">${day}<b>${s.b}</b>${s.p ? `<p>${s.p}</p>` : ''}${s.pic ? pic(s.pic, d, tone) : ''}${s.q ? `<q>${s.q}</q>` : ''}${s.by ? `<span class="by">${ic('user-round', 'i-12')}${s.by}</span>` : ''}</div></li>`; }).join('');
  peek.innerHTML = `<div class="story-top"><button class="back" data-back aria-label="Back to ${MONTH[m]}" aria-keyshortcuts="Escape">${ic('chevron-left')}${MONTH[m]}<kbd>Esc</kbd></button><a class="link" href="${d === TODAY ? 'day.html' : '#'}">Open day${ic('arrow-up-right')}</a></div>
    <header class="story-h"><div class="when"><span class="num">${long(d)}</span><span class="st st-${x.s}">${glyph(x.s)}${WORD[x.s]}</span></div><h3>${x.title}</h3></header>
    <ol class="tl">${steps}</ol>${score && x.s !== 'paused' ? '' : ''}`;
}

// ── exploring: hover card, selection, keys, cross-highlight ──
const tile = (d) => grid.querySelector(`[data-d="${d}"]`);
let hcTimer = 0, hcFor = null;
function showCard(d) {
  const el = tile(d), x = info(d); if (!el) return;
  const score = D.score[d];
  const foot = x.s === 'future' ? '' : x.s === 'paused' ? `<b>11 of 40 outputs wait</b><span class="sp"></span>since 05:25` : x.s === 'decided' ? `<b>${x.out}</b><span class="sp"></span>held ${x.held}` : `<b>${x.s === 'unusual' ? 'Published on its own' : '40 outputs published'}</b><span class="sp"></span>score ${score.toFixed(1)}`;
  hc.innerHTML = `<div class="hc-1"><span class="num">${long(d)}${d === TODAY ? ' · today' : ''}</span>${x.s === 'future' ? '' : `<span class="st st-${x.s}">${glyph(x.s)}${WORD[x.s]}</span>`}</div><h4>${x.title}</h4>${x.s === 'future' ? '' : stripSvg(x)}${x.ev ? `<div class="hc-f"><i class="mk mk-ev"></i>${x.ev}</div>` : ''}${x.rule ? `<div class="hc-f"><i class="mk mk-rule"></i>${x.rule}</div>` : ''}${foot ? `<div class="hc-f">${foot}</div>` : ''}${x.s === 'decided' ? `<div class="hc-who">${ic('user-round')}${x.who}</div>` : ''}`;
  const r = el.getBoundingClientRect(), w = hc.offsetWidth, h = hc.offsetHeight, above = r.top - h - 12 > 8;
  const pane = $('#main').getBoundingClientRect(), left = Math.max(pane.left + 8, Math.min(pane.right - w - 8, r.left + r.width / 2 - w / 2));
  hc.style.left = left + 'px'; hc.style.top = (above ? r.top - h - 11 : r.bottom + 11) + 'px';
  hc.style.setProperty('--cx', (r.left + r.width / 2 - left) + 'px'); hc.style.setProperty('--dy', above ? '4px' : '-4px'); hc.dataset.at = above ? 'above' : 'below';
  hc.classList.add('on'); hcFor = d;
  $$('.flows a').forEach((a) => a.classList.toggle('is-lit', !!x.flow && a.dataset.flow === x.flow && x.s !== 'normal'));
}
function hideCard() { clearTimeout(hcTimer); hc.classList.remove('on'); hcFor = null; $$('.flows a.is-lit').forEach((a) => a.classList.remove('is-lit')); }
const canHover = matchMedia('(hover:hover)').matches;
grid.addEventListener('pointerover', (e) => { const b = e.target.closest('.day'); if (!b || !canHover || e.pointerType === 'touch') return; if (hcFor === b.dataset.d) return; clearTimeout(hcTimer); hcTimer = setTimeout(() => showCard(b.dataset.d), hcFor ? 0 : 90); });
grid.addEventListener('pointerleave', hideCard);
grid.addEventListener('pointerout', (e) => { const to = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.day'); if (!to) hideCard(); });
grid.addEventListener('focusin', (e) => { const b = e.target.closest('.day'); if (b && b.matches(':focus-visible')) showCard(b.dataset.d); });
grid.addEventListener('focusout', hideCard);
addEventListener('scroll', hideCard, true); addEventListener('resize', hideCard);

function select(d) {
  if (d && info(d).s === 'future') return;
  state.sel = d; if (d) state.focus = d;
  $$('.day', grid).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.d === d)));
  hideCard(); renderPeek(); lit(null);
  if (d && innerWidth < 1180) peek.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}
function lit(match) { // dim the days that do not match; null clears
  const on = $$('.day', grid).filter((b) => match && match(b.dataset.d, b));
  $$('.day', grid).forEach((b) => b.classList.toggle('is-lit', on.includes(b)));
  if (match && on.length) grid.dataset.lit = '1'; else delete grid.dataset.lit;
}
grid.addEventListener('click', (e) => { const b = e.target.closest('.day'); if (b) select(state.sel === b.dataset.d ? null : b.dataset.d); });
function show(ym, focus) { state.ym = ym; state.sel = null; const ds = daysOf(ym); state.focus = focus && ds.includes(focus) ? focus : ds.includes(TODAY) ? TODAY : ds[ds.length - 1]; hideCard(); renderMonth(); }
$('#prev').addEventListener('click', () => show('2024-02')); $('#next').addEventListener('click', () => show('2024-03'));
grid.addEventListener('keydown', (e) => {
  const b = e.target.closest('.day'); if (!b) return; const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
  if (step) { e.preventDefault(); const t = new Date(dt(b.dataset.d).getTime() + step * 864e5).toISOString().slice(0, 10); if (t < '2024-02-01' || t > '2024-03-31') return; if (t.slice(0, 7) !== state.ym) show(t.slice(0, 7), t); state.focus = t; $$('.day', grid).forEach((x) => x.tabIndex = x.dataset.d === t ? 0 : -1); const n = tile(t); if (n) n.focus(); }
  else if (e.key === 'PageUp') { e.preventDefault(); show('2024-02'); tile(state.focus).focus(); }
  else if (e.key === 'PageDown') { e.preventDefault(); show('2024-03'); tile(state.focus).focus(); }
});
const litBy = (s) => (d) => info(d).s === s;
document.addEventListener('pointerover', (e) => {
  const c = e.target.closest('[data-lit]'), go = e.target.closest('[data-go]'), note = e.target.closest('[data-note]');
  if (c) lit(litBy(c.dataset.lit)); else if (go) lit((d) => d === go.dataset.go || go.dataset.also.split(' ').includes(d)); else if (note) lit((d) => d === note.dataset.note);
  else if (grid.dataset.lit && !e.target.closest('.day')) lit(null);
});
document.addEventListener('focusin', (e) => { const c = e.target.closest('[data-lit]'), go = e.target.closest('[data-go]'), note = e.target.closest('[data-note]'); if (c) lit(litBy(c.dataset.lit)); else if (go) lit((d) => d === go.dataset.go || go.dataset.also.split(' ').includes(d)); else if (note) lit((d) => d === note.dataset.note); else lit(null); });
document.addEventListener('click', (e) => {
  const go = e.target.closest('[data-go]'), note = e.target.closest('[data-note]');
  if (go) select(go.dataset.go); else if (note) select(note.dataset.note); else if (e.target.closest('[data-back]')) { const d = state.sel; select(null); const t = tile(d); if (t) t.focus(); }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (hcFor) hideCard(); else if (state.sel) select(null); return; }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#cmd').focus(); return; }
  if (e.target.closest('input,textarea,[contenteditable]') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key.toLowerCase() === 'd') $('#decide').click(); else if (e.key.toLowerCase() === 'n') $('#new').focus();
});
renderMonth();
if (location.hash.startsWith('#day/')) select(location.hash.slice(5));
})();
