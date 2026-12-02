export const meta = {
  name: 'overview-5-site',
  description: 'Fifth pass: the presenting page gains the fifth pass, told in pictures with numbered callouts, before beside after, retakeable by one command',
  phases: [
    { title: 'Site', detail: 'the fifth pass on the presenting page' },
  ],
}

const S = '/tmp/three-jobs-scratch'
const BASE = '434b66ceec818443323e8600c2c00fd56d203e95'

const REPORT = {
  type: 'object',
  properties: {
    branch: { type: 'string' }, commit: { type: 'string' },
    done: { type: 'array', items: { type: 'string' } },
    notDone: { type: 'array', items: { type: 'string' } },
    needsFromOthers: { type: 'array', items: { type: 'string' } },
    retake: { type: 'string', description: 'the exact commands that take every picture of the fifth pass again and rebuild the page' },
    pictures: { type: 'array', items: { type: 'string' } },
    notes: { type: 'string' },
  },
  required: ['branch', 'commit', 'done', 'notDone', 'needsFromOthers', 'retake', 'pictures', 'notes'],
}

const SITE = `
You are an engineer on the "three-jobs" prototype in the smaltfl repository (folder tools/three-jobs: plain HTML, CSS and JavaScript, no build step). Beside the prototype there is a PRESENTING PAGE that shows the owner what was done in each pass (site/, built into out/site/ by scripts/site.cjs with its pictures from scripts/site-shots.cjs; README.md says how). You add the FIFTH PASS to it. You work in your own git worktree; other engineers are still fixing the app's own files, so you touch ONLY: site/ (content.json, before/, tried/, shots/ if it is tracked: check .gitignore), scripts/site-shots.cjs, scripts/site.cjs, scripts/annotate.cjs, scripts/tried-shots.cjs, and README.md's lines about those scripts. Nothing under app/.

FIRST, in your worktree's root, run:  git reset --hard ${BASE}     (worktrees start from an older commit). Check that "git log --oneline -1" says: The whole page, judged once and fixed. All paths below are inside tools/three-jobs of YOUR worktree unless they start with S.
S is the shared scratch folder: ${S}

Read first: S/r5/rulings-0.md (the owner's four points, whole, and the first rulings), S/r5/rulings-1.md, S/r5/rulings-2.md, S/r5/rulings-3.md (what was decided on the way), and process/overview-5.md in /home/user/smaltfl/tools/three-jobs if it exists there (the pass written up so far; it is not in your worktree yet). Then how the FOURTH pass is presented, which is your model in every respect: site/content.json (the entry with "id": "overview-4" and "form": "pictures": exhibits with a main picture carrying numbered callouts and a key of at most three words a callout, a before picture, more pictures; "tried"; "overrule"), scripts/site-shots.cjs (its OV4 part: each picture is a walk of scripts/walk.cjs, the callouts are named by SELECTORS and never by pixels, and a callout whose selector finds nothing FAILS the run), scripts/annotate.cjs, scripts/site.cjs (how a pass of form "pictures" is rendered), scripts/tried-shots.cjs, site/shots/overview-4.json. Build out/site once (node scripts/site.cjs) and LOOK at the fourth pass on the page (take screenshots of out/site/index.html with Playwright, dark and light, 1440 wide and a phone, and open them with the Read tool) before you write anything.

The owner's steer governs how work is SHOWN to them as much as the product: "its falling back to a lot of words lets try to get back to more images and visuals that dive into details and highlight areas you should think about not sentances you need to think through to get to the decision". So: pictures first, numbers on the pictures that mark where to look, keys of three words at most, a title of three words, one short line of lead. No paragraph anywhere in this pass's section.

What the fifth pass did (the owner's four points, and one thing they could not show):
1. "the histogram doesn't look as good as the distribution we use to have ... let's replace that in the spread section": Why's Spread is the smooth curve again (the usual a tint under the curve and a thin band on the axis, the day a ring on a stem, the gap a bracket with its number, a far day past a break).
2. "when you click on a day that has no issues it's like not focused and feels like it's glitching out. It's also really hard to tell what I am looking at": the glitch was a real loop where scrollbars take room, fixed; a day with no finding is now one picture (how close each file came to its line, the closest call named), and the day picked is unmistakable in the month.
3. "The unusual day ... it's hard for me to know what or why I think it's the columns status and scanner but what about them is odd or off?": nothing in Tue Mar 19's own file moved; a day it was compared with, Tue Feb 20, wrote its statuses in CAPITALS. The picture now shows the values on one true axis: the capitals on Feb 20 only, today's on their usual, Scanner the same every day, and the score against its line.
4. "I'm not a huge fan of the pop up side bar on the right ... expand the day sidebar next to the month to take over both the month and that side bar so we can put all the info together": no second panel on the overview; the day opens in place as two columns, the story and the file; on a wide window it is always open and fills the window; narrower the month becomes a rail (1920), a week strip (1410), and on a phone the day is the page. The file's column is pictures: every check on one scale against one line, what spoke with its own picture, the file's values, its first rows, its month.

Add to site/content.json, as the FIRST entry of "passes" (the newest stands first), a pass with "id": "overview-5", "form": "pictures", a tag like the fourth's ("Fifth pass · the overview"), a title of at most four words, a lead of one short line, "scenario": "today-empty", and these exhibits (titles of three words at most; where the fourth pass's exhibits carry "ask" or "quote", carry the owner's own words for that point, cut short and true to them):
 A. One place to drill in (point 4). Main: the paused morning in the owner's window, 3440x1270, whole, with callouts on the month, the story column, the file's column and the one Decide. Before: the page as they saw it with the panel docked far from the day (S/r5/now/paused-file-3440x1270.png: copy it into site/before/ as overview-5-drill-dark.png; callouts on the island of a page, the panel 780 px away, and one fact said twice). More: the same day at 1920x1080 (the month as a rail with the days that needed a look), at 1410x990 (the week strip), on a phone.
 B. The curve (point 1). Main: Why on the paused morning where both of its pictures stand side by side (3440x1270), cut to Why, callouts on the curve, the usual's band, the day's ring, the gap's number. Before: the histogram (S/r5/now/paused-spread-3440x1270-centre.png, cut to its Why; copy what you use into site/before/).
 C. A calm day (point 2). Main: Tue Mar 26 open at 3440x1270 (address #today-empty/day/2024-03-26): callouts on the day picked in the month, the ranked list with its one line, the closest call, the file open beside it. Before: S/r5/now/quiet-3440x1270-centre.png (twenty small pictures, each on its own scale). More: the day's panel beside the month at 1410x990 (the lane with its three closest named).
 D. What moved (point 3). Main: Tue Mar 19's story column at 3440x1270 (address #today-empty/day/2024-03-19/findings), cut to Why: callouts on the capitals that stand on Feb 20 only, today's values on their usual, the two that stand at the same place (ACTIVE's tick and Open's ring), Scanner's one row, the score against "warns 70". Before: S/r5/now/unusual-3440x1270-centre.png (the bars of "share of difference").
 E. The file's column (point 4 and the steer). Main: Mon Mar 11's file column (address #today-empty/day/2024-03-11) at 1920x1080 or 3440x1270, whichever reads better: callouts on the row that points to Why, Pairs' own picture, the lanes against one line, the ticks, the values bar, the marked cells of the rows, the month against its line. Before: the column as a list of sentences (S/r5/merged/x-paused-1920x1080-evidence.png, or x-decided-1920x1080.png cut to its right column; it showed 202 words at rest). More: a check opened on its large numbers (press [data-part=evidence] [data-act=check][data-check=pairs]); the empty file on Wed Mar 27 (Scope as two bars, the not-judged group); a table's day (#today-empty/day/2024-03-07).
 "tried": one group, "The file's column", three items: ev-lanes ("Lanes", chosen), ev-tiles ("Tiles"), ev-profile ("Profile"), their pictures made into site/tried/overview-5/ from S/r5/ev/<version>/decided-1920x1080-col.png (cut and shrunk as tried-shots.cjs does for the fourth pass; extend that script with an overview-5 list). Four judges ranked them the same way: say so in at most six words if the fourth pass's form has a place for it.
 "overrule" (what the owner may overrule, each one short line as the fourth pass's are): on a wide window the day is always open; two columns, never three; the month beside the file counts "room used", not rows; beside the month the day's panel is as it was; a day published as unusual stays a day others are compared with (a question for the maintainers).

scripts/site-shots.cjs: add an OV5 part beside OV4 ("--only ov5" takes it alone), in OV4's own way: walks at the sizes named (scripts/walk.cjs takes --w, --h, --scheme dark, --scrollbars and "go:" steps with an address: read its head comment), callouts named by selectors of the page as it now is (the story column .ov-xcol[data-col=story], the file's column [data-part=evidence], Why [data-part=why], the month .ov-xmonth, the rail's list [data-act=rail-day], the calm list .cm-row and its line .cm-rline, a check [data-act=check][data-check=...], the opened check .evx-detail and .evx-bigs, the rows' marked cells td[data-mark=bad], the values rows .evx-..: read app/js/parts/README.md and the parts' head comments for the hooks; look at the DOM yourself where they do not say). A callout that finds nothing fails the run, as in OV4. The pictures are written to site/shots/ with a manifest site/shots/overview-5.json like overview-4.json. The whole of the fifth pass must be retakeable with ONE command after the app changes again (the app is still being fixed: selectors that are hooks will hold; say in your report which of yours are not documented hooks).
A whole window at 3440x1270 is wide: on the page it must still read (the fourth pass's widest picture is 1440). Decide how the page shows it (full width of its column with the callouts drawn large enough, and the cut-outs beside or under it), by looking.
scripts/site.cjs: render the fifth pass as the fourth is rendered; change it only where the fifth needs something the fourth's form lacks. Then build (node scripts/site.cjs) and LOOK at the page, dark and light, at 1440 and on a phone: the fifth pass's section whole, each exhibit, the callouts' numbers clear of what they point at (a callout's disc never covers the thing it marks or its label), the before beside the after. At least three rounds of looking and fixing.
Do not record videos. Do not touch app/. No names of AI models or tools anywhere in code, comments or commit messages. Do not run "npm run check" or "npm ci".
When done: "git add" your files and commit on your worktree's own branch with a short plain message. Report the branch (git branch --show-current) and the commit, the exact commands that retake every picture of the fifth pass and rebuild the page, what you did not do, and the screenshots of the page worth looking at.`

phase('Site')
const site = await agent(SITE, { label: 'site', phase: 'Site', isolation: 'worktree', schema: REPORT })
return site
