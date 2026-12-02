# Building the prototype: who writes what, and how the pieces meet

Many hands build this at once. Nobody edits a file that is not theirs; pieces meet only through the names below.

Read first, in this order: [BRIEF.md](BRIEF.md) (what and why; its §2 rules are fixed), [DIRECTION.md](DIRECTION.md)
(the look and the screens; binding), [STATE.md](STATE.md) (the runtime `App` and every fact, `State`), then [KIT.md](KIT.md),
[CHARTS.md](CHARTS.md) and [SHELL.md](SHELL.md). [DATA.md](DATA.md) only if a selector lacks something.

## 1. The files, and whose they are

`app/` is the prototype: plain files, no framework, no build step, opened as `index.html#<scenario>`.

| File | Owner | Holds |
|---|---|---|
| `index.html` | shell | The only page. Loads everything below, in the order of §2 |
| `css/tokens.css` | frozen | Colour by role, type, space, radii, shadows, motion, layers |
| `css/kit.css`, `js/kit.js`, `gallery.html`, `../KIT.md` | kit | `window.Kit`: every shared control and surface |
| `css/charts.css`, `js/charts.js`, `charts.html`, `../CHARTS.md` | charts | `window.Charts`: every shared drawing |
| `css/shell.css`, `js/shell.js`, `../scripts/smoke.cjs` | shell | `window.Shell`: the frame (rail, bar, hosts, keys, theme); calls `App.start` |
| `css/home.css`, `js/views/home.js` | home | `App.view('overview')`. Prefix `.ov-` |
| `css/pipeline.css`, `js/views/pipeline.js` | pipeline | `App.view('pipeline')`. Prefix `.pl-` |
| `css/panel.css`, `js/panels/panel.js` | panel | `App.panel` for `file`, `step`, `output`, `flow`, `day`. Prefix `.pn-` |
| `css/sheets.css`, `js/sheets/decide.js`, `js/sheets/rule.js` | sheets | `App.sheet` `decide`, `accept`, `compare` (and `window.Decide.embed`), `rule`. Prefixes `.dc-`, `.rl-` |
| `css/outputs.css`, `js/views/outputs.js`, `js/views/status.js` | outputs | `App.view('outputs')`, `App.view('status')`, `App.sheet('share')`. Prefixes `.out-`, `.sp-` |
| `css/ask.css`, `js/ask.js` | ask | The command bar: `App.command('ask')` and every `App.answer`. Prefix `.ask-` |
| `css/new.css`, `js/views/new.js` | new | `App.view('new')`. Prefix `.nw-` |
| `css/more.css`, `js/views/model.js`, `js/views/audit.js`, `js/views/access.js` | more | `App.view` `model`, `audit`, `access`. Prefixes `.dm-`, `.al-`, `.ac-` |
| `js/data.js`, `js/icons.js`, `js/core.js`, `js/state.js` | done | Do not edit. A defect goes in your report, with the call and what it returned |
| `looks/night/look.css`, `looks/night/look.js` | built | The look in force (§6). Built from `../process/looks/night/` by its `build.cjs`: edit the sources, never these |
| `looks/<id>/` (any other) | record | A look or a join that was tried (process/overview-3.md). Opened with `index.html?look=<id>`; not loaded otherwise |

A file that is not written yet exists as an empty placeholder, so the page loads at every stage.

## 2. Load order (`index.html`)

Geist and Geist Mono (400, 500, 600) from Google Fonts. Then the stylesheets: `tokens`, `kit`, `charts`, `shell`,
`home`, `pipeline`, `panel`, `sheets`, `outputs`, `ask`, `new`, `more`. Then the scripts: `data`, `icons`, `core`, `state`, `kit`,
`charts`, `views/home`, `views/pipeline`, `panels/panel`, `sheets/decide`, `views/outputs`, `views/status`, `ask`,
`views/new`, `views/model`, `views/audit`, `views/access`, `sheets/rule`, and last `shell`, which calls `App.start`.

## 3. The seams: exact names

**Views**, `App.go(name, params)`:

| View | Params (all optional) |
|---|---|
| `overview` | `{ ym, day, mode: 'calendar' or 'timeline', side: 'day' or 'month', open, tab }`. `day` selects a day: the panel beside the calendar is about it; `side` is the panel's tab. `open` expands that day over the room beside the month (the fifth look, rulings 2): `'day'` with its cause's evidence open, `'file:<id>'` with that file's; `tab` (`checks`, `rows`, `history`) brings that part of the file into view. The expanded day is a step of the history and in the address: `#<scenario>/day/<YYYY-MM-DD>[/<file id>]`; a day picked beside the month is `#<scenario>/on/<YYYY-MM-DD>`, written in place (round 5 rulings-4 15). Where the view's room is 1,960 px or more (`WHOLE_MIN`: the month whole and the day in two columns beside it) the page is always drawn with the day open, `open` or not: the address is never rewritten for the width, a day picked there changes `day` alone, and the parts' `expanded` is true. The day's two columns are the story (headline, Why, the choice with its one Decide, what waits, the day's line) and the open file (on a day with no finding, the closest call's, `State.calm(d).closest.file`, not put in the address; where the cause is a table or a step, `Panels.subjectEvidence`); with nothing for the second, the story alone |
| `pipeline` | `{ date, level, focus, mode: 'hold' or 'all' }`. `focus` is a node's id |
| `outputs` | `{ date, output, segment, unit, control }`: each one step further into the data |
| `status` | `{ ym }` |
| `model` | `{ kind, file }` |
| `audit` | `{ day, entry }` |
| `access` | `{}` |
| `new` | `{ mode: 'catalogue' or 'files' }` |

**The panel**, `App.openPanel(subject)`: `{ kind: 'file' | 'step' | 'output' | 'flow' | 'day', id, date?, tab? }`, `tab`
one of `summary`, `data`, `checks`, `history`, `details`. **A view may claim a subject**: `App.openPanel` first asks the
view on screen (`claims(subject, opts)` on its def, core.js) and opens no panel where it answers true. The overview
claims `file` and `day`: it expands the day with that file open (a file asked for on a day not arrived opens on the day
on show), so on the overview a file's panel never docks; every other view (Pipeline, Outputs, Audit, Status, the
palette from another view) has no `claims` and docks the panel as before. A view may also say its params in the
address (`address(params)`, a string after `#scenario/`) and read them back on a reload (`fromAddress(rest)`, the
home view's, when a scenario lands); `App.before()` is the step before the one on screen.
The overview's open file is its own part (`OverviewParts.evidence`, parts/evidence.js; round 5 rulings-3 15): the page
draws it in `section.ov-ev[data-part=evidence][data-file]` and has no other way to draw a file's column. A table's or a
step's day takes `window.Panels.subjectEvidence(subject)` (panel.js).

**Sheets**, `App.openSheet(name, params)`, each a promise of its result:

| Sheet | Params | Does |
|---|---|---|
| `decide` | `{ date, choice? }` | The choices of a paused day, a reason, Decide. `State.decide` |
| `accept` | `{ file, date }` | Accept a file's new level, so it stops pausing. `State.acceptLevel` |
| `compare` | `{ file, date }` | The two versions of a file sent again; publish the corrected one. `State.compare`, `State.publishCorrected` |
| `rule` | `{ file, rule }` | Change a band: try it on the days recorded, then record it from a day. `State.tryRule`, `State.changeRule` |
| `share` | `{ what: 'status' | 'brief', ym?, date? }` | Copy as text, as a link, as an image |

`window.Decide.embed(el, { date })` (the sheets' builder) draws the same choices, reason and button in place, for the
panel's summary; whoever calls it checks that it exists at the time of the call.

**Commands**, `App.run(id)`: `ask` (the command bar; `App.emit('ask:open', { text })` opens it with a question typed),
`new`, `decide` (the day that waits), `theme`, and `go.<view>` for each view.

**The page's own state**, `App.set` and `App.watch`: `hover:day` (a day or null), `hover:file` (a file's id or null),
`theme` (`light`, `dark`, `auto`). Two pieces that light each other up meet here and nowhere else.

**The frame**, `window.Shell` (the shell's; its exact API is in `SHELL.md`): `Shell.bar({ title, sub, actions })` sets the
pane's bar for the view on screen (`actions` are elements; the frame adds *Status page* and *New* after them);
`Shell.panelMode('side' | 'float')` says where the panel sits (Pipeline floats it over its canvas).

**Controls every stylesheet may rely on** (the kit keeps these names): `.btn` with `.btn-primary`, `.btn-line`,
`.btn-ghost`, `.btn-icon`, `.btn-sm`; `.link`; `kbd` and `.keys`; `.num` (tabular figures) and `.mono`; `.sr` (for
screen readers only). Icons: `icon(name, { size, stroke, cls })` from `icons.js` returns markup; `Kit.icon(name, opts)`
returns an element.

**Drawings**: `Charts.<name>(data, opts)` returns an element that fills its container's width. The first that others
may call before `CHARTS.md` exists: `Charts.strip(days, { height, gap, today })`, `days` being a `strip` of `State`
(`[{ d, dom, state, word, tone, isToday }]`): a mark a day, quiet unless the day has a tone.

## 4. Rules for every builder

1. **Every number, name and sentence of fact comes from `State`.** Never typed into a view, never from memory. A part
   carrying `illustration: true` shows the kit's small *Illustration* mark, with its `why` on hover.
2. **Pictures first** (the owner's steer of 2026-12-01: "more images and visuals that dive into details and highlight
   areas you should think about, not sentences you need to think through to get to the decision"). Cover every
   sentence on a screen and the engineer must still see what is wrong, how far it reaches and what to do. **A screen's
   one sentence is its headline.** A part's words are labels of at most three words, and numbers; anything longer is
   on demand: a title, a hover card, an accessible name, a press away. `walk.cjs` reports `sentences` (each visible run
   of text of seven words or more, with its first sixty characters); `smoke.cjs` holds the paused morning's first
   screen at 1440×900 to at most three outside the headline's, and a past day's panel (Mon Mar 11, Thu Mar 7, Tue Mar
   19, Tue Mar 12) to the same; and no visible text in the calendar's cells or the panel may end in an ellipsis at
   1366×768 and 1180×820 (a part's element is reported by name, "xfail", until its own fix is merged; the page's own
   fails). Every section of the panel has a compact form, its smallest honest one, drawn when its own element carries
   `data-fit="compact"` (the day's time line: one line of 24 px). **One rule sets it** (`fitPanel` in
   `views/home.js`, rulings 11): after every draw and on every resize, from no section compact and every picture at
   rest at its least (`OverviewParts.rest`), it measures whether the panel's middle overflows above the pinned foot and
   makes compact, in this order, the time line (`.ov-sofar`), then Why (`[data-part=why]`, or an ordinary day's files,
   `[data-part=extra]`), then What waits (`[data-part=waits]`), until it fits; then the pictures grow into what is left
   (`OverviewParts.grow`), and the room still left on a day that fits whole opens the day's steps (ruling 13). Each
   part draws its compact form from the attribute at once, so the decision is taken in one frame, before a paint. A
   **last level** where every section is compact and the panel still overflows (a short laptop, 1366×768):
   `data-fit="tight"` on the panel itself: the headline a size down, the gaps a step closer, Why's picture at its
   smallest honest plot (the rows over time 64 px; no small trend in its head; it grows back to its base where room is
   left), an ordinary day's files at their smallest (10 px); only the day's time line may then fall under the foot,
   under a shorter fade, so What waits keeps its boxes whole above it. Never at 1440×900 or taller. And a **roomy**
   step on a day that went out: where at least 110 px stay blank above the foot once the pictures grew, What went out
   draws the reach in its quiet form, its product's tables named (`data-fit="roomy"` on `[data-part=waits]`, the room
   in `data-room`), as many rows as fit, the rest as tiles. If it still does not fit, the middle scrolls and ends on the
   look's fade and its cue. The Month face of a panel of its own height is fitted too (`fitMonth`): the score's chart
   at rest at 84 px, then the gaps (`tight`), then the thumbnails at their smallest (`data-fit="compact"` on
   `[data-part=notes]`), then the chart grows into what is left, to 300 px. A part that draws again of itself
   says so with the bubbling event `ov-part-drawn`; what the fit makes the parts draw is not listened to. Two columns
   only: in one column the page scrolls, in the phone's order (the headline, Why, the choice and Decide, What waits,
   the day's time line), with no sticky foot (the second round's rulings 19). The page draws the panel in the order it
   is seen, so the Tab order follows it (rulings 20): in two columns the day's time line comes before the pinned foot.
   `smoke.cjs` holds three cases of that round: a past day's panel has nothing between the masthead and the headline
   (the way back to the day that waits is the masthead's rose pill, `data-act="back-to-waiting"`); at 1024x768 Decide
   is in the first view and nothing of the panel is sticky; no title on the paused morning says an empty file's rows
   were "as usual".
3. **Words:** plain (BRIEF §2), and few: at most 200 visible words in a 1440×900 first screen (250 where someone
   decides), **the calendar's day cells counted apart**: at most 45 words TO READ in the month's cells at 1440×900
   (names and labels: a file's name, "Today", a sign's word; a day's numeral, a bare count such as "+1" or "⧗11" and the
   unit after a number such as the "h" of "47 h" are not words to read, they label the pictures), at most four in a cell
   that needed a look, none in a quiet one. `walk.cjs` counts the window's words (`words`), every token in the cells
   (`cellWords`) and the words to read among them (`cellNames`); `smoke.cjs` holds `cellNames` to 45 on every
   scenario's overview at 1440×900 (a failure, not a note). Detail opens on hover, focus or a tap.
4. **Style:** tokens only. No colour, font size, weight, radius or shadow of your own; no `!important`. Your classes
   carry your prefix. Phone rules are the base; wider layouts come with `min-width` queries (720 px, 960 px, 1280 px).
   Nothing scrolls sideways at 390, 820, 1180 or 1440.
5. **One mark for one thing; rose only on what waits now; the action blue only on actions** (DIRECTION §5).
6. **Every state is designed:** hover, focus, pressed, selected, disabled, loading, empty, error, and the moment after
   an act (a toast with Undo, the screen redrawn in place).
7. **Keyboard:** every control reachable and operable; a visible focus ring; `aria-label` on a control that is only an
   icon; `Esc` closes. Hooks for the walkthroughs: put `data-act="<what it does>"` on every control a journey presses
   and list them at the head of your script.
8. **Motion:** only the five uses of BRIEF §6, on the tokens' durations and ease; `transform` and `opacity` only;
   nothing loops; `prefers-reduced-motion` gets a fade or nothing.
9. **Check before you return**, on every scenario your piece shows (`today-empty`, `today-mislabel`, `today-shift`,
   `today-rule`, `month-end`, `new-catalogue`, `new-files`, `new-mismatch`), light and dark, 1440×900 and 390×844:
   `node scripts/walk.cjs --scenario today-empty --out <your scratch>/shots shot:home "click:[data-act=decide]" shot:decide`
   then **look at the screenshots** and fix what a designer would. `node scripts/smoke.cjs` must pass once it exists.
10. Scratch files go in the scratchpad, never in the repository. No git, no npm install, no edits outside your files.

## 5. Scenes the journeys need (BRIEF §7), and whose they are

| Journey | Scenario | Path, by owner |
|---|---|---|
| A1 quick, a flow made already | `new-catalogue` | home → **new** (catalogue, where it would sit, its first run, Add) → pipeline shows its card → outputs has its two |
| A2 detailed, from files | `new-files` | home → **new** (drop three files, confirm what a row is, the uncertain one asked once, checks tried on 55 days, a join with its match, an output with its contract, first day run, the folder saved) |
| A3 something is off while building | `new-mismatch` | **new** (AppID read as app_id, said once; a check too tight caught by its trial, loosened, run again) |
| B1 quick | `today-empty` | **home** (headline, Decide) → **sheets**' `decide` (Keep Tue 26, recommended) → toast with Undo → home redrawn |
| B2 detailed | `today-mislabel` | home → **pipeline** (the hold, replay) → **panel** (file: the mix against its usual, rows) → `decide` (fill from Sun Mar 10) → later: the file sent again → `compare` (477 rows differ) → publish |
| B3 the data is fine | `today-shift` | home (what was going on is on the calendar) → panel (two bars: log-east up) → `decide` (publish as is) → next day pauses again → `accept` (the new level) → it stops pausing |
| B4 the rule should change | `today-rule` | home (a quiet day) → **ask** or panel (WAF, Checks) → **sheets**' `rule` (14 days tried at a tenth, recorded from Mon Mar 25) → the calendar shows it coming |
| C1 quick, "Can I quote March's number?" | `month-end` | home → **outputs**' Status page (the answer, the quote with its caveats) → `share` (copy the link) |
| C2 detailed, "Why did coverage fall on the 28th?" | `month-end` | **ask** (Ctrl K, the question; the answer leads with the line and its step) → the change that made it → the day |
| C3 into the data, "Which unit drags the score, and which applications?" | `month-end` | **outputs** (segments, the lowest first → its failing controls → its applications → the evidence row) → panel |
| C4 "Access reviews shows nothing. Did everyone fail?" | `today-empty` | **ask** (the file) → panel (0 rows; nobody failed; what readers still see) → the brief, copied |

## 6. The look in force, and trying another

The third pass on the overview (process/overview-3.md) put a look over the first one as a layer, on purpose: while
the owner is still choosing, the next change is one file and going back is one word.

- `index.html` always loads `looks/night/look.css` after every sheet of the app and `looks/night/look.js` before the
  frame starts, and sets `data-look="night"` on `<html>`. The look's rules all begin `:root[data-look="night"]`.
- Its sources are `process/looks/night/look.src.css` and `look.src.js`; `node process/looks/night/build.cjs` writes
  the two files of `app/looks/night/` (each dark block twice, under the media query and under `[data-theme="dark"]`;
  the Twin's paths from `docs/public/twin-mark.svg`). `contrast.cjs` beside them computes its pairs.
- `index.html?look=none` opens the first look. `index.html?look=<id>` opens another folder of `looks/` in its place:
  the entries of the third pass are kept there, each built on the first look's sheets.
- A look may replace the overview's join: `window.OverviewBinding = { place(ctx) { ... } }` is called by
  `views/home.js` after every draw, selection, tab, resize and font load in place of the page's own line (the comment
  at `placeLine` says what `ctx` holds).
- One part of the overview may be tried on its own: `window.OverviewParts` (cell, why, waits, extra, foot,
  cellsHead, cellsFoot, card) from `tries/<id>/try.js` and `try.css`, opened with `index.html?try=<id>[,<id>]` and pictured with
  `node scripts/try-shots.cjs <id> <folder>` (app/tries/README.md). `?palette=<id>` sets `data-palette` for
  `looks/night/palettes.css`; `?sources=N&off=K` is the stress picture: every calendar cell as N files, K of them off on a day that had something off, State.cell answering the same (STATE.md); `try-shots.cjs --sources N --off K`.
- The rules of §4 hold inside a look, with what the pass changed: colours and their jobs are DIRECTION.md §5's third
  pass; Martian Mono may be set at 11 px for short labels (`scripts/smoke.cjs` accepts 11 for that face alone).
- A link looks like a link in every theme: where a theme's action colour is a neutral (Walnut, Pewter), its record in
  `palettes.json` sets `linkLine` and `palettes.cjs` writes it as `--lk-link-line`, the colour of a `.link`'s underline
  at rest (the look's own value is `transparent`: a chromatic action is underlined on hover alone). `palettes.cjs`
  counts a neutral link with no `linkLine` as a rule problem.
- Each theme has its own solid marks (`--lk-mark`, `--lk-mark-warn`, `--lk-mark-bad`, `--lk-mark-ink`: the bars and
  fills the open file's column draws; round 5 rulings-5 19). Cobalt's are the look's own (`look.src.css`, dark and
  light). `palettes.cjs` makes every other theme's by one rule: `--lk-mark` is the theme's quiet data ink laid over its
  panel and made solid (as Cobalt's is), amber and rose at their states' hues, the ink mark at the theme's chart ink's
  hue; each stepped away from the panel and the card until it holds 3:1 on both, in dark and in light, standard and
  high. It writes them into `palettes.css` (`--lk-mark` with the accents, so Brand blue keeps the look's) and checks
  them; `build.cjs` prints the worst ratio of every theme's marks and fails below 3:1.
- To compare looks like for like: `node scripts/look-shots.cjs <id|none> <folder>` takes the same nineteen pictures
  of any of them. `VX_LOOK=<id>` rehearses or records a walkthrough on one; `VX_SCHEME=dark` records in dark.
- When the look is confirmed it is folded into `tokens.css` and each part's own sheet and script (process/overview-3.md,
  "What is left"), and this layer goes.
