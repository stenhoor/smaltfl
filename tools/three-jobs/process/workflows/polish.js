export const meta = {
  name: 'prototype-polish',
  description: 'Fix the rough edges the walkthroughs found in each screen of the prototype, without breaking the walkthrough scripts',
  phases: [
    { title: 'Polish', detail: 'one designer a screen: fix its list, check it at every size, rehearse the walkthroughs that pass through it' },
  ],
}

const T = '/home/user/smaltfl/tools/three-jobs'
const S = (args && args.scratch) || '/tmp/three-jobs-scratch'

const COMMON = `You are a senior product designer who writes production-quality front-end code, finishing one screen of a working UI prototype (plain HTML, CSS and JavaScript, no framework, no build step) of a data-pipeline product, smaltfl, on its demo estate "Larkspur". The screens are built and reviewed, and eleven walkthrough scripts already drive them. Walking those journeys turned up a short list of rough edges in your screen. Fix that list, and nothing else that is not broken.

WHY IT MATTERS. The owner rejected an earlier pass as "too simple and blocky... not a modern UI... needs a lot more polish". Every item below is something a person would see in the first minutes of use or in a walkthrough video. Fix each one as a designer would: look at it first, decide what it should be, make it so, look again.

FOLDER. T = ${T}. The rules that bind you: T/BUILD.md section 4 (tokens only from T/app/css/tokens.css; text sizes 12, 13, 15, 17, 20, 24, 32 and weights 400, 500, 600; your piece's class prefix; every number and sentence of fact from State; plain words, few of them). T/KIT.md (shared controls: never restyle a .k- class), T/CHARTS.md (shared drawings), T/SHELL.md (the frame), T/STATE.md (every fact; probe State with walk.cjs's eval step before you rely on a field). T/DIRECTION.md section 5 for colour: rose only on what waits now, a decision in ink, never colour alone.

TOOLS. node T/scripts/walk.cjs (read its head): drives the page and writes screenshots with measures; open the screenshots (the Read tool shows PNGs). In its eval step write "void App.openSheet(...)" (the call returns a promise that settles only when the sheet closes). node T/scripts/smoke.cjs --only <view>. A walkthrough is rehearsed without recording by: VX_NOVIDEO=1 node T/scripts/journeys/<id>.cjs (it must end with "no page errors").

RULES. Edit only the files named as yours. Six other designers are polishing the other screens at this moment: never edit their files; if a rehearsal fails inside a file that is not yours, wait a minute and run it once more before you conclude anything, and report it if it stays. KEEP EVERY HOOK: before you rename or remove a class, an id or a data-act, grep T/scripts/journeys/ for it; the scripts must keep working unchanged (if a script truly must change, change only the line that names the selector, and say so). Do not run git or npm. Scratch files only under ${S}/proto/polish/<your piece>/. Do not touch T/app/js/state.js, core.js, kit.js, charts.js, shell.js or their stylesheets: report what you would need from them.

DO: for each item, reproduce it (the scenario and steps are given), fix it, and take a screenshot before and after at 1440x900; check the changed part also at 390x844 and in dark. When the list is done: smoke for your views in every scenario, then rehearse the named walkthroughs.

RETURN: for each item, what you did (or why you left it); the files you changed; the result of smoke and of each rehearsal; anything you saw that is still wrong, with a screenshot's path.`

const TASKS = {
  home: {
    files: 'T/app/js/views/home.js, T/app/css/home.css',
    smoke: 'overview',
    journeys: 'b2, b3, b4',
    list: `1. NOTES BESIDE THE CALENDAR. A note that merges two days decided in different ways says only one how-word: in today-shift, after State.decide({ choice: 'asis', reason: 'x' }), State.advance(), State.decide({ choice: 'accept', reason: 'y' }), State.advance() (it is then Thu Mar 7), the note reads "5–6 Logging · New level", but Tue Mar 5 was published as is and Wed Mar 6 took the new level. Where the merged days' how-words differ, say them in order ("As is, then new level"), from each day's own fields. month-end's "5–6 Logging" is the same case: check what the record says of each day.
2. THE HOLD'S CAUSE CARD FOR A PUBLISHED TABLE. In that same state (Thu Mar 7) the cause is a published table, Platform impact, and its card shows a strip of days with no scale but "Mar 1" and "Mar 31". Judge it: a picture needs a scale or a caption that says what a mark is (BRIEF: every drawing has a scale).
3. A DAY'S STORY. month-end, select Mon Mar 11 ([data-act=day][data-day="2024-03-11"]): the engine now counts a decision on a file that was sent again from when that file came (State.day('2024-03-11').timeline: the last step's after is '1 h', where it was '47 h'). Check the line under "The file was sent again and published" now reads right, and that nothing else in the story shows the long count.
4. THE HEADLINE AFTER A FILE IS SENT AGAIN. today-mislabel: State.decide({ choice: 'fill', from: '2024-03-10', reason: 'x' }), then State.advance() until State.verdict().lead is 'Mon Mar 11 has a corrected file' (the engine's headline is now this short; it used to run to three large lines). Check the headline fits two lines at 1440 and reads right at 390, and that the hold in small beside it says what waits.
5. LOOK ONCE MORE at the page in today-empty, today-rule and month-end at 1440x900 light and dark, as the owner would. If one thing still reads as unfinished, fix it; if not, leave it.`,
  },
  pipeline: {
    files: 'T/app/js/views/pipeline.js, T/app/css/pipeline.css',
    smoke: 'pipeline',
    journeys: 'a1, b2',
    list: `1. JUST AFTER A DECISION. today-mislabel: go to the pipeline (App.go('pipeline', { date: '2024-03-11' })), then decide (State.decide({ choice: 'fill', from: '2024-03-10', reason: 'x' }); the same after 'keep' in today-empty). The canvas switches itself to Everything at 70%: open flow cards run below the window under the rail of days, the Files card is cut, and the toast sits on a card. After a decision the canvas should stay where the person was looking: the same layout, the path now in ink since nothing waits, the summary card saying what was decided and by whom; or, if it must show Everything, it must fit the window. Decide which as a designer and make it so; the walkthrough B2 shows this moment.
2. A FLOW ADDED THIS SESSION. new-catalogue: State.addFlow('certificates') (see STATE.md for the exact call), then App.go('pipeline', { focus: 'flow:certificates' }). Its hover card has a blank band about 30 px tall where a month strip would be: say "Added today" there, or leave the strip out for a flow with no recorded days.
3. On that card, pointing at the Illustration chip opens the chip's tooltip and the flow's hover card together, and the tip covers the card's title. One at a time.
4. The hover card of "42 outputs went out" (and of "29 others went out" in today-empty) runs to the pane's right edge and looks cut. Keep it 12 px clear of the pane (place it to the left of its anchor, or above).`,
  },
  panel: {
    files: 'T/app/js/panels/panel.js, T/app/css/panel.css',
    smoke: 'panel',
    journeys: 'b3, c4',
    list: `1. THE DATA TAB IN A NARROW PANEL. today-empty: App.openPanel({ kind: 'file', id: 'access_reviews', date: '2024-03-27', tab: 'data' }) (Tue Mar 26's rows above "No rows arrived"); also a file with many columns. In the 400 px panel the table's last column is cut at the right edge ("rev") with no sign that the table scrolls sideways. Where a table is wider than the panel: fade its right edge, say in its caption how many columns lie beyond ("+2 columns"), and take the fade away at the scroll's end (and show one at the left once scrolled). Do it in the panel's own wrapper around Kit.table: do not restyle the kit's table.
2. HISTORY. The 'Rows a day' line has no scale: give its ends their figures (the lowest and the highest, small, tabular) so a drop to 0 can be read, without bending a shared drawing.
3. ON A DAY WHOSE FILE WAS SENT AGAIN AND STILL WAITS (today-mislabel: State.decide({ choice: 'fill', from: '2024-03-10', reason: 'x' }), State.advance() until the corrected file has come, then open Backups on Mon Mar 11): 'What was decided' shows the day's rose Paused chip beside the earlier decision to fill, which reads as if the fill left the day paused. Say it so that the earlier decision is history (ink) and what waits now is the file sent again.
4. LOOK ONCE MORE at the five kinds of panel at 1440x900 and 390x844, light and dark. If one thing still reads as unfinished, fix it; if not, leave it.`,
  },
  sheets: {
    files: 'T/app/js/sheets/decide.js, T/app/js/sheets/rule.js, T/app/css/sheets.css',
    smoke: 'sheet',
    journeys: 'b1, b2, b4',
    list: `1. COMPARE. today-mislabel: State.decide({ choice: 'fill', from: '2024-03-10', reason: 'x' }), State.advance() until Backups is sent again, then void App.openSheet('compare', { file: 'backup_jobs', date: '2024-03-11' }). The sent-again file's path is cut ("loads/backup_jobs_2024-03…") beside the "3 of these 5 differ" chip. Let the path be read whole (its own line, or shortened in the middle so that its date stays), on both sides alike.
2. THE RULE SHEET JUMPS. today-rule: void App.openSheet('rule', { file: 'waf', rule: 'waf/status/band=fail' }), then move the limit from 10% to 3% ([data-act=rule-slider] or [data-act=rule-value]). The sheet is centred on its own height, so it jumps about 7 px when the row of "Would have paused" chips appears or goes. Reserve that row's room so that nothing moves.
3. THE TRIAL'S SENTENCE. The engine no longer repeats itself at the limit as it is ("At 15%, as it is, it would have paused 0 of the last 14 days. The most was 4.0% on Thu Mar 21."): check the sheet reads right with it at 15%, 10% and 3%.
4. DECIDE INSIDE THE PANEL ON A PHONE. At 390x844, today-empty: App.openPanel({ kind: 'file', id: 'access_reviews', date: '2024-03-27' }). Decide.embed's own action is an outline button there, though below 960 px it is the one action on screen (the panel's own foot Decide is filled on its other tabs). Make the embed's action the filled one below 960 px.
5. LOOK ONCE MORE at the four sheets at 1440x900 and 390x844, light and dark. If one thing still reads as unfinished, fix it; if not, leave it.`,
  },
  outputs: {
    files: 'T/app/js/views/outputs.js, T/app/js/views/status.js, T/app/css/outputs.css',
    smoke: 'outputs,status',
    journeys: 'c1, c3',
    list: `1. STATUS PAGE, THE NOTES UNDER THE BAR A DAY. month-end, App.go('status', {}): two notes for one file on days in a row (Logging, Tue Mar 5 and Wed Mar 6) read as a duplicate. Merge them into one note that names both days and what was done on each, as the landing page's notes do ("Logging · Mar 5–6").
2. STATUS PAGE, THE THIRD FIGURE. Where the quote card stands, the third figure is headed "Posture score" and shows "+0.3 since Mar 1". Head it for what it shows (the month's move), in every state the page has (with the card and without it, a young month, February).
3. OUTPUTS, POSTURE. month-end, App.go('outputs', {}), Posture: the hover card of a segment's row in the rank chart sits over the "Segments · the lowest first" label above the chart. Place it where it hides nothing the reader needs (below, or at the right).
4. THE STATUS PAGE'S LINK. The share sheet's Copy link now copies index.html?status=YYYY-MM#<scenario>. Check that opening that address lands on the status page of that month (walk.cjs cannot change the query: say how you checked), and that the sheet shows the address it copies. The address must be built from the page's own location, never typed.
5. LOOK ONCE MORE at Outputs (both tabs) and the Status page at 1440x900 and 390x844, light and dark, in today-empty and month-end. If one thing still reads as unfinished, fix it; if not, leave it.`,
  },
  ask: {
    files: 'T/app/js/ask.js, T/app/css/ask.css',
    smoke: 'overview',
    journeys: 'c2, c4',
    list: `1. AN ANSWER'S MONTH STRIP. today-empty: open the bar (App.run('ask')), the answer to "Access reviews shows nothing. Did everyone fail?": pointing at Sun Mar 10 on the month's strip, the tip says only "Unusual". Say that the day went out all the same ("Unusual · published"), from State (the strip's entry, or State.day(d).said).
2. THE COVERAGE ANSWER. month-end: the answer to "Why did coverage fall on the 28th?": pointing at Thu Mar 28 on the chart opens a readout over the answer's top right corner, close button included. The readout is the charts' own floating element: you cannot move it, so give the answer's head room, or put the close where no readout lands, so that the two never meet.
3. SEARCH. Typing "cov" or "access" lists four or five long "Covers the apps where…" rules that push the files and days down. Show at most two rules, then one row "N more rules" that shows the rest.
4. LOOK ONCE MORE at the bar and each of its eight answers at 1440x900 and 390x844, light and dark. If one thing still reads as unfinished, fix it; if not, leave it.`,
  },
  new: {
    files: 'T/app/js/views/new.js, T/app/css/new.css',
    smoke: 'new',
    journeys: 'a2, a3',
    list: `1. FILES STEP, THE EXCEPTIONS CARD (new-files and new-mismatch, From files, the three files). Its facts say "260 rows" while its sample says "The data carries no rows of Exceptions for Tue Mar 26", and "12 columns" is said twice. Say each fact once and so that the two do not read as a contradiction (how many rows it has, of which day, and that no sample of them can be shown).
2. THE COUNT OF CHECKS, STEP TO STEP. Checks and Save say "38 checks" (Checks adds "· 1 not tried here"); First day says "Judge 39 checks, 39 passed". Make the three read together from State's own figures (38 tried, 1 that cannot be tried here), on First day and on Save as on Checks.
3. THE AppID BANNER (new-mismatch). The Illustration mark sits right beside the one filled button, "Read AppID as app_id", and makes the action look provisional. Put the mark at the banner's head, by its title.
4. THE FLOW SO FAR. The output card cuts its name ("Overdue access…"): let it wrap to two lines, and keep the card centred on the join.
5. THE OUTPUT STEP. The sticky step foot (Back, Next) covers the bottom of the contract card until the page is scrolled: give the column room under it equal to the foot's height.
6. THE FLOW SO FAR draws no line for the two links the data model knows among the files (they show only as chips under "In the data model"). If drawing them on the map is a small change, do it; if it is not, leave it and say so.
7. LOOK ONCE MORE at the start page, the catalogue and each step of the builder at 1440x900 and 390x844, light and dark. If one thing still reads as unfinished, fix it; if not, leave it.`,
  },
}

const SCHEMA = {
  type: 'object',
  properties: {
    items: { type: 'array', items: { type: 'object', properties: { item: { type: 'string' }, did: { type: 'string' } }, required: ['item', 'did'] } },
    files: { type: 'array', items: { type: 'string' } },
    smoke: { type: 'string' },
    rehearsals: { type: 'array', items: { type: 'string' }, description: 'one line a walkthrough rehearsed: its id and how it ended' },
    stillWrong: { type: 'array', items: { type: 'string' } },
    needs: { type: 'array', items: { type: 'string' }, description: 'what you would need from the engine, the kit, the charts or the frame' },
  },
  required: ['items', 'files', 'smoke', 'rehearsals', 'stillWrong', 'needs'],
}

const ids = (args && args.ids) || Object.keys(TASKS)
const MODEL = (args && args.model) || undefined
const withModel = (o) => (MODEL ? Object.assign({}, o, { model: MODEL }) : o)
const results = await parallel(ids.map((id) => () => {
  const t = TASKS[id]
  return agent(`${COMMON}

YOUR PIECE: ${id}. Your files: ${t.files}. Smoke: node T/scripts/smoke.cjs --only ${t.smoke}. Walkthroughs to rehearse when you are done: ${t.journeys}.

YOUR LIST:
${t.list}`, withModel({ label: `polish:${id}`, phase: 'Polish', schema: SCHEMA })).then((r) => ({ id, ...r }))
}))
return results.filter(Boolean)
