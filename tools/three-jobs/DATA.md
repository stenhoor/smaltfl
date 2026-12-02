# The prototype's data: what `app/js/data.js` holds

`app/js/data.js` is one statement, `window.DATA = {…};`, made by
`node tools/three-jobs/scripts/make-data.mjs <built app data dir>` from a built demo of the app (Larkspur's tour, Thu
Feb 1 to Sun Mar 31, 2024: `dist/site/app/data`, or `dist/app-tour/data` after `npm run build:app -- --variant tour`).
It is the prototype's only source of numbers ([BRIEF.md](BRIEF.md) §5, §8). This page is its contract: every field, what
it means and where it comes from, then what it does not hold.

- **Nothing is invented or estimated.** A field is the record's own value, the app's own answer (its functions,
  bundled and called), or arithmetic on recorded counts that this page spells out.
- **The same folder gives the same bytes.** No clock, no network. 519,497 bytes from the build of 2026-11-29 (the limit is
  520,000, `BUDGET` in `make-data.mjs`; the script stops over it and says which part grew). It was 518,592 until the
  classifier's columns were counted (2026-12-01, round 5): `learned[].spoke[].classifier.counted` added 916 bytes on
  the two days the classifier spoke, and the same run wrote the three learned causes' `human` in the newer words
  (`State.load` said them so already), 11 bytes fewer. Every other key compares deeply equal to the file before. Made
  from `dist/site/app/data` of the main checkout, read only, with the main checkout's `node_modules` linked into the
  worktree for esbuild and the engine (its `.cache/` left out). It was 518,132 until the short names came in
  (2026-12-01): `files[].short` added 460 bytes, 23 values, and the limit did not have to move. Every other key
  compares deeply equal to the file before (the one difference: the 23 new `files[].short`). It was 407,076 under a limit of 450,000 until 2026-12-01,
  when the overview's new parts added 111,056 bytes: `learned` 107,484, `graph` 3,347, `flow.namedAhead` 141 and
  `flow.pages` 37 (with their keys and commas). No field that was there before changed: every old key compares deeply
  equal (31,539 values).
- **It takes two minutes**: a minute and a half of it telling 1,680 verdicts again for `learned` (each learned check's
  numbers, the classifier on 1,200 file-days), most of the rest four runs of the flow in the engine for `published`
  (below). `--no-engine` leaves `published` out. It needs what `npm ci && npm run deps` installs (esbuild, and the
  engine for `published`), and writes nothing but the data file.

## 1. Where the answers come from

| Kind | What it is | In this page |
|---|---|---|
| **Record** | A value copied from the folder: `month.json` (the 91 record entries, each run's manifest, the score marks), `loads.json` (the data list), `flow.json` (the flow as kept, with its dated change sets), the CSV files in `loads/`. Names, times (UTC) and reasons are verbatim. | *record* |
| **App** | The app's own function, bundled from `src/core` as the script starts and called: `forestEvidence` (combos.ts), `apartEvidence`, `likeDays`, `keepSample` (apart.ts), `comboPlaces`, `comboTable`, `comboPredicted` (history.ts), `judgeOf`, `flowNames` (news.ts), `monthOf`, `outcomeOf`, `summaryOf`, `headlineOf`, `againstSaid`, `findingsOf`, `healthOf`, `flowRows`, `scoreRead`, `moversOf` (month.ts, overview.ts, tiers.ts), `pausesOf`, `dayState`, `latestGot`, `flowStory`, `claimRanges` (hold.ts), `toldOf` (told.ts), `dataModelOf`, `usualOf` (datamodel.ts), `ontologyPage` (ontologypage.ts), `levelDoc` (levels.ts), `gateChecksOf` (gates.ts), `donorChoices`, `offersOf` (fill.ts), `fixOf` (brief.ts), `postureTree` (posture.ts). | *app* |
| **Page** | What the page works out in `src/app/main.ts`, which is no module to call: a day as the calendar says it (`calendarDayOf`), a day's findings and timeline (`dayFindings`, `dayTimeline`), its versions (`versionFacts`, `wentWith`). Written again in the script on the core's functions, each under the name it follows. | *page* |
| **Run again** | A table only a run makes. The script runs the day again in the engine on the folder's own files, and takes a table only where its content hash equals the recorded run's. | *run again* |
| **Counted** | Arithmetic on recorded counts or on the folder's CSV files, said where it is used. | *counted* |
| **Worded** | The script's own short wording of a recorded fact (one field: `human`). | *worded* |

How it was held to the app when it was written (2026-11-29): the built demo was opened in a browser and its own month
screen read for every day. Each of the 60 days' calendar line and day panel (what held it, what was unusual, what it
held back, what happened and when, the score line), both months' sentence, counts, card and comparison, the score
panel's sentences and movers, the flows' lines, the list of days that needed a look and the waiting line came out
**the same, with no difference**. So did 140 more against the Outputs list (every output's rows on three days), the
posture dashboard (the group and its five segments on Sun Mar 31) and the decision sheet of Wed Mar 27. 1,775 of the
record's 1,792 verdicts told again from the record say what the record says; a finding's `numbers` are given only
where its own verdict does.

## 2. Conventions

- **A day** is `YYYY-MM-DD`. `meta.days` lists the 60 in order; **a series is an array of 60, one a day, in that
  order** (`files[].rows`, `score.score`, `outputs[].rows`…). A sparse series is an object keyed by the day's place
  (`0`…`59`).
- **A moment** is ISO 8601, UTC, as recorded.
- **A person** is an id (`owner`, `ciso`): `flow.people` has the name. Text the app words (`timeline[].text`) has the
  name already.
- **A dataset** is its id as the flow writes it (`access_reviews`, `org_posture`). A file's name for people is
  `files[].name` ("Access reviews"). The app's own sentences use the ids.
- **A strip of days** (`files[].days`, `flows[].days`, `outputs[].days`) is one character a day, 60 long:
  `.` fine, `u` unusual, `h` held the day, `r` its file refused, `n` not judged yet, `-` not built, `w` (a flow) waited
  on another flow, a space for no run. `words.cell` says each.
- **`said`** is always the app's words, verbatim. A number in a sentence is rounded as the app rounds it; the number
  beside it is not rounded.
- A field that would be empty is left out.

## 3. The fields

### `meta`

| Field | Meaning | From |
|---|---|---|
| `format` | `smaltfl-three-jobs-data/1` | |
| `from.flow`, `from.built` | The flow's folder and when the demo was built | record (`loads.json`) |
| `from.recorded` | The recorded month's format, the commit that recorded it, the file's sha256 | record |
| `days` | The 60 days, in order: what every series is indexed by | record |
| `published` | How `published` was made, or that it was left out | |
| `contract` | This page | |

### `flow`: the estate

| Field | Meaning | From |
|---|---|---|
| `id`, `name`, `about` | Larkspur estate, and its own description | record (`flow.json`) |
| `product.title`, `.about`, `.tables` | Control Posture v1, what the score is in two sentences, and the published tables the dashboard reads | record (`loads.json` `posture`) |
| `people[]` | `id`, `name`, `role`, `owner`; `may`: the decisions this person may take on a paused day (`asis`, `dont`, `fill`, `complete`, `accept`) | app (`checkDecision`) |
| `owners[]` | Who owns each part: the estate's data model (`estate:Larkspur estate`), each flow by id, the estate's own flow (`''`) | app (`partsIn`, `ownersOf`) |
| `now` | The record's now: Mon Apr 1, 08:00 UTC. Nothing arrived that day | record |
| `first`, `last`, `months` | Thu Feb 1, Sun Mar 31; `2024-02`, `2024-03` | record |
| `judged` | The dataset a day's count is of (`effective`, "results") | record |
| `hold`, `reach` | What pauses the flow (`checks`, `wrong`) and how far a hold reaches (`downstream`) | record |
| `counts` | Flows read, files, daily files, steps, outputs, watched datasets, days, record entries | counted |
| `named[]` | The days the flow's calendar names: `d`, `name`, `holiday` | app (`namedOf`) |
| `namedAhead[]` | The same for the 61 days after the record's last (Tue Apr 9, Tue May 14, Mon May 27): what the calendar knows ahead of a day | app (`namedOf`) |
| `pages[]` | The other pages of the site that show a flow this one reads: `flow`, `href` (`feeds`, `../feeds/`: Evidence feeds' own page) | record (`loads.json` `pages`) |

### `words`, `checks`: the app's vocabulary

`words.outcome`, `words.how`: the word for each outcome and each way a paused day went out. `words.mode`,
`words.layer`: what hold, warn, off and bronze, silver, gold mean. `words.cell`: the strips' characters.
`checks[id]`: each of the 16 checks, `plain` (its plain name: "about as many rows as usual"), `says` (what it judges),
and `written` or `learned`. All from the app (overview.ts, explain.ts, gates.ts).

### `months[]`

| Field | Meaning | From |
|---|---|---|
| `month`, `name`, `first`, `last` | `2024-03`, "March 2024", its first and last day | |
| `counts` | `days`, `arrived`, `normal`, `unusual`, `unjudged`, `waiting`, `decided`, `kept`, `failed`; `auto` (went out on their own), `paused` (waiting, decided or kept), `attention` (needed a look) | app (`summaryOf`) |
| `how` | The decided days by how they went out: `asis`, `fill`, `complete`, `accepted`, `corrected`, `restated` | app |
| `waits[]` | The days still waiting | app |
| `headline` | The month in a sentence, the app's | app (`headlineOf`) |
| `against`, `way` | The line beside the month before, and `better`, `worse` or `same` | app (`againstSaid`, `againstWay`) |
| `card` | The app's month card: `said`, `more`, `waits`, `score` | page |
| `looked[]` | The days that needed a look, the waiting first, then the latest first | page |

### `waiting[]`: what waits for a decision now

`d`, `since` (when it was held), `waitedMinutes` and `waited` ("Waiting 5 days", to the record's now), and the lead
hold: `flow`, `file`, `said`, `human`. From the page (`renderMonth`'s waiting panel, `waitedLabel`).

### `days[]`: the 60 days

| Field | Meaning | From |
|---|---|---|
| `d`, `wd`, `label` | `2024-03-27`, `Wed`, "Wed Mar 27" | |
| `named` | The calendar's name for the day ("Presidents' Day", "Patch Tuesday") | app |
| `outcome` | What the day came to: `normal`, `unusual`, `waiting` (paused, waits for a decision), `decided` (paused, then published by a decision), `kept` (paused, then kept back), `unjudged`, `failed` | page + app (`outcomeOf`) |
| `how` | For a decided day: `asis`, `fill`, `complete`, `accepted`, `corrected`, `restated` | app |
| `word` | The word beside the day's mark ("Paused", "Filled", "New level", "Corrected", "Restated", "Unusual"); none on a normal day | page (`dayWord`) |
| `said` | The outcome in a sentence ("Paused, then published filled from another day.") | app (`outcomeSaid`) |
| `line` | The day's line on the app's calendar, whole | page |
| `arrived` | When the day's files had arrived and its first run was recorded | record |
| `results` | Rows of `flow.judged` in the day's latest run | record (manifest) |
| `cause` | The finding that leads the day: `of` (dataset), `file` (the file it is about), `flow`, `said` (the app's words), `human` (shorter: the file's name and what was wrong), `more` (how many other findings) | page; `human` worded (§4) |
| `headline` | The record's words for a day no finding leads | page |
| `held[]` | What held it, a file's finding before a step's. Each: `of`, `kind` (`file` or `step`), `on` (the file a step judges alone), `flow`, `said`, `by` (`story`: a verdict against its history or a written band; `checks`: a step's rule or a reconciliation), `undeclared`, `numbers` | page; `numbers` app |
| `unusual[]` | What else was unusual, same shape, no `by` | page |
| `unjudged` | How many datasets had no earlier day like it to be judged by | app |
| `expected[]`, `declared[]` | What an event explains, and what a declared change's own step accounts for: no findings | app |
| `waited` | What the day kept back when it was first held: `n`, `of` (all outputs), `names[]` | record |
| `readers` | The day readers saw meanwhile: the last day they had got before it was held | app (`latestGot`) |
| `sheet` | What the decision sheet offered (below) | app |
| `timeline[]` | What happened, in order (below) | page + record |
| `got`, `versions[]` | For a day with more than one version: the version readers got, and each version (below) | page |
| `states[]` | For a day that came to more than one outcome: each as the record grew, `at`, `outcome`, `how`, `word` (§4) | page |
| `score` | Where the roll-up was published: `value`; `from` and `change` against the day published before ("−0.2"); `movers[]` where it moved a quarter point or more | record + app |

**`numbers`** on a finding, where its verdict can be told again from the record and says what the record says:

| Field | Meaning |
|---|---|
| `rows` | The dataset's rows that day: `value`, `usual` `[low, high]`, `expected`. The judge's own range for a day like it |
| `cause` | The finding the head is about: `kind` (`volume`, `share`, `scope`, `new`, `gone`, `pair`, `combo`, `key`…), `check`, `said`, `detail`, `columns`, `values`, `value`, `scale` (`count` or `share`, 0 to 1), `usual`, `expected`, `rows`, `band`, `overwhelming` |
| `part` | A part that moved by itself: `column`, `value`, `did` (`surged`, `vanished`, `held`), `today`, `usual`, and `rest` |
| `also[]` | Up to four other findings of the same verdict, same shape as `cause`, in the story's order. A fifth is not kept: on Findings Tue Feb 20 the classifier's own finding (AUC 1) is the one left out, so a check's state cannot be read from `also` alone. State gives it back from `learned.findings.classifier.speaks` (STATE.md, "Changed in round 5, ruling 26") |

**`timeline[]`**: `at`, `kind`, `tone` (`ok`, `bad`, `wait` or none), `text` (the app's sentence), `why` (the reason
someone gave, or why a file was sent again, verbatim). By `kind`:

| `kind` | More |
|---|---|
| `published` | `unusualIn[]` |
| `held` | `heldBy[]` |
| `sent` (a file sent again) | `files[]` |
| `decided` | `by`, `option`, `flow` (whose decision it was), `afterMinutes` (after it was held), `sentAgain`, `fill` (`file`, `from`, `rule`, `direction`, `rows`), `level` (`file`, `from`), `released` (the outputs it let out, of those that waited behind the run it decided; for a fill, behind the held run it was made from. A file sent again can hold more than the day first did: on Fri Feb 16 the first run held 6 outputs, `waited.n`, and the corrected file 16, all released) |
| `ranAgain`, `restated` | `changes[]`, `by` |

**`versions[]`**: `v`, `is` (`first`, `sent`, `restated`), `at` (its first run), `published` (readers got this version:
a run of it went out, or a fill made from it was released, as `decided.option` says: Mon Mar 11's first version went
out filled for two days before the corrected file replaced it); a file sent again has
`file`, `path`, `rows`, `arrived`, `why`; `decided` (`at`, `by`, `option`, `why`, `from`); a restated one `changes`,
`passes`.

**`sheet`**, for a day one file's verdict held: `file`, `at` (the moment it is told for: the record's now for the day
that waits, the moment of the decision for a day decided), `noun`, `options[]` (`option`, `label`, `rows` readers would
get of the file, `day`, `whole` for a fill that carries in the whole day, `off`), `proposed` and `why` (what the app
recommends, in its words), `donors[]` (every day a fill could take: `day`, `fix` (`forward`, `backward`, `impute`),
`does`, `rows`). For Wed Mar 27 it is the app's sheet, word for word. For a decided day it is what the same rules
give as known when it was decided: the record keeps what was chosen, not what was offered.

### `changes[]`, `events[]`

`changes[]`, the dated changes to the rules (from `flow.json`, told by the app's `toldOf`):

| Field | Meaning |
|---|---|
| `id`, `from`, `until` | Its id, the day it holds from |
| `kind`, `kindSaid` | `business`: "The business changed" |
| `what[]` | What it did, a sentence an edit, the app's |
| `why` | Its author's reason, verbatim |
| `recorded`, `by`, `byName`, `how`, `lead` | When and by whom it was written down; `ahead`, `on` or `back`; days ahead |
| `decided` | Who chose it, and when |
| `agreed[]`, `agreeing` | Who agreed (`by`, `at`); `agreed`, `same` (its author owns what it touches), `waiting`, `none` |
| `note` | The author's note: `saw`, `chose`, `turnedDown`, `expect`, `lookAgain` |
| `about[]`, `downstream`, `reaches` | The datasets it is about, how many are built from them, in a sentence |
| `estate` | The estate whose data model the change is to, where it isn't the flow's own |
| `edits[]` | The kinds of edit (`setLink`, `acceptBand`, `declareEntry`, `describeAhead`) |
| `step` | Its own step, its first day run both ways: `day`, `measured`, `moved[]` (`measure`, `without`, `with`), `said`, `told`, `leftOut` |
| `cuts[]` | Where it cuts a line of the score: `series`, `day`, `step`, `said` |
| `bands[]` | A band it sets: `file`, `column`, `value`, `share`, `was`; `tried` (§4) |
| `text[]` | The whole telling, the app's lines |

`events[]`, what was going on: `id`, `name`, `from`, `until`, `kind`, `kindSaid`, `note`, `recorded`, `by`, `byName`,
`how`, `lead`, `about[]`, `downstream`, `reaches`, `label`, `text[]`.

### `flows[]`, `canvas`

`flows[]`: the estate's own flow first (`id` `''`), then the four it reads.

| Field | Meaning | From |
|---|---|---|
| `id`, `name`, `about`, `has` | "13 files, 25 steps" | record + app |
| `files[]`, `steps[]`, `gives[]` | Its own files and steps, and the datasets it publishes | app (`nodesOf`, `givesOf`) |
| `reads[]`, `readBy[]` | The flows it reads itself, and those that read it (`''` the estate) | app |
| `days` | Its strip: the worst of its own files and steps each day; `w` where it only waited | app (`flowRows`) |
| `held[]`, `unusual[]`, `own[]` | The days it held, was unusual, and those on its own account | app |
| `waited[]`, `waitedOn[]`, `followedOn[]` | The days a hold elsewhere kept back what it gives, and whose | app |
| `said` | Its month in the app's words, by month | app (`flowRowSaid`) |

`canvas.top` is the estate's own level; `canvas.hr`, `.inventory`, `.feeds`, `.applications` each read flow's (app:
`levelDoc`). Each: `flow`, `name`, `nodes[]`, `edges[]` (`[from, to]`), `sections[]` (`id`, `name`, `nodes[]`: a
notebook; `Flows` the cards of the flows read). A node: `id`, `kind` (`file`, `step`, `output`, `flow`), `name`,
`does` (`sql`, `expectations`, `fill`), `layer` (`bronze`, `silver`, `gold`), `watched` (a watch judges it: it can
hold or warn), `on` (the file it judges alone), `reads[]`; a flow's card has `flow` and `has`.

### `files[]`: the 20 daily files, the 2 fixed ones, and one described ahead

| Field | Meaning | From |
|---|---|---|
| `id`, `name`, `about`, `flow` | `backup_jobs`, "Backups", its description, its flow | record + app (`dataModelOf`) |
| `short` | Its short name, for a small room ("Backups", "TLS", "Requirements"), as the flow's display file gives it (`examples/larkspur/datamodel.json`, shipped in `loads.json` as `datamodel.datasets[id].short`); only where the display file gives one (it does for all 23). `name` is the same short name already (the app's `dataModelOf` takes it); `short` says it is the record's. Steps and tables have none in the record: State gives their name whole | record (display file) |
| `kind` | The kind of thing it is drawn with (`control`) | app |
| `one`, `noun` | What one row is, in words, and the row's noun (`app`, `apps`) | app, record |
| `key[]` | Its key | record (gate, rows entry, kind) |
| `control`, `controlName` | The control it is evidence for | record (display file) |
| `fixed`, `path`, `unread` | One fixed file; `unread` where no run reads it | record |
| `awaited` | Described ahead of its data, from that day (SBOM inventory): no rows, no checks | record |
| `layer`, `checks` | Where a watch judges it: its layer and each check's mode (`hold`, `warn`); the off ones left out | app (`gateChecksOf`) |
| `exported` | The time its system exports it each day, where it is the same every day | record |
| `fills` | It has a fill step: a paused day of it can be filled from another day | record |
| `columns[]` | `name`, `title`, `means`, `type`, `role` (`key`, `category`, `number`, `date`, `text`), `labels` (a coded value's word), `bad` (values marked bad). `role` is the app's, held to the file: a column the app reads as a date by its name alone, whose values are no dates, is `text` (the control catalogue's `depends_on`, `compensated_by`, `provided_by`). `key` marks a column that is the key of a kind of thing (a file's own key is `key[]`) | app, record (ontology), counted |
| `rules[]` | Its written rules, in the Data model's words: `id`, `kind` (`rows`, `covers`, `key`, `values`, `bad`, `band`, `due`, `set`…), `says`, `column`, `numbers` (a band's `low` and `high` as shares; `days`), `values`, `against`, `written` (`ontology` or `notebook`), `unchecked` (why nothing judges it), `from` and `was` where a change set brought or replaced it | app (`ontologyPage`) |
| `step` | Its check step: `id`, `rules[]` (`name`, `check`, `onFail`) | record |
| `builds` | How many outputs are built from it | app |
| `rows[]` | Its rows each day **as it first arrived** (a fixed file: one number) | record |
| `got` | By day place: its rows as the day stands, where a file sent again has another count | record |
| `usual.low[]`, `.high[]` | The rows usual before each day, as the Data model's map reads them: the tenth and ninetieth percentiles of the 28 days before; null with fewer than three | app (`usualOf`) |
| `days` | Its strip, with the steps that read it alone | app (`healthOf`) |
| `found` | By day: what was said of it (`level`, `said`, `of` when a step of its own said it) | page |
| `values` | `values[column][value]`: how many rows had the value, each day, as it first arrived; `(blank)` for none. A share is the count over the day's `rows` | record (measures) |
| `scope` | For a file held to a list (the applications in scope): `inScope[]`, and by day place `missing` (in scope, no row) and `out` (a row, not in scope) | record |
| `sent[]` | Each time it was sent again: `d`, `n`, `arrived`, `why`, `rows`, `path`, `values` | record |
| `filled[]` | Each fill: `d`, `from`, `rule`, `direction`, `rows`, `at`, `by` | record |
| `levels[]` | Each new level accepted: `from`, `at`, `by`, `metrics` | record |

### `outputs[]`: the 40 published tables

`id`, `flow`, `section` (its notebook), `layer`, `about`, `noun`, `does`, `watched`, `context` (a context table),
`reads[]` (what it reads directly), `from[]` (every file it is built from, through every step), `contract` (where
declared: `id`, `version`, `status`, `purpose`, `limitations`, `usage`, `sla`, `columns[]` with `name`, `type`,
`means`, `key`, `required`, `values`), `rows[]` (its rows each day as the day stands: in the day's latest run, or,
on a day filled and still standing filled, in the filled run readers got: Sat Mar 23, where the held run had 0 rows of
`edr_coverage_checked` and 1,065 of `failing_by_unit` and the filled run 1,992 and 1,207; on a day that still waits,
the outputs in `waited[]` have the held run's rows, which nobody was given), `days` (what its own
checks said), `waited[]` (the day places it was kept back). Record and app (`dataModelOf`, `gateLayerOf`).

### `model`: the data model

`day`: the day the app's map opens on (the first that still waits). `kinds[]`: `id`, `name`, `one`, `many`, `icon`,
`file` (its own file), `key`, `about`, `files[]`, `count` (its own file's rows on `model.day`), `countLast` (on the
last day). `relations[]`: `from`, `to` (kinds), `name`, `label` (a few words), `joins`, `since`, `via[]` (`file`,
`column`). `joins[]`: `from`, `column`, `to`, `toColumn`, `rel`, `since`. App (`dataModelOf`).

### `score`

| Field | Meaning | From |
|---|---|---|
| `title`, `about` | The product, and what the score is | record |
| `score[]`, `coverage[]` | The group's score and coverage each day published; null where the roll-up wasn't | record (`month.json` `posture`) |
| `applying[]`, `evidence[]`, `failing[]` | The control checks behind it: that apply, with evidence, failing | record |
| `controls`, `byControl` | Each control's name; applications failing each control, each day | record |
| `first` | By day: what was first published, where a later version published another score | record |
| `read.all`, `read['2024-03']`… | `first`, `last`, `change`, `low`, `high`, `days`, `verdict`, `biggest`; `head`, `said`, `checks` (with `said`), `movers[]`, `noScore[]`: the app's score panel | app (`scoreRead`, `readSaid`, `moversOf`) |
| `cuts[]` | Where a change of the business cut a line | app (`cutsOf`) |
| `adjusted` | The cut line with the change's own step taken out. Nobody published these numbers | app (`adjusted`) |

### `rows`, `compared`: the files themselves

`rows['<file>@<day>']`, and `…#2` for the file sent again: `file`, `d`, `v`, `path`, `exported`, `total`, `columns[]`,
`rows[]` (the first 8, as text). Carried: the file a held day is about (as it arrived, as readers kept it, as it was
sent again, and the day a fill took), the file a change is about on the day it was written down, and the
applications' list on `model.day` and the last day. An empty file has `total` 0.

`compared[]`: the two versions of a file sent again, by its key: `rows`, `keys`, `repeated` (rows repeating a key),
`onlyFirst`, `onlySecond`, `changed` (keys whose row differs), `byColumn`, `examples[]` (the first 8: `key`,
`column`, `was`, `now`). Counted from the two files.

### `graph`: what each step reads

`graph[step]`: the datasets a step reads (`inputs`), as the flow writes them, for all 73 steps (an output is a step too).
The canvases draw a read flow as one card (`flow:feeds`), so the way from a held file to what waits on it is read here.
Record (`flow.json`).

### `learned`: what the learned checks counted

`learned[dataset]`, for each of the 28 watched datasets (the 20 daily files and 8 watched steps), holds the numbers
behind the six learned checks (`shares`, `shape`, `hours`, `pairs`, `classifier`, `forest`) day by day, and what a
trend of a file's rows needs. For each day, the day's verdict is told again as the recorder told it (the run that
`dayFindings` names, its history, the tail it names by root, its own measures, the days it leaves out, its levels and
excuses: `retoldOf`), now with the classifier's inputs for a file (below), and taken only where it says what the record
says (state and head). 1,664 of the 1,680 verdicts are; the 16 that are not are two watched steps' (`untold`). Then the
app's own functions give the numbers, as the app's Models tab and `newsOf` call them.

**The classifier's kept rows, made again.** The classifier compares a day's kept rows with the kept rows of like days.
The recorder kept them in the engine (`src/plugin/sample.ts` `sampleTable`: every k-th row of the file's table as read,
k = ceil(rows / 800), the fill's mark left out, then `keepSample`, stratified by the history's counted columns) and
appended each day's first run's to the source's sample; the folder keeps the sample only as it stood before Feb 1.
`make-data.mjs` makes the same rows again from each run's own file (found by its sha256 among the day's loads and the
files sent again), read with its binding's declared types, and grows the sample as the recorder did, moment by moment.
Held to the engine: on Thu Feb 1 the rows made here give, for all 20 daily files, the very inputs (sha256 of today's
rows, each like day's rows, the columns and the options) of the classifier's first-day answers the build shipped
(`ranges.<source>.json` `apart`); the script stops taking the classifier's numbers if any file does not. And every
verdict told again with them says what the record says, the classifier's own findings ("Rows unlike earlier days: AUC
0.71") among them.

| Field | Meaning | From |
|---|---|---|
| `file` | A daily file (true) or a watched step (false) | |
| `pattern` | Which days the judge takes as like a day: `weekly`, `monthly`, `none` (every day of the four weeks before). Findings is `monthly`; every other dataset `none` | app (`judgeOf`) |
| `untold[]` | Day places whose verdict can't be told again: no numbers those days. `posture_wide` 13 days, `failing_by_unit` 3: a watched step's claim was told in the engine with the classifier on the step's own table | |
| `rows.low[]`, `rows.high[]` | A file's: the judge's own range for the day's rows, rounded (what a finding's `numbers.rows.usual` is; `files[].usual` is the map's). Null where the day has none (Findings on Presidents' Day) | app (`claimRanges` → the `trips` metric) |
| `like` | A file's: the days like each day among the 28 before it, one code a day joined by commas, each a base-36 number whose bit k−1 is set where the day k days before is like it (`likeDays` with the pattern, leaving out the days the history doesn't learn from: a held day not published as is). Empty where the day has no verdict | app (`likeDays`, `learnsFrom`) |
| `forest.score[]`, `.cut[]`, `.days[]`, `.higher[]` | A file's, every day: the isolation forest's score for the day (0 to 1), the cut it must pass to speak (0.5, or the highest learned day's score), how many earlier days it learned from, and how many of those scored as high or higher. It speaks where `score > cut`, unless a louder finding of the day names a column it would name, or a count or hours finding was told: then it is past its cut and says nothing (`newsOf`, after `unlikeNews`; Findings Tue Feb 20, Logging Tue Mar 5 and Wed Mar 6) | app (`forestEvidence`) |
| `forest.why` | A file's: why it couldn't judge, by its words, with the day places (`too few numbers to read: no counted column`: Cloud assets, every day; `the day has no rows`: the three days a file arrived empty) | app |
| `classifier.auc[]`, `.floor[]`, `.speaks[]`, `.days[]`, `.n` | A file's, every day: the held-out AUC (0.5 chance, 1 told apart every time), the highest AUC random labels reached on the same rows, 1 where it speaks (an AUC of 0.7, four standard errors over chance and 0.05 over the floor: `apartSpeaks`), how many like days it compared with; `n` the rows a side, by day place only where it isn't 200 | app (`apartEvidence`) |
| `classifier.why` | Why it couldn't judge, by its words, with the day places (`too few rows a side to learn from`: the control catalogue, every day, and the three days a file arrived empty) | app |
| `spoke[place]` | The days a learned check spoke (a warning or worse, as the told story has it): 24, below | app |

**`spoke[place]`**, the days a learned check spoke, each with what is known of every learned check that day:

| Field | Meaning |
|---|---|
| `forest` | `score`, `cut`, `speaks`, `from` and `to` (the first and last day learned from), `scores[]` (every learned day's own score, scored by the trees it was not grown on, in day order, rounded to two places: the strip of ticks the app draws), `top[]` (what set the day apart most: `name`, `columns`, `said` (the app's words, today against the usual), `credit` (the share of the day's companions its splits cut away)) |
| `classifier` | `auc`, `z` (standard errors over chance), `floor`, `n`, `speaks`, `like[]` (the like days it compared with), `columns[]` (what tells the day's rows apart: `column`, `share` of the AUC lost when its values are shuffled, the largest first), and on a day it spoke (`speaks`) `counted` (below) |
| `shares[]` | Each finding: `kind` (`share`, `gone`), `said`, `severity`, `was`, `column`, `value`, `share` (0 to 1), `usual` `[low, high]` and `expected` (the judge's), `n` (rows with the value), `of` (the day's rows), `moved` (rows between today's count and the count at its usual share) |
| `pairs[]` | A new pair (`kind` `pair`): `columns`, `cells` (the values together), `rows`, `predicted` 0, `neverIn` (the days of history it was never seen in, as the finding's sentence names them), `said`, `detail`. A pair beyond what its columns predict (`combo`): `columns`, `cells`, `rows` (together), `predicted` (what the columns' own counts and the usual odds predict), `within` (the rows the judge's range allows), `first` and `second` (rows with each value), `of` (the day's rows) |
| `shape[]`, `hours[]` | `column`, `quantile`, `value`, `usual`, `expected`; the hours' `got`, `usual`, `from`, `to`, `fall`. Neither spoke on any day |

The 24 days: CMDB Sun Mar 17 (the forest), Findings Tue Feb 20 (shares gone; the classifier, AUC 1; the forest) and Tue
Mar 19 (the classifier, AUC 0.711 against Sun 18 to Tue 20 Feb), TLS Mon Mar 18, WAF Mon Feb 12, Encryption Tue Mar 19,
Key rotation Mon Mar 18, Backups Mon Mar 11 (shares, a new pair and a pair beyond what its columns predict), Access
reviews Sun Mar 10, Logging Tue Mar 5 and Wed Mar 6, Exceptions Mon Mar 11; and the steps App owners Fri Feb 16,
Effective Mon Feb 26, Sat Mar 23, Wed Mar 27 and Thu Mar 28, Posture wide Sat Mar 23 and Wed Mar 27, Platform impact Mon
Feb 26, Thu Mar 7 and Mon Mar 18, Dim app Fri Feb 16, Failing by unit Fri Feb 16.

**`classifier.counted`** (since 2026-12-01): on a day the classifier spoke, the values of each column it credits,
counted where `files[].values` has no count of them: `{ values: { <column>: { <day>: { <value>: n } } }, rows?: { <day>:
n } }`. A coded column is in `files[].values` every day of the record and is not repeated; what is counted here is a
text column's values (Findings' `scanner`, the scanner's name, on Tue Mar 19 and its like days Sun Feb 18 to Tue Feb 20:
scn-cloud 4,303 of 8,130 on Mar 19), from each day's own file (the day's run's file by sha256; a like day's first run's,
the one whose rows the recorder kept), and any column on a like day before the record (Tue Feb 20's like days are Jan
19 to 21: Status and Severity), from the history the judge read, with that day's rows in `rows`. A text column with
more than eight values keeps the commonest eight and the rest as `(other)`. *counted*. Two days carry it: Tue Feb 20
and Tue Mar 19 (the only days it spoke).

**A share every day.** `files[].values` already has each coded value's count each day, and so its share
(§4); `State.file(id, d).values` its usual range. `spoke[].shares` adds the judge's own range on the days a share spoke.

**Which usual.** Three in the data: `files[].usual` (the map's: the middle of the 28 days before), `learned[].rows` (the
judge's range for a day like it, every day) and a finding's `numbers.rows.usual` (the same judge's range, on a finding).
**State shows one** (since 2026-12-01): wherever it gives a file's usual rows (`State.files`, `State.file`'s `usual`,
`past.list[].usual`, the brief), it is the judge's range for that day where the judge kept one (Access reviews on Wed
Mar 27: 1,433 to 1,441), and the map's only where it kept none.

### `catalogue[]`, `scenes[]`

`catalogue[]`: the flows made already: `id`, `name`, `about`, `reads[]`, `gives[]` (`id`, `about`), `files`,
`steps[]`, `inputs[]`, `settings[]`, `adds` (it can be added as it is) and `why` (it is added as a use, with a dataset
mapped onto each input). Record, and app (`addProblems`). `scenes[]`: the demo's own list, as shipped.

### `published`: the tables only a run makes

`smaltdb`: the engine's version. `days['2024-03-31']` (and the first day of the last month, and the record's first
day), each `checked` (`outputs`, `sameContent`: how many have the recorded run's content hash; `samePlan`), then:

| Field | Meaning |
|---|---|
| `group` | The group's roll-up: `id`, `name`, `leader`, `led`, `applications`, `critical`, `score`, `coverage`, `grade`, `failingCritical`, `overdue`, `expiring`, `said`, `counts` (the app's words) |
| `segments[]` | The five segments, the lowest score first, same shape; on the last day each with `units[]`, its business units |
| `unassigned` | The applications whose owner chain doesn't resolve, where there are any (none on these days) |
| `controls[]` (last day) | `id`, `name`, `weight`, `cadence`, `allocation`, `file` (its evidence) |
| `failing[segment][control]` (last day) | `failing`: applications of the segment failing the control; `apps[]`: the first 4, tier 1 first, then the lowest score: `app`, `name`, `tier`, `unit`, `score`, `grade`, `failing` (controls it fails), `reason`, `severity`, `due`, `overdue`, and `evidence`: the rows of the control's own file it is told from (`file`, up to 2 `rows[]` in the order of `files[].columns`, `more`). In a file with a row an application that is its row; in the findings ledger, its open critical and high findings, the oldest first |
| `failingRows` | Rows of `failing_by_unit` that day |

`catalogue`: the two flows that can be added as they are, added and run on the last day: `d`, `checked`, and
`flows[id][output]` with `rows`, `columns[]`, `first[]` (8 rows), `held`. The estate's own 37 outputs came out the same
(`sameContent`); its three context tables say the rules in force, the added flows among them, and aren't compared
(`contextLeftOut`).

The by-segment counts add up to the record's own marks for every control (49, 45, 8, 111, 164…), and to its 1,139
failing checks.

## 4. Recipes

- **A value's share on a day**: `files[f].values[column][value][i] / files[f].rows[i]`. The app says shares as the
  finding's `said` has them.
- **Would a band have held a day?** A band `[low, high]` holds a day whose share is outside it. Count the days from
  the series above. `changes[].bands[].tried` does it for the band a change set: `days` (the 14 recorded before the
  change was written down, as the app tries a change), `n`, `of`, and the days `outside` the new band and
  `outsideWas` the old. The app's own trial runs each day again as a what-if; that isn't recorded.
- **The usual, twice.** `files[].usual` is the Data model map's (the middle of the last 28 days: Access reviews on Wed
  Mar 27, 1,433 to 1,437). `numbers.rows.usual` is the judge's range for a day like it (1,433 to 1,441). Say which.
- **As known at a moment.** A day with `states` came to each in turn: take the last whose `at` is not after the
  moment. Any other day has its one outcome from `arrived`. Each state is the app's answer for the record cut at that
  moment. (The app's own *as known on* reads the runs alone, and shows a decided day as paused.)
- **The hold's path.** `days[].held[0]` is the cause; `days[].waited.names` what waits; `outputs[].reads` and
  `canvas.*.edges` the way between.
- **`human`** restates `said` and adds nothing: "Almost no apps: 0" on an empty file is "… arrived empty";
  "Column VALUE: 64% (usually 94–97%)" is "…: column VALUE on 64% of rows, usually 94–97%"; a step's failed rule,
  a value the data model doesn't have and a day unlike any before each have a pattern; anything else is the file's
  name, a colon and the app's words. A learned test is said without its score or columns (the page's first round,
  ruling 4): "Rows unlike earlier days: AUC 0.71" is "Findings: rows look unlike earlier days", "Unlike any day:
  hosting cloud with lifecycle build" is "CMDB: the day as a whole looks unlike earlier days". `data.js` carries the
  newer `human` since it was made again on 2026-12-01; `State.load` says both kinds plainly either way, the finding's own
  `said` included, keeping the record's sentence as `app` (STATE.md, "Plain words for a learned test").
- **A value spelled another way is no value gone** (STATE.md, ruling 20). On Tue Feb 20 the record's `cause` and lead
  finding say "status fixed almost gone" (`numbers.part.did` `vanished`), and `also[]` lists the new values ACTIVE,
  FIXED, NEW and RE-OPENED apart: the same rows under names in capitals, as `files[findings].values.status` shows on
  that day (every lower-case status 0, each capital on about its usual share, none on any earlier day). The record never
  says the two are one: State finds it from those counts and tells the day as "Findings: status in capitals", keeping
  the record's sentence as it is in the data.
- **A choice's share** (STATE.md, State.day's `choices[].share`): where a share held a day, the value's share on the
  day a choice gives readers is `files[f].values[column][value][i] / files[f].rows[i]` for that day, the band the held
  finding's own (`numbers.cause.usual`, or a part's `usual / rows.expected`).
- **How late a held day reached readers** (State.cell's `wentOut.lateMinutes`): the record's `afterMinutes` of the
  first decision that published the day's own data (not a fill); where only a fill went out, the fill's.

## 5. Not in the record

What the prototype may want and the folder does not hold. Leave it out, or label it an illustration.

- **Segment and unit scores on any other day.** `published` has three days (Thu Feb 1, Fri Mar 1, Sun Mar 31). Any
  other day is a run away (8 seconds each), and none is carried: no trend a day for a segment. The brief's segment
  figures are Thu Mar 7's; they are right for that day and are not in the file.
- **Every failing application.** Four a segment and control, of 1,139. No department or team roll-up, no
  application's history.
- **What the app would propose for a new file** (what a row is, its key, values and bands to declare): the page makes
  it from a file dropped in, with the engine. Journeys A2 and A3 have no recorded source. Real files, their columns,
  rules and daily counts are here to script them with.
- **A file whose key column has another name** (`AppID` for `app_id`). No file of the tour has one.
- **A join's match** between any two files. Only each feed against the applications in scope is counted
  (`files[].scope`).
- **The trial of a change** as the app runs it (what-if runs of 14 days), and any what-if. `tried` is arithmetic.
- **What the sheet offered on a day since decided.** `sheet` is told by the app's rules; only Wed Mar 27's can be
  seen in the app.
- **The brief** (the app's cause-first text for a day) and its copy as an image.
- **How long a run took**, and when each file arrived. A day has one arrival time (05:25 on every day); a file has the
  time its system exported it.
- **Who looked, and when.** Two people are named (the Owner, Sloane Marsden); "the build" recorded every run. No
  readers, no views, no notifications.
- **Who may read what.** The flow has one policy rule (the security lead may decide) and no reading rules.
- **Rows that differ between two versions of an output.** `compared` is of the files, by key.
- **Anything after Sun Mar 31.** Nothing arrived on Mon Apr 1, the record's now.
- **Whether a day met a contract's time** ("available by 07:00 UTC" is written; nothing judges it).

What the learned checks' numbers do not hold, and why:

- **The classifier on a watched step** (`apps`, `effective`, `posture_wide`…). Its kept rows are rows of a run's table
  (the step's), which only the engine makes: sixty runs of the flow, about eight minutes, not made. The forest, the
  shares and the pairs of a step are there.
- **The forest's learned days' scores, the classifier's like days, its columns and `z` on a day nothing learned spoke.**
  Left out for size (the day's score, cut, count and AUC, floor, verdict and count are there every day). Any of them is
  the same function called again on the same inputs.
- **A text column's values on any other day**, and the columns' values the classifier credited on a day it did not
  speak: counted only where it spoke (`classifier.counted`), for size. So Scanner has no usual share.
- **Two values together on a day** (a pair's cells every day): only on a day the pairs check spoke. CMDB's cloud with
  build on Sun Mar 17, which the forest names, can be counted from the files (22 apps) but is not in the data.
- **The hours.** No file has a time of day (each history's `time` is null): the hours check has nothing to judge.
- **The shape on a day it was quiet.** A measure's quantiles against a like day's range (`quantile` metrics) are in the
  histories and could be told every day; no shape finding spoke in the two months, and they are left out for size.
- **Two watched steps' 16 verdicts** (`untold`): told in the engine with the step's own classifier, they can't be told
  again here, so nothing of theirs is given those days.
- **A file late.** Every file of a day arrived at the day's one arrival time; nothing records one as late.
- **The like days the row count was judged by.** The row judge's range is a model of the days before (its guesses by
  weeks and by month), not a list of days. `like` is the days the pattern takes as like a day: the classifier's.

Carried by the folder and left out for size: file sizes and hashes; each run's manifest; due-date counts; pairs of
values; quantiles; the watched steps' own daily counts (`effective`, `posture_wide`, `dim_app`…); the kept samples of
rows; the six months of history before Feb 1.
