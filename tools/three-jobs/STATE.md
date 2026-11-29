# The prototype's runtime and state: `core.js` and `state.js`

Two plain scripts under `app/js/` that every view is built on. Neither makes markup, styles or icons.

- **`core.js`** is `window.App`: element helpers, formatters, a registry, navigation with the back button, toasts.
- **`state.js`** is `window.State`: every fact a view shows, from `window.DATA` ([DATA.md](DATA.md)) and what has
  happened in this session. It never touches the page and never invents a number.

Load them in this order: `data.js`, `core.js`, `state.js`, then the views, then one call of `App.start(hosts)`.
The page needs `<meta charset="utf-8">`: the data and both scripts hold real quotation marks and dashes.

In Node: `const App = require('./app/js/core.js'), State = require('./app/js/state.js'); State.load(DATA)`.
(`app/js/package.json` only tells Node these two are CommonJS; the page never loads it.)

Checked by `node tools/three-jobs/scripts/state-test.cjs`: the eleven journeys of the brief, one line each (§7).

## 1. `App`: the runtime

### Elements, words, numbers

| | |
|---|---|
| `App.h(tag, attrs?, ...children)` | An element. `h('button.btn.primary', { onclick, 'aria-label': 'Decide' }, icon, 'Decide')`. The tag may carry an id and classes (`'div#main.card'`). `attrs`: `class` (text, list, or `{ name: true }`), `style` (text, or an object: custom properties too), `dataset`, `text`, `html` (your own markup only, never data), `on<event>`, anything else an attribute (`true` writes it bare; `false`, `null` leave it out). Children: text, numbers, elements, lists; `null` and `false` are skipped |
| `App.svg(tag, attrs?, ...children)` | The same, for SVG |
| `App.add(el, ...children)`, `App.put(el, ...children)` | Append, or replace what `el` held, taking children as `h` does (the page's own `el.append(list)` writes a list out as text) |
| `App.fmt` | `n(1438)` "1,438" · `n1(93.8)` · `pct(0.64)` "64%", `pct(0.074)` "7.4%" · `pctRange(.942, .974)` "94–97%" · `range(1433, 1437)` "1,433–1,437" · `signed(-0.2)` "−0.2" · `signedN(-27)` "−27" · `day(d)` "Wed Mar 27" · `dayShort` "Mar 27" · `wd` "Wed 27" · `weekday` · `month('2024-03')` "March 2024" · `monthName` · `time(moment)` "05:25" · `timeUTC` · `moment` "Wed Mar 27, 05:25" · `span(minutes)` "3 h 5 min", "5 days" · `spanShort` "3 h" · `plural(5, 'day')` · `list(['a','b','c'])` "a, b and c" · `bytes(2143)` "2.1 kB" |
| `App.date` | Days as text, all UTC: `of(moment)`, `add(day, n)`, `diff(a, b)`, `dow(day)` (0 is Sunday), `month(day)`, `days('2024-03')`, `minutes(from, to)` |

### The page's own state, and events

- `App.get(key)`, `App.set(key, value)`, `App.watch(key, fn(value, was))`: what is hovered, selected, the theme. Never the
  data. Cross-highlighting is this: `App.set('hover:day', d)` in one view, `App.watch('hover:day', …)` in another.
- `App.on(event, fn)` (returns the function that stops it), `App.off(event, fn)`, `App.emit(event, data)`.
  The runtime's own events: `route` `{ view, params, from }`, `panel` (the subject, or null), `sheet` (`{ name, params }`, or
  null), `toast`, `toast:gone`, `scenario` `{ name }`, `refresh` `{ changes }`, `error` `{ where, error }`.
- A subscription made inside `mount`, `update` or `render` is dropped for you when that piece leaves the page.

### The registry: no file edits another

| | |
|---|---|
| `App.view(name, { title, icon, mount(el, params), update?(params, change), unmount?() })` | A view. `mount` draws into `el`. Where there is an `update`, it is called instead of a fresh mount when only the params or the data changed. `App.view(name)` returns it; `App.views()` lists them in the order registered |
| `App.panel(kind, { render(el, subject), unmount?() })` | What the side panel shows for a kind of subject: `file`, `step`, `output`, `flow`, `day` |
| `App.sheet(name, { render(el, params, close), update?(params, change), unmount?() })` | An overlay, such as `decide`. `close(result)` closes it |
| `App.answer({ id, match(question), title, render(el, question) })` | An answer of the command bar. `match` returns false, true, or 0 to 1 for how well it fits. `App.ask(question)` gives the matches, the best first: `[{ id, title, score, render(el) }]` |
| `App.command({ id, title, hint, keys, run(), when?() })` | Something the command bar can do. `keys` is one chord (`'Ctrl K'`, `'G'`, `'/'`); Ctrl also means Cmd. `App.commands(text?)` lists those on offer whose title or hint has every word; `App.run(id)` |

A view registered after `App.start` is drawn at once if it is the one on screen. A view nobody registered leaves its
host empty with `data-missing`.

### Navigation

Where the page is lives in memory: `{ view, params, panel, sheet }`. Each step is also a step of the browser's history
(`pushState` with no address), so the back and forward buttons walk it. **The address only ever carries
`#scenario-name`.**

| | |
|---|---|
| `App.go(view, params?, { replace?, panel? })` | Go to a view. Closes the panel and any sheet. One step of Back. `panel` opens a subject with it, in the same step |
| `App.back()` | One step back; false where there is none |
| `App.route()` | `{ view, params, panel, sheet }` |
| `App.openPanel(subject, { push? })` | `subject` is `{ kind, id, date?, … }`, plain data. The first subject is a step of Back; another while the panel is open takes its place, so Back closes the panel. `push` makes it a step of its own |
| `App.closePanel()` | |
| `App.openSheet(name, params?)` | One step of Back. Returns a promise of what the sheet closed with (nothing if dismissed) |
| `App.closeSheet(result?)` | |
| `App.toast(text, { undo?, ms? })` | Says something happened; leaves by itself (6 s, 8 s with an undo). `App.toasts()`, `App.dismissToast(id)` |
| `App.refresh(change?)` | Draw what is on screen again: the view (its `update`, or a fresh mount), the open panel, a sheet that has an `update`. `App.start` wires it to `State`'s changes, so **a view needs no listener to follow the data**. It runs once, just after the code that changed the data returns |
| `App.scenario()`, `App.setScenario(name)` | The scenario the address names; start another (the address takes its name) |

### `App.start({ view, panel, sheet, toasts, home })`: once, by the shell

Each host is an element the shell made; any may be missing. `home` is the view a scenario opens on (`'overview'`).
From then on the runtime: reads the scenario from the address and starts `State` on it; mounts the first view; redraws
on every change of `State`; follows the back button; starts again when the address names another scenario (or
`State.start` is called); closes the sheet, else the panel, on Escape; runs a command on its keys; moves focus to the
sheet's `[autofocus]` element and gives it back.

What the hosts carry, for the shell's styles: the view host `data-view="<name>"` (and `data-error` if its mount threw,
`data-missing` if nobody registered it); the panel host `data-open` and `data-kind`; the sheet host `data-open` and
`data-sheet`. A closed panel or sheet keeps its content for 150 ms so it can leave. A toast is
`<div class="toast" role="status" data-id><span class="toast-text"></span><button class="toast-undo">Undo</button></div>`,
with `data-leaving` for its last 150 ms.

## 2. `State`: how it thinks

A scenario fixes **now**. Everything in the record has a time, so the engine reads the record **as it was known at
that time**: days after today are still to come, a day decided later is still paused. What the session does is laid
over the record and takes the place of the record's own later step where it does the same job (your fill at 08:00
replaces the security lead's at 08:30). `State.advance()` moves now to the next recorded thing.

Conventions, everywhere:

- A day is `'2024-03-27'`; a moment is ISO, UTC; a person is `{ id, name, role }` (`owner`, `ciso`).
- **A day's outcome** is the data's key, with words beside it: `outcome` (`normal`, `unusual`, `unjudged`, `waiting`,
  `decided`, `kept`, `notArrived`, `toCome`), `how` for a decided day (`asis`, `fill`, `accepted`, `corrected`,
  `restated`), `word` (Normal, Unusual, Not judged, **Paused**, Decided, Not published, Not arrived, To come), `mark`
  (the short word under a day's mark: Filled, As is, New level, Corrected, Restated, Paused; none on a normal day), `said`
  (a sentence), `tone` (a hint for colour: `bad` paused, `warn` unusual, `ok` decided, `muted`, or none: a normal day
  takes no status colour).
- **A file's, flow's, node's or output's state on a day**: `fine`, `unusual`, `held` (its check held the day), `waiting`
  (kept back, waits), `kept`, `refused`, `notJudged`, `toCome`, `notArrived`, with `word` and `tone`.
- **`illustration: true`, with `why`**, on any part the data cannot support (§6). A number there is `null`, or is real
  for another day that `why` names. Label it.
- An act returns `{ ok: true, …, entry, undoToken, toast }` or `{ ok: false, why }`. `why` is a sentence for the person.
  `toast` is a sentence ready for `App.toast`; `entry` is what went into the record.
- Selectors return fresh plain objects. Changing one changes nothing.

### The session

| | |
|---|---|
| `State.load(DATA)` | Give it the data (Node). In the page `window.DATA` is taken at first use |
| `State.start(name)` | Start a scenario (unknown: `today-empty`). The session begins again. Emits `{ type: 'start', scenario }` |
| `State.scenarios()`, `State.scenario()` | `{ id, title, said, today, now, journeys }` |
| `State.now()` | The clock |
| `State.today()` | For the header: `{ d, label, wd, short, now, time, clock: 'Wed Mar 27, 05:40 UTC', month, scenario, who, outcome, word, tone, said, arrived, nothing }`. `month` is the month the page opens on |
| `State.who()`, `State.people()`, `State.actAs(id)` | The person acting (the Owner at first), with what they `may` decide |
| `State.later()` | What is still to come in the record, in order: `[{ id, at, when, kind, day, text, said, why, quiet }]`. `said` is "The backup team sends Monday’s file again · Wed Mar 13, 03:10"; `why` is the record's own reason, verbatim; `quiet` marks a day that arrives and goes out on its own |
| `State.advance()` | Make the next thing happen. Quiet days on the way happen too, so one call brings the next thing worth a look. `{ step: true }` plays exactly one item; `{ to: id }` plays through that item. Returns `{ ok, happened: [...], now, today, undoToken }`, or null when nothing is left |
| `State.undo(token?)` | Take back the last act or advance (a token only while nothing has happened since) |
| `State.on('change', fn)` | Every act and advance: `{ type, … }`. `type` is `start`, `advance`, `decide`, `changeRule`, `addFlow`, `removeFlow`, `actAs`, `undo`, `build` |
| `State.diverged()` | Where the session left the record's path, in sentences. Empty on the journeys as walked |

### Selectors

`d` defaults to today, `ym` to the month the page opens on.

| | Returns |
|---|---|
| `State.verdict()` | The landing page's one line. `{ state, word, tone, paused, day: { d, label, isToday }, headline, cause: { file, name, flow, flowName, said, human }, reason, waits: { n, of, names, since, minutes, waited, said }, readers: { day, label, said }, readersSaid, action: { label: 'Decide', sheet: 'decide', params: { date } }, decided, going: [events], coming: [changes], alsoWaiting, today, line }`. It is about today when today needs someone, else the oldest day that still waits, else today. `waits` and `action` are null where nothing waits |
| `State.waiting()` | The days that wait for a decision, the oldest first: `[{ d, label, since, minutes, waited: 'Waiting 5 days', file, name, human, outputs, of }]` |
| `State.readers()` | The latest day published: `{ day, label, said }` |
| `State.kpis(ym?)` | Three figures: `auto` (went out on their own: `value`, `of`, `parts`, `days`), `paused` (needed a decision: `value`, `parts: { decided, waiting, kept }`, `how`, `days`), `score` (`value`, `change`, `since`, `series`, `low`, `high`) |
| `State.months()` | Each month as a card: `{ month, name, counts, how, waits, card: { said, more, waits, score }, headline, complete, current }` |
| `State.month(ym?)` | The calendar. `days`: every day of the month, each `{ d, dom, wd, label, isToday, toCome, outcome, how, word, mark, tone, said, needs, holds, cause: { file, name, human, said }, files, events, changes, results, score, versions, done, named }`. Then `lead` (empty cells before day 1, weeks from Monday), `counts`, `how`, `waits`, `headline`, `against` and `way` (beside the month before), `before`, `card`, `notes` (each day that did not go out on its own: `what`, and `done`: what was done, every decision in turn as one line (`text`) and as `steps`, who decided last (`by`) and `why`, and `after`: how long what it held back waited before it first went out) |
| `State.needed(ym?)` | The days that needed a look, the newest first: `[{ d, label, outcome, how, word, mark, tone, cause, file, name, files, done, needs }]` |
| `State.day(d?)` | A day's story: its outcome; `cause`; `held` and `unusual` (each finding: `of`, `name`, `kind`, `on`, `flow`, `said`, `by`, `checks`, `numbers`); `waited` (`n`, `of`, `others`, `names`, `outputs`, `state`: waiting, kept or released, `said`); `readers` (the day readers had meanwhile); `timeline` (each `{ at, time, when, kind, tone, text, app, who, after, afterMinutes, why, session }`: `text` has names where the app's `app` sentence has ids); `versions` (`v`, `is`, `at`, `file`, `rows`, `why`, `decided`, `published`, `went`) and `got`; `choices` and `recommended`; `score`; `events`, `changes`; `done` |
| `State.files(d?, ym?)` | Every file: `{ id, name, flow, flowName, level, kind, one, noun, key, control, controlName, exported, fills, builds, state, word, tone, rows, usual: [low, high], strip }`. `strip` (with `ym`) is a mark a day: `[{ d, dom, state, word, tone, isToday }]` |
| `State.file(id, d?)` | One file on one day. All of the above, and: `said` ("0 rows · lower than all of the last 28 days"), `where`, `usualSaid`, `past: { days, rows, n }` (the 28 days before); `values`: each coded column's values `[{ value, label, n, share, shareSaid, usual, usualSaid, usualOf, last28, bad, off, judge }]`; `checks`: `[{ id, plain, says, kind: 'written' or 'learned', mode: 'hold' or 'warn', state: 'passed', 'held', 'unusual' or 'notJudged', word, evidence }]`; `issue` (one row a cause: `said`, `level`, `evidence`); `found`; `rules` as known now (a rule about to change has `coming: { from, says, numbers }`); `scope` (`inScope`, `missing`, `out`); `feeds` (`n`, `outputs`, `waiting`); `readers` (what readers have of it meanwhile: `day`, `rows`); `sent`, `filled`, `stands`, `levels`; `sample` (`columns`, `rows`: the first 8, `total`, `path`), `sampleAgain`, `samples` (the days the data carries rows for); `strip`; `columns`; `step` |
| `State.compare(id, d)` | The two versions of a file sent again: the data's counts (`rows`, `keys`, `repeated`, `changed`, `byColumn`, `examples`), `byValue` (each coded value's count in both), `first`, `second` (sample rows), `said`. Null until the second has arrived |
| `State.canvas(level?, d?)` | A level of the pipeline: `'top'` (the estate's own flow) or `'hr'`, `'inventory'`, `'feeds'`, `'applications'`. `nodes` (the data's node with `title`, `state`, `word`, `tone`, `role`: `cause`, `path`, `waits` or null; a flow's card has `enter`, the level to open), `edges`, `groups` (Files, then the notebooks), `hold`, `focus` (the node a paused day opens on), `levels` |
| `…canvas().hold` | The hold, drawn: `{ open, cause, causeIsFlow, file, name, said, path: [[from, to]…], nodes, waits, elsewhere, total }`. `cause` is the file where it is on this level, else its flow's card. `open` is false once the day is decided: the path is then history, not an alarm |
| `State.lineage(id, level?)` | For the focus: `{ node, viaFlow, up, down, keep, files, outputs }` as ids of that level's canvas. `keep` stays at full strength; the rest steps back |
| `State.flows(d?, ym?)`, `State.flow(id, d?)` | The estate's own flow and the four it reads: `{ id, level, name, about, has, files, gives, reads, readBy, state, word, tone, strip, said }`; one flow adds `fileList`, `owner`, `days` |
| `State.step(id, d?)` | A step: `title`, `does`, `doesSaid`, `reads`, `on`, `rules`, `state`, `found` |
| `State.outputs(d?)` | `{ of, published, waiting, kept, list, flows }`. Each of `list`: `{ id, name, flow, section, layer, about, noun, contract: { id, version, status }, state: 'published', 'waiting' or 'kept', word, tone, own, rows, readers: { day, rows } }` |
| `State.output(id, d?)` | One output, with `contract` in full, `reads`, `files`, `past`, `strip`, `found` |
| `State.score(ym?)` | `series` (`d`, `score`, `coverage`, `applying`, `evidence`, `failing`; null where a day waits or is to come), `latest`, `read` (`head`, `said`, `verdict`, `change`, `low`, `high`, `days`, `biggest`), `band` (`low`, `high`), `checks` (with `said`), `movers` (applications failing each control: `name`, `from`, `to`, `change`), `noScore`, `notes` (the changes and events to write on the chart: `d`, `kind`, `title`, `on`, `step`, `coming`), `cuts` (`series`, `d`, `step`, `said`, `change`), `adjusted` (the line with the step taken out; nobody published it), `byControl` |
| `State.status(ym?)` | For leadership: `answer` ("1 day is paused. 30 of 31 are published."), `numbers` (the three figures), `states` (the few states, said by what readers got, with counts), `bars` (a bar a day, with `what` and `done`), `bad` (what was done about each day), `score` (`head`, `said`, `checks`, `movers`, `cuts`), `quote` (`ok`, `value`, `day`, `said`, `caveats`), `headline`, `against` |
| `State.brief(d?)` | Cause first, then impact, then what was done or the choice that waits: `{ head, status, lines: [{ part, text }], text }`. `text` is all of it, for a copy |
| `State.replay(d?, level?)` | A day one step at a time, the pipeline as its stage: `[{ step, at, when, text, light, path, waits }]`. `light` is the nodes to light. A day that still waits ends on `{ step: 'decide', choices }` |
| `State.record()` | The record as known now, the newest first, the session's entries among them: `[{ id, at, when, kind, who, day, dayLabel, text, why, session }]` |
| `State.changes()`, `State.change(id)`, `State.events()` | The dated changes and events known now: the data's fields, and for a change `said` (plain words), `fromLabel`, `coming`, `session` |
| `State.model(d?)` | The data model: `kinds` (each with its `files` and their states, `count`), `relations`, `joins` (one in force later has `coming`), `draft` (what a flow being built adds) |
| `State.segments()` | The group and its five segments, the lowest score first: `{ day, label, exact, carried, group, segments, controls }`. A segment: the data's fields, `change` since the day carried before, and on the last day `units` and `failing` (`[{ control, name, file, failing }]`, the most first) |
| `State.applications({ segment, control })` | The applications of a segment that fail a control: `{ failing, shown, partial, said, apps }`, each app with `evidence: { file, name, columns, rows }`. With a segment alone, its failing `controls`; with nothing, every segment's total |
| `State.search(text, limit?)` | Files, outputs, days, flows, people, rules, changes and events, as known now: `[{ kind, id, title, sub, subject }]`. `subject` is what `App.openPanel` takes |
| `State.questions()` | The four questions the journeys ask, in the brief's words, for the command bar's examples; `here` marks this scenario's |
| `State.catalogue()` | The flows made already: the data's fields, `added`, `has`, `readsSaid`, `sits` (where its card would sit: `node`, `edges`), `ran` (its run: each output's `rows`, `columns`, `first`) |
| `State.access()` | Each person with what they may and may not decide and what they own; each part with its owners |

### Acts

| | |
|---|---|
| `State.decide({ date?, choice, from?, reason?, who? })` | Decide a paused day. `choice` is one of `State.day(date).choices`: `keep` (the last good day), `fill` (from the day `from`), `asis`, `accept` (the new level), `corrected` (a file sent again), `wait` (for the file). A reason is asked for; the recommended choice takes the app's own. Returns `outcome`, `how`, `word`, `released` (outputs it let out), `readers` |
| `State.acceptLevel({ file, from?, reason, who? })` | Accept a file's new level from a day it holds, so it stops pausing. The security lead may not: the data says who may |
| `State.publishCorrected({ date?, reason, who? })` | Publish the file that was sent again |
| `State.tryRule({ file, rule, value, days? })` | Which of the last `days` (14) recorded days a band would have paused, as it is and as it would be: `{ days: [{ d, label, n, of, share, was, now }], was: { low, high, paused, days }, now: {…}, most, said }`. `rule` is the rule's id, or `{ column, value }`; `value` the new upper bound (a share), or `{ low, high }`. No act: nothing is recorded |
| `State.changeRule({ file, rule, value, from, reason, kind?, who? })` | Record a band's change from a day to come. `kind`: `business` (default), `retuned`, `corrected`, `source`. The rule then has it `coming`; the calendar's day has it in `changes` |
| `State.addFlow(id)`, `State.removeFlow(id)` | Add a catalogue flow: its card joins `canvas('top')`, its outputs `outputs()`; `firstRun` is its run |

### The builder: `State.build`

A small state machine on real files. `get().step` says where it is: `files`, `checks`, `join`, `output`, `run`, `save`,
`done`. It builds on, and first runs, the latest day whose files have arrived (today, in the three `new-` scenarios).

| | |
|---|---|
| `start('files' or 'catalogue', { name? })` | Begin. `offered` is the scenario's three CSVs. `'catalogue'` also returns the `catalogue` |
| `get()` | `{ mode, name, day, offered, files, map, joins, output, ran, saved, step, next }`. `map` is what the flow adds to the data model: its files and the model's links among them |
| `readFile(name)` | The proposal: `{ file, name, path, rows, row: { one, noun, said, kind }, key: { columns, titles, said }, columns (with each coded column's `values` that day), joins, joinedBy, sample, certain, unsure: [{ about, said, ask }], mismatch }` |
| `confirm({ file, readAs? })` | Confirm it. A column under another name needs `readAs: true` |
| `proposeChecks(file)` | `{ of, checks: [{ id, plain, says, group, on, mode, tried: { n, of, days, labels, said }, tight, tightSaid, loosen }], said }`. Every check is tried on the days recorded: "would have paused 0 of 55 days" |
| `setCheck({ file, check, on?, mode?, low?, high? })` | Switch it, or move a band. Returns it tried again, with `firstDay.passes` |
| `join({ left, right, on })` | `{ matched, unmatched, said, sample: { columns, rows } }` |
| `output({ name, about?, where?: { column, value }, columns?, contract?: { purpose } })` | `{ name, rows, columns, contract }` |
| `runFirstDay()` | `{ files, joins, output: { name, rows }, published, held, said }` |
| `save()` | `{ folder, files: [{ name, what, bytes, size, text }], total, said, illustration }` |
| `cancel()` | |

## 3. The scenarios

The address's `#name` chooses one; the default is `today-empty`. Each fixes today and the clock. Days after today are
still to come; days before show what the record said of them by then.

| Scenario | Today, clock (UTC) | Journeys | The landing page's line | Still to come (`State.later()`, the quiet days left out) |
|---|---|---|---|---|
| `today-empty` | Wed Mar 27, 05:40 | B1, C4 | Wed Mar 27 is paused · Access reviews arrived empty · 11 of 40 outputs wait · readers see Tue Mar 26 | 8 items: Thu Mar 28 arrives and the Control catalogue pauses it (05:25); the Owner writes down the catalogue's fifteenth control (09:10); Sloane Marsden agrees (09:15); the day is run again, and restated (09:25); Fri Mar 29 arrives with something unusual in Requirements; Sat 30 and Sun 31 are quiet. Nobody decides Wed Mar 27 in the record |
| `today-mislabel` | Mon Mar 11, 08:00 | B2 | Mon Mar 11 is paused · Backups: last_state COMPLETED on 64% of rows, usually 94–97% · 11 of 40 outputs wait · readers see Sun Mar 10 | 31 items. First: Sloane Marsden fills Mon Mar 11 from Sun Mar 10 (08:30); Tue Mar 12, quiet; **The backup team sends Monday’s file again · Wed Mar 13, 03:10**; Sloane Marsden publishes it (04:30). Then the rest of March |
| `today-shift` | Tue Mar 5, 08:25 | B3 | Tue Mar 5 is paused · Logging: pipeline log-east up 60% · 11 of 40 outputs wait · readers see Mon Mar 4 | 40 items. First: Sloane Marsden publishes Tue Mar 5 as is (08:30); Wed Mar 6 arrives and Logging pauses it again (05:25); the Owner accepts the new level (08:40); Thu Mar 7 arrives, published |
| `today-rule` | Fri Mar 22, 16:00 | B4 | Fri Mar 22 went out on its own · Every check passed · readers see Fri Mar 22 | 15 items. First: the Owner writes down the WAF change from Mon Mar 25 (16:30); Sat Mar 23 arrives and EDR pauses it; Sloane Marsden fills it from Sun Mar 24 |
| `month-end` | Mon Apr 1, 08:00, the record's own now | C1, C2, C3 | Wed Mar 27 still waits for a decision · Access reviews arrived empty · 11 of 40 outputs wait · readers see Sun Mar 31 | Nothing: the record ends here. Nothing arrived on Mon Apr 1 |
| `new-catalogue`, `new-files`, `new-mismatch` | Tue Mar 26, 09:00 | A1, A2, A3 | Tue Mar 26 went out on its own · Every check passed · readers see Tue Mar 26 | 9 items. First: Wed Mar 27 arrives and Access reviews pauses it |

**The calm day is Tue Mar 26**: the latest day that went out on its own with nothing waiting anywhere (Wed Mar 27 waits
from then on). 55 days are recorded up to it, so a check is tried on 55 days there, not the 59 of the brief's example.

The clocks were chosen from the record. `today-shift` is 08:25 because the migration was written down at 08:20 and the
day decided at 08:30: the event is known, the decision is still yours. `today-rule` is 16:00 because the record's own
change was written down at 16:30.

What the session's acts do to the queue: a decision takes the place of the record's next decision of that day, unless a
file sent again comes first (that starts a round with a decision of its own). `changeRule` takes the place of the
record's change of the same band.

## 4. The eleven journeys, each as calls

Every value below is what the engine returns on the data of 2026-11-29.

**A1 · quick: a flow made already** (`#new-catalogue`)

```js
const c = State.catalogue().find((x) => x.id === 'certificates');
c.readsSaid;            // 'Reads Inventory and Evidence feeds'
c.sits;                 // { level: 'top', node: { id: 'flow:certificates', … }, edges: [['flow:inventory', 'flow:certificates'], ['flow:feeds', 'flow:certificates']] }  draw it dashed
const r = State.addFlow('certificates');
r.firstRun;             // { day: '2024-03-31', published: true, outputs: [{ id: 'certs_expiring', rows: 51, columns, first }, { id: 'certs_by_issuer', rows: 3, … }], illustration: true, why }
State.canvas('top').nodes.find((n) => n.id === 'flow:certificates');   // its card: kind 'flow', title 'Certificates', state 'fine'
State.outputs().of;     // 42
State.addFlow('by_unit');   // { ok: false, why: 'Control by unit has open inputs (feed and owners): it is added as a use, with a dataset mapped onto each' }
```

**A2 · detailed: from files** (`#new-files`)

```js
const b = State.build.start('files');           // b.offered: cmdb_apps_2024-03-26.csv, access_reviews_2024-03-26.csv, exceptions_2024-03-26.csv
const p = State.build.readFile('exceptions_2024-03-26.csv');
p.rows; p.row.said; p.key.said;                 // 260, 'One row is an exception', 'Exception and Version'
p.certain; p.unsure[0].ask;                     // false, 'Is one row an exception, told apart by Exception and Version together?'
State.build.confirm({ file: 'exceptions' });    // and the other two: .map grows to 3 files and 2 links
State.build.proposeChecks('access_reviews').checks.map((k) => k.tried.said);   // 'would have paused 0 of 55 days' …
const j = State.build.join({ left: 'access_reviews', right: 'cmdb_apps', on: 'app_id' });
j.matched; j.unmatched; j.sample.rows.length;   // 1438, { access_reviews: 0, cmdb_apps: 978 }, 5
const o = State.build.output({ name: 'Overdue access reviews', where: { column: 'status', value: 'fail' }, contract: { purpose: '…' } });
o.rows; o.contract.version;                     // 57, '1.0.0'
State.build.runFirstDay().said;                 // 'Published: every check passed. 57 rows in overdue_access_reviews.'
State.build.save().files.map((f) => f.name);    // ['flow.json', 'bronze.nb.ts', 'access_review_follow_up.nb.ts'], each with size and text; illustration: true
```

**A3 · something is off while building** (`#new-mismatch`)

```js
const p = State.build.readFile('access_reviews_2024-03-26.csv');
p.columns[0].name; p.mismatch.said;             // 'AppID', 'Read AppID as app_id: then Access reviews joins the CMDB’s applications on it, as 13 other files do.'
p.mismatch.joinsOn.files;                       // the 13, from the data model; p.mismatch.illustration is true
State.build.confirm({ file: 'access_reviews' });                   // { ok: false, why: 'AppID is not a column the data model has: say how to read it first' }
State.build.confirm({ file: 'access_reviews', readAs: true });
const t = State.build.proposeChecks('access_reviews').checks.find((k) => k.tight);
t.says; t.tried.said; t.tried.labels;           // 'Pass between 93.9% and 95.3% of apps', 'would have paused 6 of 55 days', ['Sat Feb 10', 'Sun Feb 25', 'Sun Mar 10', 'Tue Mar 12', 'Sat Mar 23', 'Tue Mar 26']
State.build.runFirstDay().said;                 // 'Paused: Access reviews is held by its check (Pass between 93.9% and 95.3% of apps). Nothing is published.'  (today is one of the six)
State.build.setCheck({ file: 'access_reviews', check: t.id, low: t.loosen.low, high: t.loosen.high }).tried.said;   // 'would have paused 0 of 55 days'
State.build.runFirstDay().published;            // true
```

**B1 · quick** (`#today-empty`)

```js
const v = State.verdict();                      // v.paused, v.cause.human 'Access reviews arrived empty', v.waits.n 11 of 40, v.readers.day '2024-03-26', v.action.label 'Decide'
State.day().choices.map((c) => c.label);        // 'Keep Tue 26' (recommended), 'Fill from Tue 26', 'Fill from Wed 20', 'Publish as is', 'Wait for the file'
const r = State.decide({ choice: 'keep' });     // the recommended choice takes the app's own reason
r.toast;                                        // 'Wed Mar 27 is not published: readers keep Tue Mar 26'
State.waiting();                                // []
State.verdict().line;                           // 'Wed Mar 27 is not published · Access reviews arrived empty · decided by Owner · readers keep Tue Mar 26'
State.record()[0];                              // { who: Owner, at: '2024-03-27T05:40:00.000Z', why: 'Something is wrong in the rows: …', session: true, … }
App.toast(r.toast, { undo: () => State.undo(r.undoToken) });
```

**B2 · detailed, fixed in two steps** (`#today-mislabel`)

```js
State.canvas('top').hold;                       // cause 'flow:feeds', 10 wait here, 1 elsewhere; path: flow:feeds > results > coverage > effective > …
State.canvas('feeds').focus;                    // 'backup_jobs': the flow entered opens on what holds it
State.replay();                                 // arrive, cause, stop, wait, readers, decide: the hold replayed
const f = State.file('backup_jobs');
f.values.find((c) => c.column === 'last_state').values[0];   // Completed: n 950, shareSaid '64%', usualSaid '94–97%', off true
f.sample.rows;                                  // the first 8 of 1,486
State.decide({ choice: 'fill', from: '2024-03-10', reason: 'The export mislabelled them…' });   // released 11
const a = State.advance();                      // later: Tue Mar 12 goes out on its own, then
a.happened.pop().said;                          // 'The backup team sends Monday’s file again · Wed Mar 13, 03:10'
State.compare('backup_jobs', '2024-03-11').said;   // '477 of 1,486 rows differ, all in last_state.'
State.publishCorrected({ date: '2024-03-11', reason: 'Monday’s own file' });   // how 'corrected', released 11
State.day('2024-03-11').versions.map((x) => x.went);   // ['Filled from Sun Mar 10', 'Published']
```

**B3 · the data is fine** (`#today-shift`)

```js
State.verdict().going[0].name;                  // 'Log pipelines move to the cloud': what was going on
State.file('logging_coverage').values.find((c) => c.column === 'pipeline').values;   // log-east 1,060, 53%, usually 33.2–33.3%; log-dc 163, 8.2%, usually 42.9–43.1%
State.decide({ choice: 'asis', reason: 'The migration was planned: the change is real' });
State.advance();                                // Wed Mar 6’s files arrive, and Logging pauses the day
State.acceptLevel({ file: 'logging_coverage', from: '2024-03-06', reason: 'The migration is done' });   // how 'accepted'
State.advance();                                // Thu Mar 7 arrives: published. It stops pausing
```

**B4 · the rule should change** (`#today-rule`)

```js
State.file('waf').rules.find((r) => r.id === 'waf/status/band=fail').says;   // 'Fail between 0% and 15% of apps'
const t = State.tryRule({ file: 'waf', rule: 'waf/status/band=fail', value: 0.10, days: 14 });
t.said;                                         // 'At 10% it would have paused 0 of the last 14 days; at 15%, as it is, 0. The most was 4.0% on Thu Mar 21.'
t.days;                                         // Sat Mar 9 to Fri Mar 22, each { n, of, share, was, now }: the bars to draw
State.tryRule({ file: 'waf', rule: 'waf/status/band=fail', value: 0.03 }).now.paused;   // 6: any bound is counted
const r = State.changeRule({ file: 'waf', rule: 'waf/status/band=fail', value: 0.10, from: '2024-03-25', kind: 'business', reason: 'The control board’s standard…' });
r.toast;                                        // 'Recorded: WAF holds a day when Fail is above 10% of apps (it was 15%), from Mon Mar 25'
State.month('2024-03').days[24].changes;        // [{ role: 'from', coming: true, said, session: true }]: the calendar shows it coming
State.file('waf').rules.find((r) => r.id === 'waf/status/band=fail').coming;   // { from: '2024-03-25', says: 'Fail between 0% and 10% of apps', … }
```

**C1 · quick: "Can I quote March's number?"** (`#month-end`)

```js
const s = State.status('2024-03');
s.answer;                                       // '1 day is paused. 30 of 31 are published.'
s.numbers.map((x) => [x.id, x.value, x.of]);    // [['auto', 24, 31], ['paused', 7, 31], ['score', 93.8, 100]]
s.bars;                                         // 31, a bar a day; 13 take a tone
s.quote.said; s.quote.caveats;                  // 'March’s score is 93.8 of 100, as published on Sun Mar 31.' and the two things to say with it
s.bad;                                          // the 7 days that needed a decision, each with what was done, by whom, how long after, why
```

**C2 · detailed: "Why did coverage fall on the 28th?"** (`#month-end`)

```js
const sc = State.score();
sc.cuts[0];                                     // { series: 'coverage', d: '2024-03-28', step: -8.3, said: 'coverage by −8.3, from 99.1 to 90.8', change: 'sbom-declared' }
sc.notes;                                       // what to write on the chart: two events, three changes
sc.adjusted.coverage;                           // the line with the step taken out (99.1 on Thu Mar 28)
const ch = State.change('sbom-declared');
ch.step.moved[0]; ch.step.said;                 // { measure: 'coverage', without: 99.1, with: 90.8 }, '… the score not at all'
ch.why; ch.note;                                // the author's reason and thinking, verbatim
```

**C3 · into the data: "Which unit drags the score, and which applications?"** (`#month-end`)

```js
const seg = State.segments();                   // day '2024-03-31'; Retail Banking 92.9, Commercial Banking 93.4, Group Functions 93.6, Wealth Management 94, Insurance 94.9
seg.segments[0].failing[0];                     // { control: 'logging', name: 'Central logging', file: 'logging_coverage', failing: 69 }
const a = State.applications({ segment: 'SEG-1', control: 'logging' });
a.said; a.apps[0];                              // 'The first 4 of 69: tier 1 first, then the lowest score.', APP-0768 pine-ledger (Mortgages) …
a.apps[0].evidence;                             // { file: 'logging_coverage', name: 'Logging', columns, rows }: the row of the evidence file behind it
App.openPanel({ kind: 'file', id: a.apps[0].evidence.file, date: a.day });
```

**C4 · is the number right? "Access reviews shows nothing. Did everyone fail?"** (`#today-empty`)

```js
State.search('access reviews')[0].subject;      // { kind: 'file', id: 'access_reviews', date: '2024-03-27' }
const f = State.file('access_reviews');
f.strip;                                        // March as a strip: Sun 10 unusual, today held, the rest to come
f.said; f.scope.missing;                        // '0 rows · lower than all of the last 28 days', 1438
f.values[0].values.map((x) => x.n);             // [0, 0, 0]: nobody failed, the file has no rows
f.readers;                                      // { day: '2024-03-26', label: 'Tue Mar 26', rows: 1438 }
State.brief().text;
// Wed Mar 27: Paused
// Access reviews arrived empty: 0 rows where 1,433 to 1,437 are usual. 1,438 applications in scope have no row.
// 11 of 40 outputs wait; the other 29 went out. Readers see Tue Mar 26.
// Not decided yet. Recommended: Keep Tue 26. Something is wrong in the rows: readers keep the last good day until a corrected file arrives.
```

## 5. What is the engine's own wording

The data's names, times and reasons are passed on verbatim (`why`, `said` of a finding, `app` of a timeline step, a
change's `what`, `why` and `note`, the decision sheet's `why`). The app's sentences for a month, an outcome and the
score are the app's own functions written again here (`headlineOf`, `summaryOf`, `againstSaid`, `outcomeSaid`,
`scoreRead`, `readSaid`, `moversOf`), and the test holds them to the data.

Worded by the engine, from recorded facts: the verdict's `headline` and `line`; `later()`'s `text`; the brief; the
replay's steps; a choice's `said`; every `toast`; the status page's `answer`, `states` and `quote`; a change in plain
words (`changes()[].said`); the session's own record entries, in the app's pattern ("At Evidence feeds, Owner filled it
from Sun Mar 10, 3 h after it was held."). Four files sent again have a short line of their own, each from the sender's
reason beside it: "The backup team sends Monday’s file again" (the reason: "The backup team fixed its export and sent
Monday's file again").

## 6. What the data could not support

Each of these comes back with `illustration: true` and a `why`, or is left out. Nothing is made up to fill them.

**Journeys A**

- **A catalogue flow's first run on the day it is added.** The data has each flow run on Sun Mar 31 only.
  `addFlow().firstRun` and `catalogue()[].ran` are that run, flagged; its outputs have `rows: null` on any other day.
- **A header under another name.** No file of the record has one. `readFile().mismatch` is acted out and flagged; what
  joins on `app_id` is the data model's own.
- **A proposal that is too tight.** The app proposes a band as the usual range with five points either side, and on
  the record that pauses no day. In `new-mismatch` the Pass band of Access reviews is proposed with no room, so that the
  trial has something to catch. The premise is scripted; the count (6 of 55 days) and the days are real.
- **What the app would propose for a new file.** The proposal is the data model's own facts about the file (what one
  row is, its key, its columns), not a reading of the bytes. "Uncertain" is said of a file whose key takes two columns.
- **A join's match**, except an evidence file against the CMDB's applications (counted from the applications in scope).
  Any other join returns `matched: null`, flagged. The five sample rows are joined from the first 8 rows the data
  carries of each file; the CMDB's are Wed Mar 27's, used only where a row was last changed before the day.
- **A check on due dates** cannot be tried: each day's due-date counts are not in the data.
- **The folder a flow saves.** `save()` returns the files the engine writes as text, each sized from that text. Nothing
  is written, and the app's own folder may differ.
- **A first day run by an engine.** `runFirstDay()` counts from the day's recorded files.

**Journeys B**

- **A table's rows where the session decides otherwise than the record.** The data keeps each table as its day finally
  stood. Filled in `today-empty`, or decided in `today-mislabel` before the corrected file, the 11 outputs have
  `rows: null`, flagged. The same day's score is `null` where the record never published one.
- **Days judged again under what the session did.** A rule changed here does not pause or release the days that follow;
  `tryRule` says what it would have done to the days before. A new level accepted a day earlier than in the record
  (Tue Mar 5) lets the next day go out on its own: that day is inferred, and says so. A level the record accepted and
  the session did not leaves the later days as recorded, and `State.diverged()` says so.
- **The app's own trial of a change** (each day run again as a what-if). `tryRule` is arithmetic on each day's rows.
- **What a paused day offered where the data has no decision sheet** (Fri Feb 16, Thu Mar 28: stopped by a rule of the
  data model). `choices` is "Wait for the file" alone, with a `choicesNote`.
- **"Wait for the file"** is the prototype's own choice. It records a note and keeps the day paused without asking for
  a decision; the app has no such option.
- **Which files a step is built from in another flow.** On the estate's level a read flow is one card, so the hold's
  path from it takes the shortest way through the steps to each output that waits.

**Journeys C**

- **Segments and units on any other day** than Thu Feb 1, Fri Mar 1 and Sun Mar 31. `segments()` gives the latest of
  those readers have, with `exact: false` and a `note` where that is not the day readers see.
- **Every failing application.** Four a segment and control, from Sun Mar 31 only. Before that day is published,
  `applications()` is empty and flagged.
- **The app's brief.** `brief()` is the engine's wording of the day's recorded facts.

**Everywhere**

- **The record's 91 entries.** `record()` is told from the days' timelines, the changes and the events: 81 entries at
  the record's end.
- **When each file arrived, how long a run took, who looked.** A day has one arrival time (05:25).
- **A flow's month in the app's words** before the month is whole: `flows()[].said` is null until then.
- **Anything after Sun Mar 31.**

## 7. Tests

```
node tools/three-jobs/scripts/state-test.cjs      # the engine: the eleven journeys, no page
node tools/three-jobs/scripts/core-smoke.cjs      # the runtime, in a browser (needs playwright, as vxkit.cjs does)
```

`state-test.cjs` evaluates `data.js` with a stand-in for `window`, requires both scripts, and walks the eleven journeys
through the engine. It prints one line a journey and exits 0. Among what it holds: every one of the 60 days, both
months' counts, headlines and cards, the waiting list and the score's reading equal the data's own at the record's end;
`tryRule` over the 14 days equals the trial the data carries; the segments' failing counts add up to the record's own
mark for every control.

`core-smoke.cjs` serves a page of four small test views on `data.js`, `core.js` and `state.js` and checks what Node
cannot: mounting, the back and forward buttons, the panel, a sheet with its promise and its focus, keys, a toast with
an undo, the redraw when the data changes, a view registered late, and another scenario by the address. 28 checks.
