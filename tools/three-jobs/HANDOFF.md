# Where this stands, and how to go on

Stopped on 2026-11-29 at the owner's request (their weekly limit was near), in the middle of building the prototype's
foundation. Nothing is half-decided: what is left is building, and every brief for it is written. Read this first.

## What was asked

The owner's second message of 2026-11-29, on the review's first sketches ([docs/research/ui-three-jobs.md](../../docs/research/ui-three-jobs.md)):
too simple and blocky, not a modern UI; fewer words was right; bring the calendar back in a better form; then
"mock HTML of what you'd like to build out, and then some demo videos" of the three engineers' jobs, each from the
landing page to its outcome, in variations (quick, detailed, the data is fine, the rule should change).
[BRIEF.md](BRIEF.md) has their words and the eleven journeys.

## Done

| What | Where | State |
|---|---|---|
| The brief | `BRIEF.md` | Final. Its §5 facts are corrected by `DIRECTION.md` §8 where the data differs |
| The look | `DIRECTION.md`, `process/directions/`, `process/judges.md` | Four directions built and judged by four reviewers; the combination is written down and binding |
| The data | `app/js/data.js`, `DATA.md`, `scripts/make-data.mjs` | The tour's recorded February and March; about 21,000 values checked against the record |
| Icons | `app/js/icons.js`, `app/icons.html` | 131 names |
| The runtime and state | `app/js/core.js`, `app/js/state.js`, `STATE.md` | Eight scenarios; `node scripts/state-test.cjs` walks the eleven journeys (11 ok); `node scripts/core-smoke.cjs` (28 ok) |
| Tokens | `app/css/tokens.css` | Frozen: every other stylesheet reads it |
| The build's contract | `BUILD.md` | Whose file is whose, the names pieces meet by, the rules |
| Tools | `scripts/walk.cjs` (drive the page, screenshots with measures), `scripts/vxkit.cjs` and `scripts/sheet.cjs` (walkthrough videos), `scripts/site.cjs` (what is published) | Working |
| The page that will present it | `site/index.html` | A template; `site/content.json`, `site/videos.json` and `site/shots/` are still to write |

## Stopped part-way (take these up first)

- **The state engine's review.** A second engineer was trying to break `state.js` and had changed it (the hold's
  path now reads from the cause outward; the test was brought in line by hand). Its report was lost when it was
  stopped. The tests pass, but the review is not finished (see "Next", step 1).
- **The kit** (`app/css/kit.css` is written, 69 KB; `app/js/kit.js`, `app/gallery.html` and `KIT.md` are not).
- **The frame** (`app/index.html` and `app/css/shell.css` are written; `app/js/shell.js`, `SHELL.md` and
  `scripts/smoke.cjs` are not).
- **The drawings** (`app/css/charts.css`, `app/js/charts.js`, `app/charts.html`, `CHARTS.md`: nothing yet).

Every other file under `app/` is a placeholder of one line, so the page loads at every stage.

## Next, in order

The briefs are Workflow scripts in `process/workflows/`. Each takes `args: { ids: [...], scratch: '<a scratch folder>' }`;
a builder is followed by a second designer who reviews from screenshots and fixes. Builders lift icons from
lucide-static: install it once in the scratch folder (`npm i lucide-static --prefix <scratch>/proto`).

1. **Finish the foundation**: `foundation.js` with `ids: ['kit']`, and again with `['shell', 'charts']` (three agents
   at once is what this machine carried). The builders will find the partial files above and go on from them. Ask a
   reviewer to walk `state.js` once more (BRIEF §7's journeys against the data; unhappy paths; the API each view
   needs), since that review was cut short.
2. **The screens**: `views.js`, eight pieces: `home`, `pipeline`, `panel`, `sheets` first (journeys B), then
   `outputs`, `ask`, `new`, `more`. Start them when `KIT.md`, `CHARTS.md` and `SHELL.md` exist.
3. **Look at every screen yourself** (the landing page above all: it is the one the owner called overwhelming and the
   one whose calendar they miss), at 1440×900 and 390×844, light and dark, against BRIEF §8. Send back what reads as
   boxes with text.
4. **The journeys**: `journeys.js`, one agent a journey (a1 to c4): walks it with real clicks, fixes what breaks
   between screens, writes `scripts/journeys/<id>.cjs` and dry-runs it with snapshots. Its storyboards are in the
   script.
5. **Record**, one at a time on a quiet machine (`node scripts/journeys/<id>.cjs`; videos go to `out/`, which git
   ignores), read each contact sheet, record again where a frame is wrong.
6. **Publish**: write `site/content.json` and `site/videos.json`, take the screenshots into `site/shots/`, run
   `node scripts/site.cjs`, and publish `out/site/` as one page with its files (the prototype beside it as
   `app/index.html`; `out/site/prototype.html` is the same page for a host that wraps a page in its own document).
7. `npm run check`, commit, push. No pull request unless the owner asks.

## Decisions taken on the way (the owner has not seen these yet)

- The frame and system are the "quiet instrument" direction; the landing page's centre is the "annotated month".
- **An ordinary day on the calendar has no box**: its numeral and a strip of ticks, a tick a file. Only a day that
  needed someone is a raised tile. All four judges said a month of tiles still reads as blocks.
- Rose only on what waits now; a decided day is ink; no amber fills; the action blue only on actions.
- A decided day says how in a word (As is, Filled, New level, Corrected, Restated).
- "Wait for the file" is the prototype's own choice on a decision; the product has no such option today.
- What the record cannot support is acted and marked *Illustration* on screen (`STATE.md` §6 lists it).

## Still open with the owner

Q-355 to Q-360 in [docs/OPEN_QUESTIONS.md](../../docs/OPEN_QUESTIONS.md), from the first review. They do not block
the prototype.
