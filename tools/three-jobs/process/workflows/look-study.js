export const meta = {
  name: 'look-study',
  description: 'Study the look of the prototype overview page: outside research (how a selection is joined to its detail; what makes an interface read as designed rather than generic) and two independent critiques from screenshots',
  phases: [
    { title: 'Study', detail: 'researchers search for practice; designers read the page from screenshots and say what to change' },
  ],
}

const T = '/home/user/smaltfl/tools/three-jobs'
const S = (args && args.scratch) || '/tmp/three-jobs-scratch'
const SHOTS = `${S}/looks/base`
const BRAND = `${S}/brand/smalt-brand`
const MODEL = (args && args.model) || null
const withModel = (o) => (MODEL ? Object.assign({ model: MODEL }, o) : o)

const OWNER = `THE OWNER'S WORDS (2026-11-30; they own the product, are a data engineer, and look at it in the DARK scheme). They had just seen the overview page rebuilt as "a calendar at the left, one panel at the right about the selected day, the two joined by a line":
"Before I dive too deep into the content, can we do a pass on like the general look and feel, like the box that connects the day and the calendar, like with the line over to the other section, feels really wonky with like the three little prongs. I think we could do some research on a better way of showing that visual. I get what you're trying to do with like the arrow that goes into the calendar, and it's a little hard, but I think we could do a better job there. Also, like the length of the sidebar is not the same length as the calendar, which kind of feels fine. I just feel like it's very generic and not like something that is like exciting to look at. So from like a color point of view and like design, like generate excitement. I get it's kind of hard to be excited about data engineering, but at least like make it look and feel like a really polished, well thought out modern app design. Again I think we are going in the right direction just needs some more tweaking to make it look even better."
Read it as three asks: (1) a better way to show that the selected day and the panel are one thing than a thin line with three right-angle turns that ends in a chevron (which with the line reads as a three-pronged arrow); (2) colour and design that generate excitement: a polished, well-thought-out modern app, not a generic grey one; (3) composition that looks meant (the panel and the calendar end at different heights). The page's STRUCTURE and CONTENT are approved ("going in the right direction"): this pass is look and feel.`

const PAGE = `THE PAGE. The landing page ("Overview") of a working prototype of smaltfl, a data-pipeline product, on a demo estate called Larkspur (a bank's control data: twenty daily files from four flows are checked, joined and published as forty outputs; when a check fails the day is PAUSED and someone must DECIDE what readers get). At the left a month calendar: an ordinary day is a numeral over a strip of ticks (a tick a file); a day that needed someone is a raised tile with a glyph; today's paused cell has a rose wash. At the right ONE panel about the selected day: two tabs in its head (the day, in the cell's words; the month), the day's state, a two-tone headline, what readers see, Why (the file, its flow, a picture of the day against its usual), What waits (forty squares, eleven ringed), the recommendation, one filled button (Decide). Today the two are joined by: a ring on the selected cell, a 2 px line in the same colour from the ring's foot along the foot of its week, up the gutter and into the panel's head, ending in a chevron notch, and the tab that repeats the cell.
Screenshots of the page as it is (PNG, open them with the Read tool; 1440x900 unless the name says otherwise): ${SHOTS}/ov-paused-dark.png and ov-paused-light.png (the paused morning), ov-past-dark.png and ov-past-light.png (a decided day selected: the line leaves from another week), ov-quiet-dark.png and ov-quiet-light.png (a quiet morning: the panel shows the month, with the score), ov-young-dark.png (a young month, with the month before under it), ov-timeline-dark.png (the month as files by days), ov-hover-dark.png (a day pointed at), ov-1180-dark.png, ov-phone-dark.png and ov-phone-light.png (390x844), ov-decided-dark.png (after the decision), and three other screens for context: pipeline-dark.png, decide-dark.png, outputs-dark.png, status-light.png.
You may also drive the page yourself: cd ${T} && node scripts/walk.cjs --scenario today-empty --scheme dark --out <a folder in ${S}/looks/<your id>> shot:NAME "click:[data-act=day][data-day='2024-03-11']" shot:NAME2 (its head comment lists every step). Scenarios: today-empty (paused), today-mislabel, today-shift (young month), today-rule (quiet), month-end.
Its tokens are ${T}/app/css/tokens.css; its look is described in ${T}/DIRECTION.md sections 5 and 6; what was fixed before this pass is ${T}/BRIEF.md section 2 (colour by role, about nine tenths of the screen neutral, no gradients of hue, Geist only): the owner's new words reopen colour, surface, type and motion. What stays fixed whatever is proposed: every status has a glyph and a word (never colour alone); text contrast 4.5:1, marks and controls 3:1; one colour means "waits now" and nothing else; one filled primary action a screen; plain words; light and dark both designed; nothing loops.`

const BRANDED = `THE BRAND. smaltfl belongs to the smalt family, whose brand kit is cloned at ${BRAND} (read BRAND.md: "The name", "Colour — Kiln", "Type", "Iconography", "Colour by layer", "smaltfl"; tokens/tokens.css; logos/smaltfl/README.md and its SVGs). In short: smalt is the cobalt-glass pigment #003399, ground into powder (finer grinds read paler: the scale smalt-900 #001F66, 700 #003399, 500 #2F5BB7, 300 #7B97D4, 200 #9DB4F5, 100 #D6E0F3). The palette is "Kiln": smalt on neutral graphite (dark ground #14171F, never pure black), with kiln orange (#E5622F, #FF8A5C on dark) for commit and focus accents, a fill only. smaltfl is a "user tool", whose layer colour is deep cerulean (#0E7FAE; text #0B6A91; #5CBDE8 on dark): the family says layer colours are for a product's own mark, wordmark and accents, not for status or links. Type: Geist for headings and body, Geist Mono for code, and Martian Mono (the brand face) for the wordmark, eyebrows, breadcrumbs and labels, short strings only. smaltfl's mark is the Twin: two waves in step (smalt) and a chip where they arrive (cerulean). In the family's icons a chip (a small rounded bar) "marks the one detail that matters: the cursor, a dot, the current item". The prototype so far uses smalt for actions, grey for nearly everything else, and none of cerulean, kiln, Martian Mono, the wave or the chip.`

const LIMITS = `HOW TO RESEARCH HERE. This machine can search the web (WebSearch; load it with ToolSearch "select:WebSearch" if it is not in your tools) but CANNOT open pages: a result's title, address and quoted extract are all you get. So: search well (about 15 to 25 searches, varied wording, named products and named guidance), and for every finding say whether it rests on a search result's own words ("search-extract") or on what you already know ("knowledge"). Do not invent quotations or addresses. Never put the owner's name, the product's name or anything else from this brief into a search.`

const TASKS = {
  r1: { kind: 'research', label: 'research:the-join',
    task: `YOUR QUESTION: what is the best way to show that ONE selected cell of a calendar (or grid, map or chart) and a detail panel beside it are the same thing, and why does a thin multi-elbow connector with an arrowhead read as wonky? Cover, with named products and published guidance:
(a) How calendar and scheduling products bind a selected day to its detail (the iPhone's and iPad's month views, Google Calendar's popovers, Fantastical, Notion Calendar, Amie, Outlook): the selected state on the cell, a title that repeats it, a popover with a tail, a list under the month.
(b) Popovers, callouts and tails: what Apple's, Material's, Fluent's and Carbon's guidance says about the arrow or tail that points from a surface to its anchor (size, shape, when to drop it).
(c) Leader lines and callouts in cartography, technical illustration and data-visualisation annotation: what makes a leader line read as clean (short, straight or one bend, a constant angle, no arrowhead, an anchor dot, never crossing data), "swoopy" curved annotation arrows and when they are liked or mocked, d3-annotation's connector types.
(d) Visualisation research on linking views: brushing and linking (a shared highlight instead of lines), "context-preserving visual links" (lines routed around what matters), overview-plus-detail interfaces and the field-of-view box, zoom lenses and inset connectors (the trapezoid that says "this is that, magnified").
(e) Motion as the join: shared-element or container-transform transitions (Material motion, the View Transitions API, Apple's zoom transitions and matched geometry), research on animated transitions and object constancy (Heer and Robertson).
(f) Focus by dimming: spotlight and focus-plus-context, where everything but the selection steps back.
(g) Node editors and flow canvases (edges with ports, bezier curves): what makes an edge look good, since this product's own Pipeline view draws paths.
Then say, for THIS page (a selected day anywhere in a five-week grid, a panel at the right whose head names the day; also a timeline mode where a day is a column), which treatments are worth building, most promising first: for each, what is drawn, how it behaves when the selection is in the first week, the last week, a Monday, a Sunday, the month before; what it costs; what could go wrong. Include treatments with NO line at all. The brand's own vocabulary (a wave that arrives at a chip; the chip marks the current item) is available.` },
  r2: { kind: 'research', label: 'research:the-look',
    task: `YOUR QUESTION: what makes a product interface read as designed, polished and exciting rather than generic, in 2024 to 2026, for a tool that engineers keep open (and often in a dark scheme), and how is that done without weakening the signals such a tool exists to give? Cover, with named products and published guidance:
(a) What the best-regarded product interfaces do with colour, surface and light: Linear (its 2024 and 2025 redesigns, themes built in LCH), Vercel's Geist system, Stripe's dashboard and colour system, Raycast, Arc, Notion Calendar, Amie, Superhuman, Attio, and data tools with a strong look (Hex, Dagster, Prefect, Tinybird, Supabase, Railway, Grafana's dark theme, PostHog). What is distinctive in each: tinted neutrals, a brand hue in the surfaces, gradients and glows, glass and blur, borders with an inner highlight, grain.
(b) Platform directions: Material 3 Expressive (2025) and the research Google published with it (what bolder colour, shape and motion did for speed and for how an interface is felt), Apple's Liquid Glass (2025) and its materials, Fluent 2's materials (Mica, Acrylic).
(c) The craft literature: Refactoring UI (greys tinted toward the brand, hierarchy by colour and weight, two-part shadows, "don't use grey text on coloured backgrounds"), OKLCH and perceptual palettes, chroma budgets, the 60-30-10 habit, wide-gamut (P3) accents, dark-scheme rules (never pure black, elevation as lighter surfaces, desaturated accents, contrast in APCA and WCAG).
(d) Typography that gives character: a display or mono voice beside a text face, tabular numerals, tight tracking on large sizes, optical sizes, how a brand's mono face is used for labels and dates.
(e) Motion and micro-interaction that read as quality (springs, 150 to 300 ms, shared elements, a path that draws once), and what reads as cheap.
(f) The evidence on feeling: the aesthetic-usability effect (Kurosu and Kashimura; Tractinsky), Norman's visceral level, and its limits.
(g) The opposing discipline for monitoring screens: high-performance HMI (ISA-101: grey grounds, colour only for the abnormal), alarm fatigue, why dashboards turned grey; and how products add vibrancy without eroding alarm salience (a different hue family and lower chroma for brand and data, the alert hue unique, the highest contrast kept for what is wrong).
(h) Colour for data marks (a single-hue sequential family for quantities, categorical hues only for entities), so that a calendar of small marks can carry colour with meaning.
(i) The tells of a generic interface (name them concretely: equal-weight grey cards with 1 px borders, one type size, a default radius, flat charts, a brand that appears only in a logo), and the antidotes.
Then say, for THIS page and brand, the eight moves most likely to change the owner's reaction, the biggest effect first, each with what exactly to do (roles and hex values where colour is concerned, for dark and for light), why it should work, and its risk; and the three things NOT to do.` },
  c1: { kind: 'critique', label: 'critique:brand-and-colour',
    task: `YOUR LENS: you are a brand and visual designer who has shipped product interfaces people call beautiful. Open the screenshots (dark first: it is what the owner sees) and the brand kit. Say, as a designer would to a colleague: your five-second read; every concrete TELL that makes the page generic (where on the page, measured where you can: how much of the screen has any chroma, how many distinct surface tones, how many type sizes carry the page, where the brand appears); what must be kept; then your proposal: a colour system with JOBS (which hue means what: act and select, data, each state, the brand's accent; hex for dark and light, checked for contrast; where gradients, glow or tint may live and where never), the surfaces and depth (grounds, raised, floating; borders; shadows; any material such as glass or grain), the type (where Martian Mono speaks, how large the page's one hero may be, numerals), the calendar's marks (what a tick, a raised day, today and the selected day look like), the frame (the rail, the bars), and motion. Be specific enough that a builder could write the stylesheet from it. Also say what would make it gaudy.` },
  c2: { kind: 'critique', label: 'critique:join-and-composition',
    task: `YOUR LENS: you are an interaction and visual designer who cares about geometry: alignment, how shapes meet, what is attached to what. Open the screenshots (dark first). Diagnose the join exactly: draw its path in words with the pixel positions you can read, say what makes it wonky (count the turns, the weights, the colours it shares with other things, what the chevron does), and what it gets right. Then propose THREE different ways to show that the selected day and the panel are one thing, most promising first, at least one with no line at all and at least one using the brand's wave and chip: for each, exactly what is drawn (as an ASCII sketch and in numbers: widths, radii, where it starts and ends), how it behaves for a day in the first week, the last week, a Monday, a Sunday, a day of the month before (the young-month layout), the timeline mode, a 1180 window and a phone, what moves when the selection changes (and for how long), and what could go wrong. Then the COMPOSITION: where edges fail to line up (the panel's foot and the calendar's foot, the head rows, the gutters), what the bottom fifth of a 900 px window holds, how the two columns should share a height, and what you would change in spacing, radii and alignment so the page looks composed rather than assembled. Numbers, not adjectives.` },
}

const RESEARCH_SCHEMA = {
  type: 'object',
  properties: {
    findings: { type: 'array', items: { type: 'object', properties: {
      claim: { type: 'string', description: 'one finding, in a sentence or two, concrete enough to act on' },
      source: { type: 'string', description: 'who says or does it' },
      url: { type: 'string' },
      basis: { type: 'string', description: 'search-extract (what a search result quoted), or knowledge (your own, unverified here)' },
    }, required: ['claim', 'source', 'basis'] } },
    rules: { type: 'array', items: { type: 'string' }, description: 'what follows for THIS page, each a rule that could be checked on a screenshot, with the finding it rests on' },
    moves: { type: 'array', items: { type: 'object', properties: { move: { type: 'string' }, how: { type: 'string' }, why: { type: 'string' }, risk: { type: 'string' } }, required: ['move', 'how', 'why', 'risk'] }, description: 'what to build, the most promising first' },
    avoid: { type: 'array', items: { type: 'string' } },
    unsearched: { type: 'array', items: { type: 'string' }, description: 'what you meant to look up and could not' },
  },
  required: ['findings', 'rules', 'moves', 'avoid', 'unsearched'],
}

const CRITIQUE_SCHEMA = {
  type: 'object',
  properties: {
    fiveSeconds: { type: 'string', description: 'what you see and feel in five seconds on the dark paused morning' },
    tells: { type: 'array', items: { type: 'object', properties: { what: { type: 'string' }, where: { type: 'string' }, why: { type: 'string' } }, required: ['what', 'where', 'why'] }, description: 'each concrete thing that makes it generic or wonky, the most harmful first, measured where possible' },
    keep: { type: 'array', items: { type: 'string' } },
    proposal: { type: 'string', description: 'your proposal in full, organised under short headings, specific enough to build from (hex values, pixel sizes, sketches)' },
    moves: { type: 'array', items: { type: 'object', properties: { move: { type: 'string' }, how: { type: 'string' }, why: { type: 'string' }, risk: { type: 'string' } }, required: ['move', 'how', 'why', 'risk'] }, description: 'the changes ranked by effect on the owner\'s reaction' },
    gaudy: { type: 'array', items: { type: 'string' }, description: 'what would overdo it' },
  },
  required: ['fiveSeconds', 'tells', 'keep', 'proposal', 'moves', 'gaudy'],
}

const researchPrompt = (t) => `You are a design researcher. Answer one question from published practice, for a team about to redo the look of one page.

${OWNER}

${PAGE}

${BRANDED}

${LIMITS}

${t.task}

Return findings (each with its source and basis), the rules that follow for this page, the moves to build (most promising first), what to avoid, and what you could not look up. Plain words; no praise; nothing you cannot stand behind.`

const critiquePrompt = (t) => `You are a senior designer asked for an independent read of one page before it is redone. You have not seen anyone else's opinion.

${OWNER}

${PAGE}

${BRANDED}

${t.task}

Look at the screenshots themselves (Read each PNG you speak about), in dark first. You may drive the page to see states the screenshots lack. Change no file of the project; scratch files go in ${S}/looks/study/. Return your read in the fields asked. Plain words; numbers where you can; nothing vague.`

const ids = (args && args.ids) || Object.keys(TASKS)
phase('Study')
const results = await parallel(ids.map((id) => () => {
  const t = TASKS[id]
  const research = t.kind === 'research'
  return agent(research ? researchPrompt(t) : critiquePrompt(t), withModel({ label: t.label, phase: 'Study', schema: research ? RESEARCH_SCHEMA : CRITIQUE_SCHEMA })).then((r) => ({ id, kind: t.kind, label: t.label, result: r }))
}))
return results.filter(Boolean)
