export const meta = {
  name: 'overview-5-file-and-writeup',
  description: 'Fifth pass: the open file column built as the page\'s own (lanes with the judges\' grafts), and a first draft of the write-up',
  phases: [
    { title: 'Build', detail: 'the file column as the page\'s own, in a worktree' },
    { title: 'Write', detail: 'the pass written up so far' },
  ],
}

const S = '/tmp/three-jobs-scratch'
const BASE = 'cb7149e32642f5c229c0b41bcf647185f641a5e0'

const HOUSE = `
You are an engineer on the "three-jobs" prototype in the smaltfl repository (folder tools/three-jobs: plain HTML, CSS and JavaScript, no build step; window.App, State, Kit, Charts; the overview page is app/js/views/home.js with its parts in app/js/parts/). You work in your own git worktree. Another engineer works in theirs at the same moment, on other files.

FIRST, in your worktree's root, run:  git reset --hard ${BASE}
(worktrees start from an older commit; this is the commit to build on). Check that "git log --oneline -1" says: The three versions of the open file's column, kept as judged. All paths below are inside tools/three-jobs of YOUR worktree unless they start with S.

S is the shared scratch folder: ${S}
Read before anything else, in this order: S/r5/rulings-0.md (the owner's words and the first rulings), S/r5/rulings-1.md (the merged page looked at; what was decided), S/r5/rulings-2.md (the file's column: what four judges chose and what is decided: THIS IS YOUR SPEC), S/r5/ev/verdicts.txt (the four judges, whole: every defect they name in ev-lanes is yours to end). Open the pictures they name with the Read tool, and S/r5/ev/sheets/*-1920-col.png (the three versions side by side) so that you know what you start from and what to take from the others.

The owner's steer governs everything: "its falling back to a lot of words lets try to get back to more images and visuals that dive into details and highlight areas you should think about not sentances you need to think through to get to the decision". Pictures first. A label is three words at most, and a number. They look at the page in the dark scheme, in Edge on Windows where scrollbars take room, in a window of about 3440x1270.

Rules of the house:
- Touch only the files named as yours. Never edit app/js/data.js. Never edit app/looks/night/look.css or look.js by hand (they are built).
- Type: font sizes 12, 13, 15, 17, 20, 24, 32 px and weights 400, 500, 600 only (scripts/smoke.cjs checks this on the page: read its "look" function for what it allows; the label face may stand at 11). Colours only through tokens (app/css/tokens.css and the look's --lk-* variables, process/looks/night/look.src.css). A state is never said by colour alone: use the kit's glyphs (Kit.icon, Kit.state; KIT.md). Charts are in CHARTS.md, the record's API in STATE.md.
- Playwright is installed: require('playwright') works from any folder, and chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] }) gives scrollbars that take room, as the owner's browser draws them. Install nothing. Do not run "npm run check" or "npm ci": the merger runs the repository's checks.
- Judge your work by LOOKING: take pictures, open them with the Read tool, fix what you see, at least four rounds. "It should look fine" is not a check.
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

const FILE = HOUSE + `
YOU ARE "file". You build the open file's column of the expanded day as the page's own, to rulings-2, every clause of it.

Start from process/tries/overview-5/ev-lanes/ (try.js, try.css): its code becomes app/js/parts/evidence.js and app/css/parts/evidence.css (new files; loaded in app/index.html right after parts/calm.css and parts/calm.js; it registers window.OverviewParts.evidence; the css is no longer scoped to a try). Take from process/tries/overview-5/ev-tiles and ev-profile what rulings-2 names (their code is beside it: the pictures of a check that spoke, the stacked bars of a column's values over the usual's, the finding pinned to its column, the rows' table with the marked cells, the opened check's row of large numbers).

Your files: app/js/parts/evidence.js and app/css/parts/evidence.css (new), app/index.html (the two lines that load them), app/js/views/home.js (ONLY its evidence() function and what that needs), scripts/smoke.cjs (new cases, and any case your work changes), app/tries/README.md and app/js/parts/README.md (the part is the page's own now), CHARTS.md if you add a chart to charts.js (prefer drawing in your own file), and in app/js/panels/panel.js and app/css/panel.css ONLY this: export on window.Panels what the column needs from the panel (a written band with its Change: bandRow / bandPicture / checkMore; the rows' table: rowsTable / fileData; About: fileFacts / fileDetails), as ONE new statement placed directly after the line "const h = App.h, fmt = App.fmt;" near the top of the file (function declarations are hoisted, so it works there). Do not remove or move anything else in panel.js, and leave fileEvidence where it is: another engineer is changing other places of that file right now (the lists of what waits, and a new function beside fileEvidence), and the two must merge without a conflict.

How the part learns what Why draws beside it (so as never to repeat it): the file is the day's cause (ctx.cause is true) and the check is one of State.cell(ctx.date).lead.checks (STATE.md, "lead"). For that check: its glyph, its name, its number and an arrow toward Why, no picture.
The room each measured check used: State.room(id, date). A file's month on the same scale: State.room(id, d) for each day of the month that has arrived (State.file(id, date).strip gives the days and their states); a day's bar is the most of its checks' "used", capped where it passes the line.
Names: a column by its title and a value by its label, as State.file(id, date).columns and .values give them; never a raw engine name in capitals. Where the record gives a finding's words both ways (STATE.md: "human" beside "app"), use the human form.
Hooks that the walkthrough videos and the page rely on, keep them: section[data-part=evidence][data-file] (home.js makes it), h3#ov-ev-name, [data-sec=checks|columns|rows|history|details], button[data-act=check][data-check=<id>][data-state][aria-expanded], a cell a finding is about td[data-mark=bad], a written band opened shows the panel's own band (class pn-band, with its [data-rule] and its Change), a check that only warns but held the day says why when opened (the record's "why": "It only warns, but it holds a day when what it finds moves 25% of the rows or more…": small, under the numbers), [data-act=ev-cause] the way back to the cause.
Keyboard: Tab reaches the head's checks, each check that spoke, each lane, the two groups, the month's days as one stop walked with the arrows; Enter and Space open a check; Escape closes the open check and leaves the day open (stop the event before the page's own Escape handling sees it: read how home.js handles Escape).
It comes to rest: once drawn nothing changes (no measuring loop: size by container queries or measure once and again only when the width changes; the fifth look's flicker was a part that redrew itself as a scrollbar came and went: read rulings-0).

Pictures and numbers: node S/r5/evshots.cjs $PWD/app S/r5/ev/final none      ("none": the page's own column, which is yours now). It pictures five days (paused Wed Mar 27 Access reviews; unusual Tue Mar 19 Findings; decided Mon Mar 11 Backups; calm Tue Mar 26 Pen tests; whole Sun Mar 17 CMDB) at 3440x1270, 1920x1080, 1410x990 and a phone: the window, the column at 2x, and at 1920x1080 the whole column and the column after a press on a check; and prints the words on show at rest (and those outside the rows' table), runs of more than six words, whether the column scrolls, type sizes and weights, anything wider than the column. Aims: under 45 words at rest outside the rows' table on every day, no run over six words, no scrolling at 1920x1080 or 3440x1270, nothing wider than the column, no sideways scroll on the phone. Also picture, with your own script, a file that is NOT the day's cause (index.html#today-empty/day/2024-03-27/findings: every picture drawn, since Why draws another file), a day in February, and the light scheme once (colorScheme: 'light') to see that the tokens hold.
Then be your own hardest judge, with the four judges' words beside you: is every number true to the record and labelled for what it is; does anything read backwards; is the calm file calm (no amber, no triangle, no value shown outside a band); does the paused day's column earn its room at 1920x1080 and at 3440x1270 (the judges found it 60% empty); does it sit with the story column as one page (S/r5/merged2/c-paused-3440x1270.png shows the page around it; the story column's pictures are being made larger by another engineer)?

Checks: add cases to scripts/smoke.cjs, in its own style, in the browser whose scrollbars take room: on the five days at 1920x1080 and 3440x1270 the column does not scroll; at rest no run of more than six words stands in it outside the rows' table; every check of State.tests(id, d) that is not off is on show exactly once (as its own button, or inside one of the two groups, whose button says which checks it holds in data-checks); nothing in the column is drawn in the warn colour on Tue Mar 26; a press opens a check and Escape closes it and leaves the day open; it comes to rest; at 390x844 nothing scrolls sideways. Then "node scripts/smoke.cjs --only overview", "SMOKE_SCROLLBARS=real node scripts/smoke.cjs --only overview" and "node scripts/state-test.cjs": all green.
When done, save your final run's printout: node S/r5/evshots.cjs $PWD/app S/r5/ev/final none > S/r5/ev/final/report.txt
Report what you built, what you did not, what the merger must do (the panel's fileEvidence and the page's fallback to it are now dead: say exactly what can go), your numbers a line a day at 1920x1080 and 3440x1270, and the pictures that show it best and worst.`

const WRITER = `
You are writing up, so far, the fifth pass on the overview page of the "three-jobs" prototype in the smaltfl repository (/home/user/smaltfl/tools/three-jobs). You write ONE file: /home/user/smaltfl/tools/three-jobs/process/overview-5.md. Touch no other file in the repository. Do not run git commands that change anything.

Its model, for form, voice and depth, is process/overview-4.md in the same folder (read its first 320 lines and its "## Sources" section; skim the rest for how rounds, rulings and judges are told). Write in that plain voice: short declarative sentences, the owner's words quoted whole, tables where a table is the clearest form, no marketing words, no em dashes, no semicolons where a full stop will do. Wrap lines at about 120 characters as that file does. The date is 2026-12-01.

What happened, and where each thing is written down (S is /tmp/three-jobs-scratch):
1. The fourth pass was deployed to the project's site at /three-jobs/ (docs workflow; process/overview-4.md and HANDOFF.md tell it). The owner opened it on an ultrawide monitor (Edge on Windows, a window of about 3440 x 1270) and sent four points with three photos. Their words, whole, and how they were read: S/r5/rulings-0.md.
2. The flicker. "it's like not focused and feels like it's glitching out" was a real loop, found only once the tools stopped hiding scrollbars: the panel of a day with no finding redrew its files' small pictures by its own width, a scrollbar that takes room (Windows) changed that width, and the two took turns every frame. S/r5/rulings-0.md says it short; the commit is "The panel of a day with no finding no longer flips between two layouts where scrollbars take room" (run: git -C /home/user/smaltfl log --grep="scrollbars take room" -3 --stat to see it). The rule it left: anything fitted or laid out by width is checked in a browser whose scrollbars take room (scripts/smoke.cjs, SMOKE_SCROLLBARS=real).
3. The study: six notes in S/r5/study/ (drill.md: published practice on drilling in; moved.md: showing which values a told-apart finding is about; calm.md: an all-clear day; record.md: what the record knows; merge.md: the two panels inventoried, and three layouts; look.md: the page at the owner's window, by eye). Read all six. Their most important finding is about the data, not a chart: on Tue Mar 19 no value of Status or Scanner moved; one of the day's three comparison days, Tue Feb 20, wrote its statuses in CAPITALS and was published as it arrived, so the test told the day apart by Status. Each note names its sources: gather them into a "Sources" section at the end, by ask, as overview-4.md does, saying honestly (as the notes do) that pages could not be opened and that each claim rests on a search extract or on knowledge not verified here.
4. The first rulings (seven) and the question for the maintainers: S/r5/rulings-0.md.
5. The first build, four engineers, merged: the record's groundwork (State.apart, State.calm, State.impact's groups, one state for a check with nothing to judge, one wait for Mon Mar 11; STATE.md "Changed in round 5"), the day expanded in place with no second panel on the overview (SHELL.md, home.js "the day, expanded"), the calm lane (app/js/parts/calm.js and its README), Why's pictures (Spread is the curve; a told-apart day shows its values; CHARTS.md). Read the commit messages: git -C /home/user/smaltfl log --format='%h %s%n%b' -12 -- tools/three-jobs
6. The merged page looked at, and the second rulings: S/r5/rulings-1.md (what was seen; A to G decided; who owned what). Pictures are in S/r5/merged/ (you may look at a few with the Read tool to describe them truly: sheet-collapsed-1410.png, x-paused-3440x1270.png, x-paused-1920x1080.png).
7. Three versions of the open file's column built side by side and judged by four judges by looking: S/r5/rulings-2.md (the verdict and what is decided), S/r5/ev/verdicts.txt (the four judges whole: use their scores in a table and quote their sharpest lines), the versions' own reports S/r5/ev/<version>/report.txt, pictures S/r5/ev/sheets/ (look at paused-1920-col.png, decided-1920-col.png and calm-1920-col.png so that you describe each version from what it looks like). The three are kept in process/tries/overview-5/.
8. The layout as merged after that (always open where the room holds it; two columns): the commit "The day is always open where the room holds it, in two columns".
Not yet done when you write, so leave each as a heading with one line saying it is to come, in this order, at the end before Sources: "## The file's column as built", "## Judged as a whole", "## As built", "## What is left". Do not invent what they will say.

Sections to write, in this order (names may be bettered, the order kept): a title and a lead paragraph like overview-4's; "## What the owner said" (the table of asks, the message whole, how each was read); "## The glitch was real" (2); "## What the study found" (3: an account by ask, each with what it changes; the data finding first); "## The first rulings" (4, as a numbered list in full); "## The first build" (5: what each of the four built, what the record now says, the numbers that matter: 202 words to under 45 is later, not here); "## Looked at" (6: what was seen, with the pictures' facts; then the second rulings A to G); "## Three versions of the file's column" (7: each described, the judges' table, what they agreed on, what they found wrong in the winner, what each other version gives it; then the third rulings in full); "## Always open, two columns" (8); the four headings to come; "## Sources".
Hold to the facts in those files. Where two of them differ, the later ruling is the later word, and say so. Where you are not sure of a fact, leave it out. Say plainly what was wrong in the first build (the file's column was a list of sentences, 202 words at rest on the paused day; two of three columns mostly empty at the owner's window): this file is a record, not a brochure.
Never write a person's name or e-mail address: "the owner" and "the maintainers". No names of AI models or tools.
When done, answer with the file's path, its line count, and a list of anything you could not establish from the sources.`

const fileRun = agent(FILE, { label: 'build:file', phase: 'Build', isolation: 'worktree', schema: REPORT })
const writeRun = agent(WRITER, { label: 'write:overview-5', phase: 'Write' })
const file = await fileRun
const written = await writeRun
return { file, written }
