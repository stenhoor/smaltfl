// shell.js: window.Shell, the frame around every view. tools/three-jobs/SHELL.md is its contract.
//
// What is here: the rail (the flow, Search or ask, the six views, the flows it reads, the person, the Demo control),
// the pane's bar, the phone's top bar and tabs, the two states of the view host (not built, could not be drawn), what
// happens between two views (the cross-fade, the scroll), the frame's own sheets (Keyboard shortcuts, More), the
// theme, the frame's keys, and the one call of App.start. css/shell.css lays it out; index.html holds its skeleton;
// its controls are the kit's (js/kit.js, loaded before it); the rail's months (a mark a day for each flow) are its own.
//
// What a view calls, from its mount (and from its update, where what it said has changed):
//   Shell.bar({ title, sub, actions })      the pane's bar. title: text (the view's own name where left out). sub: text
//                                           or an element beside the title (today's date where left out; null for
//                                           none). actions: elements, before Status page and New. Each call takes the
//                                           place of the last; Shell.bar() is the plain bar again. Where the bar is
//                                           short of room, Status page and New become icons first; what still does
//                                           not fit is cut from the end of the sub line (fitBar, below).
//   Shell.viewMode('page' | 'canvas')       'page' (the default): a padded column that scrolls; the view sets its own
//                                           max-width. 'canvas': edge to edge, no padding, no scrolling, clipped.
//   Shell.panelMode('side' | 'float', { foot })   where App.openPanel's panel stands. 'side' (the default): a column
//                                           beside the view, which narrows by 400 px (the host then carries
//                                           data-beside; only from a 1360 px window, else it floats). 'float': over
//                                           the view's right side. foot: px to keep clear along the view's foot (a
//                                           rail of days): a floating panel and the toasts stand above it.
//   Shell.toTop()                           scroll the view to its top (the host from 960 px, the window below).
// The frame forgets the first three just before another view is mounted, and before the same view is mounted afresh.
// A view that has an update keeps what it said while only its params or the data change. With no argument
// Shell.viewMode() and Shell.panelMode() say what was asked.
//
// Also: Shell.theme() says the scheme and Shell.theme('light' | 'dark' | 'auto') sets it; Shell.palette() says the
// colour theme and Shell.palette('cobalt' | 'verdigris' | 'walnut' | 'pewter') sets it; Shell.contrast('standard' |
// 'high') the contrast; Shell.accent('own' | 'brand') the accent, a theme's own or the brand's (App keys theme, palette,
// contrast, accent; each kept in the browser; the accent is offered only on a theme other than Cobalt); Shell.shortcuts() opens the
// keys; Shell.views lists the eight views the frame knows ({ name, title, icon }).
//
// The frame's commands (App.run): new (N), decide (D, while a day waits), theme (T), palette.<id> ("Theme: Verdigris"),
// contrast, accent (on a theme but Cobalt), shortcuts (?), and go.<view> for
// overview, pipeline, model, outputs, access, audit, status and new. Its sheets (App.openSheet): shortcuts, more.
// It keeps hover:flow (App.get, App.watch): the id of the flow pointed at in the rail, or null. It follows hover:day:
// the day pointed at anywhere on the page stands out in every flow's strip in the rail.
// Of the panel it keeps two things: Esc in one of its fields leaves the field (once more closes the panel), and the
// focus goes back to what opened it. A panel or a sheet nobody has built says "Not built yet", with a way out.
//
// Hooks for the walkthroughs (data-act):
//   the rail     flow-menu · ask · go-<view> · waiting (the rose count) · flow (with data-flow) · who-menu ·
//                demo-scenario · demo-next
//   the bar      status · new
//   the phone    top-flow-menu · top-ask · top-who-menu · tab-<view> · tab-ask · tab-more · more-<view> ·
//                more-demo-scenario (a select) · more-demo-next (and the kit's data-seg=light|dark|auto for the theme)
//   menus        new-flow · act-as-<person> · palette-<id> · contrast-standard · contrast-high · theme-light ·
//                accent-own · accent-brand · theme-dark · theme-auto · shortcuts · scenario-<id>; in More: more-palette-<id>,
//                the accent line .sh-more-accent (its kit segments data-seg=own|brand)
//   the hosts    panel-close and sheet-close (the handles of the bottom sheets) · state-home (a view not built yet) ·
//                skip (the keyboard's way past the rail); the kit writes retry on "Try again" and close on a sheet's X
(function () {
  'use strict';

  const App = window.App, State = window.State, Kit = window.Kit;
  const h = App.h, fmt = App.fmt;
  const doc = document, page = doc.documentElement;
  const byId = (id) => doc.getElementById(id);
  const ico = (name, size) => Kit.icon(name, { size: size || 16 });
  const flag = (el, name, on) => { if (on) el.setAttribute(name, ''); else el.removeAttribute(name); };
  /** For a menu's row: do it once the menu has closed and given the focus back to its button. */
  const after = (fn) => function () { setTimeout(fn, 0); };

  // Three lucide drawings icons.js lacks, copied unchanged from lucide-static 1.84.0 (ISC, as icons.js says).
  const DRAWINGS = {
    'equal-approximately': '<path d="M5 15a6.5 6.5 0 0 1 7 0 6.5 6.5 0 0 0 7 0" /><path d="M5 9a6.5 6.5 0 0 1 7 0 6.5 6.5 0 0 0 7 0" />',
    keyboard: '<path d="M10 8h.01" /><path d="M12 12h.01" /><path d="M14 8h.01" /><path d="M16 12h.01" /><path d="M18 8h.01" /><path d="M6 8h.01" /><path d="M7 16h10" /><path d="M8 12h.01" /><rect width="20" height="16" x="2" y="4" rx="2" />',
    monitor: '<rect width="20" height="14" x="2" y="3" rx="2" /><line x1="8" x2="16" y1="21" y2="21" /><line x1="12" x2="12" y1="17" y2="21" />',
  };
  Object.keys(DRAWINGS).forEach((name) => { if (!window.ICONS[name]) window.ICONS[name] = DRAWINGS[name]; });

  // The page's skeleton (index.html).
  const at = {
    app: byId('sh-app'), rail: byId('sh-rail'), top: byId('sh-top'), tabs: byId('sh-tabs'), bar: byId('sh-bar'),
    body: byId('sh-body'), view: byId('sh-view'), state: byId('sh-state'), ghost: byId('sh-ghost'),
    veil: byId('sh-veil'), dock: byId('sh-dock'), panel: byId('sh-panel'),
    overlay: byId('sh-overlay'), dialog: byId('sh-dialog'), sheet: byId('sh-sheet'), toasts: byId('sh-toasts'),
  };

  // The eight views, by the names BRIEF.md fixes. rail: one of the six in the rail; tab: one of the phone's tabs.
  const HOME = 'overview';
  const VIEWS = [
    { name: 'overview', title: 'Overview', icon: 'layout-dashboard', rail: true, tab: true },
    { name: 'pipeline', title: 'Pipeline', icon: 'workflow', rail: true, tab: true },
    { name: 'model', title: 'Data model', icon: 'shapes', rail: true },
    { name: 'outputs', title: 'Outputs', icon: 'table-2', rail: true, tab: true },
    { name: 'access', title: 'Access', icon: 'key-round', rail: true },
    { name: 'audit', title: 'Audit log', icon: 'scroll-text', rail: true },
    { name: 'status', title: 'Status page', icon: 'presentation' },
    { name: 'new', title: 'New flow', icon: 'plus' },
  ];
  /** A view by its name; one the frame does not know takes the title it was registered with. */
  function viewOf(name) {
    const known = VIEWS.find((v) => v.name === name);
    if (known) return known;
    const def = App.view(name);
    return { name: name, title: (def && def.title) || name, icon: (def && def.icon) || 'circle' };
  }

  const LEAVE_MS = 150;                                       // --d-2: how long something takes to fade away
  const wide = window.matchMedia('(min-width: 960px)');       // the rail shows, and the view host scrolls by itself
  const roomy = window.matchMedia('(min-width: 1360px)');     // a panel at the side leaves the view room
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  const Shell = { views: VIEWS.map((v) => ({ name: v.name, title: v.title, icon: v.icon })) };

  // --------------------------------------------------------------------------------------------- the theme ----

  const THEME_KEY = 'three-jobs:theme';                       // index.html reads the same key before the first paint
  const THEMES = [{ id: 'light', label: 'Light', icon: 'sun' }, { id: 'dark', label: 'Dark', icon: 'moon' }, { id: 'auto', label: 'Auto', icon: 'monitor' }];
  const themeOf = (x) => (x === 'light' || x === 'dark' ? x : 'auto');

  function keptTheme() {
    try { return themeOf(window.localStorage.getItem(THEME_KEY)); } catch (e) { return 'auto'; }
  }
  /** Show a theme and keep it: data-theme on <html>, and none for auto (the system's scheme decides). */
  function showTheme(theme) {
    if (theme === 'auto') page.removeAttribute('data-theme'); else page.setAttribute('data-theme', theme);
    try {
      if (theme === 'auto') window.localStorage.removeItem(THEME_KEY); else window.localStorage.setItem(THEME_KEY, theme);
    } catch (e) { /* no storage here: it holds for this visit */ }
  }
  /** The scheme on screen now, whatever chose it. */
  function schemeNow() {
    const theme = App.get('theme');
    return theme === 'light' || theme === 'dark' ? theme : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }
  const flipTheme = () => App.set('theme', schemeNow() === 'dark' ? 'light' : 'dark');

  Shell.theme = function (theme) {
    if (theme !== undefined) App.set('theme', themeOf(theme));
    return App.get('theme');
  };

  // The look's colour theme and the contrast setting (looks/night/palettes.css, written by process/looks/night/
  // palettes.cjs): data-palette on <html> (none for Cobalt, the default) and data-contrast="high". index.html reads the
  // same two keys before the first paint, and lets ?palette= and ?contrast= in the address override them for a picture;
  // a choice made here is kept. Light, dark and auto stay the setting above, beside these.
  const PALETTE_KEY = 'three-jobs:palette', CONTRAST_KEY = 'three-jobs:contrast';
  const PALETTES = [{ id: 'cobalt', label: 'Cobalt' }, { id: 'verdigris', label: 'Verdigris' }, { id: 'walnut', label: 'Walnut' }, { id: 'pewter', label: 'Pewter' }];
  const CONTRASTS = [{ id: 'standard', label: 'Standard' }, { id: 'high', label: 'High' }];
  const paletteOf = (x) => (PALETTES.some((p) => p.id === x) ? x : 'cobalt');
  const contrastOf = (x) => (x === 'high' ? 'high' : 'standard');
  const paletteName = (id) => PALETTES.find((p) => p.id === id).label;
  // What the page shows now (the address may have asked for it), then the person's choices from here on.
  const shownPalette = () => paletteOf(page.getAttribute('data-palette'));
  const shownContrast = () => contrastOf(page.getAttribute('data-contrast'));
  let paletteChosen = false, contrastChosen = false;
  function showPalette(id) {
    if (id === 'cobalt') page.removeAttribute('data-palette'); else page.setAttribute('data-palette', id);
    if (!paletteChosen) return;                    // the first set is what the page opened with: nothing to keep
    try { if (id === 'cobalt') window.localStorage.removeItem(PALETTE_KEY); else window.localStorage.setItem(PALETTE_KEY, id); } catch (e) { /* this visit only */ }
  }
  function showContrast(id) {
    if (id === 'high') page.setAttribute('data-contrast', 'high'); else page.removeAttribute('data-contrast');
    if (!contrastChosen) return;
    try { if (id === 'high') window.localStorage.setItem(CONTRAST_KEY, 'high'); else window.localStorage.removeItem(CONTRAST_KEY); } catch (e) { /* this visit only */ }
  }
  const choosePalette = (id) => { paletteChosen = true; App.set('palette', paletteOf(id)); };
  const chooseContrast = (id) => { contrastChosen = true; App.set('contrast', contrastOf(id)); };
  Shell.palette = function (id) { if (id !== undefined) choosePalette(id); return App.get('palette'); };
  Shell.contrast = function (id) { if (id !== undefined) chooseContrast(id); return App.get('contrast'); };

  // The accent (ruling 9): each theme has its own action, "where you are" and data ink; Brand blue puts the look's smalt
  // and cerulean back over the theme's ground (data-accent="brand", which palettes.css answers by leaving the theme's
  // accents out), so the two can be compared on one's own screen. Cobalt's own accents are the brand's: there the
  // setting is not offered (it is kept, and comes back with another theme).
  const ACCENT_KEY = 'three-jobs:accent';
  const ACCENTS = [{ id: 'own', label: 'Theme’s own' }, { id: 'brand', label: 'Brand blue' }];
  const accentOf = (x) => (x === 'brand' ? 'brand' : 'own');
  const shownAccent = () => accentOf(page.getAttribute('data-accent'));
  let accentChosen = false;
  function showAccent(id) {
    if (id === 'brand') page.setAttribute('data-accent', 'brand'); else page.removeAttribute('data-accent');
    if (!accentChosen) return;
    try { if (id === 'brand') window.localStorage.setItem(ACCENT_KEY, 'brand'); else window.localStorage.removeItem(ACCENT_KEY); } catch (e) { /* this visit only */ }
  }
  const chooseAccent = (id) => { accentChosen = true; App.set('accent', accentOf(id)); };
  const accentOffered = () => App.get('palette') !== 'cobalt';
  Shell.accent = function (id) { if (id !== undefined) chooseAccent(id); return App.get('accent'); };

  /** A theme's swatch: a tiny picture of it, drawn from its own tokens (palettes.css writes --sw-<id>-*): its ground, its
   * panel, the filled button, "where you are" and the rose. The name beside it says which; the tick says it is chosen. */
  function swatch(id) {
    // a tiny overview in the theme: its ground, a week of day tiles (one selected in "where you are", today waiting on
    // its rose tile), and the raised panel with its rose masthead and the filled button
    return h('span.sh-sw', { 'data-pal': id, 'aria-hidden': 'true' },
      h('span.sh-sw-cells', null, h('i'), h('i.sh-sw-sel'), h('i'), h('i'), h('i'), h('i.sh-sw-now')),
      h('span.sh-sw-panel', null, h('i.sh-sw-band'), h('i.sh-sw-do')));
  }
  /** The theme rows of a menu: the four as one radio group, named, each with its swatch. */
  function paletteRows() {
    const now = App.get('palette');
    return PALETTES.map((p) => ({ id: 'palette-' + p.id, label: p.label, checked: p.id === now, act: 'palette-' + p.id, onSelect: () => { choosePalette(p.id); return false; } }));
  }
  function contrastRows() {
    const now = App.get('contrast');
    return CONTRASTS.map((c) => ({ id: 'contrast-' + c.id, label: c.label, checked: c.id === now, act: 'contrast-' + c.id, onSelect: () => { chooseContrast(c.id); return false; } }));
  }
  function accentRows() {
    const now = App.get('accent');
    return [{ head: 'Accent', id: 'accent-head' }].concat(ACCENTS.map((c) => ({ id: 'accent-' + c.id, label: c.label, checked: c.id === now, act: 'accent-' + c.id, onSelect: () => { chooseAccent(c.id); return false; } })));
  }
  /** After a menu is open: each theme row gets its swatch, and each set of choices becomes a named group. The ticks
   * follow a choice at once, since the menu stays open on a theme (the page changes behind it: no Apply). */
  function dressMenu(pop) {
    if (!pop || !pop.el) return;
    const el = pop.el;
    PALETTES.forEach((p) => {
      const row = el.querySelector('[data-item="palette-' + p.id + '"]');
      if (row) row.insertBefore(swatch(p.id), row.firstChild);
    });
    [['palette-', 'Colour theme'], ['contrast-', 'Contrast'], ['accent-', 'Accent'], ['theme-', 'Light or dark']].forEach(function (g) {
      const rows = Array.prototype.filter.call(el.querySelectorAll('.k-menu-item'), (r) => (r.getAttribute('data-item') || '').indexOf(g[0]) === 0 || (g[0] === 'theme-' && /^theme-/.test(r.getAttribute('data-act') || '')));
      if (!rows.length) return;
      const group = h('div.sh-menu-group', { role: 'group', 'aria-label': g[1] });
      rows[0].before(group);
      rows.forEach((r) => group.appendChild(r));
    });
    // the Accent rows stand only where a theme other than Cobalt is on (the menu stays open on a theme: they come and go)
    const accentGroup = el.querySelector('.sh-menu-group[aria-label="Accent"]');
    const accentHead = accentGroup && accentGroup.previousElementSibling && accentGroup.previousElementSibling.classList.contains('k-menu-head') ? accentGroup.previousElementSibling : null;
    const tick = function () {
      const pal = App.get('palette'), con = App.get('contrast'), acc = App.get('accent'), offered = accentOffered();
      [accentGroup, accentHead].forEach((x) => { if (x) x.hidden = !offered; });
      if (accentGroup) Array.prototype.forEach.call(accentGroup.querySelectorAll('.k-menu-item'), (r) => r.setAttribute('aria-disabled', offered ? 'false' : 'true'));
      Array.prototype.forEach.call(el.querySelectorAll('.k-menu-item[data-item]'), function (r) {
        const it = r.getAttribute('data-item'), m = /^(palette|contrast|accent)-(.+)$/.exec(it);
        if (!m) return;
        const on = (m[1] === 'palette' ? pal : m[1] === 'contrast' ? con : acc) === m[2];
        r.setAttribute('aria-checked', String(on));
        const had = r.querySelector('.k-menu-check');
        if (on && !had) r.appendChild(Kit.icon('check', { size: 16, cls: 'k-menu-check' }));
        if (!on && had) had.remove();
      });
    };
    tick();
    const stops = [App.watch('palette', tick), App.watch('contrast', tick), App.watch('accent', tick)];
    new MutationObserver(function (m, ob) { if (!el.isConnected) { stops.forEach((s) => s && s()); ob.disconnect(); } }).observe(doc.body, { childList: true, subtree: true });
  }

  // --------------------------------------------------------------- what the view on screen asked of the frame ----

  const said = { view: null, key: null, bar: {}, mode: 'page', panel: 'side', foot: 0 };

  Shell.bar = function (o) {
    o = o || {};
    said.bar = { title: o.title, sub: o.sub, actions: o.actions };
    drawBar();
  };

  Shell.viewMode = function (mode) {
    if (mode === undefined) return said.mode;
    said.mode = mode === 'canvas' ? 'canvas' : 'page';
    at.view.setAttribute('data-mode', said.mode);
    return said.mode;
  };

  Shell.panelMode = function (mode, o) {
    if (mode === undefined) return said.panel;
    said.panel = mode === 'float' ? 'float' : 'side';
    said.foot = o && o.foot > 0 ? Math.round(o.foot) : 0;
    drawPanelMode();
    return said.panel;
  };

  /** How the panel stands now. It is beside the view only where that was asked and the window has the room; anywhere
   * else it floats (data-panel-mode="float", which the kit's panel reads for its ground), or is a sheet on a phone. */
  function drawPanelMode() {
    const beside = said.panel === 'side' && roomy.matches;
    at.body.setAttribute('data-panel-mode', beside ? 'side' : 'float');
    // The toasts keep clear of the view's foot wherever the panel stands; a panel beside the view takes the whole height.
    if (said.foot) page.style.setProperty('--sh-foot', said.foot + 'px'); else page.style.removeProperty('--sh-foot');
    flag(at.view, 'data-beside', beside && !!App.route().panel);
  }

  Shell.toTop = function () {
    at.view.scrollTop = 0;
    if (!wide.matches) window.scrollTo(0, 0);
  };

  function resetFrame() {
    said.bar = {};
    Shell.viewMode('page');
    Shell.panelMode('side');
  }

  // ------------------------------------------------------------------------------------- between two views ----
  //
  // core.js mounts a view before it says that the route changed, so the frame keeps in step from inside: it wraps each
  // view's mount, update and unmount. Before a mount the frame goes back to its defaults; after it, the scroll is put
  // right and, where another view (or another scenario) took the place, the new one fades in over the old.

  const scenarioId = () => { try { return State.scenario().id; } catch (e) { return ''; } };
  const keyOf = (view, params) => scenarioId() + '|' + view + '|' + JSON.stringify(params || {});

  let mounted = null;        // the name of the view core.js has mounted, if any
  let left = null;           // the view that has just been unmounted: { key, top, y }
  let seen = null;           // 'scenario|view' last on screen: a fade is for a change of either, never for a redraw
  const ghost = { held: false, top: 0, timer: 0 };

  /** Keep the frame in step with a view's own mount, update and unmount. */
  function adopt(def) {
    if (!def || typeof def.mount !== 'function' || def.mount.framed) return;
    const mount = def.mount, update = def.update, unmount = def.unmount;
    def.mount = function (el, params) {
      // A view that calls its own mount to draw itself again (from its update, say) is not arriving.
      if (mounted === def.name && !left) return mount.apply(this, arguments);
      arriving(def.name, params);
      try { return mount.apply(this, arguments); } finally { arrived(def.name); }
    };
    def.mount.framed = true;
    if (typeof update === 'function') {
      def.update = function (params) {
        if (at.view.hasAttribute('data-error')) return mountAgain(def, params);
        try { return update.apply(this, arguments); }
        catch (e) { at.view.setAttribute('data-error', ''); throw e; }     // core.js reports it; the host says so
      };
    }
    def.unmount = function () {
      try { if (typeof unmount === 'function') return unmount.apply(this, arguments); } finally { leaving(); }
    };
  }

  /** "Try again" on a view that has an update: core.js would call the update and leave the error standing. */
  function mountAgain(def, params) {
    try { def.unmount(); } catch (e) { /* it never finished mounting */ }
    App.put(at.view);
    at.view.removeAttribute('data-error');
    try { return def.mount(at.view, params); }
    catch (e) { at.view.setAttribute('data-error', ''); throw e; }
  }

  function leaving() {
    mounted = null;
    left = { key: said.key, top: at.view.scrollTop, y: window.scrollY };
    try { holdGhost(); } catch (e) { dropGhost(); }
  }

  function arriving(name, params) {
    resetFrame();
    said.view = name;
    said.key = keyOf(name, params);
  }

  function arrived(name) {
    if (left && left.key === said.key) {       // the same page drawn again: it stays where it was read
      at.view.scrollTop = left.top;
      if (!wide.matches) window.scrollTo(0, left.y);
    } else Shell.toTop();
    left = null;
    mounted = name;
    changed(name);
    drawBar();
  }

  /** A view is on screen: fade where it is another view or another scenario than before. */
  function changed(name) {
    const now = scenarioId() + '|' + name;
    if (seen && seen !== now) fade(); else dropGhost();
    seen = now;
  }

  /** The view that leaves is held, out of sight, in case another takes its place: then it fades out over it. */
  function holdGhost() {
    dropGhost();
    if (!wide.matches || calm.matches || !at.view.firstChild) return;
    const g = at.ghost, v = at.view;
    g.style.left = v.offsetLeft + 'px';
    g.style.top = v.offsetTop + 'px';
    g.style.width = v.offsetWidth + 'px';
    g.style.height = v.offsetHeight + 'px';
    g.setAttribute('data-mode', said.mode);
    while (v.firstChild) g.appendChild(v.firstChild);
    ghost.top = left ? left.top : 0;
    ghost.held = true;
  }
  function dropGhost() {
    clearTimeout(ghost.timer);
    if (!ghost.held && !at.ghost.firstChild) return;
    ghost.held = false;
    at.ghost.removeAttribute('data-on');
    App.put(at.ghost);
  }

  function fade() {
    if (calm.matches) { dropGhost(); return; }
    if (ghost.held) {
      at.ghost.setAttribute('data-on', '');
      at.ghost.scrollTop = ghost.top;
      clearTimeout(ghost.timer);
      ghost.timer = setTimeout(dropGhost, 400);                  // should its animation never say that it ended
    }
    at.body.removeAttribute('data-arrive');
    void at.body.offsetWidth;                                    // so that the fade starts again
    at.body.setAttribute('data-arrive', '');
  }
  at.body.addEventListener('animationend', function (e) {
    if (e.animationName === 'sh-fade' && (e.target === at.view || e.target === at.state)) at.body.removeAttribute('data-arrive');
    if (e.animationName === 'sh-fade-out' && e.target === at.ghost) dropGhost();
  });

  // ------------------------------------------------------------------------------------------------ the bar ----

  const bar = { shown: {}, tight: false, ownFull: 0 };
  const BASE_TITLE = doc.title;

  function buildBar() {
    bar.title = h('h1.sh-bar-title');
    bar.sub = h('div.sh-bar-sub');
    bar.space = h('span.sh-bar-space');
    bar.actions = h('div.sh-bar-actions');
    bar.own = h('div.sh-bar-own');
    App.put(at.bar, bar.title, h('span.sh-bar-sep', { 'aria-hidden': 'true' }), bar.sub, bar.space, bar.actions,
      h('span.sh-bar-rule', { 'aria-hidden': 'true' }), bar.own);
    Kit.tip(bar.sub, () => (at.bar.getAttribute('data-sub') === 'today' ? State.today().clock : ''));   // today's date says the clock
    drawOwn();
    // Fitted again whenever the bar's width changes, or the size of what the view put in it.
    if (window.ResizeObserver) {
      const watcher = new window.ResizeObserver(fitBar);
      [at.bar, bar.sub, bar.actions].forEach((el) => watcher.observe(el));
    }
  }

  /** The frame's own two buttons: Status page and New. Where the bar is short of room each is its icon, with a tooltip. */
  function drawOwn() {
    const small = bar.tight;
    bar.status = Kit.button('Status page', { kind: 'ghost', icon: 'presentation', iconOnly: small, act: 'status', onClick: () => ownGo('status') });
    bar.fresh = Kit.button(small ? 'New flow' : 'New', { kind: 'line', icon: 'plus', iconOnly: small, keys: 'N', act: 'new', onClick: () => ownGo('new') });
    bar.fresh.setAttribute('aria-label', 'New flow');
    App.put(bar.own, bar.status, bar.fresh);
    markOwn();
  }

  // Each of the two stands for a view the rail does not name, so the one on screen is pressed. A press on the
  // pressed one leaves it: back to the view the page came from, or to Overview where it came from none.
  let cameFrom = null;       // the view last left for one of those two: { view, params }
  const isOwnView = (name) => name === 'status' || name === 'new';
  function ownGo(name) {
    if (App.route().view !== name) { App.go(name); return; }
    if (cameFrom) App.go(cameFrom.view, cameFrom.params); else App.go(HOME);
  }
  function markOwn() {
    const name = said.view || App.route().view;
    pressed(bar.status, name === 'status');
    pressed(bar.fresh, name === 'new');
  }
  function pressed(button, on) {
    if (on) button.setAttribute('aria-pressed', 'true'); else button.removeAttribute('aria-pressed');
  }

  /**
   * Does the bar hold everything at its full size? Where it does not, the frame's own two buttons give way first:
   * they become icons (data-tight). What still does not fit is cut from the end of the view's sub line, then of its
   * actions (data-cut; css/shell.css), never laid over something else. From 960 px only: below, the bar wraps.
   */
  function fitBar() {
    if (!wide.matches || !at.bar.getClientRects().length) return;
    const style = window.getComputedStyle(at.bar);
    const room = at.bar.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    if (!bar.tight) bar.ownFull = bar.own.offsetWidth;
    const parts = Array.prototype.filter.call(at.bar.children, (el) => el.getClientRects().length > 0);
    const need = parts.reduce(function (sum, el) {
      const margins = window.getComputedStyle(el);
      const width = el === bar.space ? 0 : el === bar.own ? bar.ownFull : el === bar.sub || el === bar.actions ? el.scrollWidth : el.offsetWidth;
      return sum + width + parseFloat(margins.marginLeft) + parseFloat(margins.marginRight);
    }, (parseFloat(style.columnGap) || 0) * (parts.length - 1));
    const tight = need > room + 0.5;
    if (tight !== bar.tight) { bar.tight = tight; drawOwn(); }
    flag(at.bar, 'data-tight', tight);
    flag(at.bar, 'data-cut', bar.sub.scrollWidth > bar.sub.clientWidth + 1 || bar.actions.scrollWidth > bar.actions.clientWidth + 1);
    placeToasts();
  }

  /** Where a toast stands from 960 px (ruling 21): in the bar's own free room, between its title and its actions, where
   * nothing is under it, never over the view's foot (the calendar's key, the panel's foot). The room is the bar's
   * spacer, measured; with less than TOAST_ROOM of it the toasts keep their place at the foot. */
  const TOAST_ROOM = 240;
  function placeToasts() {
    const r = wide.matches && bar.space ? bar.space.getBoundingClientRect() : null;
    const fits = !!r && r.width - 16 >= TOAST_ROOM;
    flag(at.toasts, 'data-in-bar', fits);
    if (fits) {
      page.style.setProperty('--sh-toast-l', Math.round(r.left + 8) + 'px');
      page.style.setProperty('--sh-toast-w', Math.round(r.width - 16) + 'px');
    } else {
      page.style.removeProperty('--sh-toast-l');
      page.style.removeProperty('--sh-toast-w');
    }
  }

  const sameList = (a, b) => !!a && a.length === b.length && a.every((x, i) => x === b[i]);

  /** The bar as the view on screen asked for it, else as the frame draws it by default. */
  function drawBar() {
    const view = viewOf(said.view || App.route().view), asked = said.bar, shown = bar.shown;
    const title = asked.title || view.title;
    if (shown.title !== title) { bar.title.textContent = title; doc.title = title + ' · ' + BASE_TITLE; shown.title = title; }
    const own = asked.sub !== undefined;
    const sub = own ? asked.sub : State.today().label;
    const none = sub === null || sub === false || sub === '';
    if (shown.sub !== sub) { App.put(bar.sub, none ? null : sub); shown.sub = sub; }
    at.bar.setAttribute('data-sub', none ? 'none' : own ? 'own' : 'today');
    flag(at.bar, 'data-sub-text', typeof sub === 'string' || typeof sub === 'number');
    const actions = (asked.actions || []).filter(Boolean);
    if (!sameList(shown.actions, actions)) { App.put(bar.actions, actions); shown.actions = actions; }
    // On a phone the bar is a row of its own: there only for a view the tabs do not name, or one with something to say.
    flag(at.bar, 'data-tabbed', !!view.tab);
    flag(at.bar, 'data-row', !view.tab || (own && !none) || actions.length > 0);
    markOwn();
    fitBar();
  }

  // ----------------------------------------------------------------------------------------------- the rail ----

  const rail = { rows: {}, demo: null };

  const ask = () => { App.run('ask'); };

  function buildRail() {
    rail.flowName = h('span.sh-flow-name');
    rail.flow = h('button.sh-b.sh-flow', { type: 'button', 'aria-haspopup': 'menu', 'aria-expanded': 'false', 'data-act': 'flow-menu', onclick: () => flowMenu(rail.flow) },
      flowMark(), rail.flowName, ico('chevrons-up-down', 14));
    const search = h('button.sh-b.sh-search', { type: 'button', 'data-act': 'ask', 'aria-keyshortcuts': 'Control+K', onclick: ask },
      ico('search'), h('span', null, 'Search or ask'), Kit.keys('Ctrl K'));

    rail.count = h('button.sh-b.sh-count', { type: 'button', hidden: true, 'data-act': 'waiting', onclick: openWaiting });
    Kit.tip(rail.count, () => rail.countSaid, { placement: 'right' });
    const nav = h('ul.sh-nav', null, VIEWS.filter((v) => v.rail).map(function (v) {
      const row = rail.rows[v.name] = h('button.sh-b.sh-row', { type: 'button', 'data-act': 'go-' + v.name, onclick: () => App.go(v.name) },
        ico(v.icon), h('span.sh-row-name', null, v.title));
      return h('li.sh-nav-item', null, row, v.name === 'pipeline' ? rail.count : null);
    }));

    rail.flows = h('ul.sh-flows');
    rail.whoName = h('span.sh-who-name');
    rail.whoRole = h('span.sh-who-role');
    rail.whoFace = Kit.avatar('');
    rail.who = h('button.sh-b.sh-who', { type: 'button', 'aria-haspopup': 'menu', 'aria-expanded': 'false', 'data-act': 'who-menu', onclick: () => whoMenu(rail.who, 'top-start') },
      rail.whoFace, h('span.sh-who-names', null, rail.whoName, rail.whoRole), ico('chevrons-up-down', 14));
    rail.demo = railDemo();

    // The views and the flows scroll where the window is too short for them: the kit's scroll area says so at its edges.
    App.put(at.rail, rail.flow, search,
      Kit.scroll([
        h('nav', { 'aria-label': 'Views' }, nav),
        h('h2#sh-flows-h.sh-rail-h', null, 'Flows'),
        h('nav', { 'aria-labelledby': 'sh-flows-h' }, rail.flows)], { class: 'sh-rail-mid' }),
      h('div.sh-rail-foot', null, rail.who, rail.demo.el));
  }

  /** The flow's mark: the product's own, on the one action colour. */
  function flowMark() {
    return h('span.sh-mark', { 'aria-hidden': 'true' }, Kit.icon('equal-approximately', { size: 14, stroke: 2 }));
  }

  /** The estate's own flow (the others are the flows it reads). */
  const isOwn = (flow) => flow.level === 'top';
  function ownFlow() { return State.flows().find(isOwn) || { name: BASE_TITLE.split(' · ')[0] }; }

  function flowMenu(anchor) {
    const own = ownFlow();
    // the other companies of the prototype, where a page lists them (js/companies.js): each one press away
    const companies = Array.isArray(window.COMPANIES) && window.COMPANIES.length > 1 ? window.COMPANIES : null;
    const others = companies ? ['-', { head: 'Companies' }].concat(companies.filter((c) => !c.here).map((c) => ({
      id: 'company-' + c.id, label: c.name, icon: 'building-2', act: 'company-' + c.id, onSelect: after(() => { window.location.href = c.href; }) }))) : [];
    Kit.menu(anchor, [
      { id: 'own', label: own.name, sub: own.has, checked: true },
    ].concat(others, [
      '-',
      { id: 'new', label: 'New flow…', icon: 'plus', keys: 'N', act: 'new-flow', onSelect: after(() => App.go('new')) },
    ]), { label: 'Flows', placement: 'bottom-start' });
  }

  /** Go to the day that waits (the oldest, where there are several). */
  function openWaiting() {
    const waits = State.waiting();
    if (waits.length) App.go('pipeline', { date: waits[0].d });
  }

  /** The rose count on Pipeline, and the dot on the phone's tab: there only while a day waits for a decision. */
  function drawCount(waits) {
    const n = waits.length;
    const sig = n + '|' + (n ? waits[0].d : '');
    if (rail.countSig === sig) return;
    rail.countSig = sig;
    const stood = !rail.count.hidden && !!rail.count.firstChild;       // a count was showing: the new one takes its place
    showMark(rail.count, n > 0);
    showMark(tabs.dot, n > 0);
    if (!n) return;
    rail.countSaid = fmt.plural(n, 'day') + (n === 1 ? ' waits' : ' wait') + ' for a decision';
    rail.count.setAttribute('aria-label', rail.countSaid + ': open ' + waits[0].label);
    const write = () => App.put(rail.count, Kit.state('waiting', { size: 'sm', word: String(n) }));
    if (stood && drawn) Kit.swap(rail.count, write); else write();     // the number changes where it stands
  }

  /** A mark that comes and goes where it stands: it fades in when a day starts to wait (not with the page itself),
   * and fades out before it is hidden. */
  function showMark(el, on) {
    clearTimeout(el.leaving);
    el.removeAttribute('data-leaving');
    if (on) {
      flag(el, 'data-arriving', el.hidden && drawn);
      el.hidden = false;
    } else if (el.hidden || calm.matches) {
      el.hidden = true;
    } else {
      el.setAttribute('data-leaving', '');
      el.leaving = setTimeout(function () { el.hidden = true; el.removeAttribute('data-leaving'); }, LEAVE_MS);
    }
  }

  /** The flows it reads, each with its state mark and its month: one mark a day, so the four read as four rows of the
   * calendar. Drawn again only when one changed; the day selected and the day pointed at are lit without a redraw. */
  function drawFlows(flows, waits) {
    const sig = JSON.stringify(flows.map((f) => [f.id, f.name, f.state, f.word,
      (f.strip || []).map((s) => s.d + s.state + (s.tone || '')).join(), waits.filter((w) => w.flow === f.id).map((w) => w.d + w.waited)]));
    if (rail.flowsSig === sig) { lightSelected(); return; }
    rail.flowsSig = sig;
    rail.strips = [];
    App.put(rail.flows, flows.map((f) => h('li', null, flowRow(f, waits.filter((w) => w.flow === f.id)))));
    // a company with no flow yet says so where its flows would stand
    if (!flows.length) App.put(rail.flows, h('li.sh-flows-none', null, ico('circle-dot', 14), h('span', null, 'None yet')));
    lightFlow(App.get('hover:flow'));
    lightDay(App.get('hover:day'));
    lightSelected();
  }

  function flowRow(flow, holds) {
    // Rose only while it holds a day that waits now; a hold that was decided is ink.
    const word = holds.length ? 'Holds ' + fmt.list(holds.map((w) => w.label)) + ' · ' + holds[0].waited : (flow.word || 'Normal');
    const mark = holds.length ? Kit.state('held', { thing: true, bare: true, size: 'sm', word: word }) : ownMark(flow);
    const point = (id) => () => App.set('hover:flow', id);
    const row = h('button.sh-b.sh-row.sh-flow-row', {
      type: 'button', 'data-act': 'flow', 'data-flow': flow.id, 'aria-label': flow.name + ': ' + word,
      // Its own level of the pipeline; a flow added here has none, and is a card on the estate's own level.
      onclick: () => App.go('pipeline', flow.level ? { level: flow.level } : { focus: 'flow:' + flow.id }),
      onpointerenter: point(flow.id), onpointerleave: point(null), onfocus: point(flow.id), onblur: point(null),
    },
      h('span.sh-flow-mark', null, mark), h('span.sh-row-name', null, flow.name),
      flow.strip && flow.strip.length ? monthOf(flow) : null);
    if (holds.length || flow.word) Kit.tip(row, word, { placement: 'right' });     // a flow as usual needs no word
    return row;
  }

  /** A flow's mark where it holds no day that waits: its day's, as the calendar draws it (rulings 20 of the third round).
   *  A day it held that was decided since wears the ticked box (the cell's, the strip's), never a grey pause; a glyph
   *  only the rail draws (the clock of files not arrived yet, a day to come) carries its word as its title. */
  function ownMark(flow) {
    const t = todayD(), e = (flow.strip || []).find((x) => x.d === t) || null;
    if (flow.state === 'held' && (!e || dayKind(e) === 'ink' || dayKind(e) === 'kept')) {
      return Kit.state('decided', { bare: true, size: 'sm', word: (flow.word || 'Held the day') + ', decided' });
    }
    if (flow.state === 'notArrived' || flow.state === 'toCome' || flow.state === 'awaited') {
      const word = flow.word || (flow.state === 'notArrived' ? 'Not arrived yet' : 'To come');
      return h('span.k-state', { 'data-state': flow.state, 'data-tone': 'faint', 'data-size': 'sm', 'data-bare': '', title: word },
        Kit.icon(flow.state === 'notArrived' ? 'clock' : 'circle', { size: 12 }), h('span.sr', null, word));
    }
    return Kit.state.thing(flow, { bare: true, size: 'sm', now: false });
  }

  // How a flow's day is drawn: the month's head strip's own shapes (home.js stripMark, home.css .ov-sm), so a flow's
  // month reads as a row of the calendar's: a thin bar where it went out as usual, a triangle where it was unusual, the
  // ticked box where it was decided (kept back as well: rulings 13 of the second round), a ring where it was not judged, a
  // hollow bar where it waited on another flow, a faint dot for a day to come; a pause is two bars, and the day that
  // waits NOW stands on its own rose tile, the loudest mark in the rail. Today, where nothing waits, has the strip's
  // own underline. Never colour alone.
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const sv = (name, attrs) => { const el = doc.createElementNS(SVG_NS, name); Object.keys(attrs).forEach((k) => el.setAttribute(k, attrs[k])); return el; };
  function dayKind(e) {
    const st = e.state;
    if (st === 'toCome' || st === 'notArrived' || st === 'notBuilt' || st === 'noRun') return 'none';
    if (st === 'unusual') return 'warn';
    if (st === 'notJudged') return 'unjudged';
    if (st === 'kept') return 'kept';
    if (st === 'held' || st === 'refused' || st === 'waiting') return e.tone === 'bad' ? 'bad' : e.tone === 'muted' ? 'kept' : 'ink';
    if (st === 'waited') return 'muted';
    return 'quiet';
  }
  // In the viewBox's own units: the strip is drawn to the rail's width (the SVG scales, its marks with it).
  const DAY_W = 7, WEEK_GAP = 3, H_STRIP = 16, MID = H_STRIP / 2, Z = 7;
  const todayD = () => { try { const t = State.today(); return t && t.d; } catch (e) { return null; } };

  /** A flow's month: a mark a day, in weeks (a little more room before each Monday). */
  function monthOf(flow) {
    let x = 0;
    const today = todayD();
    const cols = flow.strip.map((e, i) => {
      if (i > 0 && new Date(e.d + 'T12:00:00Z').getUTCDay() === 1) x += WEEK_GAP;
      const at = x; x += DAY_W;
      return { e, x: at, kind: dayKind(e) };
    });
    const svg = sv('svg', { class: 'sh-month', viewBox: '0 0 ' + x + ' ' + H_STRIP, width: x, height: H_STRIP, 'aria-hidden': 'true', focusable: 'false' });
    const lit = sv('g', { class: 'sh-month-lit' }), marks = sv('g', {});
    svg.appendChild(lit); svg.appendChild(marks);
    cols.forEach(function (c) {
      const cx = c.x + DAY_W / 2, t = MID - Z / 2, g = sv('g', { 'data-d': c.e.d, 'data-k': c.kind });
      const rect = (x0, y0, ww, hh, cls, rx) => g.appendChild(sv('rect', { x: x0, y: y0, width: ww, height: hh, rx: rx == null ? Math.min(1, ww / 2) : rx, class: cls }));
      const path = (d, cls) => g.appendChild(sv('path', { d: d, class: cls }));
      const now = c.kind === 'bad' && c.e.d === today;
      if (now) { g.setAttribute('data-now', ''); rect(c.x - 0.25, 0.5, DAY_W + 0.5, H_STRIP - 1, 'sh-m-now', 2); }
      if (c.kind === 'quiet') rect(cx - 1.2, t, 2.4, Z, 'sh-m-quiet', 1.2);
      else if (c.kind === 'muted') rect(cx - 1.1, t + 0.5, 2.2, Z - 1, 'sh-m-muted', 1.1);
      else if (c.kind === 'warn') path(`M${cx - 3.1},${t + Z + 0.3}L${cx},${t - 0.5}L${cx + 3.1},${t + Z + 0.3}Z`, 'sh-m-warn');
      else if (c.kind === 'bad') { const hh = now ? H_STRIP - 6 : Z + 1; rect(cx - 2.4, MID - hh / 2, 1.8, hh, 'sh-m-bad', 0.6); rect(cx + 0.6, MID - hh / 2, 1.8, hh, 'sh-m-bad', 0.6); }
      // decided: the page's one glyph for it, the ticked box (rulings 13 of the second round), an outlined square with
      // its tick as far as the rail's size draws it; never a filled square, which reads as another state. A day kept
      // back was decided too: the same box (how it was decided is the cell's foot's to say, not the rail's)
      else if (c.kind === 'ink' || c.kind === 'kept') { rect(cx - Z / 2 + 0.55, t + 0.55, Z - 1.1, Z - 1.1, 'sh-m-ink', 1); path(`M${cx - 1.7},${MID + 0.1}L${cx - 0.45},${MID + 1.35}L${cx + 1.75},${MID - 1.25}`, 'sh-m-tick'); }
      else if (c.kind === 'unjudged') g.appendChild(sv('circle', { cx: cx, cy: MID, r: Z / 2 - 0.7, class: 'sh-m-unjudged' }));
      else g.appendChild(sv('circle', { cx: cx, cy: MID, r: 0.75, class: 'sh-m-none' }));
      if (c.e.d === today && !now) rect(cx - 2, H_STRIP - 1.4, 4, 1.2, 'sh-m-today', 0.6);
      marks.appendChild(g);
    });
    rail.strips.push({ svg, lit, cols });
    return h('span.sh-strip', { 'aria-hidden': 'true' }, svg);
  }

  /** Light one day of every flow's month. The day selected: the calendar's own corner brackets in cerulean round its
   * column (as round the selected cell), over a faint wash. The day pointed at: a quiet lift behind it. The mark keeps
   * its own colour and shape. */
  function lightIn(kind, d) {
    (rail.strips || []).forEach(function (s) {
      const was = s.svg.querySelector('[data-lit="' + kind + '"]');
      if (was) was.remove();
      const brWas = kind === 'sel' && s.svg.querySelector('[data-lit="sel-br"]');
      if (brWas) brWas.remove();
      const c = d && s.cols.find((x) => x.e.d === d);
      if (!c) return;
      if (kind !== 'sel') {
        s.lit.insertBefore(sv('rect', { x: c.x - 0.5, y: 0, width: DAY_W + 1, height: H_STRIP, rx: 2, 'data-lit': kind, class: 'sh-m-' + kind }), s.lit.firstChild);
        return;
      }
      const x0 = c.x - 0.6, x1 = c.x + DAY_W + 0.6, y0 = 0.75, y1 = H_STRIP - 0.75, a = 2.6;
      const wash = sv('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, rx: 1.5, 'data-lit': 'sel', class: 'sh-m-sel-wash' });
      s.lit.appendChild(wash);
      const br = sv('path', { 'data-lit': 'sel-br', class: 'sh-m-sel-br',
        d: `M${x0},${y0 + a}V${y0}H${x0 + a}M${x1 - a},${y0}H${x1}V${y0 + a}M${x1},${y1 - a}V${y1}H${x1 - a}M${x0 + a},${y1}H${x0}V${y1 - a}` });
      s.svg.appendChild(br);
    });
  }
  function lightDay(day) { lightIn('hover', typeof day === 'string' ? day : (day && day.d) || null); }

  /** The day the page has selected, where it has one: the overview's (its params, else the day it opens on while a day
   * waits), or a day a view was opened on. None while the overview shows the month (its cells select none either). */
  const isDay = (d) => typeof d === 'string' && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(d);
  function selectedDay() {
    const r = App.route(), p = r.params || {};
    if (r.view === HOME) {
      if (p.side === 'month') return null;
      if (isDay(p.day)) return p.day;
      const waits = State.waiting();
      return waits.length ? waits[0].d : null;
    }
    return isDay(p.date) ? p.date : isDay(p.day) ? p.day : null;
  }
  function lightSelected() { lightIn('sel', selectedDay()); }

  function lightFlow(id) {
    Array.prototype.forEach.call(rail.flows.children, function (li) {
      const row = li.firstChild;
      flag(row, 'data-lit', id !== null && id !== undefined && row.getAttribute('data-flow') === id);
    });
  }

  /** The person acting, in the rail's foot and in the phone's top bar. */
  function drawWho() {
    const who = State.who();
    if (rail.whoSig === who.id + who.name) return;
    rail.whoSig = who.id + who.name;
    rail.whoName.textContent = who.name;
    rail.whoRole.textContent = who.role;
    const label = who.name + ', ' + who.role + ': switch person or theme';
    rail.who.setAttribute('aria-label', label);
    phone.who.setAttribute('aria-label', label);
    const face = Kit.avatar(who.name), small = Kit.avatar(who.name);
    rail.whoFace.replaceWith(face); rail.whoFace = face;
    phone.whoFace.replaceWith(small); phone.whoFace = small;
  }

  function whoMenu(anchor, placement) {
    const theme = App.get('theme');
    const people = State.people().map((p) => ({
      id: p.id, label: p.name, sub: p.role, checked: !!p.acting, act: 'act-as-' + p.id, onSelect: after(() => actAs(p.id)),
    }));
    const themes = THEMES.map((t) => ({
      id: t.id, label: t.label, icon: t.icon, checked: t.id === theme, act: 'theme-' + t.id, onSelect: after(() => App.set('theme', t.id)),
    }));
    dressMenu(Kit.menu(anchor, [{ head: 'Act as' }].concat(people, ['-', { head: 'Colour theme' }], paletteRows(),
      [{ head: 'Contrast' }], contrastRows(), accentRows(), [{ head: 'Light or dark' }], themes, ['-',
      { id: 'shortcuts', label: 'Keyboard shortcuts', icon: 'keyboard', keys: '?', act: 'shortcuts', onSelect: after(() => App.openSheet('shortcuts')) }]),
    { label: 'Person and theme', placement: placement || 'bottom-end', class: 'sh-who-pop' }));
  }

  function actAs(id) {
    const went = State.actAs(id);
    if (went && went.ok === false) Kit.toast(went.why, { tone: 'plain' });
  }

  // ----------------------------------------------------------------------------------------------- the demo ----
  //
  // The prototype's own control, not the product's: which scenario is playing, and the next thing in the record.

  /** What the next press of Next brings: quiet days on the way pass by themselves (STATE.md, State.advance). */
  function nextUp() {
    const later = State.later();
    return later.find((x) => !x.quiet) || later[0] || null;
  }

  /** What happened, as State says it ("… from Sun Mar 10 · Mon Mar 11, 08:30"), set so that a toast never breaks a
   * line inside a day or a moment, nor leaves the dot to start a line: the spaces within "Sun Mar 10" and
   * "Mon Mar 11, 08:30", and the one before a dot, become ones that do not break. The words are State's, unchanged. */
  const DAY_SAID = /\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2})(, \d\d:\d\d)?/g;
  const saidWhole = (thing) => String(thing.said || '').replace(DAY_SAID, (day) => day.replace(/ /g, '\u00a0')).replace(/ · /g, '\u00a0· ');

  /** Make the next thing in the record happen, and say what it was, with a way back. */
  function playNext() {
    const went = State.advance();
    if (!went || !went.happened || !went.happened.length) return;
    const last = went.happened[went.happened.length - 1];
    Kit.toast(saidWhole(last), {
      tone: 'plain',
      undo: function () {
        const back = State.undo(went.undoToken);
        if (back && back.ok === false) Kit.toast(back.why, { tone: 'plain' });
      },
    });
  }

  function scenarioMenu(anchor) {
    const now = scenarioId();
    Kit.menu(anchor, State.scenarios().map((s) => ({
      id: s.id, label: s.title, hint: fmt.day(s.today), checked: s.id === now, act: 'scenario-' + s.id, onSelect: after(() => App.setScenario(s.id)),
    })), { label: 'Demo scenario', placement: 'top-start' });
  }

  /**
   * The way back to the page that presents the prototype, where there is one: that page's copy of index.html sets
   * window.__walkthroughs to its address (scripts/site.cjs writes it). Opened as a file, there is no such link.
   */
  const WHAT_THIS_IS = 'Prototype · mock data';             // fits the rail's rule on one line, with some of the rule left
  function walkthroughsLink(size) {
    const href = typeof window.__walkthroughs === 'string' ? window.__walkthroughs : '';
    return href ? h('a.sh-b.sh-demo-next.sh-demo-back', { href: href, 'data-act': 'demo-walkthroughs' }, ico('arrow-left', size), h('span', null, 'Walkthroughs')) : null;
  }

  /** In the rail: a dashed rule that says what this is (a prototype, on made-up data), the scenario with its menu, and Next. */
  function railDemo() {
    const title = h('span');
    const pick = h('button.sh-b.sh-demo-pick', { type: 'button', 'aria-haspopup': 'menu', 'aria-expanded': 'false', 'data-act': 'demo-scenario', onclick: () => scenarioMenu(pick) },
      title, ico('chevrons-up-down', 14));
    const nextText = h('span');
    const next = h('button.sh-b.sh-demo-next', { type: 'button', hidden: true, 'data-act': 'demo-next', onclick: playNext }, ico('skip-forward', 12), nextText);
    const demo = { pick: pick, title: title, next: next, nextText: nextText, nextSaid: '', said: '' };
    Kit.tip(pick, () => demo.said, { placement: 'right' });
    Kit.tip(next, () => demo.nextSaid, { placement: 'right' });
    demo.el = h('div.sh-demo', { role: 'group', 'aria-label': 'Demo: the prototype’s own controls' },
      h('div.sh-demo-h', null, WHAT_THIS_IS), pick, next, walkthroughsLink(12));
    return demo;
  }

  function drawDemo() {
    const scenario = State.scenario(), next = nextUp(), demo = rail.demo;
    demo.title.textContent = scenario.title;
    demo.said = scenario.said;
    demo.pick.setAttribute('aria-label', 'Demo scenario: ' + scenario.title);
    demo.next.hidden = !next;
    demo.nextSaid = next ? next.said : '';
    // the foot is never cut (rulings-5, 24): "Next:" and the day alone, the file glyph standing for "files arrive"
    // where that is what comes; the whole sentence is its tip and its accessible name
    // (the glyph stands beside the words' own element, never inside it: the look measures the rail's last line by its
    // innermost elements, and the words' line is that line)
    const was = demo.next.querySelector(':scope > .sh-demo-what');
    if (was) was.remove();
    demo.nextText.textContent = '';
    if (next) {
      const short = next.dayLabel ? 'Next: ' + next.dayLabel : 'Next: ' + next.said;
      demo.nextText.textContent = fitted(short, demo.nextText);
      if (next.dayLabel && next.kind === 'arrive') demo.next.appendChild(Kit.icon('file', { size: 12, cls: 'sh-demo-what' }));
      demo.next.setAttribute('aria-label', 'Next: ' + next.said);
    }
  }

  /** As much of a sentence as one line of an element shows, cut at a word. The line then holds only what is read
   * (the whole sentence is its tooltip), so that a count of the words on screen counts no more than that. */
  function fitted(text, el) {
    const room = el.clientWidth;
    if (!room) return text;                                       // not laid out (the rail is not shown): CSS cuts it
    const style = window.getComputedStyle(el);
    const pen = fitted.pen || (fitted.pen = doc.createElement('canvas').getContext('2d'));
    pen.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
    if (pen.measureText(text).width <= room) return text;
    let line = '';
    text.split(' ').some(function (word) {
      const longer = line ? line + ' ' + word : word;
      if (pen.measureText(longer + '…').width > room) return true;
      line = longer;
      return false;
    });
    return line.replace(/[,·:;.]+$/, '') + '…';
  }

  /** The same control with room around it, for the More sheet: the scenario as a select, Next as a full line. */
  function sheetDemo(close) {
    const next = nextUp();
    const pick = Kit.select({ label: 'Demo scenario', value: scenarioId(), onChange: (id) => App.setScenario(id),
      options: State.scenarios().map((s) => ({ value: s.id, label: s.title })) });
    pick.input.setAttribute('data-act', 'more-demo-scenario');
    return h('div.sh-demo', { 'data-in': 'more', role: 'group', 'aria-label': 'Demo: the prototype’s own controls' },
      h('div.sh-demo-h', null, WHAT_THIS_IS), h('div.sh-demo-field', null, pick),
      next ? h('button.sh-b.sh-demo-next', { type: 'button', 'data-act': 'more-demo-next', onclick: function () { close(); playNext(); } },
        ico('skip-forward', 14), h('span', null, 'Next: ' + next.said)) : null, walkthroughsLink(14));
  }

  // ------------------------------------------------------------------------------------ the phone's two bars ----

  const phone = {}, tabs = { items: {} };

  function buildTop() {
    phone.name = h('span.sh-top-name');
    phone.date = h('span.sh-top-date');
    phone.flow = h('button.sh-b.sh-top-flow', { type: 'button', 'aria-haspopup': 'menu', 'aria-expanded': 'false', 'data-act': 'top-flow-menu', onclick: () => flowMenu(phone.flow) },
      flowMark(), h('span.sh-top-names', null, phone.name, phone.date), ico('chevron-down', 14));
    phone.whoFace = Kit.avatar('');
    phone.who = h('button.sh-b.sh-top-btn', { type: 'button', 'aria-haspopup': 'menu', 'aria-expanded': 'false', 'data-act': 'top-who-menu', onclick: () => whoMenu(phone.who, 'bottom-end') }, phone.whoFace);
    App.put(at.top, phone.flow, h('span.sh-top-space'),
      h('button.sh-b.sh-top-btn', { type: 'button', 'aria-label': 'Search or ask', 'data-act': 'top-ask', onclick: ask }, ico('search', 20)),
      phone.who);
  }

  function buildTabs() {
    const tab = function (key, title, icon, run) {
      return tabs.items[key] = h('button.sh-b.sh-tab', { type: 'button', 'data-act': 'tab-' + key, onclick: run },
        h('span.sh-tab-ico', null, ico(icon, 20), key === 'pipeline' ? tabs.dot = h('span.sh-tab-dot', { hidden: true }) : null), title);
    };
    App.put(at.tabs, VIEWS.filter((v) => v.tab).map((v) => tab(v.name, v.title, v.icon, () => App.go(v.name))),
      tab('ask', 'Ask', 'search', ask), tab('more', 'More', 'more-horizontal', () => App.openSheet('more')));
  }

  /** Today and the flow's name, wherever the frame says them. */
  function drawToday(today, own) {
    const name = own.name, label = today.label;
    if (rail.flowName.textContent !== name) {
      rail.flowName.textContent = name;
      phone.name.textContent = name;
      at.rail.setAttribute('aria-label', name);
      rail.flow.setAttribute('aria-label', name + ': switch flow');
      phone.flow.setAttribute('aria-label', name + ': switch flow');
    }
    if (phone.date.textContent !== label) phone.date.textContent = label;
  }

  /** Mark the view on screen in the rail and in the tabs (More stands for every view the tabs leave out). */
  function markView() {
    const name = App.route().view, view = viewOf(name);
    const mark = (el, on) => { if (on) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current'); };
    Object.keys(rail.rows).forEach((v) => mark(rail.rows[v], v === name));
    Object.keys(tabs.items).forEach((k) => mark(tabs.items[k], k === name || (k === 'more' && !view.tab)));
  }

  // ------------------------------------------------------------------------------- the view host's two states ----

  const failed = {};         // view name -> what its mount or update threw, in its own words
  let stateShown = '';

  /** A view nobody built yet, and a view that could not be drawn: the kit's empty state in the view's place. */
  function drawState() {
    const name = at.view.getAttribute('data-view') || App.route().view;
    const kind = at.view.hasAttribute('data-error') ? 'error' : at.view.hasAttribute('data-missing') ? 'missing' : '';
    const sig = kind ? kind + '|' + name + '|' + (failed[name] || '') : '';
    if (sig === stateShown) return;
    stateShown = sig;
    if (!kind) { App.put(at.state); return; }
    const view = viewOf(name);
    if (kind === 'missing') {
      App.put(at.state, Kit.empty({ icon: view.icon, title: view.title, text: 'Not built yet',
        action: name === HOME ? null : Kit.button('Overview', { kind: 'ghost', icon: 'arrow-left', act: 'state-home', onClick: () => App.go(HOME) }) }));
    } else {
      App.put(at.state, Kit.error({ title: view.title + ' could not be drawn',
        text: failed[name] ? h('code.sh-state-why', null, failed[name]) : null, retry: () => { App.refresh(); } }));
    }
  }

  // --------------------------------------------------------------------------------- the frame's own sheets ----

  /** Keyboard shortcuts: every command on offer that has keys, as the command bar lists them. One line a thing: a
   * command reached by two keys (Ctrl K, or /) says both on its line. */
  function shortcutList() {
    const rows = [];
    App.commands().filter((c) => c.keys).concat([{ title: 'Close a panel or a sheet', keys: 'Esc' }]).forEach(function (c) {
      const same = rows.find((r) => r.title === c.title);
      if (same) same.keys.push(c.keys); else rows.push({ title: c.title, keys: [c.keys] });
    });
    const keysOf = (keys) => keys.map((k, i) => [i ? h('span.sh-keys-or', null, 'or') : null, Kit.keys(k)]);
    return h('ul.sh-keys', null, rows.map((r) => h('li', null, h('span.sh-keys-what', null, r.title), h('span.sh-keys-set', null, keysOf(r.keys)))));
  }

  /** More, on a phone: the views the tabs leave out, the theme, and the Demo control. */
  function moreBody(close) {
    const here = App.route().view;
    const rows = VIEWS.filter((v) => !v.tab).map((v) => h('button.sh-b.sh-row', {
      type: 'button', 'data-act': 'more-' + v.name, 'aria-current': v.name === here ? 'page' : null, onclick: () => App.go(v.name),
    }, ico(v.icon, 20), h('span.sh-row-name', null, v.title), ico('chevron-right', 16)));
    const theme = Kit.segmented({ label: 'Light or dark', value: App.get('theme'), onChange: (id) => App.set('theme', id),
      options: THEMES.map((t) => ({ id: t.id, label: t.label, icon: t.icon })) });
    return [h('div.sh-more', null, rows), h('div.sh-more-line', null, h('span', null, 'Light or dark'), theme),
      paletteSetting(), contrastSetting(), accentSetting(), sheetDemo(close)];
  }

  /** The four themes in a sheet: a radio group of rows, each its swatch and its name, the chosen one ticked. */
  function paletteSetting() {
    const now = App.get('palette');
    const rows = PALETTES.map((p) => h('button.sh-b.sh-pal', { type: 'button', role: 'radio', 'data-act': 'more-palette-' + p.id, 'data-pal': p.id,
      'aria-checked': String(p.id === now), tabindex: p.id === now ? '0' : '-1' }, swatch(p.id), h('span.sh-pal-name', null, p.label),
      Kit.icon('check', { size: 16, cls: 'sh-pal-tick' })));
    const group = h('div.sh-pals', { role: 'radiogroup', 'aria-label': 'Colour theme' }, rows);
    const pick = (row, focus) => { choosePalette(row.getAttribute('data-pal')); if (focus) row.focus(); };
    const show = (id) => rows.forEach((r) => { const on = r.getAttribute('data-pal') === id; r.setAttribute('aria-checked', String(on)); r.tabIndex = on ? 0 : -1; });
    rows.forEach((r) => r.addEventListener('click', () => pick(r)));
    group.addEventListener('keydown', function (e) {
      const i = rows.indexOf(e.target.closest('.sh-pal'));
      const to = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (i < 0 || !to) return;
      e.preventDefault();
      pick(rows[(i + to + rows.length) % rows.length], true);
    });
    const stop = App.watch('palette', show);
    new MutationObserver(function (m, ob) { if (!group.isConnected) { if (stop) stop(); ob.disconnect(); } }).observe(doc.body, { childList: true, subtree: true });
    return h('div.sh-more-block', null, h('div.sh-more-line', null, h('span', null, 'Colour theme')), group);
  }
  function contrastSetting() {
    const seg = Kit.segmented({ label: 'Contrast', value: App.get('contrast'), onChange: (id) => chooseContrast(id), options: CONTRASTS.map((c) => ({ id: c.id, label: c.label })) });
    return h('div.sh-more-line', null, h('span', null, 'Contrast'), seg);
  }
  /** The accent beside the contrast, where a theme other than Cobalt is on (it comes and goes with the theme). */
  function accentSetting() {
    const seg = Kit.segmented({ label: 'Accent', value: App.get('accent'), onChange: (id) => chooseAccent(id), options: ACCENTS.map((c) => ({ id: c.id, label: c.label })) });
    const line = h('div.sh-more-line.sh-more-accent', null, h('span', null, 'Accent'), seg);
    const show = () => { line.hidden = !accentOffered(); };
    show();
    const stop = App.watch('palette', show);
    new MutationObserver(function (m, ob) { if (!line.isConnected) { if (stop) stop(); ob.disconnect(); } }).observe(doc.body, { childList: true, subtree: true });
    return line;
  }

  App.sheet('shortcuts', { render(el, params, close) { App.put(el, Kit.sheet({ title: 'Keyboard shortcuts', size: 'narrow', body: shortcutList(), close: close })); } });
  App.sheet('more', { render(el, params, close) { App.put(el, Kit.sheet({ title: 'More', body: moreBody(close), close: close })); } });

  Shell.shortcuts = function () { return App.openSheet('shortcuts'); };

  // ----------------------------------------------------------------- the hosts: closing, and keeping the focus ----

  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  /** While a sheet is open, Tab goes round inside it. What floats over the sheet (a menu, a popover) keeps its own. */
  function keepFocus(e) {
    if (e.key !== 'Tab' || e.defaultPrevented || !at.sheet.hasAttribute('data-open')) return;
    const here = doc.activeElement, inside = at.dialog.contains(here);
    if (!inside && here && here !== doc.body && !at.app.contains(here)) return;
    const stops = Array.prototype.filter.call(at.dialog.querySelectorAll(FOCUSABLE), (x) => x.getClientRects().length > 0);
    if (!stops.length) { e.preventDefault(); at.sheet.focus(); return; }
    const first = stops[0], last = stops[stops.length - 1];
    if (e.shiftKey && (!inside || here === first || here === at.sheet)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (!inside || here === last)) { e.preventDefault(); first.focus(); }
  }

  /** What the view host keeps free for its scrollbar in this browser, for the stylesheet (nothing where scrollbars lie
   * over the page). Asked of a box that scrolls as the host does. */
  function measureScrollbar() {
    const probe = doc.body.appendChild(h('div', { style: 'position:absolute;top:-99px;width:50px;height:50px;overflow-y:auto;scrollbar-gutter:stable' }));
    page.style.setProperty('--sh-scroll', (probe.offsetWidth - probe.clientWidth) + 'px');
    probe.remove();
  }

  /** For the keyboard: one press from the top of the page to the view. */
  function buildSkip() {
    const skip = Kit.button('Skip to the view', { kind: 'line', act: 'skip', onClick: function () {
      at.view.setAttribute('tabindex', '-1');
      at.view.focus({ preventScroll: true });
    } });
    at.view.addEventListener('blur', () => at.view.removeAttribute('tabindex'));
    at.app.before(h('div.sh-skip', null, skip));
  }

  // The panel is no dialog: the focus stays where it was when it opens. But two things about it are the frame's.
  // Esc pressed in one of its fields leaves the field (core.js closes the panel only from outside a field), so the
  // next Esc closes it; and when it closes with the focus inside, the focus goes back to what opened it.
  const FIELDS = 'input, textarea, select, [contenteditable=""], [contenteditable="true"]';
  let opener = null;         // what had the focus when the panel opened

  function leaveField(e) {
    if (e.key !== 'Escape' || e.defaultPrevented || App.route().sheet || !App.route().panel) return;
    const field = e.target && e.target.closest ? e.target.closest(FIELDS) : null;
    if (!field || !at.dock.contains(field)) return;
    e.preventDefault();
    at.panel.setAttribute('tabindex', '-1');
    at.panel.focus({ preventScroll: true });
  }

  function panelFocus(subject) {
    if (subject) {
      if (!at.dock.contains(doc.activeElement)) opener = doc.activeElement;
      return;
    }
    const back = opener;
    opener = null;
    if (at.dock.contains(doc.activeElement) && back && back !== doc.body && back.isConnected && back.getClientRects().length) back.focus({ preventScroll: true });
  }

  /** A panel or a sheet that nobody has built yet says so as the view host does, with a way out. */
  function notBuilt(host, inside, name, close) {
    if (host.firstChild) return;
    const title = String(name).charAt(0).toUpperCase() + String(name).slice(1);
    App.put(host, inside({ title: title, body: Kit.empty({ icon: 'panel-right', text: 'Not built yet' }), close: close }));
  }

  function wireHosts() {
    measureScrollbar();
    buildSkip();
    doc.addEventListener('keydown', keepFocus);
    doc.addEventListener('keydown', leaveField);
    // A press on the scrim closes the sheet; one that began inside it (a drag, a selection) does not.
    let onScrim = false;
    at.overlay.addEventListener('pointerdown', (e) => { onScrim = e.target === at.overlay; });
    at.overlay.addEventListener('click', (e) => { if (onScrim && e.target === at.overlay) App.closeSheet(); onScrim = false; });
    byId('sh-sheet-grab').setAttribute('data-act', 'sheet-close');
    byId('sh-sheet-grab').addEventListener('click', () => App.closeSheet());
    byId('sh-grab').setAttribute('data-act', 'panel-close');
    byId('sh-grab').addEventListener('click', () => App.closePanel());
    at.veil.addEventListener('click', () => App.closePanel());
    // The view host says when nobody built its view, and when it could not be drawn.
    new MutationObserver(drawState).observe(at.view, { attributes: true, attributeFilter: ['data-missing', 'data-error', 'data-view'] });
    // The dialog is named after its sheet's title by the kit, which leaves a name that is there: so take away the
    // name of a title that has left the page.
    new MutationObserver(function () {
      const title = at.sheet.getAttribute('aria-labelledby');
      if (title && !byId(title)) at.sheet.removeAttribute('aria-labelledby');
    }).observe(at.sheet, { childList: true });
  }

  // -------------------------------------------------------------------------------------- the frame's commands ----

  const noSheet = () => !App.route().sheet;

  /** The day D decides: the oldest that waits and offers something to choose, else the oldest that waits. */
  function dayToDecide() {
    const waits = State.waiting();
    return waits.find((w) => w.decidable !== false) || waits[0] || null;
  }
  function decideWaiting() {
    const day = dayToDecide();
    if (day && noSheet()) App.openSheet('decide', { date: day.d });
  }

  function registerCommands() {
    App.command({ id: 'new', title: 'New flow', hint: 'From files, or one made already', keys: 'N', run: () => { if (noSheet()) App.go('new'); } });
    App.command({
      id: 'decide', keys: 'D', when: () => State.waiting().length > 0, run: decideWaiting,
      get title() { const w = dayToDecide(); return w ? 'Decide ' + w.label : 'Decide the day that waits'; },
      get hint() { const w = dayToDecide(); return w ? w.human : ''; },
    });
    App.command({ id: 'theme', title: 'Switch light and dark', hint: 'Light or dark', keys: 'T', run: flipTheme });
    // all four, so "theme" lists every look; the one on now says so with a tick (a press keeps it)
    PALETTES.forEach((p) => App.command({ id: 'palette.' + p.id, title: 'Theme: ' + p.label,
      get hint() { return (App.get('palette') === p.id ? '✓ On now · ' : '') + (p.id === 'cobalt' ? 'Colour theme · the default' : 'Colour theme'); },
      run: () => choosePalette(p.id) }));
    App.command({ id: 'contrast', get title() { return App.get('contrast') === 'high' ? 'Contrast: Standard' : 'Contrast: High'; }, hint: 'Text, lines and marks',
      run: () => chooseContrast(App.get('contrast') === 'high' ? 'standard' : 'high') });
    App.command({ id: 'accent', when: accentOffered, get title() { return App.get('accent') === 'brand' ? 'Accent: Theme’s own' : 'Accent: Brand blue'; },
      get hint() { return App.get('accent') === 'brand' ? 'The theme’s own button and marks' : 'The brand’s smalt and cerulean'; },
      run: () => chooseAccent(App.get('accent') === 'brand' ? 'own' : 'brand') });
    App.command({ id: 'shortcuts', title: 'Keyboard shortcuts', keys: '?', run: () => { if (noSheet()) App.openSheet('shortcuts'); } });
    VIEWS.forEach((v) => App.command({ id: 'go.' + v.name, title: v.title, hint: 'Go to', when: () => App.route().view !== v.name, run: () => App.go(v.name) }));
  }

  // -------------------------------------------------------------------------------------------------- start ----

  /** Everything the frame says from State: after every change of the data, of the scenario and of the route. */
  function drawData() {
    // the flows' months follow the month the overview shows, else today's
    const today = State.today(), waits = State.waiting(), route = App.route(), p = route.params || {};
    const ym = /^[0-9]{4}-[0-9]{2}$/;
    const shownMonth = route.view === HOME && ym.test(p.ym || '') ? p.ym : route.view === HOME && ym.test((p.day || '').slice(0, 7)) ? p.day.slice(0, 7) : today.month;
    let flows;
    try { flows = State.flows(today.d, shownMonth); } catch (e) { flows = State.flows(today.d, today.month); }
    drawToday(today, flows.find(isOwn) || ownFlow());
    drawCount(waits);
    drawFlows(flows.filter((f) => !isOwn(f)), waits);
    drawWho();
    drawDemo();
  }
  let drawn = false;         // the frame has been drawn once: what appears from now on arrives
  function drawAll() {
    markView();
    drawBar();
    drawData();
    drawState();
    drawn = true;
  }

  function listen() {
    App.on('route', function (e) {
      if (e.from && e.from.view !== e.view && !isOwnView(e.from.view)) cameFrom = e.from;
      if (said.view !== e.view) {          // no mount of ours ran for it: nobody has built this view yet
        resetFrame();
        Shell.toTop();
        said.view = e.view;
        changed(e.view);
      }
      said.key = keyOf(e.view, e.params);
      left = null;
      drawAll();
    });
    App.on('scenario', function () { cameFrom = null; drawAll(); });
    App.on('refresh', function () { drawData(); drawBar(); drawState(); });
    App.on('panel', function (subject) {
      drawPanelMode();
      panelFocus(subject);
      if (subject && !App.panel(subject.kind)) notBuilt(at.panel, Kit.panel, subject.kind, App.closePanel);
    });
    App.on('sheet', function (sheet) {     // the focus goes into a sheet that asked for none, so that Tab starts there
      if (sheet && !App.sheet(sheet.name)) notBuilt(at.sheet, Kit.sheet, sheet.name, () => App.closeSheet());
      if (sheet && !at.dialog.contains(doc.activeElement)) at.sheet.focus({ preventScroll: true });
    });
    App.on('registered', function (what) {
      if (!what || what.what !== 'view') return;
      adopt(App.view(what.name));
      Promise.resolve().then(function () { if (started) drawAll(); });
    });
    App.on('error', function (e) {
      const view = /^view (.+)$/.exec((e && e.where) || '');
      if (view) failed[view[1]] = String((e.error && e.error.message) || e.error || '');
    });
    // Only the last act can be taken back (State.undo), so a toast that still offers Undo for an earlier one leaves
    // when something else happens. (State says so while the act runs, before its own toast is made.)
    State.on('change', function (change) {
      if (!change || ['start', 'undo', 'actAs', 'build'].indexOf(change.type) >= 0) return;
      App.toasts().forEach(function (toast) { if (toast.undo) App.dismissToast(toast.id); });
    });
    App.watch('theme', showTheme);
    App.watch('palette', showPalette);
    App.watch('contrast', showContrast);
    App.watch('accent', showAccent);
    App.watch('hover:flow', lightFlow);
    App.watch('hover:day', lightDay);
    // The Demo's line is cut by measure: again once the fonts are in, and when the rail comes on screen.
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { if (started) { drawDemo(); fitBar(); } });
    const resized = () => { drawPanelMode(); fitBar(); placeToasts(); if (started) drawDemo(); };
    // a toast is placed as it arrives (the bar may have changed since it was last measured)
    new MutationObserver(placeToasts).observe(at.toasts, { childList: true });
    [wide, roomy].forEach((mq) => { if (mq.addEventListener) mq.addEventListener('change', resized); });
  }

  /**
   * On a public address (the project's site, where the prototype stands beside the working demos), say once what this
   * page is: a design, on a record of an estate that does not exist. It stands where a toast stands (in the bar's own
   * free room from 960 px, over the top bar below that), so it is over nothing and moves nothing; it goes when someone
   * says they have read it, and that is kept (TOLD_KEY). A file, a local server and a frame (the page that presents
   * the walkthroughs) are not public addresses: there it says nothing.
   */
  const TOLD_KEY = 'three-jobs:told';
  function publicAddress() {
    return /^https?:$/.test(location.protocol) && !/^(localhost$|127\.|0\.0\.0\.0$|\[::1\]$)/.test(location.hostname) && window.top === window;
  }
  function tellOnce() {
    if (!publicAddress()) return;
    try { if (localStorage.getItem(TOLD_KEY)) return; } catch (e) { /* no storage here: it is said each time */ }
    const ok = h('button.sh-b.sh-told-ok', { type: 'button', 'data-act': 'told-ok' }, 'Got it');
    // a page may name what it shows and where the working demo is from it (window.__told: { what, demo })
    const asked = window.__told || {};
    const told = h('div.sh-told', { role: 'note', 'aria-label': 'What this page is' },
      h('span.sh-told-t', null, h('b', null, 'Design prototype'), ' · made-up data, ' + (asked.what || 'a fictional estate')),
      Kit.link('The working demo', { href: asked.demo || '../app/', act: 'told-demo', arrow: 'out' }), ok);
    ok.onclick = function () {
      try { localStorage.setItem(TOLD_KEY, '1'); } catch (e) { /* said again next time */ }
      told.remove();
    };
    at.toasts.appendChild(told);
  }

  let started = false;
  function start() {
    buildRail();
    buildTop();
    buildTabs();
    markView();              // before anything is measured, so the row of the first view is marked from the first paint
    buildBar();
    wireHosts();
    registerCommands();
    listen();
    App.views().forEach(adopt);
    App.set('theme', keptTheme());
    App.set('palette', shownPalette());
    App.set('contrast', shownContrast());
    App.set('accent', shownAccent());
    started = true;
    App.start({ view: at.view, panel: at.panel, sheet: at.sheet, toasts: at.toasts, home: HOME });
    tellOnce();
  }

  window.Shell = Shell;
  start();
})();
