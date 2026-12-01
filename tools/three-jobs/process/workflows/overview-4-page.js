export const meta = {
  name: 'overview-4-page',
  description: 'Fourth pass on the prototype overview: judge the WHOLE page as it now stands, picture-first, through five lenses, from like-for-like pictures of every state, size and theme; each judge returns the problems to fix, the worst first, with the file they belong to',
  phases: [
    { title: 'Judge', detail: 'five lenses on the whole page: the hand test, the engineer at seven, the evidence, the craft, and whether it holds everywhere' },
  ],
}

const T = '/home/user/smaltfl/tools/three-jobs'
const S = (args && args.scratch) || '/tmp/three-jobs-scratch'
const R = `${S}/r4`
const P = (args && args.pictures) || `${R}/page`
const ROUND = (args && args.round) || 1
const MODEL = (args && args.model) || null
const withModel = (o) => (MODEL ? Object.assign({ model: MODEL }, o) : o)

const OWNER = `THE OWNER (they own the product, are a data engineer, and look at it in the DARK scheme, in a window of about 1410x990). On 2026-12-01 they asked six things of this page: a few colour themes that can be swapped between ("I'm not against the blue but it is for sure a thing I could see people not liking"); the "blue triangle" between the calendar and the panel dropped, the highlight on the day and its row kept; the day cells' "little bars" replaced by something that reads and scales to many sources, using the cells' dead space; a better Why ("a flip to show trends for row counts not just distribution also some way of visualizing the ML tests that we can run to show if the data has the correct number of rows but something else looks odd about it"); the real impact of what waits ("I can see that it is holding up a lot of things but what is the real impact"); and the dead space at the bottom of the window used. Then, on seeing a first set of choices that leaned on words, THE STEER THAT GOVERNS: "looking at the images you have shown so far is its falling back to a lot of words lets try to get back to more images and visuals that dive into details and highlight areas you should think about not sentances you need to think through to get to the decision". Earlier: a grey page is "very generic"; they want "a really polished, well thought out modern app design" that generates excitement; a connector line with right-angle turns was "really wonky".`

const PAGE = `THE PAGE. The landing page ("Overview") of a working prototype of a data-pipeline product, on a demo estate (a bank's control data: twenty daily files from four flows are checked, joined and published as forty outputs; when a check fails the day is PAUSED and someone must DECIDE what readers get). It has just been rebuilt picture-first:
- the month's head: a pill for the day that waits, the month's days as a strip of marks by outcome, three counts;
- the calendar: a day that needed a look is a THUMBNAIL of what was found (the row count falling off its band, a share off its range, a pair, the learned tests' pictures), with how long the day waited as a bar and what it held back as a number; a quiet day is a dim tick; a key under the grid;
- the panel about the selected day: a masthead whose day numeral wears the cell's corner brackets; a headline (the screen's one sentence); WHY as one annotated picture (the odd point ringed, its distance bracketed; an Over time | Spread switch on the row count; "71 in 100" drawn as a hundred marks for the learned test that tells rows apart; a histogram for the day-as-a-whole test) over a strip of fifteen marks, one a check (nine written rules, six learned tests); WHAT WAITS as the reach drawn left to right to the published product, ringed, with its fraction; the day so far as a small time line; and in the foot the recommendation with the choice drawn as two bars, and one filled button, Decide;
- no beak in the gutter; both cards end where the sidebar ends at every window height;
- four themes (Cobalt the default, Verdigris, Walnut, Pewter) and Contrast: High, switched from the user menu;
- the sidebar's flows as a month of marks each.
The prototype is in ${T} (README.md; BUILD.md section 4 the fixed rules, among them: never colour alone; text 4.5:1 and marks 3:1 in dark and light; one filled button a screen; rose only on what waits NOW; text sizes 11 (labels), 12, 13, 15, 17, 20, 24, 32; plain words, "learned test" and "written rule", never "ML", "classifier" or "forest" on the screen; nothing loops; pictures first: a screen's one sentence is its headline, a part's words are labels of at most three words and numbers; every number from the recorded data, STATE.md). The parts are app/js/parts/cell.js, why.js, waits.js (styles app/css/parts/); the page's own pieces app/js/views/home.js and app/css/home.css; the look process/looks/night/look.src.css and look.src.js (built into app/looks/night/), the themes process/looks/night/palettes.json; the sidebar and the switch app/js/shell.js and app/css/shell.css; the facts app/js/state.js.
What was decided on the way, and why: ${R}/decisions.md; the two rounds' verdicts ${R}/judge/*-verdict.txt (first round) and ${R}/judge2/*-verdict.txt (picture-first round).`

const PICS = `THE PICTURES (PNG; open them with the Read tool), all of the page as it stands, in ${P}/ :
- the standard set, dark unless named light, 1440x900 unless named otherwise: paused (the paused morning), paused-light, past-decided (Mon Mar 11), past-unusual (Thu Mar 7), past-learned (Tue Mar 19: a learned test spoke, the row count is normal), past-ordinary (Tue Mar 12), quiet and quiet-light (a quiet morning: the panel on the month), young (a young month), month-end, hover (a day pointed at), w1410 and w1410-past (the owner's window, 1410x990: the paused morning and Thu Mar 7), w1920 (1920x1080), w1180 (1180x820), tablet (820x1180), phone and phone-light (390x844), cell-zoom (the calendar's third and fourth weeks at twice the density), panel-zoom (the panel at twice the density);
- panel/: the panel cut out at twice the density on each kind of day: p-paused, p-mar19-classifier, p-mar17-forest, p-mar11-pair-decided, p-mar07-step-share, p-mar18-unusual, p-mar12-ordinary, p-shift and p-mislabel (two other paused mornings), p-paused-light, p-mar19-light, p-decided (after the decision); and whole windows mar19, w1410-mar19, w1410-mar07;
- more/: w1366x768 and w1366x768-past (a short laptop), w1410-timeline (the month as files by days), w1410-quiet, w2560, monthtab (the Month tab on the paused morning), decided (after the decision), menu (the user menu open on the themes), s200-cell-zoom and s2000-cell-zoom (the stress pictures: 200 and 2,000 sources);
- themes/: paused-PALETTE-dark and -light for verdigris, walnut and pewter (the default, Cobalt, is the standard set), high-PALETTE for each of the four with Contrast: High, and status-PALETTE, pipeline-PALETTE, decide-PALETTE (other screens in each theme).
The page before this pass, for comparison: ${R}/before/ov-user-dark.png and ov-user-mar7-dark.png (the owner's window), ov-paused-dark.png, ov-past-dark.png, ov-quiet-dark.png.
You may drive the page yourself: cd ${T} && node scripts/walk.cjs --page 'index.html' --scenario today-empty --scheme dark --w 1410 --h 990 --out ${P}/work-LENS STEPS (its head comment lists every step: click, hover, press, size, eval, shot, clip:NAME=SELECTOR; add ?palette=verdigris|walnut|pewter and &contrast=high to the page; scenarios today-empty (paused), today-shift, today-mislabel, today-rule (quiet), month-end). A shot's JSON line reports words, cellWords and sentences.`

const LENSES = {
  glance: `THE HAND TEST. You are the owner's eyes, and their steer is your rule. For the paused morning (w1410 first), then a past day that went out unusual (w1410-past), a day a learned test spoke (panel/p-mar19-classifier), a decided day (past-decided), an ordinary day and the quiet morning: write what you understand in THREE SECONDS without reading; then cover every sentence and say what is still understood; then count the words you had to read to get to the decision or to understand the day, and name every sentence left on the screen outside the headline. Does each picture itself point at what to think about? Is the page exciting to look at, something they would show another engineer, or busy? Where does it still make you read? Would they say "yes, that" to each of their six asks? Your score is "I got there by looking".`,
  seven: `THE ENGINEER AT SEVEN. You are the data engineer who owns this pipeline, opening the page at 07:05 in the dark scheme at 1410x990. On the paused morning: what do you know in five seconds and in thirty; can you decide with confidence (what is wrong, how sure the tool is, has this file done it before, what is held and who will notice, what each choice gives readers); what is noise; what would annoy you on the two-hundredth morning? Then browse the month as you would after a holiday: can you tell from the calendar alone which days mattered, what each was, how long each held things up? Open three of them. Is anything you need now a hover or a press away that should be on the screen, or on the screen that should be a press away? Your score is "it helps me at seven".`,
  signal: `THE EVIDENCE. You design monitoring screens and you have read Tufte, Few, Cleveland and Wilke. Go mark by mark over the whole page: the month's strip of day marks, each kind of thumbnail in a cell, the wait bar and the held number, the key, the annotated chart (the break, the bracket, the band), the Spread view, the hundred marks, the histogram, the pair grid, the share lanes, the strip of fifteen checks, the reach diagram and its fraction, the choice's bars, the time line, the sidebar's months of marks. For each: what it encodes; whether it can be decoded after one look at the key; whether it could mislead (a truncated axis not shown, a smoothed curve over a handful of integers, different tests made to look comparable, a mark that implies a number the record does not hold, an evenly spaced time line, a highlight on what is dramatic rather than what is odd); whether state is ever carried by colour alone (look as someone who cannot tell rose from green from amber, and at the Contrast: High and light pictures); whether what waits NOW is still the first thing seen on every paused picture and rose still unique. CHECK CLAIMS AGAINST THE RECORD: the page's scripts load in node (see ${T}/scripts/state-test.cjs): compare what five or six pictures show with State.day, State.cell, State.file, State.tests, State.learned and State.impact for that day, and report every disagreement exactly. Your score is "honest and legible evidence".`,
  craft: `THE CRAFT. You are a senior product designer who has shipped interfaces people call beautiful. Judge the page as ONE designed thing: where the eye lands first, second, third on the paused morning and on a past day; whether the parts share one vocabulary of marks (the same shape for the same state in the month's strip, the cells, the strip of checks, the reach, the time line, the sidebar; the same ring for "look here"; the same band for "usual"); type and numerals; spacing, alignment and rhythm between the calendar's foot, the panel's foot and the sidebar's; density (is any part a clutter of tiny marks?); the masthead and the head of the month; light as well as dark; each of the four themes (does each look designed, does any part forget a theme?). Open the cut-outs at twice the density. Name every place where it is unfinished or where two parts disagree, with the picture it shows in. Your score is "craft".`,
  holds: `DOES IT HOLD EVERYWHERE. You are the designer who checks before it ships. Go through EVERY picture of every folder (standard, panel/, more/, themes/) and drive what the set lacks (keyboard: Tab to a day, arrows across days, Enter; the focus ring on a day, on a check's mark, on the choice, on Decide; the hover card on three kinds of day; pressing a mark in the strip of checks; the Over time | Spread switch; the theme switch on a phone; a 1024x768 window; reduced motion). List every defect with its picture: something clipped, overlapping, cut off with an ellipsis, illegible, misaligned, sideways scroll, a section pushed under the foot, a mark too small to see at one times density, a state forgotten, a theme or the light scheme worse than dark, a text size or weight outside the system (the shot's JSON reports them), a page error. Your score is "holds everywhere".`,
}

const SCHEMA = {
  type: 'object',
  properties: {
    read: { type: 'string', description: 'your read of the page through your lens, in a short paragraph' },
    score: { type: 'number', description: 'your lens score for the page as it stands, 0 to 10' },
    asks: { type: 'array', items: { type: 'object', properties: {
      ask: { type: 'string', description: 'themes, the triangle, the day cells, why, what waits, the window, or the steer (pictures not sentences)' },
      answered: { type: 'number', description: '0 to 10: how well the page now answers it, through your lens' },
      why: { type: 'string' },
    }, required: ['ask', 'answered', 'why'] } },
    problems: { type: 'array', items: { type: 'object', properties: {
      what: { type: 'string', description: 'the problem, exact' },
      where: { type: 'string', description: 'the picture(s) it shows in, and the part of the page' },
      file: { type: 'string', description: 'the file it most likely belongs to: parts/cell, parts/why, parts/waits, home (home.js/home.css), look (look.src.css/js), themes (palettes.json), shell (shell.js/css), state (state.js)' },
      fix: { type: 'string', description: 'what to do, checkable on a screenshot' },
      severity: { type: 'string', description: 'blocker (must not ship), major, or minor' },
    }, required: ['what', 'where', 'file', 'fix', 'severity'] }, description: 'the worst first' },
    keep: { type: 'array', items: { type: 'string' }, description: 'what is right and must not be lost in fixing' },
    ship: { type: 'string', description: 'would you show this to the owner as it stands: yes, after the blockers, or no; one or two sentences' },
  },
  required: ['read', 'score', 'asks', 'problems', 'keep', 'ship'],
}

const prompt = (lens) => `You are one of a panel of five judging ONE PAGE of a product as it now stands, for its owner. You judge alone, through one lens. A panel that likes everything is useless: be exact and hard. This is round ${ROUND} of judging the whole page.

${OWNER}

${PAGE}

${PICS}

YOUR LENS. ${LENSES[lens]}

Return: your read; your score; for each of the owner's six asks and for the steer, how well the page answers it through your lens; the PROBLEMS, the worst first, each with the picture it shows in, the file it belongs to and a fix that can be checked on a screenshot (be concrete: sizes, which mark, which token); what must be kept; and whether you would show it to the owner as it stands. Change no file of the repository.`

const lenses = (args && args.lenses) || Object.keys(LENSES)
log(`overview-4-page round ${ROUND}: ${lenses.join(', ')}`)
const out = await parallel(lenses.map((lens) => () =>
  agent(prompt(lens), withModel({ label: `page${ROUND}:${lens}`, phase: 'Judge', schema: SCHEMA })).then((r) => ({ lens, result: r }))))
return out.filter(Boolean)
