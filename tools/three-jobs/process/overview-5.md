# The overview page, fifth pass: one day, opened in place

2026-12-01. The fourth pass ([overview-4.md](overview-4.md)) was deployed to the project's site at `/three-jobs/`. The
owner opened it on an ultrawide monitor (Edge on Windows, a window of about 3440 × 1270) and sent four points with
three photos. One of them was a real fault, a loop that only shows where scrollbars take room, and it was fixed first.
A study answered the rest, and its most important finding was about the data, not a chart. Four engineers built the
first rulings. The merged page was looked at, ruled on again, and the open file's column was built three ways and
judged by four judges by looking. This is what the owner said, what was found, what was built, what the judges said
and what was decided. Where this file and [overview-4.md](overview-4.md) differ on the overview, this file is the
later word. The parts still to come are named at the end, before the sources, and are not written yet.

## What the owner said

| When | What | How it was read |
|---|---|---|
| 2026-12-01, after the deploy | Four points with three photos, at about 3440 × 1270 in Edge on Windows | Four asks on one page (below) |

The message, whole:

> Ok some feedback I think the histogram doesn't look as good as the distribution we use to have that is in the access
> reviews so let's replace that in the spread section.
>
> I can't really show it to you but when you click on a day that has no issues it's like not focused and feels like
> it's glitching out. It's also really hard to tell what I am looking at
>
> The unusual day feels very off to me it says something is unusual but it's hard for me to know what or why I think
> it's the columns status and scanner but what about them is odd or off?
>
> I'm not a huge fan of the pop up side bar on the right when I click on something for more detail maybe a better way
> wouild be to expand the day sidebar next to the month to take over both the month and that side bar so we can put all
> the info together as the user likely already wants to drill in and now info is spread out a lot combining both right
> side bars into one if that makes sense not sure might need to do some research on that?

It was read as four asks, all on this one page:

| # | Ask | In short |
|---|---|---|
| 1 | Spread | Put back the smooth distribution the file's panel draws for Access reviews in place of the Spread histogram |
| 2 | A day with no issue | Picking it looks "not focused" and "glitching out"; and what the panel shows is hard to read |
| 3 | The unusual day | Tue Mar 19 says something is unusual; what about Status and Scanner is off? |
| 4 | The side panel | Drop the panel that docks on the right; expand the day over the month and the panel, all the facts in one place |

Their standing steer still governs every ask: "images and visuals that dive into details and highlight areas you
should think about not sentances you need to think through to get to the decision". A label is three words at most
and a number. A screen's one sentence is its headline. They look at the page in the dark scheme. From this pass on,
that means in Edge on Windows too, where scrollbars take room, at about 3440 × 1270.

## The glitch was real

"It's like not focused and feels like it's glitching out" was a loop, and it showed on every day with no finding at
every window size where scrollbars take room. On such a day the files' small pictures grew until they filled the
panel exactly. One pixel more brought the panel's scrollbar. The bar narrowed the panel. The grid, laid out by its
width, was painted again narrower and shorter. The bar went, and the grid grew again. One paint a frame, for as
long as the day stayed picked: the panel never stood still, which is what "not focused" was.

No check and no picture had ever shown it. The browser every tool here drives hides scrollbars, so the panel never
changed width under it. It was found only once the tools stopped hiding them.

The fix is the commit "A day with no finding no longer flickers where scrollbars take room" (`7a9f802`):

- The panel's own scroller draws no scrollbar. The panel is fitted to its window, and where a day is still too long
  the foot's fade is the cue. Its width no longer depends on whether it scrolls.
- The files' grid keeps the narrower of two widths sent in turn, should any scroller do this to it again.
- `scripts/smoke.cjs` gained four cases in a browser whose scrollbars take room. Once a day is drawn nothing of the
  panel may change: every day of the month at 1410 × 990, and a quiet, an unusual and the waiting day at 1366 × 768,
  1920 × 1080 and 3440 × 1270. They failed on the page as it was (27 days never at rest at 1410 × 990) and pass now.
  `SMOKE_SCROLLBARS=real` runs every other case with such scrollbars too.

**The rule it left:** anything fitted or laid out by width is checked in a browser whose scrollbars take room
(`scripts/smoke.cjs`, `SMOKE_SCROLLBARS=real`). Every later build in this pass was checked both ways.

The fix answered the "glitching". It did not answer the rest of the second ask: picking a day with no finding still
changed almost nothing in the calendar, and the panel was still hard to read. Those went to the study.

## What the study found

Six notes, one a question: published practice on drilling in (`drill`), showing which values a told-apart finding is
about (`moved`), an all-clear day (`calm`), what the record knows that the page does not show (`record`), the two
panels inventoried with three layouts (`merge`), and the page at the owner's window, judged by eye (`look`). The
researchers made 27 or 28 web searches each. This machine can search the web and cannot open pages, so each outside
claim rests on a search result's own words (*search-extract*) or on the researcher's memory (*knowledge*), and the
notes say which. What was counted or read in this repository says so too. The notes were kept in the session's scratch
space. What they decided is here and in [Sources](#sources).

### The data first: on Tue Mar 19 nothing about Status or Scanner moved

Two notes (`moved`, `record`) counted the Findings file from the days the build caches, and the third ask turned out
to be a question about the data before it was one about a picture.

| Column | Value | Mar 19 | Range Feb 21 to Mar 18 | Feb 18 | Feb 19 | Feb 20 |
|---|---|---|---|---|---|---|
| Status | active (Open) | 67.2% | 66.4 to 67.5 | 66.4 | 66.6 | **ACTIVE** 66.8 |
| Status | fixed | 31.2% | 30.9 to 31.6 | 32.0 | 31.9 | **FIXED** 31.7 |
| Status | new | 1.1% | 1.0 to 1.4 | 1.0 | 0.9 | **NEW** 1.0 |
| Status | re-opened | 0.5% | 0.5 to 0.7 | 0.6 | 0.6 | **RE-OPENED** 0.6 |
| Scanner | scn-cloud | 52.9% | 52.6 to 53.2 | 52.7 | 52.9 | 52.9 |
| Scanner | scn-dc-east | 25.9% | 26.0 to 26.4 | 26.1 | 26.1 | 26.2 |
| Scanner | scn-dc-west | 19.6% | 19.2 to 19.7 | 19.8 | 19.7 | 19.6 |
| Scanner | (blank) | 1.5% | 1.4 to 1.5 | 1.4 | 1.4 | 1.4 |

Every share on Mar 19 is within about half a point of the weeks before, and the Status with Scanner pairs are as
usual too. The test that tells days apart compared Mar 19 with three comparison days, the same days a month before:
Sun Feb 18, Mon Feb 19 and Tue Feb 20. Tue Feb 20 is the tour's planted day on which the scanner wrote its statuses
in CAPITALS. It was published as unusual, as it arrived, not held and not sent again, so the history learned from it
and it stayed a comparison day. A third of the "earlier" rows say ACTIVE where today's say active. The test told the
day apart by Status.

The record shows the echo on its own. The test's score (an AUC) was 0.711 on Mar 19 and spoke, 0.684 on Mar 20 and
0.694 on Mar 21, each just under the 0.7 it needs, and about 0.45 to 0.54 on the days around them. Feb 20 is among
the comparison days on exactly those three. If a third of one side is perfectly separable and the rest is not, the
score is about 0.667. Scanner's mix is the same on all four days. The record does not say why the test credited it
39%. The likeliest reading is that the model used Scanner together with Status, since a shuffling importance credits
an interaction to both columns. That was not proved here.

**What it changes.** The panel's "Status 61%, Scanner 39%" was an importance, not a direction, and it hid this. Any
picture of what moved must compare today with each comparison day apart, not only with a pooled usual band. It must
be able to say "no share moved" by drawing it. It must treat values seen on one side only as their own visible class.
And the question goes to the maintainers, since it is not the prototype's to settle (below, the first rulings).

### Ask 3: what moved

| Finding | Mark |
|---|---|
| Drift tools (Evidently, Arize, Fiddler, NannyML, TensorFlow Data Validation, whylogs) lead with a score a column, then draw the column's values on both sides | search-extract |
| The better root-cause tools skip the column and lead with the value or segment, its share on each side (Anomalo, Mixpanel, Power BI's Top segments) | search-extract |
| Unseen values are counted as a class of their own (Arize) | search-extract |
| None found leads with an importance alone, which is what the panel did | search-extract |
| An importance says which column, not how its values changed (Molnar and others) | search-extract |
| Shuffling importance shares credit between correlated columns (scikit-learn) | search-extract |
| No such tool claims a cause (Tableau's Explain Data says so outright) | search-extract |
| A value's share as a dot on its usual band is Few's bullet graph with a dot; position is read best (Cleveland and McGill, Heer and Bostock) | search-extract |
| Grey every value inside its band, one tone for the few that are not: a unique feature pops out (Healey and Enns) | search-extract |

The note's recommendation: a row a value, today's share a dot on its usual band, a tick for each comparison day, the
odd day in the warning tone, a value seen on one side only first as a ring at nothing. The bare "share of
difference" bars go. "71 in 100" stays as how sure the test is, small.

### Ask 4: one expanded day

| Finding | Mark |
|---|---|
| An inline side pane sits beside the content it details (Fluent 2, Apple's inspector, Carbon) | search-extract |
| SAP's flexible column layout: up to three columns, never start with three; expanding one minimises another; Back leaves full screen | search-extract |
| No system found endorses two detail surfaces about one item that sit apart from each other | search-extract |
| Lightroom's Loupe keeps a filmstrip in sync with the grid, the arrow keys step, one toggle goes back | search-extract |
| Jira's 2026 half-width preview panel drew complaints: too narrow to read, next and previous lost | search-extract |
| Change blindness is worst for a change far from where the person looked (NN/g) | search-extract |
| On very large windows a scaled-up expanded layout "isn't always the best user experience" (Google) | search-extract |
| Line length caps text columns, not the page | search-extract |
| Tabs hide what must be compared (NICE, Adobe Commerce) | search-extract |
| 26 of 32 people preferred an interface with an overview, though they were not faster (Hornbæk, Bederson and Plaisant) | search-extract |
| An expanded state needs a history entry, or Back skips (Baymard, NN/g) | search-extract |

The `merge` note measured what the eye had to travel. At 3440 × 1270 the overview was a 1,240 px block in the middle
(`max-width: 1240px` in `app/css/home.css`). A file's panel docked at the window's edge, 576 px of nothing from the
day's panel's right edge (`look` saw about 780 px from the card's edge). From 1,360 to about 1,530 px opening any file
folded the whole overview to one column, a second "it jumps when I click". It inventoried the two panels block by
block and found the same facts said twice, differently:

1. A check "not judged" in the day's strip and "Passed" in the file's list, on all three days looked at.
2. The same 11 outputs under different group names (Bronze against Evidence feeds, Control Posture v1 against
   Product).
3. The rows drawn up to four ways on the paused morning, over 28, 28 and 60 days.
4. On Mar 19 the file's panel drew "Logged in", a column the finding did not name.
5. On Mon Mar 11, "3 h" against "47 h" for how long the outputs waited.
6. Decide twice on screen with a file open.

Each is a bug whatever the layout. It drew three layouts: a month rail beside a day workspace, the month as a strip on
top, and the day card growing over the month with a spine. It ranked the rail first, as the cheapest for what it
gives. The `drill` note ranked the same shape first (the day takes over, the month a strip, with an address of its
own).

**What it changes.** One day, expanded in place, each fact once, the month kept as far as the room allows, the width
of a very wide window given to the drill and not to empty canvas.

### Ask 2: an all-clear day

| Finding | Mark |
|---|---|
| Status pages lead with one verdict, then one row a component in one shared form, one number each (Atlassian Statuspage) | search-extract |
| Green can mean no data; an all-clear must keep "checked and passed" apart from "nothing to judge" | search-extract (vendor and opinion) |
| Data quality tools count what was checked and passed, by kind of check (Great Expectations, Soda, Monte Carlo) | search-extract |
| Datadog's SLO widget shows headroom, the error budget left, not just "OK" | search-extract |
| Control rooms keep colour for the abnormal; normal is muted (ISA-101) | search-extract |
| An empty state takes the place of the element it stands for; keep the layout (Carbon) | search-extract |
| A sparkline says "fine" only with its normal band (Tufte's glucose example) | search-extract |
| Small multiples share a scale or say they differ (Wilke, ONS, Pew) | search-extract |
| Cause-based information belongs on dashboards, quietly, not as a page (Google SRE) | search-extract |

The `look` note said why the panel was hard to read: twenty small pictures, each scaled to itself, so a two-row
wobble looked like a cliff, with no usual band, no unit, nothing ranked and sixteen unnamed ticks. Picking such a day
moved only four thin corner brackets in the calendar, and the pink Wed 27 tile stayed the loudest thing on the page.
That is the "not focused" the fix above did not cure.

The `record` note warned against two easy pictures. The usual band State gives a value (the middle of the 28 days
before) is no signal: on Tue Mar 26, 40 of 124 coded values stood outside it, and every one passed. And the edge of
a file's rows range is not where the rows check speaks: in a gated flow a count is told only past a twentieth of the
expected count. Measured that way, every file used under a quarter of its room on Mar 26.

**What it changes.** The same skeleton as the paused day with calm content. One picture in place of twenty: every
file a mark on one lane by how much of its room toward speaking the day used, the closest named, in neutral ink.
Checks as counts by kind with "not judged" apart. The day picked made unmistakable.

### Ask 1: the curve

The `look` note: the two-bar histogram's loudest thing was the history, not today, and its "15" had no key. The old
curve, "the tall pink line at the far left and the hill on the right, with the break between them", read in under a
second as "far below the usual". It lacked what the last pass added: the gap's bracket with its number, the day's ring
in its state, a labelled band, the break on the axis. The `record` note checked that the curve needs nothing the
Spread lacked, and that it misleads on a young month (two earlier days drawn as a two-humped shape), so it falls back
to dots there. None of the days the rows picture leads on in February and March is young.

## The first rulings

Seven, the rulings the pass started from (the last pass's rules held unless one here said otherwise):

1. **Spread is the curve.** The Spread view draws the day's rows against the days before as the smooth distribution,
   the usual part darker, with the fourth pass's marks: one soft labelled usual band at most half the plot's height,
   the day a ring in its state's glyph with a line to the axis, the gap a bracket with its number, a far day beyond a
   break drawn on the axis. Few days before (a young month): dots, not a shape. No second copy of this picture
   anywhere.
2. **One expanded day, no second panel on the overview.** Drilling in (a file's name, a check, "See why", "Open the
   day", Enter on a day) expands the day over the room beside it. The file's panel never docks on the overview. Each
   fact once: one why, one what waits, one choice, one Decide. The month gives way only as far as it must: whole beside
   the expanded day where the window is wide enough, a rail of numerals and marks narrower, a week strip narrower
   still, and on a phone the day is the page. The expanded day uses the window's width, up to about 2,560 px. Escape,
   Back and a press on the month collapse it. ← and → go to the day before and after. It has its own address. Other
   views (Pipeline, Outputs, Audit, Status) keep the docked panel.
3. **A told-apart day shows values, not importances.** For each column the test credits: its values as rows, each
   the day's share as a mark on that value's usual band, with a tick for each comparison day. A value seen on one side
   only stands first, as a ring at nothing. Where a comparison day is the odd one, it is named and marked, and the
   headline says so in six words at most ("Findings: compared with a day in capitals"). "71 in 100" stays as how sure
   the test is, small. The bare "share of difference" bars go.
4. **A day with no finding keeps the paused day's skeleton with calm content**, and one picture in place of twenty:
   every file as a mark on one lane by how much of its room toward speaking the day used, all inside the line, the
   closest one named with its number, in neutral ink, never the unusual triangle or amber. Checks as counts by kind
   with "not judged" apart. What went out. When, against the usual time. What is coming. A file's own 28 days are a
   press or a hover away.
5. **The day picked is unmistakable** in the calendar, whether or not it needed anyone.
6. **The two panels' contradictions are bugs** and end with the merge: one source for a check's state, one grouping
   of what waits, one number for how long Mon Mar 11's outputs waited.
7. **The very wide window is a window the page is designed for**: 3440 × 1270 joins 1410 × 990, 1920 × 1080,
   1366 × 768, 1024 × 768 and the phone in every set of pictures and checks.

**The question for the maintainers** (not the prototype's to settle): a day published as unusual stays a comparison
day for the test that tells days apart, so the same days a month later are told apart from it by construction (Tue
Feb 20's capitals echo on Tue Mar 19, and nearly on Mar 20 and 21). Should a day that was itself unusual leave the
comparison set, or be offered for leaving ("Leave Feb 20 out")?

## The first build

Four engineers, one a part, then merged.

| Who | What they built | Where |
|---|---|---|
| The record | What a told-apart day is about, how calm a calm day was, one thing per fact | `app/js/state.js`, `scripts/make-data.mjs`, [STATE.md](../STATE.md) "Changed in round 5" |
| The stage | The day expanded in place, no second panel on the overview | `app/js/core.js`, `app/js/views/home.js` ("the day, expanded"), [SHELL.md](../SHELL.md) |
| The calm lane | One lane in place of twenty small pictures | `app/js/parts/calm.js` and its README |
| Why | Spread is the curve; a told-apart day shows its values | `app/js/parts/why.js`, `app/js/charts.js`, [CHARTS.md](../CHARTS.md) |

**The record** (commit `4b8c20d`). `State.apart(day, file)` says what the test found in values. On Mar 19 no value
of Status or Scanner moved, and the odd comparison day is found from the values themselves (equal once case is
ignored), read as "compared with a day in capitals". `data.js` gained the counts it lacked, Scanner's values on the day
and its comparison days: 916 bytes through `make-data.mjs`. `State.calm(day)` gives each file with how much of its
room toward speaking the day used, taken over the checks that ran on it, the closest call, checks counted by kind,
what went out and when against the usual time, the score and what is coming. On Tue Mar 26 the closest is Pen tests'
whole-day score at 0.61 of its room. One rule for a check's state: a check that had nothing to judge is "not judged",
never "passed", in `State.tests`, `State.file().checks` and `State.learned` alike. Mon Mar 11's outputs waited 3 h.
The 47 h elsewhere is how late the day's own file reached readers, another fact. `State.impact` gives one grouping of
what waits. A learned finding carries how far over its cut it stood (CMDB on Mar 17 by 0.001). `scripts/state-test.cjs`
gained cases O9 to O12 with the record's own numbers. A later commit (`bf555fc`) added `State.room(id, d)`, a file's
checks with the room each used on any day whose files arrived, not only on a calm day (case O14).

**The stage** (commit `975561e`). A view may claim a panel's subject (`core.js`): on the overview a file or a day
asked for through `App.openPanel` expands the day with that file open, and every other view docks the panel as
before. The expanded day held the headline, Why, the open file's evidence (`Panels.fileEvidence`: its checks opening to
their evidence, its rows, its history, "about the file" folded), what waits, the one choice with the one Decide and
the day's time line. The month stayed whole beside the day from 1,960 px of room (three columns at the owner's window
on a day that waits), became a rail of numerals and marks from 1,400 px and a week strip below that. Escape, Back and
the month's own name collapsed it. The arrows stepped to the day before and after. It was a history entry with an
address of its own (`#today-empty/day/2024-03-27/access_reviews`) that a reload keeps. The day picked got a wash and an
outline in the where-you-are colour, and the waiting day's tile stepped back while another day was picked.
`scripts/smoke.cjs` gained 22 cases: 314 of 314.

**The calm lane** (commit `34f0d82`). Every file a mark on one lane by the room it used. Marks that would touch pile
up, so the pile has height. The line where a check would have spoken is drawn and named. The closest call is ringed
and named with its check and its number, in ink (Tue Mar 26: Pen tests, whole day, 61%). Nothing on such a day is
amber or a triangle. A file's own 28 days are a hover away and the file a press away. Under the lane the checks are
counted by kind with "not judged" apart, whether the day went out on time, and what is coming where the record names
something. From 640 px the files stand as a ranked list beside the lane. The section is 188 px tall where the twenty
pictures took about 440.

**Why** (commit `c1a0002`). Spread draws the file's own distribution with the last pass's marks, and a young month is
dots. From 760 px Over time and Spread stand side by side and the switch goes. A told-apart day draws values: for each
credited column its values as rows, each the day's share on that value's usual band with a tick for each comparison
day, the odd day named in the picture's key (Tue Feb 20, in capitals) and the headline "Findings: compared with a day
in capitals". The share-of-difference bars are gone. A whole-day score a hair over its line is drawn magnified and
said so ("CMDB: a hair over its line"). `scripts/smoke.cjs` gained the builders' cases, all in a browser whose
scrollbars take room.

## Looked at

The merged page was pictured at 3440 × 1270, 1920 × 1080, 1410 × 990, 1366 × 768 and 390 × 844, with scrollbars
taking room, and looked at.

**What held.** Beside the month, the three day panels read well (`merged/sheet-collapsed-1410.png`). Tue Mar 26 leads
with "Published. Every check passed.", then HOW CLOSE: a pile of twenty dots on one lane, "✓ 20 of 20 inside", the
line marked "would flag" at the right, and Pen tests ringed on a stem with "Whole day 61%". Under it the checks as two
counts and a tick for on time, the 13 outputs in their product box, the day at 05:25. Tue Mar 19's headline is now
"Findings: compared with a day in capitals", and its Why is rows of values: ACTIVE, FIXED, NEW and RE-OPENED first as
rings at nothing, bracketed "Feb 20 only" in amber, then Open 67.2%, Fixed 31.2%, New 1.1% and Re-opened 0.5% and the
four Scanner values, each a dot on its band, and "told apart 71 in 100" small at the foot. Wed Mar 27's Spread is the
curve: a hill over the usual 1,433 to 1,441, a pink ring at 0 rows past a break, a bracket "−1,438". At 1920 × 1080 the
expanded day's story column is a good page (`merged/x-paused-1920x1080.png`): the headline, Why, the choice with
Decide, what waits and today's line, in a column beside the file's.

**What did not.**

1. **The open file's column was a list of sentences.** Fifteen rows of words, eleven of them "Not judged", then four
   sentences of rule text. 202 words on show at rest on the paused day at 1920 × 1080, and a column 2,064 px long in a
   913 px room. On Mon Mar 11 it said in words what Why's picture already drew beside it ("Last_state COMPLETED: 64%
   (usually 94-97%)…"). On Tue Mar 19 and Tue Mar 26 it ended in an empty state with a sentence ("The data carries no
   rows of this file…"). This was the fourth pass's fault again: sentences where the owner asked for pictures.
2. **At the owner's window two of three columns were mostly empty while the middle one scrolled**
   (`merged/x-paused-3440x1270.png`). The story column's picture was 170 px tall in 1,100 px of height, Decide and what
   waits stood in a third column that ended a third of the way down, and the file's list of words scrolled between
   them. The 1920 form, which puts the choice, what waits and the day's line under the story, was the better page.
3. **At the owner's window the page beside the month was still a 1,240 px island until someone drilled in**, and
   drilling in moved the month 680 px to the left.
4. **A day with no finding, expanded, was three quarters empty**, and so was a day whose cause is a published table
   (Thu Mar 7).
5. **The month's rail at 1920 was a card 977 px tall holding a 300 px month.** In the picture the month ends under its
   fourth week and the card runs on, empty, to the foot of the window.
6. Why kept its strip of fifteen marks in the expanded day, where the same fifteen checks stood beside it.

### The second rulings

A. **Where the room holds the month whole and the day in two columns (the view's room at least `WHOLE_MIN`), the day
   is always open.** The page has no collapsed form there: it opens on the month and the day in full, a press on a day
   changes the day, a press on a file changes the file's column. Nothing jumps, nothing pops, no island. The address
   is as it is. There the masthead has no Month button and Escape leaves the day alone. Below `WHOLE_MIN` nothing
   changes: the month with the day's panel, and the day expanded on a drill (rail, week strip, phone).

B. **Two columns, never three: the story, then the file.** The story column holds the headline, Why, then the choice
   with its one Decide, what waits, and the day's line, in that order, as the 1920 form did. On a day that waits,
   Decide is in view without scrolling at every size. Why draws large there: from 760 px of its own width its two
   pictures side by side, each at least 200 px tall where the column's height allows. It never leaves more than a
   third of its column empty while its own picture stands under 220 px.

C. **The file's column is pictures first.** Three versions are built side by side and one is chosen by looking.
   Whatever its form:
   - at rest it shows no sentence: glyphs, labels of three words at most, numbers, pictures. Words open on a press or
     stand in a hover card. No empty state with a sentence: what the data does not carry is not drawn;
   - every check of the file is on show with its state without scrolling at 1920 × 1080, and the checks with nothing
     to judge are one group (the empty file's eleven are one line), never a row each;
   - order: what stopped the day, what is unusual, then the rest by how close each came (`State.room`), then not
     judged;
   - it never repeats the picture Why draws for the same file and check beside it;
   - a check is `button[data-act=check][data-check=<id>]` with `aria-expanded`, its parts are sections with `data-sec`
     (`checks`, `columns`, `rows`, `history`, `details`), the file's name is `h3#ov-ev-name`.

D. **A day with no finding has a file open too**: the closest call's (Tue Mar 26: Pen tests), marked on the lane as
   the one open, and a press on another mark or row changes it. The lane in its wide form stands in the story column. A
   day whose cause is a table or a step shows that thing's own evidence in the second column
   (`Panels.subjectEvidence`).

E. **The rail's card is as tall as what it holds.**

F. **In the expanded day Why has no strip of marks** (the file's column is the strip, larger). Beside the month it
   keeps it.

G. **One source each**, carried from the first rulings: what waits is grouped by `State.impact(d).groups` everywhere
   it is drawn, a check with nothing to judge reads "not judged" everywhere, and "late 47 h" (how late the day's own
   file reached readers) and "waited 3 h" (how long the outputs waited) are different facts, each labelled where it
   stands.

Who owned what: one builder the stage (`home.js`, `home.css`, `core.js`, the look, the smoke and walk scripts,
SHELL.md), one the parts (`app/js/parts/*`, the panel, the charts, CHARTS.md), and one builder each version of the
file's column, each owning only its own try's two files. Between the stage and the parts, every part's context says
whether the day is expanded, and the parts give `Panels.subjectEvidence` for a table's or a step's day.

## Three versions of the file's column

Built side by side as tries that register the column's part (`OverviewParts.evidence`), and kept as made in
`process/tries/overview-5/`: `ev-lanes`, `ev-tiles`, `ev-profile`. Each was pictured on five days (paused Wed Mar 27,
unusual Tue Mar 19, decided Mon Mar 11, calm Tue Mar 26, and Sun Mar 17, the whole-day score a hair over its line) at
3440 × 1270, 1920 × 1080, 1410 × 990 and on a phone, beside the column as it was.

**ev-lanes: every check on one scale.** A head line of four facts as glyphs and numbers (on the paused day "0 /
1,433–1,441", "05:10", "1,438", "6"). Then one shared axis of room toward the line, a vertical rule marked "holds"
(solid) and "warns" (dashed), and every measured check a dot on its own lane against it, the figure at the right. On
Wed Mar 27 the Rows lane runs pink to a break and a ring marked "×20" at the far right, "0 of 1,437", and Scope is a
pause glyph on the line, "1,438 missing". Under the lanes the passed checks without a figure as word chips and "11
not judged" as one chip, then a bar chart of March with the day ringed. On Mon Mar 11 Shares ("−30 pt") and Pairs
("469 apps") are glyphs on the line, four lanes below them, then COLUMNS (Status's three values each a dot on a band)
and the first three rows. On Tue Mar 26 the four lanes all stand well left of the line and nothing is coloured.

**ev-tiles: a small picture a check.** Each check a card with a state border, a big number and its own small
picture. On the paused day two large framed tiles lead: Rows "0 of 1,437" as a ring at the left of a plain track
from 0 to 1,437, and Scope as two bars, "CMDB 1,438" against "here 0". On Mon Mar 11: Shares "−30 pts" with
"Completed −30 pts" and "Partial +32 pts", and Pairs "469" as "expected 0" against "today 469" with "pass × PARTIAL".
The passed checks are smaller tiles, each with its own little scale. Then VALUES (each column's share today stacked
over its usual share) and March as weekday-lettered squares.

**ev-profile: the file by its own columns.** A strip of figure tiles across the top (Rows, Scope, Columns, Fresh, and
on other days Whole day and Told apart). Then every column of the file with its type icon, a stacked share bar for a
coded column, a check pinned to the column it judges (on Mon Mar 11 "Shares −30 pt" and "Pairs 469" beside Last job).
Then the rows with the failing cell marked, and March as boxed numerals. On the paused day the column names stand over
empty dotted lines.

Words at rest, from each version's own measurements at 1920 × 1080, against 202 for the column as it was: lanes 16 to
60, tiles 29 to 38, profile 35 to 60. None showed a sentence. None scrolled at 1920 × 1080 or at 3440 × 1270. At
1410 × 990 each scrolled on some days (lanes on the unusual, decided and whole days, up to 893 px in 731).

**The judges.** Four, each alone, by looking at like-for-like pictures and reading the reports: the owner, a data
engineer with two seconds; the engineer on call at 05:40 who must choose between holding the day and keeping
yesterday's; a designer of data graphics; a designer of the product. Each scored six things out of 10: the picture,
where it sends the eye, the detail, honesty, fit, craft.

| Judge | ev-lanes | ev-tiles | ev-profile |
|---|---|---|---|
| The owner | 44 | 43 | 39 |
| The engineer on call | 45 | 43 | 36 |
| Data graphics | 44 | 41 | 41 |
| Product design | 46 | 39 | 38 |

**All four ranked them the same: lanes, then tiles, then profile.** Lanes because it is one instrument: every
measured check a mark on one scale against one line, the order itself the picture, a calm file plainly calm, and the
same grammar as the day's calm lane and Why beside it. In their words:

> One grammar, a dot on a lane against one dashed line, reads in two seconds on every day. (the owner)

> A real bullet-graph set of small multiples: every judged check on one shared 'room toward its line' axis.
> (data graphics)

> Tiles' framed cards and profile's KPI strip read as a dashboard placed next to a page. (product design)

**What they found wrong in the winner**, where they agreed:

- **Rows reads backwards.** 0 rows drawn at the far right past a break marked "×20", on an axis that measures room
  but does not say so: "A count of zero drawn at the far right reads backwards." (product design)
- **"x of y" reads as a fraction.** "'Rows 1,486 of 1,485' … put a count beside what looks like a total, yet Y is the
  expected middle … I would not ship this as it is." (the engineer)
- **The COLUMNS bands invent a scale.** On the calm Pen tests file, Fail and Not assessed stood outside identical
  bands: "The calm file therefore reads as two values off usual: an invented scale that contradicts 'Normal'." (the
  owner) This is the band the `record` note had warned of.
- **The checks that stopped the day show less than the calm ones.** On Mon Mar 11 Shares and Pairs got a glyph and a
  number, no lane and no picture: "the one check that warned shows less evidence than the calm checks below it." (the
  engineer)
- **The passed checks without a figure are a row of word chips**, not a picture.
- **"Values / Not assessed"** puts a value's name where a check's state would stand, and reads as "not judged".
- **March's bars name no measure.** On the paused day the tallest bar is the day with 0 rows.
- **The paused column ends a third of the way down** at 3440 and is half empty at 1920, "on exactly the day the
  engineer needs the most".
- **A check, pressed, falls back to sentences** in raw column names, "the 'falls back to words' habit the owner keeps
  naming".
- **The told-apart lane on Mar 19 repeats Why's "71 in 100"**, which bends ruling C.

**What each other version gives it.** From tiles, a stopped check drawn on its own honest scale: Rows as a ring on a
plain track of counts, Scope as two bars, Shares as each value with its points, Pairs as expected against today with
the pair named. Also tiles' stacked share bars, today over usual on a true 0 to 100% scale, in place of the fixed
bands. From profile, the pressed check's row of big numbers first ("0 ROWS · 1,433–1,441 USUAL · −100% OFF"), a check
pinned to the column it judges, and the rows with the failing cell marked.

Wrong in all three, the judges said: each draws its own month strip beside a calendar that already shows the month,
naming no measure; "Whole day" figures with no stated scale, and disagreeing between versions ("104%" beside 0.570
against 0.569); all three scroll at 1410 × 990 on the richer days.

### The third rulings: lanes is the frame, with what the judges asked for

The column, from the top (at rest no sentence; a label is three words at most and a number):

1. **Head.** The file's icon, its name (`h3#ov-ev-name`), its flow, its state, the way back to the day's cause where
   another file is open. Under it the facts about the file as a whole, each a pressable check with a label of one or
   two words in the label face, not a bare glyph: Columns (how many), Fresh (its export time), Scope (how many in
   scope), while they passed. One that spoke leaves this line and stands among the checks that spoke.
2. **Checks** (`data-sec=checks`), on one scale named once: the usual at the left, one line where a check speaks, solid
   and named "holds" where crossing it holds the day, dashed and named "warns" where it only warns.
   - **What spoke comes first, each with its own honest picture** (from tiles), never a bare glyph on the line: Rows as
     a ring at the day's count on a plain track of counts from 0 to the usual (never on the room scale, where 0 rows
     stood at the far right and read backwards); Scope as two bars, the list it is held against and what is here
     ("CMDB 1,438", "here 0"); Shares as each value that moved with an arrow and its points ("Completed −30 pt",
     "Partial +32 pt"); Pairs as expected against today with the pair named; a band, the whole day and told apart as
     their lane, past the line, in the state's colour with its glyph. **Where Why draws that very check for that very
     file beside it, the check is its glyph, its name, its number and an arrow toward Why, and no picture** (Wed Mar 27
     Rows, Mon Mar 11 Shares, Tue Mar 19 Told apart).
   - **The measured checks that passed**, the closest first, as lanes. The figure at the right says what each number
     is, never "x of y": the value, then what it is held against in the label face ("1,486 · usual 1,481–1,489", "2.2%
     · limit 5%", "0.60 · line 0.68", "63 · line 70"; three decimals where two would print the same on both sides). A
     band's lane names its subject as data ("Status · Not assessed", in the mono face), not as a line under the
     check's name where a state would stand.
   - **The checks that passed and have no figure in the record** are one group of small ticks with their count, one
     pressable tick a check (its name on hover, on focus and for a screen reader), as the day's strip draws them:
     never a row of word chips, never on the scale.
   - **The checks with nothing to judge** are one group: the dotted ring, the count, and the reason in three words at
     most where they share one ("empty file", "no time column"); their names on hover and on a press.
3. **Columns** (`data-sec=columns`): the file's coded columns that Why does not draw, each one line: its title, today's
   shares as one stacked bar on a true 0 to 100% scale with the usual's shares as a thinner bar under it in the same
   order (from tiles), a bad value hatched, a written band's limit a tick; a check that judges that column pinned to its
   line as a small pressable mark with its number (from profile). **Never a "usual band" a value's dot can stand
   outside of**: the record says those bands are no signal (40 of 124 values stand outside them on a calm day). An
   empty file's bar is an empty outline over the usual's. At most four columns. No line for a column with nothing to
   draw.
4. **Rows** (`data-sec=rows`), only where the data carries rows for the day: the first rows as a real table in the
   file's own column order, a glyph for what each column is in its head, the cells a finding is about marked by weight
   and a rule as well as tone (`td[data-mark=bad]` stays the hook), three rows at 1920 × 1080 and more where the column
   is tall, the count ("3 / 1,486"). It never makes a phone scroll sideways. No table, and no sentence, where there are
   no rows.
5. **The month** (`data-sec=history`): this file's month as bars on the same scale, a bar a day as high as the room its
   closest check used, the line drawn across and named, a day that spoke with its glyph above the line, days to come
   hollow, the day on show ringed, each day a press away. Its head says what the bars are in two words.
6. **About** (`data-sec=details`), folded: what the panel's About held.

**A check, pressed, opens in place, one at a time**: first a row of its numbers large with a label under each (from
profile: "0 rows · 1,433–1,441 usual · −100%"; "64% Completed · 94–97% usual · 33% Partial · 0.4–1.5% usual"; "1,438
in scope · 0 here · 1,438 missing"; "0.570 score · 0.569 line"), then its own picture drawn larger where it has one,
with both ends in its own unit, then at most two small lines from the record in the data model's words (a column by
its title, a value by its label, never "Last_state COMPLETED"), and for a written band the panel's own band with its
Change. Escape closes it and leaves the day alone.

**Room.** The column is 560 px wide at 1920 × 1080, 549 at 1410 × 990, 527 at 1366 × 768, 720 at 2560 × 1440, 928 at
the owner's window, 358 on a phone. Every check is on show without scrolling at 1920 × 1080, and the five days pictured
do not scroll at 1920 × 1080 or 3440 × 1270. Where the column is taller than what it holds, the pictures grow (taller
lanes, larger pictures of what spoke, more rows, a taller month) before any room is left empty. Nothing is added to
fill it.

**Where it lives.** It is the page's own: `app/js/parts/evidence.js` and `app/css/parts/evidence.css`, registered as
`OverviewParts.evidence`. `Panels.fileEvidence` and the page's fallback to it go. What it needs of the panel (a band
with its Change, the rows' table, About) the panel exports. The three tries stay as made.

**A table's or a step's day** (`Panels.subjectEvidence`, Thu Mar 7) is drawn in the same grammar: the same head, its
own tests as lanes where the record has a figure and as ticks where not, the files it is built from, who reads it.

On the month strip the third rulings differ from what the judges said: all four questioned a month of the file's own
beside the calendar, and the rulings keep it, as bars of the room its closest check used, with its measure named in
two words. The rulings are the later word.

## Always open, two columns

Rulings A, B, D and E as merged (commit `cd89345`, "The day is always open where the room holds it, in two columns").

From 1,960 px of room (`WHOLE_MIN`: the calendar whole, about 680 px, and a day of two columns, about 1,250 px, beside
it, which a 2560 or 3440 window gives) the overview has no collapsed form. It opens on the month whole and the day in
full. A press on a day changes the day, a press on a file changes the file's column. There is no Month button there,
Escape leaves the day alone, the address is never rewritten for the width, and the first frame is already the open
form. Below that nothing changes.

Two columns, never three: the story (the headline, Why, the choice with its one Decide, what waits, the day's line),
then the file. About half and half at 3440, and the story at least 760 px wherever the file keeps 560. A day with no
finding opens with its closest call's file, marked on the lane. A day whose cause is a table or a step shows that
thing's own evidence where the panels give it, and otherwise the story takes the whole width. The rail's card is as
tall as its month.

`scripts/smoke.cjs` has 109 cases on the overview, all run in both kinds of browser, scrollbars hidden and scrollbars
taking room.

## The file's column as built

The third rulings as built (commit `cff9f3c`, "The open file's column, as pictures: every check on one scale"). The
column is the page's own part now, `app/js/parts/evidence.js` and `app/css/parts/evidence.css`, registered as
`OverviewParts.evidence`. The three tries stay as made in `process/tries/overview-5/`.

**What came from each version.**

| From | What the column took |
|---|---|
| ev-lanes, the frame | The head's facts as pressable checks with a label; the measured checks that passed as lanes on one scale against one line, named "holds" (solid) and "warns" (dashed), the closest first; the checks with no figure as a group of ticks; the checks with nothing to judge as one group with its reason; the file's month as a bar a day of the room used, against the same line |
| ev-tiles | What spoke on its own honest scale: Scope as the list it is held against and what is here, Pairs as expected against today with the pair named, a count as a ring on a track of counts; a coded column as a stacked bar of today's shares over the usual's |
| ev-profile | A check pressed opens in place on its numbers, large, each with its label; a check pinned to the column it judges; the first rows as a real table, the cells a finding is about marked |

**What it looks like**, from the column pictured at 1920 × 1080, top to bottom.

*The paused morning, Wed Mar 27* (`paused-1920x1080-col.png`). The head: the file's icon, "Access reviews", "Evidence
feeds" and a rose "⏸ Held the day" chip; under it two chips, "COLUMNS 6" and "FRESH 05:10". Then the two checks that
held. Rows, which Why draws beside it, is its glyph, its name, "← WHY" with a dashed rule running on, and at the right
"0" over "usual 1,433–1,441". Scope is its glyph, its name and "1,438 missing", then its picture: a filled bar "CMDB"
to 1,438 and under it a dashed rose outline of the same length, "here", 0. No lane and no scale head stand on this day:
nothing measured passed. Then one chip, a dotted ring and "11 empty file". Then VALUES, with a key "TODAY" and
"USUAL": Status as an empty dashed rose outline over the usual's bar. Then ROOM USED: a bar a day for March against a
dashed line named "SPEAKS". Day 10 is amber with a warning triangle above it, past the line. Day 27 is rose, ringed by
a tall frame, past the line, its pause glyph at the top. Days 28 to 31 are hollow squares. Then "About", folded. The
lower half of the column is the month.

*The decided day, Mon Mar 11* (`decided-1920x1080-col.png`). "Backups", "Evidence feeds", "⏸ Held the day"; the
chips "COLUMNS 6", "FRESH 04:55", "SCOPE 1,486". The scale's head: "usual" at the left, then a solid mark "holds" and
a dashed mark "warns". Shares, which Why draws: "⏸ Shares ← WHY", "−30 pt" over "Completed". Pairs, which warned:
"469 apps", then "expected" as a thin tick at 0 and "today" as a tan bar to 469, and under it "Pass × Partial". Then
four lanes, a dot each on its track: Whole day "0.58" over "line 0.63", Told apart "63" over "line 70", Values with
"Status · Not assessed" over its track, "1.0%" over "limit 5%", and Rows "1,486" over "usual 1,481–1,489". Then a chip
"✓ 5 passed" with five ticks and a chip "◌ 1 no time column". VALUES: Status as "Pass 95%" over the usual's bar,
with the chips "✓ Values 1.0%" and "⚠ Pairs 469" pinned to its line. ROWS "3 / 1,486": a table of Application, Last
job, Last success, Recovery point and Status, each head with a glyph, the PARTIAL and pass cells set heavy over a rule.
ROOM USED: day 11 framed, its bar short and grey under the line with the pause glyph floating above it.

*The calm day, Tue Mar 26* (`calm-1920x1080-col.png`). "Pen tests", "✓ Normal"; "COLUMNS 6", "FRESH 04:40",
"SCOPE 460". Nothing spoke, so the lanes lead: Whole day "0.60 / line 0.68", Values "Status · Not assessed" "2.2% /
limit 5%", Told apart "51 / line 70", Rows "460 / usual 459", every dot well left of the line, nothing coloured.
"✓ 7 passed" with seven ticks, "◌ 1 no time column". Status as "Pass 97%" with "✓ Values 2.2%". The month, day 26
ringed, every bar under the line.

*A check pressed* (`decided-1920x1080-open.png`, Shares on Mon Mar 11). The row is lit and a box opens under it: four
large numbers with a label under each, "64% COMPLETED", "94–97% USUAL", "33% PARTIAL", "0.4–1.5% USUAL". Under them,
in sentences: "It only warns, but it holds a day when what it finds moves 25% of the rows or more: here 478 of 1,486,
32%.", "Values as common as usual." and "950 of today's apps with it; about 1,428 at its usual share." The rest of the
column moves down and the column scrolls.

**The numbers.** Before, on the paused morning at 1920 × 1080, the column showed 202 words at rest and was 2,064 px
long in a 913 px room. After, the builder pictured it on five days (paused, told apart, decided, calm, the whole day a
hair over its line) at four sizes, with scrollbars taking room (`ev/final-round1/report.txt`):

| Day | Words at rest, 1920 × 1080 | Words at rest, 3440 × 1270 | Scrolls at 1920 or 3440 | At 1410 × 990 |
|---|---|---|---|---|
| Paused, Wed Mar 27 | 20 | 20 | No | Does not scroll |
| Told apart, Tue Mar 19 | 33 | 37 | No | Does not scroll |
| Decided, Mon Mar 11 | 56 (38 outside the rows' table) | 65 (38 outside) | No | 898 px in 731: scrolls |
| Calm, Tue Mar 26 | 31 | 31 | No | Does not scroll |
| Whole day, Sun Mar 17 | 26 | 32 | No | Does not scroll |

So 20 to 38 words outside the rows' table, no sentence at rest, and no scrolling at 1920 × 1080 or 3440 × 1270 on any
of the five days. Nothing scrolled sideways at any size. 349 smoke cases passed, the overview's 121 again with
scrollbars taking room.

**What the builder left.** Mon Mar 11 still scrolled at 1410 × 990 (898 px in 731). A coded column's narrow segments
lost their value names: on Mon Mar 11 and Tue Mar 26 only "Pass" is named, the thin segments beside it carry nothing.
A table's or a step's day (Thu Mar 7) was not yet drawn in this grammar. And the pressed check fell back to more
sentences than the ruling's "at most two small lines", one of them, "Values as common as usual.", under a check that
held the day.

## Judged as a whole

### Who judged and how

Five judges went over the whole page as merged, each alone and through one lens:

| Lens | What it looks for |
|---|---|
| The hand test (*glance*) | The owner's eyes: is the decision reached by looking, with the sentences covered? |
| The engineer at seven (*seven*) | The pipeline's owner at 07:05 in the dark, at the owner's window and on a laptop: decide with confidence, then walk the month |
| The evidence (*signal*) | Mark by mark: what each encodes, whether it reads at a glance, whether it could mislead; three numbers checked against the record |
| The craft (*craft*) | One designed thing: one vocabulary of marks, one rhythm, no column mostly empty, each form of the month designed |
| Holds everywhere (*holds*) | Every picture, and what pictures lack: the keyboard, focus, resizing across every threshold, the phone, the themes, other views |

They judged from like-for-like pictures of 21 states at seven window sizes (3440 × 1270, 2560 × 1440, 1920 × 1080,
1410 × 990, 1366 × 768, 1024 × 768 and the phone at 390 × 844), taken in a browser whose scrollbars take room, the
expanded day's columns and the month cut out at twice the density, a few states again in the light scheme, and the
file's column alone on five days with the builder's numbers. They could drive the page themselves for what a still
picture cannot show (a press, the keyboard, a resize), and several did. Each returned its read, a score, a mark
for each of the four asks, the problems worst first with the file each belongs to, what must be kept, and whether it
would show the page to the owner as it stands.

### Round one

| Lens | Score | Show it? |
|---|---|---|
| The hand test | 6 | After the majors. "The paused morning can be shown today." |
| The engineer at seven | 6.5 | After the blockers. "With those two fixed it is clearly better than what the owner saw." |
| The evidence | 5.5 | After the blockers: the told-apart values and the held day's month bar "show positions the record does not hold" |
| The craft | 6 | Not yet: the empty bottoms and dead margins at the owner's window, and Tue Mar 19's reversed colour key |
| Holds everywhere | 6 | Not yet: first the Pairs check "that opens on 'Columns go together as usual.' on the day it spoke" |

**59 problems: 5 blockers, 30 majors, 24 minors.** All five would show the paused morning. None would show the rest.

**The blockers.** Four problems, one of them raised by two judges:

1. **An opened check drew itself twice and contradicted itself** (the engineer at seven, holds everywhere). Pressed on
   Mon Mar 11, Pairs drew its "expected 0 / today 469 · Pass × Partial" bars on its row and again in the open box,
   which then ended with "Columns go together as usual." under a warning that they do not.
2. **A held day stood under the line in the file's month** (the evidence). Backups was held by Shares on Mon Mar 11,
   but the record's room list has no Shares entry, so the bar took the whole-day test's 0.751 and stopped about 70% of
   the way to SPEAKS: "A held day looks calm in the file's own history."
3. **The told-apart values had no shared scale** (the evidence). Each row was scaled to itself: Open at 67.2% and
   Fixed at 31.2% stood at the same place, scn-dc-west at 19.6% stood right of scn-cloud at 52.9%. "A position
   therefore implies a share the record does not hold, and the reader cannot see what is odd."
4. **Tue Mar 19's colour key reversed between its two pictures** (the craft): amber was Feb 20 in the values and Mar
   19 in the 28-day chart beside it, and the chart said "chance", "noise" and "told apart 71 in 100" at rest.

**The majors**, by part of the page:

- *The file's column* (8). The held day's bar under the line, again (the hand test). The opened Pairs' "as usual"
  line, and its bars drawn twice (the evidence, the craft). The room scale named its origin "usual" with no number, so
  "0.60 · line 0.68" drawn at 61% looked wrong "to anyone who divides" (the evidence). The check Why draws left "an
  empty full-width dashed lane labelled '← WHY'" (the craft); "The one check that matters has no mark, while every
  calm check gets a dot" (holds everywhere). A values bar's segments lost their names below about 2,300 px ("25%",
  "23%", "17%"), and "Status · Not assessed" stood over a measured 2.2%, cut to "Not assess…" at 1410 (holds
  everywhere).
- *Why* (8). Sun Mar 17's whole-day test was a histogram again, "the exact picture the owner asked to drop" (the hand
  test, the evidence). Scanner's four rows showed nothing odd and nothing said why it was listed, so the owner's "what
  about Scanner is odd" stayed open (the hand test, the engineer at seven). The 28-day "chance / noise" chart was "the
  one picture I could not read at all" (the hand test). The told-apart number was said three ways (the engineer at
  seven, the evidence). The usual bands were almost invisible and Mar 19 a small white dot (the craft).
- *Spread* (1, and four minors saying the same): the usual drawn as a filled rectangle about 60% of the curve's
  height, which "reads as one more distribution bar" (the evidence).
- *The calm day* (4). Its closeness drawn twice, a dot swarm and a 20-row list of the same percentages; "Whole day
  61%" in the story against "0.60 · line 0.68" in the file's column, "which an engineer reads as 88% of the line"
  (the hand test, the engineer at seven); at 1410 only the swarm, 19 of 20 dots unnamed; at 3440 a plot about
  450 × 200 in a column 1,700 wide (the craft).
- *The page* (7). At 3440 the frame stopped about 330 px short of the window's right edge, with about 300 px between
  the sidebar and the month, and the columns were 40 to 60% empty below their content (the hand test, the craft). At
  1920 the rail was a 270 px month over about 650 px of nothing (the craft). The docked panel and the expanded day
  ordered the story differently (the craft). The pinned choice cut Why's ring at 1366, 1024 and on the phone (the
  craft, holds everywhere). Focus fell to the page's body on a resize, and Escape then did nothing (holds everywhere).
- *The day cell* (1): two days lit at once, the focus ring on one and the brackets on another, "the 'not focused'
  feeling the owner named" (holds everywhere).
- *The look* (1): in light, the month's bars and the tan bars well under 3:1 (holds everywhere).

Words read to decide, by the hand test's count: about 6 on the paused morning, about 25 on Tue Mar 19, about 5 on the
calm day, about 15 on the table's day.

**What all five said must be kept.** The paused morning as it is: the drop to a ringed 0 with "−1,438", the curve with
its break, Keep against As is as two bars, one Decide, the rose box of what waits. No second panel: the story and the
file side by side, always open at the owner's window, the arrows walking the days. "Feb 20 only" on the capitals and
the headline that names them. The lanes on one scale with "holds" solid and "warns" dashed. Scope as "CMDB 1,438"
against an empty "here 0". The rows' table with the finding's cells marked. No sideways scroll anywhere, one filled
button a screen, every text size on the scale.

### The fourth set of rulings

The designer ruled on the first round. Where judges disagreed, the rulings were the later word, and a line of the
judges' list not ruled on was to be done by the file it belongs to. The owner's steer governed: pictures first, a label
three words at most and a number, no sentence at rest but the headline. Rulings 27 to 29 were added from the
walkthroughs' rehearsal (below).

*The told-apart day* (`parts/why`, with `charts`):

1. **One true axis.** Every row of the values picture stands on one axis from 0 to 100%, drawn once with its ticks (0,
   25, 50, 75, 100). The day's mark, the value's usual and each comparison day's tick stand at their true shares. So
   "ACTIVE: Feb 20 at 67%, today a ring at 0" and "Open: today at 67%, Feb 20 at 0" show the swap by standing at the
   same place. (The rows were each scaled to themselves: a position said a share the record does not hold. Blocker.)
   Whether the capitals stand as their own rows above today's or share a row with the value they spell (Open with
   ACTIVE) is the builder's to choose by looking; the axis is not.
2. **The picture says the verdict.** Its key is the conclusion, as two marks with three words each: the day's ring
   with "Mar 19 as usual", the amber tick with "Feb 20 in capitals". The usual is a band that can be seen (3:1) and
   the day a ring 12 px across inside it.
3. **Scanner is one row.** The record does not say why the test credits it and its mix is the same on every day
   compared: one row, its values' marks on their usual, labelled "same every day". Never four rows that show nothing.
4. **The score is said one way, once.** The 28 days of the test's score are dots against one line at 70, drawn and
   named "warns 70", with y ticks at 50, 70 and 100; the day is its ring at 71, Feb 20 its own point, named. No
   "chance", no "noise", no separate "71 in 100" meter at rest. The same words as the file's column ("71 · line 70").
5. **Amber marks what is odd**, in both pictures: Feb 20's ticks in the values, and in the strip each day whose score
   passed the line, named by its date. Mar 19's own values are ink.
6. **No histogram anywhere in Why.** The whole-day test (Sun Mar 17) draws its days' scores as the same smooth curve
   as Spread: one axis with numbers, the line where it is odd as a rule with its value, the day a ring on a stem past
   it, the gap a bracket ("+0.001"). Its columns that did not move are one row ("columns as usual"), not four of
   numbers.
7. **Spread's usual is not a box.** The area under the curve between the usual's edges is tinted and a thin band (6 to
   8 px) on the axis is named "usual 1,433–1,441"; nothing filled stands above the curve. The bracket's far end
   stands at the usual and says so. A learned test's line over time carries its value on the y axis.

*The file's column* (`parts/evidence`, with `panels`):

8. **An opened check is one picture and no contradiction** (blocker). Opening replaces the row's picture (the row
   keeps its glyph, name and number); the open box shows the numbers large, then the picture once, larger. A check
   that spoke never prints what the check looks for ("columns go together as usual"): its lines are the finding's, in
   the data model's words. "223 days never" reads "never in 223 days".
9. **A day that spoke stands past the line in the month** (blocker): held or unusual, its bar crosses the line in its
   state's colour under its glyph, whatever check has a figure. The chart is at most about 180 px tall, its scale tops
   at the larger of 1.25 times the line and the tallest bar, the line carries its name, the open day's number never
   touches its frame, and every bar is 3:1 against its ground in dark and in light.
10. **The check Why draws is one compact row**: its glyph, its name, its number at the size of the others that spoke,
    and the arrow toward Why; no lane, no dashed rule, no taller than 32 px.
11. **One currency, named: room used.** The scale's head says it once ("room used", the usual at its left end, the
    line named at its place). Each lane's figure is the room as a percentage, large, and under it in the label face
    the raw value against its line ("61%" over "0.60 · line 0.68"). The day's calm picture says the same number for
    the same check. In an opened check, both ends of its scale carry their values.
12. **A band's subject reads as data**: under the check's name, left-aligned, mono 11 px, as column = value ("Status =
    Not assessed"), never cut with an ellipsis, never above the track.
13. **Every segment of a values bar is named** at every width (its first letters, or a key under the bar); never a
    bare percentage. Each column's pinned check stands on its own row. An empty file's values row draws the usual at
    full strength and today's as a thin outline labelled "0 rows".
14. Smaller: what spoke shows its number at one size (Rows' "0" as large as Scope's "1,438"); the not-judged group
    reads "11 not judged" with its reason as a second small label ("file empty"), so that it cannot be read as eleven
    empty files; the rows' table marks only the cells of the finding (Partial with Pass; not Completed); one chip
    style and one heading style, 24 px between sections and 12 between rows; Mon Mar 11 does not scroll at
    1410 × 990.
15. **A table's or a step's day is drawn in this grammar** (`Panels.subjectEvidence`): its own tests as the compact
    row toward Why, lanes where the record has a figure and ticks where not, the files it is built from, its month as
    bars of room used; it fills its column as a file's does. The dead `fileEvidence`, its store and the page's
    fallback go.

*The day with no finding* (`parts/calm`, with `parts/cell`, `parts/waits`):

16. **One picture a size.** Where the part is wide (the open day) it is the ranked list alone, across the column: a
    row a file, its name, its bar toward one line drawn once down all the rows and named, its room as a percentage;
    the closest call first and marked in ink; the file open beside it marked. No swarm beside it. Where it is narrow
    (the day's panel) it is the lane, with its three closest named.
17. The closest call says the same numbers as the file's column: the room as a percentage, and its raw value against
    its line under it in the label face.
18. **One day is current.** In the month, the arrow keys move the day picked (the panel follows), so the focus ring
    and the picked day never mark two days. The picked day's cell carries a wash strong enough to stand out of its
    week on a day with nothing in it. The week strip's tiles carry the month cell's glyph for the day.
19. What waits grows where its column is wide (larger tiles, the product's box across the column) before room is left
    empty under it.

*The page* (`home`, with the look):

20. **The open form fills the window.** Its cap goes from 2,560 to 3,120 px: at the owner's window the month and the
    day end 24 px from the view's edges, as the masthead does, and the width goes to the two columns, not the month.
21. **No column stands mostly empty at the owner's window.** Where a column is taller than what it holds, its
    pictures grow first (Why up to about 420 px, the ranked list, what waits, the file's lanes, rows and month): on
    the paused, told-apart, decided and calm days no column shows more than about 15% of its height empty at
    3440 × 1270.
22. **The rail earns its height** (the 1920 form): under the small month, the month's days that needed a look, a row
    each (its glyph, its date, the file's short name and its number), the open day marked, a press away; it fills the
    rail and scrolls inside it if it must.
23. **The choice never covers a picture.** Where the story scrolls and the choice is pinned at its foot, the story
    keeps that much room under its last picture; the day's ring and the axis under it are never cut (1366 × 768,
    1024 × 768, the phone). The story column does not scroll for a sliver (18 px at 1920 × 1080).
24. **The address follows the day in the always-open form too**: picking another day writes it into the address in
    place (no step of history); the day the page opens on stays `#today-empty`. Expanding is a step: Back after
    Escape returns to the expanded day and Forward undoes it. A file's id the record does not know opens the day's
    cause.
25. **Focus survives a redraw.** After the expanded day is drawn again (a resize across a form, a day picked), the
    focus is on the same thing as before, found by its hooks; Escape closes an open check, then the day, from wherever
    the focus is.

*The record* (`state`):

26. A learned test with nothing to judge is `notJudged` for a table and a step as it is for a file, and the two
    stopgaps in `why.js` and the panel go. On Tue Feb 20 Findings' told-apart and whole-day tests stand past their
    lines while their state is "passed": find out which the record means and make State say one thing.

*From the walkthroughs' rehearsal:*

27. (`parts/evidence`) In the file's column a lane's figure spills past the column's edge where a band's or a share's
    subject is a long label: Logging on Tue Mar 5 and Wed Mar 6 shows "-3…" and "Log pipeline, data cen" cut at the
    right. Nothing is cut and nothing passes the column's edge at 549 px; a long label wraps or is shortened by the
    record's short names.
28. (`home`) After `State.advance()` (the next morning arrives), `App.go('overview', {}, { replace: true })` leaves the
    page on the day chosen before, not the new morning's day: with no day asked for, the overview shows the day
    `State.verdict()` is about.
29. (`parts/evidence`) These hooks are now relied on by the walkthroughs and are the part's public ones: document them
    in `app/js/parts/README.md` and keep them: `.evx-detail` (the opened check's box, `hidden` while closed),
    `.evx-bigs` (its row of large numbers), `.evx-why` (why a check that only warns held the day),
    `[data-act=check-change]` on a written band, `td[data-mark=bad]`, `[data-act=week-day][data-day]` on the week
    strip (home).

**Kept** (the judges' own list, not to be lost in fixing): the paused morning as it is: the drop to a ringed 0 with
its bracket, the curve with its break, Keep against As is as two bars, one Decide, the rose box of what waits. No
second panel; the story and the file side by side, always open where wide; the arrows walking the days. "Feb 20 only"
on the capitals and the headline that names them. The lanes on one scale with "holds" solid and "warns" dashed; the
ticks; the not-judged group. Scope as two bars; Pairs as expected against today with the pair named; Shares' brackets
on a true 0 to 100% with "rows moved 32% · holds at 25%". The rows' table with the finding's cells marked by weight
and rule. The file's month against its line, which answers "has this file done it before" at a glance. The arrow
toward Why in place of drawing a check twice. The opened check's large numbers with a label under each. The day's line
on a decided day. Glyphs on every state. No sideways scroll at any width; nothing flips; one filled button a screen;
every text size on the scale.

### The first fix round

Five engineers, one a group of files, each on a branch of its own; then a merge. Each pictured their work with
scrollbars taking room and ran the smoke and State tests before handing it in.

| Engineer | What they did |
|---|---|
| The file's column | Rulings 8 to 15, 27 and 29. An opened check hides its row's picture and never prints what the check looks for ("never in 223 days"); a held or unusual day's bar stands at least 1.15 times the line in its state's colour; the check Why draws is one row of at most 32 px; every lane says its room as a percentage over its raw value; "Status = Not assessed" under the name; segments named by their first letters, then a key; "11 NOT JUDGED · file empty"; only the finding's cells marked; a table's day drawn by the same part; the panel's dead file-evidence code removed. Mon Mar 11 at 1410 × 990: 731 px in 731, where it was 898 |
| Why | Rulings 1 to 7. One axis 0 to 100% (Open's ring 2.15 times as far right as Fixed's); the two-mark key; Scanner one row, "same every day"; the 28 days as dots against "warns 70"; Sun Mar 17 as a curve with "warns 0.569", the day at 0.570 and "+0.001"; Spread's usual a tint under the curve and a 7 px band on the axis, its bracket now "−1,433 to usual". Why aims at about 0.38 of the story column, 200 to 420 px |
| The calm day and what waits | Rulings 16, 17 and 19. The ranked list alone across the open day, one dashed line down every row named "would flag", Pen tests first at 61% over "0.60 · line 0.68"; beside the month the lane with its three closest named; what waits spans a wide column and names its tables |
| The page | Rulings 18, 20 and 22 to 25, 28. The open form's cap 3,120 px: at 3440 the month now starts at 276 and the day ends at 3396, where they were at 556 and 3116, columns of 1,208 px each; the arrows move the day picked; a stronger wash on the picked day; glyphs on the week strip; the rail's list of days that needed a look; the pinned choice clear of Why; the address and history; the focus found again after a redraw; solid mark tokens at 3:1 in light |
| The record | Ruling 26: a table's or a step's learned test with nothing to judge is "not judged" (Platform impact's hours on Thu Mar 7 had read "passed"), and every such test says why |

**Tue Feb 20, three causes.** The record's engineer walked every daily file on every day and found seven tests whose
state and figure disagreed. The commit "The record says one thing about a test's state and its figure" (`d878514`)
names three causes:

1. The record keeps a day's lead finding and at most four others, so the told-apart test's own finding on Feb 20 had
   been cut, although its numbers say it spoke (a score of 1). State restores it from the numbers, and the test now
   reads unusual.
2. The whole-day test stays quiet when louder findings name its columns (Findings on Feb 20, Logging on Mar 5 and 6).
   It is still "passed", and now carries `aside` with the checks that spoke for it.
3. A count's line was a twentieth of the expected rows with no floor for small files, which put the 14-row control
   catalogue past its line on Mar 28 and 29. The line is now the larger of the two, as the app has it.

`scripts/state-test.cjs` gained O15 (every table and step on every day: "not judged" only with a reason) and O16
(fails where a passed test stands at or past its line or one that spoke stands under it): 53 ok.

**The walkthroughs' rehearsal.** Four of the eleven walkthroughs pressed things in a panel docked on the overview,
which was gone. They were brought to the day that opens in place (`9882728`): b2 opens the Shares check on its numbers
and the rows, b3 the check that only warns but held the day, b4 the written band from the file's column, c4 lands on
Scope as "CMDB 1,438 / here 0". All eleven rehearsed clean in the dark scheme. The rehearsal found three things, which
became rulings 27 to 29: Logging's figures cut at the column's edge, the page staying on the day before after the next
morning arrived, and the hooks the scripts lean on.

**What the engineers left.** The file's column let its month reach 280 px in a window 1,200 px tall or more, against
ruling 9's "at most about 180", and left the choice to whoever rules; an opened check could still make the column
scroll at 1410 × 990; Access reviews and the table's day still left 19% and 26% of the column empty at 3440. Why on Feb
20 showed the lower-case statuses going to nothing but not the capitals arriving. The page did not change the docked
panel's order of the story ("a decision for the owner or the next round") and set the open form's edges by the
masthead's content, 36 px inside the view where ruling 20 said 24.

**The merge.** The four page branches merged without a conflict, beside the record's own commit. Two checks failed
where the fixes met, and were put right. A case of the expanded day still looked for the lane's marks on a day with no
finding, where the open day now draws the ranked list's rows. At 1920 × 1080 the story column stood 4 px over its
room, since Why's picture may stand up to 8 px over the height it aims at: its aim now leaves 24 px, and where the rest
of the column is short it takes the room left, up to 420 px. Then all passed: 375 smoke cases, the overview's 147 again
with scrollbars taking room (`434b66c`, "The whole page, judged once and fixed").

### Round two

The same five lenses, alone, from the same kinds of pictures of the page after the fix round. What it looked like at
the owner's window: on the paused morning the month now starts just right of the sidebar and the day ends level with
the masthead; the file's column leads with "⏸ Rows ← WHY 0 apps" and "⏸ Scope 1,438 missing" in one size, then "11 NOT
JUDGED · file empty", and what waits is a wide box. Tue Mar 19's values stand on one axis from 0 to 100% under the key
"Mar 19 as usual" and "Feb 20 in capitals", the capitals' amber ticks at 67 and 31 with today's rings at 0, Scanner one
row "same every day", and beside it the 28 days as dots against "warns 70" with the day ringed at 71. The calm day is
one ranked list of twenty files across the column toward one dashed line, Pen tests first. At 1920 the rail lists
"NEEDED A LOOK 11" under its month.

| Lens | Round 1 | Round 2 | Show it? (round 2) |
|---|---|---|---|
| The hand test | 6 | 7.5 | "Yes, after the first two problems are fixed": Mon Mar 11's file column must lead with the hold, and Sun Mar 17's step line must go |
| The engineer at seven | 6.5 | 7.5 | "Yes. Nothing I saw is a blocker." Two things first: Status and Scanner left out of the told-apart day's file column, and two days marked after Escape |
| The evidence | 5.5 | 7 | After the blockers: one today and usual encoding, Feb 20 showing its capitals |
| The craft | 6 | 7 | "Not yet, though I would show the paused morning and the calm day today": Mon Mar 11's held bar under its line |
| Holds everywhere | 6 | 7.5 | After the majors: "Fix those four and I would show it today" |

**53 problems: 2 blockers, 24 majors, 27 minors.**

**What became of round one's.** Each judge said what became of the blockers and majors its own lens had raised.

| Lens | Blockers | Majors ended | Partly | Not |
|---|---|---|---|---|
| The hand test | | 5 | 1 (the columns at 3440: the table's day and Sun Mar 17 still a quarter empty) | |
| The engineer at seven | 1, ended | 4 | | |
| The evidence | 2: one ended, one partly | 4 | 1 (the room scale's left end still carries no value, "acceptable as ruled") | |
| The craft | 1, ended | 5 | 2 (the told-apart bands; columns still empty at 3440) | 1 (the docked panel's order) |
| Holds everywhere | 1, ended | 5 | 2 (segments cut at narrow widths; focus kept but off screen) | |

Of round one's blockers: the opened Pairs check is one picture with "never in 223 days" and no "as usual" (ended,
raised by two judges); the one axis is true (ended, one Scanner mark unnamed); the colour key is one and "chance" and
"noise" are gone (ended); the held day's bar now crosses SPEAKS, "but by about 6 CSS px, in plain ink/white with no
break mark. … A hold that moved 32% of rows reads as a hair over." (partly, the evidence). Of the 30 majors, 23 ended,
6 partly and 1 not.

**The two blockers left.**

1. **A held day still did not clearly stand past its line** (the craft): "Mon Mar 11 held the day (its glyph is a
   pause), but its bar in the file's month is white and stops just under the dashed 'SPEAKS' line." The evidence saw
   the same bar cross by about 6 px; either way, two holds read as a near miss and a far miss.
2. **The values bars encoded today and the usual opposite ways on different days** (the evidence). On the paused day
   the thick bar was the usual, under the key "▭ TODAY ■ USUAL"; on Mar 11, 19 and 26 the thick bar was today, with
   no key, "and the only word 'USUAL' is set beside the thin bar but reads as naming the thick one. Mar 11's Fail above
   its usual cannot be seen."

**The sharpest majors left**, in the judges' words:

- The told-apart day's file column "leaves out the columns the finding is about": it drew Logged in and Severity, not
  Status or Scanner, "so the place that should confirm 'today's Status is as usual' says nothing of Status" (the
  engineer at seven).
- On Mon Mar 11 "the file's column points at the wrong check": Pairs, which only warned, was "a tan 469 bar right
  across it", about 1,250 × 50 px, while Shares, which held the day, was one small row, and Last job, the column that
  moved, was never drawn (the hand test, the craft). The room scale's head stood over Pairs' bars, which ran past the
  line "on a scale it is not on" (the evidence).
- "The one line where a check would speak has four names on one screen": "would flag", "holds / warns", "SPEAKS" and
  "warns 70" (the craft).
- Sun Mar 17's 28 days drew the line as "a dashed staircase that jumps between about 0.55 and 0.61 every day", beside
  the curve's one "warns 0.569", and a row of four unnamed dots labelled "as usual" (the hand test, the engineer at
  seven, the evidence, the craft).
- Tue Feb 20, the day in capitals, "shows every status falling to 0.0% … and never draws the capitals that took the
  rows", under the headline "status Fixed almost gone" (the evidence).
- Two figures on Feb 20 the record does not hold: the rail's "Findings 0 rows" for a file with 7,847, and the file
  column's "−30 pt Medium" beside Why's −65 pt on Open (holds everywhere).
- Scanner's four marks carried two or three names, set between marks and different from one form to the next (the
  evidence, holds everywhere); the told-apart usual bands still could not be seen (the craft).
- After Escape at 1920, "Mar 25 carries the pick wash while Mar 26 keeps a white outline and a hover card … That is
  two days marked, the glitchy feel the owner described" (the engineer at seven). After a resize at 1024 and on the
  phone the focused, opened check was off screen (holds everywhere).
- At 1920 the month and its panel floated with about 200 px of dead band each side (the hand test, the craft); the
  rail mixed "1,060 rows", "9.1%", "64%", "score 0.707" and cut "Access r…" (the engineer at seven).

The hand test counted the words it had to read: about 6 on the paused morning, 10 on Tue Mar 19, 8 on Mon Mar 11, 4 on
the calm day, 5 on the table's day, and 6 on Sun Mar 17 "plus a chart I could not read". Holds everywhere: "What still
fails is detail, and the worst of it is about honesty, not layout."

**Who would show it.** The engineer at seven, yes; the hand test, yes after two fixes; holds everywhere after four;
the evidence after the blockers; the craft not yet. The fifth set of rulings counts it as two judges who would show it
now and three after what it rules.

### The fifth set of rulings

The same five judges' second round, ruled. What the fourth set kept stays kept; a line of the judges' list not ruled
on is to be done by the file it belongs to. The owner's steer governs: pictures first, a label three words at most and
a number.

*The file's column* (`parts/evidence`):

1. **A day that spoke stands clearly past the line in the month** (blocker, again: Mon Mar 11 crossed it by 6 px in
   plain ink). Every held or unusual day's bar runs to the top of the scale and ends in the break mark, in its state's
   colour (rose only while the day waits now; a held day that was decided in strong ink; unusual amber), its glyph
   above it. Two holds never read as a near miss and a far miss: neither height is the holding check's figure.
2. **One encoding for a column's values, on every day** (blocker: the thick bar was the usual on the empty day and
   today on every other). Today is the thick bar (12 px), the usual the thin bar under it (4 px), each named at its
   left in the label face ("today", "usual"), on every day. An empty file's today is a 12 px outline in rose, "0
   rows".
3. **The file's values include the columns the finding is about.** Every coded column is drawn, the finding's first
   (at most four, then "+N"): on Tue Mar 19 Status and Scanner, on Mon Mar 11 Last job with today's Completed 64% and
   Partial 33% over the usual and the Shares check pinned to it. ("Never repeat the picture Why draws" is about the
   check's own picture; the file's values are the file's.)
4. **What held the day leads; a warning never outshouts it.** The checks that spoke stand above the "room used" head,
   the one that held first with its number the largest in the column; the head stands directly over the first lane.
   Pairs' bars are no taller than a lane's mark and no wider than a lane's track, start at the lanes' x, and are in
   the warn tint. Scope's numbers stand at the right edge with the others. Opening a check never changes the pitch of
   the rows under it.
5. **The row toward Why says what Why says**: the same column, value and number Why leads with (Tue Feb 20: Status,
   Open, −65 pt; never "−30 pt Medium"), "+1" where the check spoke of more.
6. **One line, two styles, one key.** The line is drawn once; through a lane whose check holds the day it is solid,
   through one that only warns dashed; the head's key shows the two styles beside their words as a key, not at two
   places as if there were two lines. A whole-day test that stood aside (it scored past its line while louder checks
   named its columns: `aside` in State) is drawn past the line in ink with the word "aside", no glyph.
7. Names are never cut to fragments: a segment shows its whole label, or the record's short label, or nothing and its
   name in the key; two values never show the same letters. A lane's raw value never wraps in mid-phrase (under
   520 px of column it stands under the check's name). Each column's pinned check stands on that column's row (WAF:
   Status and Mode each their own). The rows' table gives each column the width of what it holds. The open day's
   number never touches its frame. An opened band shows the band and its Change and no second sentence.

*Why* (`parts/why`, `charts`):

8. **One gap, one number.** On the paused morning both of Why's pictures measure the fall to the usual and say so the
   same way ("−1,433 to usual"). The small figure at Why's top right is named ("rows").
9. **One straight line for a learned test's days.** Where the line a test is held to moves from day to day (the
   whole-day test), each day is drawn by its distance from its own line: the line straight at zero, named, the day's
   ring just over it with its "+0.001", y ticks in the score's units. No staircase.
10. **A row that says nothing moved is a tick and three words** ("columns as usual"), never marks on an unnamed axis.
11. **The usual can be seen.** In the told-apart values each value's usual is a block at least 10 px wide and 10 px
    tall at 3:1, the day's ring inside it. Every mark on Scanner's row is named, the same names in every form
    (staggered on two lines, or the record's short names); on a phone the axis shows 0, 50 and 100.
12. **The day in capitals shows the capitals** (Tue Feb 20 itself): its picture draws both sides of the swap on one
    axis, the four values that went to nothing and the four that arrived, as Tue Mar 19's does; and its headline says
    it (the record's reading: the values that arrived are the ones that went, in capitals).
13. Where the story is short (a table's day, a whole-day day), Why's pictures take the room left, up to about 520 px,
    before the column stands more than about 15% empty at the owner's window.

*The page* (`home`, `parts/cell`, the look):

14. **The rail says one kind of thing a row**: its glyph, its date, the file's short name (never a check's sentence,
    never cut), and for a count or a share its figure, for a learned test the test's short name ("whole day", "told
    apart"); never a raw score, never "0 rows" for a file that has rows: the figure is the one the day's headline is
    about.
15. **One day is current after Escape too**: the month shows the day that was open as the day picked, focused, and no
    other day keeps an outline or a hover card.
16. **Below the always-open width the month and its panel fill their view** up to 1,600 px (the panel up to 560 px,
    the month the rest), so that a 1920 window has no dead band either side; nothing else about that form changes,
    and the panel's fit holds.
17. After a redraw the thing that has the focus is in view (1024 wide, the phone). The story column never scrolls for
    a sliver (4 px at 1366 × 768 on Sun Mar 17). The way back to the month is one control in one form (its icon and
    "Month"; the icon alone only on a phone).

*The calm day and what waits* (`parts/calm`, `parts/waits`):

18. The ranked list's bars are in the look's data ink (the page's blue), the closest call in ink; a file at 0% draws
    no bar; "on time" carries its time. The line's name is the one word used everywhere for a line that stands for
    checks of both kinds: **"speaks"** (the calm list, the file's month); a single check's own line is "holds" or
    "warns".
19. What waits at the owner's window: the product's box uses its width (the held tables in columns, their names
    15 px), the layers' tiles stand at the top of their box. At 1410 × 990 its box is not cramped (13 px names, the
    dashboard's line clear of the edge).

*The record* (`state`):

20. Tue Feb 20's headline says what the record shows: its statuses arrived in capitals ("Findings: status in
    capitals", six words at most), found from the day's own values (each value that arrived is one that went, in
    capitals); `State.apart`'s reading for that day says the same.

Where this set and the fourth differ, this set is the later word: a held day's bar now runs to the top of the scale
with its break (it had only to cross the line), and the calm list's line is "speaks", not "would flag". It does not
settle the file's month's height (ruling 9's "about 180 px" against the 280 px the engineer let it reach in tall
windows), nor the open form's edges (24 px from the view in ruling 20, the masthead's 36 px as built).

### The second fix round

Five engineers again, one a group of files, each on a branch of its own, the record's first.

| Engineer | What they did |
|---|---|
| The record | Ruling 20. Tue Feb 20 reads "Findings: status in capitals", found from the day's own values and from no date: every value that arrived that day and stands on no earlier day must match one that went to nothing, spelled alike once case and stray spaces are put aside, with the same share of rows within two points (`renamedOf`, `twinsOf`; `spellingSaid`: in capitals, in small letters, with stray spaces, in another case). `State.cell(d).lead.numbers.renamed` lists each value beside the spelling that took its rows, and `State.apart`'s reading says the same words |
| The file's column | Rulings 1 to 7. A held or unusual day's bar runs to the top of the month's scale and ends in a break, in its state's colour under its glyph; today is the thick bar and the usual the thin one under it on every day, each named; every coded column is drawn, the finding's first (Status and Scanner on Tue Mar 19); what spoke stands above the "room used" head; the row toward Why says what Why leads with ("−65 pt Open +1" on Tue Feb 20); a whole-day test that stood aside is drawn past the line in ink with "aside"; no name is cut to a fragment |
| Why | Rulings 8 to 13. Both pictures of the paused morning say "−1,433 to usual", and the figure at Why's top right is named "rows"; the whole-day test's 28 days stand by their distance from their own line, one straight "warns" at 0 with the day's ring at "+0.001"; "columns as usual" is a tick and three words; each usual is a block at least 22 by 18 px; Scanner's four marks are named (Blank, dc-west, dc-east, cloud) and a phone's axis reads 0, 50, 100; Tue Feb 20 draws both sides of the swap, eight rows on one axis (Open −65 pt, ACTIVE +67 pt); Why may take up to 520 px |
| The calm day and what waits | Rulings 18 and 19. The list's bars in the data ink with the closest call in ink, no bar at 0%, "on time" with its time, the line named "speaks"; what waits is roomier at the owner's window (held tables in columns, 15 px names) and at 1410 × 990 |
| The page | Rulings 14 to 17. A row of the rail says one kind of thing (its glyph, its date, the file, the figure the day's headline is about); one day is current after Escape, and a day picked beside the month has its own address, written in place (`#today-empty/on/2024-03-25`); below the always-open width the month and its panel fill their view up to 1,600 px, the panel up to 560; the thing that has the focus is in view after a redraw; one Month control |

`scripts/state-test.cjs` gained O17 (values that went to nothing and came back spelled another way are said as
that): 54 ok.

**What the engineers left.** The story column still scrolls in the week form at 1410 × 990 (811 px of story in 731
on the paused morning, Decide in view without scrolling). A table's day (Thu Mar 7) leaves about a quarter of its
column empty at the owner's window: it has no more pictures that could grow. The collapsed form still orders the story
its own way, which the fifth set kept ("nothing else about that form changes"). The hover card's small told-apart
picture still draws the hundred squares; it never shows at rest.

**The merge.** The record's commit first, then the four page branches, without a conflict. Three things were put
right where the work met, and three more came from the designer's own look at the paused morning at 3440 × 1270:

1. *The rail on Tue Feb 20.* The page's engineer had the rail say "Findings −32 pt", the share of Fixed that only
   seemed to go; the record's engineer had found that the day is about capitals. The row now reads "Tue 20 · Findings
   · in capitals", from the record's own words (`OverviewParts.figure`).
2. *The look* still set the file's column's old fill variables, which nothing reads any more: removed, and the look
   built again.
3. *A gap under an empty file's checks.* The checks' section grew to a height made for lanes it did not have, which
   left 64 px between "11 NOT JUDGED" and the values where every other gap is 24: with no lane it stands at its own
   height.
4. *"Pass 95%" over an empty bar.* On an empty file the names are the usual's, but they stood over today's outline,
   and "0 apps" inside the 12 px outline was struck through by its edge. The names now stand in the key under the
   usual's bar, and "0 apps" over the outline's right end.
5. *A third of the column empty on the first screen the owner sees.* An empty file has no rows to show. The column
   now shows the rows readers still see: the first rows of the version they keep, from the record's sample of that
   day, headed by an eye and "readers see Tue Mar 26 · 7 / 1,438". It is what **Keep** gives, as data, and it fills
   the column to about nine tenths at the owner's window.
6. *A value cut in a narrow table.* Where the rows' table is narrower than its columns ask for (1920 and 1410 wide),
   every column shrank alike and a date read "2024-02-…". A column now gives way no further than its widest cell and
   nine characters of its head: heads may be cut, values never.

The third look is told in "As built".

## As built

### The third look

The same five lenses, alone, from the same kinds of pictures of the page after the second fix round and its merge
(`page3/`: 21 states at seven window sizes with scrollbars taking room, the columns cut out at twice the density, eight
states again in light, the file's column alone on five days).

| Lens | Round 1 | Round 2 | Round 3 | Show it? (round 3) |
|---|---|---|---|---|
| The hand test | 6 | 7.5 | 8 | "Yes. Nothing I saw is a blocker, and the four asks each come across by looking." |
| The engineer at seven | 6.5 | 7.5 | 8 | "Yes. Nothing I saw is a blocker." |
| The evidence | 5.5 | 7 | 8 | "Yes, after two majors": the unnamed usual bar, and a written band's room counted from 0 |
| The craft | 6 | 7 | 7.5 | "After two fixes, yes. There is no blocker left." |
| Holds everywhere | 6 | 7.5 | 8.5 | "Yes, today: no blocker or major from round two stands, and nothing breaks at any width, in any theme, or from the keyboard." |

**46 problems: no blocker, 13 majors, 33 minors.** Thirty-one of the 46 are about the file's column, the newest part.
Both of round two's blockers are ended: Mon Mar 11's bar runs to the top of its month with a break, and a column's
values are one encoding on every day. The evidence judge checked figures against the record (Pen tests' 61% is
(0.597 − 0.4695) / (0.68 − 0.4695); Completed at 63.9% against 94.2–97.4% is −30 pt; Spread's bracket is 0 against a
usual low of 1,433) and found each true.

**How the four asks are answered now**, by the judges' own marks out of 10:

| Ask | Hand test | At seven | Evidence | Craft | Holds |
|---|---|---|---|---|---|
| Spread is the curve | 9 | 9 | 9 | 8.5 | 8.5 |
| A day with no issues | 8.5 | 8 | 8 | 7.5 | 8 |
| What is odd on the unusual day | 8 | 9 | 8 | 8 | 8.5 |
| One place to drill in | 8.5 | 8 | 8 | 8 | 8.5 |
| Pictures, not sentences | 7.5 | 8 | 8 | 8 | 8 |

The hand test's count of words read to the decision: about 12 on the paused morning, 9 on the calm day, 14 on Tue
Mar 19. Holds everywhere drove the page from 3440 down to 390 and back with a check open: the focus stays on the
check and in view, one Escape closes the check and the next the day, Back brings the day back, and sampled every
60 ms the arrows settle at once, "so the layout does not flip".

**The thirteen majors are seven things:**

1. *The file's month drops the numerals of the two days beside the day on show* (four judges). On the paused morning
   Tue 26, the day readers see, has no number. "It looks broken, and on the calm day it is the kind of thing that
   reads as 'glitching'."
2. *The usual's bar cannot be read against today's* (three judges). A grey 4 px line with hairline gaps: on Mon Mar
   11 the fall of Completed from about 96% to 64% shows as "two faint dashes"; on Tue Feb 20 "ACTIVE 67% / FIXED 32%"
   stands over a usual that splits at the same place, so a day on which every value was replaced "reads calm".
3. *A warning still outshouts the hold* (two judges): on Mon Mar 11 Pairs' amber bar runs the width of the track
   while Shares, which held the day, is one row.
4. *The rows' heads are cut* where the column is narrow ("Applica…", "Last revie…"), and at 3440 the table stands in
   the left half of its column.
5. *A written band's room is counted from 0 under a scale that says "usual"* (the evidence): Pen tests' Values lane
   shows 44% used on a day the value stands where it always stands.
6. *Thu Mar 7 gives its largest picture to what did not move* (the hand test): 28 days of rows, where the finding is
   one value's share.
7. *A told-apart test at 100 reads "250%"*, which the evidence judge took for a cap. It is not: from chance at 50 to
   the line at 70, a score of 100 is 250% of the room. Kept.

### The sixth set of rulings

Twenty-six, from the third look (`rulings-5.md` in the pass's scratch; here in short). A line of the judges' list not
ruled on is done only where it costs nothing that was kept.

*The file's column:* (1) every day of the month keeps its numeral, the frame round the day on show no wider than its
own day, "speaks" clear of it, and a day that did not speak ends at least 6 px under the line; (2) the usual's bar is
6 px with visible boundaries, a moved value's name carries its move in the state's tone ("Completed 64% −30 pt"), and
where today's values are not the usual's the usual's segments are named under its bar; (3) a key entry is a name and
its number, no square; (4) Pairs is drawn on the scale of the file's rows (469 of 1,486 is a third of the track), 8 px
at most and in a quieter tint, and the check Why draws stays one row: two judges asked for a second picture of Shares
there, and the answer is no, the picture is in Why beside it; (5) the rows' heads are never cut: no glyphs under
560 px, a column as wide as the wider of its head and its widest value, and the table may grow by half where the
column is wide; (6) the second bar is "usual" on every row; (7) "+3 columns", not "+3"; (8) a check's subject stands
on its own lane's row, so the line runs unbroken; (9) "9 new" on Tue Feb 20, the values found; (10) no column scrolls
for a sliver; (11, 19) each theme has its own solid marks; (12) kept as they are: Scope's "1,438 missing" over its two
bars, the "holds / warns" key, the raw value under each percentage, and the 250%.

*Why:* (13) where the finding is a value's share and the rows did not move, the rows are a tick and three words, and
the share takes the room; (14) Scanner's row in the rows' own vocabulary; (15) the whole-day test's days name their
axis ("to line"); (16) Tue Feb 20's head says more than one column arrived in capitals.

*The page:* (17) what went out is one line where everything went out, the names a press away; (18) only the day
picked is lit; (20) the Month control shows only where a press collapses something; (21) the arrows turn the month at
its edges; (22) the calm list's rows stand at up to 26 px in a tall column; (23) the closest call's label beside the
month is two lines at most; (24) the sidebar's foot is not cut. (25) Left for the owner: one mark for "the day on
show" across the calendar, the file's month and the calm list; the collapsed form's order of the story.

*The record:* (26) a written band's room is counted from where the value usually stands: 0 inside its usual, 1 at the
band's limit. Pen tests on Tue Mar 26 is about 7% of its room, not 44%.

### The third fix round

Four engineers, one a group of files: the file's column, Why, the record, and the page around them.

| Engineer | What they did |
|---|---|
| The file's column | Rulings 1 to 12. Every day of the month keeps its numeral, the frame is exactly its own day's width, "speaks" is a key at the right of the month's head, and a quiet day's bar ends 6 px under the line. The usual's bar is 6 px with a tick at each boundary; a moved value's name carries its move ("Completed 64% −30 pt", "Partial 33% +32 pt"); on Tue Feb 20 "Open 66%" and "Fixed 32%" stand under ACTIVE and FIXED. Key entries have no square (a hatched bad value keeps its own). Pairs is a third of its track, 8 px, in a quieter tint. The rows' heads are whole at 1366, 1410 and 1920 (no glyphs under 560 px of column; a column as wide as the wider of its head and its values) and the table grows by half from 900 px. "usual" on every second bar, "+3 columns", the subject on its lane's row, "9 new", and no sliver of scroll at 1366 × 768 on five days. Both columns of the page now say "cloud", "dc-east", "dc-west" |
| Why | Rulings 13 to 16. On Thu Mar 7 the record has no daily series of that value's share (a table's shares are kept only on the days the check spoke), so the share's own picture takes the room, larger, with a second lane of the same share counted in rows ("log-dc results": 129 against a usual 146 to 181, −17), and the rows are a tick and "rows as usual". Scanner's row is blocks with the day's ring inside each. The whole-day test's days name their axis "TO LINE" and tick the lowest day (−0.09 on Sun Mar 17). Tue Feb 20's head reads "SHARES · STATUS +1". A file's share day is byte for byte as it was |
| The record | Ruling 26. A written band's room counts from the value's usual to the band's limit, by the one function that gives `State.file` its usual. 837 band figures over the record: 795 changed, all down, none across 1; the largest is Pen tests on Tue Mar 26, 0.435 to 0.071. On the calm day's list Backups goes from 21% to 5%, Access reviews from 15% to 6%, Key rotation from 12% to 3%; the closest call is still Pen tests' whole day at 61%. `state-test.cjs` O18: 55 ok |
| The page | Rulings 17 to 24. What went out is one line where everything went out (its tick, "13 / 13", thirteen tiles, each name on hover); only the day picked is lit, no week band beside the whole month; each theme has its own solid marks, made from its data ink by one rule and held to 3:1 on its panel and card in dark and light (`palettes.cjs`: 0 rule problems, 0 contrast failures); the arrows turn the month at its edges; the closest call's label beside the month is its name and "61%"; the sidebar's foot reads "Next: Thu Mar 28". Ruling 22 needed nothing: the list's rows already stand 30 px apart and its column is 6% empty |

**One ruling was withdrawn at the merge.** Ruling 20 hid the Month tab beside the whole month, after a judge read it
as a control that does nothing. It does something: it turns the day's panel to its Month face, the month's score and
the days that needed a look, which nothing else reaches while a day is picked, and two walkthroughs press it. The tab
is back, and its case in `scripts/smoke.cjs` now holds that it shows and what a press does.

**The walkthroughs.** All eleven were rehearsed on the page after the second fix round. Two leaned on what changed
there: after a day closes, the month now keeps that day picked, so the panel shows the day and not the month's tiles.
b2 rings Monday's ticked cell in the calendar where it rang a tile; b4 ends on the flag on Monday's cell.

**What this round leaves.** With what went out as one line, the story column on a published day stands a fifth to a
quarter empty at the owner's window (Tue Mar 19, Sun Mar 17, Thu Mar 7): Why's pictures already stand at their own
tallest, so lifting its limit changed nothing and was taken back. Beside the month at 1920 a calm day's panel is half
empty for the same reason. The file's column still scrolls at 1366 × 768 on three days (45 to 81 px, not slivers). On
a phone the usual's names under its bar are left out. One check proved flaky under load in every engineer's runs,
whatever they had changed (after a resize from 1920 to a phone, a press on the Pairs check that is still moving):
it now starts from a fresh page and gives the column twelve seconds to come to rest where it gave three.


### The page as it stands

**One place.** Nothing is docked on the overview. A press that drills in (a file's name, a check, "See why", "Open the
day", Enter on a day) opens the day where it is, as two columns: the story (the headline, Why, the choice with its one
Decide, what waits, the day's line) and beside it the file. What the month becomes follows the room:

| The view's width | A window of | The form |
|---|---|---|
| 1,960 px or more | 3440, 2560 | **Always open.** The month whole at the left, the day in two columns of about 1,208 px at 3440. No collapsed form, no Month button; a press on a day changes the day, a press on a file the file's column. The page grows to 3,120 px |
| 1,400 px or more | 1920 | The month beside its day's panel, filling up to 1,600 px. Expanded, the month is a **rail** (numerals and marks) with the month's days that needed a look listed under it, a row each: its glyph, its date, the file, the figure its headline is about |
| under that | 1410, 1366, 1024 | Expanded, the day's **week** is a strip on top |
| under 560 px | a phone | The day is the page, and the page scrolls |

Escape, Back, the Month control and a press on the month's name collapse the day where there is a collapsed form. The
left and right arrow keys walk the days. An expanded day has an address (`#today-empty/day/2024-03-27/access_reviews`),
and so has a day picked beside the month (`#today-empty/on/2024-03-26`).

**Why.** Spread is the smooth curve again: the usual a tint under it and a thin band on the axis, the day a ring in
its state's glyph on a stem, the gap a bracket with its number ("−1,433 to usual"), a far day past a break. No
histogram is left in Why: the whole-day test draws its days' scores as the same curve, and its 28 days by their
distance from their own line.

**The told-apart day** (Tue Mar 19) draws values, on one axis from 0 to 100%: each value the test credits as a row,
the day's ring on that value's usual, an amber tick for the odd comparison day. Its key is the verdict, "Mar 19 as
usual" and "Feb 20 in capitals"; Scanner is one row, "same every day"; the test's 28 days are dots against one line,
"warns 70", the day ringed at 71. The headline says "Findings: compared with a day in capitals". Tue Feb 20 itself
says "Findings: status in capitals" and draws both sides of its swap.

**A day with no finding** is one picture a size: a ranked list across the open day (a row a file, its bar toward one
line named "speaks", its room as a percentage, the closest call first and in ink, its file open beside it), and beside
the month one lane with the three closest named. The day picked is washed, and one day is current.

**The file's column** is `OverviewParts.evidence`: the facts about the file as chips; what spoke, each with its own
picture, the one Why draws as a row that points to it; the measured checks as lanes of the room used against one
line ("holds" solid, "warns" dashed); the rest as ticks, the ones with nothing to judge as one group with its reason;
the file's coded columns as today's bar over the usual's; its first rows, the finding's cells marked (on an empty file,
the rows readers still see); its month as bars of room used against "speaks", a day that spoke to the top with a
break. A check opens in place on its numbers. On the five days pictured (paused, told apart, decided, calm, the whole
day) it shows 24 to 46 words outside the rows' table at rest, where the docked panel showed 202, and it does not
scroll at 3440 × 1270, 1920 × 1080 or 1410 × 990 (`ev/final3/report.txt`).

**The record** (`app/js/state.js`, STATE.md): `State.room(id, d)`, the room each measured check used toward speaking
on any day; a learned test with nothing to judge is "not judged" for a table and a step as for a file, with why; a
whole-day test that stood aside carries `aside`; a test's state and its figure say one thing on every day; values that
went to nothing and came back spelled another way are said as that (`lead.numbers.renamed`).

### Where it departs from the rulings

- **The file's month** stands up to 280 px tall in a window 1,200 px tall or more, where the fourth set said "at most
  about 180". Kept as built: at the owner's window it is what fills the column, and the line reads better tall.
- **The open form's edges** stand 36 px inside the view, level with the masthead's content, where the fourth set said
  24 px. Kept as built: the page and the masthead share one edge.
- **The rows readers see** on an empty file's day are in no ruling: added from the designer's look at the paused
  morning, where the column stood a third empty.
- **The collapsed form** orders the story its own way (the fifth set left it alone).

### The checks at the end of the pass

`node scripts/smoke.cjs`: 409 cases, none expected to fail; the overview's 181 again with scrollbars taking room
(`SMOKE_SCROLLBARS=real node scripts/smoke.cjs --only overview`). `node scripts/state-test.cjs`: 55 journeys.
`node scripts/served.cjs`: the prototype as the site serves it. `npm run check`: 123 files, 1,776 tests.

## What is left

- **The owner's look**, at their own window and on the laptop. What they may want to overrule first: the day always
  open where the window is wide; the story at the left and the file at the right; the rows readers see on an empty
  day; the calm day as a ranked list.
- **On a laptop** (1410 × 990, the week form) the story column scrolls on the paused morning (811 px in 731; Decide
  is in view without scrolling) and on a calm day (859 in 731: the outputs and the day's line are under the fold).
- **A table's day** (Thu Mar 7) leaves about a quarter of the file's column empty at the owner's window.
- **The collapsed form and the expanded day order the story differently** (one judge, twice): whether the panel
  beside the month should take the expanded day's order is the owner's to say.
- **Other views** (Pipeline, Outputs) still dock a panel; this pass changed the overview only.
- **The hover card's small told-apart picture** still draws the hundred squares.
- **For the maintainers**: Q-387 to Q-394 in docs/OPEN_QUESTIONS.md (a day published as unusual stays a comparison
  day; a told-apart finding's values in the claim; each measured check's value and line kept every day; a whole-day
  test that stood aside; a respelling said, never mended silently; the overview's drill with no docked panel; a file's
  checks drawn; browser checks with scrollbars taking room), and Q-373, Q-378 and Q-381 amended.

## Sources

From the six notes, as they returned them. *search-extract* rests on a search result's own words; *knowledge* on the
researcher's memory, unverified here. No page could be opened. What was read, counted or run in this repository is
marked *repository*.

### The data on Tue Mar 19 (ask 3)

- Each value's share of Status and Scanner on Mar 19 and on Feb 18, 19 and 20, counted from the CSV files the build
  caches (`node_modules/.cache/smaltfl/data/<key>/days/findings_<day>.csv`). (repository)
- The test's comparison days, its score of 0.711 and its columns, from `app/js/data.js` (`learned.findings`); its scores
  on Mar 16 to 22. (repository)
- Feb 20 is the planted capitals day (`test/fixtures/larkspur.ts`, `LARKSPUR_TOUR_DAYS.capitals`), published as it
  arrived. (repository)
- A score of about 0.667 when a third of one side is perfectly separable. (the researchers' arithmetic, consistent with
  the record, not a re-run of the test)
- Why Scanner was credited 39%: not established. (unverified)

### What moved (ask 3)

- Evidently plots each feature's distributions for both datasets and lets one zoom in on them. (Evidently docs and
  blog; search-extract; https://docs.evidentlyai.com/v0.1.57/reports/data-drift)
- Arize bins a categorical feature one bin a value and can alert on the share of unseen categories. (Arize docs;
  search-extract;
  https://docs.arize.com/arize/machine-learning/how-to-ml/drift-tracing/data-distribution-visualization)
- Fiddler compares each bin between baseline and period, and shows a feature's two distributions on selection.
  (Fiddler docs; search-extract; https://docs.fiddler.ai/product-guide/monitoring-platform/data-drift-platform)
- NannyML draws a categorical variable as stacked bars a chunk, the top four and the rest grouped; chi-squared gives
  false alarms with many low-frequency categories. (NannyML docs; search-extract;
  https://nannyml.readthedocs.io/en/v0.8.1/how_it_works/univariate_drift_detection.html)
- TensorFlow Data Validation overlays two datasets' statistics; its categorical drift is the L-infinity distance,
  which names one value. (TFDV guide; search-extract; https://www.tensorflow.org/tfx/guide/tfdv)
- whylogs' visualizer compares two profiles' categorical distributions. (whylogs docs; search-extract;
  https://whylogs.readthedocs.io/en/latest/examples/basic/Notebook_Profile_Visualizer.html)
- Dataiku's drift model is a classifier predicting where a row came from. (Dataiku blog and docs; search-extract;
  https://www.dataiku.com/blog/why-is-my-data-drifting)
- Anomalo compares each segment's share of bad rows with its share of good rows. (Anomalo blog; search-extract;
  https://www.anomalo.com/blog/root-causing-data-failures/)
- Monte Carlo's segments, and a warning that segmentation alone does not find a root cause. (Monte Carlo; Towards Data
  Science; search-extract; https://www.montecarlodata.com/product/prevent/)
- Amplitude, Mixpanel, Google Analytics, Power BI's Key influencers (Top segments) and Datadog's Watchdog Explains rank
  segments or values. (their docs; search-extract;
  https://learn.microsoft.com/en-us/power-bi/visuals/power-bi-visualization-influencers)
- Explain Data "does not establish causation". (Tableau help; search-extract;
  https://help.tableau.com/current/pro/desktop/en-us/explain_data_explained.htm)
- Position is read best (Cleveland and McGill), replicated by Heer and Bostock; a 2024 critique finds the gaps small.
  (search-extract; https://idl.uw.edu/papers/crowdsourcing-graphical-perception)
- Stacked bars are read worse than aligned bars (Talbot, Setlur and Anand); with two bars the shifting problem is small
  (Wilke). (search-extract; https://clauswilke.com/dataviz/visualizing-proportions.html)
- Dumbbells show a difference in one line, and suit large gaps, not tiny ones. (Highcharts; EU data visualisation
  guide; amCharts; search-extract;
  https://www.highcharts.com/blog/tutorials/why-you-need-to-start-using-dumbbell-charts/)
- The bullet graph: a measure against qualitative ranges, a dot where the scale does not start at zero. (Few's spec;
  search-extract; https://en.wikipedia.org/wiki/Bullet_graph)
- Comparison by juxtaposition, superposition or explicit encoding (Gleicher and others; Kehrer and others); derive
  what the task needs (Munzner). (search-extract; https://par.nsf.gov/servlets/purl/10062070)
- A target with a unique feature pops out regardless of the number of distractors. (Healey and Enns 2012;
  search-extract;
  https://visionlab-psych.sites.olt.ubc.ca/files/2015/06/140_HealeyEnns_IEEE2011.pdf)
- Importance quantifies a contribution, not a direction. (Molnar and others, arXiv 2007.04131; search-extract;
  https://arxiv.org/pdf/2007.04131)
- Permuting one of two correlated features lowers both. (scikit-learn docs; Hooker and Mentch, arXiv 1905.03151;
  search-extract; https://arxiv.org/abs/1905.03151)
- A value present on one side only drawn as an open ring at 0. (knowledge)

### Drilling in (ask 4)

- An inline drawer sits side by side with the page; an overlay blocks. (Fluent 2; search-extract;
  https://fluent2.microsoft.design/components/web/react/drawer/usage)
- An inspector shows the current selection and updates with it. (Apple HIG, panels and split views; search-extract;
  https://developer.apple.com/design/human-interface-guidelines/split-views)
- A side panel with no overlay keeps the page in view (Carbon v10, may be dated); never a modal on a modal (Carbon).
  (search-extract; https://carbondesignsystem.com/patterns/dialog-pattern)
- A side panel never fills the screen. (SAP BTP; search-extract)
- Material's canonical layouts, list-detail and supporting pane; panes resized with a handle. (Android developers;
  search-extract; https://developer.android.com/develop/adaptive-apps/guides/canonical-layouts)
- Pre-select an item so the detail is never empty. (Microsoft list-detail; search-extract;
  https://learn.microsoft.com/dual-screen/design/list-detail)
- Flexible column layout: up to three columns, do not start with three, expanding one minimises another, Back leaves
  full screen. (SAP Fiori; search-extract)
- Notion's side peek, centre peek and full page; Datadog's Open Full Page. (search-extract;
  https://docs.datadoghq.com/tracing/trace_explorer/trace_view/)
- Overlays are overused, and Back goes further than people expect. (NN/g; search-extract;
  https://www.nngroup.com/articles/overuse-of-overlays/)
- Lightroom's Loupe and Filmstrip. (Adobe help; search-extract)
- Grafana's full-screen panel and Escape. (Grafana docs; search-extract)
- Jira Cloud's 2026 preview panel and its complaints. (Atlassian community; search-extract)
- Airflow's grid with its details panel. (Airflow 2.4.2 docs; search-extract;
  https://airflow.apache.org/docs/apache-airflow/2.4.2/ui.html)
- Container transform keeps navigational context. (Material motion; search-extract;
  https://material.io/design/motion/the-motion-system.html)
- Change blindness, worst far from the point of attention. (NN/g; search-extract;
  https://www.nngroup.com/articles/change-blindness/)
- Scaling up an expanded layout on very large surfaces "isn't always the best user experience". (Android developers
  blog, 2025-10; search-extract;
  https://android-developers.googleblog.com/2025/10/jetpack-windowmanager-15-is-stable.html)
- Line length 40 to 75 characters; Wikimedia's content width. (MediaWiki; search-extract)
- Fitts's law. (NN/g; search-extract; https://www.nngroup.com/articles/fitts-law)
- Tabs hide what must be compared. (NICE; Adobe Commerce; search-extract;
  https://design-system.nice.org.uk/components/tabs/)
- Accordions lower effort and raise interaction cost. (NN/g; search-extract;
  https://www.nngroup.com/articles/accordions-on-desktop/)
- Back follows what people perceive as a page. (Baymard; search-extract;
  https://baymard.com/blog/back-button-expectations)
- Overview and detail; 26 of 32 preferred an overview. (Cockburn, Karlson and Bederson 2008; Hornbæk, Bederson and
  Plaisant 2002; search-extract)
- iPhone Calendar collapsing the month to a week row. (knowledge, not confirmed by the extract)
- One fact, one place, as a principle. (inferred from the extracts; knowledge)

### An all-clear day (ask 2)

- One banner first, then a row a component with a 90-day strip and an uptime figure. (Atlassian Statuspage; search-
  extract; https://status.developer.atlassian.com)
- Green bars can mean no data. (Atlassian community; Ably; OpenStatus; search-extract, vendor and opinion)
- A green and a red CI run are the same page. (GitHub docs; search-extract; knowledge for the summary's head)
- Error budget remaining. (Datadog docs; search-extract; https://docs.datadoghq.com/dashboards/widgets/slo/)
- A validation result's statistics: evaluated, successful, unsuccessful. (Great Expectations docs; search-extract;
  https://docs.greatexpectations.io/docs/terms/validation_result)
- Checks by state, pass, warn, fail. (Soda docs; search-extract; https://docs.soda.io/manage-issues/browse-checks)
- Table health in one view. (Monte Carlo blog; search-extract)
- The few notable things first. (Datadog Watchdog Insights; search-extract; https://docs.datadoghq.com/watchdog/insights/)
- Colour only for abnormal states. (ISA-101, via Inductive Automation and ISA; search-extract); an analog indicator
  drawing its normal band. (knowledge)
- An absent signal must alarm. (OneUptime; search-extract, vendor)
- Empty states raise confidence (NN/g); an empty state takes the element's place (Carbon); confirm and get out of the
  way (Atlassian); a completed state needs no action (Ant Design); say why it appears (SAP Fiori, Primer).
  (search-extract; https://carbondesignsystem.com/patterns/empty-states-pattern/)
- Visibility of system status. (NN/g; search-extract; https://nngroup.com/articles/visibility-system-status)
- Trust should be calibrated, and transparency helps. (Lee and See; search-extract;
  https://pubmed.ncbi.nlm.nih.gov/15151155/)
- The sparkline's normal band. (Tufte; search-extract;
  https://www.edwardtufte.com/notebook/sparkline-theory-and-practice-edward-tufte/)
- Shared scales in small multiples. (Wilke; ONS; EU data portal; Pew; search-extract;
  https://clauswilke.com/dataviz/multi-panel-figures.html)
- Limits on many time series (Javed, McDonnel and Elmqvist 2010); chart height and accuracy (Heer, Kong and Agrawala
  2009). (search-extract; https://idl.uw.edu/papers/horizon)
- Summaries or exceptions. (Few, via UXmatters; search-extract)
- Cause-based information on dashboards, not pages. (Google SRE book; search-extract;
  https://sre.google/sre-book/monitoring-distributed-systems/)
- Each file's rows, judged range, forest score and cut, and test score on Tue Mar 26, Thu Mar 14 and Wed Feb 7; the
  rows check speaking only past a twentieth of the expected count (`src/core/news.ts`); 40 of 124 values outside
  State's usual band on Mar 26. (repository)

### The curve (ask 1)

- What `Charts.usual` and the Spread each need from State, and the curve drawn for seven cases. (repository)
- The owner's earlier wish for a distribution with height, in `docs/research/ui-rows-distribution.md`. (repository)

### The two panels and the page at the owner's window (asks 2 and 4)

- The frame measured at five window sizes with scrollbars taking room, the two panels inventoried block by block, the
  contradictions, and the code that causes them. (repository, the `merge` note)
- The page judged by eye from pictures at 3440 × 1270 and 1920 × 1080. (repository, the `look` note)

Not found by search, among others: a study comparing a side panel with an in-place expansion; Material's, Primer's or
Polaris's own guidance on nesting panes; an NN/g article on master-detail or very wide screens; a study measuring how
many sparklines can be read; a data observability product's own all-clear day screen in detail; research on near-miss
displays in software monitoring.
