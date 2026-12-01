export const meta = {
  name: 'look-synthesis',
  description: 'Combine what the panel chose from the five looks, the five joins and the composition into two versions on the real page, have a second panel pick one, and finish it from their findings',
  phases: [
    { title: 'Combine', detail: 'two designers each build the whole recipe, one bolder and bluer, one more restrained' },
    { title: 'Judge', detail: 'four lenses on the two, against the page as it stood and against the best first-round entries' },
    { title: 'Finish', detail: 'one designer takes the chosen version and fixes what the panel found' },
  ],
}

// Pass { scratch: '<the session's scratchpad>', model: 'opus' } in args.

const T = '/home/user/smaltfl/tools/three-jobs'
const S = (args && args.scratch) || '/tmp/three-jobs-scratch'
const BRAND = `${S}/brand/smalt-brand`
const MODEL = (args && args.model) || null
const withModel = (o) => (MODEL ? Object.assign({ model: MODEL }, o) : o)

const OWNER = `THE OWNER'S WORDS (2026-11-30; they own the product, are a data engineer, and look at it in the DARK scheme), about the overview page as it stood:
"Before I dive too deep into the content, can we do a pass on like the general look and feel, like the box that connects the day and the calendar, like with the line over to the other section, feels really wonky with like the three little prongs. I think we could do some research on a better way of showing that visual. I get what you're trying to do with like the arrow that goes into the calendar, and it's a little hard, but I think we could do a better job there. Also, like the length of the sidebar is not the same length as the calendar, which kind of feels fine. I just feel like it's very generic and not like something that is like exciting to look at. So from like a color point of view and like design, like generate excitement. I get it's kind of hard to be excited about data engineering, but at least like make it look and feel like a really polished, well thought out modern app design. Again I think we are going in the right direction just needs some more tweaking to make it look even better."
Earlier they called plain sketches "too simple and blocky" and "not a modern UI I want to utilize". The page's structure and content are approved; this round is look and feel.`

const SO_FAR = `WHAT HAS HAPPENED. Two researchers and two designers studied the page (${S}/looks/study.md). Eleven designers then each built one thing on the real page, in ${T}/app/looks/<id>/ (look.css and look.js, opened as index.html?look=<id>): five LOOKS (kiln, glass, instrument, daylight, editorial), five JOINS between the selected day and its panel (join-beak, join-lens, join-chip, join-crest, join-tether), and the COMPOSITION (compose). Their own notes are ${S}/looks/built.md; their pictures are ${S}/looks/<id>/shots/ (the page as it stood: ${S}/looks/base/). A panel of eight judged them, each through one lens: ${S}/looks/judged.md. READ judged.md WHOLE before you start: it is the most useful thing you have, and it names what to take from each entry and every defect to avoid.
The panel's verdict in one paragraph: no entry is good enough alone. Kiln, instrument and editorial are careful and on brand but a viewer cannot tell them from the old page at a glance ("what did you change?"); glass has the best material but is timid; daylight is the only one seen as changed (a blue dark, colour fields) and is heavy, repeats the date, and leaves the brand's graphite. Three looks weakened the rose of the day that waits, which the old page had right. On the join: band and beak won on geometry and on every case driven, the lens won the owner's eye (the day shown again in the panel's head), the chip is too little, the crest reads as a rendering fault, the line stays a line.`

const RECIPE = `THE RECIPE. The lead has decided it from the panel's verdicts; where judges disagreed the choice is made here. Build it; do not reopen it. Lift code freely from the entries' folders (say what you took from where).

1. COLOUR HAS JOBS. Smalt = do this: the one filled button, links. Deep cerulean = where you are: the selected day, the current place in the rail, the active tab, the chip (dark #5CBDE8; light #0B6A91 for text, #0E7FAE for marks). Rose = waits now, and nothing else; it must be the most saturated thing on the paused morning and the first thing seen. Amber and green = state marks only: a bare glyph and a tick, never a chip or a field. Kiln = the keyboard's focus ring in dark (#FF8A5C) and nothing else; in light the focus ring is smalt-700 #003399, as the brand kit says; either holds 3:1 on every ground it can land on, the rose field included. Smalt grind (one hue by lightness, quiet) = data that counts: ticks, squares, the usual range in a picture, the score's line. A decided mark is ink.
2. THE JOIN: no line. (a) The selected cell is held in cerulean CORNER BRACKETS (instrument's device: about 10 px arms, 2 px thick, standing 2 px outside the tile on whole pixels at 1x and 2x, also around the rose cell, never on it). One selection device: no second ring, no bar inside the cell. (b) The selected week sits on a soft BAND (join-beak's: a surface, not a stroke; about 8 to 10 per cent in dark; from the week's first day of the month to the calendar's edge facing the panel; its radius nesting with the tiles'). (c) The panel's edge grows a BEAK level with that week (join-beak's geometry: one outline with the panel, concave fillets, a rounded tip, no seam), made to read at the first glance: about 16 px deep, its two outer edges in cerulean, carrying the panel's shadow. (d) The panel's head is a MASTHEAD that shows the day again (editorial's): the Day tab itself becomes the date block, the day's numeral at 32 with the cerulean chip beside it and the weekday, month and "Today" (or "waiting 5 days") in Martian Mono beside that; the date is said ONCE in the head; the Month tab a mono label on the same baseline; the state at the right. Keep every hook and id of the tabs. (e) In the timeline the selected day is a column band (join-chip's ringed strip, kept clear of the "Going on" labels) and the beak points at the row where the day's mark sits. (f) Motion: brackets, band and beak move as one, about 200 ms on the tokens' ease, the panel's cross-fade landing with them; nothing moves on load, resize or font load; reduced motion jumps.
3. THE COMPOSITION (compose's, with its fixes): the calendar and the panel are two cards on one ground, with one top line and one foot in every state at 1440x900 and 1180x820; the month's head row and the panel's masthead on one centre line; the panel's head and a FOOT stay while its middle scrolls if it must; the foot holds the recommendation and the one filled button while a day waits (a quiet link on other days), always in the same place; nothing the reader needs ever sits under a fade on the paused morning or the quiet one; rows of the calendar take the height there is but never look empty (cap them near 120 px and let both columns end together above the window's foot if need be). Radii nest. The day so far stays folded to its latest step (the walkthrough scripts press it open).
4. THE PANEL WHILE A DAY WAITS: a rose state BAND behind the masthead row only (about 64 to 80 px, alpha only, with a 2 px rose rule on the panel's top edge), not a slab; no coloured field on any other day (a calm day's head is the panel's own surface). The Paused pill measured for contrast on the band. The headline: its first tone at 32 with tight tracking, its second at 24, two lines at most at 1440 for every scenario (test today-mislabel and month-end, whose words are long); smaller steps at 1180 and on the phone.
5. THE MONTH'S HEAD: where a day waits, the count that names it ("Wed Mar 27 waits") is a rose pill with its pause glyph, leading the line (daylight's).
6. THE CALENDAR: quiet days lie flat on the field (numeral and ticks, no tile); only a day that needed someone is a raised tile, lit from above (a 1 px lit top edge in dark); the amber triangle and the ticked box are bare glyphs. Ticks in the smalt grind, quiet; the file that was off in its state's colour; the tick that waits now is lit (a small glow: the only glow on the calendar). THE ROSE CELL IS ROSE: its field is daylight's value (dark #511F31, light #FFE4ED, about oklch .32 .078 0), with a rose edge and glass's soft inner glow, at least 20 delta-E from a raised tile (compute it; three first-round looks let it drift to mauve or grey). "Today" in rose on it, in cerulean on a today that does not wait. Weekday heads in Martian Mono.
7. THE ONE BUTTON: Decide is a true filled smalt button with white text in BOTH schemes (in dark not the pale periwinkle it has been: a saturated smalt between #2F5BB7 and #3D6BDD that holds 4.5:1 with white and still reads as the brightest thing a hand can press), about 40 px tall, with a soft smalt shadow. Links stay the lighter smalt in dark.
8. TYPE: Martian Mono (uppercase, about 11 px, +0.06em) for eyebrows (Why, What waits, Today so far, Needed a decision in March), weekday heads, the masthead's labels, the rail's headings and the date in the top bar: short labels only, and at EVERY width (two first-round looks dropped it under 1040 px: fit it, do not drop it). Geist Mono, tabular, for times, counts in a picture's axis and the score. Geist for everything else.
9. THE FRAME: the Twin mark in the rail's head (the brand kit's own paths, not redrawn); the current place marked by a cerulean chip; one brand light, cobalt, behind the rail and the frame (alpha of one hue; never under text that is read, never behind a status); the rail a darker pane.
10. EVERY SCREEN: the tokens reach every screen, so every screen must be looked at and put right from this same folder: the decision sheet (its selected option is "where you are": cerulean, not the action wash; its filled button as 7), the pipeline (its selected node; the rose path stays rose), outputs, Search or ask, the status page (its strip of days: a decided day stays ink, a paused one rose, a quiet one the grind and never so pale that the states vanish), the new-flow builder. The first round stopped at the landing page's edge and the panel marked it down for that.
What holds whatever you do: no word or number changed, added or typed by you; every hook (data-act) and scripted class stays (the head comment of ${T}/app/js/views/home.js lists them; eleven recorded walkthroughs press and ring them: .ov-headline, .ov-say, .ov-lead, .ov-fact, .ov-mline, .ov-sofar, [data-part=why], [data-act=decide], see-why, story-steps, side-day, side-month, note, score, day, count...); never colour alone; text 4.5:1, marks 3:1 (compute); one filled button a screen; type sizes on 12, 13, 15, 17, 20, 24, 32 (10 and 11 in a drawing and for Martian Mono labels), weights 400, 500, 600; nothing loops; works at 1440x900, 1180x820, 820x1180 and 390x844 with nothing scrolling sideways and no page error; dark is the hero and light is as finished.`

const HARNESS = (id) => `HOW YOU BUILD. You write ONLY ${T}/app/looks/${id}/ (look.css and look.js; scratch files in ${S}/looks/${id}/). The page loads them when opened as index.html?look=${id} (data-look="${id}" on <html>; your sheet after all of the app's; your script before the frame starts). In look.css light is the base and dark is written twice with the same values (@media (prefers-color-scheme: dark) { :root[data-look="${id}"]:not([data-theme="light"]) { ... } } and :root[data-look="${id}"][data-theme="dark"] { ... }); @import lines (Martian Mono from Google Fonts) come first. Tokens first, parts after. In look.js, window.OverviewBinding = { place(ctx) { ... } } replaces the page's own line: it is called after every draw, selection, face change, resize and font load, so it must be idempotent and must re-create what the page threw away; ctx is { on, animate, stage, slot, cell, panel, head, tab, face, mode, stacked, day, month, root } (the comment at placeLine in ${T}/app/js/views/home.js says what each is). The panel's head is redrawn on every selection.
Pictures, the same set for every look: cd ${T} && node scripts/look-shots.cjs ${id} ${S}/looks/${id}/shots (it flags anything past the window's edge and any page error). Anything else: node scripts/walk.cjs --page "index.html?look=${id}" --scenario today-empty --scheme dark --out ${S}/looks/${id}/try shot:a "click:[data-act=day][data-day='2024-03-11']" wait:500 shot:b (its head lists the steps; clip:NAME=SELECTOR with --scale 2 for close-ups; --reduced; scenarios today-empty, today-mislabel, today-shift, today-rule, month-end, new-catalogue).
WORK IN ROUNDS, four at least: build; take the pictures; OPEN them (Read) and look hard, dark first; write down what the panel would send back; fix; again. Close-ups at 2x of the selected cell, the beak, the masthead, the foot. Drive the cases the join's tester drove: Mar 1, 4, 10, 11, 20, 27; today-shift with a February day; month-end; the timeline; the Month tab and back; 1180; a resize; the keyboard (arrow keys, Enter, the focus ring on a day, on the rose cell and on the button); after the decision (click Decide, press Control+Enter).
Before you return, rehearse two recorded walkthroughs against your look to be sure no hook broke: cd ${T} && VX_NOVIDEO=1 VX_LOOK=${id} node scripts/journeys/b1.cjs and the same for b2.cjs (each must end "no page errors"; VX_LOOK opens the page with your look).`

const VARIANTS = {
  night: { label: 'combine:night', title: 'Night: the bolder one',
    how: `YOUR VERSION IS THE BOLDER ONE, on daylight's ground. The dark scheme is a BLUE dark drawn from the smalt scale (smalt-900 #001F66 in the grounds), deep and rich, with glass's cobalt light behind the rail and frame and a trace of it reaching the calendar's field, so the rail, the frame, the calendar and the panel are four depths of one blue material and not one flat navy (the owner's-eye judge: "navy everywhere risks reading as generic dark-navy SaaS": give it depth). The calendar is one rounded field; raised days are soft tiles, lit from above; radii one step up (8, 12, 18), every nested radius agreeing. The rose band on the masthead is a real field of colour (still only that row). The light scheme is daylight's, the best light page of the first round: a pale smalt-tinted ground, white cards, the pink band. Push it until someone opening the page says "that is different, and I like it", and stop before it shouts: an engineer keeps this open all day.` },
  graphite: { label: 'combine:graphite', title: 'Graphite: the restrained one',
    how: `YOUR VERSION IS THE RESTRAINED ONE, on the brand kit's graphite. The dark scheme is Kiln's graphite with a clear trace of smalt (a ladder from about #0E1118 up; never black), razor hairlines, kiln's flat lit tiles, and ONE brand light, cobalt, confined to the rail and the frame. Colour stays rare, so that the rose cell is the one lit thing on the board (instrument's lamps: calm ticks dim, the file that waits lit) and the cerulean brackets, the beak and the chip are the only other colour on a quiet morning. Radii crisp (6, 10, 14). The rose band on the masthead is a wash that fades, under its 2 px rule. The excitement has to come from precision, type, light and the one confident button, and it must still be visibly a different page from the old one at five seconds (the first round's restrained looks failed exactly there: "what did you change?"). The light scheme: paper with a trace of smalt, ink hairlines, the same precision.` },
}

const BUILT_SCHEMA = {
  type: 'object',
  properties: {
    concept: { type: 'string' },
    colours: { type: 'string', description: 'every colour and its job, dark and light values' },
    took: { type: 'array', items: { type: 'string' }, description: 'what you lifted from which entry' },
    recipe: { type: 'array', items: { type: 'string' }, description: 'each numbered point of the recipe: done, how; or not done, why' },
    cases: { type: 'string', description: 'the cases you drove and what you saw' },
    contrast: { type: 'string', description: 'your contrast table and the rose cell\'s delta-E from a raised tile, dark and light' },
    screens: { type: 'string', description: 'what you checked and put right off the landing page' },
    walkthroughs: { type: 'string', description: 'the two rehearsals\' last lines' },
    weak: { type: 'array', items: { type: 'string' } },
    needs: { type: 'array', items: { type: 'string' }, description: 'what should move into the shared code when this look is built in' },
    shots: { type: 'string' },
    rounds: { type: 'number' },
  },
  required: ['concept', 'colours', 'took', 'recipe', 'cases', 'contrast', 'screens', 'walkthroughs', 'weak', 'needs', 'shots', 'rounds'],
}

const buildPrompt = (id, t) => `You are a senior product designer who writes the CSS and the JS, chosen to build the version of this page that ships. Two of you build the same recipe with a different temperament; a panel picks one. Yours is "${t.title}".

${OWNER}

${SO_FAR}

${RECIPE}

${t.how}

${HARNESS(id)}

RETURN: the concept in a paragraph a non-designer follows; the colours and their jobs; what you took from which entry; the recipe point by point (done and how, or not and why); the cases you drove; the contrast table with the rose cell's delta-E; what you put right on the other screens; the walkthrough rehearsals' last lines; what is still weak; what should move into shared code; your pictures' folder; how many rounds. No git, no installs, nothing outside your two folders.`

const LENSES = {
  owner: `You are the owner's eyes. They said "really wonky" of the old join and "very generic, not exciting" of the page, and asked for "a really polished, well thought out modern app design". Opening each version in dark: is it "yes, THAT"? Is the wonky thing gone and is what replaced it better? Could they keep it open all day? Your lens score is the owner's reaction.`,
  craft: `You are a senior visual and interaction designer. Judge hierarchy, the colour system, type, spacing, depth, how shapes meet (take close-ups at --scale 2 of the selected cell and its brackets, the beak, the masthead, the foot with its button), the motion (drive a change of day; freeze it mid-flight by script if stills cannot show it), and whether the two columns share a top and a foot in every state. Name every place where it is unfinished. Your lens score is craft.`,
  signal: `You design monitoring screens. On the paused morning, is what waits the first thing seen, and is the rose cell truly rose (measure its pixels: hue, and delta-E from a raised tile, also under simulated protanopia and deuteranopia)? Can selection be taken for action or for a state? Is amber clear of kiln? Is colour rare enough on the quiet morning to mean something? Check contrast yourself from each version's look.css, dark and light, including the focus ring on every ground. Your lens score is signals intact.`,
  holds: `You check that a look holds everywhere before it ships, and you try to break the join. Go through every picture of each version's set, both schemes, the phone, 1180, and drive: Mar 1, 4, 10, 11, 20, 27 in today-empty; today-shift with a February day; today-mislabel; month-end; the timeline with three days; the Month tab and back; a resize 1440 to 1180 to 1440; arrow keys and Enter; after the decision; --reduced; then the other screens (pipeline, the decision sheet in both schemes, outputs, Search or ask, the status page, the new-flow builder: #new-catalogue). List every defect with its picture. Your lens score is holds everywhere.`,
}

const JUDGE_SCHEMA = {
  type: 'object',
  properties: {
    versions: { type: 'array', items: { type: 'object', properties: {
      id: { type: 'string' },
      fiveSeconds: { type: 'string' },
      lens: { type: 'number', description: '0 to 10' },
      overall: { type: 'number', description: 'would you ship it as it is, 0 to 10' },
      best: { type: 'array', items: { type: 'string' } },
      fixes: { type: 'array', items: { type: 'string' }, description: 'what must be fixed before it ships, the most harmful first, each with the picture where it shows and what to do' },
      dealBreakers: { type: 'array', items: { type: 'string' } },
    }, required: ['id', 'fiveSeconds', 'lens', 'overall', 'best', 'fixes', 'dealBreakers'] } },
    pick: { type: 'string', description: 'the id of the version you would ship: night or graphite' },
    graft: { type: 'array', items: { type: 'string' }, description: 'what the chosen version should take from the other' },
    versusBase: { type: 'string', description: 'against the page as it stood and against the best first-round entry: better, by how much, and what the owner will say' },
  },
  required: ['versions', 'pick', 'graft', 'versusBase'],
}

const judgePrompt = (id, lens) => `You are one of a panel of four judging TWO versions of one page, built by two designers from the same recipe: "night" (the bolder one, a blue dark) and "graphite" (the restrained one, the brand kit's graphite). One of them ships tonight. You judge alone, through one lens. Be exact and hard; say plainly if neither is good enough, and what would make it so.

${OWNER}

THE PAGE: the landing page ("Overview") of a working prototype of smaltfl (data pipelines; a day whose checks fail is PAUSED and someone must DECIDE what readers get): a month calendar at the left, one panel about the selected day at the right. The brand kit is at ${BRAND} (BRAND.md). What holds whatever the look: every status has a glyph and a word; text 4.5:1, marks 3:1; ONE colour means "waits now" (rose) and it is the first thing seen on the paused morning; one filled primary action; nothing loops.

THE RECIPE both were given (so you can hold them to it):
${RECIPE}

YOUR LENS. ${lens}

THE PICTURES. ${S}/looks/night/shots/ and ${S}/looks/graphite/shots/ hold the same set (1440x900 unless named): ov-paused-dark/light, ov-past-dark/light, ov-quiet-dark/light, ov-young-dark, ov-timeline-dark, ov-hover-dark, ov-decided-dark, ov-1180-dark, ov-phone-dark/light, pipeline-dark, decide-dark/light, outputs-dark, ask-dark, status-light. The page as it stood: ${S}/looks/base/. The first round's most-liked entries, for comparison: ${S}/looks/daylight/shots/ and ${S}/looks/glass/shots/. Open pictures with the Read tool. Drive either version yourself for anything a still cannot show:
  cd ${T} && node scripts/walk.cjs --page "index.html?look=night" --scenario today-empty --scheme dark --out ${S}/looks/judge2/${id} shot:a "click:[data-act=day][data-day='2024-03-05']" wait:500 shot:b
(the script's head lists the steps). Change no file of the project.
First open ov-paused-dark.png of both (and of the base) and write your five-second read of each. Then the sets, then drive. Score each twice (your lens; would I ship it as it is), list what must be fixed in each before it ships (with the picture and what to do), pick one, and say what it should take from the other.`

const finishPrompt = (pick, other, verdicts) => `You are a senior product designer who writes the CSS and the JS. A panel of four has just chosen the version of this page that ships tonight: "${pick}", built in ${T}/app/looks/${pick}/ (look.css, look.js). You did not build it. Take it over and make it as good as it can be: apply the panel's fixes, take what they asked from the other version (${T}/app/looks/${other}/), and leave nothing they would send back.

${OWNER}

${SO_FAR}

${RECIPE}

THE PANEL ON THE TWO VERSIONS (four judges, one lens each; "fixes" are in each judge's order of harm):
${verdicts}

Work through EVERY fix and every deal-breaker named for "${pick}", and every graft the judges asked for. Where two judges ask for opposite things, choose what serves the owner's words and the rule that rose is seen first, and say what you chose. Do not start a new design: finish this one.

${HARNESS(pick)}
(You write into app/looks/${pick}/ and ${S}/looks/${pick}/; take the final standard set into ${S}/looks/${pick}/final so the first set stays for comparison. Rehearse b1 and b2 again at the end, and c2 as well.)

RETURN: each fix and graft with what you did (or why not); what else you changed; what is still weak; what should move into shared code when the look is built in; the folder of the final pictures.`

const FINISH_SCHEMA = {
  type: 'object',
  properties: {
    fixes: { type: 'array', items: { type: 'object', properties: { fix: { type: 'string' }, did: { type: 'string' } }, required: ['fix', 'did'] } },
    beyond: { type: 'array', items: { type: 'string' } },
    weak: { type: 'array', items: { type: 'string' } },
    needs: { type: 'array', items: { type: 'string' } },
    walkthroughs: { type: 'string' },
    shots: { type: 'string' },
  },
  required: ['fixes', 'beyond', 'weak', 'needs', 'walkthroughs', 'shots'],
}

phase('Combine')
const built = await parallel(Object.keys(VARIANTS).map((id) => () =>
  agent(buildPrompt(id, VARIANTS[id]), withModel({ label: VARIANTS[id].label, phase: 'Combine', schema: BUILT_SCHEMA })).then((r) => ({ id, result: r }))))

phase('Judge')
const judged = (await parallel(Object.keys(LENSES).map((id) => () =>
  agent(judgePrompt(id, LENSES[id]), withModel({ label: 'judge2:' + id, phase: 'Judge', schema: JUDGE_SCHEMA })).then((r) => ({ id, result: r }))))).filter(Boolean)

const votes = {}
for (const j of judged) { const p = j.result && j.result.pick; if (p === 'night' || p === 'graphite') votes[p] = (votes[p] || 0) + 1 }
// a tie goes to the owner's lens
const ownerPick = (judged.find((j) => j.id === 'owner') || { result: {} }).result.pick
const pick = (votes.night || 0) === (votes.graphite || 0) ? (ownerPick === 'graphite' ? 'graphite' : 'night') : ((votes.night || 0) > (votes.graphite || 0) ? 'night' : 'graphite')
const other = pick === 'night' ? 'graphite' : 'night'
log(`The panel picks ${pick} (${JSON.stringify(votes)})`)

const verdicts = judged.map((j) => {
  const r = j.result, mine = (r.versions || []).find((v) => v.id === pick) || {}, theirs = (r.versions || []).find((v) => v.id === other) || {}
  return `--- ${j.id} (picks ${r.pick}; ${pick}: lens ${mine.lens}, overall ${mine.overall}; ${other}: lens ${theirs.lens}, overall ${theirs.overall})
Five seconds on ${pick}: ${mine.fiveSeconds}
Best of ${pick}: ${(mine.best || []).join(' | ')}
FIXES for ${pick}: ${(mine.fixes || []).map((f, i) => `(${i + 1}) ${f}`).join(' ')}
Deal-breakers for ${pick}: ${(mine.dealBreakers || []).join(' | ') || 'none'}
Take from ${other}: ${(r.graft || []).join(' | ')}
Best of ${other}: ${(theirs.best || []).join(' | ')}
Against the old page: ${r.versusBase}`
}).join('\n\n')

phase('Finish')
const finished = await agent(finishPrompt(pick, other, verdicts), withModel({ label: 'finish:' + pick, phase: 'Finish', schema: FINISH_SCHEMA }))

return { built, judged, pick, votes, finished }
