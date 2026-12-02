export const meta = {
  name: 'overview-5-build-a',
  description: 'Fifth look, first builders: the record\'s groundwork, and the expanded day that takes the side panel\'s place',
  phases: [
    { title: 'Build', detail: 'two engineers, each in a worktree of their own' },
  ],
}

const REPO = '/home/user/smaltfl'
const S = args.scratch
const INTRO = `
You are one of several engineers on the FIFTH pass of the Overview page of a working prototype: plain HTML, CSS and JavaScript, no build step, in tools/three-jobs/ of the repository you are in (a git worktree of your own: work there, commit there, on your own branch; do not push; do not touch the main checkout at ${REPO} except to READ where told).

READ FIRST, in this order (they are short or you will be told which part):
1. ${S}/rulings-0.md : the owner's words, what the study found, and the seven rulings this pass starts from. They bind.
2. tools/three-jobs/README.md and HANDOFF.md (what the prototype is, how it is checked), then the parts of BUILD.md, STATE.md, SHELL.md, KIT.md you need.
3. The study's notes your job names, in ${S}/study/.

HOW THE PAGE IS CHECKED (run these from tools/three-jobs in YOUR worktree before you commit, and say in your report what each printed):
- node scripts/state-test.cjs            (the record's engine; fast)
- node scripts/smoke.cjs                 (every scenario, view and size; about 7 minutes; 292 cases, all must pass; --only overview --scenario today-empty runs the overview's cases alone in about a minute while you iterate)
- node scripts/served.cjs                (the folder as the site serves it)
Pictures: node scripts/walk.cjs (see its head) drives the page and takes screenshots; ${S}/shot.cjs and ${S}/states.cjs take the overview's states at a window size (states.cjs APP OUT "3440x1270,1920x1080,1410x990"), with scrollbars that take room, as the owner's browser draws them. Playwright works from any directory: require('playwright'); chromium.launch() needs no options; never run "playwright install". LOOK at your pictures yourself (the Read tool shows images) before you say something works: at 3440x1270, 1920x1080, 1410x990, 1366x768 and 390x844, dark scheme first.

RULES:
- The look is a layer: process/looks/night/look.src.css and look.src.js are the sources; node process/looks/night/build.cjs writes app/looks/night/look.css and look.js. Never edit the built files by hand.
- Type sizes are 12, 13, 15, 17, 20, 24, 32 px and weights 400, 500, 600 only (text inside an SVG aside); nothing may scroll sideways; labels are three words at most and numbers; a screen's one sentence is its headline; a state is never said by colour alone. Dark first, light must also hold.
- Scrollbars: a Windows browser's take room. Nothing that JavaScript lays out by an element's width may sit in a scroller whose bar comes and goes (that loop was this pass's first bug); where you add a scroller, either it never shows a bar or its content's width does not depend on the bar (scrollbar-gutter), and you check it with chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] }).
- No fixed long sleeps in checks; no new dependency; no network.
- Do not reformat files you do not change. Keep comments in the files' own voice (plain sentences that say why).
- Stay inside the files your job owns (below). If you need something in a file another engineer owns, do not edit it: say exactly what you need in your report ("needsFromOthers").
- Commit once at the end on your branch with a message that says what and why (no model names anywhere). Do not push, do not open a pull request.
- Your report is read by the person who merges: say plainly what is done, what is not, what you saw in the pictures, and every doubt.
`

const REPORT = {
  type: 'object',
  properties: {
    branch: { type: 'string' }, commit: { type: 'string' }, worktree: { type: 'string' },
    done: { type: 'array', items: { type: 'string' } },
    files: { type: 'array', items: { type: 'string' } },
    checks: { type: 'array', items: { type: 'string' }, description: 'each check run and what it printed at the end' },
    pictures: { type: 'array', items: { type: 'string' }, description: 'absolute paths of pictures worth the merger\'s look, each with five words on what it shows' },
    notDone: { type: 'array', items: { type: 'string' } },
    needsFromOthers: { type: 'array', items: { type: 'string' } },
    api: { type: 'string', description: 'what you added that others call: names, arguments, what they return, where documented' },
    notes: { type: 'string' },
  },
  required: ['branch', 'commit', 'worktree', 'done', 'files', 'checks', 'pictures', 'notDone', 'needsFromOthers', 'api', 'notes'],
}

const GROUND = `
YOUR JOB: THE RECORD'S GROUNDWORK. You own: tools/three-jobs/app/js/state.js, app/js/data.js, scripts/make-data.mjs, scripts/state-test.cjs, STATE.md, DATA.md. Touch nothing else (no view, no part, no panel, no stylesheet).
Read all of ${S}/study/record.md (it has run the record and printed the tables), section 0 of ${S}/study/moved.md, section 4 of ${S}/study/calm.md, and "Summary of the contradictions" in ${S}/study/merge.md.

Other engineers will draw three things from the record. Give them the facts through window.State, documented in STATE.md with the exact shape, each with cases in scripts/state-test.cjs:

1. WHAT A TOLD-APART FINDING IS ABOUT (ruling 3). A function (suggest State.apart(date, fileId)) that returns, for a day whose finding is the test that tells days apart (Tue Mar 19, Findings; and Tue Feb 20): how sure (the 71 in 100, the floor), the comparison days (each with its date, its short label, and whether that day was itself unusual or held and why, in three words at most: Feb 20 is "in capitals"), and for each column the test credits its VALUES: for each value the day's count and share, its usual range over the days before where the record has it, its count and share on each comparison day, whether it is seen on one side only (today only, or a comparison day only), and whether it moved outside its usual. Say which comparison day is the odd one where one is (its values differ from today's and from the other comparison days': on Feb 20 the same words in capitals: find that honestly from the values, for example "equal when case is ignored", not from a hard-coded date). And one short honest reading for a headline, six words at most after the file's name (for Mar 19 something like "compared with a day in capitals"), plus the kind of reading: 'comparison-day' (a comparison day is the odd one), 'values' (the day's own values moved) or 'together' (nothing alone moved).
   The record has Status's counts by value every day and not Scanner's (a text column). Add what is missing to app/js/data.js THROUGH scripts/make-data.mjs (it re-makes data.js from the tour's built data: read DATA.md for where it reads from; the built data's cache is in the main checkout at ${REPO}/node_modules/.cache/smaltfl/data/ and your worktree has no node_modules: point the script at the main checkout's cache read-only, do not copy the cache into the repository). Only the credited columns' value counts on the days a learned test spoke and on their comparison days: the file has a size limit (find where it is enforced and stay under it; about 1,400 bytes are left). If make-data.mjs cannot be run here (say exactly why), make the smallest hand addition to data.js AND the matching change to make-data.mjs so the next run keeps it, and say so.
   Also for the other learned findings the study lists (the whole-day test on Sun Mar 10, Sun Mar 17, Mon Mar 18, Tue Mar 19's Encryption; the shares days): make sure each has, through State, the score against its cut (so a hair over the cut can be drawn as a hair) and the values that moved where the record has them. Do not invent what the record does not hold: return null and say so in STATE.md.

2. A DAY WITH NO FINDING (ruling 4). A function (suggest State.calm(date)) that returns for such a day: each of its files with its rows, its usual range, when it arrived, and HOW MUCH OF ITS ROOM TOWARD SPEAKING THE DAY USED (0 at the middle, 1 where a check would speak), taken over the checks that ran on it, with which check came closest and its numbers (the study's section B says what is honest: rows against the judge's limit, a written band against its limit, the whole-day score against its cut, the told-apart score against 0.7; do NOT use the per-value "last 28" bands as a signal: 40 of 124 values sit outside them on a day where every check passed). Then: the closest call of the day (file, check, used, numbers, a three-word label), the checks as counts by kind (written and learned: ran, as usual, not judged), what went out (13 of 13), when the day went out and how that compares with its usual time, the product's score and its change from the day before, and what is coming (a rule that changes soon, an event going on) where the record says. Where the record cannot give a file's room honestly, return null for that file and say why in STATE.md.

3. ONE SOURCE FOR A CHECK'S STATE (ruling 6). The day's strip of checks (State.tests) says "not judged" where the file's own list (State.file(...).checks) says "Passed", on Mar 27, Mar 19 and Mar 11. Find why, decide which is right for each case from the record (a check that had nothing to judge because the file was empty is not "passed"), and make both read one rule. Likewise Mon Mar 11: one place says its outputs waited "3 h", another "47 h": find both sources, say which is right, and make State give one number. And the 11 outputs that wait are grouped under different names by two callers: give one grouping (the day's: sections and the product) through State and say in your report which callers still build their own.

4. Whatever else the three drawings will need that State lacks and the record holds (for example, for the Spread curve: every day's rows for the days before, already there; the count of days before, so a young month can be told). Read the three rulings and think as their engineer would.

Keep every existing State function's shape as it is unless it is one of the contradictions (say each change loudly in your report and in STATE.md: other code reads them). Add cases to scripts/state-test.cjs for everything above, with the real numbers (Mar 19: every Status share within half a point of its usual; Feb 20 the odd comparison day; Mar 26: which file is closest and by how much). node scripts/state-test.cjs and the full node scripts/smoke.cjs must pass at the end (you changed what views read).
`

const OPEN = `
YOUR JOB: THE EXPANDED DAY (ruling 2), and the day picked made unmistakable (ruling 5). You own: tools/three-jobs/app/js/views/home.js, app/css/home.css, app/js/core.js, app/js/shell.js, app/css/shell.css, app/js/panels/panel.js, app/css/panel.css, app/index.html, process/looks/night/look.src.css and look.src.js (build them), scripts/smoke.cjs, scripts/walk.cjs, SHELL.md, BUILD.md. Do NOT edit app/js/parts/*.js, app/css/parts/*.css (the day cell, Why, What waits: another engineer owns them; they draw into whatever width you give them), app/js/state.js or app/js/data.js (another engineer is changing them now: read State as STATE.md documents it today).
Read all of ${S}/study/merge.md (the inventory of both panels, the contradictions, what one merged day holds, how the frame works and the smallest set of changes, the window sizes, three layouts), ${S}/study/drill.md from "Candidate forms" on, and sections 1 and 6 of ${S}/study/look.md. Look at ${S}/now/paused-file-3440x1270-centre.png, paused-file-1920x1080.png and paused-file-1410x990.png: that is what you are replacing.

WHAT TO BUILD
A. The overview has a third state beside the month face and the day face: THE DAY, EXPANDED. A person gets there by drilling in: a file's name in Why (today that opens the docked panel), a file's small picture on a day with no finding, a check's mark where that should open its evidence, the links "See why" and "Open the day", Enter on the day's cell, and a control in the day panel's masthead. On the overview App.openPanel for a file (and for a day) must NOT dock a panel any more: the view claims it (the study's one-line hook in core.js: a view may claim a panel's subject) and expands the day with that file open. Every other view keeps the docked panel exactly as it is (Pipeline, Outputs, Audit, Status, the palette from another view): prove it with a smoke case.
B. What the expanded day holds, each fact ONCE (the study's section 2 is the order): the masthead (the day, its state, how long it has waited, ‹ › to the day before and after, the way back to the month); the headline; the cause's picture large (the Why part, drawn by OverviewParts.why into the room you give it: do not copy its drawing); beside it the evidence for the file that is open: its checks as a list that opens to each check's evidence, its rows as a table, its history, and "about the file" folded; what waits (the WhatWaits part, once); the choice with its options and the one Decide; the day's time line. The file panel's own renderers are in app/js/panels/panel.js: make their bodies usable inside the day (the study says how: a form without the panel's head and foot, its own kept state) and drop from the expanded day whatever repeats the day's parts (the file's own "Today against its usual" picture, its own what waits, its own choices' foot where the day's choice stands: one of the two choice drawings must remain and it must be able to decide; the decide sheet itself stays for the D key and the other views). Where the study found the two panels contradicting each other (checks "not judged" against "Passed", "3 h" against "47 h"), another engineer is making State give one answer: read the state through one call per fact and say in your report which call, so the merge can check it.
C. The month gives way only as far as it must, by the width of the room the view has (its host, not the window): wide enough for the calendar as it is and an expanded day of at least two columns beside it (the owner's 3440 px window is): the month stays whole and the day expands into the room at its right (two or three columns); narrower (about a 1920 px window): the month becomes a rail, its narrow form that home.js already draws for small rooms (numerals and marks), the day picked ringed, still pressable; narrower still (1410 and 1366 px windows): a week strip on top, which also exists; a phone: the day is the page under the week strip, Decide sticky. Thresholds as named constants, measured on the host with a ResizeObserver as the page already does. The whole stage may grow to about 2,560 px wide when a day is expanded (today .ov is capped at 1,240 px). Columns scroll on their own or the day scrolls as one with the choice's Decide always in view: your call, shown in pictures; nothing scrolls sideways; text blocks stay 70 characters wide at most while pictures and tables take the width.
D. Getting around: Escape, the browser's Back and a press on the month's own head collapse it (the expanded state is a history entry and is in the address, so a reload keeps it and Back leaves it); ← and → go to the day before and after while expanded (the page's existing day keys); focus goes into the expanded day when it opens and back to what opened it when it closes; the change is animated from the day's card (a short growth, none under prefers-reduced-motion) so that the eye keeps its place. The line that joined the day's cell to its panel (the brackets, the row band) keeps working in every form of the month.
E. The day picked is unmistakable in the calendar (ruling 5), expanded or not: today a day that needed no one is only bracketed; make the pick read at a glance for every kind of day (a surface and an outline in the "where you are" colour, the look's tokens), without making an ordinary day look like one that needs someone, and without two days looking picked (the waiting day's own tile is not the pick when another day is picked).
F. The non-expanded overview stays as the fourth pass left it (it was judged three times), except A (what a drill does) and E. But look at it at 3440x1270 and say in your report, with a picture, whether the 1,240 px cap should rise for very wide windows and to what (do not change it without a picture of before and after; a modest rise is yours to make if it is plainly better).
G. fitPanel (the rule that fits the day's panel to its window) is for the panel beside the month: the expanded day has room and scrolls where it must; do not let fitPanel fight it. Every scroller you add obeys the scrollbar rule above.

CHECKS YOU ADD to scripts/smoke.cjs (and keep all 292 passing): the expanded day on the paused morning (Access reviews open), on Tue Mar 19 (Findings), Mon Mar 11 and Tue Mar 26, at 3440x1270, 1920x1080, 1410x990, 1366x768 and 390x844, dark: no page error, nothing past the right edge, type sizes and weights within the system, exactly one Decide on screen where a day waits, the docked panel absent, Escape returns to the month with the same day picked and focus on what opened it, and (in a browser whose scrollbars take room) it comes to rest. One case that Pipeline still docks the file's panel. The walkthrough scripts in scripts/journeys/ open the docked panel on the overview in places (grep hold-cause, panel-tab, sh-panel): do not edit them (they are re-recorded at the end by someone else) but LIST in your report every script and line that will need to change and to what hook (document the new data-act hooks in SHELL.md).

WHAT GOOD LOOKS LIKE: at the owner's window (3440x1270) the month, the story with its picture, the evidence and the choice stand side by side with nothing 780 px away from what it belongs to and no fact twice; at 1410x990 opening a file no longer makes the page jump into one column with the month pushed under the fold; a person who never read a word of this knows where the month went and how to get it back. Take pictures of each form on the four days at each size, look at them, fix what you see, and name the best six in your report.
`

phase('Build')
const JOBS = [
  { key: 'ground', brief: GROUND },
  { key: 'open', brief: OPEN },
]
const out = await parallel(JOBS.map((j) => () =>
  agent(INTRO + j.brief, { label: 'build:' + j.key, phase: 'Build', schema: REPORT, isolation: 'worktree' })
    .then((v) => (v ? Object.assign({ key: j.key }, v) : null))))
const got = out.filter(Boolean)
log(got.map((g) => g.key + ': ' + g.branch + ' ' + g.commit + ', ' + g.done.length + ' done, ' + g.notDone.length + ' not done').join(' · '))
return got
