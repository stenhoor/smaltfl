export const meta = {
  name: 'overview-5-fix-2',
  description: 'Fifth pass: the fix round after the whole page was judged; the engineers named in args.who, each in a worktree (why, evidence, calm, home, state), to the fifth set of rulings',
  phases: [
    { title: 'Fix', detail: 'the engineers named, in worktrees' },
  ],
}

const S = '/tmp/three-jobs-scratch'
const BASE = (args && args.base) || '434b66ceec818443323e8600c2c00fd56d203e95'
const SAYS = (args && args.says) || 'The whole page, judged once and fixed'
const RULINGS = (args && args.rulings) || 'rulings-4.md'
const ROUND = (args && args.round) || 2
const LIST = `page-round${ROUND}.md`
const OUT = `fix${ROUND}`

const HOUSE = `
You are an engineer on the "three-jobs" prototype in the smaltfl repository (folder tools/three-jobs: plain HTML, CSS and JavaScript, no build step; window.App, State, Kit, Charts; the overview page is app/js/views/home.js with its parts in app/js/parts/). You work in your own git worktree. Four other engineers work in theirs at the same moment, each on other files.

FIRST, in your worktree's root, run:  git reset --hard ${BASE}
(worktrees start from an older commit; this is the commit to build on). Check that "git log --oneline -1" says: ${SAYS}. All paths below are inside tools/three-jobs of YOUR worktree unless they start with S.

S is the shared scratch folder: ${S}
Read before anything else, in this order: S/r5/rulings-0.md (the owner's words and the first rulings), S/r5/rulings-1.md and S/r5/rulings-2.md (what was decided on the way), S/r5/rulings-3.md (the first round of judging the whole page, and what must be KEPT, at its foot), then S/r5/${RULINGS} (the same five judges went over the page a second time; THESE RULINGS ARE YOUR SPEC) and S/r5/${LIST} (every problem the judges found, by file, with the picture it shows in: find every line that belongs to your files and end it, the blockers and majors first; a ruling is the later word where a line and a ruling differ). Open the pictures those lines name with the Read tool (they are in S/r5/page${ROUND}/, S/r5/page${ROUND}/light/ and S/r5/ev/final/) so that you see each problem before you touch it. What the first round's rulings list as KEPT stays kept: do not lose any of it. What the engineers of the first fix round say they did is in S/r5/fix1/reports.md.

The owner's steer governs everything: "its falling back to a lot of words lets try to get back to more images and visuals that dive into details and highlight areas you should think about not sentances you need to think through to get to the decision". Pictures first. A label is three words at most, and a number. No sentence at rest but the headline. They look at the page in the dark scheme, in Edge on Windows where scrollbars take room, in a window of about 3440x1270.

Rules of the house:
- Touch only the files named as yours. Never edit app/js/data.js. Never edit app/looks/night/look.css or look.js by hand (they are built).
- Type: font sizes 12, 13, 15, 17, 20, 24, 32 px and weights 400, 500, 600 only, the label face may stand at 11 (scripts/smoke.cjs checks this on the page: read its "look" function). Colours only through tokens (app/css/tokens.css and the look's --lk-* variables, process/looks/night/look.src.css). A state is never said by colour alone: the kit's glyphs (Kit.icon, Kit.state; KIT.md). Marks are 3:1 against their ground and text 4.5:1, in dark and in light. Charts are in CHARTS.md, the record's API in STATE.md.
- Nothing may flip or loop: a part that is laid out by its width measures once and again only when the width changes (rulings-0 tells what went wrong). Nothing scrolls sideways at any width.
- Playwright is installed: require('playwright') works from any folder, and chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] }) gives scrollbars that take room, as the owner's browser draws them. Install nothing. Do not run "npm run check" or "npm ci": the merger runs the repository's checks.
- scripts/smoke.cjs: only the "home" engineer may change it freely. Anyone else may change ONLY the block of cases about their own part (find it by its comment) and must say in their report exactly what they changed there.
- Judge your work by LOOKING: take pictures, open them with the Read tool, fix what you see, at least four rounds. For every blocker and major of yours, a before picture and an after picture, looked at. "It should look fine" is not a check.
- Comments and docs in plain words, as the files around you are written. No names of AI models or tools anywhere in code, comments or commit messages.
- Pictures of the whole page: node S/r5/merged.cjs $PWD/app S/r5/${OUT}/<your name> "3440x1270,1920x1080,1410x990,390x844" [a pattern of state names]   (states: c-paused, c-quiet, c-unusual, c-decided, c-shares, c-whole from clicks; x-paused, x-unusual, x-quiet, x-quiet-file, x-decided, x-shares, x-whole, x-capitals, x-other, x-check, x-check-band, x-lane-other, x-ordinary, x-february by address; each expanded day's columns are also cut out at twice the density; SCHEME=light in the environment for the light scheme). Of the file's column alone: node S/r5/evshots.cjs $PWD/app S/r5/${OUT}/<your name>-ev none
- When done: run "node scripts/state-test.cjs", "node scripts/smoke.cjs --only overview" and "SMOKE_SCROLLBARS=real node scripts/smoke.cjs --only overview" (all green, or say exactly which case fails and why it is another engineer's); "git add" your files and commit on your worktree's own branch with a short plain message. In your report give the branch (git branch --show-current) and the commit, each ruling and each blocker and major of yours with what became of it and the picture that shows it, what you did not do, and what another engineer or the merger must do.
`

const REPORT = {
  type: 'object',
  properties: {
    branch: { type: 'string' }, commit: { type: 'string' },
    done: { type: 'array', items: { type: 'string' } },
    notDone: { type: 'array', items: { type: 'string' } },
    needsFromOthers: { type: 'array', items: { type: 'string' } },
    pictures: { type: 'array', items: { type: 'string' } },
    smoke: { type: 'string' },
    notes: { type: 'string' },
  },
  required: ['branch', 'commit', 'done', 'notDone', 'needsFromOthers', 'pictures', 'smoke', 'notes'],
}

const WHO = {
  why: `YOU ARE "why". Your files: app/js/parts/why.js, app/css/parts/why.css, app/js/charts.js, app/css/charts.css, CHARTS.md, and in scripts/smoke.cjs only the block "Why's pictures".
Your rulings: 8 to 13 (one gap, one number, and the small figure named; one straight line for a learned test's days; a row that says nothing moved is a tick and three words; the usual can be seen and every Scanner mark is named, the phone's axis; the day in capitals shows the capitals; Why takes the room a short story leaves, up to about 520 px). Ruling 12's headline is the state engineer's (State's cause.brief for Tue Feb 20 and State.apart's reading); yours is the picture: on Tue Feb 20 (address #today-empty/day/2024-02-20) Why's Shares draws both sides of the swap on one axis, the four values that went to nothing and the four that arrived (the day's values: State.file('findings', '2024-02-20').values and the shares test's own numbers, State.learned), as Tue Mar 19's picture does for the other side. Also remove the stopgap in why.js that reads a passed test with a why and no numbers as not judged (State answers it now: t.state is 'notJudged' with t.nothing, for tables and steps too).
Days to picture every round, at 3440x1270, 1920x1080 and 1410x990 (the day's panel beside the month and the open day) and the phone once: Wed Mar 27 (the two gaps), Sun Mar 17 and Sun Mar 10 (whole day: the line), Tue Mar 19 (the usual's blocks, Scanner's names), Tue Feb 20 (the capitals), Thu Mar 7 (a table's day: the room), Mon Mar 11 (keep it as it is).`,

  evidence: `YOU ARE "evidence". Your files: app/js/parts/evidence.js, app/css/parts/evidence.css, the evidence section of app/js/parts/README.md, app/js/panels/panel.js and app/css/panel.css only if a ruling needs them, and in scripts/smoke.cjs only the block "The open file's column".
Your rulings: 1 to 7 (a day that spoke stands clearly past the line in the month, with the break, in its state's colour; one encoding for a column's values on every day; the file's values include the columns the finding is about; what held the day leads and a warning never outshouts it, the checks that spoke above the "room used" head; the row toward Why says what Why says; one line, two styles, one key, and a test that stood aside; names never cut, a lane's raw value never wrapped in mid-phrase, each pinned check on its own column's row, the table's column widths, the open day's number clear of its frame, an opened band with no second sentence), and the word of ruling 18 where it is yours: the line of the file's month, which stands for checks of both kinds, is named "speaks"; a single check's line "holds" or "warns". The look now gives solid mark colours (--lk-mark, --lk-mark-warn, --lk-mark-bad, --lk-mark-ink: process/looks/night/look.src.css): use them directly in evidence.css in place of your own fills. Also remove the stopgap in panel.js or evidence.js that reads a passed test with a why and no numbers as not judged (State answers it now), and read the new State answers: State.tests(id, d)[i].aside (a whole-day test that stood aside: Findings on Tue Feb 20, Logging on Tue Mar 5 and Wed Mar 6), Findings' told-apart test "unusual" on Tue Feb 20.
Days to picture every round (your own script from the first round is S/r5/fix1/evidence-tools/shots.cjs): Mon Mar 11 Backups (the month's bar for day 11; Last job first among the values with Shares pinned; Shares leading and Pairs quiet; a check opened: nothing under it moves), Wed Mar 27 Access reviews (the empty file: today's outline over the usual, both named), Tue Mar 19 Findings (Status and Scanner among its values), Tue Feb 20 Findings (the row toward Why: Status, Open, −65 pt; the test that stood aside), Tue Mar 26 Pen tests and WAF (a calm file; two pinned checks on two rows; an opened band), Sun Mar 17 CMDB at 1366x768 (segment names), Tue Mar 5 Logging (scenario today-shift: long labels; a test that stood aside), Thu Mar 7 (the table's day), at 1920x1080, 1410x990, 3440x1270 and the phone, and the light scheme on three of them.`,

  calm: `YOU ARE "calm". Your files: app/js/parts/calm.js, app/css/parts/calm.css, app/js/parts/waits.js, app/css/parts/waits.css, the calm and waits sections of app/js/parts/README.md, and in scripts/smoke.cjs only the block "The day with no finding".
Your rulings: 18 and 19 (the ranked list's bars in the look's data ink, the closest call in ink, no bar for a file at 0%, "on time" with its time, the line named "speaks" in the list and beside the month's lane where it says "would flag" today; what waits at the owner's window: the product's box uses its width with the held tables in columns and their names at 15 px, the layers' tiles at the top of their box; at 1410x990 its box not cramped: names at 13 px, the dashboard's line clear of the edge). And from S/r5/page-round2.md every line under "parts/calm" and "parts/waits".
Days to picture every round: Tue Mar 26, Wed Mar 20 and Mon Feb 19 (calm days: the day's panel at 1410x990 and 1366x768; the open day at 1920x1080, 3440x1270 and the phone), Wed Mar 27 (what waits: the day's panel, and the open day at 1410x990, 1920x1080 and 3440x1270), Mon Mar 11 (what it held back) and Tue Mar 19 (what went out) at 3440x1270. The day's panel beside the month stays as it is outside these rulings.`,

  home: `YOU ARE "home". Your files: app/js/views/home.js, app/css/home.css, app/js/core.js (only if you must), app/js/parts/cell.js and app/css/parts/cell.css, process/looks/night/look.src.css and look.src.js (then run "node process/looks/night/build.cjs" and commit what it writes under app/looks/night), scripts/smoke.cjs (all of it but the three blocks of cases that belong to the parts "Why's pictures", "The day with no finding" and "The open file's column"), scripts/walk.cjs, SHELL.md, BUILD.md, app/tries/README.md, and app/js/parts/README.md's lines about cell.js.
Your rulings: 14 to 17 (the rail says one kind of thing a row: glyph, date, the file's short name never cut and never a check's sentence, and a figure that is the one the day's headline is about: a count or a share as its number, a learned test as its short name, never a raw score, never "0 rows" for a file that has rows: Tue Feb 20 reads the Status figure; one day is current after Escape too; below the always-open width the month and its panel fill their view up to 1,600 px, the panel up to 560 and the month the rest, so that a 1920 window has no dead band either side, the panel's fit and its smoke cases holding; after a redraw the focused thing is in view; the story column never scrolls for a sliver; the way back to the month one control in one form). And from S/r5/page-round2.md every line under "home".
For ruling 16 take care: the month's cells grow with it (their thumbnails and feet were judged three times in the last pass at 1410x990, where nothing may change), and the day's panel was fitted to its window by fitPanel: picture the month with its panel at 1920x1080, 1680x1050, 1536x864, 1410x990 and 1366x768 on the paused morning, Tue Mar 19, Mon Mar 11 and Tue Mar 26 before and after, and show that 1410x990 and 1366x768 are unchanged.
Add or change smoke cases for each ruling of yours (in the browser whose scrollbars take room), then run the WHOLE smoke ("node scripts/smoke.cjs", every view) as well as the overview's two runs.`,

  state: `YOU ARE "state". Your files: app/js/state.js, scripts/state-test.cjs, STATE.md, DATA.md.
Your ruling: 20. On Tue Feb 20 the file Findings arrived with its statuses in capitals. Today State's short cause for that day (State.day('2024-02-20').cause.brief, which is the headline's second half and the calendar's and the rail's words) is "Findings: status Fixed almost gone", from the shares finding the record leads with: it names the smaller of the falls, says "almost" of a share that went to nothing, and hides what happened: the same rows are there under names in capitals. Find it from the day's own values (State.file('findings', '2024-02-20').values: each value that arrived that day and was never seen before is one that went to nothing, in capitals; the same test State.apart uses to name its odd comparison day "in capitals": use one function for both) and say it in six words at most after the file's name: "Findings: status in capitals". Give the same reading wherever State tells that day's lead: State.cell(d).lead (so that the calendar's cell, its hover card and the rail can draw or say it: add the fact, for example lead.numbers.renamed = [{ from, to, share }], and document it), State.verdict where that day is the day it is about, and State.apart('2024-02-20', 'findings').reading. No other day's words may change: prove it by printing State.day(d).cause.brief for every day of the record before and after into S/r5/fix2/state-briefs.txt. Add a journey to scripts/state-test.cjs. A general rule, not a special case for one date: any share finding whose vanished values reappear the same day under another spelling (case, or surrounding spaces) reads this way.`,
}

const who = (args && args.who) || []
phase('Fix')
const out = await parallel(who.map((w) => () => agent(HOUSE + '\n' + WHO[w], { label: 'fix' + ROUND + ':' + w, phase: 'Fix', isolation: 'worktree', schema: REPORT })))
return who.map((w, i) => ({ who: w, report: out[i] }))
