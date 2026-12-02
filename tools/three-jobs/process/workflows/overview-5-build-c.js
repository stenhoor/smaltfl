export const meta = {
  name: 'overview-5-build',
  description: 'Fifth pass, second build: the engineers named in args.who, each in a worktree (stage, parts, ev-lanes, ev-tiles, ev-profile)',
  phases: [
    { title: 'Build', detail: 'the engineers named, in worktrees' },
  ],
}

const S = '/tmp/three-jobs-scratch'
const BASE = 'bf555fcca75215b466236f5d4974e68ba9269269'

const HOUSE = `
You are an engineer on the "three-jobs" prototype in the smaltfl repository (folder tools/three-jobs: plain HTML, CSS and JavaScript, no build step; window.App, State, Kit, Charts; the overview page is app/js/views/home.js with its parts in app/js/parts/). You work in your own git worktree. Other engineers work in theirs at the same moment, on other files.

FIRST, in your worktree's root, run:  git reset --hard ${BASE}
(worktrees start from an older commit; this is the commit to build on). Check that "git log --oneline -1" says: A check's room on any day, and a part for the open file's column. All paths below are inside tools/three-jobs of YOUR worktree unless they start with S.

S is the shared scratch folder: ${S}
Read before anything else: S/r5/rulings-0.md (the owner's words and the first rulings) and S/r5/rulings-1.md (what the merged page looks like, what is decided now, and who owns which files). Open the pictures they name with the Read tool.

The owner's steer governs everything: "its falling back to a lot of words lets try to get back to more images and visuals that dive into details and highlight areas you should think about not sentances you need to think through to get to the decision". Pictures first. A label is three words at most, and a number. They look at the page in the dark scheme, in Edge on Windows where scrollbars take room, in a window of about 3440x1270.

Rules of the house:
- Touch only the files named as yours. Never edit app/js/data.js. Never edit app/looks/night/look.css or look.js by hand (they are built).
- Type: font sizes 12, 13, 15, 17, 20, 24, 32 px and weights 400, 500, 600 only (scripts/smoke.cjs checks this on the page: read its "look" function for what it allows). Colours only through tokens (app/css/tokens.css and the look's --lk-* variables, process/looks/night/look.src.css). A state is never said by colour alone: use the kit's glyphs (Kit.icon, Kit.state; KIT.md). Charts are in CHARTS.md, the record's API in STATE.md.
- Playwright is installed: require('playwright') works from any folder, and chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] }) gives scrollbars that take room, as the owner's browser draws them. Install nothing. Do not run "npm run check" or "npm ci": the merger runs the repository's checks.
- Judge your work by LOOKING: take pictures, open them with the Read tool, fix what you see, at least three rounds. "It should look fine" is not a check.
- Comments and docs in plain words, as the files around you are written. No names of AI models or tools anywhere in code, comments or commit messages.
- When done: "git add" your files and commit on your worktree's own branch with a short plain message. In your report give the branch (git branch --show-current) and the commit.
`

const REPORT = {
  type: 'object',
  properties: {
    branch: { type: 'string' }, commit: { type: 'string' },
    done: { type: 'array', items: { type: 'string' } },
    notDone: { type: 'array', items: { type: 'string' } },
    needsFromOthers: { type: 'array', items: { type: 'string' } },
    pictures: { type: 'array', items: { type: 'string' } },
    numbers: { type: 'string' },
    notes: { type: 'string' },
  },
  required: ['branch', 'commit', 'done', 'notDone', 'needsFromOthers', 'pictures', 'notes'],
}

const STAGE = HOUSE + `
YOU ARE "stage". Your files: app/js/views/home.js, app/css/home.css, app/js/core.js (only if you must), process/looks/night/look.src.css and look.src.js (then run "node process/looks/night/build.cjs" and commit what it writes under app/looks/night), scripts/smoke.cjs, scripts/walk.cjs, SHELL.md, BUILD.md, app/tries/README.md.

Your job is rulings-1's A, B, D (your half), E and G's page-level part. In home.js the expanded day is the section headed "the day, expanded" (WHOLE_MIN, openForm, expand, collapse, openDay, openMonth, evidence, and the functions that fit and place it).

A. Always open where the room holds it. Where roomOf() is at least WHOLE_MIN the page is drawn in its open form whether or not the address asks for it: "#today-empty" there shows the month whole and the day in two columns. The address is never rewritten because of the width. common()'s "expanded" is true in that form. There the masthead has no Month button and Escape leaves the day alone (it still closes whatever is over the page). Day cells, the left and right arrow keys, the month's arrows and Today work as in the open form. Resizing across WHOLE_MIN goes between the two forms without losing the day picked or the file open. The first paint must not show the collapsed form and then jump: decide the form before the first paint. Under WHOLE_MIN everything stays as it is.
B. Two columns, never three: remove the three-column form. The story column holds the headline, Why, the choice with its one Decide, what waits, the day's line, in that order; the second column the file. On a day that waits, Decide is in view without scrolling at 3440x1270, 2560x1440, 1920x1080, 1410x990 and 1366x768 (where the story is longer than its room, what waits and the day's line go under the fold, never the choice). Give Why its room: wherever the day's own width allows two columns of 560 px or more, the story column is at least 760 px wide if the file's column still keeps 560 (Why draws its two pictures side by side from 760 px of its own width); split the day's width so that neither column is mostly empty, about half and half at 3440 and 2560.
D. A day with no finding opens with its closest call's file in the second column (State.calm(d).closest.file; null: none), without putting it in the address; a press on a mark of the lane or a row of its list ([data-act="calm-file"][data-file], which calls App.openPanel({ kind: 'file', id, date }) and so your "claims") opens that file. Mark the open file: aria-current="true" on [data-act="calm-file"][data-file="<id>"]; the "why-file" selector in home.js and home.css is dead (the files' small pictures are gone): replace it. A day whose cause is a table or a step (Thu Mar 7: Platform impact; State.day(d).cause.kind is "output" or "step") shows Panels.subjectEvidence({ kind, id, date }) in the second column when that function exists and returns a node (the parts engineer is writing it; in your worktree it does not exist: test with a stub you do not commit), under a head like the file's. Where there is nothing for a second column, the story takes the whole width as one column with its pictures large; never a second column that is mostly empty.
E. The rail (the 1920 form): the month's card is as tall as what it holds; the day beside it keeps the view's height.
G. openCheck and revealTab find a check by [data-act="check"][data-check="<id>"]: three versions of the file's column are being built that use that hook (the page's own rows have class pn-check: make sure they carry data-act="check" too, or accept either).
The expand and collapse motion stays as built; where the open form is the only form (A) there is none at load.

Checks. Update scripts/smoke.cjs for all of the above: the cases that click a day at 3440x1270 and expect ".ov-panel" must expect the open form there; add cases: at 3440x1270 and 2560x1440 "#today-empty" is open at load (the first frame that has ".ov" already has it open: no flash), in two columns, with one Decide in view, and the month does not move when a day or a file's name is pressed; at 1920x1080 a day with no finding, expanded, has a file open and marked on the lane; Thu Mar 7 expanded has no mostly-empty column; the rail's card ends within 24 px of its month. Keep every case that exists unless a ruling changes what it checks. Run "node scripts/smoke.cjs --only overview", "SMOKE_SCROLLBARS=real node scripts/smoke.cjs --only overview" and "node scripts/state-test.cjs": all green. scripts/walk.cjs: keep its "go:" addresses working.
Pictures: node S/r5/merged.cjs $PWD/app S/r5/stage "3440x1270,2560x1440,1920x1080,1410x990,1366x768,390x844"   (seven states from clicks and eight expanded days at each size, and each column at 2x). Look at the whole windows and the columns, and fix what you see. Its "c-" states click days from "#today-empty": at 3440 and 2560 they are now the open form, which is right.
Update SHELL.md and BUILD.md where they describe the expanded day.
Report what you built, what you did not, what the parts engineer or the merger must do, the pictures worth looking at, and anything you saw on the page that is wrong and not yours to fix.`

const PARTS = HOUSE + `
YOU ARE "parts". Your files: app/js/parts/*.js, app/css/parts/*.css, app/js/parts/README.md, app/js/panels/panel.js, app/css/panel.css, app/js/charts.js, app/css/charts.css, CHARTS.md, and, only to fix what task 6 finds, app/js/views/ask.js, model.js, status.js and their css.

1. Why in the expanded day (rulings-1 B and F). When ctx.expanded is true (home.js passes it to every part; in your worktree it is true when the address has /day/..., for example index.html#today-empty/day/2024-03-27/access_reviews): no strip of check marks; the picture large. From 760 px of Why's own width its two pictures side by side (as built), each at least 200 px tall and up to about 300 where the column is tall (the story column is 913 px tall at 1920x1080 and 1,103 at 3440x1270 and also holds the headline, the choice, what waits and the day's line: about 320 px in all for Why's pictures is right). Under 760 px, the one picture with its switch, at least 200 px tall. The values picture of a told-apart day (Tue Mar 19) and the shares picture (Mon Mar 11) grow too: taller rows, numbers at 13 px. Beside the month (not expanded) nothing changes: prove with pictures that the day's panel at 1410x990 is as before on Mar 27, 19, 11, 26 and 17.
2. Remove what is dead: why.js's P.extra with fileSpark and its comment (calm.js owns "extra" now), the .wa-sp rules in why.css, the header comment's mentions of why-file.
3. calm.js: the open file is marked. Style [data-act="calm-file"][aria-current="true"] (the mark on the lane and the row of the list) so that it is unmistakable and not by colour alone (home.js will set the attribute; in your worktree set it in your picture script to see it). In the expanded day (ctx.expanded) the lane stands in a column 660 to 928 px wide: its wide form (the ranked list beside the lane) fills that well; make the lane about 160 px tall there and the list's rows 13 px.
4. One source each (rulings-1 G): parts/waits.js draws what waits from State.impact(d).groups (STATE.md, "Changed in round 5"); panel.js's lists of what waits too; why.js reads t.state === 'notJudged' and t.nothing where it has its own rule for a check with nothing to judge; parts/cell.js draws wentOut.lateMinutes ("47 h" on Mon Mar 11) under the key's words LATE BY: keep it, and make sure nothing on the page calls that number the time the outputs waited (that is heldBack.waited, "3 h").
5. Panels.subjectEvidence({ kind: 'output' or 'step', id, date }): for a published table or a step, one column of parts for the expanded day, as fileEvidence is for a file: a node (div.pn-ev-col with sections that carry data-sec) or null. Pictures first (rulings-1 C applies to it): its own tests and contract as marks and numbers, the files it is built from as a small flow with each file's state that day, who reads it; no sentence at rest; a check is button[data-act=check][data-check]. Design it on Thu Mar 7 (Platform impact; State.day('2024-03-07').cause). Export it on window.Panels beside fileEvidence. In your worktree home.js does not call it yet: picture it by mounting it yourself in a 660 px wide box on the page.
6. Charts.usual's hero changed for every caller in the last round (the day is a ring on a stem, with a band and a bracket). Look once, with pictures at 1410x990, at each other caller: the docked file panel on Pipeline, ask.js, the Data model's card, the Status page, the overview's quiet-morning hero. Fix what is wrong in charts.js or charts.css (or, if it must be, in that view's file).

Checks: "node scripts/state-test.cjs", "node scripts/smoke.cjs" (every view; a few minutes) and "SMOKE_SCROLLBARS=real node scripts/smoke.cjs --only overview": green. Do not edit scripts/smoke.cjs (the stage engineer owns it): if a case must change because of your work, say exactly which and how in your report.
Pictures: node S/r5/merged.cjs $PWD/app S/r5/parts "3440x1270,1920x1080,1410x990,390x844"   and your own for the tasks above. Look, fix, at least three rounds.
Report what you built, what you did not, what the stage engineer or the merger must do, the pictures worth looking at.`

const EV_COMMON = `
YOU BUILD ONE VERSION of the open file's column of the expanded day. Two other engineers build two other versions at the same moment; four judges then choose by looking at pictures of all three side by side. Make yours the best case for ITS idea; do not drift toward a list of rows of words, which is what is being replaced.

Your files: app/tries/<your id>/try.js and app/tries/<your id>/try.css, and nothing else in the repository. Read app/tries/README.md: a try registers window.OverviewParts.evidence = function (ctx) { ... } and is opened with index.html?try=<your id>#today-empty/day/2024-03-27/access_reviews . The function returns the WHOLE inside of section.ov-ev[data-part=evidence][data-file] (home.js makes the section): a list of nodes or one node. Scope your css with [data-try~="<your id>"].
ctx: day (State.day), date, id (the file's), file (State.file(id, date)), cause (true where the file is the day's cause), toCause (a function back to the cause's file, or null), openFile(id), expanded, and h, State, Kit, Charts, App, Icons.

What the record gives you for a file on a day (print them in Node first: S/r5/peek.cjs shows how to load the record; run "node S/r5/peek.cjs $PWD" to see four files):
- State.tests(id, d): the sixteen checks in a fixed order, each { id, short (one or two words: Rows, Scope, Whole day, Told apart...), plain, says, kind: written or learned, mode: hold, warn or off, state: passed, held, unusual, notJudged or off, said, nothing (why it had nothing to judge), numbers (a learned test that spoke) }.
- State.room(id, d): the room each measured check used toward speaking, the closest first: { check, short, word, used (0 at the middle, 1 where it would speak, more where it spoke), numbers }. Only four kinds have a figure in the record: the rows (amount), each written band (values), the whole day (forest), told apart (classifier). The other checks are counts of nothing wrong, or not measured: never invent a scale for them.
- State.file(id, d): rows, usual, past.list (its 28 days before), columns (name, title, type, role: key, date, number, category, text; labels), values (each coded column's values today: n, share, usual range, bad), sample (the first rows, on the days the data carries them: columns, rows, total; null on most days), strip (its month, a state a day), scope (inScope, missing, out, againstName), rules (bands with their numbers), checks (each with its evidence lines: said, detail), learned, readers, exported.
- State.learned(id, d), State.apart(d, id) for a learned finding's own numbers.

The five days your version is judged on (S/r5/evshots.cjs pictures exactly these):
- paused: Wed Mar 27, Access reviews: arrived empty (0 rows where 1,433 to 1,441 are usual); Rows and Scope stopped the day; eleven checks had nothing to judge; two passed. Beside it Why draws its rows over time and their spread.
- unusual: Tue Mar 19, Findings: told apart (71 in 100) because a comparison day (Feb 20) wrote Status in capitals; every value's share is as usual. Why draws those values.
- decided: Mon Mar 11, Backups: Last job Completed down 30 points (shares, which held the day), Pairs unusual; later filled. Why draws the shares.
- calm: Tue Mar 26, Pen tests: every check passed; it is the day's closest call (whole day, 61% of its room). Nothing here may look like a warning: no amber, no triangle.
- whole: Sun Mar 17, CMDB: the day as a whole a hair over its line.

What every version must do (rulings-1 C):
- At rest no sentence: glyphs, labels of three words at most, numbers, pictures. Words open on a press or stand in a hover card (Kit.hovercard). No empty state with a sentence: what the data does not carry is simply not drawn.
- Every check of the file on show with its state, without scrolling, at 1920x1080 (the column is 660 px wide and 913 tall there); the whole column without scrolling in the owner's window if you can (928 x 1,103 at 3440x1270). It is 549 x 731 at 1410x990 and 358 px wide on a phone, where the page scrolls.
- The checks with nothing to judge are one group (the empty file's eleven are one line), never a row or a tile each. A check that is off is not drawn.
- Order: what stopped the day, what is unusual, then the rest by how close each came, then not judged.
- Never repeat the picture Why draws beside it for the same file and check (above).
- The head: a file icon, the file's name as h3#ov-ev-name (17 px, 600), its flow's name small, Kit.state.thing(file, { size: 'sm', now: file.tone === 'bad' }), and where ctx.toCause is a function a link back: Kit.link(day.cause.short || day.cause.name, { icon: 'arrow-left', act: 'ev-cause', onClick: ctx.toCause }).
- A check is button[data-act=check][data-check=<id>] with aria-expanded and data-state=<its state>; pressed, its detail opens in place: the check's own numbers drawn larger and at most four short lines from the record (what it looks for: "says"; what it found: its evidence's "said" and "detail"). Keyboard: Tab reaches the checks, Enter and Space open one.
- Its parts are sections with data-sec: checks, columns (the file's columns and values, if you draw them), rows (its first rows, only where file.sample has rows), history (its month or its 28 days), details.
- It comes to rest: once drawn nothing changes; nothing is wider than the column; no sideways scroll.

Pictures and numbers: node S/r5/evshots.cjs $PWD/app S/r5/ev/<your id> <your id>     It writes, for each of the five days at four window sizes, the window, the column at 2x, and at 1920x1080 the whole column and the column after a press on a check; it prints for each the words on show at rest, how many runs of more than six words, whether the column scrolls (scrollHeight/clientHeight), the type sizes and weights, and anything wider than the column. The column as it was: S/r5/ev/none/ (202 words at rest on the paused day, 2,064 px long in 913). Aim: under 45 words at rest on every day at 1920x1080, no run over six words, no scrolling at 1920x1080 and 3440x1270.
LOOK at your pictures with the Read tool after every round (the 2x column pictures show the small type), and be your own hardest judge: is it a picture, is what needs a look obvious in two seconds, is the calm file calm, is every number true to the record, is it aligned and at home beside the story column (see S/r5/merged/x-paused-1920x1080.png and x-decided-1920x1080.png for the page around it)? At least four rounds.
When done, save your final run's printout: node S/r5/evshots.cjs $PWD/app S/r5/ev/<your id> <your id> > S/r5/ev/<your id>/report.txt
Report what you built, what you did not, your numbers (words at rest and scrolling, a line a day at 1920x1080 and 3440x1270), and the three pictures that show your version best and the one that shows it worst.`

const EVS = [
  { id: 'ev-lanes', idea: `YOUR ID IS ev-lanes. YOUR IDEA: every check on one scale. The day's calm lane (app/js/parts/calm.js; S/r5/merged/sheet-collapsed-1410.png, left) draws each FILE as a mark by how much of its room toward speaking the day used. Yours does the same one level down: each measured CHECK of the file is a lane on one shared scale from the usual (left) to the line where it speaks (right, drawn once and named in two words by what crossing it does: holds, or warns); the mark stands at "used" (State.room), with the check's own number at the right in its own unit ("0 of 1,437", "2.2% of 5%", "0.60 of 0.68", "71 in 100"). A check that spoke stands past the line in its state's colour with its glyph; one far past (the empty file's rows are twenty times past) is drawn past a break. The checks the record has no figure for are honest about it: a compact run of glyph chips with their short names, never a lane. Under the checks, the file's columns in the same grammar: each coded column's values as marks on their usual bands (as Why's told-apart picture draws values; app/js/parts/why.js laneRow), the moved or bad ones first, a few per column. Then its first rows where the data carries them, then its month as a strip of states.` },
  { id: 'ev-tiles', idea: `YOUR ID IS ev-tiles. YOUR IDEA: a small picture a check. A grid of tiles, one a check (about 150 x 84 px; four across at 660 px, five or six at 928, two on a phone): its glyph and short name, a micro-picture of its own kind drawn from the record's real numbers, and one number. The tiles that spoke come first, larger, outlined in their state's colour. The micro-pictures, by check: Rows: the day's count against its 28 days before (a tiny line with the usual's band and today's dot, or Charts.usual at its small size); Columns: the file's columns as that many ticks; Fresh: its export time on a tiny day line; Scope: in scope against here, as two bars (1,438 against 0 on the empty day); a written band: the share as a dot on its band with the limit; Whole day: the score between its middle and its cut; Told apart: a meter from chance to the line; Shares and Pairs on a day they spoke: the values that moved, from the test's numbers. A check the record has no figure for is a small chip (glyph and name), not a tile with an invented picture. The checks with nothing to judge are one quiet tile-wide group. Under the grid, the file's coded columns as small stacked bars of today's shares over the usual's, its first rows where the data carries them, and its month as a strip.` },
  { id: 'ev-profile', idea: `YOUR ID IS ev-profile. YOUR IDEA: the file as it arrived. A data engineer thinks of a file by its columns, so the column is organised by the FILE'S OWN COLUMNS: one line a column of the file (file.columns): its title, a glyph for what it is (key, date, number, category, text), and for a coded column its values as one stacked bar of today's shares with the usual drawn under it as a ghost bar or ticks, so that a share that moved shows as a mismatch, a bad value hatched, a written band's limit a tick. A check that judges a column stands on that column's line as a small pressable mark with its number (on Mon Mar 11 Backups' "Last job" line carries the shares test, held, minus 30 points). Above the lines, the facts about the file as a whole as a row of at most six pressable figures with tiny pictures: Rows (the count against its usual), Columns (n of n), Fresh (its export time), Scope (in scope, missing), Whole day (the score against its cut), Told apart (the meter). Every one of the file's checks must be findable with its state, on the file's row or on a column's line; those with nothing to judge are one group. Under the lines, where the data carries rows, its first rows as a real table aligned under the same columns, the cells a rule marks bad marked. Then its month as a strip of states.` },
]

const PROMPTS = { stage: STAGE, parts: PARTS }
EVS.forEach((e) => { PROMPTS[e.id] = HOUSE + EV_COMMON.split('<your id>').join(e.id) + '\n\n' + e.idea })
const WHO = (args && args.who) || []
phase('Build')
const out = await parallel(WHO.map((w) => () => agent(PROMPTS[w], { label: 'build:' + w, phase: 'Build', isolation: 'worktree', schema: REPORT })))
return WHO.map((w, i) => ({ who: w, report: out[i] }))
