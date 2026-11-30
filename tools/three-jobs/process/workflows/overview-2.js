export const meta = {
  name: 'overview-second-pass',
  description: 'Rebuild the prototype overview page as one day panel bound to the calendar, have three judges compare it with the old page, fix what they find, and bring the walkthrough scripts in line',
  phases: [
    { title: 'Build', detail: 'one designer rebuilds the page to the plan' },
    { title: 'Judge', detail: 'three fresh judges compare old and new from screenshots, each through one lens' },
    { title: 'Finish', detail: 'a second designer fixes what the judges found and polishes' },
    { title: 'Walkthroughs', detail: 'the eleven scripts are rehearsed and their landing-page steps brought in line' },
  ],
}

const T = '/home/user/smaltfl/tools/three-jobs'
const S = (args && args.scratch) || '/tmp/three-jobs-scratch'
const OLD = `${S}/proto/ov2/current`
const NEW = `${S}/proto/ov2/new`
const MODEL = (args && args.model) || undefined
const withModel = (o) => (MODEL ? Object.assign({}, o, { model: MODEL }) : o)

const OWNER = `THE OWNER'S WORDS about this page (2026-11-30; they own the product and are a data engineer): "The calendar is doing well. My main concerns are the portion at the top right, I think is what you're trying to use as like the highlight for today of what's going on and what's wrong. And it just feels disconnected from the calendar. And then you have two sections to the right of that that show kind of a timeline view, like maybe like a news feed, and then the like overall posture of the flow that we're working on, I guess, or the overall flow. I'm not sure if it's one flow or all flows together. My concern is that with the two sections on the right of the calendar, it's a little confusing as to like where your focus is. Like maybe those should only appear if you're drilling into something, or maybe only one should appear and you should be able to swap between the two views. [...] I also am interested in how we can make it where the thing that I should be the most interested in, which is, hey, today something is wrong, can be more attached to where the problem is and how I can go address it. I think you're trying to do that in the top right again, but again, it just feels very disconnected from the calendar." Their first verdict on the product's earlier sketches, which still binds: "too simple and blocky... not a modern UI... needs a lot more polish".`

const CONTEXT = `THE PROJECT. T = ${T}: a working prototype (plain HTML, CSS and JavaScript, no framework, no build step) of smaltfl, a data-pipeline product, on a demo estate called Larkspur. The landing page is the view 'overview': T/app/js/views/home.js with T/app/css/home.css (class prefix .ov-). THE PLAN for it is T/process/overview-2.md (read all of it but its Sources), and T/DIRECTION.md sections 2, 3, 5 and 6 are the binding description of the page and its look. Other documents: T/BUILD.md (sections 3 and 4: the names pieces meet by, and the rules: tokens only, type sizes 12, 13, 15, 17, 20, 24, 32 and weights 400, 500, 600, plain words, every number and sentence of fact from State), T/KIT.md (shared controls: never restyle a .k- class), T/CHARTS.md (shared drawings), T/SHELL.md (the frame; the view's host is 1200 px wide in a 1440 window and 948 px in a 1180 window, and it scrolls by itself from 960 px), T/STATE.md (every fact: probe State with walk.cjs's eval step before relying on a field).
TOOLS. node T/scripts/walk.cjs (read its head): drives the page and writes screenshots with measures (visible words, sideways scroll, text sizes and weights, page errors); open the screenshots with the Read tool. Scenarios are chosen by --scenario: today-empty (Wed Mar 27, paused: the main one), today-mislabel (Mon Mar 11, held for its mix), today-shift (Tue Mar 5, the fifth day of a young month), today-rule and new-catalogue (quiet days), month-end (Mon Apr 1: March complete, Wed Mar 27 still waits). In an eval step write "void App.openSheet(...)". node T/scripts/smoke.cjs --only overview.
THE OLD PAGE, as the owner saw it: screenshots in ${OLD}/ (owner-screenshot.png is their own; empty-light.png, empty-dark.png, empty-hover.png, empty-selected-mar11.png, quiet-light.png, monthend-light.png, young-light.png, empty-1180.png, empty-phone.png, empty-phone-full.png).`

const BUILD = `You are a senior product designer who writes production-quality front-end code. Rebuild ONE page of a working prototype to a plan that three designers and two researchers arrived at independently.

${OWNER}

${CONTEXT}

YOUR FILES: T/app/js/views/home.js and T/app/css/home.css, and no others. Read the present home.js in full first: most of it stays (the calendar's drawing, the hover cards, the keys, Timeline, the young month's companion, a day's story, the notes, the score). What changes is where things stand and what follows the selection.

WHAT TO BUILD (the plan's section "The plan", and DIRECTION section 2, exactly):
1. ONE SELECTION. A day is always selected: the page's param day; where none is given, the oldest day that waits (State.verdict().day when something waits), else today. The month on show is the selected day's month where none is given (month-end opens on March, on Wed Mar 27). Everything on the page that is about a day is about THAT day. Esc returns to the default day.
2. THE MONTH'S HEAD, over the calendar: the month's name at 20 with previous and next; one line of counts at 15 that also filters, the count that waits first ("‖ 1 waits · 21 of 27 went out on their own · 5 decided · 5 unusual", from State.month(ym): probe its counts, how and waits): pointing at or focusing a count lights its days in the calendar, pressing it keeps them lit until pressed again or Esc; under it, in 13 muted, what the page covers, built from State ("All four flows · 20 files a day"). Calendar | Timeline stands at the right end of the calendar's own head. No figure on this page is larger than the panel's headline; nothing is set in the calendar's empty cells.
3. THE CALENDAR at the left, drawn as it is. The selected cell carries a ring in the action colour (2 px), which is a selection and never a state: today's rose wash stays under it.
4. ONE PANEL at the right (about 480 px; at least as tall as the calendar; the same raised surface as the tiles, radius --r-3). A switch over it, Day | Month (Kit.segmented), says which face it shows.
   DAY (the selected day), in this order, conclusion first and action last:
   a. A first line that repeats the cell: the day ("Wed Mar 27 · Today"; "Wed Mar 27 · waiting 5 days" where it is not today), and at the right its state mark (Kit.state.day, rose only if it waits now) with how long it has waited.
   b. Where another day waits and this is not it: one line pinned at the top, the pause mark and "Wed Mar 27 still waits · Back to it" as a link (never a filled button).
   c. The headline in two tones, at 24, weight 600: State's lead in ink, its detail in muted (for the day the verdict is about, State.verdict().lead and .detail; for any other day build the same two parts from State.day(d): what the day is, then its cause's sentence). It is the largest type on the page. Keep the class ov-headline on it.
   d. What it reaches, at 15: what readers see, and what waits (Kit.waits with the outputs' names).
   e. "Why": the file's name and the flow it belongs to as a link (hook hold-cause: the file's panel), then its picture at the panel's full width (Charts.picture for a file; for a cause that is a published table, the picture the page already draws for it), then the picture's one sentence. This says WHERE the problem is: the file, in its flow, on this day.
   f. "What waits": the outputs as squares at the panel's width with the ones that wait named ("App scorecard, Coverage and 9 more"; hook hold-outputs: the Outputs view on that day). For a day already decided: what it held back and how long, in ink.
   g. Only where the selected day waits and can be decided: the recommendation as one sentence (State.day(d).recommended), then THE ONE FILLED BUTTON, Decide with its key D (hook decide: the decision sheet of that day), and beside it the links See why (hook see-why: Pipeline on that day) and Open the day (hook story-open-day). Where the day waits and offers nothing to choose, State's choicesNote stands in the button's place.
   h. The day so far: its timeline (Kit.timeline), as the page's story already builds it: who and why in their words; Compare versions where a file came twice (hook story-compare); previous and next day that needed someone (hooks story-prev, story-next).
   An ordinary day selected says in two lines that it went out on its own, with its files as ticks and its outputs as squares, and its score where State has one.
   MONTH: on a morning when nothing waits, first today's own line ("Today went out on its own. 20 files arrived and every check passed."); then the days that needed someone as a TIGHT dated list (the present notes, no longer spaced level with their weeks; hook note with data-day: pressing one selects its day and shows Day; pointing at one lights its days), the unusual days folded as now; then the score, NAMED FOR WHAT IT COVERS (build "Control Posture · all four flows · 2,416 applications" from State: probe State.score(ym), State.flows(), State.model()): its figure at 24, its read ("Steady · +0.1 since Mar 1"), Charts.line at the panel's width with last month's range, the day that may be quoted IN INK (nothing about it waits), the two small figures (State.score(ym).checks: failingSaid, evidenceSaid), and a link to the Status page (hook score keeps opening what it opens now).
   WHICH FACE OPENS: Day whenever a day waits or a day was chosen by the person; Month where nothing waits and nobody chose. The person's own choice is kept in the view's params (replace, as the page does now).
5. THE BINDING between the selected cell and the panel, all four: the ring on the cell; A THIN LINE (2 px) in the day's own colour (rose while that day waits now, otherwise a quiet ink) that leaves the selected cell and runs along the foot of its week (the hairline between weeks, so it crosses no numeral and no tick) to the panel's left edge, where it ends in A NOTCH on the panel (a small caret or a rotated square in the panel's surface with the line's colour on its edge), level with that week; the panel's first line repeating the cell; the shared raised surface. Measure the cell and the panel in the page (getBoundingClientRect inside the page's own wrapper), draw the line as one absolutely placed element under the cells' own layer, and place it again whenever the selection, the month, the mode, the panel's face or the width changes (a ResizeObserver). When the selection moves, the line and the notch slide there (150 to 250 ms, the tokens' ease; nothing under reduced motion). In Timeline mode the selected day is a column: ring its head and keep the notch level with the head row, with no line across the rows.
6. WHAT LEAVES: the two cards at the top right and their connector, the page's own headline block above the month, the three large figures, the notes and the score as standing columns. Rose stands on: the cell of a day that waits, the line and the notch, the panel's state mark, its count of what waits and the waiting squares, the picture's own mark for the day. Nowhere else.
7. NARROW. Where the view is too narrow for a calendar of at least 68 px a day beside a panel of at least 400 px (decide the width by looking; a 1180 window gives the view 884 px inside its padding), and on a phone: ONE COLUMN. The panel comes first as a card whose head is the selected day's week as a strip of seven days (numeral and mark; the selected one ringed; pressing one selects it): the strip does what the line and notch do on a desk. Then the month's head and the calendar. Month is reached by the same switch. On a phone the first screen holds the headline, the picture and Decide.
8. WORDS AND TYPE. At most 250 visible words in the first screen at 1440x900 on a paused morning, the frame's 55 included (walk.cjs counts); aim under 220. One thing at 24 (the headline); the month's name at 20; everything else 15, 13 and 12. Section labels in the panel ("Why", "What waits", "Today so far") are 12 at weight 500, muted, in sentence case: no capitals.
9. KEEP EVERY HOOK that exists (the head comment of home.js lists them) on the thing that now does its job, and keep these classes meaningful, since the walkthrough scripts ring them: ov-headline (the headline), ov-lead (the line of what it reaches), ov-fact (who decided, when, in a decided day's line), ov-say, ov-going (what was going on), ov-score and ov-chart (the score and its line, now on Month). New hooks: side-day and side-month on the switch's two parts (or the kit's own data-seg), count with data-count on each count of the month's head, back-to-waiting on the pinned line, week-day with data-day on the strip's days. Rewrite the head comment of home.js to say what the page now draws and every hook.
10. STATES TO DESIGN AND LOOK AT, each at 1440x900 light and dark, and at 1180x820 and 390x844 where layout matters: today-empty as it opens; the same after State.decide({ choice: 'keep', reason: 'x' }); a past day selected while today waits (Mon Mar 11: is the pinned line there, has everything moved together?); an ordinary day selected; Month chosen on the paused morning; today-rule (quiet: Month first, no rose, no filled button: it must look finished, not empty); today-mislabel (held for its mix: the picture is two bars a value); today-shift (the fifth of a young month, with the month before under the calendar: where does the line go when the selected day is in the companion?); month-end (opens on March, Wed Mar 27 selected, five days waiting, and a line over the calendar saying how today went, with the way to April); Timeline mode with a day selected; the counts used as filters; a day pointed at (the hover card is a preview only).

HOW TO WORK. Sketch the structure first; build it against State; then LOOK: take screenshots into ${NEW}/build/, open them, and judge them as the owner would against their three concerns: (1) is today's problem visibly attached to today's cell; (2) is there one focus, and one column beside the calendar; (3) is "what is wrong, where, and what do I do" one block ending in the button. Then judge the craft: alignment to the pixel, spacing in fours, nothing clipped, the line and notch exact at every row (first week, last week, a Monday cell, a Sunday cell beside the panel), dark designed and not merely inverted, hover, focus and pressed states. Fix and look again; expect many rounds. Then node T/scripts/smoke.cjs --only overview in every scenario. Do not edit the walkthrough scripts (T/scripts/journeys): others will bring them in line; do not run git or npm; scratch files only under ${NEW}/.

RETURN: what you built, in the plan's own order; every hook and class as it now stands (kept, moved to what, dropped and why, new); the screenshots that show the page best, by path; the visible words in the first screen of each scenario; what you could not finish; anything in State, the kit, the charts or the frame that stood in the way, with the exact call.`

const BUILD_SCHEMA = {
  type: 'object',
  properties: {
    built: { type: 'string' },
    hooks: { type: 'string', description: 'every data-act hook and scripted class of the page as it now stands' },
    shots: { type: 'array', items: { type: 'string' } },
    words: { type: 'string' },
    unfinished: { type: 'array', items: { type: 'string' } },
    inTheWay: { type: 'array', items: { type: 'string' } },
  },
  required: ['built', 'hooks', 'shots', 'words', 'unfinished', 'inTheWay'],
}

const JUDGES = [
  { id: 'owner', lens: `YOUR LENS: you stand in for the owner. Go through their three concerns one at a time and try to show that each is NOT resolved: (1) is what is wrong today visibly attached to today's cell in the calendar, or does it still float; measure the distance in pixels between today's cell, the cause's picture and the button, and say by what means they are joined; (2) is there one focus: how many columns stand beside the calendar, how many things are set at the largest size, where does the eye land first, second and third in five seconds; is it clear what the score covers; (3) is "what is wrong, where it is, and what do I do" one block that ends in the action. Then: is the calendar still doing as well as it did (the owner likes it); is anything worse than on the old page; would the owner still call any part "simple and blocky"; does the headline having left the top left cost the first glance.` },
  { id: 'craft', lens: `YOUR LENS: craft, as the best current tools have it (Linear, Vercel, Stripe's dashboard). Alignment to the pixel; spacing in fours; one type hierarchy (count the things at each size); the line from the selected cell to the panel and its notch: exact at every row (select days in the first week, the last week, a Monday, a Sunday), never through a numeral or a tick, sliding cleanly when the selection moves; the selected ring against the rose wash; the panel's rhythm (does it read as an argument or as a stack of boxes); the picture's size and axis; the squares; the switch; empty space (a quiet morning must look finished, an ordinary day selected must not be a hole); dark designed and not merely inverted; 1180x820 and 390x844 (the week strip at the card's head); hover, focus and pressed states; nothing clipped, nothing overlapping; no sideways scroll. Count rose: where does it stand, and is every place something that waits now?` },
  { id: 'truth', lens: `YOUR LENS: behaviour and truth. Drive the page (walk.cjs: click, press, hover, eval). One selection: select a past day, an ordinary day, a day of the month before, a day in Timeline mode: does everything that is about a day move together, and does the pinned line keep the day that waits in sight; Esc; the arrow keys, Enter, Page Up and Page Down; Day | Month, and which face opens in each scenario; the counts as filters; every link and button goes where its words say (Decide, See why, Open the day, Compare versions, the file, the outputs, the Status page); after a decision (press Decide and confirm in the sheet) the page redraws in place with no rose and no filled button; Undo in the toast puts it back. Check twelve numbers and sentences on screen against State (walk.cjs eval). Check every hook the head comment of T/app/js/views/home.js lists is in the page where it says. Visible words in the first screen of each scenario (walk.cjs reports them; at most 250 on a paused morning). node T/scripts/smoke.cjs --only overview in every scenario. Page errors in any state.` },
]

const judgePrompt = (j, built) => `You are a senior product designer and a hard judge. A page of a working prototype has just been rebuilt after its owner's criticism, and you compare the old page with the new one. You change no file: you look, you measure, and you report what is wrong, concretely enough that a designer can fix it without asking you anything. Default to doubt: a concern is resolved only if a screenshot shows it.

${OWNER}

${CONTEXT}

THE NEW PAGE is the one in T/app now. Take your own screenshots of it into ${NEW}/judge-${j.id}/ and open them; the builder's own are listed below, but trust your own eyes. States worth taking, each at 1440x900 light, and dark, 1180x820 and 390x844 where your lens calls for it: today-empty as it opens; a past day selected (click [data-act=day][data-day="2024-03-11"]); an ordinary day selected; Month chosen; today-rule (a quiet morning); today-mislabel; today-shift (a young month); month-end; Timeline mode; after a decision.

${j.lens}

The builder's report: ${JSON.stringify(built || {}).slice(0, 6000)}

RETURN: for each of the owner's three concerns, whether it is resolved (yes, partly, no) and the evidence; what is better than the old page; what is worse; and your findings, the most harmful first, each with where it is (the scenario, the state, the size), what is wrong, why it harms, and the fix you would make; then one line: would you show this to the owner as it is.`

const JUDGE_SCHEMA = {
  type: 'object',
  properties: {
    concerns: { type: 'array', items: { type: 'object', properties: { concern: { type: 'string' }, resolved: { type: 'string' }, evidence: { type: 'string' } }, required: ['concern', 'resolved', 'evidence'] } },
    better: { type: 'array', items: { type: 'string' } },
    worse: { type: 'array', items: { type: 'string' } },
    findings: { type: 'array', items: { type: 'object', properties: { severity: { type: 'string' }, where: { type: 'string' }, what: { type: 'string' }, why: { type: 'string' }, fix: { type: 'string' }, shot: { type: 'string' } }, required: ['severity', 'where', 'what', 'fix'] } },
    verdict: { type: 'string' },
  },
  required: ['concerns', 'better', 'worse', 'findings', 'verdict'],
}

const finishPrompt = (built, judged) => `You are a senior product designer who writes production-quality front-end code. A colleague has just rebuilt one page of a working prototype to a plan, and three judges have compared it with the old page. The page is yours now: fix what the judges found, then polish it until you would show it to the owner.

${OWNER}

${CONTEXT}

YOUR FILES: T/app/js/views/home.js and T/app/css/home.css, and no others. Read both in full first, and the plan.

THE BUILDER'S REPORT: ${JSON.stringify(built || {}).slice(0, 5000)}

THE JUDGES' REPORTS (owner's lens, craft, behaviour and truth): ${JSON.stringify(judged || []).slice(0, 26000)}

DO, in this order: (1) reproduce each finding (take your own screenshots into ${NEW}/finish/ and open them); (2) fix every finding of high or medium severity, and the low ones that are cheap; where two judges disagree, the plan (T/process/overview-2.md) and the owner's words decide; where a finding asks for something outside your two files, leave it and say so; (3) look at the page once more yourself, as the owner would, in every state the plan names, light and dark, at 1440x900, 1180x820 and 390x844, and fix what still reads as unfinished: the binding between the selected cell and the panel must be unmistakable and exact, the panel must read as one argument that ends in the button, a quiet morning must look finished; (4) keep every hook and scripted class the builder's report lists, and bring the head comment of home.js up to date; (5) verify: no page errors in any scenario, nothing past the window's right edge at 390, 820, 1180 or 1440, type sizes and weights within the system, at most 250 visible words in the first screen of a paused morning, node T/scripts/smoke.cjs --only overview passes in every scenario. Do not edit the walkthrough scripts; do not run git or npm; scratch files only under ${NEW}/.

RETURN: each finding and what you did about it; what you changed beyond the findings; every hook and scripted class as it now stands (the next people rewrite the walkthrough scripts from this list: be exact about what each is on); the best screenshots by path; what remains and why.`

const FINISH_SCHEMA = {
  type: 'object',
  properties: {
    findings: { type: 'array', items: { type: 'object', properties: { finding: { type: 'string' }, did: { type: 'string' } }, required: ['finding', 'did'] } },
    beyond: { type: 'array', items: { type: 'string' } },
    hooks: { type: 'string' },
    shots: { type: 'array', items: { type: 'string' } },
    remains: { type: 'array', items: { type: 'string' } },
  },
  required: ['findings', 'beyond', 'hooks', 'shots', 'remains'],
}

const journeysPrompt = (ids, finished) => `You maintain the walkthrough scripts of a working prototype. Its landing page, where every walkthrough begins and several end, has just been rebuilt: what is wrong today now stands in one panel bound to the selected day's cell in the calendar, the page's own headline block and the two cards at its top right are gone, and the month's notes and the score are the panel's other face (Month). Bring these scripts in line with the page as it is: ${ids.map((id) => `T/scripts/journeys/${id}.cjs`).join(', ')}.

${CONTEXT}

Also read T/README.md ("Walkthrough videos": the video kit, its helpers and switches) and the head comment of T/app/js/views/home.js (every hook of the page as it now stands). The designer's own list of hooks and classes: ${JSON.stringify((finished || {}).hooks || '').slice(0, 5000)}

FOR EACH SCRIPT: (1) read it; (2) rehearse it without recording: VX_NOVIDEO=1 VX_SNAP=${NEW}/journeys/<id> node T/scripts/journeys/<id>.cjs (it must end with "no page errors"); (3) open the snapshots of every step that is on the landing page and ask: is the caption's subject on screen, is the ring on the right thing, does the caption still say what the screen shows (a caption that speaks of "the card at the top right", of the notes beside the calendar or of the score beside it no longer fits); (4) fix the script: selectors, the order of steps where the page now asks for another (the notes and the score are on Month: press the switch first, or better, tell the story through the day's panel where that reads as well), and the captions' words, which stay plain, at most fourteen words, and true to what is on screen at that moment; keep each story, its figures and its ending; a snapshot is taken as each caption appears, without the overlay, so check a ring's place by taking one screenshot of your own where in doubt; (5) rehearse again until it ends clean. Change no file of the app: if a step cannot be taken because the page lacks something, report it with the script, the step and what is missing. Do not record videos; do not run git or npm; scratch files only under ${NEW}/journeys/.

RETURN for each script: whether it now rehearses clean, what you changed (selectors, steps, captions: the old words and the new), and anything the page lacks.`

const JOURNEYS_SCHEMA = {
  type: 'object',
  properties: {
    scripts: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, clean: { type: 'boolean' }, changed: { type: 'string' }, lacks: { type: 'string' } }, required: ['id', 'clean', 'changed'] } },
  },
  required: ['scripts'],
}

phase('Build')
const built = await agent(BUILD, withModel({ label: 'build:overview', phase: 'Build', schema: BUILD_SCHEMA }))
if (!built) return { failed: 'build' }

phase('Judge')
const judged = (await parallel(JUDGES.map((j) => () => agent(judgePrompt(j, built), withModel({ label: `judge:${j.id}`, phase: 'Judge', schema: JUDGE_SCHEMA })).then((r) => (r ? Object.assign({ lens: j.id }, r) : null))))).filter(Boolean)
log(`${judged.length} judges back: ${judged.map((j) => j.lens + ' ' + j.findings.length).join(', ')} findings`)

phase('Finish')
const finished = await agent(finishPrompt(built, judged), withModel({ label: 'finish:overview', phase: 'Finish', schema: FINISH_SCHEMA }))

phase('Walkthroughs')
const GROUPS = [['a1', 'a2', 'a3', 'b1', 'b2'], ['b3', 'b4', 'c1', 'c2', 'c3', 'c4']]
const journeys = (await parallel(GROUPS.map((ids, i) => () => agent(journeysPrompt(ids, finished || built), withModel({ label: `walkthroughs:${i + 1}`, phase: 'Walkthroughs', schema: JOURNEYS_SCHEMA }))))).filter(Boolean)

return { built, judged, finished, journeys }
