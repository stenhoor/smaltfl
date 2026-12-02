/*
 * tries/waits-diagram/try.js: What waits as a picture, and the choice as a picture (the `waits` part,
 * app/tries/README.md). No sentences on the screen: each one is the picture's accessible name and title.
 *
 * (1) The reach, left to right: the held file, then each section of the flow the hold reaches (State.impact(d)
 *     .bySection, in the record's order), a box of small marks, ONE MARK AN OUTPUT of that section (all of them, from
 *     State.outputs(d)): a waiting one the pause shape in rose, one that went out a small dim square. The published
 *     product (the section whose outputs carry a contract) is larger, ringed, its count drawn as a fraction, and alone
 *     carries the record's name for it (the dashboard's, State.impact(d).reads). Under it, all the outputs of the day
 *     as one bar of segments, one a output: those that wait tall and rose, those that went out low; numbered at its
 *     two ends.
 * (2) The choice: beside the panel's "Recommended: …" line (home.js act(), .ov-act > .ov-rec), two short bars on one
 *     scale, the rows readers would have under the recommended choice and under publishing as is
 *     (State.day(d).choices[].rows, as the decision sheet figures them). Where the two would be within a twentieth
 *     of each other, the bars say nothing: the days readers would see under each are drawn instead (the recommended
 *     choice's day against the day itself), which is what the record says differs.
 * A day decided: the same reach in pale ink (the outputs that waited a ticked box), and the decision's steps as marks
 * on a line with their hours (State.day(d).done.steps, timeline), the day readers kept over the line's first stretch.
 * A day that went out: one mark and "40 / 40".
 *
 * Hooks: data-act="hold-outputs" (the product box, the went-out end of the bar, the one mark of a day that went out:
 * Outputs on that day), data-act="hold-pipeline" (the other boxes: the Pipeline on that day), data-part="reach",
 * data-part="choice" (the bars injected beside Recommended).
 */
(function (root) {
  'use strict';
  const P = root.OverviewParts = root.OverviewParts || {};
  const ID = 'wd';
  const SVGNS = 'http://www.w3.org/2000/svg';

  const go = (App, name, params) => { if (!App.view || App.view(name)) App.go(name, params || {}); };
  const svg = (w, h, inner, cls) => {
    const s = document.createElementNS(SVGNS, 'svg');
    s.setAttribute('viewBox', '0 0 ' + w + ' ' + h); s.setAttribute('width', w); s.setAttribute('height', h);
    s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
    if (cls) s.setAttribute('class', cls);
    s.innerHTML = inner;
    return s;
  };
  const shortDay = (App, d) => { try { return App.fmt.wd(d); } catch (e) { return d; } };

  /** A straight quiet arrow, the head no larger than a mark. */
  const arrow = (h) => h('span.' + ID + '-arr', { 'aria-hidden': 'true' },
    svg(16, 8, '<path d="M1 4H14" /><path d="M11.5 1.5L15 4L11.5 6.5" />', ID + '-arr-svg'));

  P.waits = function (ctx) {
    const { h, State, Kit, App, date, day } = ctx;
    const fmt = App.fmt;
    const imp = State.impact ? State.impact(date) : null;
    const o = State.outputs(date);
    const rowsSaid = (n, noun) => (n == null ? '' : fmt.n(n) + ' ' + (noun ? (n === 1 ? noun.one : noun.many) : 'rows'));

    // ---------------------------------------------------------------------------------- a day that went out ----
    if (!imp || !imp.state || !imp.n) {
      const all = o.published === o.of;
      const said = fmt.n(o.published) + ' of ' + fmt.plural(o.of, 'output') + ' published on ' + day.label + '.';
      return h('div.' + ID + '.' + ID + '-out', null,
        h('button.' + ID + '-one', { type: 'button', 'data-act': 'hold-outputs', title: said, 'aria-label': said + ' Open the outputs', onclick: () => go(App, 'outputs', { date }) },
          Kit.icon(all ? 's-normal' : 's-notpublished', { size: 14, cls: ID + '-g' + (all ? ' ' + ID + '-ok' : '') }),
          h('span.' + ID + '-frac', null, h('b', null, fmt.n(o.published)), h('span.' + ID + '-sl', null, ' / '), fmt.n(o.of))));
    }

    const now = imp.state === 'waiting';
    const kept = imp.state === 'kept';
    const waitingIds = new Set(imp.outputs.map((x) => x.id));
    const info = {};
    imp.outputs.forEach((x) => { info[x.id] = x; });
    (imp.bySection || []).forEach((s) => (s.outputs || []).forEach((x) => { info[x.id] = Object.assign({}, info[x.id], x); }));
    const prodSection = (() => {
      const s = (imp.bySection || []).find((x) => x.contracts > 0);
      return s ? s.name : null;
    })();
    const dash = (imp.reads || []).find((r) => r.kind === 'dashboard');
    const prodName = dash ? dash.name : prodSection;
    const markGlyph = now ? 's-paused' : kept ? 's-kept' : 's-decided';

    /** One output's mark: its title and name say what it is and the rows readers have of it. */
    function mark(out, big) {
      const w = waitingIds.has(out.id);
      const x = info[out.id] || {};
      const rows = w ? (x.rows != null ? x.rows : out.readers && out.readers.rows) : out.rows;
      const noun = x.noun || out.noun;
      const said = out.name + (w ? (now ? ' · waits' : kept ? ' · kept back' : ' · waited') : ' · went out')
        + (rows != null ? ' · ' + rowsSaid(rows, noun) + (w && now && imp.readers ? ' of ' + imp.readers.label : '') : '');
      return h('span.' + ID + '-m' + (w ? '.' + ID + '-mw' : '.' + ID + '-mo') + (big ? '.' + ID + '-mb' : ''), { title: said, role: 'img', 'aria-label': said },
        w ? Kit.icon(markGlyph, { size: big ? 12 : 10, cls: ID + '-mg' }) : null);
    }

    // ------------------------------------------------------------------------------------------ the reach ----
    const heldNames = imp.held.map((x) => x.name);
    const origin = imp.held.length ? h('span.' + ID + '-origin', { title: heldNames.join(', '), role: 'img', 'aria-label': 'Held by ' + heldNames.join(', ') },
      Kit.icon('s-file', { size: 14, cls: ID + '-og' })) : null;

    const sections = (imp.bySection || []).map((s) => {
      const all = o.list.filter((x) => x.section === s.name);
      const raw = all.length ? all : (s.outputs || []).map((x) => Object.assign({ name: x.name }, x));
      const list = raw.filter((x) => waitingIds.has(x.id)).concat(raw.filter((x) => !waitingIds.has(x.id)));
      return { name: s.name, n: s.n, of: s.of, list, product: s.name === prodSection };
    });

    const cells = [];
    sections.forEach((s, i) => {
      if (cells.length) cells.push(h('span.' + ID + '-cell.' + ID + '-cell-a', null, h('span.' + ID + '-lab', null, ''), arrow(h)));
      const verb = now ? 'wait' : kept ? 'were kept back' : 'waited';
      const names = s.list.filter((x) => waitingIds.has(x.id)).map((x) => x.name);
      const said = fmt.n(s.n) + ' of ' + fmt.n(s.of) + ' ' + (s.product ? 'outputs of the published product' + (prodName && prodName !== s.name ? ', ' + prodName + ',' : '') : s.name + ' outputs') + ' ' + verb + ': ' + names.join(', ') + '.';
      const box = h('button.' + ID + '-box' + (s.product ? '.' + ID + '-prod' : ''), {
        type: 'button', 'data-act': s.product ? 'hold-outputs' : 'hold-pipeline', 'data-sec': s.name,
        title: said, 'aria-label': said + (s.product ? ' Open the outputs on ' : ' Open the pipeline on ') + day.label,
        onclick: () => go(App, s.product ? 'outputs' : 'pipeline', { date }),
      },
      h('span.' + ID + '-marks', { style: '--wd-cols:' + colsOf(s.list.length, s.product) }, s.list.map((x) => mark(x, s.product))),
      s.product ? h('span.' + ID + '-pfrac', null, h('b', null, fmt.n(s.n)), h('span.' + ID + '-sl', null, '/'), fmt.n(s.of)) : null);
      cells.push(h('span.' + ID + '-cell' + (s.product ? '.' + ID + '-cell-p' : ''), null,
        h('span.' + ID + '-lab', null, h('span.' + ID + '-name', null, s.product && prodName ? prodName : s.name),
          s.product ? null : h('span.' + ID + '-cnt', null, h('b', null, fmt.n(s.n)), '/', fmt.n(s.of))),
        box));
    });

    const reachSaid = (heldNames.length ? heldNames.join(', ') + ' holds ' : '') + fmt.n(imp.n) + ' of ' + fmt.n(imp.of) + ' outputs: '
      + sections.map((s) => fmt.n(s.n) + ' of ' + fmt.n(s.of) + ' in ' + (s.product ? 'the published product' : s.name)).join(', ') + '.';
    const reach = h('div.' + ID + '-reach', { 'data-part': 'reach', role: 'group', 'aria-label': reachSaid, title: reachSaid, style: 'grid-template-columns:' + cells.map((c) => (c.classList.contains(ID + '-cell-p') ? 'minmax(0, 1fr)' : 'auto')).join(' ') }, cells);

    // ------------------------------------------------------------------- all the outputs, one bar of segments ----
    function strip() {
      const seg = [];
      // the waiting segments in the boxes' order, a section's set apart from the next by a wider gap
      sections.forEach((s, k) => { for (let i = 0; i < s.n; i++) seg.push(h('i.' + ID + '-s.' + ID + '-sw' + (i === 0 && k > 0 ? '.' + ID + '-sg' : ''))); });
      for (let i = 0; i < imp.of - imp.n; i++) seg.push(h('i.' + ID + '-s.' + ID + '-so'));
      const said = fmt.n(imp.n) + ' of ' + fmt.n(imp.of) + ' outputs wait; ' + fmt.n(imp.out) + ' went out' + (imp.readers ? '. Readers see ' + imp.readers.label + ' in the ' + fmt.n(imp.n) + ' that wait.' : '.');
      return h('div.' + ID + '-strip', { role: 'img', 'aria-label': said, title: said, style: '--wd-of:' + imp.of + ';--wd-w:' + imp.n },
        h('span.' + ID + '-end.' + ID + '-endw', null, Kit.icon('s-paused', { size: 12, cls: ID + '-g ' + ID + '-bad' }), h('b', null, fmt.n(imp.n))),
        h('span.' + ID + '-bar', { 'aria-hidden': 'true' }, seg.map((x, i) => (i === sections.reduce((a, q) => a + q.n, 0) ? (x.classList.add(ID + '-sg'), x) : x))),
        h('button.' + ID + '-end.' + ID + '-endo', { type: 'button', 'data-act': 'hold-outputs', 'data-row': 'out', 'aria-label': fmt.n(imp.out) + ' went out. Open the outputs on ' + day.label, title: fmt.n(imp.out) + ' went out', onclick: () => go(App, 'outputs', { date }) },
          h('b', null, fmt.n(imp.out)), Kit.icon('s-normal', { size: 12, cls: ID + '-g ' + ID + '-ok' })));
    }

    // ------------------------------------------------------------- a day decided: its steps on a line ----
    function steps() {
      const done = day.done;
      if (!done) return null;
      const list = (done.steps && done.steps.length ? done.steps : [done]);
      const glyphOf = (s) => (s.option === 'fill' ? 's-filled' : s.option === 'dont' ? 's-kept' : s.option === 'accept' ? 's-decided' : s.out ? 's-normal' : 's-decided');
      const held = (day.timeline || []).find((t) => t.kind === 'held');
      const keptDay = day.readers && day.readers.day ? shortDay(App, day.readers.day) : null;
      const points = [{ g: 's-paused', t: held ? held.time : '', said: held ? held.text : 'Held', cls: 'h' }]
        .concat(list.map((s) => ({ g: glyphOf(s), t: s.after || '', said: s.text + (s.when ? ', ' + s.when : '') + (s.after ? ', ' + s.after + ' after it was held' : '') + (s.why ? '. ' + s.why : ''), cls: s.out ? 'o' : 'k' })));
      const said = (day.readers && day.readers.then ? day.readers.then + ' ' : '') + points.map((p) => p.said).join('. ') + '.';
      return h('div.' + ID + '-tl', { role: 'img', 'aria-label': said, title: said, style: '--wd-p:' + points.length },
        keptDay ? h('span.' + ID + '-tl-kept', null, keptDay) : null,
        h('span.' + ID + '-tl-line', { 'aria-hidden': 'true' }),
        points.map((p) => h('span.' + ID + '-tl-p.' + ID + '-tl-' + p.cls, null, Kit.icon(p.g, { size: 14, cls: ID + '-tl-g' }), h('span.' + ID + '-tl-t', null, p.t))));
    }

    const node = h('div.' + ID + '.' + ID + (now ? '-now' : '-past'), null, reach, now ? strip() : steps());
    if (now) placeChoice(ctx, node);
    return node;
  };

  /** How many columns a box's marks take: as square as the room allows, never taller than three rows. */
  function colsOf(n) {
    if (n <= 6) return n;
    return Math.ceil(n / 3);
  }

  // ------------------------------------------------------------------------------- the choice, as two bars ----
  /** Beside the panel's "Recommended: …" (home.js act()), once the panel is in the page. */
  function placeChoice(ctx, node) {
    const put = () => {
      const panel = node.isConnected ? node.closest('.ov-face') || document : null;
      if (!panel) return false;
      const act = panel.querySelector('.ov-act');
      const rec = act && act.querySelector('.ov-rec');
      if (!rec) return false;
      const old = act.querySelector('.' + ID + '-choice');
      if (old && old.getAttribute('data-day') === ctx.date) return true;
      if (old) old.remove();
      const pic = choiceOf(ctx);
      if (!pic) return true;
      rec.insertAdjacentElement('afterend', pic);
      act.classList.add(ID + '-act');
      return true;
    };
    Promise.resolve().then(() => { if (!put()) root.requestAnimationFrame(() => { if (!put()) root.setTimeout(put, 60); }); });
  }

  function choiceOf(ctx) {
    const { h, State, App, Kit, date, day } = ctx;
    const fmt = App.fmt;
    const choices = day.choices || [];
    const rec = choices.find((c) => c.recommended);
    const asis = choices.find((c) => c.choice === 'asis');
    if (!rec || !asis || rec === asis || rec.rows == null || asis.rows == null) return null;
    const top = Math.max(rec.rows, asis.rows);
    const close = top > 0 && Math.abs(rec.rows - asis.rows) / top < 0.05;
    const nounOf = (c) => (c.noun ? c.noun : 'rows');
    const lab = (c) => (c === rec ? Kit.icon('corner-down-right', { size: 12, cls: ID + '-cg' }) : null);
    const short = (c) => (c.choice === 'asis' ? 'As is' : c.choice === 'keep' ? 'Keep' : c.choice === 'fill' ? 'Fill' : c.label);
    let rows, said;
    if (!close) {
      said = 'Rows readers would see: ' + rec.label + ' (recommended), ' + fmt.n(rec.rows) + ' ' + nounOf(rec) + '; ' + asis.label + ', ' + fmt.n(asis.rows) + ' ' + nounOf(asis) + '.';
      rows = [rec, asis].map((c) => h('span.' + ID + '-crow' + (c === rec ? '.' + ID + '-crec' : ''), null,
        h('span.' + ID + '-clab', null, lab(c), short(c)),
        h('span.' + ID + '-ctrack', null, h('span.' + ID + '-cbar', { style: '--wd-f:' + (top ? c.rows / top : 0) })),
        h('span.' + ID + '-cnum', null, fmt.n(c.rows))));
    } else {
      // the rows would be all but the same: what differs is the day readers would see
      const dayOf = (c) => (c.choice === 'asis' ? date : c.day || c.from);
      said = 'Readers would see ' + fmt.n(rec.rows) + ' or ' + fmt.n(asis.rows) + ' ' + nounOf(rec) + ' either way; what differs is the day they see. '
        + rec.label + ' (recommended): ' + shortDay(App, dayOf(rec)) + '. ' + asis.label + ': ' + shortDay(App, dayOf(asis)) + (day.cause ? ', with what paused it' : '') + '.';
      rows = [rec, asis].map((c) => h('span.' + ID + '-crow' + (c === rec ? '.' + ID + '-crec' : ''), null,
        h('span.' + ID + '-clab', null, lab(c), short(c)),
        h('span.' + ID + '-cday', null, shortDay(App, dayOf(c)),
          c === asis && day.cause ? Kit.icon('s-unusual', { size: 12, cls: ID + '-cw' }) : null)));
    }
    return h('div.' + ID + '-choice', { 'data-part': 'choice', 'data-day': date, role: 'img', 'aria-label': said, title: said }, rows);
  }
})(window);
