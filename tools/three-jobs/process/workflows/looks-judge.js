export const meta = {
  name: 'looks-judge',
  description: 'Judge the looks and the joins built for the overview page: each judge reads every entry\'s pictures through one lens, scores, ranks and says what to take from each',
  phases: [
    { title: 'Judge', detail: 'five lenses on the looks, three on the joins; pictures first, the builders\' notes after' },
  ],
}

// Pass { ids: [...], scratch, model, looks: [...], joins: [...] } in args. A run keeps two agents going at a time on
// this machine: launch several runs side by side.

const T = '/home/user/smaltfl/tools/three-jobs'
const S = (args && args.scratch) || '/tmp/three-jobs-scratch'
const BRAND = `${S}/brand/smalt-brand`
const MODEL = (args && args.model) || null
const withModel = (o) => (MODEL ? Object.assign({ model: MODEL }, o) : o)
const LOOK_IDS = (args && args.looks) || ['kiln', 'glass', 'instrument', 'daylight', 'editorial']
const JOIN_IDS = (args && args.joins) || ['join-beak', 'join-lens', 'join-chip', 'join-crest', 'join-tether']

const TITLES = {
  kiln: 'Kiln, at full strength: the brand\'s palette with a job for each colour, mostly flat',
  glass: 'Cobalt glass and light: material depth, a brand light, ambient state light',
  instrument: 'Night instrument: darker, hairlines, marks that are lit, mono numerals',
  daylight: 'Colour fields: a blue dark, state fields, larger and softer shapes',
  editorial: 'Typeset: type and data ink, rules instead of boxes',
  'join-beak': 'Band and beak: the week on a band, a small beak on a full-height panel, no line',
  'join-lens': 'The lens: the panel\'s head carries the cell, magnified; it grows out of the cell on selection; no line',
  'join-chip': 'One surface, one chip: the cell takes the panel\'s surface, the same chip in both places; no line',
  'join-crest': 'The crest and the chip: the brand\'s wave as a swell of the panel\'s edge, and its chip; no line',
  'join-tether': 'A leader line, done right: one hairline, one bend at most, dots at its ends (the control)',
}

const OWNER = `THE OWNER'S WORDS (2026-11-30; they own the product, are a data engineer, and look at it in the DARK scheme), about the page as it stood (the "base" below):
"Before I dive too deep into the content, can we do a pass on like the general look and feel, like the box that connects the day and the calendar, like with the line over to the other section, feels really wonky with like the three little prongs. I think we could do some research on a better way of showing that visual. I get what you're trying to do with like the arrow that goes into the calendar, and it's a little hard, but I think we could do a better job there. Also, like the length of the sidebar is not the same length as the calendar, which kind of feels fine. I just feel like it's very generic and not like something that is like exciting to look at. So from like a color point of view and like design, like generate excitement. I get it's kind of hard to be excited about data engineering, but at least like make it look and feel like a really polished, well thought out modern app design. Again I think we are going in the right direction just needs some more tweaking to make it look even better."
Earlier they called plain sketches "too simple and blocky" and "not a modern UI I want to utilize". The page's structure and content are approved; this round is look and feel.`

const PAGE = `THE PAGE. The landing page ("Overview") of a working prototype of smaltfl (data pipelines; a day whose checks fail is PAUSED and someone must DECIDE what readers get). At the left a month calendar (an ordinary day is a numeral over a strip of ticks, a tick a file; a day that needed someone is a raised tile with a glyph; today's paused cell has a rose wash); at the right one panel about the selected day (its head names the day; a two-tone headline; Why with a picture; What waits; the recommendation; one filled button, Decide). The brand kit is at ${BRAND} (BRAND.md; smalt #003399 and its scale on graphite; the product's own colour deep cerulean; kiln orange for focus; Martian Mono for short labels; the Twin mark, two waves and a chip).
What holds whatever the look: every status has a glyph and a word; text 4.5:1, marks 3:1; ONE colour means "waits now" (rose) and what waits must be the first thing seen on the paused morning; one filled primary action; nothing loops; dark and light both designed, dark the one the owner sees.`

const picturesOf = (id) => `${S}/looks/${id}/shots`
const SET = `THE PICTURES. Each entry has the same set, 1440x900 unless the name says otherwise, in its own folder: ov-paused-dark.png and ov-paused-light.png (the paused morning: the picture the owner will see first), ov-past-dark.png and ov-past-light.png (a decided day selected while today still waits), ov-quiet-dark.png and ov-quiet-light.png (a quiet morning: the panel on the month, with the score), ov-young-dark.png (a young month, the month before under it), ov-timeline-dark.png (the month as files by days), ov-hover-dark.png (a day pointed at), ov-decided-dark.png (after the decision, with its toast), ov-1180-dark.png, ov-phone-dark.png and ov-phone-light.png (390x844), and off the landing page: pipeline-dark.png, decide-dark.png and decide-light.png (the decision sheet), outputs-dark.png, ask-dark.png, status-light.png.
The page as it stood (the base): ${S}/looks/base/ (the same names).
Open pictures with the Read tool. You may also drive any entry yourself (and should, for anything a still cannot show):
  cd ${T} && node scripts/walk.cjs --page "index.html?look=<entry>" --scenario today-empty --scheme dark --out ${S}/looks/judge/<your id> shot:a "click:[data-act=day][data-day='2024-03-05']" wait:500 shot:b
(the script's head lists every step; clip:NAME=SELECTOR with --scale 2 gives a close-up; scenarios today-empty, today-mislabel, today-shift, today-rule, month-end). Change no file of the project; your own pictures go in ${S}/looks/judge/<your id>/.
The builders' own notes (what each meant, its colours and their jobs, its contrast table, what it knows is weak) are in ${S}/looks/built.md. Read them only AFTER you have written your five-second read of every entry: judge the page, not the pitch.`

const LOOK_LENSES = {
  'lj-owner': { label: 'judge:looks:owner', lens: `You are the owner's eyes. They said "very generic", "not exciting to look at", and asked for "a really polished, well thought out modern app design". For each entry: would they say "yes, THAT" on opening it in dark? Would they be proud to show it to another engineer? Is it exciting, or only different? Is it still an instrument one can keep open all day? Your lens score is "the owner's reaction".` },
  'lj-craft': { label: 'judge:looks:craft', lens: `You are a senior visual designer who has shipped interfaces people call beautiful, and you judge craft: hierarchy (where the eye lands first, second, third), the colour system (does each colour have one job, do the surfaces step as one ladder), type (a clear hero, a label voice, numerals), spacing and rhythm, depth, how shapes meet, consistency across the screens. Take close-ups. Name every place where it is unfinished or where two decisions disagree. Your lens score is "craft".` },
  'lj-signal': { label: 'judge:looks:signal', lens: `You design monitoring screens, and you judge whether the look keeps the signals the page exists to give. On the paused morning, is what waits still the first thing seen, and is rose still unique (nothing else near it in hue or louder than it)? Can any brand or data colour be mistaken for a status, or selection for action? Is amber (unusual) clear of kiln and of anything decorative? Does colour stay rare enough to mean something on a quiet morning? Check the numbers yourself from each entry's ${T}/app/looks/<entry>/look.css: contrast of text and marks on their grounds, in dark and in light (write a small Node script), and simulate the common colour-vision deficiencies on the key pairs (a matrix transform is enough). Your lens score is "signals intact".` },
  'lj-brand': { label: 'judge:looks:brand', lens: `You are the brand's designer. Read ${BRAND}/BRAND.md first ("Colour — Kiln", "Type", "Colour by layer", "smaltfl", "Iconography") and ${BRAND}/logos/smaltfl/README.md. Judge whether each entry could only be smalt: is the palette Kiln used as the kit means it (smalt on graphite; the layer colour for the product's own accents, not for status or links; kiln a fill for focus only; Martian Mono for short strings only); does the brand reach the product or only its logo; is it distinctive or a template with a blue swapped in; does anything break the kit's rules? Your lens score is "it is smalt".` },
  'lj-holds': { label: 'judge:looks:holds', lens: `You are the designer who checks that a look holds everywhere before it ships. For each entry go through EVERY picture of its set (both schemes, the phone, 1180, the young month, the timeline, the hover card, after the decision, and the screens off the landing page: pipeline, decision sheet, outputs, ask, status) and drive what the set lacks (the Month tab on a paused morning; today-mislabel; month-end; a hover on a tick; the keyboard's focus ring on a day and on the button). List every defect: something illegible, clipped, misaligned, a surface that vanished, a colour that changed meaning off the landing page, a state that was forgotten, light worse than dark. Your lens score is "holds everywhere".` },
}

const JOIN_LENSES = {
  'jj-owner': { label: 'judge:joins:owner', lens: `You are the owner's eyes. They called the line with its turns and its chevron "really wonky", and said "I get what you're trying to do with like the arrow that goes into the calendar, and it's a little hard, but I think we could do a better job there". For each entry: on opening the paused morning, do the day and the panel read as one thing at a glance, with nothing wonky? Would they say "that is better"? Is anything precious, fussy or strange? Judge the stills first, then the motion (drive it: select another day and take pictures at wait:60 and wait:160). Your lens score is "the owner's reaction".` },
  'jj-craft': { label: 'judge:joins:craft', lens: `You are an interaction designer who judges geometry and motion. For each entry take close-ups at --scale 2 of the selected cell, of the place where the join meets the panel, and of the panel's head. Count the turns, the stroke weights, the colours; check that radii nest, edges land on whole pixels, nothing has a seam, and the selected state stays clear on a rose cell, on a raised tile and on an ordinary day. Judge whether the selection is told apart from the one action (the filled button) and from a state. Then the motion: is it one move, under about 300 ms, with a clear start and end, and what happens under reduced motion. Your lens score is "geometry and motion".` },
  'jj-tester': { label: 'judge:joins:tester', lens: `You are the one who tries to break it. For EACH entry drive the page and record what the join does for: Mar 1 (a Friday in the first week), Mar 4 (a Monday), Mar 10 (a Sunday), Mar 11, Mar 20 (an ordinary day), Mar 27 (today, paused) in today-empty; Mar 5 and a February day in today-shift (the young month, the month before under it); month-end (the waiting day five days back); the timeline (select three different days); the Month tab and back; a 1180x820 window; the window resized from 1440 to 1180 and back with a day selected; a selection by keyboard (arrow keys, then Enter); after the decision (click Decide, Control+Enter); and --reduced. Take a picture of each and look at it. List every defect with the picture's path: a join left behind, misplaced, clipped, doubled, pointing at nothing, a flash, a jump. Your lens score is "holds on every case".` },
}

const SCHEMA = {
  type: 'object',
  properties: {
    entries: { type: 'array', items: { type: 'object', properties: {
      id: { type: 'string' },
      fiveSeconds: { type: 'string', description: 'what you saw and felt in five seconds on its dark paused morning, written before reading anyone\'s notes' },
      lens: { type: 'number', description: 'your lens score, 0 to 10' },
      overall: { type: 'number', description: 'would you ship it as it is, 0 to 10' },
      best: { type: 'array', items: { type: 'string' }, description: 'what to take from it, each concrete enough to lift into another entry' },
      worst: { type: 'array', items: { type: 'string' }, description: 'what to drop or fix, the most harmful first, with the picture where it shows' },
      dealBreakers: { type: 'array', items: { type: 'string' } },
    }, required: ['id', 'fiveSeconds', 'lens', 'overall', 'best', 'worst', 'dealBreakers'] } },
    ranking: { type: 'array', items: { type: 'string' }, description: 'the entries\' ids, the best first' },
    ship: { type: 'string', description: 'what you would ship: which entry as the base, what grafted from which others, and the first five fixes' },
    versusBase: { type: 'string', description: 'is your first choice better than the page as it stood, by how much, and what will the owner say' },
  },
  required: ['entries', 'ranking', 'ship', 'versusBase'],
}

const prompt = (id, lens, ids, what) => `You are one of a panel judging ${ids.length} ${what} built for the same page by ${ids.length} designers. You judge alone, through one lens. A panel that likes everything is useless: be exact and be hard, and say plainly when none is good enough.

${OWNER}

${PAGE}

THE ENTRIES (the folder of each one's pictures is ${S}/looks/<entry>/shots):
${ids.map((x) => `- ${x}: ${TITLES[x] || x}`).join('\n')}
${what === 'joins' ? 'The joins were built on the page\'s old colours on purpose (the look is judged separately), each using cerulean for the selection. Judge the join, not the palette.' : 'The looks were told to take the old line away and keep a plain selected state (the join is judged separately), and to leave the columns\' heights as they were (the composition is being fixed separately). Judge colour, surface, type, depth and detail.'}

YOUR LENS. ${lens}

${SET}

HOW. First open ov-paused-dark.png of every entry (and of the base) and write your five-second read of each before anything else. Then go through each entry's set, then the builders' notes, then drive what you need. Score each entry twice from 0 to 10 (your lens; and "would I ship it as it is"), say what to take from it and what to drop, rank them, and say what you would ship: one entry as the base with what you would graft from the others. Your id is ${id}.`

const ids = (args && args.ids) || Object.keys(LOOK_LENSES).concat(Object.keys(JOIN_LENSES))
phase('Judge')
const results = await parallel(ids.map((id) => () => {
  const look = LOOK_LENSES[id], join = JOIN_LENSES[id], t = look || join
  if (!t) return Promise.resolve(null)
  return agent(prompt(id, t.lens, look ? LOOK_IDS : JOIN_IDS, look ? 'looks' : 'joins'), withModel({ label: t.label, phase: 'Judge', schema: SCHEMA })).then((r) => ({ id, kind: look ? 'looks' : 'joins', result: r }))
}))
return results.filter(Boolean)
