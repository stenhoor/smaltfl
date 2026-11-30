# The frame: `Shell` (`app/js/shell.js`, `app/css/shell.css`, `app/index.html`)

The frame is everything around a view: the rail, the pane with its bar, the phone's two bars, and the places where
the runtime puts a view, the panel, a sheet and the toasts. It calls `App.start`. A view never makes any of this; it
says what it needs with three calls. `node scripts/smoke.cjs` goes through every scenario, view and window (§7).

## 1. What a view calls

Call these from `mount` (shell.js loads last: `Shell` is not there yet while your file loads). A view that has an
`update` keeps what it said while only its params or the data change: call again from `update` where what you said
has changed (the day in the bar). The frame forgets all three just before another view is mounted.

| | |
|---|---|
| `Shell.bar({ title, sub, actions })` | The pane's bar. `title`: text; left out, the view's own name. `sub`: text or an element beside the title (`‹ Wed Mar 27 ›`); left out, today's date; `null` for none. `actions`: a list of elements (the kit's buttons), drawn before the frame's own *Status page* and *New*. Each call takes the place of the last: `Shell.bar()` is the plain bar again |
| `Shell.viewMode('page' or 'canvas')` | `'page'` (the default): a padded column that scrolls; set your own `max-width` and centre it. `'canvas'`: edge to edge, no padding, no scrolling, clipped: the host is `position: relative`, so a canvas is `position: absolute; inset: 0` in it |
| `Shell.panelMode('side' or 'float', { foot })` | Where `App.openPanel`'s panel stands. `'side'` (the default): a column beside the view. `'float'`: over the view's right side. `foot`: px to keep clear along the view's foot (a rail of days): a floating panel and the toasts stand above it |
| `Shell.toTop()` | Scroll the view to its top. The frame does it by itself when another view arrives, and puts the scroll back where it was when the same page is drawn again after a change of the data |

```js
App.view('pipeline', {
  title: 'Pipeline',
  mount(el, params) { Shell.viewMode('canvas'); Shell.panelMode('float', { foot: 96 }); this.el = el; this.draw(params); },
  update(params) { this.draw(params); },
  draw(params) { Shell.bar({ sub: dayStepper(params.date), actions: [Kit.button('Replay', { kind: 'ghost', icon: 'play', keys: 'R' })] }); /* … */ },
});
```

Also: `Shell.theme()` says the theme, `Shell.theme('light' | 'dark' | 'auto')` sets it (`App.watch('theme', fn)` hears
it); `Shell.shortcuts()` opens the keys; `Shell.views` is the eight views the frame knows, `[{ name, title, icon }]`.

## 2. The view host

`mount(el, params)` gets the host. What to know about it:

- **It scrolls, not the window**, from 960 px (`el.scrollTop`); below 960 px the window scrolls. `position: sticky`
  works in both. On a phone the top bar covers `var(--sh-top)` (52 px) and the tabs `var(--sh-tabs)` (60 px and the
  safe area): pin to `top: var(--sh-top)` or `bottom: var(--sh-tabs)`. Both are 0 from 960 px.
- **Padding** in `'page'`: 16 px, 24 px from 720 px, 32 px at the sides from 960 px. None in `'canvas'`.
- **Its width is not the window's.** At 1440 the host is 1200 px wide; with a panel at the side it is 800 px, and the
  host carries `data-beside` for as long (`.sh-view[data-beside] .ov-grid { … }`). Lay out fluidly between 720 and
  1240 px. A panel stands beside the view only from a 1360 px window; below that it floats over the view in either
  mode, so the view is never narrower than 720 px on a desktop.
- **Nothing wider than the host**: in `'page'` it is cut off and `smoke.cjs` fails the case.
- **Layers**: what a view raises stays under the panel (the host isolates its `z-index`). Menus, tips and hover
  cards from the kit lie over everything.
- **A view nobody registered** shows *Not built yet* in its place; **a view whose `mount` or `update` throws** shows
  what it said and *Try again* (which mounts it afresh). Both are the frame's.
- **A change of view** cross-fades in 150 ms (nothing under reduced motion). Do not add an entrance of your own.

## 3. The panel, sheets and toasts

- **The panel** (`App.openPanel(subject)`; `App.panel(kind, { render(el, subject) })`): 400 px wide. Fill it with
  `Kit.panel(…)`, which draws no surface of its own. `'side'`: full height at the pane's right, a hairline between.
  `'float'`: 12 px from the pane's edges, on the floating surface. Below 960 px: a sheet from the bottom, at most 86%
  of the height, on a veil; a tap on the veil or the handle closes it. `Esc` closes it (core.js).
- **A sheet** (`App.openSheet(name, params)`; `App.sheet(name, { render(el, params, close) })`): fill it with
  `Kit.sheet(…)`. A centred dialog from 720 px: 560 px wide; `Kit.sheet({ size: 'wide' })` (a root element with
  `data-size="wide"`) gets 880 px, `'narrow'` 400 px; at most 720 px tall, the body scrolls. Below 720 px: a sheet
  from the bottom. The focus goes into it (to `[autofocus]`, else to the sheet) and `Tab` stays inside; a press on
  the scrim, and `Esc`, close it.
- **Toasts** (`App.toast`, `Kit.toast`): bottom centre of the pane (clear of an open panel), above the tabs on a
  phone; a new one lands above the last.

## 4. What the frame registers

| | |
|---|---|
| Commands (`App.run(id)`) | `new` (key `N`), `decide` (`D`, while a day waits: `App.openSheet('decide', { date })` on the oldest), `theme` (`T`), `shortcuts` (`?`), and `go.overview`, `go.pipeline`, `go.model`, `go.outputs`, `go.access`, `go.audit`, `go.status`, `go.new`. `N`, `D`, `T` and `?` are taken; `Esc` is core.js's |
| Sheets | `shortcuts` (every command on offer that has keys), `more` (the phone's: the views the tabs leave out, the theme, the Demo control) |
| The page's own state | `theme`; `hover:flow`: the id of the flow pointed at in the rail (`'hr'`, `'inventory'`, `'feeds'`, `'applications'`), or null. Set it yourself and the rail lights that flow |

*Search or ask* in the rail, the search button and the *Ask* tab on a phone run the command `ask`; nothing happens
until its builder registers it.

## 5. What is in the frame (so that no view repeats it)

- **The rail** (from 960 px): the flow's name with a menu (*New flow…*); *Search or ask*; the six views, Pipeline
  with a rose count while days wait (a press goes to `pipeline` with the oldest day's `date`); the flows the estate
  reads or had added, each with its state mark and its month as a strip (a press goes to `pipeline` with its `level`,
  or `focus: 'flow:<id>'` for an added one); the person acting, with a menu (act as someone, the theme, the keys).
- **The bar**: the view's title, its sub line, its actions, then *Status page* (`status`) and *New* (`new`).
- **Below 960 px**: a top bar (the flow, today's date, search, the person) and five tabs (Overview, Pipeline,
  Outputs, Ask, More), Pipeline with a rose dot while a day waits. The bar is a row under the top bar, there only for
  a view the tabs do not name or one that set a sub line or actions; *Status page* and *New* are in *More*.
- **Demo**, at the rail's foot and in *More*: the prototype's own control, not the product's. The scenario, and
  *Next*, which makes the next thing in the record happen (`State.advance()`) and says it in a toast with Undo.
- At 1440 the frame shows about 55 words of its own; `walk.cjs` counts them with the view's.

## 6. Hooks for the walkthroughs (`data-act`)

| Where | Hooks |
|---|---|
| The rail | `flow-menu`, `ask`, `go-<view>` (the six), `waiting` (the rose count), `flow` (with `data-flow="<id>"`), `who-menu`, `demo-scenario`, `demo-next` |
| The bar | `status`, `new` |
| The phone | `top-flow-menu`, `top-ask`, `top-who-menu`, `tab-<view>` (overview, pipeline, outputs), `tab-ask`, `tab-more`, `more-<view>` (model, access, audit, status, new), `more-demo-scenario` (a select), `more-demo-next`; the theme there is the kit's `data-seg="light|dark|auto"` |
| Menus | `new-flow`, `act-as-<person id>`, `theme-light`, `theme-dark`, `theme-auto`, `shortcuts`, `scenario-<scenario id>` |
| The hosts | `panel-close`, `sheet-close` (the handles of the bottom sheets), `state-home` (from a view not built yet), `skip` (the keyboard's first stop: past the rail to the view); the kit writes `retry` on *Try again* and `close` on a sheet's or a panel's X |

## 7. `scripts/smoke.cjs`

```
node scripts/smoke.cjs                      # every scenario, every view, 1440x900 light and dark, 390x844 light
node scripts/smoke.cjs --only pipeline --scenario today-empty --shots /tmp/shots
```

For each case it goes there (`App.go(view)`), waits until the page is still, and fails on: a page error (a view that
throws is one), a host marked `data-error`, a missing file, anything past the window's right edge, a page, panel or
sheet too wide for its place, a text size outside 12, 13, 15, 17, 20, 24 and 32 px, a weight outside 400, 500 and 600
(text in an SVG aside). Then the panel on a file, from Overview and from Pipeline, and the decide sheet where a day
waits. A view nobody built is skipped and counted. `--only` takes view names, `panel` and `sheet`.

## 8. What the frame is made of

`index.html` holds the skeleton: `#sh-rail`, `#sh-top`, `#sh-pane` with `#sh-bar` and `#sh-body` (`#sh-view`,
`#sh-state`, `#sh-dock` with `#sh-panel`), `#sh-tabs`, `#sh-overlay` with `#sh-dialog` and `#sh-sheet`, `#sh-toasts`.
`#sh-body` carries `data-panel-mode` (`side` only while the panel really stands beside the view; the kit's panel
reads it for its ground), `#sh-view` carries `data-mode`. The theme is `data-theme` on `<html>` (none for auto), kept
in `localStorage` as `three-jobs:theme` and set by an inline script before the first paint. core.js mounts a view
before it says that the route changed, so the frame wraps each view's `mount`, `update` and `unmount` to keep in step.
