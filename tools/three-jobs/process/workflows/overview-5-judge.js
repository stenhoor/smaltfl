export const meta = {
  name: 'overview-5-judge-file-column',
  description: 'Fifth pass: the three versions of the open file column side by side, judged by four judges by looking',
  phases: [
    { title: 'Sheets', detail: 'the three versions side by side' },
    { title: 'Judge', detail: 'four judges, by looking' },
  ],
}

const S = '/tmp/three-jobs-scratch'
const VERDICT = {
  type: 'object',
  properties: {
    lens: { type: 'string' },
    scores: { type: 'array', items: { type: 'object', properties: {
      version: { type: 'string' }, pictures: { type: 'number' }, attention: { type: 'number' }, detail: { type: 'number' }, honesty: { type: 'number' }, fit: { type: 'number' }, craft: { type: 'number' }, total: { type: 'number' }, oneLine: { type: 'string' },
    }, required: ['version', 'pictures', 'attention', 'detail', 'honesty', 'fit', 'craft', 'total', 'oneLine'] } },
    ranking: { type: 'array', items: { type: 'string' } },
    winnerDefects: { type: 'array', items: { type: 'string' } },
    grafts: { type: 'array', items: { type: 'object', properties: { from: { type: 'string' }, idea: { type: 'string' } }, required: ['from', 'idea'] } },
    allWrong: { type: 'array', items: { type: 'string' } },
    notes: { type: 'string' },
  },
  required: ['lens', 'scores', 'ranking', 'winnerDefects', 'grafts', 'allWrong', 'notes'],
}

const JUDGE = (lens) => `
You are one of four judges choosing between three versions of one column of a data-quality tool's page: the open file's column of an expanded day in the "three-jobs" prototype. You judge by LOOKING at pictures with the Read tool. Your lens: ${lens}

S is ${S}
Read first: S/r5/rulings-0.md (the owner's words) and S/r5/rulings-1.md (what is decided; ruling C is what the column must do).
The pictures: S/r5/ev/sheets/<day>-<kind>.png show the versions side by side at true size, each under its name ("as it was" is the column before this round, for reference only; it is not a candidate). Days: paused (Wed Mar 27, Access reviews arrived empty: two checks stopped the day, eleven had nothing to judge), unusual (Tue Mar 19, Findings told apart from a day written in capitals; every value as usual), decided (Mon Mar 11, Backups: Completed down 30 points, held the day, later filled), calm (Tue Mar 26, Pen tests: every check passed; the day's closest call), whole (Sun Mar 17, CMDB: the day as a whole a hair over its line). Kinds: 1920-col (as it opens at 1920x1080: the column is 660 x 913), 1920-open (after a press on a check), 1920-full (the whole column), 1410-col (549 x 731), phone. List the folder to see what exists. Look at every 1920-col sheet, then the open and full ones, 1410 and phone for at least three days.
For the owner's own window look, for each version, at S/r5/ev/<version>/paused-3440x1270.png and unusual-3440x1270.png (the whole window: the story column stands beside it) and at paused-3440x1270-col.png and decided-3440x1270-col.png (the column at 2x).
Each version's numbers (words on show at rest, whether the column scrolls) are in S/r5/ev/<version>/report.txt.

Score each of ev-lanes, ev-tiles and ev-profile from 1 to 10 on each of:
- pictures: at rest, is it pictures, glyphs and numbers, and not sentences?
- attention: in two seconds, is what needs a look obvious; and is the calm file calm (nothing amber, nothing that reads as a warning)?
- detail: does it dive into what a data engineer wants (the real numbers, the file's columns and values, its rows) without making them read?
- honesty: does it draw only what the record holds (a check with nothing to judge is not drawn as passed; no scale invented for a check that has no figure; nothing that contradicts the story column beside it)?
- fit: every check on show without scrolling at 1920x1080; the whole column in the owner's window; the phone.
- craft: alignment, rhythm, type, density, kinship with the page around it.
total is the sum. Then: your ranking, best first; for the one you rank first, its defects, the most serious first (what you would not ship as it is); the best single idea of each other version worth grafting onto the winner; and anything all three get wrong.
Be hard to please, and say what you SEE, naming the picture. A version that reads as a table of words has failed however tidy it is; so has one whose pictures are decoration that says nothing the glyph did not.`

const LENSES = [
  'the owner: a data engineer who owns these pipelines, has two seconds, and has told the team three times that the page falls back to words. You want to see where to look, not to read.',
  'the engineer on call at 05:40 who must decide whether to hold the day or keep yesterday: you need the evidence for THIS file to be trustworthy and exact, and you will notice any number that is not what it claims.',
  'a designer of data graphics (small multiples, bullet graphs, Tufte and Few): is each mark the right picture for its fact, is the scale honest and shared where it should be, is there ink that says nothing?',
  'a designer of the product as a whole: hierarchy, rhythm, type, density, and whether this column and the story column beside it read as one page in one hand; and how it holds at 1410 and on the phone.',
]

phase('Sheets')
const sheets = await agent(`Run this command and return its whole output as your answer, nothing else:\n\npython3 ${S}/r5/evsheets.py ${S}/r5/ev\n\nIf it prints MISSING lines, also run "ls ${S}/r5/ev/ev-lanes ${S}/r5/ev/ev-tiles ${S}/r5/ev/ev-profile | head -120" and add that output.`, { label: 'sheets', phase: 'Sheets' })
phase('Judge')
const verdicts = await parallel(LENSES.map((l, i) => () => agent(JUDGE(l), { label: 'judge:' + (i + 1), phase: 'Judge', schema: VERDICT })))
return { sheets, verdicts }
