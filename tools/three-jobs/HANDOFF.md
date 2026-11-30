# Where this stands

Built, reviewed, walked and recorded on 2026-11-30. [README.md](README.md) says how to open the prototype and what is
where; this file says what was done, what was decided on the way, and what is left.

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
| The page that presents it | `site/` (`index.html`, `content.json`, `videos.json`), `scripts/captions.cjs`, `scripts/site-shots.cjs`, `scripts/site.cjs` | Published for the owner as a private page with the prototype and the videos beside it. To build it again: record the videos, then run the three scripts in that order; `out/site/` is the result |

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
- What the record cannot support is acted and marked *Illustration* on screen ([STATE.md](STATE.md) §6 lists it).

## What is left

- **The owner's reading of it.** `site/content.json`'s last list is what I would ask them first.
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
