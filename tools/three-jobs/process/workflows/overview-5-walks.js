export const meta = {
  name: 'overview-5-walks',
  description: 'Fifth pass: the walkthrough scripts brought to the page as it now is (the day opens in place; no docked panel on the overview), rehearsed without recording',
  phases: [
    { title: 'Walks', detail: 'the eleven walkthroughs rehearsed and the ones the new page broke rewritten' },
  ],
}

const S = '/tmp/three-jobs-scratch'
const BASE = 'cff9f3c'

const REPORT = {
  type: 'object',
  properties: {
    branch: { type: 'string' }, commit: { type: 'string' },
    done: { type: 'array', items: { type: 'string' } },
    notDone: { type: 'array', items: { type: 'string' } },
    needsFromOthers: { type: 'array', items: { type: 'string' } },
    perWalk: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, runs: { type: 'boolean' }, changed: { type: 'string' }, steps: { type: 'number' }, errors: { type: 'string' } }, required: ['id', 'runs', 'changed'] } },
    notes: { type: 'string' },
  },
  required: ['branch', 'commit', 'done', 'notDone', 'needsFromOthers', 'perWalk', 'notes'],
}

const WALKS = `
You are an engineer on the "three-jobs" prototype in the smaltfl repository (folder tools/three-jobs: plain HTML, CSS and JavaScript, no build step). You work in your own git worktree; other engineers are changing the app's own files at the same moment, so you touch ONLY: scripts/journeys/*.cjs, site/videos.json, and (only if a helper is truly missing) scripts/vxkit.cjs and the "Walkthrough videos" section of README.md.

FIRST, in your worktree's root, run:  git reset --hard ${BASE}     (worktrees start from an older commit). Check that "git log --oneline -1" says: The open file's column, as pictures: every check on one scale. All paths below are inside tools/three-jobs of YOUR worktree unless they start with S.
S is the shared scratch folder: ${S}

What changed on the page (read S/r5/rulings-0.md, S/r5/rulings-1.md and S/r5/rulings-2.md; then app/tries/README.md's table of parts, app/js/parts/README.md, and SHELL.md where it describes the expanded day):
- On the OVERVIEW no panel docks at the right any more. Drilling in (a file's name in Why: [data-act=hold-cause]; "See why": [data-act=see-why]; "Open the day": [data-act=story-open-day]; Enter on a day) EXPANDS the day in place: a story column (the headline, Why, the choice with its one Decide, what waits, the day's line) and the open file's column (section[data-part=evidence][data-file]) with its checks (button[data-act=check][data-check=<id>]), its coded columns ([data-sec=columns]), its first rows ([data-sec=rows], a cell a finding is about td[data-mark=bad]), its month ([data-sec=history]) and About ([data-sec=details]). A check pressed opens in place on its numbers; a written band opened shows the panel's own band (class pn-band, [data-rule], its Change). The way to the pipeline from the expanded day is [data-act=day-pipeline] ("Open in Pipeline"). Escape, Back and the masthead's Month ([data-act=day-collapse]) go back to the month. At the walkthroughs' window (1440x900) the expanded day stands under a strip of the day's week.
- Other views (Pipeline, Outputs, Audit) still dock their panel (#sh-panel) as before.
- Why's Spread is a curve; a told-apart day draws values; a day with no finding draws one lane of files ([data-act=calm-file][data-file]); the calendar's day picked is ringed.

The eleven walkthroughs are scripts/journeys/a1.cjs to c4.cjs on the kit scripts/vxkit.cjs (README.md, "Walkthrough videos", says how they are written and run). Their captions are also kept, step by step, in site/videos.json ("steps": the text of every v.say with a step number, in order: the presenting page shows them beside each video; scripts/captions.cjs reads the scripts, so run "node scripts/captions.cjs" if that is how videos.json is made: read its head comment first and use it rather than editing by hand if it writes that file).

Your job:
1. Rehearse every walkthrough as it is, without recording: for each id, VX_NOVIDEO=1 VX_SCHEME=dark VX_SNAP=S/r5/walks/before node scripts/journeys/<id>.cjs . Note which fail and where (b2, b3, b4 and c4 are known to press things inside "#sh-panel" on the overview or right after "See why"; b1, c1, c2, c3 and a1 to a3 start on the overview and may be touched too).
2. Rewrite the ones the new page broke so that each tells THE SAME STORY with the page as it now is, in about the same number of steps and the same length. The story of each is in its head comment: keep it. Where a step used the docked file panel on the overview, use the expanded day's file column instead (ring the picture that carries the point; open a check where the old step read a check's evidence; the rows' table where it showed rows; the band's Change where it changed a rule). Where the story wants the pipeline (b2's hold drawn as a path, its replay), go there with "Open in Pipeline" from the expanded day, and come back if the story needs the day again. Decide is the one in the story column ([data-part=...] [data-act=decide] inside .ov-xday, or press D as before where the script did).
3. Captions: one short sentence a step, first person, present tense, plain words, numbers from the screen, as the existing ones are (read site/videos.json to hear the voice). A caption must be true of what the ring is on at that moment: after every change look at the step's snapshot (VX_SNAP writes NN.png and captions for each step) with the Read tool and check the caption against the picture. Where the new page shows something better than the old step did (the values of a told-apart day; "CMDB 1,438 / here 0"; the month's bars of room used), you may point at it, within the same story.
4. Rehearse again until all eleven run clean with VX_NOVIDEO=1 VX_SCHEME=dark VX_SNAP=S/r5/walks/after (no error, no helper timing out, the "errs" list empty). Do NOT record videos (the app is still being fixed; the merger records at the end).
5. Bring site/videos.json in line with the scripts (every step's text, in order).
Never wait a fixed time for something the page draws: use the kit's helpers and waitForSelector, as the scripts do.
Comments in plain words, as the files around you are written. No names of AI models or tools anywhere in code, comments or commit messages. Do not run "npm run check" or "npm ci".
When done: "git add" your files and commit on your worktree's own branch with a short plain message. Report the branch (git branch --show-current) and the commit; for each walkthrough whether it runs clean, what changed in a line, and its number of steps; anything on the page that looked wrong while you rehearsed (name the snapshot); and any selector you rely on that a later change to the app could break.`

phase('Walks')
const walks = await agent(WALKS, { label: 'walks', phase: 'Walks', isolation: 'worktree', schema: REPORT })
return walks
