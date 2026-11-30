export const meta = {
  name: 'looks',
  description: 'Build distinct looks (colour, surface, type), distinct joins (how the selected day and its panel read as one thing) and the composition on the real overview page, each in its own folder, with the standard set of pictures',
  phases: [
    { title: 'Build', detail: 'one designer a look or a join: build, take the pictures, look at them, fix, three rounds at least' },
  ],
}

// Each builder writes only app/looks/<id>/ (look.css and, where it needs behaviour, look.js), opened as
// index.html?look=<id>. Pass { ids: [...], scratch: '<the session's scratchpad>', model: 'opus' } in args; launch
// several runs side by side, two builders each, since a run keeps two agents going at a time on this machine.

const T = '/home/user/smaltfl/tools/three-jobs'
const S = (args && args.scratch) || '/tmp/three-jobs-scratch'
const BRAND = `${S}/brand/smalt-brand`
const MODEL = (args && args.model) || null
const withModel = (o) => (MODEL ? Object.assign({ model: MODEL }, o) : o)

const OWNER = `THE OWNER'S WORDS (2026-11-30; they own the product, are a data engineer, and look at it in the DARK scheme). They had just seen the overview page rebuilt as a calendar at the left and one panel at the right about the selected day, the two joined by a line:
"Before I dive too deep into the content, can we do a pass on like the general look and feel, like the box that connects the day and the calendar, like with the line over to the other section, feels really wonky with like the three little prongs. I think we could do some research on a better way of showing that visual. I get what you're trying to do with like the arrow that goes into the calendar, and it's a little hard, but I think we could do a better job there. Also, like the length of the sidebar is not the same length as the calendar, which kind of feels fine. I just feel like it's very generic and not like something that is like exciting to look at. So from like a color point of view and like design, like generate excitement. I get it's kind of hard to be excited about data engineering, but at least like make it look and feel like a really polished, well thought out modern app design. Again I think we are going in the right direction just needs some more tweaking to make it look even better."
Earlier they called plain sketches "too simple and blocky" and "not a modern UI I want to utilize", and agreed that fewer words on screen was right. The page's structure and content are approved: this pass is look and feel.`

const SETTING = `WHAT YOU ARE WORKING ON. A working prototype of smaltfl (data pipelines; a day whose checks fail is paused, and someone decides what readers get), plain HTML, CSS and JS with no build step, in ${T}/app. Its landing page is the Overview: a month calendar at the left (an ordinary day is a numeral over a strip of ticks, a tick a file; a day that needed someone is a raised tile with a glyph; today's paused cell has a rose wash), and at the right one panel about the selected day (two tabs in its head, the day's state, a two-tone headline, Why with a picture, What waits, the recommendation, one filled button). As it stands the two are joined by a ring on the cell, a 2 px line with three right-angle turns and a chevron notch: the thing the owner calls wonky.
Read before you start, in this order:
1. ${S}/looks/study.md: what two researchers found and what two designers said of this page an hour ago (the join, colour, surface, type, composition). It is your research; build on it and say where you part from it.
2. The brand kit, cloned at ${BRAND}: BRAND.md ("The name", "Colour — Kiln", "Type", "Iconography", "Colour by layer", "smaltfl"), tokens/tokens.css, logos/smaltfl/README.md and its SVGs. The family's palette is smalt (#003399 and its ground-glass scale 900 #001F66, 700 #003399, 500 #2F5BB7, 300 #7B97D4, 200 #9DB4F5, 100 #D6E0F3) on graphite (dark ground #14171F), kiln orange (#E5622F; #FF8A5C on dark) for commit and focus, a fill only; smaltfl's own layer colour is deep cerulean (#0E7FAE, text #0B6A91, #5CBDE8 on dark); the brand face for eyebrows, labels and dates is Martian Mono; smaltfl's mark is two waves and a chip where they arrive; a chip "marks the one detail that matters: the current item". The prototype so far uses almost none of it.
3. The page as it is: ${S}/looks/base/*.png (Read ov-paused-dark.png, ov-past-dark.png, ov-quiet-dark.png, ov-paused-light.png, ov-phone-dark.png at least).
4. The code you style: ${T}/app/css/tokens.css (every colour, size, radius and shadow is a token; dark is set twice, once under the media query and once under [data-theme="dark"]); the head comment of ${T}/app/js/views/home.js (what the page draws, every class and hook) and ${T}/app/css/home.css (prefix .ov-); and as far as you touch them ${T}/app/css/kit.css (.k-, with ${T}/KIT.md), shell.css (.sh-, the rail and bars) and charts.css (.ch-, the drawings; ${T}/CHARTS.md).`

const HARNESS = (id) => `HOW YOU BUILD. You write ONLY the folder ${T}/app/looks/${id}/ : look.css and, if you need behaviour, look.js. Nothing else in the project changes: not the shared stylesheets, not the scripts, not the words on the page. The page loads your look when opened as index.html?look=${id} : it sets data-look="${id}" on <html>, loads your look.css after every stylesheet of the app, and your look.js before the frame starts.
look.css, in this shape (light is the base, dark twice with the same values, because the scheme comes from the system or from a switch):
  @import url('https://fonts.googleapis.com/css2?family=Martian+Mono:wght@400;500;600&display=swap');   /* only if you use it; @import lines come first */
  :root[data-look="${id}"] { --bg: ...; ... }                                               /* light */
  @media (prefers-color-scheme: dark) { :root[data-look="${id}"]:not([data-theme="light"]) { ... } }
  :root[data-look="${id}"][data-theme="dark"] { ... }
  :root[data-look="${id}"] .ov-day { ... }                                                   /* then the parts you restyle */
Change tokens first: a token carries to every screen. You may add tokens of your own (name them --lk-...). Restyle parts where tokens are not enough. Avoid !important; where a rule of the app cannot be beaten without it, use it and list it.
look.js may do two things. (1) Decorate: add or restyle elements of the overview after it is drawn. (2) Replace the join: set
  window.OverviewBinding = { place(ctx) { ... } }
and the page's own line and notch stay hidden while yours is drawn. place(ctx) is called after every draw, selection, face change, resize and font load, so make it idempotent: keep your elements, move them, re-create them if the page threw them away. ctx: on (true when a join belongs on screen: two columns, the Day face, the cell on show; when false take your join away), animate (true when the selection or the face has just changed and motion is allowed), stage (div.ov-stage, position: relative, the box that holds the month's head, the calendar and the panel: put overlays in it), slot (the calendar's or the timeline's host), cell (the selected day's element: button.ov-day in the calendar, button.ov-tl-day in the timeline; may be null), panel (section.ov-panel), head (div.ov-p-head: the tabs and the state; it is redrawn on every selection, so re-add what you put in it), tab (the Day tab), face ('day' or 'month'), mode ('calendar' or 'timeline'), stacked (true in one column), day (the selected day as State tells it: d, label, outcome, tone, ticks, isToday, ...), month, root. Every number and word you show must come from ctx.day, ctx.month or the page itself, never typed by you.
Pictures. The standard set, the same for every look so they can be compared:
  cd ${T} && node scripts/look-shots.cjs ${id} ${S}/looks/${id}/shots
(about 40 s; it prints each picture's word count and flags anything past the window's edge or any page error). For anything else drive the page yourself:
  node scripts/walk.cjs --page "index.html?look=${id}" --scenario today-empty --scheme dark --out ${S}/looks/${id}/try shot:a "click:[data-act=day][data-day='2024-03-05']" wait:500 shot:b
(the script's head lists every step: click, hover, press, size:WxH, scheme:light|dark, go:SCENARIO, eval:JS, clip:NAME=SELECTOR for a close-up at --scale 2). Scenarios: today-empty (paused; Wed Mar 27), today-mislabel (paused for a mix), today-shift (a young month), today-rule (quiet), month-end.
WORK IN ROUNDS, at least three: build; take the pictures; OPEN them with the Read tool and look hard, dark first, at 1440 and at the phone; write down what a demanding designer would send back; fix; again. Use close-ups (clip at --scale 2) to check how shapes meet. Most of the quality comes from the third round.`

const FIXED = `WHAT HOLDS, WHATEVER YOU DO.
- Words and content: nothing added, removed or reworded; every hook (data-act) and class stays. This pass is how it looks and moves.
- Never colour alone: every status keeps its glyph and its word. Text 4.5:1 against its ground, marks and control edges 3:1. Compute it (a ten-line Node script: relative luminance, contrast ratio) for your pairs in dark and in light and report the table.
- One colour means "waits now" (the role --bad, rose today) and nothing else; a decided day is ink; amber (--warn) is unusual; green only where something is confirmed. Whatever colour you give data or the brand must not be mistakable for a status, and what waits must still be the first thing seen on the paused morning.
- One filled primary action a screen. Type sizes stay on the scale 12, 13, 15, 17, 20, 24, 32 (10 and 11 inside a drawing); weights 400, 500, 600. You may use the scale more boldly (32 is unused on this page), and a second face where the brand allows it (Martian Mono for short labels, eyebrows, dates, times).
- Dark and light are both designed; dark is the one the owner looks at, so it is the hero. Never pure black, never pure white on black.
- Motion has a job, runs once (nothing loops, nothing pulses for ever), transform and opacity where it can, about 150 to 400 ms on the tokens' ease, and prefers-reduced-motion gets a fade or nothing.
- Works at 1440x900, 1180x820, 820x1180 and 390x844; nothing scrolls sideways; no page errors.
- Not gaudy: an engineer keeps this open all day. Excitement that shouts at 05:40 is wrong; excitement that reads as care is right.
What the old brief fixed and this pass REOPENS (${T}/BRIEF.md section 2): "about nine tenths of a screen neutral", "no gradients of hue", "no teal, no violet", Geist only, the radii, the two shadows, the surfaces. Give every colour a job and say what it is.`

const RETURN = `RETURN, when your last round of pictures is taken: the concept in a paragraph a non-designer would follow; the colours and their jobs (role, dark hex, light hex); what you changed, part by part; how the selected day and the panel are joined; the motion; your contrast table; every !important and why; what you know is still weak; what the final build would need changed in the shared code to do this properly (things you could only approximate from your folder); and the folder of your standard pictures. Do not use git, do not install anything, do not edit outside app/looks/${'{'}your id${'}'}/ and ${S}/looks/${'{'}your id${'}'}/.`

// What the study settled, and every builder starts from (process/look-3.md has it in full).
const SETTLED = `WHAT THE STUDY SETTLED (two researchers and two designers, each alone, agreed on these; ${S}/looks/study.md has their reasons). Start from them:
- THREE BLUES WOULD BE ONE TOO MANY UNLESS EACH HAS A JOB. Smalt is "do this" (the one filled button, links). Deep cerulean, the product's own colour, is "where you are": the selected day, the current item's chip, the active tab, the current place in the rail (dark #5CBDE8, light #0B6A91). Rose is "waits now" and stays the most saturated thing on the screen. Amber and green are state marks only. Kiln orange is the keyboard's focus ring and nothing else. Today the action blue does all of selection, navigation and action, which is why the one button does not stand out.
- NO WIRE between the day and the panel: no line with turns, no arrowhead, no notch. The selected state on the cell, the same mark at the panel's head, a shared surface, and motion at the moment of selection do that work.
- Neutrals carry the brand's temperature (a trace of smalt in every grey; graphite, never black), surfaces step up as one ladder, and in dark a raised surface is lighter and has a 1 px lit top edge; drop shadows only on what floats.
- Data marks that count things are ONE hue by lightness (the smalt grinds, quiet), so the alert hues stay free.
- Martian Mono speaks for short labels: eyebrows, weekday heads, the date in the panel's head, times. The headline may go to 32.
- No glass or blur over text that is read; no gradient from one hue to another; no new hues for their own sake.`

const LOOKS = {
  kiln: { label: 'look:kiln', title: 'Kiln, at full strength',
    thesis: `THE BRAND AT FULL STRENGTH, AND NOTHING ELSE. The prototype uses one tenth of its own family's palette; build exactly what the study prescribes, as well as it can be built. Kiln's graphite with a trace of smalt as one perceptual ladder of surfaces (ground, sunk, surface, raised, floating); smalt acts; cerulean marks where you are, as a ring and as the family's chip (a small rounded bar) on the selected day, in the panel's head, on the active tab and on the current place in the rail; the calendar's ticks in the smalt grinds, quiet, with the file that was off in its state's colour; rose the most saturated thing on the paused morning; kiln on the focus ring only; Martian Mono eyebrows; the Twin mark in the rail's head in place of the plain tile. Crisp and mostly flat: the excitement is colour with meaning and a typographic voice, not effects.`,
    try: `Must try: the headline at 32 with tight tracking; eyebrows in Martian Mono 11 (try them uppercase with +0.06em tracking and in sentence case, and keep the one that reads better); a Decide button that is unmistakably the one thing to press; one quiet brand light (a radial of smalt-500 at 10 to 14 per cent alpha behind the panel's head, alpha only). Your look is the study's own recommendation: it is the yardstick the others are measured against, so its craft must be beyond reproach.` },
  glass: { label: 'look:glass', title: 'Cobalt glass and light',
    thesis: `SMALT IS GLASS: make the page feel like light through cobalt glass on graphite. Depth and material carry the excitement, further than the study dares. A deep cobalt light source behind the frame (soft radial light, smalt-900 and smalt-500 into the graphite, alpha only, never a flat fill); the rail and the floating surfaces (hover cards, the command bar, sheets, toasts) as glass: a translucent tint, a blur where it overlaps what is behind, an edge lit on top; raised tiles lit from above; the primary button a smalt gradient within its own hue with a highlight; and AMBIENT STATE LIGHT: the panel's head is lit by its day's state, a soft rose light while the day waits, a calm cerulean one otherwise, so the state is felt before it is read (still colour as a signal, at the scale of light). A fine grain over the grounds (ground glass), barely there. The roles of the three blues as the study settles them.`,
    try: `Must try: the ambient state light on the panel's head and on today's cell; a rail that is visibly a pane of darker glass with the brand's light behind it; a grain texture as an inline SVG data URI at 2 to 4 per cent, dark only; the selected day lit rather than outlined. Must hold: no blur or translucency under text that is read on the page itself (the calendar, the panel's body); nothing neon.` },
  instrument: { label: 'look:instrument', title: 'Night instrument',
    thesis: `A PRECISION INSTRUMENT AT NIGHT. A darker graphite than the kit's (never pure black), razor hairlines, and marks that are LIT: the difference between lit and unlit is the excitement. The tick strips read like a strip of small lamps (ordinary files a dim smalt grind, the file that was off bright in its state's colour, and a small glow ONLY on what waits now, so rose is the one light on the board); figures, dates and times in a mono voice (Martian Mono for labels, Geist Mono for values) with tabular numerals; a faint dot or hairline grid on the calendar's ground; one-pixel details that line up exactly; the selected day held in fine cerulean corner brackets rather than a soft ring; the filled button the brightest thing a hand can press. In light it is the same instrument by day: paper white, ink hairlines, the same precision.`,
    try: `Must try: glow only where something waits; a calendar ground with structure instead of a flat well; corner brackets for the selected day; mono numerals for every date and count; hairlines at 1 px that land on whole pixels at 1x and 2x. Must avoid: a hacker costume, green terminals, scan lines, anything that loops.` },
  daylight: { label: 'look:daylight', title: 'Colour fields',
    thesis: `COLOUR AS FIELDS, NOT LINES. Generous, friendly and bright: larger shapes and radii, soft fields of colour that carry meaning, real blue in the grounds. In dark the grounds are a deep navy drawn from smalt-900 rather than grey graphite, so the dark scheme is a BLUE dark, unmistakably this brand (the study warns that too much chroma in a ground flattens hierarchy: find how far it can go and stop there, and say where you stopped). The panel's head is a field tinted by its day's state (a rose field while it waits; a cerulean field for a day that went out or was decided) with the day set large on it; a raised day on the calendar is a soft tile with its state as a corner or a band of colour; the selected week sits on a faint band; numerals are a size larger. It should feel like a calendar people enjoy opening, in light most of all.`,
    try: `Must try: the navy dark against the kit's graphite, side by side, and say which reads better with rose and amber on it; the day at 32 in the panel's head on its state field; radii up one step (8, 12, 18) with every nested radius agreeing; tiles that are soft, with a lit top edge. Must avoid: pastel soup, a toy, two saturated hues touching.` },
  editorial: { label: 'look:editorial', title: 'Typeset',
    thesis: `TYPE AND DATA INK CARRY IT. Fewer boxes, stronger alignment, a page that looks typeset: the day's numeral large in the panel's head with its weekday and month in Martian Mono beside it, the verdict at 32 on the morning that waits with its second tone at 24, hairline rules in place of bordered cards, a strict vertical rhythm on 4 px, tabular numerals wherever a number stands. The calendar reads as a finely set table: weekday heads in Martian Mono, ticks drawn as fine data ink in the smalt grinds with the off file in its state's colour, raised days as crisp cards. Pictures get real data ink: an area with a gradient of one hue under the usual range, an axis in mono, the day's line in its state's colour. Colour is few and exact: ink, paper with a trace of smalt, smalt for acts, cerulean for where you are, the statuses.`,
    try: `Must try: the big numeral in the head (the day, as the page already gives it) with a mono eyebrow; rules instead of boxes inside the panel; the card-in-card-in-frame nesting reduced by one level; a baseline grid you can show by overlaying lines in a test picture; a richer picture of the day against its usual. Must avoid: a newspaper costume, serifs, ornament.` },
}

const SEL = `Selection has its own colour in every join: cerulean (dark #5CBDE8, light #0B6A91), so that the action blue is left for acts. Use it for your join's marks; change nothing else of the look.`

const JOINS = {
  'join-beak': { label: 'join:beak', title: 'Band and beak',
    thesis: `NO LINE: THE PANEL IS THE SELECTED WEEK'S SHEET, AND POINTS AT IT. The selected day's week sits on a soft band (a surface, not a stroke: the ink at about 4 to 6 per cent, the row's height, rounded), the selected cell is ringed in cerulean, and the panel's left edge grows a small beak level with that week: about 12 px deep and 28 px tall, its tip rounded, filled and edged exactly like the panel (one outline, no seam), as a popover's tail points at what it belongs to. For the beak to reach every week the panel must run the calendar's full height, top and foot on the same lines as the calendar: do that in your look (the panel's body may scroll inside; its head stays). The band and the beak move together when the week changes (one translate, about 200 ms). In the timeline the band is the day's column and the beak points at the row where the day's mark sits. ${S}/looks/study.md has this as the geometry critic's first choice ("Option A"), with numbers.` },
  'join-lens': { label: 'join:lens', title: 'The lens',
    thesis: `NO LINE: THE PANEL'S HEAD IS THE CELL, MAGNIFIED. The head of the panel opens with a twin of the selected cell, about 56 px square: the same numeral, the same state wash and glyph, the same strip of ticks drawn larger (from ctx.day.ticks: the file that was off standing tall in its state's colour), ringed as the cell is. Seeing the same object twice, small in its place and large at the head of what is said about it, is the join. The cell in the grid lifts a little and takes the ring. On selection the twin grows out of the cell (a FLIP: a clone starts at the cell's rectangle and eases to the head's, about 250 ms, transform and opacity only; on click or Enter only, never while arrow keys step), and after that nothing connects them but likeness. ${S}/looks/study.md has this as "Option B" and as the join researcher's first move.` },
  'join-chip': { label: 'join:chip', title: 'One surface, one chip',
    thesis: `NO LINE, AND AS LITTLE AS POSSIBLE: ONE SURFACE AND ONE CHIP. The selected cell takes the panel's own surface (the same fill, the same lit top edge), so the day and the panel are two pieces of one material, and each carries the family's chip (a small rounded bar, about 3 by 16 px, cerulean): on the cell, and before the date in the panel's head, where the date is set in the same face and size as the cell's numeral. A fine cerulean ring on the cell. When the selection changes the chip slides to the new cell (about 250 ms) while the panel's content cross-fades. Nothing else. This entry is the test of how little is needed: every pixel of it must be exact, and it must still read on a still picture.` },
  'join-crest': { label: 'join:crest', title: 'The crest and the chip',
    thesis: `NO LINE: THE BRAND'S OWN GESTURE, A WAVE THAT ARRIVES AT A CHIP. The chip (a small rounded bar, cerulean) stands in the selected cell and again at the panel's day tab. The panel's left edge swells toward the selected week in a soft crest: half a period of the Twin mark's own wave (take the curvature from ${BRAND}/logos/smaltfl/twin-mark.svg), about 10 px deep and 64 px long, drawn as part of the panel's outline so it is a swell of the surface, not a pointer stuck on. For the crest to reach every week the panel must run the calendar's full height: do that in your look. On change the chip travels to its new cell along a gentle arc and the crest slides with it (about 250 ms). The study's researcher warns that the wave used as a pointer is decoration; the geometry critic sketched this as "Option C". Find out who is right: make it the best it can be, and say honestly what you see.` },
  'join-tether': { label: 'join:tether', title: 'A leader line, done right',
    thesis: `KEEP A LINE, AND DRAW IT AS A CARTOGRAPHER WOULD: the control against which the joins with no line are judged. One hairline (1 px, cerulean at about 60 per cent), straight wherever it can be and with ONE bend at most, a small filled dot where it leaves the cell and a small dot where it lands on the panel's edge, no arrowhead, no notch. The clean form is a straight horizontal leader from the cell to the panel's edge at the same height, which needs the panel to run the calendar's full height (do that in your look) and must not cross the other days' content: find the lane (between the rows, or under the tick strips) where it crosses nothing. It draws once on change (about 300 ms) and rests. Make it the best line it can be, and say honestly whether it beats having none.` },
}

const COMPOSE = { label: 'compose', title: 'One height, one top, one foot',
  thesis: `THE COMPOSITION, AND ONLY THE COMPOSITION. The owner noticed that the panel and the calendar end at different heights; the geometry critic measured it (the panel's foot and the calendar's foot 29 to 94 px apart depending on the day, their tops and head rows 6 px off, the bottom fifth of a 900 px window empty, radii that do not nest, a sunken calendar beside a raised panel). Build what that critic specifies under "Composition: one height, one top, one foot" in ${S}/looks/study.md, with their numbers as the starting point and your eye as the judge: the two columns share a top line and a foot in EVERY state (paused, a decided day selected, a quiet morning on the month, the young month with the month before under it, the timeline, the month's end), at 1440x900 and 1180x820; the calendar's rows take the height there is, within sensible limits (a row never under about 84 px nor so tall it looks empty: then the columns end together above the window's foot); the panel's head stays and its body scrolls inside if it must; the recommendation and the one filled button sit in a foot of the panel that is always in the same place while a day waits (a quiet link there on other days), with the day so far above it; the month's head row and the panel's head row sit on one line; radii nest; gaps agree. Keep the page's colours as they are and keep the join out of it: set window.OverviewBinding = { place() {} } so the line and its notch are gone, and leave the ring. One column (820 and 390) keeps its present order: only make its spacing agree. This will be merged first, under whichever look and join win, so write it cleanly: the smallest set of rules that does it, each with a comment saying why.` }

const lookPrompt = (id, t) => `You are a senior product designer who also writes the CSS. You are one of five designers each building a different LOOK for the same page, to be judged side by side by a panel and by the product's owner. Yours is "${t.title}".

${OWNER}

${SETTING}

YOUR DIRECTION. ${t.thesis}
${t.try}
The join between the selected day and the panel is being studied by five other designers, and the composition (the two columns' heights and alignment) by another: neither is what you are judged on. Take away the line and its chevron (set window.OverviewBinding = { place() {} } and give the selected cell a strong state in cerulean and its echo in the panel's head), leave the columns' heights and positions as they are, and spend yourself on the look.

${SETTLED}

${HARNESS(id)}

${FIXED}

You are judged on: the owner's reaction (exciting, not generic, a polished modern app); craft (hierarchy, colour, type, spacing, depth, consistency); signals (what waits is still seen first; every colour has one job); brand (it could only be smalt); and whether it holds on the other states, in light, on a phone and on the other screens (the standard set includes the pipeline, the decision sheet, outputs, the status page: your tokens reach them, so look at them and make sure nothing breaks or turns ugly).

${RETURN}`

const joinPrompt = (id, t) => `You are a senior interaction designer who also writes the CSS and the JS. You are one of five designers each building a different JOIN for the same page: the way the selected day in the calendar and the panel beside it read as one thing. They will be judged side by side by a panel and by the product's owner. Yours is "${t.title}".

${OWNER}

${SETTING}

YOUR JOIN. ${t.thesis}
${SEL}
Keep the page's look as it is (its tokens, its colours): five other designers are redoing the look, and yours must be judged on the join alone. You may restyle the selected cell, the panel's head and the space between them, and add elements from look.js. Set window.OverviewBinding so the page's own line and notch are gone. Make it work for a selected day in the first week, the last week, a Monday, a Sunday, a day that is today and one that is not, a paused day and an ordinary one, a day of the month before in the young-month layout (today-shift: select a February day), the timeline mode (the day is a column), a 1180x820 window, and after the window is resized. In one column (the phone) there is no join: the week strip at the panel's head does that work; leave it.
Test it by driving the page: select at least Mar 1, Mar 4, Mar 10, Mar 11, Mar 20, Mar 27 in today-empty; Mar 5 and a February day in today-shift; the timeline; 1180; and take close-ups at --scale 2 of where shapes meet. Watch the motion: take two or three pictures during a change (wait:60, wait:140) to see it mid-flight, and check prefers-reduced-motion (walk.cjs --reduced).

${HARNESS(id)}

${FIXED}

You are judged on: does it read as one thing at a glance; elegance (nothing wonky: count the turns, the weights, the ends); whether it holds on every day, the young month, the timeline and 1180; calm (it must not compete with the content or with the rose of a day that waits); and the motion.

${RETURN}`

const composePrompt = (id, t) => `You are a senior designer who cares about geometry (alignment, how shapes meet, what shares an edge with what) and writes the CSS. Ten other designers are redoing this page's look and the way its selected day is joined to its panel; your part is "${t.title}".

${OWNER}

${SETTING}

YOUR PART. ${t.thesis}
Measure before and after: for each state and size, the top and foot of each column, the centre lines of the two head rows, the gutter, and what stands in the window's last 160 px (getBoundingClientRect through walk.cjs's eval step). Report the table.

${HARNESS(id)}

${FIXED}

${RETURN}`

const SCHEMA = {
  type: 'object',
  properties: {
    concept: { type: 'string' },
    colours: { type: 'string', description: 'each colour and its job, with dark and light values (for a join: what you coloured and why)' },
    changed: { type: 'array', items: { type: 'string' }, description: 'what you changed, part by part' },
    join: { type: 'string', description: 'how the selected day and the panel are joined, and how it behaves on every case you tested' },
    motion: { type: 'string' },
    contrast: { type: 'string', description: 'your contrast table, dark and light' },
    important: { type: 'array', items: { type: 'string' } },
    weak: { type: 'array', items: { type: 'string' }, description: 'what you know is still weak' },
    needs: { type: 'array', items: { type: 'string' }, description: 'what the final build would change in the shared code to do this properly' },
    shots: { type: 'string', description: 'the folder of your standard pictures, and any others worth seeing with what each shows' },
    rounds: { type: 'number', description: 'how many rounds of build, pictures and fixes you made' },
  },
  required: ['concept', 'colours', 'changed', 'join', 'motion', 'contrast', 'weak', 'needs', 'shots', 'rounds'],
}

const ids = (args && args.ids) || Object.keys(LOOKS).concat(Object.keys(JOINS), ['compose'])
phase('Build')
const results = await parallel(ids.map((id) => () => {
  const look = LOOKS[id], join = JOINS[id], t = look || join || (id === 'compose' ? COMPOSE : null)
  if (!t) return Promise.resolve(null)
  const prompt = look ? lookPrompt(id, t) : join ? joinPrompt(id, t) : composePrompt(id, t)
  return agent(prompt, withModel({ label: t.label, phase: 'Build', schema: SCHEMA })).then((r) => ({ id, kind: look ? 'look' : join ? 'join' : 'compose', title: t.title, result: r }))
}))
return results.filter(Boolean)
