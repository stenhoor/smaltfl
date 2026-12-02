# The drawings: `charts.js` and `charts.css`

`window.Charts` draws every shared picture of the prototype. `app/charts.html` shows each one on real data, with the
`State` call that fed it written under it: open it beside this file. Read [BRIEF.md](BRIEF.md),
[DIRECTION.md](DIRECTION.md) §5 and [STATE.md](STATE.md) first.

Load `css/tokens.css`, then `css/charts.css`; `js/data.js`, `js/icons.js`, `js/core.js`, `js/state.js`, then
`js/charts.js`. It needs nothing of the kit.

## 1. One call, one element

```js
const el = Charts.usual(State.file('access_reviews'), { size: 'hero' });
host.append(el);
```

| | |
|---|---|
| `Charts.<name>(data, opts)` | Returns a `div.ch.ch-<name>` that **fills its container's width**. Inside is an SVG drawn in real pixels for that width (hairlines on half pixels), drawn again when the width changes. Its height is its own (a size preset, or `opts.height`). `seven` has a set width instead |
| `el.update(data, opts)` | Other data, or the same with other options (`el.update(undefined, { selected: d })`), in place |
| `el.focus(key)` | Light one mark from outside: a day, a file's id, a row's key. `el.focus(null)` puts it out. This is how two pieces light each other up. Called with no argument it is the page's own `focus()` |
| `el.redraw()` | Draw again as it is. The frame does it itself for a new width and when the fonts arrive |
| `opts.onHover(key or null)` | Called while a mark is pointed at or reached by the arrow keys, and with `null` when left |
| `opts.keys` | `false` takes a chart that has arrow keys (`line`, `tried`, the bar a day) out of the tab order; `true` puts a `strip` of ticks in |

Each element has `role="img"` and an `aria-label` built from its data as a sentence ("Access reviews, Wed Mar 27: 0
rows · lower than all of the last 28 days; usual 1,433 to 1,437."). `rank` and `rail` hold real buttons, so they are
`role="group"` with the same kind of label. It is for a reader who cannot see the picture: say the conclusion too.

**A view gives a drawing a width, never a height.** In a flex row give its parent a width or `flex: 1`. Take the data
from `State` when you draw: a drawing keeps what it was given, and redraws only when you call `update`.

## 2. Colour, and the ground

Nothing in `charts.js` names a colour. Marks carry classes of `charts.css`, which reads the `--chart-*` and role tokens.

- **Data is ink at a strength.** No action blue on a mark, no green anywhere.
- **Rose only on what waits now.** A drawing takes that from `State`'s own `tone`: a strip's entry, a tick or a file
  reads `bad` only while its day still waits, and `ok` once the day is decided (it stays `state: 'held'`). So a held
  day decided last week is ink, and the day that waits is rose whether or not it is today. Amber is for unusual.
- **Never colour alone.** A paused mark is two strokes (the pause mark) wherever there is room; an unusual bar has a
  cap; a filled value is hatched; a day kept back is outlined over a soft fill. Every mark has a readout.
- `Charts.tone(file)` gives the tone of a file's mark from `State.file(id, d)`: `'bad'`, `'warn'`, `'ink'` (held, and
  decided since) or `''`. Pass it as `opts.tone` to `mix` and `range`, which only see numbers.
- **The ground.** Dots carry a ring in the colour of what they stand on: the kit's `--k-ground` (a `.k-card`, the
  panel and a sheet set it), else `--surface`. On a ground of your own, set `--ch-ground` on it or on anything around
  the drawing: `.my-card { --ch-ground: var(--raise-bg); }`.

The readout is one small floating element for the whole page (`.ch-tip`, on the toast layer, so it shows over a sheet).
On a phone a tap shows it; a tap elsewhere or a scroll puts it out (a mark the keyboard holds stays lit).

## 3. Which drawing, when

| The question | Draw | Data |
|---|---|---|
| Is this file's count off today? | `usual` | `State.file(id, d)` |
| What is wrong with this file, count or mix? | `picture` (picks `usual` or `mix`) | `State.file(id, d)` |
| Which values moved? | `mix` | `State.file(id, d).values[k]` |
| How has the score, or coverage, moved? | `line`; beside a figure, `spark` | `State.score(ym)`; `State.kpis(ym)[2].series` |
| Which days of this file, flow or output were off? | `strip` | `State.files(d, ym)[i].strip`, `State.flows(d, ym)[i].strip`, `State.output(id).strip` |
| A month for a leader, a bar a day | `strip` with `as: 'bars'` | `State.status(ym).bars` |
| Which file was off, in a calendar cell | `ticks` | `State.month(ym).days[i].ticks` |
| How many outputs wait, and which | `squares` | `State.outputs(d)` |
| A share against its limit, or its usual | `range` | a rule's numbers and a value's share (§4) |
| What would a new limit have paused? | `tried` | `State.tryRule(...)` |
| What do readers get under this choice? | `seven` | `Charts.sevenDays(State.file(id, d), choice)` |
| Does this join match? | `match` | `State.build.join(...)` |
| Which segment or unit is lowest? | `rank` | `State.segments()` |
| Every day of the record, to move between | `rail` | two months of `State.month(ym).days` |

## 4. The drawings

### `Charts.usual(file, { size, caption, tone, height })`

The day against the days before, the hero drawing of a file. `file` is `State.file(id, d)`: it reads `rows`, `past`
(`days`, `rows`), `usual` (`[low, high]`), `state`, `tone`, `day.outcome`, `date`, `label`, `name`, `said`, `where`,
`usualSaid`, `word`, `fixed`.

Each of the days before is a soft bump (a Gaussian whose width is Silverman's rule for those days, never under a third
of a row); the bumps are summed. The usual range is darker, in the shape and on the axis. The day is a line with a dot
on the baseline, labelled with its rows and its day: a hairline in ink on a quiet day, two pixels in its tone otherwise.

| `size` | Height | Carries |
|---|---|---|
| `'hero'` (default) | 120 | the day's label, three to five round ticks, "usual 1,433–1,437" under the darker stretch (`caption: false` drops it) |
| `'card'` | 64 | the day's label, two or three ticks |
| `'mini'` | 24 | no labels: for a row. Its readout still says the rest |

**The scale is fitted to the days before, not to zero.** It is a scale of positions, so nothing is exaggerated by
that, and it is the only way the shape can be read: 1,432 to 1,438 on an axis from 0 is two pixels wide.

**A day far outside stands beyond a break.** Where the day lies more than three and a half times the spread of the
days before away from them, it gets a short stretch of axis of its own, with its own number under it, and the axis
between is cut with two slanted strokes. The scale stays true on each side of the cut and the cut is drawn as a cut;
its readout says so. The other choices were worse: one linear axis from 0 to 1,500 turns the shape into a needle, and
a fat bump on that axis claims a spread of ±45 rows where it is ±3. A **day before** that stood far out (the empty EDR
file of Sat Mar 23, in the past of the days after it) is set apart the same way, as a small dot, so one bad day does
not flatten the shape of a month.

**The marks every picture of a day wears (round 5 ruling 1).** The hero and the card draw the day as a ring holding
its state's glyph (pause bars while its day waits, the ticked box once decided, the triangle where unusual, a dot as
usual; `opts.ring` names it, else the file's own state) on a stem from its value on the axis, so it has the shape's
height; the mini keeps a line and a dot. The hero draws the usual as **a thin band on the axis** (7 px under the
baseline, the data ink at 3:1 in both schemes, named under it "usual 1,433–1,441"; a usual of one value, TLS's 815 on
Thu Mar 21, at least 3 px wide) and tints the shape's own stretch between the usual's edges: **nothing filled stands over
the curve** (round 5, rulings-3 ruling 7; it was a rectangle half the plot's height, read as one more histogram bar).
Where the day stands outside its usual, **the gap is a bracket on the axis from the usual's near edge to the day**, with
its number and what its far end is ("−1,433 to usual" on Wed Mar 27): the picture's reference is the usual, so the gap is
measured from it (the rows over time beside it measure the fall from the day before, "−1,438"). The number stands in the
empty stretch between the day and the shape. The axis's numbers stand under the band. The scale holds the usual where it is near the days (it ran out of the picture on Sat
Feb 3), never so far that the shape becomes a sliver. **A young month** (`past.few`, fewer than seven days before) draws
its days as dots on the axis, stacked where two would touch, never a shape. `opts.guess` is the width a caller knows the
drawing will have, for its first paint.

**One drawing, two callers.** Why's Spread (`parts/why.js` `drawSpread`) is `Charts.usual(file, { size: 'hero', height,
tone, ring })`: the same picture as the file's docked panel (`panel.js`, the other views), the hover card's `card` and
the quiet morning's hero, never a copy of it.

**Words in place of a picture**, where a shape would say nothing: every day before the same as the day ("245 rows ·
the same on all 28 days before", `file.where`); no day before ("498 rows · no earlier day to compare with"); a fixed
file; no rows yet (`file.word`: "To come"). Each has a small mark of its own in one slot, so a list of them lines up.
Every day before the same and the day different draws one spike and the day. `onHover` keys: `'day'` (its dot is
ringed), `'v:1434'` (a value the days before took: a rule, a dot, and the readout counts them), `'off:0'`, `'break'`.

### `Charts.picture(file, opts)`

The one picture that says what is wrong with a file: `usual`, or `mix` of the column `State.file(id, d).picture` names
(with `tone` set). `opts` go to whichever it draws. Use it in a hover card and at the head of the panel's summary.

### `Charts.line(score, { size, measure, band, notes, minSpan, label, height, onHover })`

A measure over days, on a real axis. `score` is `State.score(ym)`: `series` (`d`, `score`, `coverage`, `toCome`; null
where a day has no value), `noScore` and `noScoreWhy`, `notes`, `cuts`, `adjusted`, `month`.

- `measure`: `'score'` (default) or `'coverage'`. `size`: `'panel'` (200 high, for about 320 wide) or `'wide'` (220).
- **y:** two to four gridlines on round numbers, labelled at the left. The span is never under `minSpan` (1 point),
  so a steady measure reads steady. **x:** a tick each Monday; the first and last day named, the Mondays numbered
  where they fit.
- **The band** is the range the month before kept to, named at its edge ("February’s range"). `State.score(ym).band`
  is the month's own range, so the drawing asks `State.score` for the month before, for the measure drawn. Pass
  `band: { low, high, label }` to say it yourself, `band: false` for none. The record's first month has none.
- The line is 1.5 px ink with its last point marked and labelled; the low is labelled under it. A day with no value
  is a gap. A day that has arrived and has no value is a **hollow point** at the value that still stands, rose while
  it waits (`noScoreWhy[].kind === 'waits'`).
- **A cut** (`cuts`, for the measure drawn) breaks the line at its day: a dotted rule under a small flag, and on that
  rule **the step itself**, a measure line from where the line would have stood (`adjusted`) to where it stands, with
  its figure beside it ("−8.3"). `adjusted` runs on dashed from the day before, named "step taken out" on the side the
  step did not go. Where the two levels are not both known, the figure leads the change's title instead.
- **Notes** stand along the top: an event as a thin bar over its days, a rule change as a diamond (hollow while
  `coming`), each with its title. **No mark without its title, and no title half said:** a title is written whole, or
  its note is left to the readout of its day. The one exception is the change that cut the measure drawn. The chart
  is about it, so its flag always stands, its title has the first claim on the room, and it is cut short (at a word)
  only where the whole width will not hold it. After it come a change still to come, what was going on, then the
  other changes, the later first; a title that finds no place may take the place of a mark that matters less. On
  the marks' row a title follows its mark; `'wide'` has a second row above, where a title stands over its mark;
  `'panel'` has the one row. `notes: 'all'` draws every mark, titled or not; `false` none but a cut's flag and step.
- `el.focus(d)` draws a hairline rule (it breaks around a label in its way), a dot on the line and "Mon 18 · 93.0" on
  the axis. `onHover(d)` is the day.

```js
const line = Charts.line(State.score(ym), { size: 'panel', onHover: (d) => App.set('hover:day', d) });
App.watch('hover:day', (d) => line.focus(d));
```

### `Charts.spark(values, { key, band, label, digits, height, trim })`

About 120 × 28: a line with a soft area and its last point marked, no axis. `values` are numbers and nulls, or
objects with `d` and a value under `key` (default `'score'`): `State.kpis(ym)[2].series`, or `State.score(ym).series`
with `key: 'coverage'`. Days to come at the end are left off (`trim: false` keeps them). `band: { low, high }` is a soft
bar behind. Its label says the first, last, low and high; `label` names the measure in it.

### `Charts.strip(days, { height, gap, today, labels, as, bar, onHover })`

A mark a day. `days` is a strip of `State`, `[{ d, dom, state, word, tone, isToday }]`, or a list of days with
`outcome` (`State.month(ym).days`, `State.status(ym).bars`).

| The entry | Tick | Bar (`as: 'bars'`) |
|---|---|---|
| fine, normal | quiet, a third high | soft |
| unusual | amber, three quarters | soft with an amber cap |
| held or refused with `tone: 'bad'`; a day's `outcome: 'waiting'` | rose, full, two strokes where the pitch is 8 px | rose, two strokes |
| held with any other tone; a day decided | ink, full | ink |
| an output that waits now (`waiting`, `bad`) | rose, full, thin | rose |
| waited on another, in the past | ink at half strength, over half | soft |
| kept; not judged | ink, three quarters; a small ring | an outline; a dashed outline |
| to come; not arrived | a faint dot | a faint outline; a dot |

- Ticks: `height` 8 to 32 (16). They spread over the width; `gap` sets the space between them instead and packs them
  left. `today: false` drops the caret under today (do that for all rows of a list but one); `today: '2024-03-27'`
  names the day. `labels: true` names the first and last day under it, where both fit.
- `as: 'bars'`: a bar a day up to `bar` px wide (14), rounded all round (it stands on no baseline), two pixels apart,
  four more between weeks, weekday initials under it (the Mondays only where the bars stand close), today's in ink
  over a caret. `height` 16 to 48 (32). It takes the keyboard: arrow keys, Home, End.
- `el.focus(d)`, `onHover(d)`. The readout names the day, its word and, for a day's own entry, its cause and what
  was done.

### `Charts.ticks(files, { width, height })`

The calendar cell's strip: one 2 px tick a file, each file at the same place on every day, a wider gap between flows.
`files` is `State.month(ym).days[i].ticks` (20 entries with `state` and `tone`), or `State.files(d)`; fixed and awaited
files are left out. It is drawn 84 px wide (`width` sets that), or closer where its cell is narrower, from the left;
14 high. The file that was off stands full height in its tone; a day to come draws nothing. `el.focus(fileId)` lights
that file's tick in every cell you call it on; `onHover(fileId)`; pointing names the file.

### `Charts.squares(outputs, { cols, size, noun })`

Outputs as small squares, each at its own place. `outputs` is `State.outputs(d)` (it reads `list`: `id`, `name`,
`state`, `word`), or the plain `{ of, n, names }`, where the ones that wait come last: `State.day(d).waited` (its
`outputs` name them in plain words) or `State.verdict().waits` (its `names` are table ids). Those that wait are ringed
in rose on a wash; kept back is an outline; a day to come is faint outlines. `cols` is 20 from 150 px wide, else 10.
`el.focus(id)`, `onHover(id)`.

### `Charts.mix(column, { tone, max, labels })`

A change of mix. `column` is one of `State.file(id, d).values` (or its `values` list): each value's `label`, `n`,
`share`, `shareSaid`, `usual` (`[low, high]`, or one share), `usualSaid`, `off`, `judge`. For each value two bars on
one scale: the day's (ink, in `tone` where the value is `off`), and its usual to the middle of the range with the
range as a bracket; "53%" at the end of the one, "usually 33.2–33.3%" at the other. Sorted by how far the day stands
outside; `max` (5) are shown, then "+3 more". Labels stand beside the bars where they fit in a third of the width,
else above (`labels: 'beside' | 'above'` forces one).

### `Charts.range({ value, low, high, limit, limitNew, unit, labels }, { tone, max, height })`

A share against its band: a track from 0 to a round maximum (named at its end; `max` sets it), the band as a soft bar,
the value a dot labelled above, the limit a labelled tick. With `limitNew` a second tick, and the stretch between the
two hatched. With no limit the band is named under it ("usual 94–97%"). `unit` is a share unless given (`''` for a
count). `labels`: `{ value, limit, limitNew, band }` replace what it would write.

```js
const f = State.file('waf'), r = f.rules.find((x) => x.id === 'waf/status/band=fail');
const v = f.values.find((c) => c.column === r.column).values.find((x) => x.value === r.values[0]);
Charts.range({ value: v.share, low: r.numbers.low, high: r.numbers.high, limit: r.numbers.high,
  limitNew: r.coming && r.coming.numbers.high,
  labels: r.coming && { limitNew: fmt.pct(r.coming.numbers.high) + ' from ' + fmt.wd(r.coming.from) } });
```

### `Charts.tried(trial, { height })`

A rule tried on the days recorded. `trial` is `State.tryRule({ file, rule, value, days })`: `days` (`d`, `label`, `n`,
`of`, `share`, `was`, `now`), `was.high`, `now.high`, `most`, `said`. A bar a day on an axis from 0; the limit as it is
("15% now") a line, the limit tried ("10% tried") a dashed line, both named at the right; a day the tried limit would
have paused is ink under the pause mark (outlined where only the old limit would have; one stroke of it where the
days stand close); a day named under every few bars; the highest day said where it stands ("4.0% · Thu 21"). Its
label is `trial.said`. Arrow keys; `onHover(d)`.

### `Charts.seven(days, { which, width, height })` and `Charts.sevenDays(file, choice)`

What readers get under a choice: seven bars 8 px wide, the six days before and this day, on a scale from 0. `days` is
`[{ d, value, kind, isToday }]` with `kind`:

| `kind` | Drawn |
|---|---|
| `'real'` | a bar: the days before at half strength, the day in ink. A value of 0 is a flat mark on the baseline |
| `'kept'` | the bar before, again: its soft fill under an outline, tied to it by a line; never an empty frame. `value` may be left out |
| `'filled'` | a hatched bar |
| `'missing'` | three dots on the baseline and nothing above them |

The day's bar is named under it: `which`, else "today" where `isToday`, else its day ("Mon 11").
`Charts.sevenDays(State.file(id, d), choice)` builds the list for one of `State.day(d).choices`: the last six of
`file.past` as real, then the day as `kept` for `keep`, `filled` for `fill`, `missing` for `wait`, else real, with the
choice's `rows`. (`past` holds each day as it first arrived, not as readers finally got it.)

```js
State.day(d).choices.map((c) => Charts.seven(Charts.sevenDays(State.file(day.sheet.file, d), c)));
```

### `Charts.match(join)`

`join` is `State.build.join({ left, right, on })`: `left` and `right` (`name`, `rows`), `matched`, `unmatched` by file
id (or `onlyLeft`, `onlyRight`), `said`. Each side a bar on one scale; the rows that match are ink and joined by a
band with its figure; the rest stands apart as an outline with its own. Where `matched` is null the two sides are
drawn and no band: show the kit's *Illustration* mark beside it with `join.why`.

### `Charts.rank(rows, { group, onPick, rowHeight, digits })`

A ranked dot plot. `rows` is `State.segments()` (it reads `segments` and `group`), or a list of `{ id, name, score,
change }` with `group: { label, value }` in the options (a segment's `units`). A row a name; a dot on one axis with
round gridlines; the group's value a labelled line ("Group 93.8"); the change (`change.delta`) a tail from where the
dot stood; the value and the change at the right. The lowest row is told by weight. Rows are drawn in the order given.
With `onPick(row)` each row is a button (`[data-act="pick"][data-key]`, 32 px high, 40 on a phone).
`el.focus(key)`, `onHover(key)`: a row's `id`, else its `name`.

### `Charts.rail(days, { selected, onSelect, notes })`

Every day of the record as a bar, for the Pipeline's foot. `days` is
`State.month('2024-02').days.concat(State.month('2024-03').days)`. Quiet for a day that went out; taller with an amber
cap for unusual; taller and hollow for a day that needed someone; the pause mark in rose for a day that waits now;
an outline for a day to come. Each month is named under its first day, the Mondays numbered. An event (`events`) is a
thin bar over its days and a rule change (`changes` with `role: 'from'`) a diamond on its day, hollow while `coming`,
each with its title, whole or not at all, as on `line`: first a change still to come (the one title that may be cut
short), then what was going on, then the changes in force. Two rows of titles from 520 px wide, and at any width
while a change is coming or something is going on today. Today has a flag: it steps aside for an event or a coming
change beside it, and moves to the row above where one shares its day. `selected` is ringed; no title runs through
the ring. Each day is a button (`[data-act="day"][data-d]`): a click or Enter calls `onSelect(d)` for a day that has
arrived; the arrow keys, Home, End, Page Up and Page Down move from the day that has the focus. Redraw the selection
with `el.update(undefined, { selected: d })`. `notes: 'all'` draws every mark, titled or not.

## 5. Motion

A line is wiped in from the left once (400 ms) with its points, labels and steps; bars rise once (250 ms). Only the
first time a drawing is on the page, never on a redraw, not at all under `prefers-reduced-motion`. Nothing else moves.

## 6. The drawings' own words

Everything else on a drawing is `State`'s. These few are the scale's: "rows", "usual", "usually", "today", "Today",
"matched", "unmatched", "now", "tried", "step taken out", "Group", "+3 more", "No value yet", "no earlier day to compare
with", "a fixed file", "The axis is cut here".

## 7. What the drawings ask of `State` themselves

Two things, so that the plain call is right: `Charts.line` asks `State.score` for the month before (its band), and
`Charts.ticks` asks `State.files` which flow a file is of where its entries do not say. Never on a redraw.

## 8. Checked

`app/charts.html` at 390, 820, 1180 and 1440 wide, light and dark, at scale 1 and 2: no page error, nothing sideways.
Every drawing on every file of every scenario for every day of the record, at several widths (about 40,000 drawings):
none threw, no number that was not one, no label out of its drawing or into another. `line` and `rail` at every 20 px
from 280 to 1,400: no title over a mark, the flag or the ring, and never more than the one title cut short.
