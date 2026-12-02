# The prototype's runtime and state: `core.js` and `state.js`

Two plain scripts under `app/js/` that every view is built on. Neither makes markup, styles or icons.

- **`core.js`** is `window.App`: element helpers, formatters, a registry, navigation with the back button, toasts.
- **`state.js`** is `window.State`: every fact a view shows, from `window.DATA` ([DATA.md](DATA.md)) and what has
  happened in this session. It never touches the page and never invents a number.

Load them in this order: `data.js`, `core.js`, `state.js`, then the views, then one call of `App.start(hosts)`.
The page needs `<meta charset="utf-8">`: the data and both scripts hold real quotation marks and dashes.

In Node: `const App = require('./app/js/core.js'), State = require('./app/js/state.js'); State.load(DATA)`.
(`app/js/package.json` only tells Node these two are CommonJS; the page never loads it.)

Checked by `node tools/three-jobs/scripts/state-test.cjs`: the eleven journeys of the brief, one line each, and one line
for each defect a review found and fixed (§7).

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
that time**: days after today are still to come, a day decided later is still paused, a file nobody has described yet
is in no list. What the session does is laid over the record and takes the place of the record's own later step where
it does the same job (your fill at 08:00 replaces the security lead's at 08:30). `State.advance()` moves now to the next
recorded thing.

Conventions, everywhere:

- A day is `'2024-03-27'`; a moment is ISO, UTC; a person is `{ id, name, role }` (`owner`, `ciso`).
- **A day's outcome** is the data's key, with words beside it: `outcome` (`normal`, `unusual`, `unjudged`, `waiting`,
  `decided`, `kept`, `notArrived`, `toCome`), `how` for a decided day (`asis`, `fill`, `accepted`, `corrected`,
  `restated`), `word` (Normal, Unusual, Not judged, **Paused**, Decided, Not published, Not arrived, To come), `mark`
  (the short word under a day's mark: Filled, As is, New level, Corrected, Restated, Paused; none on a normal day), `said`
  (a sentence), `tone` (a hint for colour: `bad` paused, `warn` unusual, `ok` decided, `muted`, or none: a normal day
  takes no status colour).
- **A file's, flow's, node's or output's state on a day**: `fine`, `unusual`, `held` (its check held the day), `waiting`
  (kept back, waits), `waited` (was kept back, and has gone out), `kept`, `refused`, `notJudged`, `fixed`, `awaited`,
  `toCome`, `notArrived`, with `word` and `tone`. A flow added here, and each table it gives, is `notBuilt` ("Not
  built") on the days before it was added. No day of this record has `refused`.
- **`tone` is `bad` only on what waits now.** A file, flow or step that held its day keeps the state `held` for good,
  but its tone is `bad` while that day still waits for a decision, `ok` once the day is decided and `muted` where it was
  kept back. Draw rose from `tone`, never from `state`.
- **Every field named below is on every answer**: `null` (or `false`, or an empty list) where the thing has nothing to
  say, never missing. What the data does not carry is `null` with a sentence beside it (a `…Note`), never an empty list
  that would read as "none".
- **`illustration: true`, with `why`**, on any part the data cannot support (§6). A number there is `null`, or is real
  for another day that `why` names. Label it.
- An act returns `{ ok: true, …, entry, undoToken, toast }` or `{ ok: false, why }`. `why` is a sentence for the person.
  `toast` is a sentence ready for `App.toast`; `entry` is what went into the record.
- Selectors return fresh plain objects. Changing one changes nothing. A selector never throws for a day, a month, a
  file or a level there is none of: what is no date falls back to the page's own day or month, a month outside the
  record is all still to come (or not arrived), a file, output, flow, step or level by an unknown id is `null`.

### The session

| | |
|---|---|
| `State.load(DATA)` | Give it the data (Node). In the page `window.DATA` is taken at first use |
| `State.start(name)` | Start a scenario (unknown: `today-empty`). The session begins again: what was decided, changed, added or built is gone, the Owner acts, nothing can be undone. Emits `{ type: 'start', scenario }` |
| `State.scenarios()`, `State.scenario()` | `{ id, title, said, today, now, journeys }` |
| `State.now()` | The clock |
| `State.today()` | For the header: `{ d, label, wd, short, now, time, clock: 'Wed Mar 27, 05:40 UTC', month, scenario, who, outcome, how, word, tone, said, arrived, nothing, shown: { d, label, isToday } }`. `month` is the month the page opens on; `shown` the day the page is about where none is named (today, or the latest day whose files have arrived: Sun Mar 31 in `month-end`); `nothing` is true where the record has no such day (Mon Apr 1) |
| `State.who()`, `State.people()`, `State.actAs(id)` | The person acting (the Owner at first), with what they `may` decide. `actAs` is no act: undo never switches the person back |
| `State.later()` | What is still to come in the record, in order: `[{ id, at, when, kind, day, dayLabel, text, said, why, quiet }]`, and where it has them `detail` (a held day's cause), `who`, `file`, `change`. `kind` is `arrive`, `decided`, `sent`, `change`, `agreed`, `ranAgain` or `restated` (never an event: both of the record's events are written down before every scenario's clock). `said` is "The backup team sends Monday’s file again · Wed Mar 13, 03:10"; `why` is the record's own reason, verbatim, or null; `quiet` marks a day that arrives and goes out on its own |
| `State.advance()` | Make the next thing happen. Quiet days on the way happen too, so one call brings the next thing worth a look. `{ step: true }` plays exactly one item; `{ to: id }` plays through that item (an id that is not to come: `{ ok: false, why }`). Returns `{ ok, happened: [...], now, today, undoToken }`, or null when nothing is left. After a day held as it arrives, or a file sent again, the clock stands a little later, when someone looks: Wed Mar 13, 04:25, an hour before that day's own files |
| `State.undo(token?)` | Take back the last act or advance: `{ ok: true, token }` (a token only while nothing has happened since: `{ ok: false, why }` otherwise, and where there is nothing to take back). It puts back the clock and what was decided, changed, added and recorded. Not who is acting, and not the flow being built: a draft is changed in the builder |
| `State.on('change', fn)` | Every act and advance: `{ type, … }`. `type` is `start`, `advance`, `decide`, `changeRule`, `addFlow`, `removeFlow`, `actAs`, `undo`, `build` |
| `State.diverged()` | Where the session left the record's path, in sentences. Empty on the journeys as walked |

### Short names, and one usual

- **`short` beside each name.** Wherever State gives a file, a step, an output or a cause by name, it gives `short`
  beside it: the short name the flow's display file gives a file (DATA.files[].short: "Backups", "TLS",
  "Requirements"); for anything the record has no short name for (steps and tables), the name itself, whole. Nothing is
  shortened by State. On: `State.files`, `State.file`, `State.step` (and its `reads[]`, `onShort`), `State.output`
  (and its `reads[]`, `files[]`), `State.impact` (`outputs[]`, `held[]`), `State.coming` (`files[]`), `State.day`
  (`cause`, `held[]`, `unusual[]`, `ticks[]`, `waited.outputs[]`, `declared[]`, `sheet`), `State.month` and
  `State.cell` (`cause`, `ticks[]`, `lead.about`), `State.needed`, `State.canvas`'s hold, `State.verdict`'s waiting
  outputs.
- **One usual for a file's rows.** `usual` (State.files, State.file, `past.list[].usual`) is the range the day's check
  judged the rows by, where the judge kept one (the same as `judged.usual` and `past.judged`): Access reviews on Wed
  Mar 27, 1,433 to 1,441. Only where the judge kept none is it the middle of the 28 days before. `usualOf` says which
  (`judged` or `last28`), `usualMeans` in words. (Until 2026-12-01 `usual` was the map's middle: 1,433 to 1,437.)

### Changed in round 5 (2026-12-01): read this if your code reads checks or waits

The fifth look found the day's panel and the file's panel saying different things of the same facts (round 5 rulings,
ruling 6). Each is now one answer in State, and three existing fields changed:

- **A check with nothing to judge is `notJudged`, not `passed`**, in State.file's `checks`, State.tests and
  State.learned alike (one rule, `nothingToJudge`): every check of an empty file but the four about the file as a whole,
  the hours on every file every day, the forest on Cloud assets every day, the classifier on the control catalogue. Each
  carries `nothing`, the sentence why. The day's strip drew these as "not judged" and the file's list as "Passed" (Wed Mar
  27, Tue Mar 19, Mon Mar 11): the strip was right. A count of "passed" checks therefore drops by one a file (the hours).
- **State.impact's `waitedMinutes` and `waited` on a released day** are how long its outputs waited, to the first moment
  they went out ("3 h" on Mon Mar 11), where they were the time from the day's `since` to the clock ("19 days"). The same
  number is now on State.cell's `heldBack` (`waitedMinutes`, `waited`, `until`, `how`) and is State.day's `done.after`.
  The cell drew "47 h" (`wentOut.lateMinutes`: how late the day's OWN file reached readers) where the file's panel said
  "3 h": both are true, they are different facts, and only `heldBack.waited` is how long the outputs waited.
- **State.impact's `groups`** is the one grouping of what waits (the record's sections, the product by its title).
- **A learned finding's short cause (`cause.brief`, so `verdict.brief` and the headline's second half)** comes from the
  record's reading: the told-apart test's is State.apart's `reading.head` ("Findings: compared with a day in capitals" on
  Tue Mar 19, where it was "Findings: rows unlike earlier days"); the whole-day test's, where its score stands over its
  cut by less than 0.005 (half the hundredth it is told at), "<file>: a hair over its line" (CMDB Sun Mar 17, where it
  was "CMDB: day unlike earlier days"). Every other day's is as it was; six words are counted after the file's name, as
  ruling 3 counts them (state-test O8, O13).

Added, nothing else changed: `State.apart`, `State.calm`, `State.room`, the learned numbers' `over` (forest, classifier), the
forest's `top[].values` and `together`, a share finding's `by`, State.file's `past.few` and `past.fewBelow`.

### Changed in round 5's second fix round, ruling 20: values spelled another way

On Tue Feb 20 Findings arrived with its statuses in capitals. The record leads the day with a share finding (status
Fixed gone to nothing), and State said "Findings: status Fixed almost gone": the smaller of the falls, "almost" of a
share at 0%, and nothing of what happened. State now finds from the day's own values (the counts State.file's `values`
are drawn from) that **every value that arrived that day and was never seen on an earlier day of the record is one that
went to nothing, spelled another way (case, or spaces around it), on about the same share of rows** (two points, as
State.apart has always matched case), and that the finding's own value is among those that went. Such a day is told
as that, wherever State tells its lead:

- `State.day(d).cause.brief` (the headline's second half, the calendar's and the rail's words): **"Findings: status in
  capitals"** (the file's name, the column's title, how it was spelled: "in capitals", "in small letters", "with stray
  spaces", "in another case"). The verdict's `brief` is the same cause's, on whichever day it is about.
- `cause.human` (the verdict's `detail` and `reason`, State.month's, State.file's `issue.said`, the canvas's hold):
  "Findings: status arrived in capitals".
- `State.cell(d).lead.said`: "status in capitals"; `lead.human` the cause's. **`lead.numbers.renamed`**: `[{ from, to,
  label, share, usual }]`, each value that went (`from`, `label` its data model label) beside the spelling that took
  its rows (`to`), `share` the new spelling's share that day and `usual` the old one's usual share (the middle of its
  last 28 days). `null` on every share lead that is not a spelling. The rest of `numbers` is as before (`did` stays
  `vanished`), so a picture drawn from it still draws; draw `renamed` to show both sides of the swap.
- `State.apart('2024-02-20', 'findings').reading`: `{ kind: 'values', said: 'status in capitals', head: 'Findings: status
  in capitals', renamed }` (it said "Status written in capitals"). Its odd comparison day (Mar 19's "in capitals") is
  found by the same test (`twinsOf`, `spellingSaid` in state.js).

No other day's words change: every day's brief was printed before and after under three scenarios (only Tue Feb 20
moved), and state-test O17 holds it all, with the same day respelled with spaces ("status with stray spaces")
and with Fixed's rows put under Active instead (no longer a spelling: the record's own words come back).

### Changed in round 5, ruling 26: one answer for a learned test

The whole page's judges found a test said two ways (rulings-3, ruling 26). Each is now one answer, held by state-test
O15 and O16:

- **A table's or a step's learned test with nothing to judge is `notJudged`**, as a file's is (one rule,
  `nothingToJudge`, now given `{ id, rows }` for a table): State.learned of every watched table and step has its hours
  `notJudged` every day, with `nothing` ("The files have no time of day…"), where it said `passed` with that sentence as
  `why` (Platform impact on Thu Mar 7, the day a table leads). A table of no rows would have every learned test
  `notJudged`; none had one in the record. Every State.learned item now carries `nothing`. Why's and the panel's own
  stopgaps for this (a `passed` test with a `why` and no numbers read as not judged) can go: State says it.
- **A learned test on a day the file was not judged** (its cell `n`, a day with nothing like it to learn from) was
  already `notJudged`; it now carries `nothing` too ("The file was not judged that day: no days like it to learn from
  yet."), so a `notJudged` check never comes without its reason.
- **Tue Feb 20, Findings: the told-apart test spoke.** Its numbers say so (AUC 1, `speaks` 1; DATA.md lists the day
  among the classifier's), and the classifier is told wherever it speaks, but the record's day entry keeps a file's lead
  finding and at most four others (make-data.mjs `numbersOf`) and five came first, so its finding was not in the entry
  and State said `passed` beside a room of 2.5. State now gives the finding back from the numbers (`apartCut`: evidence
  with `fromNumbers: true`, said in the app's words "Rows unlike earlier days: AUC 1.00", `unusual`) on a day the record
  has the file off, never on a day it has nothing of it. State.tests, State.file's `checks` and State.learned say
  `unusual`; the day's verdict, its cause and its headline are as they were.
- **The whole-day test can stand past its line and say nothing**, and that is now named: the forest speaks only where
  nothing louder that day names a column it would name, nor a count or hours finding (core/news.ts, after
  `unlikeNews`). On Findings Tue Feb 20 (1.89 of its room, Status and Severity already told by Shares and Values) and
  Logging Tue Mar 5 and Wed Mar 6 (1.79 and 1.12, Pipeline and Status told by Shares and Pairs) it scored past its cut
  and stood aside. Its state stays `passed` (it said nothing), and State.tests, State.file's `checks`, State.learned and
  the forest's State.room entry carry **`aside: { by, columns }`**: the checks whose findings named its columns, and
  those columns. A part draws such a test past its line without the state of one that spoke.
- **The values check's room is its written bands'**; it also speaks of a value never seen, which has no room. On
  Findings Tue Feb 20 it is `unusual` (new Severity and Status values) while its one band (Credentialed No) used 0.10:
  two facts, both true.
- **A count's line is a twentieth of the expected rows or its rows' floor, the further** (core/news.ts: in a gated flow
  a count that moved by under a twentieth, or by fewer rows than its floor, isn't told; the floor scales as the square
  root of the expected rows, from 2.5 rows to 500). Only the smallest files move: the control catalogue's 15 rows
  against 14 on Thu Mar 28 and Fri Mar 29 used 1.43 of its room and passed; they now use 0.4. `numbers.limit` is the
  line as a share of the expected rows (0.05 wherever the twentieth is the further), `numbers.floor` the floor in rows.

The evidence items of State.file's `checks` (and State.file's `issue`) carry two more fields, `kind` (the finding's
kind: `volume`, `share`, `new`, `pair`…) and `columns` (the columns it names).

### Changed in round 5's third fix round, ruling 26: a written band's room from where the value usually stands

The judges found a file sitting where it always sits drawn as nearly half way to speaking: a written band's room
counted from 0, while the page names the scale's left end "usual" (rulings-5, ruling 26). Pen tests' Not assessed on
Tue Mar 26 stood at 2.2% against a usual of 0.7–2.0% and a limit of 5%, and read 0.435 of its room. **A written band's
room now counts from the value's usual**: 0 while the share is inside it, 1 at the band's limit, never under 0. The
usual is the one State.file's `values[].values[].last28` gives the value (one function, `last28Of`, reads it for both:
the middle of the last 28 days, the days since an accepted level where one was). For a band from 0 to a limit,
`(share − usual's upper edge) / (limit − usual's upper edge)`; for a band with a floor only, the mirror; for a band with
both edges, from the usual's nearer edge to the band's edge on the side the value moved to. Where the record has no
usual for the value (fewer than three days before: the first two days of the record) or the usual already stands at or
past that edge, the figure is as it was. A value at or past its limit stands at 1 or beyond, as before, and a check
that spoke still does (state-test O14 and O16 pass unchanged). **`numbers.usual`** is the usual's `[low, high]` (null
where there is none), beside `low`, `high` and `share`.

Pen tests on Mar 26 reads 0.071, not 0.435. Over every daily file on every day, 795 of the 837 band figures moved, all
of them down (the largest: that same Pen tests figure, 0.435 to 0.071); none crossed 1 either way. Findings'
Credentialed No on Tue Feb 20 (above) uses 0.001, not 0.10. State.calm follows, since it reads the same figures: on
Tue Mar 26 its closest call is still Pen tests' whole day at 0.606, and every file's own list is ordered by the new
figures (ten files' bands at 0 where they stood at 0.08 to 0.30). state-test O18 holds it, with a floor, a band with
both edges and a usual past the limit made on the same record.

### Selectors

`ym` defaults to the month the page opens on (`State.today().month`). `d` defaults to **the day the page is about**,
`State.today().shown.d`: today, or, where today's files have not arrived (Mon Apr 1 in `month-end`; Wed Mar 13 at
04:25, where B2 ends), the latest day whose files have. Two selectors differ, on purpose: `State.day()` with no day is
today itself (in `month-end` it says "Nothing has arrived"), and `State.brief()` and `State.replay()` with no day are
about the day the landing line is about (`State.verdict().day.d`: the day that waits). A view that shows several of
these side by side names the day and passes the same one to each.

| | Returns |
|---|---|
| `State.verdict()` | The landing page's one line. `{ state, how, word, mark, tone, paused, day: { d, label, isToday }, headline, lead, detail, brief, cause, reason, waits: { n, of, names, outputs, since, minutes, waited, said }, readers: { day, label, said }, readersSaid, action: { label: 'Decide', sheet: 'decide', params: { date } }, note, decided: { by, at, why }, noted: { by, at, why }, going: [events], coming: [changes], alsoWaiting, today, line }`. It is about today when today needs someone, else the oldest day that still waits, else today. **The two tones of the headline are `lead` and `detail`**: `lead` is `headline` with today said as "Today" ("Today is paused", "Today went out on its own", "Today’s files have not arrived yet", "Nothing has arrived today"; of another day it is `headline`: "Wed Mar 27 still waits for a decision"), `detail` the words beside it ("Access reviews arrived empty"; on a day with nothing wrong the record's own "20 files arrived and every check passed"; null where there is nothing to add). **`brief`** is `detail` said short, as the headline sets it (rulings 5 of the page's second round): what moved and which way, at most six words and one number ("Backups: Completed down 30 points", "Logging: log-east up 20 points", "Access reviews arrived empty"; a file sent again "Backups sent again 03:10"): the cause's `brief`, else `detail` where it is that short, else null. `cause` is `{ of, file, kind, id, name, flow, flowName, said, human, brief, more, subject }`; **`brief`** is the cause said short (a share off its range: its value's label and how far it stands outside the range in points, from the record's unrounded share and the nearer edge of its usual, "Platform impact: log-dc down 1.2 points", "DR exercises: blank just under usual" under a twentieth of a point; a share the record says as a relative rise, in points from State.file's values; a rule broken "Org units: rule “one root” broken"; a learned test "CMDB: day unlike earlier days"; anything already that short the record's own `human`), on every selector that carries a cause (`human` says a column and its value as the data model titles them, "last job Completed", where the app's own sentence, kept in the record's `cause.app`, has "last_state COMPLETED"): `file` is a file's id or **null** (Thu Mar 7's cause is a published table), `kind` is `file`, `output` or `step`, and `subject` is what `App.openPanel` takes. `waits` is null where nothing waits; its `names` are the tables' ids and its `outputs` are `{ id, name }`, as a day's `waited` has them: show the names. `action` is null where nothing waits **and where the day that waits offers nothing to choose**: `note` then says why. `decided` is the last decision made of the day; a note that someone waits for a file is `noted`, not a decision. `going` is what is going on that day, as a calendar day's `events` (`id`, `name`, `short`, `kind`, `kindSaid`, `label`, `note`); `coming` the rule changes known and still to take effect (`id`, `from`, `fromLabel`, `said`, `session`); `alsoWaiting` the other days that wait (`d`, `label`, `noted`); `today` is `{ d, label, outcome, word, said }`, for where the line is about another day |
| `State.waiting()` | The days that wait for a decision, the oldest first: `[{ d, label, since, minutes, waited: 'Waiting 5 days', file, name, flow, flowName, said, human, holds, noted, decidable, outputs, of, for }]`. `holds`: what it kept back still waits (false where a version went out and a corrected file waits); `decidable`: it offers something to choose |
| `State.readers()` | The latest day published: `{ day, label, said }` |
| `State.kpis(ym?)` | The three figures, **a list in this order**, each `{ id, label, value, of, said }` with its own fields: `[0]`, id `auto` (went out on their own: `parts: { normal, unusual, unjudged }`, `days`, `month`, `monthName`); `[1]`, id `paused` (needed a decision: `parts: { decided, waiting, kept }`, `how`, `days`, `month`, `monthName`); `[2]`, id `score` (`value` null and `said` empty before a score is published, `day`, `dayLabel`, `change`, `since`, `sinceLabel`, `series`, `low`, `high`). Read one by its place or by `find((k) => k.id === 'score')`: there is no `kpis().score` |
| `State.months()` | Each month as a card: `{ month, name, counts, how, waits, card: { said, more, waits, score }, headline, complete, current }`. The card's `waits` ("1 waits") is null where no day of the month waits, its `score` ("score 93.5 → 93.8") null before a score is published |
| `State.month(ym?)` | The calendar. `days`: every day of the month, each `{ d, dom, wd, label, short, isToday, toCome, outcome, how, word, mark, tone, said, needs, noted, holds, out, arrived, waitsFor, since, named, holiday, cause, files, ticks, events, changes, results, score, versions, done }`. Of the lesser ones: `needs` (it needs a decision now), `holds` (what it kept back still waits), `noted` (someone has written down that they wait for a file), `out` (something of it has gone out), `arrived` (the moment its files arrived, null before), `since` (the moment it last came to wait: when it was held, or when a file for it was sent again; null on a day never held), `waitsFor` (`'file'` once someone waits for a corrected file, `'sent'` where a file sent again waits for a decision, else null), `named` and `holiday` (the calendar's own: "Presidents' Day"). `cause` is `{ file, kind, id, name, human, said, subject }` (as the verdict's). `files` are the ids of the files the day's findings are about; **`ticks` is the calendar's strip: every daily file at its own place, the same on every day, each `{ id, name, flow, state, word, tone }`** (20 on a day that has arrived; empty on a day to come). `events` are `[{ id, name, short, kind, kindSaid, label, note }]` on every day an event covers (**`short`**: at most four words for a chip, the file it is about by its short name and its kind, "Logging migration", "Org units reorganisation"; where the record names neither, its name's first four words). `changes` are `[{ id, role, said, coming, session }]`: **`role` is `from` on the day a change takes effect and `recorded` on the day it was written down**: flag the first. A day to come or not arrived has `cause`, `results`, `score`, `done` null, `files` and `ticks` empty, `versions` 0. Then `lead` (empty cells before day 1, weeks from Monday), `counts`, `how`, `waits`, `headline`, `against` and `way` (beside the month before), `before`, `card`, `notes` (each day that did not go out on its own: `d`, `label`, `outcome`, `word`, `mark`, `tone`, `what`, and `done`). **`done`** is what was done about a day: every decision in turn as one line (`text`) and as `steps` (`text`, `by`, `at`, `when`, `after`, `why`, `option`, `out`, `session`), who decided last (`by`), `at`, `when`, `why`, `option`, `out` (whether anything it held back has gone out), `after`: how long what it held back waited before it first went out (null where nothing has), and `lastAfter`: how long after it was held the last thing was done, whatever it was |
| `State.needed(ym?)` | The days that needed a look, the newest first: `[{ d, label, isToday, outcome, how, word, mark, tone, said, cause, file, name, files, done, needs }]` (`cause` is the sentence, `file` a file's id or null) |
| `State.day(d?)` | A day's story: all of a calendar day's fields (`files` and `ticks` among them), but for two that say more here: `versions` is the list (the calendar has their number) and `score` is `{ value, from, change, movers }`, the score with the day it is set against (`from` and `change` null on the record's first day; `movers`, the controls that moved it, on the eight days the data has them for, else null; the calendar has the number); `cause` in full (as the verdict's); `held` and `unusual` (each finding: `of`, `name`, `kind`, `on`, `flow`, `flowName`, `said`, `by`, `undeclared`, `checks`, `numbers`); `waited` (`n`, `of`, `others`, `names`, `outputs`, `state`: waiting, kept or released, `said`); `readers`: `{ day, label, until, now, movedOn, said, then }` (`day` is the day readers had meanwhile; `said` the one sentence for what they see now; `then` what they had while it was held, told now: "Readers see Tue Mar 26." while that is still so, "Readers kept Sun Mar 10 until Mon Mar 11 went out." once the day or a later one has gone out; null for a day never held); `timeline` (each `{ at, time, when, kind, tone, text, app, who, after, afterMinutes, why, out, session }`: `text` has names where the app's `app` sentence has ids, `app` is null for what this session did; a step also has, where the record does, `option`, `files`, `heldBy`, `unusualIn`, `fill`, `level`, `released`, `changes`, `sentAgain`); `versions` (`v`, `is`, `at`, `when`, `file`, `name`, `rows`, `why`, `changes`, `decided`, `published`, `went`) and `got`; `choices`, `recommended`, `decidable`, `choicesNote`; `sheet`; `score`, `noScore` (`{ d, kind, said }` where the day went out here and the data has no score for it as it went out, else null); `events`, `changes`; `done`; `unjudged`, `headline`, `declared`, `expected`, `notes` |
| `…day().choices` | What a paused day offers now: `[{ choice, label, said, may, mayWho, recommended, why, rows, noun, from, day, … }]`. `choice` is `keep`, `fill`, `asis`, `accept`, `corrected` or `wait`; `said` is what it will do; `may` whether the person acting may take it and `mayWho` the names of those who may; `rows` what readers would get of the file (null for `wait`); a fill has `from`, `fix`, `does`, `estimate`, `whole`; the recommended one has `why`, the app's own reason. **`share`**, on every choice: where a share held the day (a held finding about a value's share that the record counts day by day, DATA.files[].values: Backups' Completed on Mon Mar 11, Logging's log-east on Tue Mar 5), that value's share on the day readers would get with the choice: `{ d, label, column, title, value, valueLabel, n, rows, share, usual: [low, high], within }` (`n` of `rows` rows have the value; `usual` the record's band for it, one point `[x, x]` where the record gives one usual share; `within` whether `share` is inside the band, null where the band is one point). Keep and a fill read their day (`day`, `from`); as is and accept read the day itself; wait is null. Keep Sun 10 95.9% inside 94.2–97.4%, as is 63.9% outside. Null on every choice where no share held the day (Access reviews' empty Wed Mar 27). State.impact's `choices[]` carry the same `share`. `recommended` is `{ choice, label, from, why }` or null. **A paused day may offer nothing** (`decidable` false): a day stopped at a rule of the data model (Thu Mar 28 before its change) offers "Wait for the file" alone, and nothing once that is noted; `choicesNote` says why and what will let it out. Show the note, not a button |
| `State.files(d?, ym?)` | Every file known by now: `{ id, name, about, flow, flowName, level, kind, one, noun, key, control, controlName, layer, exported, fills, fixed, awaited, builds, state, word, tone, rows, usual: [low, high], strip }`. 22 until Thu Mar 28, 09:10, then 23: the SBOM inventory is described ahead of its data from then (`awaited`, state `awaited`, word "Planned", no rows). 20 are daily (`!fixed && !awaited`). `strip` (with `ym`; null without, and for a fixed or awaited file) is a mark a day: `[{ d, dom, state, word, tone, isToday }]` |
| `State.file(id, d?)` | One file on one day; null for an id there is none of, and for a file not described yet. All of the above, and: `date`, `label`, `day`; `said` ("0 rows · lower than all of the last 28 days"), `where`, `normal`, `usualSaid`, `usualOf`, `usualMeans`, `judged` (the range the day's own check judges by, where it differs), `past: { days, rows, n, list, pattern, likeMeans, likeBefore, judged }` (the 28 days before; **for a trend of its rows**, see `past.list` below); **`learned`: the six learned tests of the file that day, as `State.learned(id, d)`** (null for a fixed file, and before the day's files arrive); **`picture: { kind: 'usual' or 'mix', column }`**: which drawing says what is wrong with it, the same answer for every screen (`usual`: its rows against the days before; `mix`: that coded column's values against theirs); `values`: each coded column's values `[{ column, title, means, values: [{ value, label, n, share, shareSaid, usual, usualSaid, usualOf, last28, bad, off, judge }] }]`; `checks`: `[{ id, plain, says, kind: 'written' or 'learned', mode: 'hold' or 'warn', state: 'passed', 'held', 'unusual' or 'notJudged', word, evidence, overruled, moved, why, empty, nothing }]` (`overruled`: a check that only warns held the day, `why` says how; `nothing` and `empty` as State.tests': a check with nothing to judge is `notJudged`, word "Not judged", **changed in round 5** from "Passed"); `issue` (one row a cause: `level`, `said`, `app`, `evidence`); `found`; `rules` as known now (a rule about to change has `coming: { from, says, numbers, change }`; one changed has `from`, `was`, `change`); `scope` (`inScope`, `missing`, `out`, `against`, `againstName`); `feeds` (`n`, `outputs`, `waiting`); **`readers`: what readers have of it now**, `{ day, label, rows, own, how, movedOn, meanwhile }`: the last good day while its day is held or kept back; the day itself once it has gone out (`own`, with `how`: "as it arrived", "filled from Sun Mar 10", "sent again"); the latest day once a later one is out (`movedOn`); `meanwhile` is always the last good day. Null for a file that held nothing; `sent`, `filled`, `stands`, `levels` (each null where there is none); `sample` (`columns`, `rows`: the first 8, `total`, `path`, `exported`), `sampleAgain`, `samples` (the days the data carries rows for) and `sampleNote` (where `sample` is null: "The data carries this file’s rows for … only"); `strip`; `columns`; `step` |
| `State.compare(id, d)` | The two versions of a file sent again: the data's counts (`rows`, `keys`, `repeated`, `onlyFirst`, `onlySecond`, `changed`, `byColumn`, `examples`), `byValue` (each coded value's count in both: `column`, `title`, `value`, `label`, `first`, `second`, `firstShare`, `secondShare`), `first`, `second` (sample rows), `name`, `label`, `arrived`, `when`, `why`, `said`. Null until the second has arrived |
| `State.canvas(level?, d?)` | A level of the pipeline: `'top'` (the estate's own flow) or `'hr'`, `'inventory'`, `'feeds'`, `'applications'`; null for any other. `nodes` (the data's node with `title`, `state`, `word`, `tone`, `role`: `cause`, `path`, `waits` or null; a flow's card has `enter`, the level to open; null on the card of a flow added here, which has no level of its own), `edges`, `groups` (Files, then the notebooks), `hold`, `heldAt` (where the day's hold is, whatever level this is: `level`, `name`, `here`, `file`, `fileName`, `said`, `open`), `focus` (the node a paused day opens on), `levels`, `date`, `label`, `day` |
| `…canvas().hold` | The hold, drawn: `{ open, cause, causeIsFlow, file, name, said, path: [[from, to]…], nodes, waits, elsewhere, total }`. `cause` is the file where it is on this level, else its flow's card. **`path` reads from the cause outward**: each edge starts at a node an earlier edge (or the cause) reached, so it can be drawn in order; every node of `waits` is reached. `total` is how many tables the day keeps back, `waits` those of them on this level and `elsewhere` how many more wait off it (11, 10 and 1 on the estate's own level on Wed Mar 27). `open` is false once the day is decided: the path is then history, not an alarm |
| `State.lineage(id, level?)` | For the focus: `{ id, level, node, viaFlow, up, down, keep, files, outputs }` as ids of that level's canvas. `keep` stays at full strength; the rest steps back. `node` is null where the level has nothing of it |
| `State.flows(d?, ym?)`, `State.flow(id, d?)` | The estate's own flow and the four it reads, then any added here: `{ id, level, name, about, has, files, steps, gives, reads, readBy, state, word, tone, strip, said }`; one flow adds `date`, `label`, `fileList`, `owner`, `days` |
| `State.step(id, d?)` | A step: `title`, `does`, `doesSaid`, `reads`, `on`, `onName`, `rules`, `state`, `word`, `tone`, `found` |
| `State.outputs(d?)` | `{ date, label, of, published, waiting, kept, readers, list, flows }`. Each of `list`: `{ id, name, flow, flowName, level, section, layer, about, noun, contract: { id, version, status }, state: 'published', 'waiting' or 'kept', word, tone, own, rows, readers: { day, label, rows, movedOn } }` (`readers` only while it waits or was kept back, else null) |
| `State.output(id, d?)` | One output, with `contract` in full, `reads`, `files`, `past`, `strip` (the month of the day), `found`. Its strip's day reads as the table does: `waiting` (tone `bad`) on a day that still holds it, `kept`, or `waited` once it has gone out. A table of a flow added here has `added`, `since`, `ran` (its one recorded run) and its flow's strip (`notBuilt` before the day it was added, `fine` from then on); its `contract` and `past` are null, and on a day before it was added its state is `notBuilt` and `State.outputs(d)` does not list it |
| `State.score(ym?)` | `title`, `about`, `month` (null for the whole record), `series` (a point a day: `d`, `dom`, `toCome`, and `score`, `coverage`, `applying`, `evidence`, `failing`, each null where the day waits or is to come), `latest`, `read` (`head`, `said`, `verdict`, `change`, `low`, `high`, `days`, `biggest`), `band` (`low`, `high`), `checks`, `movers` (applications failing each control: `name`, `from`, `to`, `change`), `noScore` (the days that have arrived and have no score) and `noScoreWhy` (one each: `d`, `kind`: `waits`, `kept` or `unrecorded`, `said`), `notes` (the changes and events to write on the chart: `d`, `label`, `kind`, `id`, `title`, `on`, `step`, `coming`, `said`), `cuts` (`series`, `d`, `label`, `step`, `said`, `change`), `adjusted` (`{ coverage, said }`: the line with the step taken out, nobody published it; `{}` where no change cut a line), `byControl` |
| `…score().checks` | `{ applying, evidence, failing, failingChange, since, coverage, said, failingSaid, evidenceSaid, coverageSaid }`. `said` is the app's own line, and it sets the recorded coverage beside a count it is not the share of (coverage is weighted: 19,164 of 21,314 is 89.9%, the coverage recorded is 90.8). **Say the three facts apart**, each from its own sentence: `failingSaid` "1,139 of 19,164 checks failing (−64 since Thu Feb 1)", `evidenceSaid` "19,164 of 21,314 checks have evidence", `coverageSaid` "Coverage 90.8%, weighted by control and tier" |
| `State.status(ym?)` | For leadership: `answer` ("1 day is paused. 30 of 31 are published."), `numbers` (the three figures), `states` (the few states, said by what readers got, with counts: `key`, `word`, `means`, `n`), `bars` (a bar a day, with `what`, `done` and `key`: which of the states it counts under, null for a day to come), `bad` (what was done about each day: the month's `notes`), `score` (`head`, `said`, `value`, `change`, `checks`, `movers`, `cuts`), `quote` (`ok`, `value`, `day`, `dayLabel`, `said`, `caveats`), `headline`, `against`, `asOf`, and `text`: all of it as lines, for a copy |
| `State.brief(d?)` | Cause first, then impact, then what was done or the choice that waits: `{ date, label, head, status, outcome, tone, lines: [{ part, text }], text }`. `text` is all of it, for a copy |
| `State.replay(d?, level?)` | A day one step at a time, the pipeline as its stage: `[{ step, at, when, text, light, path, waits }]`. `light` is the nodes to light. A day that still waits ends on `{ step: 'decide', choices }` (its text is the day's `choicesNote` where there is nothing to choose). Empty for a day to come |
| `State.record()` | The record as known now, the newest first, the session's entries among them: `[{ id, at, when, kind, word, who, day, dayLabel, text, why, session }]`. `kind` is `published`, `held`, `sent`, `decided`, `noted`, `restated`, `ranAgain`, `change`, `agreed`, `event` or `flow`; `word` says it for a chip ("Decision", "File sent again", "Rule change") |
| `State.changes()`, `State.change(id)`, `State.events()` | The dated changes and events known now: the data's fields (every one on every change: `until`, `decided`, `agreed`, `note`, `step`, `cuts`, `bands`, `about` null or empty where it has none), and for a change `said` (plain words, no column ids: "A new relation: a unit is acted for by a person"), `fromLabel`, `coming`, `session`; for an event `short` (as a calendar day's) |
| `State.model(d?)` | The data model as known now: `kinds` (each with its `files` and their states, `count`), `relations`, `joins` (each with `coming`: in force later), `draft` (what a flow being built adds). A file nobody has described yet is in none of them, nor in a relation's words |
| `State.segments()` | The group and its five segments, the lowest score first: `{ day, label, exact, carried, group, segments, controls, failingRows, note, detail, detailNote }`. A segment: the data's fields, `change` since the day carried before, and on the last day `units` and `failing` (`[{ control, name, file, failing }]`, the most first). `controls` is the catalogue as published that day (`id`, `name`, `weight`, `cadence`, `allocation`, `file`) and `failingRows` every failing check (1,139, the score's own count). **On any other day `units`, `failing`, `controls` and `failingRows` are null**, `detail` is false and `detailNote` says so |
| `State.applications({ segment, control })` | The applications of a segment that fail a control: `{ day, label, exact, segment, control, segments, controls, failing, shown, partial, said, apps }`, each app with `evidence: { file, name, columns, rows }`. Every field is on every answer, whatever was asked: `segments` is every segment's total (`id`, `name`, `score`, `failing`); `controls` the segment's failing controls, the most first (empty with no segment); `failing` counts what was asked for (with nothing 1,139, all of them; with a segment alone the segment's 315; with a control too the applications failing it, 69); `apps`, `shown`, `partial` and `said` have something only with a segment and a control (`apps` empty, `said` null otherwise). A control is read within a segment; a control the segment does not fail gives `control` null and `failing` 0. Before Sun Mar 31 is published: the same fields, `failing` null, the lists empty, `illustration` and `why` |
| `State.search(text, limit?)` | Files, outputs, days, flows, people, rules, changes and events, as known now: `[{ kind, id, title, sub, subject, mark }]`. `subject` is what `App.openPanel` takes (null for a person or a change); `mark` is a day's or a file's state, `{ state, word, tone }`, else null. Every word of the text must be found: a whole question finds nothing here (`State.questions(text)` finds the question) |
| `State.questions(text?)` | The four questions the journeys ask, in the brief's words, for the command bar's examples; `here` marks this scenario's. With a text, those it means, the best first, each with a `score` |
| `State.catalogue()` | The flows made already: the data's fields, `added`, `has`, `readsSaid`, `sits` (where its card would sit: `node`, `edges`), `ran` (its run: `day`, `label`, `published`, `outputs`: each one's `rows`, `columns`, `first`; null for a flow that cannot be added as it is) |
| `State.access()` | Each person with what they may and may not decide and what they own; each part with its owners |
| `State.cell(d?)` | **What a calendar day's cell may show** (below). The calendar's day (State.month's) in counts, for a cell that says more than a strip of ticks |
| `State.learned(id, d?)` | **The six learned tests** of a daily file, or of a watched step, on a day, with their numbers (below). Null for an id that is neither (or a file nobody has described yet) |
| `State.checkShort(id)` | A check's short name by its id ("Rows", "Scope", "Told apart"), or null for an unknown id: the one source of the names State.tests' `short` gives and parts/why.js reads |
| `State.tests(id, d?)` | **Every check of a daily file on a day**, in DATA.checks' fixed order (schema, fresh, amount, blanks, values, rules, scope, needs, due, reconcile, shares, shape, hours, pairs, forest, classifier): `[{ id, short, plain, says, kind: 'written' or 'learned', mode: 'hold', 'warn' or 'off', state, word, said, spoke, of, numbers, empty, nothing, aside? }]`. **`aside`** (ruling 26, below): on the whole-day test alone, where it scored past its cut and said nothing because louder findings named its columns, `{ by, columns }`; its state stays `passed`. **`short`** is the check's one- or two-word name, the strip's label ("Rows", "Scope", "Shares", "Whole day", "Told apart"): what a hold's title names ("Held by Access reviews: Rows, Scope"); `plain` says what the check looks for ("about as many rows as usual") and is never a verdict on the day. `state` is State.file's check state (`passed`, `held`, `unusual`, `notJudged`), `off` for a check the file doesn't run (`needs` on every file, and the forest on Org units, the control catalogue and the control mappings), `notArrived` before its files arrive. `said` is the first finding's sentence, or null. `spoke`: on how many of the days known by now the check said something (held or unusual); `of`: how many days are known (60 at the record's end). `numbers` is the learned test's (as `State.learned`), null for a written check. **`nothing`**: why the check had nothing to judge, a sentence, or null (below); **such a check's `state` is `notJudged`, never `passed`, here and in State.file's `checks` and State.learned alike: one rule** (round 5 ruling 6; until then this list said `passed` with `empty` beside it, and State.file's checks said "Passed" where the day's strip drew "not judged"). A check has nothing to judge where it said nothing and either the file's recorded rows are 0 and it judges rows (`empty`, below), or it is a learned test whose own numbers say why it could not judge: the hours on every file every day ("The files have no time of day…"), the forest on Cloud assets every day ("Too few numbers to read: no counted column") and on a day of no rows, the classifier on the control catalogue ("Too few rows a side to learn from"). So Findings on Tue Mar 19 and Backups on Mon Mar 11 have the hours `notJudged`, and a calm day counts 22 learned checks not judged (20 hours, Cloud assets' forest, the catalogue's classifier). **`empty`** (true or false): the check had nothing to judge, **arithmetic on the recorded count**: the file's recorded rows that day are 0 (DATA.files[].rows), the check judges rows, and it said nothing. That is every check but the four about the file as a whole (`schema` its columns, `fresh` its export time, `amount` its count, `scope` the keys in scope: these are judged as the record gives them, Access reviews on Wed Mar 27 held by `amount` and `scope`) and those that spoke or are `off`: on Access reviews on Wed Mar 27, `blanks`, `values`, `rules`, `due`, `reconcile`, `shares`, `shape`, `hours`, `pairs`, `forest` and `classifier`. A tick for those would say "passed" of rows that were not there: draw them as nothing to judge. False on every file with rows. Null for a fixed file, a step or an unknown id |
| `State.impact(d?)` | **What waits on a day, and what it means** (below) |
| `State.coming(d?)` | **What is known at the clock about what comes after a day** (below). Its day, where none is named, is today (not the page's day) |
| `State.apart(d?, id)` | **What a told-apart finding is about, by values** (round 5 ruling 3, below). Null on a day the test that tells days apart did not speak of that file |
| `State.calm(d?)` | **A day with no finding, with calm content** (round 5 ruling 4, below). Null on a day with a finding, or whose files have not arrived |
| `State.room(id, d?)` | **One file's room toward speaking on any day, check by check**: `[{ check, short, word, used, numbers }]`, the closest first, as `State.calm`'s `files[].checks` (below: its rows, each written band, the whole day, told apart; the other checks have no figure in the record). `used` is 0 at the middle and 1 where the check would speak, so a check that spoke stands at 1 or beyond (Access reviews' rows on Wed Mar 27: 20; Findings told apart on Tue Mar 19: 1.055), and a check whose state is `passed` stands under 1, on every day for every daily file (state-test O16), but for two facts named apart (ruling 26, below): a `forest` entry at or past 1 carries `aside` (it stood aside for louder findings and said nothing), and a `values` entry is one written band (`numbers.rule`), so the values check can speak of a value never seen while its bands stand under 1. A count's line (`amount`) is a twentieth of the expected rows or its rows' floor, the further (`numbers.limit`, `numbers.floor`). A written band's `used` counts from the value's usual (`numbers.usual`, its last-28 usual as State.file gives it): 0 inside it, 1 at the band's limit (Pen tests' Not assessed on Tue Mar 26: 0.071; see "a written band's room from where the value usually stands"). Null for an unknown id and a day whose files have not arrived |

#### The overview's parts, field by field

**`State.cell(d)`**: `{ d, dom, wd, label, short, named, holiday, outcome, how, word, mark, tone, said, say, judged, lead,
more, off, heldBack, when, isToday, toCome, noData, needs, holds, out, files, outputs, wentOut, score, cause, decided,
sentAgain, events, changes }`. (`short` here is the day's short date, "Mar 27", as the calendar's.)

| Field | What it is | From |
|---|---|---|
| `outcome` … `said`, `needs`, `holds`, `out` | As the calendar's day (State.month) has them | `dayKnown` |
| `say` | **The day's one word**, the same in its cell, the panel and its hover card: its `mark` where it has one ("As is", "New level", "Corrected", "Filled", "Restated", "Unusual", "Paused"), else its `word` ("Normal", "To come") | `dayKnown` |
| `judged` | Whether the day was judged at all (false for an `unjudged` day); null on a day with no data | `dayKnown` |
| `lead` | **The lead finding, as facts a small picture is drawn from** (null on a day with no finding): `{ about, level, said, human, check, checks, picture, numbers }`. `about`: whose it is, `{ kind: 'file', 'step' or 'table' (a step whose output has a contract), id, name, short, flow, flowName }` (a file's own check step counts as the file); it is the cause's (`cause.id`) where the day has one. `level`: `held` or `unusual`. `said`: the finding's own sentence, ids as names. `check`: which check spoke, `{ id, plain, kind: 'written' or 'learned' }`; `checks`: every check it is evidence of. `picture`: the kind of picture, by the check: `amount` (amount), `share` (shares, shape, hours), `pair` (pairs: a new pair, or one beyond what its columns predict), `apart` (the classifier: rows told apart), `whole` (the forest: the day as a whole), or the written rule's own kind, `columns` (schema), `fresh`, `blanks`, `values`, `rules`, `scope` (scope, needs), `due`, `reconciled` (reconcile). `numbers` by picture: **amount** `{ rows, range: [low, high], change, days: [{ d, rows, range, state }] }` (the day's rows, the judge's range for it (State.file's `usual`, one figure), the change against the expected count as a fraction, and the 28 days before each with its own judged range; `days` null for a step); **share** `{ column, title, value, label, share, usual: [low, high], with, usualWith, rows, did }` (a part that `surged` or `vanished` has `did`, `with` today's rows with the value and `usualWith` the usual count, and its usual share as one point; **`renamed`** `[{ from, to, label, share, usual }]` where the values that went came back the same day spelled another way, else null: ruling 20, above); **pair** `{ columns, titles, cells, labels, rows, predicted, neverIn }` (State.learned's pairs); **apart** `{ auc, floor, n, days, like, columns: [{ column, title, share }] }` (the top three); **whole** `{ score, cut, highest, days, higher, from, to, top: [{ name, titles }] }` (`highest` the highest score of the days before); **scope** State.file's `scope` with `rows`; **reconciled** `{ rows, keys, usual }`; any other written kind `{ rows, n, column, title, value, share, usual }`. All from State.file, State.learned or the finding's own numbers: nothing estimated | DATA.days[].held/unusual, State.file, State.learned |
| `more` | How many more findings the day has beside the lead (held and unusual, every file and step) | DATA.days[] |
| `off` | How many files and steps were off: `{ files: { held, unusual, n, ids }, steps: { held, unusual, n, ids } }`, each counted once at its worst (a file's own check step is the file) | DATA.days[].held/unusual |
| `heldBack` | What the day held back: `{ n, of, state, out, waitedMinutes, waited, until, how }`: how many outputs (of the day's, forty with no flow added), `state` `waiting`, `kept` or `released` (null where it held none), `out` whether they went out since. **`waitedMinutes` and `waited` are how long they waited, the one number for every screen** (round 5 ruling 6): from the day's first hold to the first moment its outputs went out, whatever went (a fill counts: readers had the day's tables again), or to the clock while they still wait; `until` that moment (null while they wait), `how` `filled`, `asis`, `accept`, `published` or `waiting` (`kept` with null minutes on a day kept back). Mon Mar 11: 185, "3 h", filled at 08:30. **Not** `wentOut.lateMinutes` (2,825, "47 h": how late the day's own file reached readers) and **not** `decided.after` ("47 h": how long after the hold the last decision came). State.impact's `waited` and State.day's `done.after` say the same as `waited` | DATA.days[].waited, the record's moments |
| `when` | `today`, `past` or `toCome`; `noData` true for a day to come, a day whose files haven't arrived, or a day outside the record | clock |
| `files` | `{ expected, arrived, states, byFlow }`. `expected`: the 20 daily files; `arrived`: 20 once the day's files are in, else 0. `states`: `{ fine, unusual, held, decided, refused, notJudged, late }`, how many files were in each state that day, from the calendar's ticks: `held` a file that held a day that still waits, `decided` a file that held a day someone has decided (published or kept back), `late` **null: the record has one arrival a day** (DATA.md §5). They add up to `arrived`. `byFlow`: `[{ flow, name, n, worst, word, tone, states }]`, the four flows that have daily files (HR organisation 2, Inventory 2, Evidence feeds 13, the estate's own 3), each with its files' states and the worst of them (refused, held, unusual, not judged, fine). Null `states` and an empty `byFlow` on a day with no data | `ticks` (DATA.files[].days) |
| `outputs` | `{ of, out, waiting, kept }`, counted as State.outputs counts them: `waiting` the outputs the day kept back while it still holds them, `kept` where the day was kept back, `out` the rest; `of` with the flows added here. Null counts on a day with no data | DATA.days[].waited |
| `wentOut` | When something of the day first went out to readers: `{ at, time, when, afterMinutes, day, later, dayLabel, wd, lateMinutes, lateOwn }` (minutes after its files arrived, 0 on a day that went out on its own as the record has it; `day` the calendar day it went out on, `later` true where that is a later day than its own: Sat Mar 23 went out Sun 24 at 08:15, 1,610 minutes after). **`lateMinutes`**: how late the day's data reached readers, in minutes from the day's first hold (the record's own count, as `decided.afterMinutes`) to the day's **own** data going out (a decision that published what arrived: as is, at a new level, or the file sent again); where its own never went out but a fill did, to the fill, and `lateOwn` is false. Mon Mar 11: filled after 185, its own file out after 2,825 (`lateOwn` true); Sat Mar 23: only a fill, 1,610 (`lateOwn` false). Both null on a day that went out on its own. `wentOut` is null where nothing has gone out | the record's moments; `doneOf` |
| `score` | `{ value, from, fromLabel, change, said, published }`: the day's published score as State.month has it, the day it is set against (the last day before it with a published score), the change in points and signed ("+0.3", "0.0"). `published` false, the rest null, where the day has no published score | `scoreOn`; arithmetic |
| `cause` | `{ file, kind, id, name, short, human, brief, said }`: the day's lead finding in its shortest form (`human`, "Access reviews arrived empty"; `brief` at most six words and one number, as the verdict's cause), as State.month's | DATA.days[].cause |
| `decided` | `{ text, how, word, option, by, at, when, afterMinutes, after, out, steps }` (State.day's `done.steps[]` each also has `from`, the day a fill took its rows from, null for any other decision): what was done (State.month's `done`, said once), who did it last, how long after the day was held (minutes, and "47 h"), whether anything it held back went out, how many decisions. Null on a day nobody decided | `doneOf` |
| `sentAgain` | How many files were sent again for the day, by now | the record's moments |
| `events` | `[{ id, name, kind, label }]`: the events written down by now that cover the day | DATA.events |
| `changes` | `[{ id, said, session }]`: the rule changes that **take effect** that day (not those written down that day) | DATA.changes, the session's |
| `stress` | Only in the stress picture: `{ sources, off }` | the address |

**The stress picture, through State.** `index.html?sources=N&off=K` (N from 21 to 5000; index.html reads `sources` into
`window.__sources`, State reads `off` from `location.search` itself, once): State.cell answers as if N files came each
day and, on a day that had something off, K distinct files were off (K defaults to the day's own count grown by N/20).
`files.expected` and `files.arrived` are N and `files.states` counts N; `off.files` grows to K (held first, in the day's
own proportion; `ids` stay the day's own); `more` and `heldBack.n` grow in the same proportion, each capped by what
exists (N files, the day's outputs); the day's `lead` stays its own; `stress` says both numbers. Nothing else of State
moves. In Node (no address) or with N outside 21 to 5000 there is no stress. The page's cells draw K off files in their
strips (`ticksOfCell`), so a cell and State.cell say the same "+N".

**Plain words for a learned test.** The record says "Rows unlike earlier days: AUC 0.71" and "Unlike any day: hosting
cloud with lifecycle build". State says them once, at `State.load`, as "Rows look unlike earlier days" and "The day as
a whole looks unlike earlier days" (a cause's `human`: "Findings: rows look unlike earlier days"), wherever it gives
words for a screen: a finding's `said` (State.day's `held[]`/`unusual[]`, State.cell's `lead.said`, State.file's
`found`, State.tests' `said`), a cause's `said` and `human` (every selector that has one), a day's `line`. No score, no
"AUC", no parenthesis of column names. The record's own sentence stays beside it as `app` on a finding. The picture
carries the number (`numbers.auc`, `numbers.score` stay as recorded).

**`State.learned(id, d)`**: `[{ id, plain, says, kind: 'learned', mode, state, word, said, detail, numbers, why, nothing, aside? }]`,
always the six in this order: `shares`, `shape`, `hours`, `pairs`, `classifier`, `forest`. `mode` is the file's
(`warn`, or `off`: the forest on Org units, the control catalogue and the control mappings; null for a watched step,
which has no modes in the data); `state` is
State.file's check state (`passed`, `held`, `unusual`, `notJudged`), `off`, or `notArrived`; for a step or a table it is
`unusual` or `held` where the day's findings about it are evidence of the test, `notJudged` where it had nothing to
judge by the same rule as a file's (`nothingToJudge`: its hours every day, no time of day; a table of no rows; **changed
in round 5, ruling 26**, from `passed`), else `passed`. `nothing`: the sentence why a `notJudged` test had nothing to
judge, null on every other state; `aside`: as State.tests' (the whole-day test past its line that said nothing). `said` and `detail`: the
first finding's sentence and detail, null where it said nothing. `why`: why there are no numbers (the forest's or the
classifier's own words; the hours': "The files have no time of day: the hours test has nothing to judge."). `numbers`
is null where the record has none; else, by test:

| Test | `numbers` | Every day, or only where a learned test spoke that day |
|---|---|---|
| `forest` | `{ score, cut, speaks, over, days, higher, scores, from, to, top, why: null }`. **`over`** (round 5): `score − cut`, rounded to a thousandth, so a hair over the cut is drawn as a hair (CMDB Sun Mar 17 0.001, Encryption Tue Mar 19 0.002, Key rotation Mon Mar 18 0.022, Access reviews Sun Mar 10 0.041). `score`: the isolation forest's score for the day (0 to 1); `cut`: what it must pass (0.5 or the highest learned day's, the larger); `speaks`: `score > cut`; `days`: the earlier days it learned from; `higher`: how many of them scored as high or higher (0: odder than every one). `scores[]`: each learned day's own score in day order, rounded to two places, from `from` to `to` (a strip of ticks). `top[]`: what set the day apart most, `{ name, columns, titles, said, credit, values, together }` (`said` is the app's words with today's number and the usual). **`values`** (round 5): the coded values its words name, read back from them only where each names a column and one of its values the record counts every day ("status pass", "hosting cloud with lifecycle build"), each `{ column, title, value, label, n, of, share, usual, range, by, beyond, moved, days }` against the 28 days before (as State.apart's values, below); null where the words name none. **`together`** is always null: the record keeps no count of two values together on a day (DATA.md §5), so how often CMDB's cloud and build went together on Sun Mar 17 is not in it | `score`, `cut`, `speaks`, `days`, `higher` every day for a file; `scores`, `from`, `to`, `top` only on a day a learned test spoke (else null). A step: only on such a day |
| `classifier` | `{ auc, floor, speaks, over, z, n, days, like, columns, why: null }`. **`over`** (round 5): `auc − 0.7`, the AUC it must reach (Findings Tue Mar 19: 0.011). `auc`: held-out AUC (0.5 chance, 1 told apart every time); `floor`: the highest AUC random labels reached on the same rows; `speaks`: an AUC of 0.7, four standard errors over chance and 0.05 over the floor; `z`: standard errors over chance; `n`: rows a side; `days`: how many like days it compared with; `like[]`: those days; `columns[]`: `{ column, title, share }`, what tells the day's rows apart, each column's share of the AUC lost when its values are shuffled, the largest first | `auc`, `floor`, `speaks`, `n`, `days` every day for a file; `z`, `like`, `columns` only on a day a learned test spoke (else null). Never for a step: its kept rows are a run's table (DATA.md §5) |
| `shares` | `{ found: [{ kind: 'share' or 'gone', said, severity, was, column, title, value, label, share, usual, expected, n, of, moved }] }`: each share that spoke, with the judge's range (`usual`, `expected`, 0 to 1), the rows with the value (`n`) of the day's rows (`of`), `moved` (rows between today's count and the count at its usual share), and **`by`** (round 5): how far outside the judge's range the share stood, in share, 0 inside (Backups' Completed on Mon Mar 11: 0.303). **Every value's share every day, and its usual range, is already in `State.file(id, d).values`** | Only on a day it spoke |
| `pairs` | `{ found: [...] }`: a new pair (`kind: 'pair'`: `columns`, `titles`, `cells` (the values together), `labels`, `rows`, `predicted: 0`, `neverIn`: the days of history it was never seen in) or a pair beyond what its columns predict (`kind: 'combo'`: `columns`, `titles`, `cells`, `labels`, `rows` together, `predicted` from the two columns' own counts and the usual odds, `within` `[low, high]` the rows the judge's range allows, `first` and `second`: the rows with each value, `of`: the day's rows); each with `said`, `detail`, `severity` | Only on a day it spoke |
| `shape` | `{ found: [{ column, title, quantile, value, usual, expected, said, severity }] }` | Only on a day it spoke: none did in the two months |
| `hours` | Always null, with `why` | |

On a day a learned test spoke (state `held` or `unusual`), its `numbers` are there: 15 of the 15 file-days of the
record, among them Findings on Tue Mar 19 (AUC 0.711 against three like days, Status and Scanner telling the rows
apart), CMDB on Sun Mar 17 (the forest past every one of 201 days), Backups on Mon Mar 11 (a new pair, Pass with
Partial, 469 apps, never together in 223 days), Findings on Tue Feb 20 (every severity gone) and, on a step, Platform
impact on Thu Mar 7 (log-dc on 9.1% of results, usually 10 to 13%).

**`State.file(id, d).past`**, beside `days`, `rows`, `n`:

| Field | What it is |
|---|---|
| `list[]` | Each of the 28 days before (as `days`): `{ d, label, rows, state, word, tone, like, judged, usual }`. `state` is the file's state that day (`fine`, `unusual`, `held`, `refused`, `notJudged`), or `decided` (word "Decided") for a held day someone has decided; `tone` as the calendar's. `like`: whether the judge's pattern takes the day as like the selected one, the days the history doesn't learn from left out (a held day not published as is); null where the data has no verdict for the selected day. `judged`: the judge's own range for the rows as it stood that day; `usual`: the same, one usual (the map's middle of the 28 days before only where the judge kept none) |
| `few`, `fewBelow` | (round 5) `few` is true where the days before are under `fewBelow` (7): too few to draw as a shape, draw them as dots (ruling 1). The record keeps no day before Thu Feb 1, though the judge read six months: Findings on Sat Feb 3 has 2 days before, and the judge's band is wider than they are |
| `pattern`, `likeMeans` | `weekly`, `monthly` or `none`, and in words ("Every day of the four weeks before"). Findings is monthly; every other file `none`, so its like days are the 27 before, less the days left out |
| `likeBefore[]` | The like days before the record's first day (in January), which `list` can't hold |
| `judged` | The judge's range for the selected day itself (`[low, high]`), every day; `State.file().judged` has it only where the day's finding does |

"Usual" is thus three things, each said: `usual` on a file and on `past.list` is the map's, the tenth to the ninetieth
percentile of the 28 days before; `judged` is the judge's, its model of the days before (the weeks and the month before,
by the pattern) as the record's verdicts used it; a coded value's `usual` in `values` is the judge's where the day's
finding has it, else the map's.

**`State.impact(d)`**: `{ d, label, outcome, word, state, waits, n, of, out, kept, bySection, byLayer, product,
pipeline, outputs, readers, since, waitedMinutes, waited, score, held, path, choices, reads, groups }`. A day that held nothing
back has `n` 0, `out` = `of`, empty lists and `score` with the day's own.

| Field | What it is | From |
|---|---|---|
| `state` | `waiting` (it still holds them), `kept` (kept back), `released` (they have gone out since); `waits` true while they wait | `dayKnown` |
| `n`, `of`, `out`, `kept` | The outputs the day held back, of all; those that went out and are safe (`of − n` while it waits); those kept back | DATA.days[].waited |
| `groups[]` | **The one grouping of what a day holds back** (round 5 ruling 6): every section of the pipeline in the record's order, each `{ name, label, product, n, of, names, flows, outputs }`, `n` 0 where nothing of it waits (all five on a day that held nothing). `label` is what to show: the section's name ("Org", "Bronze", "Apps", "Posture"), and for the section whose tables all carry a contract (`product` true) the product's own title, "Control Posture v1" (DATA.flow.product.title). `flows` names the flows its outputs belong to (`{ id, name }`: Bronze is Inventory's and Evidence feeds' checked files), so a screen that says a flow says the same group; `outputs` are the waiting ones as `outputs[]` below (each has its `flowName`). Wed Mar 27: Bronze 1 (Evidence feeds' access_reviews_checked), Posture 5, Control Posture v1 5 of 13. The `n`s add up to `n`. Use this, not a grouping of your own | DATA.outputs[].section, `.contract`, `.flow`; DATA.flow.product.title |
| `bySection[]`, `byLayer[]` | The waiting outputs grouped by notebook (Bronze, Org, Apps, Posture, Product) and by layer (bronze, silver, gold): `{ name, n, of, names, outputs, contracts }`. `of`: the group's outputs in all; `outputs[]`: `{ id, name, rows, day, noun }`, the rows readers still see in each, of the day readers have meanwhile (null once released), and what a row is; `contracts`: how many have a declared contract. Each list's `n` adds up to the day's `n` | DATA.outputs[].section, `.layer`, `.contract`, `.noun`; `readersHave` |
| `product`, `pipeline` | `{ n, of, names }`: the waiting outputs people read as the published product, and the steps inside the pipeline. **What tells them apart in the record is the contract**: the flow declares one (ODCS, `flow.json` `contracts`) for each of the 13 tables of the Product notebook and for nothing else | DATA.outputs[].contract |
| `outputs[]` | Each waiting output: `{ id, name, flow, flowName, section, layer, noun, role: 'product' or 'pipeline', contract, dashboard, readers }`; `dashboard` true for the six tables the posture dashboard reads | DATA.flow.product.tables |
| `readers`, `since`, `waitedMinutes`, `waited` | The day readers see instead (`readersOf`: `day`, `label`, `now`, `nowLabel`, `movedOn`, `said`), since when the day has waited (the moment it last came to wait), and how long its outputs waited, State.cell's `heldBack.waitedMinutes` and `waited`: to the clock while they wait ("2 h"), to the moment they first went out once they have ("3 h" on Mon Mar 11). **Changed in round 5**: until then a day released long ago said the time from its `since` to the clock ("19 days" on Mon Mar 11 at the record's end) | `readersOf`, `dayKnown`, `outputsWaited` |
| `score` | `{ out, value, last }`: whether the day's score is out, its value, and the last published score before it (`{ d, label, value }`) | `scoreOn` |
| `held[]` | The files that held the day: `{ id, name, flow }` | DATA.days[].held |
| `path` | `{ from, to, nodes, edges }`: the way from the held files to the waiting outputs, every dataset on a path between them (the held files first) and the edges `[from, to]` among them, as ids. Null where no file held the day | DATA.graph |
| `choices[]` | What each option of the decision sheet would do, from the day's recorded sheet (State.day's `choices`): `{ choice, label, said, rows, noun, day, recommended, why, releases, may, share }` (`share` as State.day's choices: each choice's share of the value that held the day, on the day readers would get, beside its band; null where no share held it). `releases`: how many of the waiting outputs it lets out: all `n` for a choice that publishes (as each recorded decision's `released` did), 0 for keep and wait. Empty where nothing waits | `choicesOf` |
| `reads[]` | The readers the record names of the waiting outputs: `{ kind, id, name, reads, waiting, source, … }`. `dashboard`: the posture dashboard (Control Posture v1) and the six tables it reads (`DATA.flow.product.tables`); `catalogue`: a catalogue flow whose steps read a waiting output, with `added` (Certificates reads TLS checked; Ownership reads Apps, App owners and Org units: `DATA.catalogue[].steps[].reads`); `page`: a page of the site that shows a flow this one reads, with `href` (Evidence feeds' own page, which shows the feeds' checked files: `DATA.flow.pages`). The record has no reader who looked | as `source` says |

**`State.coming(d)`**: `{ d, label, now, files, arrival, changes, events, named }`, as known at the clock.

| Field | What it is | From |
|---|---|---|
| `files[]` | The daily files still to arrive on the day (all 20 where its files haven't arrived by now, else none): `{ id, name, flow, exported }`, `exported` the time its system exports it each day ("01:10") | DATA.files[].exported |
| `arrival` | When a day's files usually arrive: `{ time, days, of }`, the commonest arrival time of the days arrived by now ("05:25", on 56 of 56) | DATA.days[].arrived |
| `changes[]` | The rule changes written down by now that take effect after the day: `{ id, from, fromLabel, said, kind, recorded, inDays, session }`, the soonest first | DATA.changes, the session's |
| `events[]` | The events written down by now that begin after the day: `{ id, name, from, until, kind, label, inDays }` | DATA.events |
| `named` | The calendar's next named day after it: `{ d, label, name, holiday, inDays }` (after the record: Tue Apr 9, Patch Tuesday, from `DATA.flow.namedAhead`) | DATA.flow.named, `.namedAhead` |

**`State.apart(d, id)`** (round 5 ruling 3): what the test that tells days apart (the classifier) found, said by values,
not importances. `{ d, label, file: { id, name, short }, state, word, sure, like, columns, odd, reading, note }`. Null
on a day the test did not speak of the file (its like days and columns are kept only then), for a step (the record has
no classifier of a step), for a fixed file and before the day's files arrive. In the two months it speaks twice, both of
Findings: Tue Feb 20 and Tue Mar 19.

| Field | What it is | From |
|---|---|---|
| `state`, `word` | The test's state on the file that day (`unusual`; `held` where it held), as State.tests has it | `checksOf` |
| `sure` | How sure the test is, to say small: `{ auc, floor, z, n, days, needs, per100, floorPer100, said }`: Mar 19 0.711, floor 0.507, z 5.1, 200 rows a side, 3 like days, needs 0.7; `per100` 71 and `said` "71 in 100" | DATA.learned[].spoke[].classifier |
| `like[]` | The days it compared with, in order: `{ d, label, short, inRecord, rows, outcome, word, state, unusual, held, published, odd, why }`. `state` is the file's own state that day (`fine`, `unusual`, `held`, `notJudged`), `unusual`/`held` from it; `outcome`/`word` the day's; `inRecord` false for a like day before Thu Feb 1 (Feb 20's are Jan 19 to 21: `outcome`, `word`, `state`, `published` null, `rows` from the history). **`why`**: why that day was itself off, three words at most: the odd day's reading ("in capitals"), else the short name of the check that spoke of the file that day; null on a day that was not off. Mar 19: Feb 18 fine, Feb 19 not judged (Presidents' Day), **Feb 20 unusual, "in capitals", `odd` true** | DATA.days, DATA.files[].days, the day's findings |
| `columns[]` | Each column the test credits, the most first: `{ column, title, credit, role, counted, values, note }`. `credit` is the share of the AUC lost when its values are shuffled: how much the test leaned on it, **not** which way anything moved. `counted`: `daily` (the record counts it every day: DATA.files[].values), `compared` (counted for this test on the day and its like days only: a text column, DATA.learned[].spoke[].classifier.counted) or null (not counted: `values` empty and `note` says so). Mar 19: Status 0.609 daily, Scanner 0.386 compared, Found by 0.005 daily | as said |
| `columns[].values[]` | Each value seen on the day or on any like day, those seen on one side only first, then by the day's share: `{ value, label, n, share, usual, range, by, beyond, moved, on, only, onlyOn }`. `n`, `share`: the day's count and its share of the column's count. `usual`: the middle of the 28 days before (tenth to ninetieth percentile, State.file's `last28`), `range` their lowest and highest, `by` and `beyond` how far outside each the share stands (in share, 0 inside), **`moved`**: `by` half a point or more (why half a point: below). All five null for a column counted on the compared days only (Scanner: no usual is kept). `on[]`: the value on each like day, `{ d, n, share }` (null where that day is not counted). **`only`**: `today` (seen today, on no like day), `comparison` (seen on a like day, not today; `onlyOn` which) or null. Mar 19: active 67.2% (usual 66.8–67.3), fixed 31.2% (30.9–31.3), new 1.1%, re-opened 0.5%, each within half a point; ACTIVE, FIXED, NEW, RE-OPENED 0 today and 66.8%, 31.7%, 1.0%, 0.6% on Feb 20 only; Scanner scn-cloud 52.9% today, 52.7, 52.9, 52.9 on the like days | DATA.files[].values, `.classifier.counted` |
| `odd` | The comparison day that is the odd one, or null: `{ d, label, short, column, title, values, share, why, said }`. Found from the values, never from a date: a like day is odd where values only it has (not today, not the other like days) make up a tenth of its rows or more in a credited column, and it is the only such day. `why` says what the values are: **"equal when case is ignored"** where each matches a value of today's within two points of share once case and the spaces around it are ignored (then `said` "in capitals", "in small letters", "with stray spaces" or "in another case"; the same test as the day's headline, ruling 20), else "values not seen today" (`said` "with other values"). Mar 19: Feb 20, Status, ACTIVE…RE-OPENED on 100% of its rows, equal when case is ignored, in capitals | arithmetic on the above |
| `reading` | One short honest reading for a headline: `{ kind, said, head }`, `said` six words at most, `head` the file's short name, a colon and `said`. `kind`: `comparison-day` (a like day is the odd one: "compared with a day in capitals"), `values` (the day's own values moved: values only today, each a value of the like days spelled another way, "status in capitals" on Feb 20 with `renamed` as State.cell's lead has it (ruling 20), or "Status has new values"; else the value furthest past half a point, "Status active up 2.1 points"), `together` (nothing alone moved: "no value moved alone") | arithmetic on the above |
| `note` | The columns with nothing counted, in a sentence; null where every credited column has values | |

Why half a point. The middle band of the 28 days before is no signal alone: a fifth of the days before sit outside it by
construction, and on a day every check passed a third of the values do (Tue Mar 26: 40 of 124), by a few tenths of a
point. Half a point past it is a move a person can see on a share axis. The lowest and highest of the days before are
no signal alone either: one odd day stretches them (Feb 20's capitals put Status active's range at 0% to 67.5% for the
four weeks after it). So a value has moved where it stands half a point or more outside its middle band, and both are
given for the picture.

What the record does not hold, so State.apart does not say it: **why the test credits Scanner**. Scanner's mix is the
same on Mar 19 and on each like day (counted from the files); the credit is the model's own split, an interaction under
Status, and the kept rows it learned on are not in the record. Draw Scanner's values as the same, not as odd.

**`State.calm(d)`** (round 5 ruling 4): a day with no finding, said with calm content. `{ d, label, outcome, word, files,
closest, checks, out, wentOut, arrived, score, coming }`. Null on a day with any finding (held or unusual, a file or a
step) and on a day whose files have not arrived.

| Field | What it is | From |
|---|---|---|
| `files[]` | The 20 daily files: `{ id, name, short, flow, flowName, rows, usual, usualOf, exported, arrived, used, check, checks, why }`. `usual` the judge's range for its rows (as State.file's); `exported` the time its system exports it ("04:40"), `arrived` the day's one arrival ("05:25": the record has one a day). **`used`**: how much of its room toward speaking the day used, 0 at the middle and 1 where a check would speak, the most over its checks (below); `check` the check that came closest; `checks[]` each one, the closest first: `{ check, short, word, used, numbers }`. `used` null, with `why`, where no check of the file has numbers for the day (once in the record: the control catalogue on Mon Feb 19, Presidents' Day, when the judge kept no range for its rows and it runs neither learned test that has numbers). Over the 42 calm days no file reaches 1. Wed Mar 20's closest call is Findings told apart at 0.92 (AUC 0.684): the echo of Feb 20's capitals, a day after Mar 19 | below |
| `closest` | The closest call of the day: `{ file, name, short, check, checkShort, used, numbers, label }`; `label` the file's short name and the check's word where that is three words or fewer ("Pen tests band", "EDR told apart"), else the short name alone. **Tue Mar 26: Pen tests, the whole day, 0.606** (score 0.597, cut 0.680, the middle of its 28 days before 0.470); Thu Mar 14: Key rotation's whole day, 0.876, four days before its finding; Wed Feb 7: Pen tests' band, 0.349 | below |
| `checks` | The checks as counts by kind, as State.tests says each: `{ written: { ran, asUsual, notJudged, off }, learned: {…} }`. Mar 26: written 180 ran, 180 as usual, 20 off (`needs`); learned 95 ran, 95 as usual, **22 not judged** (the hours on 20 files, Cloud assets' forest, the catalogue's classifier), 3 off | State.tests |
| `out` | What went out: `{ n, of, product: { n, of, label } }`: 40 of 40 outputs, 13 of 13 tables of Control Posture v1 | State.cell, State.impact's `groups` |
| `wentOut` | `{ at, time, usual: { time, days, of }, against }`: when it went out, the commonest time days that went out on their own went out at, and the difference in minutes (05:25, 05:25 on 51 of 51 days, 0) | the record's moments |
| `arrived` | `{ at, time }` | DATA.days[].arrived |
| `score` | As State.cell's: 93.6, "0.0" from Mon Mar 25 | `scoreOn` |
| `coming` | `{ changes, events, named, going, today }`: State.coming's changes, events and next named day (as known at the clock), the events going on that day and the rule changes taking effect that day (State.cell's `events`, `changes`). Mar 26 at the record's end: the SBOM control declared from Thu Mar 28, in 2 days; Patch Tuesday in 14 | State.coming, State.cell |

How a file's room is measured, check by check (`checks[].numbers`):

- **Rows** (`amount`): `{ rows, expected, range, off, limit }`. In a gated flow a count is told only past a twentieth
  of the expected count (core/news.ts `MATERIAL.relative`), so `used` = |rows / expected − 1| / 0.05. The judge's
  unrounded expected count is not in the record on a day it passed: `expected` is the middle of its rounded range (an
  approximation, said). A count must also leave the range and pass its rows' floor to speak, so this is the nearest
  it could be. Exceptions on Mar 26: 260 against 263, 1.1% off, 0.228.
- **A written band** (`values`): `{ rule, column, value, label, share, low, high, usual, says }`, the band as it stood
  that day (WAF's Fail at 15% before Mon Mar 25), and `usual`, the value's last-28 usual `[low, high]` as State.file
  gives it (null on the record's first two days). `used` counts from the usual: 0 inside it, 1 at the band's edge on
  the side the value moved to; for a band from 0% (all of Larkspur's), (share − usual's high) / (high − usual's high),
  never under 0; the mirror for a band to 100%. With no usual, or a usual at or past that edge: share / high, (1 −
  share) / (1 − low), else the distance from its middle over half its width, as before. Pen tests' Not assessed on Mar
  26: 2.2%, its usual 0.7–2.0%, its limit 5%: 0.071.
- **The whole day** (`forest`): `{ score, cut, middle, days }`. `used` = (score − middle) / (cut − middle), 0 below the
  middle, where `middle` is the median of the file's own recorded scores over the 28 days before (CMDB's sit about
  0.54, Vault's about 0.43: no one middle fits every file). None under seven days before.
- **Told apart** (`classifier`): `{ auc, floor, needs }`. `used` = (auc − 0.5) / (0.7 − 0.5), from chance to the AUC
  it must reach.
- **Not used: the per-value "last 28" bands.** On Mar 26, 40 of 124 coded values sit outside them while every check
  passed: drawn as a signal they would light a third of the values on a normal day. **Not measured: the shares test**:
  the judge's share ranges are kept only on days a share spoke, so a calm day's share room is not in the record.

### Acts

| | |
|---|---|
| `State.decide({ date?, choice, from?, reason?, who? })` | Decide a paused day. `choice` is one of `State.day(date).choices`: `keep` (the last good day), `fill` (from the day `from`; the first offered where none is named), `asis`, `accept` (the new level), `corrected` (a file sent again), `wait` (for the file). A reason is asked for; the recommended choice takes the app's own. Returns `outcome`, `how`, `word`, `mark`, `released` (outputs it let out), `readers`. Refused, with `why`: a day to come, not arrived, not paused or decided already; a choice the day does not offer; one the person may not take ("Sloane Marsden may not accept a new level: Owner may"); no reason |
| `State.acceptLevel({ file, from?, reason, who? })` | Accept a file's new level from a day it holds, so it stops pausing. The security lead may not: the data says who may |
| `State.publishCorrected({ date?, reason, who? })` | Publish the file that was sent again |
| `State.tryRule({ file, rule, value, days? })` | Which of the last `days` (14; a number past the record gives every recorded day) a band would have paused, as it is and as it would be: `{ days: [{ d, label, n, of, share, was, now }], was: { low, high, paused, days }, now: {…}, most, same, said }`. `rule` is the rule's id, or `{ column, value }`; `value` the new upper bound (a share from 0 to 1), or `{ low, high }`. A bound outside 0 to 1, or a rule that is no band: `{ ok: false, why }`. No act: nothing is recorded |
| `State.changeRule({ file, rule, value, from?, reason, kind?, who? })` | Record a band's change from a day to come. `kind`: `business` (default), `retuned`, `corrected`, `source`. The rule then has it `coming`; the calendar's day has it in `changes`. "It was" is the band as it will stand that day (10%, once the record's own change from Mon Mar 25 is known). A second change of the same band made here takes the place of the first, and its record entry says so. `from` is the next day to arrive where none is named. Returns `change`, `tried` (the trial on the last 14 days) and `coming`. Refused: no reason, a day that is not to come, the band as it is or will be, the very same change said twice |
| `State.addFlow(id)`, `State.removeFlow(id)` | Add a catalogue flow: its card joins `canvas('top')`, its outputs `outputs()`; `firstRun` is its run. `removeFlow` of a flow that was not added here: `{ ok: false, why }` |

### The builder: `State.build`

A small state machine on real files. `get().step` says where it is: `files`, `checks`, `join`, `output`, `run`, `save`,
`done`; begun from the catalogue it is `catalogue`, then `done` once `State.addFlow` has added a flow (`get().added`).
`get().next` says the step in words ("Run the first day"; "The first day is paused: change the check that holds it,
then run it again"). It builds on, and first runs, the latest day whose files have arrived (today, in the three `new-`
scenarios).
Its steps are not acts: they are changed in the builder, and `State.undo` neither takes one back nor loses the draft.

| | |
|---|---|
| `start('files' or 'catalogue', { name? })` | Begin. `offered` is the scenario's three CSVs. `'catalogue'` also returns the `catalogue`; a draft begun there reads no file (`readFile`, `join`, `output`, `runFirstDay` and `save` are refused, with `why`), and its `checks` and `canvas` are null. `'folder'` is refused: opening a folder is not acted out |
| `get()` | `{ mode, name, day, dayLabel, offered, files, map, checks, joins, output, ran, held, saved, step, next, added, canvas }`; null before `start`. `map` is what the flow adds to the data model: its files and the model's links among them. `checks` is every check proposed so far, across the files, in one line: `{ n, tried, of, days, labels, files, untried, said }`, "38 checks: would have paused 0 of 55 days" (null until a file's checks have been asked for). `canvas` is the flow so far in the shape of `State.canvas()`; after a first run a check holds, its `hold` reaches what is built from the held file (`waits`: the file's checked rows, and the output where it reads them). A first day that is paused publishes nothing, so an output that does not read the held file waits too: it is `waiting` off the path, and counted in `hold.elsewhere` |
| `readFile(name)` | The proposal: `{ file, name, path, rows, row: { one, noun, said, kind }, key: { columns, titles, said }, columns, joins, joinedBy, sample, sampleNote, certain, unsure: [{ about, said, ask }], mismatch }`. A column has the data's own fields (`name`, `title`, `means`, `type`, `role`), and a coded column also `labels`, `bad` and its `values` that day (`value`, `label`, `n`, `share`). `sample` has at most five rows and its own `said`: "A sample: the first 5 of 1,438 rows", or "A sample: 5 of 2,416 rows" where they are not the file's first; null, with a `sampleNote`, where the data carries none (Exceptions). `mismatch` is null where every column is known |
| `confirm({ file, readAs? })` | Confirm it. A column under another name needs `readAs: true` |
| `proposeChecks(file)` | `{ of, checks: [{ id, plain, says, group, on, mode, tried: { n, of, days, labels, said, series }, tight, tightSaid, loosen }], said }`. Every check is tried on the days recorded: "would have paused 0 of 55 days". One cannot be tried (`tried.n` null, "not tried here": due dates). A band (a check with a `column`, `value`, `low`, `high`) has in `tried.series` each day's share and `out`: mark the days from `out`, not from a share rounded for show (the tight band's days sit within a tenth of a point of its bounds); `series` is null for a check that is no band, and for one switched off. `tight` is true on a band proposed with no room, with `tightSaid` and `loosen: { low, high, says, tried, said }` (the band to move it to, tried already); on every other check they are `false`, null and null |
| `setCheck({ file, check, on?, mode?, low?, high? })` | Switch it, or move a band. Returns it tried again, with `firstDay.passes` |
| `join({ left, right, on })` | `{ matched, unmatched, said, sample: { columns, rows } }` |
| `output({ name, about?, where?: { column, value }, columns?, contract?: { purpose } })` | `{ name, rows, columns, contract }` |
| `runFirstDay()` | `{ files, joins, output: { name, rows }, published, held, said }`. It needs every file confirmed and an output named |
| `save()` | `{ folder, files: [{ name, what, bytes, size, text }], total, said, illustration }`. It needs an output named, and does not wait for the first day: saved before the day has run or while it is paused, `saved` is true and `step` stays `run` (anything changed in the draft after that sets `saved` back to false). A save is an entry in the record (`entry`); saved again with nothing changed since, it returns the same entry and records nothing more. `State.undo` does not take a save back |
| `cancel()` | |

## 3. The scenarios

The address's `#name` chooses one; the default is `today-empty`. Each fixes today and the clock. Days after today are
still to come; days before show what the record said of them by then.

| Scenario | Today, clock (UTC) | Journeys | The landing page's line | Still to come (`State.later()`, the quiet days left out) |
|---|---|---|---|---|
| `today-empty` | Wed Mar 27, 05:40 | B1, C4 | Wed Mar 27 is paused · Access reviews arrived empty · 11 of 40 outputs wait · readers see Tue Mar 26 | 8 items: Thu Mar 28 arrives and the Control catalogue pauses it (05:25); the Owner writes down the catalogue's fifteenth control (09:10); Sloane Marsden agrees (09:15); the day is run again, and restated (09:25); Fri Mar 29 arrives with something unusual in Requirements; Sat 30 and Sun 31 are quiet. Nobody decides Wed Mar 27 in the record |
| `today-mislabel` | Mon Mar 11, 08:00 | B2 | Mon Mar 11 is paused · Backups: last job Completed on 64% of rows, usually 94–97% · 11 of 40 outputs wait · readers see Sun Mar 10 | 31 items. First: Sloane Marsden fills Mon Mar 11 from Sun Mar 10 (08:30); Tue Mar 12, quiet; **The backup team sends Monday’s file again · Wed Mar 13, 03:10**; Sloane Marsden publishes it (04:30). Then the rest of March |
| `today-shift` | Tue Mar 5, 08:25 | B3 | Tue Mar 5 is paused · Logging: Log pipeline east up 60% · 11 of 40 outputs wait · readers see Mon Mar 4 | 40 items. First: Sloane Marsden publishes Tue Mar 5 as is (08:30); Wed Mar 6 arrives and Logging pauses it again (05:25); the Owner accepts the new level (08:40); Thu Mar 7 arrives, published |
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
record's change of the same band while that is still to be written down; once it is known (after 16:30 in `today-rule`)
the session's change is laid over it, and says "it was 10%".

**Where a journey ends, and what the landing page then says.** B1: "Wed Mar 27 is not published". B2: the corrected file
is published at Wed Mar 13, 04:25, an hour before that day's own files: `verdict()` is then about today, state
`notArrived`, "Wed Mar 13’s files have not arrived yet · readers see Tue Mar 12" (`lead` "Today’s files have not arrived
yet"). B3: Thu Mar 7 "went out, with something unusual", and its cause is a published table, not a file
(`cause.file` null, `cause.kind` `output`: open `cause.subject`). `month-end` once Wed Mar 27 is decided: "Nothing has
arrived for Mon Apr 1 · readers see Sun Mar 31". A landing page draws all four.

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
p.sample; p.sampleNote;                         // null, 'The data carries no rows of Exceptions for Tue Mar 26.'
State.build.readFile('cmdb_apps_2024-03-26.csv').sample.said;        // 'A sample: 5 of 2,416 rows'
State.build.readFile('access_reviews_2024-03-26.csv').sample.said;   // 'A sample: the first 5 of 1,438 rows'
b.offered.map((f) => State.build.confirm({ file: f.file }).confirmed);   // [true, true, true]
State.build.get().map;                          // 3 files and 2 links: the map grows
State.build.proposeChecks('access_reviews').checks.map((k) => k.tried.said);   // 'would have paused 0 of 55 days' five times, 'not tried here' (due dates), '…, and marked 1 to look at' (the learned checks)
State.build.proposeChecks('cmdb_apps').said;    // 'No check would have paused any of the 55 days recorded'
State.build.proposeChecks('exceptions').said;   // the same
State.build.get().checks.said;                  // '38 checks: would have paused 0 of 55 days'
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
State.build.runFirstDay();                      // { ok: false, why: 'Name what the flow publishes first' }: a first day needs an output
State.build.output({ name: 'overdue_access_reviews', where: { column: 'status', value: 'fail' } });
State.build.runFirstDay().said;                 // 'Paused: Access reviews is held by its check (Pass between 93.9% and 95.3% of apps). Nothing is published.'  (today is one of the six)
State.build.get().canvas.hold;                  // cause 'access_reviews'; waits ['access_reviews_checked', 'overdue_access_reviews'], each reached by its path
State.build.setCheck({ file: 'access_reviews', check: t.id, low: t.loosen.low, high: t.loosen.high }).tried.said;   // 'would have paused 0 of 55 days'
State.build.runFirstDay().published;            // true
```

**B1 · quick** (`#today-empty`)

```js
const v = State.verdict();                      // v.paused, v.cause.human 'Access reviews arrived empty', v.waits.n 11 of 40, v.readers.day '2024-03-26', v.action.label 'Decide'
v.lead; v.detail;                               // 'Today is paused', 'Access reviews arrived empty': the headline's two tones
State.day().choices.map((c) => c.label);        // 'Keep Tue 26' (recommended), 'Fill from Tue 26', 'Fill from Wed 20', 'Publish as is', 'Wait for the file'
const r = State.decide({ choice: 'keep' });     // the recommended choice takes the app's own reason
r.toast;                                        // 'Wed Mar 27 is not published: readers keep Tue Mar 26'
State.waiting();                                // []
State.verdict().line;                           // 'Wed Mar 27 is not published · Access reviews arrived empty · decided by Owner · readers keep Tue Mar 26'
State.verdict().lead;                           // 'Today is not published'
State.record()[0];                              // { who: Owner, at: '2024-03-27T05:40:00.000Z', why: 'Something is wrong in the rows: …', session: true, … }
App.toast(r.toast, { undo: () => State.undo(r.undoToken) });
```

**B2 · detailed, fixed in two steps** (`#today-mislabel`)

```js
State.canvas('top').hold;                       // cause 'flow:feeds', 10 wait here, 1 elsewhere; path: flow:feeds > results > coverage > effective > …
State.canvas('feeds').focus;                    // 'backup_jobs': the flow entered opens on what holds it
State.replay();                                 // arrive, cause, stop, wait, readers, decide: the hold replayed
const f = State.file('backup_jobs');
f.picture;                                      // { kind: 'mix', column: 'last_state' }: draw its mix, not its count (1,486 rows is no problem)
f.values.find((c) => c.column === 'last_state').values[0];   // Completed: n 950, shareSaid '64%', usualSaid '94–97%', off true
f.sample.rows;                                  // the first 8 of 1,486
State.decide({ choice: 'fill', from: '2024-03-10', reason: 'The export mislabelled them…' });   // released 11
State.file('backup_jobs').readers;              // { day: '2024-03-11', rows: 1485, own: true, how: 'filled from Sun Mar 10', … }: readers have the day, filled
State.replay().find((x) => x.step === 'readers').text;   // 'Readers kept Sun Mar 10 until Mon Mar 11 went out.'
const a = State.advance();                      // later: Tue Mar 12 goes out on its own, then
a.happened.pop().said;                          // 'The backup team sends Monday’s file again · Wed Mar 13, 03:10'
State.compare('backup_jobs', '2024-03-11').said;   // '477 of 1,486 rows differ, all in last_state.'
State.publishCorrected({ date: '2024-03-11', reason: 'Monday’s own file' });   // how 'corrected', released 11
State.day('2024-03-11').versions.map((x) => x.went);   // ['Filled from Sun Mar 10', 'Published']
State.verdict().line;                           // 'Wed Mar 13’s files have not arrived yet · readers see Tue Mar 12': it is 04:25, before the day's files
```

**B3 · the data is fine** (`#today-shift`)

```js
State.verdict().going[0].name;                  // 'Log pipelines move to the cloud': what was going on
State.file('logging_coverage').values.find((c) => c.column === 'pipeline').values;   // log-east 1,060, 53%, usually 33.2–33.3%; log-dc 163, 8.2%, usually 42.9–43.1%
State.decide({ choice: 'asis', reason: 'The migration was planned: the change is real' });
State.advance();                                // Wed Mar 6’s files arrive, and Logging pauses the day
State.acceptLevel({ file: 'logging_coverage', from: '2024-03-06', reason: 'The migration is done' });   // how 'accepted'
State.advance();                                // Thu Mar 7 arrives: published. It stops pausing
State.verdict().cause;                          // { file: null, kind: 'output', id: 'platform_impact', name: 'Platform impact', subject: { kind: 'output', … } }: unusual in a table, not a file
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
State.month('2024-03').days[24].changes;        // [{ id, role: 'from', coming: true, said, session: true }]: the calendar shows it coming (Fri Mar 22 has it too, role 'recorded')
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
s.bars.filter((b) => b.key === 'decided').length;   // 6, as s.states says: each bar counts under one state
s.text;                                         // 12 lines for a copy: the month, the answer, the quote and its two caveats, a line a day
```

**C2 · detailed: "Why did coverage fall on the 28th?"** (`#month-end`)

```js
const sc = State.score();
sc.cuts[0];                                     // { series: 'coverage', d: '2024-03-28', label: 'Thu Mar 28', change: 'sbom-declared', step: -8.3, said: 'coverage by −8.3, from 99.1 to 90.8' }
sc.notes;                                       // what to write on the chart: two events, three changes (each `title` in plain words)
sc.checks.failingSaid; sc.checks.evidenceSaid; sc.checks.coverageSaid;   // three facts, said apart: never coverage beside the count
sc.adjusted.coverage;                           // the line with the step taken out (99.1 on Thu Mar 28)
const ch = State.change('sbom-declared');
ch.step.moved[0]; ch.step.said;                 // { measure: 'coverage', without: 99.1, with: 90.8 }, 'its own step: coverage by −8.3, from 99.1 to 90.8; the score not at all'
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
State.file('logging_coverage', a.day).sampleNote;   // 'The data carries this file’s rows for Mon Mar 4, Tue Mar 5 and Wed Mar 6 only: …': the row is in a.apps[0].evidence, not in the panel
```

**C4 · is the number right? "Access reviews shows nothing. Did everyone fail?"** (`#today-empty`)

```js
State.search('access reviews')[0].subject;      // { kind: 'file', id: 'access_reviews', date: '2024-03-27' }; its mark: { state: 'held', word: 'Held the day', tone: 'bad' }
const f = State.file('access_reviews');
f.strip;                                        // March as a strip: Sun 10 unusual, today held, the 25 other days so far fine, the 4 after today to come
f.said; f.scope.missing;                        // '0 rows · lower than all of the last 28 days', 1438
f.values[0].values.map((x) => x.n);             // [0, 0, 0]: nobody failed, the file has no rows
f.readers;                                      // { day: '2024-03-26', label: 'Tue Mar 26', rows: 1438, own: false, … }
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

Worded by the engine, from recorded facts: the verdict's `headline`, `lead` and `line`; `later()`'s `text`; the brief; the
replay's steps; what readers had (`readers.then`); a choice's `said`; every `toast`; the status page's `answer`,
`states`, `quote` and `text`; a change in plain words (`changes()[].said`); the score's `failingSaid`, `evidenceSaid` and
`coverageSaid`; every `…Note`; the session's own record entries, in the app's pattern ("At Evidence feeds, Owner filled it
from Sun Mar 10, 3 h after it was held."). Four files sent again have a short line of their own, each from the sender's
reason beside it: "The backup team sends Monday’s file again" (the reason: "The backup team fixed its export and sent
Monday's file again").

Two of the app's own lines read oddly out of their place, and are passed on as the app has them: a month still under
way ends "4 days had not arrived." (the days to come), and `score().checks.said` pairs the recorded coverage with a
count it is not the share of (use the three sentences beside it).

## 6. What the data could not support

Each of these comes back with `illustration: true` and a `why`, or is left out. Nothing is made up to fill them.

**Journeys A**

- **A catalogue flow's first run on the day it is added.** The data has each flow run on Sun Mar 31 only.
  `addFlow().firstRun` and `catalogue()[].ran` are that run, flagged; its outputs have `rows: null` on any other day.
- **The days of a flow added here.** The record has no day of it: from the day it is added its card and its tables are
  said `fine` by inference, flagged, and `notBuilt` before. That holds for every day the record has after Tue Mar 26:
  nothing the two flows read (TLS's checked rows; applications, their owners and the org units) is held on any of them.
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
- **A file's rows on a day the data does not carry them for.** `sample` is null and `sampleNote` says which days it has:
  Exceptions has none on Tue Mar 26, so its proposal shows no sample; the CMDB's five are rows of Wed Mar 27's copy
  unchanged since before the day ("A sample: 5 of 2,416 rows", not "the first 5").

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
  data model). `choices` is "Wait for the file" alone, with a `choicesNote`; once that is noted the day offers nothing
  (`decidable` false, `verdict().action` null, `verdict().note` the same sentence) until the record's own next step.
- **"Wait for the file"** is the prototype's own choice. It records a note and keeps the day paused without asking for
  a decision; the app has no such option.
- **Which files a step is built from in another flow.** On the estate's level a read flow is one card, so the hold's
  path from it takes the shortest way through the steps to each output that waits.

**Journeys C**

- **Segments on any other day** than Thu Feb 1, Fri Mar 1 and Sun Mar 31. `segments()` gives the latest of those
  readers have, with `exact: false` and a `note` where that is not the day readers see. **Units and failing controls**
  are carried for Sun Mar 31 alone: on the other two each segment's `units` and `failing` are null, and so are the
  answer's `controls` and `failingRows` (`detail` false, with a `detailNote`), never an empty list.
- **The evidence file's rows on Sun Mar 31.** The row behind a failing application is on the application
  (`apps[].evidence.rows`); the file's own `sample` that day is null, with a `sampleNote`.
- **Every failing application.** Four a segment and control, from Sun Mar 31 only. Before that day is published,
  `applications()` is empty and flagged.
- **The app's brief.** `brief()` is the engine's wording of the day's recorded facts.

**The overview's parts** (State.cell, State.learned, State.tests, State.impact, State.coming; DATA.md §3 `learned`)

- **A file that arrived late.** A day has one arrival time: `files.states.late` is null, never 0.
- **The classifier on a watched step**, and every learned number of two watched steps on 16 days (`posture_wide`,
  `failing_by_unit`): their `numbers` are null. The forest's learned days, the classifier's like days, columns and `z`
  are carried only for a day a learned test spoke; on other days those fields are null.
- **The hours test.** No file has a time of day: its `numbers` are always null, with `why`.
- **A reader who looked.** `impact().reads` are the readers the record names (the dashboard's tables, the catalogue's
  flows, the site's pages), not people who read anything. A catalogue flow that is not added reads nothing yet: its
  `added` says so.
- **What a choice would publish, table by table, on a day still waiting.** `releases` is the count of the outputs that
  wait behind the day's run, which a publishing decision lets out (as the record's decisions did); the rows each table
  would then have are not in the data until a run makes them.
- **When each file of a day is expected.** `coming().files[].exported` is each system's export time; `arrival` the
  day's one arrival time, as it usually is.

**Everywhere**

- **The record's 91 entries.** `record()` is told from the days' timelines, the changes and the events: 81 entries at
  the record's end.
- **When each file arrived, how long a run took, who looked.** A day has one arrival time (05:25).
- **A flow's month in the app's words** before the month is whole: `flows()[].said` is null until then.
- **Anything after Sun Mar 31.**

## 7. Tests

```
node tools/three-jobs/scripts/state-test.cjs      # the engine: the eleven journeys and the defects held, no page
node tools/three-jobs/scripts/core-smoke.cjs      # the runtime, in a browser (needs playwright, as vxkit.cjs does)
```

`state-test.cjs` evaluates `data.js` with a stand-in for `window`, requires both scripts, and walks the eleven journeys
through the engine. It prints one line a journey, then one line for each defect the review of 2026-11-30 found and
fixed (R01 to R26), then eighteen for the overview's parts (O1 to O18), and exits 0: 55 lines. Among what the journeys hold: every one of the 60 days, both months' counts,
headlines and cards (a card's `waits` null where the data's card has none), the waiting list and the score's reading
equal the data's own at the record's end; `tryRule` over
the 14 days equals the trial the data carries; the segments' failing counts add up to the record's own mark for every
control. Among what the defects hold: a day's cause names a file or says what else it is; what readers have of a file
once its day has gone out, and what they had meanwhile; rose only on what waits now; a file described ahead is known
once it is described; a paused day that offers nothing is no dead end; every field of a day is there on every day; undo
takes back an act, not the person or the draft; every proposed check, every form of `applications()` and every month's
card has the same fields; the day a selector takes where none is named. The overview's parts are called on every one
of the 60 days and, for files, on all 20 daily files each day: a cell's files add up to 20, flow by flow and state by
state, and its outputs to all of them, as the calendar says the day (O1); the six learned tests in order, their numbers
wherever a learned test spoke, the forest speaking exactly where its score passes its cut, the 16 checks in order with
the same state as State.file's, and the record's own examples (Findings' AUC 0.71, CMDB's forest, Backups' new pair,
Platform impact's share) (O2); a file's 28 days before, each with its state, likeness and ranges (O3); what waits,
grouped by section, by layer and as product or pipeline, adding up to the day's waiting outputs, with the way from the
held file to each (O4); what comes, at the clock and at the record's end (O5); short names beside names, one usual, and `State.cell`'s lead, its other findings, what was off and held back and when it went out (O6). The page's first round (O7): Access reviews' empty Wed Mar 27 has eleven checks with nothing to judge (`empty`) and the four about the file as a whole as recorded; how late Mon Mar 11 and Sat Mar 23 reached readers (`lateMinutes`, `lateOwn`); no score, "AUC" or parenthesis of columns in the words State gives; each choice's share on Mon Mar 11, none on an empty file. The fifth round's groundwork (O9 to O12): State.apart on Tue Mar 19 (how sure, 71 in 100; Feb 20 the odd comparison day, found from its values, "in capitals"; every Status share within half a point of its usual; the capitals on Feb 20 only; Scanner's counts and its same mix) and on Tue Feb 20 (its own values in capitals, its January like days from the history), and null where the test did not speak (O9); each learned finding's score against its cut (CMDB 0.001 over, Encryption 0.002) and the values that moved (O10); State.calm on Tue Mar 26 (every file inside its line, the closest call Pen tests' whole day at 0.606, Exceptions' rows at 0.228, the checks by kind with 22 not judged, 13 of 13 out at 05:25), Thu Mar 14's closest Key rotation, null on a paused or unusual day (O11); one state for every check of every daily file on every day in State.tests and State.file (17,820 cells), Mon Mar 11's outputs waiting 3 h everywhere, one grouping of what waits, and a young month's `past.few` (O12); a learned finding's headline from the record's reading (O13); `State.room` on a calm day, an empty file and a told-apart day (O14); every learned test of every watched file, table and step on every day not judged wherever it had nothing to judge, Platform impact's hours on Thu Mar 7 among them (O15, ruling 26); and every daily file on every day, each test whose state is passed under its line and each that spoke at or past it, but the whole-day test that stood aside (Findings Feb 20, Logging Mar 5 and 6) and the values check's new values beside a calm band (Findings Feb 20), Tue Feb 20's told-apart test unusual, the catalogue's one row more under its floor (O16); Tue Feb 20 told as its statuses in capitals, in its brief, its sentence, the cell's lead (`renamed`), State.apart and the verdict, Feb 20 alone, and the rule on the same day respelled (O17, ruling 20); a written band's room counted from the value's usual, 0 inside it and 1 at the limit, Pen tests on Tue Mar 26 at 0.071, a floor, both edges and a usual past the limit on the same record rewritten, none of 837 under 0 (O18, the third fix round's ruling 26).

`core-smoke.cjs` serves a page of four small test views on `data.js`, `core.js` and `state.js` and checks what Node
cannot: mounting, the back and forward buttons, the panel, a sheet with its promise and its focus, keys, a toast with
an undo, the redraw when the data changes, a view registered late, and another scenario by the address. 28 checks.
