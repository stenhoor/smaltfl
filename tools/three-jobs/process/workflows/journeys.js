export const meta = {
  name: 'prototype-journeys',
  description: 'Walk each journey through the assembled prototype with real clicks, fix what breaks between screens, and write its walkthrough script (no recording yet)',
  phases: [
    { title: 'Walk', detail: 'one engineer a journey: walk it, fix the seams, write the walkthrough script, dry-run it with snapshots' },
  ],
}

const T = '/home/user/smaltfl/tools/three-jobs'
// Scratch space for screenshots and probes: pass { scratch: '<this session's scratchpad>' } in args.
const S = (args && args.scratch) || '/tmp/three-jobs-scratch'

const COMMON = `You are a product designer and front-end engineer finishing a working UI prototype (plain HTML, CSS and JavaScript, no framework) of a data-pipeline product, smaltfl, on its demo estate "Larkspur". Eight colleagues built its screens in parallel; you take ONE journey through the assembled product, make it work end to end with real clicks and keys, and write the script of its walkthrough video. The owner asked for exactly this: "some demo videos of you exploring and showing the different use cases, especially from those three different data engineer points of view, from creating a new flow to figuring out what went wrong and correcting it, as well as getting asked a question and being able to dive into the data and understand it, starting at the landing page and moving to the desired outcome. Think about different styles of those variations: is it quick to find the answer? Is it more detailed? Is the data fine? Should it be updated in a different way?"

FOLDER. T = ${T}. Read: T/BRIEF.md (sections 1, 2, 7 and 8), T/DIRECTION.md, T/BUILD.md (section 3: the names pieces meet by; section 5: the journeys), T/STATE.md (section 4 has your journey as calls), T/README.md ("Walkthrough videos": the video kit, T/scripts/vxkit.cjs, its helpers and environment switches), and the head comment of each view's script in T/app/js/ that your journey passes through: it lists that screen's data-act hooks. T/KIT.md and T/SHELL.md describe the shared controls and the frame.

DO, in this order:
1. WALK IT BY HAND. With node T/scripts/walk.cjs (read its head), go through the journey step by step as its person would, from the landing page (#<scenario>) to the outcome, pressing real controls by their data-act hooks, taking a screenshot at every step into ${S}/proto/journeys/<id>/walk/ and opening each one. At each step ask: does the screen say what this person needs next, without reading a paragraph? Is the next control obvious? Does anything look broken, unfinished, clipped or empty? Does every figure agree with State (probe with the eval step)?
2. FIX WHAT BREAKS. Where a step cannot be taken (a control missing or dead, a sheet that does not open, a screen that does not redraw after an act, a link to the wrong place, a state the next screen does not handle), fix it in the screen's own files with the smallest change that makes it right, in that file's style. Several colleagues are fixing other journeys at this moment and may touch the same files: read a file again just before you edit it, change only the lines you need, never reformat or reorder, and run node T/scripts/smoke.cjs --only <view> after. A flaw of looks you can fix in a few lines, fix; a larger one, report (with its screenshot) and go on. Do not edit T/app/js/state.js, core.js or data.js: report a defect there with the exact call and what it returned.
3. WRITE THE WALKTHROUGH: T/scripts/journeys/<id>.cjs, on the video kit (const { session } = require('../vxkit.cjs'); the app folder is path.join(__dirname, '../../app'); videos go to path.join(__dirname, '../../out') unless process.argv[3] names a folder). Shape: v.chapter('<ID> · <variation>'); v.title(<the job, in a few words>, <one line: who, and what they were asked or what happened>); then the steps, each a caption with its number (v.say(text, n)), a ring on what the caption is about (v.ring), a pause long enough to read (about a second for every four words, never under two), and real acts (v.tap, v.press, v.typeIn, v.hover, v.scrollTo); it ends on a title card that stays (v.title(<the outcome>, <one line>, { stay: true })) and prints finish()'s numbers. Captions: plain words, at most fourteen words each, said as the engineer would say it to a colleague; they describe what the screen shows and why the next act follows, never the interface ("press the button"); no jargon, no hashes, sentence case. Where the story jumps in time (a corrected file arriving two days later), make the jump under a title card with its { during } function (call State.advance() in the page there, through v.p.evaluate), so the video shows "Two days later · Wed Mar 13" and then the page as it is then. Let the pointer travel: hover the thing a caption is about before pressing it; let hover cards and focus states show, since they are part of what the owner wants to see ("how to explore different things"). Use only data-act hooks and stable selectors; where a control you need has no hook, add the data-act attribute in its screen's file.
4. DRY-RUN IT with snapshots and no recording: VX_NOVIDEO=1 VX_SNAP=${S}/proto/journeys/<id>/snap node T/scripts/journeys/<id>.cjs . Open every NN.png: is the caption's subject on screen and ringed, is the screen at that moment a good frame (nothing half-open, nothing clipped, the important thing not under the caption at the bottom centre nor under the chapter label at the top left: move the chapter with chapterAt if it covers something), does each step follow from the last? Fix the script (and the app, as in 2) and run again until every frame is right and the script exits with no page errors. Do NOT record the video: recording needs a quiet machine and is done afterwards, one at a time.

TWO THINGS TO KNOW. In walk.cjs's eval step write "void App.openSheet(...)": the call returns a promise that settles only when the sheet closes, and the step would wait for it. Two controls with one data-act can be on screen at once (a panel's Decide under a sheet's): scope the selector to the sheet or the panel.

RULES. Every figure a caption says must be on the screen at that moment and equal State's. The journey starts on the landing page and never jumps by code where a person would press something (the time jumps under a title card are the one exception). Do not run git or npm. Scratch files only under ${S}/proto/journeys/<id>/.

RETURN: the script's path; the steps as captions in order; how long the video should run by your pauses (seconds); what you changed in the app (file, what, why); flaws of looks you saw and did not fix (with the screenshot's path); defects in state.js or core.js; and whether the dry run is clean.`

const J = {
  a1: { scenario: 'new-catalogue', variation: 'Quick', who: 'An engineer adds a flow that is made already', len: '35 to 45 s',
    story: `Title: "A new flow, from the catalogue" / "Tue Mar 26 · a flow made already, added in three taps".
1 Landing: a quiet morning; today went out on its own. 2 New (the N key or the button): three ways to start. 3 From the catalogue: Certificates, open: where it would sit (the dashed card on the small pipeline) and what its first run gives (the small table). 4 Add: the steps tick (reads two flows, builds two outputs, checks pass, published); the dashed card turns solid; the toast. 5 See it on the pipeline: its card on the canvas; the outputs are now 42 (show the Outputs count if it is one tap away).
End: "A new flow in three taps" / "Nothing to configure: it reads what the estate already has."` },
  a2: { scenario: 'new-files', variation: 'Detailed', who: 'An engineer builds a flow from three files a source sent', len: '100 to 130 s',
    story: `Title: "A new flow, from three files" / "Tue Mar 26 · from files to a published output, each step shown on a sample first".
1 Landing, quiet; New; From files. 2 The three files added: the app proposes what one row is, its key and its columns; a sample is shown and says it is a sample. 3 Confirm the CMDB's applications and Access reviews. 4 Exceptions is uncertain: it asks its one question once; Yes. 5 "The flow so far" has grown: three files and their links. 6 Checks: every proposed check was tried on the 55 days recorded; none would have paused a day (point at a strip). 7 Join Access reviews to the applications: 1,438 match, 978 applications have none; five rows of the result. 8 The output: name it (type "Overdue access reviews"), keep the rows whose status is fail: 57 rows, with a contract. 9 First day: Run; the flow lights part by part; "Published: every check passed. 57 rows". 10 Save: the flow is a folder of three small files; open flow.json.
End: "From three files to a published output" / "Every step showed its result on a sample before it ran."` },
  a3: { scenario: 'new-mismatch', variation: 'Something is off', who: 'An engineer builds from files, and two things are wrong', len: '80 to 100 s',
    story: `Title: "Building a flow when something is off" / "Tue Mar 26 · a column under another name, and a check that is too tight".
1 Landing; New; From files; the files added. 2 Access reviews: its key column arrives as AppID where the data model has app_id: the app says so once, shows the two names side by side and what joins on it (13 other files). 3 "Read AppID as app_id": confirmed; confirm the other files (fast). 4 Checks: one proposed check stands first with a warning: "would have paused 6 of 55 days", the days named. Leave it for now (the engineer does not believe it). 5 Go on quickly through Join and Output (the same as the detailed walk, at speed: two captions at most). 6 First day: Run: "Paused: Access reviews is held by its check. Nothing is published." The product caught it before the flow shipped. 7 Back to the check: Loosen to what its days support: its strip redraws to 0 of 55. 8 Run again: "Published".
End: "Two mistakes caught before the flow shipped" / "A column under another name, and a check tighter than its own history."` },
  b1: { scenario: 'today-empty', variation: 'Quick', who: 'The engineer on call opens the product on Wed Mar 27', len: '30 to 40 s',
    story: `Title: "A paused day, decided in two taps" / "Wed Mar 27, 05:40 · a file arrived empty".
1 Landing: today is paused, and one line says why: Access reviews arrived empty (ring the headline). 2 The hold in small: 0 rows against the usual; 11 of 40 outputs wait; readers still see Tuesday (hover the cause card, then the outputs card). 3 Decide (the D key): the recommended choice is picked already: keep Tuesday's rows; its picture shows what readers get; the foot says what will happen. 4 "Keep Tue 26": the toast: decided, with who, when and why on the record, and Undo. 5 The landing page redrawn: it says what readers keep; nothing is rose.
End: "Decided in two taps" / "Readers keep Tue Mar 26 until a corrected file arrives."` },
  b2: { scenario: 'today-mislabel', variation: 'Detailed', who: 'The engineer on call, Mon Mar 11: something is wrong inside a file', len: '110 to 140 s',
    story: `Title: "Finding what went wrong, and fixing it twice" / "Mon Mar 11, 08:00 · Backups looks wrong; first a fill, then the corrected file".
1 Landing: today is paused; Backups: COMPLETED on 64% of rows where 94 to 97% is usual. 2 See why: the pipeline: one file holds 11 outputs; the rose path shows what waits; the other 29 went out. 3 Replay (R): the morning one step at a time: arrived, stopped at its check, eleven wait, a decision is due. 4 The file's panel (it opened on the cause): today against its usual by value: a third of the jobs say PARTIAL. 5 Data: the rows themselves. 6 It is the export, not the backups: Decide: Fill from Sun Mar 10; type the reason ("A third of the backups can't have finished partly: the export mislabelled them"). 7 Decided: eleven outputs go out, each filled row marked; the toast. 8 A title card: "Two days later" / "Wed Mar 13 · the backup team sends Monday's file again" (during it: State.advance() until the file sent again has happened). 9 The landing page then: Mon 11 on the calendar; select it: its story in place (held, filled, sent again). 10 Compare versions: 477 of 1,486 rows differ, all in one column; the changed cells marked. 11 Publish the corrected file: Monday now stands on its own rows; the calendar says Corrected.
End: "Held, filled, then corrected" / "Readers never saw the mislabelled rows, and the record shows every step."` },
  b3: { scenario: 'today-shift', variation: 'The data is fine', who: 'The engineer on call, Tue Mar 5: a check held the day, but the change is real', len: '75 to 95 s',
    story: `Title: "When the data is fine" / "Tue Mar 5, 08:25 · a learned check held the day; the business had changed".
1 Landing: today is paused: Logging's mix moved. 2 What was going on is written on the calendar: log pipelines move to the cloud, from today (hover its bar or note). 3 The cause's card: the file's panel: two bars a pipeline: log-dc down, log-east and log-west up: a third of the rows moved. 4 The data is right; the check has not learned it yet. Decide: Publish as is; type the reason ("The migration was planned: the change is real"). 5 Published; the toast. 6 A title card: "The next morning" / "Wed Mar 6" (during it: State.advance() until Wed Mar 6 has arrived). 7 Landing: it pauses again: the check still expects the old mix. 8 The file's Checks: Accept the new level (only the Owner may; the person acting is the Owner): type the reason ("The migration is done"); Accept. 9 A title card: "Thu Mar 7" (during it: State.advance()). 10 Landing: Thursday went out with no pause: Logging is inside its new usual. (State says it as it is: "Today went out, with something unusual": one table, Platform impact, still shows the same move downstream, marked unusual, published. Show that honestly: an amber mark, no rose, nothing to decide.)
End: "A real change: published, then learned" / "Publish as is for the day. Accept the new level, and the next day goes out with no pause."` },
  b4: { scenario: 'today-rule', variation: 'The rule should change', who: 'An engineer, Fri Mar 22: the control board tightened its standard', len: '65 to 85 s',
    story: `Title: "When the rule should change" / "Fri Mar 22 · the control board's standard: hold WAF at a tenth, not 15%".
1 Landing: a quiet Friday; nothing waits. 2 Search or ask (Ctrl K): type "waf": the file and its rule are found; open the file. 3 Its Checks: "Fail between 0% and 15% of apps"; Change. 4 The rule's sheet: move the limit to 10%: the last 14 days redraw against both limits: none would have paused; the most was 4.0% on Thu Mar 21. 5 Explore: drag it to 3%: six days would have paused; back to 10%. 6 From Mon Mar 25; the kind: the standard changed; type why ("The control board's standard holds a day when more than a tenth fail"). 7 Record the change: the toast. 8 Back on the landing page: the calendar shows it coming on Monday (its flag and its note); the file's Checks say "From Mon Mar 25".
End: "A rule changed with its evidence" / "Tried on 14 days, dated, and written down with its reason."` },
  c1: { scenario: 'month-end', variation: 'Quick', who: 'Mon Apr 1: a leader asks "Can I quote March\'s number?"', len: '30 to 40 s',
    story: `Title: "\"Can I quote March's number?\"" / "Mon Apr 1 · a question from leadership, answered in two taps".
1 Landing: March is complete; one day still waits (Wed Mar 27), which is why the question matters. 2 Status page: the answer first: 1 day is paused, 30 of 31 are published. 3 The quote: yes: 93.8 of 100, as published on Sun Mar 31, with the two things to say with it. 4 The bar a day and what was done about each day that needed someone (scroll a little). 5 Share: Copy link: the page itself is what you send.
End: "Answered in two taps" / "The status page is the answer, and it is what you send."` },
  c2: { scenario: 'month-end', variation: 'Detailed', who: 'Mon Apr 1: a leader asks "Why did coverage fall on the 28th?"', len: '65 to 85 s',
    story: `Title: "\"Why did coverage fall on the 28th?\"" / "Mon Apr 1 · a why, answered with its evidence".
1 Landing: the score panel shows March steady (point at it: the day's rule follows the pointer). 2 Search or ask (Ctrl K): type the question as asked; Enter. 3 The answer is a picture: coverage over March with its step on Thu Mar 28, and the reason written on it. 4 The sentence: coverage fell 8.3 points when the catalogue's fifteenth control was declared; the score did not move. 5 The same day, both ways: 99.1 without it, 90.8 with it. 6 Who wrote it down, who agreed, and why, in their words. 7 Copy as image; then See the change: the audit log, the entry marked (or Open Thu Mar 28: the day).
End: "A new control was declared; nothing got worse" / "The chart carries its own explanation, and the record has who and why."` },
  c3: { scenario: 'month-end', variation: 'Into the data', who: 'Mon Apr 1: a leader asks "Which unit drags the score, and which applications?"', len: '70 to 90 s',
    story: `Title: "\"Which unit drags the score, and which applications?\"" / "Mon Apr 1 · from a score down to a row".
1 Landing: 93.8; the question. 2 Outputs, Posture: the group and its five segments, the lowest first: Retail Banking, 92.9 (hover rows: each has its change). 3 Retail Banking: its units, and the controls most failed: Central logging, 69 applications. 4 Central logging: the applications failing it: the first four of 69, tier 1 first. 5 The first application: the evidence row behind it, from the Logging file, the failing value marked. 6 Open the file: the same panel an engineer diagnoses with. 7 The breadcrumb steps back; so does the browser's Back (press it once).
End: "From a score to a row in four steps" / "Every number opens what it is made of."` },
  c4: { scenario: 'today-empty', variation: 'Is the number right?', who: 'Wed Mar 27: a leader writes "Access reviews shows nothing. Did everyone fail?"', len: '45 to 60 s',
    story: `Title: "\"Access reviews shows nothing. Did everyone fail?\"" / "Wed Mar 27 · is the number right?".
1 Landing: today is paused (the engineer already knows why). 2 Search or ask (Ctrl K): type "access reviews shows nothing"; Enter on the answer. 3 "No.": the file arrived empty: 0 rows where 1,433 to 1,437 are usual; nobody failed, there are no rows to fail. 4 Readers still see Tue Mar 26's 1,438 rows (the month's strip: today is the only day held; Sun Mar 10 was unusual and went out). 5 Open the file; Data: no rows arrived; Tuesday's are beside it. 6 The brief, cause first: Copy as text (the share sheet): ready to paste into the reply.
End: "The number was never wrong" / "An empty file is held, not published as zero."` },
}

const SCHEMA = {
  type: 'object',
  properties: {
    script: { type: 'string' },
    captions: { type: 'array', items: { type: 'string' } },
    seconds: { type: 'number' },
    appChanges: { type: 'array', items: { type: 'object', properties: { file: { type: 'string' }, what: { type: 'string' }, why: { type: 'string' } }, required: ['file', 'what'] } },
    flaws: { type: 'array', items: { type: 'object', properties: { where: { type: 'string' }, what: { type: 'string' }, shot: { type: 'string' } }, required: ['where', 'what'] }, description: 'flaws of looks or sense you saw and did not fix' },
    defects: { type: 'array', items: { type: 'string' }, description: 'defects in state.js, core.js or data.js: the exact call and what it returned' },
    clean: { type: 'boolean', description: 'the dry run ends with no page errors and every frame is right' },
    notes: { type: 'string' },
  },
  required: ['script', 'captions', 'seconds', 'appChanges', 'flaws', 'defects', 'clean'],
}

const ids = (args && args.ids) || Object.keys(J)
// { model: 'opus' } runs the agents on another model than the session's (a usage limit on the session's, say).
const MODEL = (args && args.model) || undefined
const withModel = (o) => (MODEL ? Object.assign({}, o, { model: MODEL }) : o)
const results = await parallel(ids.map((id) => () => {
  const j = J[id]
  return agent(`${COMMON}

YOUR JOURNEY: ${id.toUpperCase()} · ${j.variation}. Scenario: #${j.scenario}. ${j.who}. The video should run ${j.len}. Script file: T/scripts/journeys/${id}.cjs, session name '${id}'.

THE STORYBOARD (the acts and what each caption must get across; word the captions yourself, shorter and plainer where you can; if the product as built offers a better path to the same outcome, take it and say so):
${j.story}`, withModel({ label: `walk:${id}`, phase: 'Walk', schema: SCHEMA })).then((r) => ({ id, ...r }))
}))
return results.filter(Boolean)
