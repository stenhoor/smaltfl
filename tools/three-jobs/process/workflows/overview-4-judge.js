export const meta = {
  name: 'overview-4-judge',
  description: 'Fourth pass on the prototype overview: a panel judges the candidate versions of each part (day cell, Why, What waits, window height, join) and the candidate themes from like-for-like pictures, each judge through one lens',
  phases: [
    { title: 'Judge', detail: 'four lenses a part; pictures first, the builders\' notes after; scores, a ranking, what to ship and what must be fixed' },
  ],
}

const T = '/home/user/smaltfl/tools/three-jobs'
const S = (args && args.scratch) || '/tmp/three-jobs-scratch'
const R = `${S}/r4`
const J = `${R}/judge`
const MODEL = (args && args.model) || null
const withModel = (o) => (MODEL ? Object.assign({ model: MODEL }, o) : o)

const OWNER = `THE OWNER'S WORDS (2026-12-01; they own the product, are a data engineer, and look at it in the DARK scheme), on the overview page in its present look:
"This is for sure a big step in the right direction. Here are some thoughts, I'm not against the blue but it is for sure a thing I could see people not liking if I remember right there is some golden rule trick with colors that you can use where you rotate around the color wheel and change hues or something lets try to do some research on that and pick a few that could be swaped between as themes that look great based on your review. I'm not a huge fan of the blue triangle thing on the right of the calendar maybe worth dropping if we can't find a better way to show that I do like the highlight on the day and row of the month though. I'm also a little worried about the little bars at the bottom of each calendar day they are a little hard to interpret and if there are many many data sources would be totally unreadable could we do some research on how best to utalize that space and communicate what you are trying to say there or even add more to the boxes as there is a little bit of dead space if research says there is something to add there. I also think we could do a little better on the impact and why things are off on the callout on the left. We include a good visual for the number of rows which is good but it could be nice to have a flip to show trends for row counts not just distribution also some way of visualizing the ML tests that we can run to show if the data has the correct number of rows but something else looks odd about it. In addition to that it would be nice to group or do something else with the what waits I can see that it is holding up a lot of things but what is the real impact not sure how best to do that or if it would be too much but could you do research on that as well. We also have dead space at the bottom of the screen not sure what we could do with that but maybe something could be there."
Of the page before this look they had said: "very generic and not like something that is like exciting to look at", and asked for "a really polished, well thought out modern app design".`

const PAGE = `THE PAGE. The landing page ("Overview") of a working prototype of a data-pipeline product, on a demo estate (a bank's control data: twenty daily files from four flows are checked, joined and published as forty outputs; when a check fails the day is PAUSED and someone must DECIDE what readers get). At the left a month calendar (a day cell: its numeral; a glyph on a day that needed a look; today a strip of twenty ticks, a tick a file); at the right ONE panel about the selected day (a masthead with the day; a headline; what readers see; WHY, with a picture of the file's rows; WHAT WAITS, forty squares with eleven ringed; the day so far; the recommendation and one filled button, Decide). The selected day has cerulean corner brackets, its week a faint band, and a filled triangle ("the beak") in the gutter points from the panel to the row. The look is a blue dark (and a light scheme). Colours have jobs: smalt blue is "do this", cerulean "where you are", rose "waits NOW" and nothing else, amber "unusual", green "as usual", pale ink "decided". The page's fixed rules: never colour alone (a state has a glyph and a word); text 4.5:1 and marks 3:1 in dark and light; one filled button a screen; text sizes 11 (labels), 12, 13, 15, 17, 20, 24, 32; plain words ("learned tests" and "written rules"; a learned test never proves); nothing loops; about 200 visible words in a first screen (250 where someone decides); every number from the recorded data, nothing invented.
The prototype is in ${T} (README.md; BUILD.md section 4 the rules, section 6 the look; STATE.md the recorded facts). A candidate ("try") is a folder app/tries/ID/ opened as index.html?try=ID (several: ?try=a,b). What was studied for this pass is in ${R}/study/ (r1 themes, r2 the day cell, r3 trend and tests, r4 impact, r5 the foot, r6 the join; c1 and c2 are two critiques of the present page).`

const PARTS = {
  cell: {
    what: 'the calendar\'s day cell',
    said: `The owner: "the little bars at the bottom of each calendar day ... are a little hard to interpret and if there are many many data sources would be totally unreadable ... how best to utilize that space and communicate what you are trying to say there or even add more to the boxes as there is a little bit of dead space if research says there is something to add there."`,
    must: `What a good cell does: it is read at a glance and a whole month of them is scanned in seconds; it scales from 20 sources to 2,000 without changing form (each candidate has stress pictures in s200/ and s2000/); it is honest (a finding on a STEP, as on Thu Mar 7, is not contradicted by the cell; a quiet day shows the checks ran without lighting up; a day to come shows nothing it does not know); it holds from a phone's 48x56 px to the taller cells of a filled window (pictures in fill/, where the candidate is combined with the try that fills the window); it keeps the calendar calm (words are few, rose stays on today alone); and it uses the cell's empty four fifths for something worth reading, not for decoration.`,
  },
  why: {
    what: 'the panel\'s Why section',
    said: `The owner: "We include a good visual for the number of rows which is good but it could be nice to have a flip to show trends for row counts not just distribution also some way of visualizing the ML tests that we can run to show if the data has the correct number of rows but something else looks odd about it."`,
    must: `What a good Why does: it shows the rows OVER TIME as well as their spread (a flip, or one picture that says both); it lets the reader SEE the learned tests, above all on a day when the row count is ordinary and something else is odd (the pictures p-mar19-classifier, p-mar17-forest, p-mar11-pair-decided, p-mar07-step-share), and it is quiet but never blank on an ordinary day (p-mar12-ordinary); it is honest (an AUC said in natural frequencies, never as accuracy or confidence; a learned test "looks unlike" and says what it compared with; nothing drawn that the record does not hold; an axis break shown); it draws the RIGHT picture for the finding (not a row-count curve for a classifier's finding); it fits about 230 px on the paused morning in a 900 px window and uses a taller window well; and it is beautiful enough to be the page's hero picture.`,
  },
  waits: {
    what: 'the panel\'s What waits section',
    said: `The owner: "it would be nice to group or do something else with the what waits I can see that it is holding up a lot of things but what is the real impact not sure how best to do that or if it would be too much but could you do research on that as well."`,
    must: `What a good What waits does: it says the REAL impact (what readers get meanwhile and that nothing wrong went out; which of what waits is the published product people read and which are steps inside the pipeline) rather than a count of tables; it groups (three or four chunks, the most important first); it is NOT too much (about 125 px and 45 words on the paused morning in a 900 px window; the panel also holds Why, the day so far and Decide); it claims only what the record holds (no reader counts, deadlines or "SLA"); on a day that went out it is one quiet line (p-mar12-ordinary, p-mar07-step-share); on a decided day it says what was held and what readers got (p-mar11-pair-decided, p-decided); and it adds no second button.`,
  },
  layout: {
    what: 'the page\'s use of the window\'s height',
    said: `The owner: "We also have dead space at the bottom of the screen not sure what we could do with that but maybe something could be there." (In their window, about 1410x990, 145 px under the two cards is empty; the panel's middle is empty on a past day.)`,
    must: `What a good answer does: no dead band under the cards at 990 and 1080 px of height, and no trapped emptiness inside the panel; the calendar's rows grow to a cap and never look stretched; the panel's foot (Recommended, Decide) stays pinned; it still works at 900 and at 768 px (w1366x768) and in a huge window (w2560); nothing scrolls sideways; anything ADDED (a key to the marks, a line of what is coming, leading days of the month before) must earn its place against the page's word budget and the rule that nothing a person must see belongs in a foot strip.`,
  },
  join: {
    what: 'how the selected day is tied to the panel',
    said: `The owner: "I'm not a huge fan of the blue triangle thing on the right of the calendar maybe worth dropping if we can't find a better way to show that I do like the highlight on the day and row of the month though."`,
    must: `What a good answer does: the beak is gone; the brackets on the day and the band on its row stay (and the band no longer runs past the calendar card); nothing reads as wonky, heavy or accidental; the day and the panel still read as one thing at a glance, in the first week and the last, on a Sunday, in the timeline, at 1180 px and on a phone; "where you are" is said once and clearly, not three times.`,
  },
  themes: {
    what: 'the colour themes',
    said: `The owner: "I'm not against the blue but it is for sure a thing I could see people not liking ... pick a few that could be swaped between as themes that look great based on your review."`,
    must: `What to decide: WHICH themes ship as swappable looks, at most FOUR (the present blue, "cobalt", is the candidate "none"; "cobalt-soft" is the same blue with less colour in the ground and could replace it as the default), which is the DEFAULT, and whether the high-contrast setting ("contrast") ships beside them. A theme that ships must look DESIGNED and not like a filter over another; keep rose, amber and green meaning what they mean (and rose the loudest thing on the paused morning); hold in light as well as dark and off the landing page (decide, pipeline, outputs, status pictures); be different enough from the others to be worth offering; and be something an engineer would keep open all day or be proud to show.`,
  },
}

const LENSES = {
  owner: `You are the owner's eyes. Read their words again and judge as they would on opening each candidate in the dark scheme: does it answer what they asked, would they say "yes, that", is it exciting or only different, would they keep it all day and be proud to show it to another engineer? They like plain, direct things and dislike what is fussy or wonky. Your lens score is "the owner's reaction".`,
  craft: `You are a senior product designer who has shipped interfaces people call beautiful, and you judge craft: hierarchy (where the eye lands first, second, third), type and numerals, spacing and rhythm, alignment across cells and sections, how shapes meet, whether each colour keeps its one job, the quality of every small mark at twice the density (open the zooms and the cut-outs), light as well as dark, and whether it belongs to the rest of the page. Name every place where it is unfinished or where two decisions disagree. Your lens score is "craft".`,
  signal: `You design monitoring screens and you have read Tufte, Few and Cleveland. You judge the EVIDENCE: for every mark and picture, what it encodes, whether a reader can decode it without a key, whether it could mislead (a truncated axis not shown, a smoothed curve over six integers, an average hiding a worst case, tests of different kinds on one scale, a number that cannot have come from a record), whether state is ever carried by colour alone, whether what waits now is still the first thing seen and rose still unique, and how it behaves at scale (the stress pictures where they exist). Check claims against the record where you can (the page's scripts load in node: see ${T}/scripts/state-test.cjs; State.day, State.file, State.tests, State.impact). Your lens score is "honest and legible evidence".`,
  seven: `You are the data engineer who owns this pipeline, opening the page at 07:05 in the dark scheme in a window of about 1410x990. For each candidate: what do you understand in five seconds and in thirty, can you decide faster and with more confidence than on the page as it is, what is noise, what is still missing, what would annoy you on the two-hundredth morning, and does it cost more reading than it saves? Count the words where it matters. Your lens score is "it helps me at seven".`,
  holds: `You are the designer who checks that a look holds everywhere before it ships. For each candidate go through EVERY picture of its set (dark and light, the phone, the decision sheet, the pipeline, the outputs, the status page) and list every defect: text or a mark that fails contrast (compute it where you doubt: the candidate's tokens are in ${T}/app/tries/ID/try.css), a surface that vanished into its ground, a colour that changed meaning, a shadow or a gradient that kept another theme's hue, a state that reads weaker than on the present look, a light scheme that is merely inverted. Your lens score is "holds everywhere".`,
}

const PANEL = { cell: ['owner', 'craft', 'signal', 'seven'], why: ['owner', 'craft', 'signal', 'seven'], waits: ['owner', 'craft', 'signal', 'seven'], layout: ['owner', 'craft', 'seven'], join: ['owner', 'craft', 'seven'], themes: ['owner', 'craft', 'signal', 'holds'] }

const SCHEMA = {
  type: 'object',
  properties: {
    entries: { type: 'array', items: { type: 'object', properties: {
      id: { type: 'string', description: 'the candidate id, or "none" for the page as it is' },
      fiveSeconds: { type: 'string', description: 'what you see and feel in five seconds' },
      lens: { type: 'number', description: 'your lens score, 0 to 10' },
      ship: { type: 'number', description: 'would I ship it as it is, 0 to 10' },
      best: { type: 'string', description: 'what to take from it' },
      worst: { type: 'string', description: 'what to drop or fix' },
      dealBreakers: { type: 'array', items: { type: 'string' } },
    }, required: ['id', 'fiveSeconds', 'lens', 'ship', 'best', 'worst', 'dealBreakers'] } },
    ranking: { type: 'array', items: { type: 'string' }, description: 'candidate ids, the best first ("none" included where it is a candidate)' },
    shipBase: { type: 'string', description: 'the one candidate to build on (for themes: the default theme)' },
    shipAlso: { type: 'array', items: { type: 'string' }, description: 'for themes: the other themes to ship (at most three); for other parts: empty' },
    graft: { type: 'array', items: { type: 'string' }, description: 'what to take from the other candidates into the base, each exact' },
    mustFix: { type: 'array', items: { type: 'string' }, description: 'what must be fixed in the base before it ships, each checkable on a screenshot' },
    cut: { type: 'array', items: { type: 'string' }, description: 'what should NOT ship, from any candidate' },
    note: { type: 'string', description: 'anything the person who decides must know, in a few sentences' },
  },
  required: ['entries', 'ranking', 'shipBase', 'shipAlso', 'graft', 'mustFix', 'cut', 'note'],
}

const prompt = (part, lens) => {
  const p = PARTS[part]
  return `You are one of a panel judging the candidate versions of ONE PART of a product's landing page: ${p.what}. Different designers built the candidates in real code. You judge alone, through one lens. A panel that likes everything is useless: be exact, be hard, and say plainly when none is good enough or when the page as it is ("none") is better.

${OWNER}

${PAGE}

THE PART. ${p.said}
${p.must}

THE CANDIDATES AND THEIR PICTURES. Read ${J}/${part}.md first: it lists every candidate (its id, what its builder says it is, the builder's own list of weaknesses) and where its pictures are. The pictures are like for like: the same states in the same windows for every candidate, under ${J}/ID/ (PNG; open them with the Read tool). "none" is the page as it is now. The builders' own pictures, of more states, are under ${R}/tries/ID/.

YOUR LENS. ${LENSES[lens]}

HOW. First open the same one picture of every candidate and of "none" (the file ${J}/${part}.md says which to start with) and write your five-second read of each, before anything else. Then go through each candidate's whole set; then the builders' notes; then drive what you still need to see (cd ${T}; node scripts/walk.cjs --page 'index.html?try=ID' --scenario today-empty --scheme dark --out ${J}/work-${part}-${lens} STEPS, its head comment lists the steps; scenarios today-empty (paused), today-shift, today-mislabel, today-rule (quiet), month-end; node scripts/try-shots.cjs ID DIR for the standard set). Score each candidate, and "none", twice from 0 to 10 (your lens; and "would I ship it as it is"), say what to take from it and what to drop, rank them, and say what you would ship: ONE candidate as the base, what to graft into it from the others, and what must be fixed in it first (each item checkable on a screenshot). Change no file of the repository.`
}

const parts = (args && args.parts) || Object.keys(PARTS)
const jobs = []
for (const part of parts) for (const lens of PANEL[part]) jobs.push({ part, lens })
log(`overview-4-judge: ${jobs.map((j) => j.part + ':' + j.lens).join(', ')}`)
const out = await parallel(jobs.map((j) => () =>
  agent(prompt(j.part, j.lens), withModel({ label: `judge:${j.part}:${j.lens}`, phase: 'Judge', schema: SCHEMA })).then((r) => ({ part: j.part, lens: j.lens, result: r }))))
return out.filter(Boolean)
