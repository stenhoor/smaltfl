# Tries: a new version of one part of the overview, in files of its own

A try is a folder `app/tries/<id>/` (letters, digits and hyphens) holding `try.css` and `try.js`. It replaces one or
more parts of the overview (`views/home.js`) without touching the page's own files, so that several versions of a part
can be made at once and pictured side by side. With nothing tried, the page is exactly as it is.

- **Open it:** `index.html?try=<id>` (several: `?try=a,b,c`, loaded in that order; a later try's part wins). Each try's
  `try.css` is loaded after the look's sheet, and its `try.js` after the look's script and before `js/shell.js`, so it
  can register before the first draw. `<html>` carries `data-try="a b c"`.
- **Picture it:** `node scripts/try-shots.cjs <id>[,<id>] <out-dir>` takes the overview's standard pictures (the paused
  morning, four past days, quiet, young, month-end, a hover, five window sizes, phone, and the calendar's weeks and the
  panel cut out at twice the density) and prints each one's visible words, text sizes, weights and anything that
  scrolls sideways. `none` pictures the page as it is. `--palette <id>` adds `?palette=<id>`; `--sources N` the stress
  picture; `--only paused,cell-zoom` a few; `--app <dir>` a scratch copy of `app/` (a try kept out of the repository).
- **Both files must exist,** even if one is empty: a missing one is a 404 the checks count as an error.
- **Tries folded into the look** can no longer be offered and are kept, as made, in `process/tries/overview-4/`: the
  fills (`fill`, `fill-coming`), the joins between the calendar and the panel (`join-none`, `join-echo`, `join-edge`)
  and every theme tried as a try (`pal-*`; the themes are now `process/looks/night/palettes.json`, written by
  `palettes.cjs` into `app/looks/night/palettes.css`). They open only from a scratch copy of `app/` with the folder put
  back under `tries/` (`try-shots.cjs --app DIR`). The tries left here open on the page as it is.
- **The fifth pass's three versions of the open file's column** (`ev-lanes`, `ev-tiles`, `ev-profile`, each a try that
  registers the `evidence` part) are kept, as made and as judged, in `process/tries/overview-5/`; the page's own column,
  `js/parts/evidence.js`, grew from `ev-lanes` with what the judges asked for from the other two. They open the same way, from a scratch copy of `app/` with the folder put back under `tries/`.

## Registering a part

`window.OverviewParts` is an object of functions, one a part. `home.js` reads it at every draw. A function is called
with a context and returns a node (an element, a fragment, or a list of nodes); that node stands **inside** the part's
wrapper in place of the page's own. If it returns `null` (or anything that is not a node), or throws (logged to the
console as `OverviewParts.<name>`), the page draws its own. Keep to what was there before you; never replace the
object:

```js
window.OverviewParts = window.OverviewParts || {};
window.OverviewParts.why = function (ctx) { /* ... */ };
```

| Part | Where it stands (the wrapper stays the page's) | By default |
|---|---|---|
| `cell` | inside each calendar day, `button.ov-day[data-act=day][data-day]` (its classes, label for screen readers, `aria-pressed` and hover card stay), in the month and in the small month before | the numeral, glyph, Today, flag, strip |
| `why` | inside `section.ov-sec[data-part=why]`, under its label "Why" (only on a day that has a cause) | the file, its picture, a sentence |
| `waits` | inside `section.ov-sec[data-part=waits]`, under its label (What waits, What it held back, What went out, or Outputs on an ordinary day) | squares, or a line |
| `extra` | `section.ov-sec.ov-extra[data-part=extra]`, after Why (on an ordinary day after the files) and before what waits | nothing: no section |
| `evidence` | the whole inside of `section.ov-ev[data-part=evidence][data-file]`, the open file's column in the expanded day (`#today-empty/day/2024-03-27/access_reviews`): its head (give the file's name `h3#ov-ev-name`) and everything under it | the page's own part, `js/parts/evidence.js` (js/parts/README.md); a try that registers `evidence` replaces it |
| `foot` | `div.ov-foot[data-part=foot]`, under both cards and as wide as both (in one column, last); drawn again on every selection and draw | nothing: no space taken |
| `cellsHead` | `div.ov-cells-head[data-part=cells-head]`, at the foot of the month's head (after "All four flows · 20 files a day"), over the weekday names; asked again when Calendar and Timeline swap | nothing |
| `cellsFoot` | `div.ov-cells-foot[data-part=cells-foot]`, directly after `.ov-cal` inside the calendar's card, under the grid (a key to the cells' marks); asked again when Calendar and Timeline swap, never in the timeline. The page's own day cell (`js/parts/cell.js`) registers one, the month's key: the month's most telling held day drawn larger with its parts named (USUAL, FOUND, LATE BY, HELD BACK; it does not follow the selected day and stays after a decision), then an entry for every glyph the grid draws at that width and no other (unusual, decided, waits, went out, rule change, sent again, filled, ...: a foot's glyph that gave way in every cell has none) in two short lines, then "All marks" (`button.link[data-act=cells-key]`), which opens the whole key in a popover clear of the key's lines (every glyph with its word, the cell's foot, each kind of thumbnail drawn small from a real day). Where the line runs out the specimen tightens, then an entry gives way (the "how" glyphs, the rarest first, then the flag) and the grid stops drawing that glyph at that width (`data-ct-drop` on `.ov-slot`) | nothing: no wrapper drawn |
| `card` | the inside of a day's hover card (`#k-hovercard`, the page's `Kit.hovercard`, 296 px wide; the page's own day cell sets the width aside so the card is as wide as its picture, and fades the cells the card only partly covers), for a day that has arrived and is not the selected one; a day to come keeps the page's card of what is planned on it | the day, its one word with its glyph; what was off by its short name and "+N" (`cardOf` in `home.js`) |

`foot`, `cellsHead` and `cellsFoot` take room from the calendar, which shares the cards' height: under the night look
both cards end together, so the weeks get shorter. A try that adds them decides what that costs.

## What `ctx` holds

Every part: `h` (the page's element helper: `h('div.my-x', { 'data-x': 1 }, child, 'text')`), `State`, `Kit`, `Charts`,
`App`, `Icons` (the icon set). Use `Kit.icon(name, { size })`, `Kit.state.day(day)`, `Charts.*` as `home.js` does.

- `cell`: `day` (`State.day` of that date), `date`, `month`, `index` (its place in the month), `small` (true in the
  month before's small grid), `ticks` (the day's files with their states: `{ id, name, flow, state, word, tone }`,
  `state` one of `fine` (as usual), `unusual`, `held`, `waiting`, `kept`, `notJudged`, ...; N of them in the stress
  picture), `pieces` (the page's own inside as fresh nodes, to reuse any: `top` (numeral and flag together), `numeral`,
  `flag`, `glyph`, `today`, `strip` (the `span.ov-day-ticks` wrapper), `chart` (the strip's drawing alone); a missing
  one is `null`), `base()` (the whole default inside as a fresh fragment). A day not arrived has no ticks drawn.
- `why`, `waits`, `extra`: `day`, `date`, `waitsNow` (the day waits now: rose is allowed), `cause` (null on a day with
  none: `record` (State's cause: `name`, `kind`, `file`, `subject`, `human`, ...), `file` (`State.file(id, date)`: its
  `rows`, `usual`, `past`, `picture`, `checks`, `found`, ...), `output` (where the cause is a table), `flowName`,
  `picture` (the file's picture data), `said` (its sentence), `tone` (`bad` or `ink`)), `base()`.
  `waits` also: `kind` (`waits`, `held`, `out` or `ordinary`), `label` (the section's label), `outputs`
  (`State.outputs(date)`, the waiting ones marked), `waited` (the day's `waited`, or null), `waitNames()` (the outputs
  that wait, the product's first). `extra`'s `base()` is empty.
- `evidence`: `day`, `date`, `id` (the open file's), `file` (`State.file(id, date)`), `cause` (true where the file is
  the day's cause), `toCause` (a function back to the cause's file, or null), `openFile(id)` (another file's evidence
  in its place), `openDay(d)` (another day with the same file open). Every check of the file: `State.tests(id, date)`; the room each used toward speaking: `State.room(id,
  date)`; its learned tests' numbers: `State.learned(id, date)`.
- Every part's context also has **`expanded`** (true while the day is expanded, and always where the view's room holds
  the month whole and the day in two columns, 1,960 px or more: there the page has no other form): a part may draw
  larger there. And **`openFile`**: the id of the file open in the expanded day's second column (on a day with no
  finding, the closest call's), or null; the page also marks it `aria-current="true"` on `[data-act=calm-file]`.
- `foot`: `day` (the selected day), `date`, `month`, `face` (`day` or `month`), `mode`, `stacked` (one column).
- `cellsHead`: `month`, `mode` (`calendar` or `timeline`), `small` (a phone's room).
- `cellsFoot`: `month`, `mode` (always `calendar`: it is not asked in the timeline), `small` (a phone's room; the page's
  own returns nothing there).
- The page's own `cell` (`js/parts/cell.js`) reads `State.cell(d)` alone: its `lead` for the picture, `off.files.n` for
  "+N", `heldBack.n` for the held count, and for how late the day's own data reached readers `wentOut.lateMinutes` where
  State gives it, else `decided.afterMinutes`, else `wentOut.afterMinutes`. To picture many sources, wrap `State.cell` in
  a walk's `eval` step (raise `off.files.n` and `heldBack.n` on a few days), then press Timeline and Calendar
  (`[data-act=mode-timeline]`, `[data-act=mode-calendar]`) so the calendar is drawn again: `App.refresh()` alone keeps
  the cells it has.
- `card`: `day` (`State.day` of that date), `date`, `cell` (`State.cell(date)`, or null: its `lead` is the day's lead
  finding as facts a picture is drawn from (whose, which check, which kind of picture, its numbers), `off`, `heldBack`,
  `wentOut`, `say` (the day's one word), STATE.md). Return the card's whole inside (a list of nodes is taken as a
  fragment); start it with `div.k-hc-top` as the page's does. Null keeps the page's own card. The card opens beside its
  day (to the right of Monday to Thursday, to the left of Friday to Sunday, its top at the cell's top), so it never
  covers the week above.
- `figure` (not a wrapper: a helper the page asks for its rail's list of the days that needed a look, at 1920): `{ State,
  App, day, cell }`; return `{ name, num }`: the short name of what the day's headline is about and the one figure that
  headline is about, one kind of thing a row (round 5 rulings-4 14): a count as its number and noun (`0 rows`,
  `815 repeats`), a share as how far it stands from its usual in points (`−32 pt`, `+20 pt`; just at its edge, the share
  itself), a learned test as its short name (`told apart`, `whole day`). Never a raw score, never a check's sentence,
  never a fallback picture's figure (Tue Feb 20 once read `0 rows` for a file of 7,847 rows). The page's own day cell
  (`js/parts/cell.js`) gives it from State.cell's lead. A `num` of null leaves the short name alone.

Every number you show comes from `State`, never typed in. A learned test's own figures are in `cause.file.found` (each
finding's `checks` names the check, `cause.file.checks` says which are `learned` and their `state`).

## Styles

- Scope every rule: `[data-try~="<id>"] .<id>-thing { ... }`, with classes prefixed by your id. Never restyle the page's
  own classes outside your scope.
- Tokens only (`app/css/tokens.css` and the look's): colours by role (`--ink`, `--ink-2`, `--muted`, `--action`,
  `--bad` for what waits now and nothing else, `--warn`, `--ok`, `--hair`, `--raise-bg`, `--well`), spacing `--s-*`,
  radii `--r-*`, durations `--d-*` with `--ease`. No colour, size, weight, radius or shadow of your own; no `!important`.
- Text sizes 11 px (short uppercase labels only, as the look sets them: `font-family: var(--lk-label); font-size: 11px;
  font-weight: 500; letter-spacing: .06em; text-transform: uppercase`; there is no token for it), `--t-12`, `--t-13`, `--t-15`, `--t-17`, `--t-20`,
  `--t-24`, `--t-32`; weights 400, 500, 600. `try-shots.cjs` prints the sizes and weights each picture uses.
- Light and dark both: write colours as tokens and both follow. Phone first; wider with `@container ov (min-width: …)`.
- Every status a glyph and a word, never colour alone; text 4.5:1, marks 3:1; nothing loops or blinks.

## A worked example

A try `key` that puts a one-line key over the weekday names and writes the count of files that were off in each cell
(keeping the numeral and glyph). `app/tries/key/try.js`:

```js
(function (root) {
  'use strict';
  const P = root.OverviewParts = root.OverviewParts || {};
  P.cellsHead = function (ctx) {
    if (ctx.mode !== 'calendar') return null;
    return ctx.h('p.key-line', null, ctx.Kit.icon('s-unusual', { size: 12 }), ' unusual  ',
      ctx.Kit.icon('s-paused', { size: 12 }), ' waits');
  };
  P.cell = function (ctx) {
    const off = ctx.ticks.filter((t) => t.state !== 'fine').length;
    return [ctx.pieces.top, ctx.pieces.glyph, ctx.pieces.today,
      off ? ctx.h('span.key-off.num', null, off + ' of ' + ctx.ticks.length) : null];
  };
})(window);
```

`app/tries/key/try.css`:

```css
[data-try~="key"] .key-line { display: flex; align-items: center; gap: var(--s-1); font-size: var(--t-12); color: var(--muted); }
[data-try~="key"] .key-off { margin-top: auto; font-size: var(--t-12); color: var(--ink-2); }
```

Then `node scripts/try-shots.cjs key <out-dir> --only paused,cell-zoom` and look at the pictures.
