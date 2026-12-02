# The frame: `Shell` (`app/js/shell.js`, `app/css/shell.css`, `app/index.html`)

The frame is everything around a view: the rail, the pane with its bar, the phone's two bars, and the places where
the runtime puts a view, the panel, a sheet and the toasts. It calls `App.start`. A view makes none of this: it says
what it needs with three calls. `node scripts/smoke.cjs` goes through every scenario, view and window (§7).

## 1. What a view calls

Call these from `mount` (shell.js loads last: `Shell` is not there yet while your file loads). A view that has an
`update` keeps what it said while only its params or the data change: call again from `update` where what you said
has changed (the day in the bar). The frame forgets all three just before another view is mounted.

| | |
|---|---|
| `Shell.bar({ title, sub, actions })` | The pane's bar. `title`: text; left out, the view's own name. `sub`: text or an element beside the title (`‹ Wed Mar 27 ›`); left out, today's date; `null` for none. `actions`: a list of elements (the kit's buttons), drawn before the frame's own *Status page* and *New*. Each call takes the place of the last: `Shell.bar()` is the plain bar again. It has only so much room: see §2. On the views `status` and `new` the frame's own button is pressed, and a press on it goes back to where the page came from |
| `Shell.viewMode('page' or 'canvas')` | `'page'` (the default): a padded column that scrolls; set your own `max-width` and centre it. `'canvas'`: edge to edge, no padding, no scrolling, clipped: the host is `position: relative`, so a canvas is `position: absolute; inset: 0` in it |
| `Shell.panelMode('side' or 'float', { foot })` | Where `App.openPanel`'s panel stands. `'side'` (the default): a column beside the view. `'float'`: over the view's right side. `foot`: px to keep clear along the view's foot (a rail of days, a pinned *Decide* on a phone): a floating panel and the toasts stand above it |
| `Shell.toTop()` | Scroll the view to its top. The frame does it by itself when another view arrives, and puts the scroll back where it was when the same page is drawn again after a change of the data |

```js
App.view('pipeline', { title: 'Pipeline',
  mount(el, params) { Shell.viewMode('canvas'); Shell.panelMode('float', { foot: 96 }); this.el = el; this.draw(params); },
  update(params) { this.draw(params); },
  draw(params) { Shell.bar({ sub: dayStepper(params.date), actions: [Kit.button('Replay', { kind: 'ghost', icon: 'play', keys: 'R' })] }); /* … */ } });
```

Also: `Shell.theme()` says the theme, `Shell.theme('light' | 'dark' | 'auto')` sets it (`App.watch('theme', fn)` hears
it); `Shell.shortcuts()` opens the keys; `Shell.views` is the eight views the frame knows, `[{ name, title, icon }]`.

## 2. The view host (the `el` that `mount` gets), and the bar's room

- **It scrolls, not the window**, from 960 px (`el.scrollTop`); below that the window does (`position: sticky` works
  in both). A phone's top bar covers `var(--sh-top)` (52 px), its tabs `var(--sh-tabs)` (60 px and the safe area):
  pin to `top: var(--sh-top)` or `bottom: var(--sh-tabs)`. Both are 0 from 960 px.
- **Padding** in `'page'`: `var(--sh-pad)` at the sides (16 px, 24 px from 720 px, 32 px from 960 px); none in
  `'canvas'`. The bar keeps the same sides: its title stands over the page's left edge, *New* over the right one. On
  a canvas, float your own surfaces 12 px from the pane's edges with 20 px inside, as the frame's panel is.
- **Its width is not the window's.** At 1440 the host is 1200 px wide; with a panel at the side it is 800 px, and the
  host carries `data-beside` for as long (`.sh-view[data-beside] .ov-grid { … }`). Lay out fluidly between 720 and
  1240 px (the overview's month and its panel run to 1,600 px, the panel up to 560 of it: round 5 rulings-4 16). A panel stands beside the view only from a 1360 px window; below that it floats over the view in either
  mode, so the view is never narrower than 720 px on a desktop. Anything wider than the host is cut off in `'page'`.
- **The bar is one line** from 960 px, with 1136 px of room at 1440, 876 at 1180 and 656 at 960, shared with the
  frame's two buttons (218 px). Where it runs short those two become icons (68 px); then a sub line of text ends in
  an ellipsis, and an element is cut and fades out: `smoke.cjs --all` fails that. So keep sub line and actions under
  about 580 px together, or say less from 1180 px down. Below 960 px the bar is a row of its own that wraps.
- **Layers**: what a view raises stays under the panel (the host isolates its `z-index`); the kit's menus, tips and
  hover cards lie over everything. **A change of view** cross-fades in 150 ms: add no entrance of your own.
- **Nobody registered** the view, a panel kind or a sheet: the frame says *Not built yet* in its place. **A view
  whose `mount` or `update` throws** shows what it said and *Try again* (which mounts it afresh).

## 3. The panel, sheets and toasts

- **The panel** (`App.openPanel(subject)`; `App.panel(kind, { render(el, subject) })`): 400 px wide. The view on screen
  may claim a subject (its def's `claims(subject)` returning true: core.js asks it first) and show it in its own
  place; the overview claims a file and a day (it expands the day), every other view leaves the panel to dock. Fill it with
  `Kit.panel(…)`, which draws no surface of its own. `'side'`: full height at the pane's right, a hairline between.
  `'float'`: 12 px from the pane's edges, on the floating surface. Below 960 px: a sheet from the bottom, at most 86%
  of the height, on a veil; a tap on the veil or the handle closes it. `Esc` closes it (core.js); pressed in one of
  its fields it leaves the field first. Closed with the focus inside, it gives the focus back to what opened it.
- **A sheet** (`App.openSheet(name, params)`; `App.sheet(name, { render(el, params, close) })`): fill it with
  `Kit.sheet(…)`. A centred dialog from 720 px: 560 px wide; `Kit.sheet({ size: 'wide' })` (a root element with
  `data-size="wide"`) gets 880 px, `'narrow'` 400 px; at most 720 px tall, the body scrolls. Below 720 px: a sheet
  from the bottom. The focus goes in (`[autofocus]`, else the sheet), `Tab` stays inside; the scrim and `Esc` close it.
- **Toasts** (`App.toast`, `Kit.toast`): bottom centre of the pane (clear of an open panel), above the tabs on a
  phone and the view's `foot`; a new one lands above the last. One that offers Undo leaves at the next act.

## 4. What the frame registers

| | |
|---|---|
| Commands (`App.run(id)`) | `new` (key `N`), `decide` (`D`, while a day waits: `App.openSheet('decide', { date })` on the oldest), `theme` (`T`), `shortcuts` (`?`), and `go.overview`, `go.pipeline`, `go.model`, `go.outputs`, `go.access`, `go.audit`, `go.status`, `go.new`. `N`, `D`, `T` and `?` are taken; `Esc` is core.js's |
| Sheets | `shortcuts` (every command on offer that has keys), `more` (the phone's: the views the tabs leave out, the theme, the Demo control) |
| The page's own state | `theme`; `hover:flow`: the id of the flow pointed at in the rail (`'hr'`, `'inventory'`, `'feeds'`, `'applications'`), or null. Set it yourself and the rail lights that flow. The frame also follows `hover:day`: set it (a day, or null) and that day stands out in every flow's strip in the rail |
| Not its own | `ask`: *Search or ask* in the rail, the search button and the *Ask* tab on a phone run it; nothing happens until its builder registers it |

## 5. What is in the frame (so that no view repeats it)

- **The rail** (from 960 px): the flow's name with a menu (*New flow…*); *Search or ask*; the six views, Pipeline
  with a rose count while days wait (a press goes to `pipeline` with the oldest day's `date`); the flows the estate
  reads or had added, each with its state mark and its month as a strip (a press goes to `pipeline` with its `level`,
  or `focus: 'flow:<id>'` for an added one); the person acting, with a menu (act as someone, the theme, the keys).
- **Below 960 px**: a top bar (the flow, today's date, search, the person) and five tabs (Overview, Pipeline,
  Outputs, Ask, More), Pipeline with a rose dot while a day waits. The bar is a row under the top bar, there only for
  a view the tabs do not name or one that set a sub line or actions; *Status page* and *New* are in *More*.
- **Demo**, at the rail's foot and in *More*: the prototype's own, not the product's, under a dashed rule that says
  what this is (*Prototype · mock data*). The scenario, and *Next* (at the rail's foot "Next: Thu Mar 28" and the file
  glyph where files arrive, never cut; the whole sentence its tip and accessible name; round 5 rulings-5 24), which
  makes the next thing in the record happen (`State.advance()`) and says it in a toast with Undo. On a public address
  (the project's site, not a file, a local server or a frame) a line over the page says once that this is a design
  prototype on made-up data, with the way to the working demo, until *Got it* (`tellOnce`, kept as `three-jobs:told`). With it the frame
  shows about 55 words of its own at 1440; `walk.cjs` and `smoke.cjs` count them with the view's.

## 6. Hooks for the walkthroughs (`data-act`)

| Where | Hooks |
|---|---|
| The rail | `flow-menu`, `ask`, `go-<view>` (the six), `waiting` (the rose count), `flow` (with `data-flow="<id>"`), `who-menu`, `demo-scenario`, `demo-next` |
| The bar | `status`, `new` |
| The phone | `top-flow-menu`, `top-ask`, `top-who-menu`, `tab-<view>` (overview, pipeline, outputs), `tab-ask`, `tab-more`, `more-<view>` (model, access, audit, status, new), `more-demo-scenario` (a select), `more-demo-next`; the theme there is the kit's `data-seg="light|dark|auto"` |
| Menus | `new-flow`, `act-as-<person id>`, `theme-light`, `theme-dark`, `theme-auto`, `shortcuts`, `scenario-<scenario id>` |
| The hosts | `panel-close`, `sheet-close` (the handles of the bottom sheets), `state-home` (from a view not built yet), `skip` (the keyboard's first stop: past the rail to the view); the kit writes `retry` on *Try again* and `close` on a sheet's or a panel's X |
| The overview's expanded day (views/home.js, the fifth look) | **Where the view's room holds the month whole and the day in two columns (`WHOLE_MIN`, 1,960 px: a 2560 or 3440 window) the day is always open**: the page is drawn so from its first paint whatever the address says (`#today-empty` shows the month and the day open; the address is never rewritten for the width, but it follows the day a person picks, in place, with no step of history: `#today-empty/day/2024-03-25`; round 5 rulings-3 24); the page grows to 3,120 px there, so that at a 3440 window the month and the day reach the masthead's edges (rulings-3 20), with no *Month* in the masthead and no `month-collapse`; Escape leaves the day alone; a press on a `day` changes the day, a file's name or a `calm-file` mark the file's column. Narrower, it is expanded on a drill. Into it: `day-expand` (the day panel's masthead), `hold-cause` (Why's file name), `calm-file` (a file's mark on the calm lane or its row in the list, with `data-file`), `see-why` and `story-open-day` (they now expand the day, where they went to the pipeline), Enter or a second press on the picked `day`. In it: `day-collapse` (the masthead's *Month*, also Esc; not in the whole form; collapsing is a step of history as expanding is, so Back after Escape returns to the expanded day and Forward undoes it; the month comes back on the day that was open, the one day picked and focused, in the address as `#today-empty/on/2024-03-25` (a reload keeps it), and no day lights or opens its card under the resting pointer until it moves (`.ov[data-quiet]`; rulings-4 15); the way back to the month is one control in one form, the calendar glyph and *Month* in the 13 px sans, here and as the day panel's Month tab, the glyph alone only on a phone (rulings-4 17); beside the whole month the day panel's Month tab stays, since it turns the panel to its Month face, the month's score and the days that needed a look (rulings-5 20 had it hidden; put back at the merge)), Escape first closes an open check wherever the focus is; the focus survives a redraw (found again by its hooks: `data-act`, `data-check`, `data-file`, `data-day`) and is brought into view, with an opened check's box, where it is not (rulings-4 17); the story column never scrolls for a sliver: 24 px or less over, its gaps close a step (`[data-col=story][data-fit=snug]`); the arrow keys in the month move the day picked, the panel or the open day following, and at a month's first or last day left and right go on to the day before or after and turn the month where the record has it (rulings-5 21); `rail-day` (at 1920, the rail's list of the month's days that needed a look, with `data-day`; `aria-current` on the open one; one kind of thing a row, on one line and never cut: the glyph, the date, the short name of what the headline is about and its figure, `OverviewParts.figure`; rulings-4 14); each column carries `--ov-col-h`, its own height to grow into; a file id the record does not know opens the day's cause, `month-collapse` (the month's name as a rail), `day-prev`, `day-next` (also the arrow keys left and right), `day-pipeline` (*Open in Pipeline*), `ev-cause` (back to the day's cause where another file is open), `file-about` (the file's facts and details, a fold), `check` (a check in the evidence, with `data-check`; the page's own rows are also `.pn-check`), `week-day` (the week strip of the narrower forms), `decide` (the one Decide). The open file on a day with no finding is marked `aria-current="true"` on its `calm-file` marks. Parts: `.ov-xday[data-cols=1\|2]` (two columns, never three: the story, then the file; one where there is nothing for a second), `.ov-xhead`, `.ov-xcol[data-col=story\|evidence]`, `[data-part=evidence][data-file]` (or `[data-subject=output\|step][data-id]` where the cause is a table or a step) with its parts `[data-sec=checks\|rows\|history\|details]`; `.ov[data-open=whole\|rail\|week\|phone]`. **No `#sh-panel` on the overview for a file or a day**: the walkthroughs that waited for `#sh-panel` there wait for `[data-part=evidence]` |

## 7. `scripts/smoke.cjs`

```
node scripts/smoke.cjs            # every scenario and view at 1440x900 light and dark and 390x844 light
node scripts/smoke.cjs --all      # and at 1180x820 and 820x1180: run this before you return
```

For each case it goes there (`App.go(view)`), waits until the page is still, draws the view once more as a change of
the data would (`App.refresh()`: your `update`), and fails on: a page error (a view that throws is one), a host
marked `data-error`, a missing file, anything past the window's right edge, a page, panel or sheet too wide for its
place, a bar too full for its window (§2), a text size outside 12, 13, 15, 17, 20, 24 and 32 px, a weight outside
400, 500 and 600 (text in an SVG aside). Then the panel on a file, from Overview and from Pipeline, and the decide
sheet where a day waits. A view nobody built is skipped and counted. `--only pipeline,panel,sheet` and `--scenario
today-empty` narrow it; `--shots DIR` keeps a screenshot a case. At 1440 light a line ends with the words in view.

## 8. What the frame is made of

`index.html` holds the skeleton: `#sh-rail`, `#sh-top`, `#sh-pane` with `#sh-bar` and `#sh-body` (`#sh-view`,
`#sh-state`, `#sh-dock` with `#sh-panel`), `#sh-tabs`, `#sh-overlay` with `#sh-dialog` and `#sh-sheet`, `#sh-toasts`;
and, until the scripts have run, the shape of what is coming (`.sh-wait`). `#sh-body` carries `data-panel-mode`
(`side` only while the panel stands beside the view; the kit's panel reads it for its ground), `#sh-view`
`data-mode`, `#sh-bar` `data-tight` while the frame's two buttons are icons. The theme is `data-theme` on `<html>`
(none for auto), kept in `localStorage` as `three-jobs:theme`, set before the first paint. core.js mounts a view
before it says the route changed, so the frame wraps each view's `mount`, `update` and `unmount`.
