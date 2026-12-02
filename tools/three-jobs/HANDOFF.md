# Where this stands

Built, reviewed, walked and recorded on 2026-11-30; the owner then walked it and is taking it **a page at a time**,
the overview first (its second pass is built, below). [README.md](README.md) says how to open the prototype and what
is where; this file says what was done, what was decided on the way, and what is left.

## What was asked

The owner's second message of 2026-11-29, on the first review's sketches
([docs/research/ui-three-jobs.md](../../docs/research/ui-three-jobs.md)): too simple and blocky, not a modern UI;
fewer words was right; bring the calendar back in a better form; then "mock HTML of what you'd like to build out, and
then some demo videos" of the three engineers' jobs, each from the landing page to its outcome, in variations (quick,
detailed, the data is fine, the rule should change). [BRIEF.md](BRIEF.md) has their words and the eleven journeys.

## What there is

| What | Where | State |
|---|---|---|
| The look | [DIRECTION.md](DIRECTION.md), `process/directions/`, `process/judges.md` | Four directions built and judged by four reviewers; the combination is written down and binds |
| The data and the engine | `app/js/data.js`, `app/js/state.js`, [STATE.md](STATE.md) | The tour's recorded February and March; eight scenarios; `node scripts/state-test.cjs`: the eleven journeys and 26 regressions, 37 ok |
| The foundation | `app/js/kit.js`, `charts.js`, `shell.js` with their stylesheets and [KIT.md](KIT.md), [CHARTS.md](CHARTS.md), [SHELL.md](SHELL.md) | Built, then each reviewed from screenshots by a second designer (19, 18.5 and 18 of 20 on BRIEF §8's rubric) |
| The screens | `app/js/views/` (landing page, pipeline, outputs, status page, new flow, data model, audit log, access), `app/js/panels/panel.js`, `app/js/sheets/` (decide, accept, compare, rule, share), `app/js/ask.js` | Each built, taken over or reviewed by a second designer (17 or more of 20), then polished from what the walkthroughs found. `node scripts/smoke.cjs`: 252 of 252 |
| The walkthroughs | `scripts/journeys/a1.cjs` to `c4.cjs` | Each walked by hand first, rehearsed with snapshots, then recorded one at a time. Videos go to `out/`, which git ignores: record again with `node scripts/journeys/<id>.cjs` |
| A second company, from nothing | `app/coffee/`, [COFFEE.md](COFFEE.md), `coffee.json`, `scripts/make-coffee.mjs` | Smalt Coffee & Tea (the company stenhoor/SampleDatasets generates) on its first morning: nothing taken in, its files waiting in a folder, one page built, *Let's get started*. To be built up with the owner a screen at a time: [process/coffee-1.md](process/coffee-1.md). `node scripts/coffee-smoke.cjs` (61) and `coffee-search-smoke.cjs` (20) |
| On the site | `.github/workflows/docs.yml`, `app/` | The docs deploy copies `app/` as it is to `/three-jobs/` on the project's site ([stenhoor.github.io/smaltfl/three-jobs/](https://stenhoor.github.io/smaltfl/three-jobs/)) whenever it changes on main: linked from no page, not listed by search engines, and saying on screen that it is a prototype on made-up data |
| The page that presents it | `site/` (`index.html`, `content.json`, `videos.json`), `scripts/captions.cjs`, `scripts/site-shots.cjs`, `scripts/site.cjs` | Published for the owner as a private page with the prototype and the videos beside it. To build it again: record the videos, then run the three scripts in that order; `out/site/` is the result |

## The owner's walk, a page at a time

The owner's third message (2026-11-30): "a huge step in the right direction"; keep the demo that can be walked and
the videos; go through the pages one at a time, updating only the page in hand. Each page gets the same round: what
they said, a study of the page (published practice, and designers reading it through one lens each), a plan, the page
rebuilt and judged against the one before, the walkthroughs brought in line and recorded again, and a section on the
presenting page (`site/content.json`'s `passes`, the latest first, with the page before kept in `site/before/`).

| Page | State |
|---|---|
| Overview | Second pass built: one day in focus, in one panel bound to its cell. [process/overview-2.md](process/overview-2.md) has their words, the study, the plan, what was built and where it departs, and the fork left for them to overrule (the panel at the left). `process/workflows/overview-study.js` and `overview-2.js` are the round's two scripts |
| Overview, its look (and with it every screen's) | Third pass built: the line gone (brackets, a band, a beak, the day again in the panel's head), two cards of one height, colour with jobs, a blue dark, the brand's label face and mark. [process/overview-3.md](process/overview-3.md) has their words, the study, the eleven entries tried, both panels and what was built. `process/workflows/look-study.js`, `looks.js`, `looks-judge.js` and `look-synthesis.js` are the round's scripts. The look is a layer (`app/looks/night/`, BUILD.md §6), to fold in once they confirm it |
| Overview, fourth pass | Six asks (themes, the beak, the day cells, Why, what waits, the empty band), then the owner's steer: pictures first. The beak gone, the cards filling the window, four themes, each with its own accents, and the Accent and Contrast settings, the day cell a thumbnail of its finding with how late and how much it held back, Why one annotated picture, What waits a diagram of the reach with the held tables named. Then the whole page judged by five lenses (5 to 7 of 10, 71 problems, 9 blockers), twenty-five rulings, a fix round, and one rule that fits the panel to every window (sections compact in turn); seven last things (a tight level for a short laptop, the quiet morning fitted, a past day's room used); the second look by the same lenses (7 to 7.5, 58 problems, no blocker, 21 majors), twenty-three rulings (one glyph a state; the month's key with All marks; who notices as the record names it) and a second fix round; an integration pass; the third and last look (7.5 to 8.5, 47 problems, no blocker, every judge would show it) and its twenty-three rulings (What waits is the reach with the held tables named and no row counts; all 71 told-apart marks in the day's colour; a threshold is a line and "usual" a band; nothing unkeyed in the calendar; a young month that fits a short window), built by three engineers. [process/overview-4.md](process/overview-4.md) has it all, "As built" and "What is left" included. `process/workflows/overview-4-*.js` are the round's scripts |
| Overview, fifth pass | Four asks from the owner's look at their own window (the curve back in Spread; a day with no finding "glitching" and hard to read; what is odd on the told-apart day; no second panel at the right). The flicker was a loop between two layouts in a browser whose scrollbars take room: fixed and deployed first. Then: no panel docks on the overview, the day opens in place as two columns, the story beside the file (always open and filling the window from 1,960 px of view, a rail at 1920, a week strip on a laptop, the day as the page on a phone); Spread the smooth curve; a told-apart day as values on one true axis with the odd day named (Tue Mar 19 was compared with Tue Feb 20, whose statuses arrived in capitals: nothing in Mar 19's own file moved); a day with no finding as one ranked list; the file's column as pictures (`OverviewParts.evidence`: lanes of room used against one line, values as today over the usual, the rows, the file's month), chosen from three versions by four judges. The whole page judged three times by five lenses (5.5 to 6.5, then 7 to 7.5, then 7.5 to 8.5 with no blocker and all five ready to show it), a set of rulings and a fix round after each. [process/overview-5.md](process/overview-5.md) has it all, "As built" and "What is left" included. `process/workflows/overview-5-*.js` are the round's scripts |
| Pipeline, Outputs, Data model, Access, Audit log, Status page, New flow, Search or ask | As first built; each waits for the owner's walk |

## A second company, built up together

The owner's message of 2026-12-02, at the end of the overview's fifth pass: start "a completely new company and flow
where we walk through together starting from scratch", on the dataset stenhoor/SampleDatasets generates, with "a new
demo section" and "a nice lets get started page", and nothing loaded: "let make sure we can do this all together so I
can see what works and doesn't". They chose: in the prototype, beside Larkspur; on its own branch; empty, with the
files waiting.

| Step | State |
|---|---|
| The company's page and its first screen | Built: `app/coffee/index.html`, *Let's get started* (the folder as a picture, one file opened as a picture of its shape, *Take it in*, Next for the next morning), the other views as honest empty states, a search, the menu between the two companies. Studied by four readers, built, judged by three lenses (5.5, 6 and 5 of 10: the right page, in one tone, with pictures not true to the file), ten rulings, a fix round, a second look (6.5, 7 and 6.5, no blocker: what they found lay past the first morning) and a second fix pass, a third look (7, 7.5 and 7.5) and the last touches it named. [process/coffee-1.md](process/coffee-1.md) has it all, with what today's engine does with these files (tried in a scratch folder: nothing in the page is loaded from it) and where the morning starts. `process/workflows/coffee-*.js` are the scripts. Q-395 to Q-398 in `docs/OPEN_QUESTIONS.md` are its proposals for the maintainers (the data's pin, the folder of arrivals, what a file shows before it is trusted, what today's engine lacks for a company that starts from nothing) |
| Describing a source, the first flow, the mornings | To be built with the owner, a screen at a time |

## How it was built

The briefs are Workflow scripts in `process/workflows/`: `foundation.js` (kit, frame, drawings), `views.js` (the
screens; `finish: true` takes over a piece whose builder was stopped), `journeys.js` (one agent a journey) and
`polish.js` (a short list a screen). A builder was followed by a second designer who reviewed from screenshots and
fixed; the lead looked at every screen and every contact sheet. Twice a usage limit stopped the work part-way; both
times the pieces were taken over from what was on disk.

## Decisions taken on the way (for the owner to confirm or change)

- The frame is the "quiet instrument" direction; the landing page's centre is the "annotated month".
- **An ordinary day on the calendar has no box**: its numeral and a strip of ticks, a tick a file. Only a day that
  needed someone is a raised tile. All four judges said a month of tiles still reads as blocks.
- Rose only on what waits now; a decided day is ink; no amber fills; the action blue only on actions.
- A decided day says how in a word (As is, Filled, New level, Corrected, Restated); days in a row with one cause make
  one note that keeps each day's word ("As is, then new level").
- A cause is said in the data model's words ("Backups: last job Completed on 64% of rows"), not the column's id.
- After a level is accepted, the days after it are judged against the days since that level.
- A tip or hover card opens only after the pointer really moves: nothing opens by itself when a sheet closes.
- "Wait for the file" is the prototype's own choice on a decision; the product has no such option today.
- "Search or ask" answers a fixed set of questions from the record; it is not a language model.
- The third pass's look departs from ADR 0028 (cerulean and kiln in the interface, a blue dark, Martian Mono, the
  smalt grinds for data): Q-361 to Q-368 in docs/OPEN_QUESTIONS.md, the maintainers' to answer.
- The walkthroughs are recorded in the dark scheme since the third pass: it is how the owner looks at the page.
- The fourth pass's proposals (four themes and a contrast setting, pictures first as a rule, the day cell as a
  thumbnail, the learned tests drawn, impact as the product's share that waits, the part hooks): Q-369 to Q-377 in
  docs/OPEN_QUESTIONS.md, amended after the whole page was judged, after the second look and (three of them) after the third, Q-378 to Q-382
  from the fix round and Q-383 to Q-386 from the second look, the maintainers' to answer. The largest: a theme now has
  its own action colour (Accent: Brand blue puts smalt back), where ADR 0028 makes smalt the one action colour
  (Q-375); and what the product shows as the impact of a held day, and whether the record names readers (Q-383,
  Q-384).
- The fifth pass's proposals (a day published as unusual stays a comparison day; a told-apart finding's values in
  the claim; each measured check's value and line kept every day; a whole-day test that stood aside; a respelling
  said, never mended silently; the overview's drill with no docked panel; a file's checks drawn; browser checks with
  scrollbars taking room): Q-387 to Q-394 in docs/OPEN_QUESTIONS.md, with Q-373, Q-378 and Q-381 amended, the
  maintainers' to answer.
- Anything fitted by its width is checked in both kinds of browser, scrollbars hidden and scrollbars taking room
  (`SMOKE_SCROLLBARS=real node scripts/smoke.cjs`): the owner's browser draws them, and a layout that fits by a hair
  can flip between two forms there.
- What the record cannot support is acted and marked *Illustration* on screen ([STATE.md](STATE.md) §6 lists it).

## What is left

- **The owner's reading of the new look** (how blue; the beak; the rose band: process/overview-3.md, "What is
  left"), then of the overview's content, then the next page they name. `site/content.json`'s last list is what
  I would ask them first; its first question is the overview's fork.
- **The overview's fifth pass**: built, judged three times and recorded; the walkthrough videos and the presenting
  page's pictures are taken from the final page. What is left is the owner's look, first at what they may overrule
  (the day always open where the window is wide; the story left and the file right; the rows readers see on an empty
  day; a calm day as a ranked list). What was left by choice (the collapsed form's own order of the story, one mark
  for the day on show, a table's day a quarter empty at 3440, the laptop's story column scrolling) is in
  process/overview-5.md, "What is left". Checks at the end of the pass:
  `node scripts/smoke.cjs` (409 cases, none expected to fail; the overview's again with
  `SMOKE_SCROLLBARS=real`),
  `node scripts/state-test.cjs` (55),
  `node scripts/served.cjs` (the prototype as the site serves it, since it is published),
  `node process/looks/night/palettes.cjs` (0 rule problems, 0 contrast failures, 16 of the look's own reported
  apart).
- **On the overview**: at month-end the line over the calendar says how today went and offers no way to April (the
  record holds February and March); the D key's path through a decision has no case in `scripts/smoke.cjs`.
- **Known rough edges**, none on a walkthrough's path: a decision on a file sent again still reads "47 h after it was
  held" in `State.day(d).done` (the timeline's own count is right); `State.file` on a day whose file was sent again
  draws the first version's mix; the builder's per-file tabs count 39 checks where its foot says 38 and 1 not tried;
  a readout of a shared drawing cannot be placed by its caller (`outputs.js` moves it); the rule sheet keeps room for
  its chips, which shows as a blank at the limit as it is.
- **Not built**: dragging a bottom sheet down to close it; scroll position kept across browser Back; a phone layout of
  the pipeline's rail for both months; a touch equivalent for hover cards beyond a tap.
- **From the first review**: Q-355 to Q-360 in [docs/OPEN_QUESTIONS.md](../../docs/OPEN_QUESTIONS.md) are still the
  owner's to answer. They do not block this.
- **Taking it into the app** is a separate decision (ADR 0028's phases): nothing here changes `src/app`.
