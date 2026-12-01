# The overview page, fourth pass: six asks, then pictures first

2026-12-01. The owner looked at the overview in the third pass's look ([overview-3.md](overview-3.md)) and sent six
asks about it. A study answered them, the groundwork went into the code, each part was built several ways and six
panels chose. The owner then saw the first choices on the page and steered the round: fewer words, more pictures.
Three parts were built again picture-first and three more judges chose. This is what they said, what the study found
and got wrong, what was built to compare, what the panels said and what was decided. [DIRECTION.md](../DIRECTION.md)
§2, §5 and §6 point here; where they and this file differ on the overview, this file is the later word. Then the
whole page was judged, ruled on and fixed, then judged again by the same five lenses, ruled on and fixed a second
time: from "Judged as a whole" on. What it asks of the maintainers is Q-369 to Q-386 in
[docs/OPEN_QUESTIONS.md](../../../docs/OPEN_QUESTIONS.md).

## What the owner said

| When | What | How it was read |
|---|---|---|
| 2026-12-01, first | Six asks on the page in its new look | Six asks, one page (below) |
| 2026-12-01, a few hours later | The steer, on seeing the first panels' choices | The first test of everything: cover the words and look |

The first message, whole:

> This is for sure a big step in the right direction. Here are some thoughts, I'm not against the blue but it is for
> sure a thing I could see people not liking if I remember right there is some golden rule trick with colors that you
> can use where you rotate around the color wheel and change hues or something lets try to do some research on that
> and pick a few that could be swaped between as themes that look great based on your review. I'm not a huge fan of
> the blue triangle thing on the right of the calendar maybe worth dropping if we can't find a better way to show that
> I do like the highlight on the day and row of the month though. I'm also a little worried about the little bars at
> the bottom of each calendar day they are a little hard to interpret and if there are many many data sources would be
> totally unreadable could we do some research on how best to utalize that space and communicate what you are trying
> to say there or even add more to the boxes as there is a little bit of dead space if research says there is
> something to add there. I also think we could do a little better on the impact and why things are off on the
> callout on the left. We include a good visual for the number of rows which is good but it could be nice to have a
> flip to show trends for row counts not just distribution also some way of visualizing the ML tests that we can run
> to show if the data has the correct number of rows but something else looks odd about it. In addition to that it
> would be nice to group or do something else with the what waits I can see that it is holding up a lot of things but
> what is the real impact not sure how best to do that or if it would be too much but could you do research on that as
> well. We also have dead space at the bottom of the screen not sure what we could do with that but maybe something
> could be there.

It was read as six asks, all on this one page:

| # | Ask | In short |
|---|---|---|
| 1 | Themes | Find the colour-wheel rule they half remember; a few themes to swap between, each looking great |
| 2 | The beak | Drop the blue triangle between the calendar and the panel unless there is a better way; keep the highlight on the day and its week |
| 3 | The day cells | The strip of little bars is hard to read and will not survive many sources; what should the space say |
| 4 | Why | A flip from the row count's distribution to its trend; a way to see the learned tests |
| 5 | What waits | Group it, or otherwise say the real impact, without it becoming too much |
| 6 | The empty band | The dead space at the bottom of the window |

Then, a few hours later, on seeing the versions the first panels had chosen (day cells that spelled out what happened,
"Sent again / Backups, Exceptions / 08:30"; What waits as two rows of sentences; each chart with a sentence under it):

> looking at the images you have shown so far is its falling back to a lot of words lets try to get back to more
> images and visuals that dive into details and highlight areas you should think about not sentances you need to
> think through to get to the decision

It was read as the first test of every part: **cover every sentence on the screen; the engineer must still see what
is wrong, how far it reaches and what to do.** The detail lives in the picture, and the picture itself points at what
to think about: the odd point ringed and numbered, the held part of the pipeline lit, the recommended choice drawn
beside the other. Words are labels (at most three words) and numbers. A screen keeps one sentence, its headline.
Anything longer is on demand: a title, a hover card, an accessible name, a press away. Earlier words still stand: a
grey page is "very generic", the page should be "a really polished, well thought out modern app design", and a
connector line with right-angle turns was "really wonky".

## What the study found

Six researchers, one an ask, each made 20 to 22 web searches (this machine can search the web and cannot open pages,
so each finding below says whether it rests on a search result's own words, *search-extract*, or on the
researcher's memory, *knowledge*). Two critics read the page from screenshots, one for its marks and pictures, one as
the engineer at seven in the morning. `process/workflows/overview-4-study.js` is the brief; the notes were kept in the
session's scratch space, and what they decided is here and in [Sources](#sources).

**Ask 1, themes.**

| Finding | Mark |
|---|---|
| The rule is the colour wheel's harmonies: turn the hue by a fixed angle (complement 180°, analogous about 30°, triad 120°, split complement 150° and 210°). The golden step (0.618 of a turn, the golden angle 137.5°) is a trick for many distinct category colours, not a theme rule | search-extract |
| From the brand's blue (OKLCH hue about 265) the complement (85) is the amber of "unusual", the triad (25, 145) lands on rose and green, the golden step (42.5) on the kiln orange of the focus ring. **The page's state colours already are the blue's harmony.** Turning the accent by a harmony lands on a state; only the arc 190 to 325 is free | knowledge and computation |
| Linear builds a theme from three inputs (base, accent, contrast), and the contrast input makes high-contrast themes; Solarized holds its lightnesses fixed so light and dark keep their contrast | search-extract |
| GitHub's colour-blind themes change the status colours themselves, and users report status got harder to tell apart: keep status hues fixed and carry meaning by glyph and word | search-extract |
| Blue is the most liked hue on average and dark yellow the least (Palmer and Schloss): a warm dark must stay off olive | search-extract |
| The most installed editor themes are low-chroma blue-greys, not navies; a saturated dark reads bluer and brighter than its lightness (Helmholtz-Kohlrausch). That is why a blue dark divides | search-extract (figures of different dates) and knowledge |
| Slack keeps "follow the system" as its own setting beside the theme, and a theme previews live, with no Apply | search-extract |

**Ask 2, the beak.**

| Finding | Mark |
|---|---|
| Apple's split views, Material's list-detail and Windows' list/details tie the two panes by keeping the selection highlighted; none draws a connector | search-extract |
| A pointer is a popover's way of saying where a floating surface came from; Apple's newest popover grows out of its source instead, and a default caret is about 10 by 5 px | search-extract |
| Likeness and a shared region bind harder than a line (Palmer 1992; Palmer and Rock 1994) | search-extract |

**Ask 3, the day cells.**

| Finding | Mark |
|---|---|
| Status pages, Airflow, Dagster and SLO calendars roll a day up to one worst state; no product found draws a mark per monitored thing inside a day | search-extract |
| A day with no data must not look like a good day (complaints about Statuspage; incident.io shows "no data") | search-extract |
| Unit charts stop working when the units get many; position beats colour for reading (Cleveland and McGill) | search-extract |
| As a cell grows it should say more of the same, never something different (semantic zoom) | search-extract |

**Ask 4, Why.**

| Finding | Mark |
|---|---|
| Volume monitors draw the values over time on a shaded expected band, the point outside it marked (Datadog, Soda, DataKitchen); a trend shows a flatline, a drift and a run, which a spread cannot | search-extract |
| The band is the band each day was judged by: widening it does not change past verdicts (Soda) | search-extract |
| A line need not start at zero, but a cropped axis must say so with a break (Datawrapper, Tableau, Observable) | search-extract |
| A classifier two-sample test near chance means the two samples look alike (Lopez-Paz and Oquab); an AUC is the chance of ranking a pair right, "71 in 100", not accuracy; natural frequencies are read better (Gigerenzer) | search-extract; the AUC reading knowledge |
| An isolation forest's raw score means nothing to a reader; its rank among the days before does | search-extract and knowledge |
| A pair test is a small grid with the surprising cell marked (Friendly's mosaics) | search-extract |
| The dark cockpit: nothing lit when normal, but a lamp test shows the checks ran | search-extract |

**Ask 5, what waits.**

| Finding | Mark |
|---|---|
| Impact is counted at the consumer's end (Monte Carlo) and by data product, not by table (Sifflet) | search-extract (vendors' claims) |
| Status pages say what is affected and what still works | search-extract |
| Extent and urgency are two facts (ITIL's impact and urgency) | search-extract |
| Lead with the symptom, put the cause one level down (Ewaschuk, Prometheus) | search-extract |
| A reader count is worth showing only when measured; the record measures none | search-extract |
| An icon array helps only when its shape matches the question asked (Galesic and others; Tubau) | search-extract |

**Ask 6, the empty band.**

| Finding | Mark |
|---|---|
| A dashboard keeps to one screen (Few) | search-extract |
| What people must see does not go in a status bar (Microsoft's guidance) | search-extract |
| Calendars fill the window in month view (FullCalendar's `expandRows`; Google, Apple, Outlook from memory) | search-extract and knowledge |
| A calendar heatmap's key sits under its grid | search-extract |
| The bottom of the first screen gets the least looking (NN/g: 57% of time above the fold) | search-extract |

**What the study got wrong for this owner.** It leaned to words, and so did the first panels. The cell researcher
put a state word and a count in every cell that needed a look ("Unusual / 1 file"); the critic of marks recommended
"the day in words" and the engineer critic "the cause in words"; the impact researcher recommended a grouped list of
sentences; the Why researcher wrote the learned tests as natural-frequency sentences under each picture. Each was
right that the tick strip, the density curve and the forty squares did not answer their reader's question. Each then
cured an unreadable mark with a sentence, where the owner wanted a better picture. The first panels scored those word
forms first (the day in words 7.5, one instrument 7.6, what waits by reader 7.6); seen on the page, they were a lot of
reading, and the second panel, judging by the hand test, scored the same three 4.7, 5.0 and 4.0.

## The groundwork

Laid before anything was built, so that many versions of a part could be made at once and pictured alike
(`process/workflows/overview-4-study.js`, its groundwork tasks).

| What | Where | What it does |
|---|---|---|
| Part hooks | `window.OverviewParts`, read by `app/js/views/home.js` at every draw | A function a part (`cell`, `why`, `waits`, `extra`, `foot`, `cellsHead`; later `cellsFoot`, `card`) returns the inside of the part's wrapper; `null` or an error draws the page's own ([app/tries/README.md](../app/tries/README.md)) |
| `?try=ID[,ID]` | `app/index.html` | Loads `app/tries/ID/try.css` and `try.js` over the look |
| `?palette=ID` | `app/index.html`, `app/looks/night/palettes.css` | A theme (`verdigris`, `walnut`, `pewter`; Cobalt is the default and needs none) |
| `?contrast=high` | the same | The high-contrast setting, over any theme |
| `?sources=N` | `home.js` | Every calendar cell drawn as N files (21 to 5000): the stress picture |
| `scripts/try-shots.cjs` | | The standard twenty pictures of any try or none, with each one's words, sizes, weights and anything that scrolls sideways |

**The learned tests' numbers.** `scripts/make-data.mjs` now writes `DATA.learned` for the 28 watched datasets (20
daily files, 8 watched steps): each day the judge's range for the rows, the like days, the forest's score, cut and
rank, the classifier's AUC, floor and verdict; and on the 24 days a learned test spoke, the detail (the forest's
scores for every learned day and what set the day apart, the classifier's like days and the columns that tell the
rows apart, each share and pair finding). They were held to the build's own answers, not taken on trust
([DATA.md](../DATA.md) §3, `learned`):

- The classifier compares kept rows, which the built folder keeps only as they stood before Feb 1. The script makes them
  again from each run's own file as the recorder did; on Thu Feb 1 the rows made for all 20 files hash to the inputs
  of the classifier answers the build shipped, and the script takes no classifier number if one file does not.
- Every verdict is told again with those numbers and kept only where it says what the record says: 1,664 of 1,680.
  The 16 that cannot be told again are two watched steps' (`posture_wide` 13 days, `failing_by_unit` 3), told in the
  engine with the step's own classifier; they are marked `untold` and get no numbers.
- The record's own examples come out with their numbers: Findings on Tue Mar 19, AUC 0.711 against three like days
  (Feb 18 to 20); CMDB on Sun Mar 17, a forest score of 0.570 past its cut of 0.569, none of its 201 learned days
  higher; Backups on Mon Mar 11, the new pair Pass with Partial on 469 rows, never together in 223 days.
- Not held: the classifier on the 8 watched steps (about 60 more runs of the flow in the engine), hours (no file has
  a time of day), detail on days nothing learned spoke (left out for size: `data.js` is 518,592 bytes under a limit of
  520,000).

State gained `State.cell`, `State.learned`, `State.tests`, `State.impact` and `State.coming`
([STATE.md](../STATE.md)); `node scripts/state-test.cjs` went from 37 to 42 checks. Later in the pass it gained a
short name beside every name, one usual for a file's rows, and what a picture of a day needs (STATE.md).

## The first round

Fifteen part candidates and nine themes, each built by one designer on the real page as a try
(`process/workflows/overview-4-build.js`; the code is in `app/tries/<id>/`).

| Part | Candidate | Idea |
|---|---|---|
| Join | join-none | The control: the beak gone, the week's band ending at its last day |
| Join | join-echo | join-none, and the cell's brackets drawn round the panel's day numeral |
| Join | join-edge | join-echo, and a short cerulean bar inside the panel's edge level with the week |
| Window | fill | Both cards end with the sidebar; the weeks and the panel take the height; a key closes the calendar |
| Window | fill-coming | fill, and a line under the cards of what is coming |
| Cell | cell-words | The outcome word, what was off by name, a tick and a time at the foot |
| Cell | cell-flows | A word, a count, and one mark for each of the four flows |
| Cell | cell-bar | A count of files off, a word, and one bar of the day's files by state |
| Why | why-both | The checks as a strip; the one that spoke opened by its own instrument; the trend with its spread at the edge |
| Why | why-flip | Over time or Spread, then a lab report of the checks that did not pass |
| Why | why-instrument | One picture, chosen by which check spoke; quiet otherwise |
| Waits | waits-readers | Two rows by who reads: the published product, then inside the pipeline |
| Waits | waits-layers | A row of marks for each group of outputs, the waiting ones ringed |
| Waits | waits-reach | A small copy of the pipeline's hold, the product ringed |
| Waits | waits-choices | What is held, then the decision's options as rows with bars |

The themes: cobalt-soft (the blue with half its colour taken out of the ground), graphite, pewter, kiln, walnut,
plum, verdigris, deepsea, and a contrast setting.

**The panels.** Six, one a part (`process/workflows/overview-4-judge.js`), each judge alone and from like-for-like
pictures, through one lens: the owner's eyes, craft, the signals (what the colours and marks say), the engineer at
seven in the morning, and whether a theme holds on every screen. Each gave a score through its lens and a score for
"would ship", out of 10. Every panel was unanimous about its base.

| Part | First | Lens | Ship | Ranks | Then |
|---|---|---|---|---|---|
| Join | join-echo | 7.5 | 7.3 | 1 1 1 | join-none 6.5 / 6.8; the page as it was 4.0 / 3.0; join-edge 4.0 / 3.0 |
| Window | fill | 6.7 | 6.0 | 1 1 1 | fill-coming 5.3 / 4.3; the page 4.3 / 5.0 |
| Cell | cell-words | 7.5 | 6.3 | 1 1 1 1 | cell-flows 5.3 / 3.8; cell-bar 4.8 / 3.8; the page 3.0 / 2.0 |
| Why | why-instrument | 7.6 | 6.6 | 1 1 1 1 | why-flip 5.5 / 4.5; why-both 5.4 / 4.6; the page 4.3 / 3.5 |
| Waits | waits-readers | 7.6 | 7.0 | 1 1 1 1 | waits-reach 6.0 / 4.9; waits-layers 5.8 / 5.0; the page 3.8 / 4.3; waits-choices 4.4 / 3.3 |

| Theme | Lens | Ship | Ranks (owner, craft, holds, signal) |
|---|---|---|---|
| cobalt-soft | 7.1 | 7.3 | 2 2 1 1 |
| the page as it was | 6.8 | 6.8 | 4 4 2 4 |
| contrast | 6.8 | 6.5 | 5 6 3 5 |
| verdigris | 6.4 | 5.8 | 1 1 4 9 |
| walnut | 6.1 | 5.1 | 6 3 5 6 |
| graphite | 5.8 | 5.1 | 10 9 7 3 |
| pewter | 5.5 | 5.3 | 9 5 6 7 |
| kiln | 5.3 | 4.8 | 7 8 8 2 |
| plum | 5.5 | 4.3 | 3 7 9 8 |
| deepsea | 3.5 | 2.6 | 8 10 10 10 |

All four theme judges chose cobalt-soft as the default. Verdigris came first for the owner's eyes and for craft and
ninth for the signals: as built, its patina-green data ink read as a second "as usual". Plum was the most exciting to
the owner's-eye judge, and it moves the action off smalt.

**What was chosen** (the decision, kept with the panels' verdicts in the session's scratch space): join-echo; fill's
core; cell-words, why-instrument and waits-readers, each finished with the others' best ideas; Cobalt with a softer
ground as the default, three themes beside it and a contrast setting. The three parts were made the page's own
(`app/js/parts/cell.js`, `why.js`, `waits.js`).

## The steer and the second round

The owner saw those three on the page and sent the steer. The rules of honesty the first round set for each part
stood (what may be claimed, what a quiet day and a day to come show, a learned test never drawn as proof, one usual,
never colour alone); their word-based forms did not. Six designers built the three parts again, picture-first
(`process/workflows/overview-4-visual.js`):

| Part | Candidate | Idea |
|---|---|---|
| Cell | cell-thumb | A small copy of the picture Why draws large: the row line falling to a ringed point past a break, a share's dot off its band, the 50-to-100 scale, the forest's histogram with the day beyond it; a bar for how late the day went out |
| Cell | cell-reach | A small picture of the day's flow: where it began (a slot a flow), what was off (a pictogram), how many outputs it held, and how late |
| Why | why-annotated | One picture that rings the odd point and brackets its distance from usual; the fifteen checks as a strip of state shapes under it; pressing a mark draws that check |
| Why | why-board | An instrument panel: a tile for each of the fifteen checks, each a tiny picture, the one that spoke drawn large |
| Waits | waits-diagram | A diagram read left to right: a box a section the hold reaches, a mark an output, the published product's box ringed with a big "5 / 13"; the choice drawn as bars beside Recommended |
| Waits | waits-product | The product's 13 tables as tiles, the five still on Tue 26 lit on a band marked "Tue 26" |

**The new first test.** Three judges, each alone: *glance*, the hand test through the owner's eyes (cover every word:
can the decision still be reached by looking?), which wins where the judges disagree unless it would make a picture
dishonest; *signal*, the evidence (every number checked against State and the record); *craft*. They judged the
first round's candidates beside the new ones.

| Cell | Lens | Ship | Ranks (glance, signal, craft) |
|---|---|---|---|
| cell-thumb | 7.3 | 6.0 | 1 1 1 |
| cell-words | 4.7 | 3.7 | 3 2 3 |
| cell-reach | 4.3 | 3.0 | 2 5 2 |
| cell-flows | 4.0 | 2.7 | 4 3 4 |
| cell-bar | 3.7 | 2.7 | 5 4 5 |

| Why | Lens | Ship | Ranks (signal, glance, craft) |
|---|---|---|---|
| why-annotated | 7.5 | 6.7 | 1 1 1 |
| why-board | 5.8 | 4.8 | 2 2 2 |
| why-instrument | 5.0 | 4.7 | 3 3 3 |
| why-both | 3.5 | 3.0 | 4 4 4 |
| why-flip | 2.7 | 2.2 | 5 5 5 |

| What waits | Lens | Ship | Ranks (glance, signal, craft) |
|---|---|---|---|
| waits-diagram | 7.3 | 6.2 | 1 1 1 |
| waits-product | 6.2 | 4.3 | 2 2 2 |
| waits-layers | 5.0 | 4.0 | 3 4 6 |
| waits-reach | 4.7 | 3.3 | 5 5 5 |
| waits-readers | 4.0 | 3.5 | 6 3 4 |
| waits-choices | 4.0 | 3.3 | 4 6 3 |

Each panel was unanimous again: **cell-thumb, why-annotated and waits-diagram.** None was shippable as it stood, in
any judge's words. The words they took off the page, on the paused morning at 1440×900: the cell's state words went
to the hover card and the accessible name (from about 43 words and times in the month's cells to 8 file names, a few
numbers and the key's labels); Why went from 41 visible words with four sentences to about 21 names and numbers with
none; What waits from 39 words with four sentence rows to 12 labels and numbers. The three became the page's own
(`app/js/parts/`), as their builders left them.

**What the judges asked to graft**, where they agreed:

- *The cell*, from cell-reach: the open arrowhead at the end of today's wait bar ("still running"); the held count
  as one number on held days only (unusual days that went out show none); the key drawn as one real day at about
  twice its size with three labels, in place of a row of seven signs. Cut: cell-reach's flow slots, pictograms and
  product-and-pipeline bar (the same on every held day).
- *Why*, from why-board: a one-word name under each check that spoke (passed checks stay unnamed and dim); the share
  lanes on one shared, labelled axis; the forest's axis ends and a dashed line at its cut, the day ringed at its true
  score; the classifier's block filled from the bottom with the coin's half in neutral ink, amber only from 50 to the
  AUC, the shuffled-label floor shaded; the pair grid's new pair filled in the day's tone, with a two-mark key. Cut:
  the board's tiny tracks, its framed well and every sentence under a picture.
- *What waits*, from waits-product: the product's own table tiles inside the ringed box, the held ones with a pause
  cap; the readers' day ("Tue 26") as a tag once on the box; each mark a press through to that table in Outputs; a
  decided day's steps on a time-true line. Cut: the 40-segment strip (it said the 11 a third time), the product's
  choice tiles (dishonest on near-equal days), its row stripes and its notch meter.

## What was decided

Part by part, as it stands after both rounds. The finishing pass (`process/workflows/overview-4-finish.js`) works
through the second round's must-fix lists; what it built is written under "As built" once it is merged.

| Part | Decided | From |
|---|---|---|
| The join | join-echo: no beak; the cell's brackets echoed round the panel's day numeral; the week's band ends flush with its last day; "where you are" said three times and no more; on the Month tab no day is bracketed | first round |
| The window | fill's core: both cards end with the sidebar's last line; week rows 84 to 156 px; past the cap an even band under the cards; the panel's foot pinned with free room above it; no "coming" strip; a key inside the calendar card | first round |
| The day cell | cell-thumb: a thumbnail of the day's lead finding, the same picture Why draws large; how late the day went out as a bar; with the grafts, the held count on held days and a drawn key | second round |
| Why | why-annotated: one picture for the check that spoke, the odd point ringed and its distance bracketed; the fifteen checks as a strip of state shapes; Over time and Spread for the rows | second round |
| What waits | waits-diagram: the reach as boxes a section with a mark an output, the product ringed with its share that waits; the choice drawn as bars beside the recommendation, and as the two days with a warning where they are nearly the same | second round |
| Themes | Cobalt (default), Verdigris, Walnut, Pewter, and a contrast setting | first round |

**Honesty that stands from the first round** (each part's rules, whatever its form):

- *The cell.* No mark per file anywhere. A quiet day is quiet, not blank: the day went out is shown, and a time only
  where it went out late. A day to come shows its dimmed numeral and nothing else; a day not judged has its own
  hollow mark. A step is named as a step where the cell would otherwise contradict its glyph (Thu Mar 7).
- *Why.* The band is the band each day was judged by, never today's drawn backwards. A far-out day sits in its own
  lane under a drawn break. A learned test warns and is never drawn as proof; it is named in plain words ("Rows told
  apart", "The day as a whole", "Value shares", "Pairs"), never "classifier" or "forest". The classifier is read as
  a pair ranked right so many times in 100, with chance at 50; the forest by its rank among the days before. On a
  0-row day every learned test with no rows could not run, and none is counted as passed.
- *What waits.* What readers see is said once. The published product comes first, its share that waits the measure
  of impact. How long it has waited is a time, never a word of severity. No reader counts, deadlines or "SLA": the
  record holds none. Rose on what waits now only; a decided day is pale ink.
- *Everywhere.* One usual for a file's rows (the judge's range for that day: 1,433 to 1,441 for Access reviews on Wed
  Mar 27). Never colour alone. Numbers from State.

**Found on the way** (the decision's §7): the month's head counts add up as written ("27 days so far: 21 went out on
their own (5 of them unusual) · 5 decided · 1 waits"); numbers carry their noun ("Paused 15 min"); a headline does
not name the file twice; Mon Mar 11's times agree; the sidebar's flows draw one mark a day, not a strip of files;
`process/looks/night/build.cjs` and `contrast.cjs` asked for a `col.cjs` that was not in the repository.

**The rule added to [BUILD.md](../BUILD.md) §4.** Pictures first (rule 2): cover every sentence and the engineer
must still see what is wrong, how far it reaches and what to do; a screen's one sentence is its headline; a part's
words are labels of at most three words, and numbers; anything longer is on demand. Words (rule 3): the calendar's day
cells are counted apart from a screen's 200 words, at most 45 in the month's cells at 1440×900. `walk.cjs` reports
each run of seven words or more.

### Themes, and the rule of the colour wheel as it applies here

The rule the owner half remembered is the colour wheel's harmonies, with the golden step as its cousin. On this page
the harmonies are already spent: from the brand's blue (hue about 265) the complement is amber, the triad rose and
green, the golden step the kiln of the focus ring. **So a theme here turns the ground** and its tinted greys, holds the
ladder of lightness, keeps "do this" (smalt) and "where you are" in the free arc of hue (190 to 325), and never moves
rose (355), amber (80) or green (155). Any colour with chroma over 0.06 keeps 35° of hue from those three. The values
are in `process/looks/night/palettes.json`; `palettes.cjs` writes `app/looks/night/palettes.css` from it and checks
them.

| Theme | Dark: window, panel (OKLCH) | Dark: button, where you are | Light: window, button | What it is |
|---|---|---|---|---|
| **Cobalt** (default) | .155 .019 264; .25 .02 264 | `#3a68d8`; `#5ac1e8` | `#e9edf4`; `#0a289e` | The brand's blue with about half the colour taken out of the ground (the third pass's was .155 .034 265) |
| **Verdigris** | .158 .028 192; .248 .029 192 | .555 .165 265; .80 .115 246 | .942 .016 190; `#003399` | A deep blue-green; data ink a periwinkle grey, not the patina; the week band blue |
| **Walnut** | .158 .014 52; .25 .017 52 | .56 .175 266; .78 .11 248 | .945 .016 78; `#003399` | A warm brown-black, cream ink, a ledger paper by day |
| **Pewter** | .19 .011 256; .25 .013 256 | .565 .165 265; .79 .115 240 | .952 .005 256; `#003399` | A low-chroma blue-grey to keep open all day; never the default |

**Contrast: Standard / High** is a setting over each of the four (`?contrast=high`), the lightnesses moved to a
stretched ladder with each theme's chroma and hue kept. Not shipped: plum (it moves the action off smalt, which ADR
0028 reserves, and rose sinks into its ground), deepsea (its selection drifts toward green), graphite and kiln (each
the twin of a better one).

**Checked** (`palettes.cjs`'s tables: WCAG 2 ratios, APCA, OKLab distances, colour vision simulated by Machado,
Oliveira and Fernandes at full severity; the simulation matches colorspacious 1.1.2 within one 8-bit step):

| Check | Floor | Across the four themes, both settings |
|---|---|---|
| The button's white label on the button, dark | 4.5:1 | 4.67 (Pewter) to 5.22 |
| The button on the panel, dark | 3:1 | 3.15 (Cobalt) to 3.47 |
| The button, light | 3:1 | 10.6 or more |
| Rose on the rose field | 4.5:1 | 5.87 dark; 5.89 light, 7.26 at high |
| Data ink and "where you are" from the green of "as usual", OKLab ×100, normal and simulated | 15 | Data ink 15 to 24. "Where you are" 15 to 19, except Cobalt dark at 14.8 normal and 14.2 to 14.3 simulated, noted for the look's owner |
| The states apart under deuteranopia (rose to green) | | 4 to 5: carried by the glyphs and words, not by colour |

**Reversed after the whole page was judged** (ruling 9, below): a theme now changes its accents too, the action
colour, "where you are" and the data ink, each its own; Accent: Brand blue puts smalt and cerulean back. The values
above for the button and "where you are" in Verdigris, Walnut and Pewter are no longer the page's; "As built" has
them.

## Judged as a whole

After the finishing pass was merged, five judges went over the whole page at once, each alone and through one lens
(`process/workflows/overview-4-page.js` holds the lenses' own texts), from like-for-like pictures of every state, size
and theme (the standard set, the panel at twice the density on each kind of day, 1366×768 and 2560, the menu, the
Month tab, after a decision, the stress pictures, the four themes, and pictures under simulated deuteranopia). Their
verdict: **"show it after the blockers".** The paused morning passed the owner's test (the decision reached with no
reading); past days, the quiet morning, short windows and a few pictures that said more than the record holds did not.

| Lens | What it looks for | Score |
|---|---|---|
| The hand test (*glance*) | The owner's eyes: cover every sentence; is the decision still reached by looking? | 6 |
| The engineer at seven (*seven*) | The pipeline's owner at 07:05 in the dark at 1410×990: decide with confidence, then browse the month | 7 |
| The evidence (*signal*) | Each mark decoded after one look at the key; nothing misleads; every claim against State and the record | 6 |
| The craft (*craft*) | One designed thing: one vocabulary of marks, type, rhythm, density, light and the four themes | 6 |
| Whether it holds everywhere (*holds*) | Every picture and what the set lacks (keyboard, hover, 1024×768): nothing clipped, cut or forgotten | 5 |

How well the page answered each of the owner's asks, through each lens, out of 10:

| Ask | glance | seven | signal | craft | holds |
|---|---|---|---|---|---|
| 1 Themes | 3 | 7 | 6 | 4 | 4 |
| 2 The beak | 10 | 9 | 9 | 9 | 9 |
| 3 The day cells | 6 | 6 | 5 | 6 | 6 |
| 4 Why | 6 | 7 | 6 | 6 | 6 |
| 5 What waits | 7 | 6 | 6 | 7 | 6 |
| 6 The empty band | 6 | 6 | 7 | 6 | 5 |
| The steer, pictures first | 5 | 7 | 7 | 5 | 6 |

**71 problems:** 9 blockers, 29 majors and 33 minors, by the file each belongs to: the page's own (`home`) 18, Why 24,
the cell 15, What waits 5, the themes 4, the look 2, State 2, the shell 1.

**The blockers**, and what became of each at `ae11d3c`:

| Blocker (lens) | Where it showed | What became of it |
|---|---|---|
| The panel's last section pushed under the pinned foot: the time line's labels cut in half, or the section gone (holds) | The young month, month-end, a decided day, 1366×768 | Ended: the fit rule makes sections compact in turn; where the panel still scrolls it ends on a fade with a cue |
| At 1366×768 the foot covers What waits, with no sign of a scroll; in the cells "⧗11" clipped to "⧗1:" (craft) | 1366×768 | Ended: What waits compact or reached by a visible scroll; the held count is never clipped |
| The quiet morning's panel another design: a list of words, a plain score, bare numbers (craft) | The quiet morning, dark and light | Ended: the month's days as the cells' own thumbnails, the score on the soft band, today ringed |
| The held count clipped from "11" to "1" (holds) | The cells at 1366×768 | Ended: the foot gives way glyph first, then the hours, never the count |
| What waits cut by the foot at 1180×820 and 1366×768; the product's name "Control Po…" (holds) | 1180×820, 1366×768 | Ended: a compact form set by the fit rule; the name wraps whole |
| A dashed "where it speaks" line at 0.70 on the told-apart test's 28 days: a number the record does not hold (signal) | Tue Mar 19 | Ended: the line is gone; each past day carries its recorded state |
| The hundred marks labelled "71 in 100" with about 21 squares filled amber (glance) | Tue Mar 19 | Ended: three states, 71 filled (50 quiet, 21 in the day's tone), 29 empty; one "50" |
| The themes do not change the blue (craft) | Verdigris, Walnut, Pewter | Ended: each theme its own action, selection and data ink (ruling 9) |
| The themes do not change the blue (glance) | The same | The same |

The majors and minors are listed with their answers in the fix round's reports and in the fit engineer's table of
every ruling and every blocker and major (both in the session's scratch space). What is not ended is under "What is
left".

**What the judges said to keep**, where several agreed:

- The paused morning's order: the rose masthead, the one-sentence headline, the fall ringed at 0 off its band, the
  ringed product in What waits, the choice as two bars, one filled *Decide*.
- No beak: the corner brackets on the day, the week's band, the brackets echoed round the panel's numeral.
- The rows chart with its band, its break and the *Over time | Spread* switch, by mouse and by keyboard.
- The cells as thumbnails of what was found, a dim tick for a quiet day, how long a day waited and what it held back.
- The strip of checks split into written rules and learned tests, only the ones that spoke named.
- The reach left to right to the published product, ringed, with "5 / 13" and the readers' day.
- The whole-day histogram; the share lanes with their gaps bracketed in points.
- Every count in the reach and the head matching State; rose only on what waits now, in every theme.
- The cards ending with the sidebar; the phone's week strip; the light scheme as good as the dark.

## The rulings

The designer ruled where the judges disagreed and where a problem crossed files: twenty-five rulings, which won over
any judge's suggested fix. In short, by what they are about:

**A picture shows only what the record holds.**

| # | Ruling |
|---|---|
| 1 | The hundred marks: 1 to 50 filled in a quiet neutral (a coin), 51 to 71 in the day's colour, 72 to 100 empty. One "71" at the edge of what is filled, one "50" tick; no other number |
| 2 | No number the record does not hold: the 0.70 line goes; a threshold, a cut or a "usual" is drawn only where State gives one |
| 3 | The fall's bracket runs from the day before's point to the day's ("−1,438", as the choice's 1,438); the fall is the tallest stroke, to a labelled 0 |
| 4 | Plain words: no "AUC", no raw score, no parenthesis of column names, the hover card included. "Rows look unlike earlier days." |
| 5 | A check on a file with no rows that judges rows is not ticked: State gains `empty`, the strip draws the dotted ring ("nothing to judge") |
| 8 | A past day's mark on a picture is that picture's own check's state, not the day's (no triangle on a row count inside its range) |
| 24 | The whole-day test: axis ends "usual" and "odd", the day in its true place, the band up to the recorded cut, its rank from State ("ties the highest" where it ties at the record's precision); exact scores in the title |

**One vocabulary of marks.**

| # | Ruling |
|---|---|
| 6 | "Usual" is one soft band everywhere: rows, shares, the learned tests' 28 days, the score |
| 7 | In the cells every share on one lane of 0 to 100%; in the panel a share may be zoomed, both ends labelled, the gap from unrounded values (1.2, not 1.1) |
| 22 | "This day" is one mark on every picture: a ring holding the state's glyph (pause, triangle, ticked box, dot), in the cell, the hover card and the panel |
| 23 | A step's strip shows only the checks the record holds for it: no stand-ins, no empty group |

**The day cell's foot and the key.**

| # | Ruling |
|---|---|
| 16 | The bar is how late the day's data reached readers (Mon Mar 11: 47 h, the month's longest), one scale for the month, its hours where they fit; the hourglass and number are what it held back. The key says LATE BY and HELD BACK and shows every mark the month draws. The bar goes before a number is clipped |
| 18 | `?sources=N&off=K` proves the form holds: K distinct files off, so "+K" and a held count that is not eleven |
| 25 | Kept: the Month tab stays a tab, the strip of day marks in the month's head stays, the held count in a held day's cell stays (quiet on past days, rose today) |

**Themes.**

9. **A theme changes the blue.** Until then a theme turned the ground only and kept the brand's blue for the button
   and the selection, and plum was left out for moving the action off smalt (this file's decisions, above). Three of
   the five judges called that a blocker: Decide, the brackets, the charts' ink and the links were blue in every theme,
   and only the ground was re-tinted. The owner had asked for themes because "people may not like the blue". So a
   theme is its ground **and** its own accents: one action colour (`--lk-do` and its hover, shadow and label;
   `--action` with its wash and rgb for links), one "where you are" (`--lk-here`, `-mark`, `-rgb`, the band) and one
   data ink (`--lk-data`, `-strong`, `-rgb`), each the theme's own. Cobalt keeps smalt, cerulean and the grinds;
   Verdigris a deep teal-cyan action and a pale aqua "where you are"; Walnut a cream ink button or a petrol or indigo
   one, chosen by eye, and a parchment "where you are", never amber; Pewter near-neutral, a pale steel button and a
   steel selection, so the states are the only colour on the page. The generator checks each: no chromatic role
   within 35° of rose, amber, green or the focus ring; a button's label 4.5:1 and the button 3:1 on the panel; "where
   you are" 3:1 on tile, card and the rose band; data ink 3:1 on every surface and 15 OKLab from the green of "as
   usual" in normal vision and under simulated deuteranopia and protanopia; rose the loudest field on a paused
   morning. One setting more beside Theme and Contrast: **Accent: Theme's own (the default) | Brand blue**
   (`data-accent="brand"` on the html element, `?accent=brand` for a picture, kept like the others; absent on
   Cobalt). Brand blue puts smalt and cerulean back over any ground, which is what the page did until then, so the
   owner can compare the two on their own screen. The swatches in the menu are small true pictures of each theme (its
   ground, panel, button, "where you are" and rose), and Contrast: High is visibly different from Standard. **The
   repository's ADR 0028 makes smalt the one action colour.** Each theme still has exactly one action colour, but in
   three themes it is not smalt: that is the maintainers' to hold or to change (Q-375, amended).
10. Rose for someone who cannot see rose: keep the pause shape wherever rose is used, and separate it by lightness as
    well: what waits now is the brightest field of its kind, decided the quietest.

**The panel's fit.**

| # | Ruling |
|---|---|
| 11 | The foot never covers content. The body above it scrolls and ends on a fade of at least 24 px; before it scrolls, sections give way: the time line folds to one 24 px line, then Why takes its smallest honest size, then What waits' boxes shrink. Built in two steps: each part's own compact form, drawn from `data-fit="compact"` on its section; then one rule, with every file, that sets the attribute in that order |
| 13 | The empty room on a past day goes to Why's pictures (the same finding in more depth), then to the day's time line; no blank band over about 60 px at 1410×990 on Thu Mar 7, Tue Mar 19 and Tue Mar 12 |
| 14 | A week in which no day needed a look is shorter (never under 84 px, about a third less), unless it looks wrong |
| 17 | What waits names what readers lose: from 940 px tall, the held product tables named, each with a bar of the rows readers still see; below that, tiles. The name never gets an ellipsis; "29" anchored to the diagram. A share's paused morning still gets a picture of the choice: each choice's share on one lane against its band, else the two days as two marks on a line |

**Past days and the quiet morning.**

| # | Ruling |
|---|---|
| 12 | A decided day's sentences leave the screen: the time line carries who and when (initials on the mark, the rest in its title), a chip the day readers kept. The quiet morning's Month face joins the design: the days that needed a look as the cells' thumbnails, the score on the soft band, today marked in the calendar. An ordinary day's lists of words become marks |
| 15 | The month's counts add up: each day in exactly one class (as usual 16, unusual 5, decided 5, waits 1: 27 days so far); one glyph for decided, the ticked box |

**The keyboard and small things.**

| # | Ruling |
|---|---|
| 19 | No label touches its mark, no bracket collapses into an "H", no tick runs through its number, no ellipsis that could be wrapped whole |
| 20 | The strip of fifteen checks is one tab stop with arrow keys between its marks; the focus ring on a selected day is told from its brackets |
| 21 | The toast after a decision covers neither the calendar's key nor "Open the day" |

## The fix round

Six engineers, each with a group of files in a worktree of their own (the cell; Why; What waits and the choice; the
page and State; the look; the themes and the shell), then one with every file for the fit rule and what crossed files,
one for the walkthrough scripts and one for the presenting page (`process/workflows/overview-4-fix.js`). Each engineer
pictured their work in at least three rounds and ran the smoke and State tests before committing.

Then one more engineer made seven last things the designer found on the merged page (`f8370c6`):

1. **The short laptop.** The fit rule gained a last level: with every section compact and the panel still over, the
   panel itself takes `data-fit="tight"` (the headline a size down, the gaps a step closer, Why's picture at its
   smallest honest plot); then the sections take their full forms back where they fit. At 1366×768 What waits is whole
   above the foot on all four paused mornings.
2. **The quiet morning fits** (`fitMonth`): the score's chart starts at 84 px, the gaps give way, then the thumbnails,
   then the chart grows into what is left, up to 300 px. It no longer scrolls at any of the five sizes.
3. **A day that went out, with room**: What went out takes a roomy form (`data-fit="roomy"`), the product's tables
   named. Thu Mar 7 at 1410×990 went from 125 px blank above the foot to 30.
4. **The masthead before today's files arrive**: the Day tab says today's date with "· Today", not the latest day in.
5. **Ranked bars**: each number 8 px after its bar's end, measured at six widths.
6. **A false alarm in the generator**: the button is checked on the surfaces it is drawn on (the panel and the
   decision sheet); rose's loudness is checked as a field and as a mark. No colour changed.
7. **Two smoke cases** (1366×768 What waits above the foot; Thu Mar 7's blank at most 64 px): 277 cases.

A small commit after it (`363c9bd`): the steps a person opened are not folded away by the fit rule (walkthrough B2
pressed Compare versions inside them). The second look judged the page as these left it.

## The second look

The same five lenses, alone, from the same kinds of pictures, on the page after the fix round and the seven last
things (`process/workflows/overview-4-page.js`; the pictures in the session's scratch space, `page5/`). Their
verdict: **show it after the majors.** No blocker was found.

| Lens | Round 1 | Round 2 | What they would do before the owner sees it |
|---|---|---|---|
| The hand test (*glance*) | 6 | 7.5 | Fix the held tables' bars (three of five looked empty); drop the past day's sentence bar and the quiet morning's text lines |
| The engineer at seven (*seven*) | 7 | 7.5 | Mar 19's Feb 20 ring and spike, the false hold title; then numbers on the held tables and the eight that went out apart |
| The evidence (*signal*) | 6 | 7 | Each picture's bars on their own scale (Mar 17's 6.5% drawn as a winner), the zoomed 28-day share lanes, the Timeline told by colour alone |
| The craft (*craft*) | 6 | 7 | 1024×768, the three drawings of "usual", the two glyphs for unusual, the key that forgets marks, the share morning's headline |
| Whether it holds everywhere (*holds*) | 5 | 7 | The holds' names back in the compact strip; the key matching the glyphs drawn; Walnut's and Pewter's blue data ink |

How well the page answered each ask, round 2 (round 1 in brackets), out of 10:

| Ask | glance | seven | signal | craft | holds |
|---|---|---|---|---|---|
| 1 Themes | 8 (3) | 8 (7) | 7 (6) | 8 (4) | 6 (4) |
| 2 The beak | 9 (10) | 9 (9) | 9 (9) | 9 (9) | 9 (9) |
| 3 The day cells | 7 (6) | 7 (6) | 7 (5) | 7 (6) | 8 (6) |
| 4 Why | 8 (6) | 8 (7) | 7 (6) | 7 (6) | 8 (6) |
| 5 What waits | 6 (7) | 6 (6) | 6 (6) | 7 (7) | 7 (6) |
| 6 The empty band | 7 (6) | 8 (6) | 6 (7) | 7 (6) | 8 (5) |
| The steer, pictures first | 7 (5) | 8 (7) | 7 (7) | 7 (5) | 7 (6) |

What waits is the one ask that did not rise: through the hand test it fell from 7 to 6, the bars of the held tables
reading as "readers have nothing". The empty band fell through the evidence (7 to 6), for the quiet morning's band
that filled its whole plot.

**What became of round one's.** Each judge said what became of the blockers and majors its own lens had raised (38:
9 blockers, 29 majors). **26 ended, 12 partly, none not.** Of the 9 blockers 8 ended; the craft judge marked one
partly, the quiet morning's other design: its Month face had joined the design, and its score part was still text
lines (a major of round two, below). Of the 29 majors 18 ended and 11 partly:

| Lens | Ended | Partly | Partly, in the judge's words |
|---|---|---|---|
| holds | 8 | 1 | Themes only re-tint the ground (the data ink stayed blue in Walnut and Pewter) |
| craft | 4 | 5 | The quiet morning; past days' room and the first week; the stress pictures; "usual" drawn five ways; past days' sentences |
| signal | 5 | 2 | Rose under deuteranopia; the stress pictures |
| glance | 6 | 1 | Past days fall back to sentences |
| seven | 3 | 3 | The quiet first week; the wait bar's '⌛11' the same on every held day; the held tables as unnamed boxes |

**58 problems:** no blocker, 21 majors, 37 minors.

| File | Problems | Majors | Minors |
|---|---|---|---|
| The page's own (`home`) | 19 | 8 | 11 |
| Why (`parts/why`) | 14 | 7 | 7 |
| The cell (`parts/cell`) | 10 | 0 | 10 |
| What waits (`parts/waits`) | 9 | 4 | 5 |
| The look | 4 | 1 | 3 |
| The themes | 2 | 1 | 1 |

The majors, a line each (the lens in brackets):

- *home.* The key leaves out glyphs the cells draw (holds). At 1024×768 What waits sits under the sticky foot, with no
  cue (craft). The key follows the selected day, not the month, and loses LATE BY and HELD BACK after a decision
  (craft). A share morning's headline runs to three lines and four numbers (craft). The Timeline tells a file's day by
  colour alone (signal). Every past day opens with a 40 px bar, "Wed Mar 27 still waits · Back to it" (glance). The
  quiet morning's score is text lines over a band that fills the whole plot (glance). The paused morning's hold mark
  has a false title ("about as many rows as usual" on a file with none) and an unexplained "2" (seven).
- *look.* Two glyphs for unusual (the outlined ⚠ and the solid ▲) and two for decided (craft).
- *What waits.* 33 outputs drawn under "11 of 40" and "✓ 29": the 7 of the other sections missing (signal). The held
  tables' bars on one linear scale: three hairlines and a stub that read as "readers have nothing" (glance, and seven
  twice over). The eight tables that went out stand on the "Tue 26" line and read as Tue 26's (seven).
- *Why.* The compact strip loses the holds' names (holds, and signal for the compact forms as a whole). "Usual" drawn
  three ways, and as the whole plot where the band fills it (craft). Thu Mar 7's rows, as usual, wear the ringed
  triangle (craft). The bars of what tells days apart each on its own scale: Mar 17's 6.5% longer than Mar 19's 61%
  (signal). The 28-day share lanes each zoomed with no axis or break, their number the 28 days' high (signal). Mar
  19's 28 days open on Feb 20 at 100, ringed as if it were the day, and crush the rest (seven).
- *themes.* Walnut and Pewter keep a blue or violet data ink (holds).

**What they said to keep**, where several agreed: the paused morning's chain of pictures (the rose masthead, the
two-line headline, the fall to a ringed 0 with "−1,438" bracketed from the day before, the strip with the two holds
named, the reach to the ringed "5 / 13", Keep and As is as two bars, one filled *Decide*); the hundred marks in three
states that count to 71 with only "50" and "71"; the whole-day histogram with "ties the highest" and its ends "usual"
and "odd"; the Spread view's round bins; dotted rings where an empty file left nothing to judge; Mon Mar 11's lanes
with "+32 pt" and "−30 pt" and its time line with initials, the break, "+3 h" and "+47 h"; the wait bar on one month
scale; the quiet morning's row of the cells' thumbnails; no beak, the brackets on the day and on the panel's numeral,
the week's band; the cards ending with the sidebar; the ordered folding at 1366×768; the toast in the top bar; each
theme's own action colour, Brand blue as a switch and swatches that are true pictures; the Timeline tab; the counts
in the month's head, each day in one class.

## The second rulings

The designer ruled on the second round: twenty-three rulings, which won over a judge's suggested fix; the first
round's still held unless one said otherwise. The first is the answer to the owner's fifth ask, in full:

1. **What waits answers "what is the real impact".** Four judges found the held tables' bars misleading. They were on
   one linear scale of table size, so fact_control_status (19,332 rows) was long and org_posture (246),
   failing_by_unit and remediation_queue (1,183 each) were hairlines and app_scorecard (2,381) a stub: they read as
   "readers have almost nothing here", when readers have all of Tue 26 in every one. A bar said how big a table is,
   not what is lost. So there are **no bars**. Each held table is a row: its pause tile, its name, and the rows
   readers still have as a number (12 px, tabular, right-aligned), under a tag that says whose rows they are ("Tue 26
   · rows"). The eight tables that went out stand on their own line under the rose band, with their tick and "✓ 8",
   never on the tag's line. Then **who notices, from the record only** (`State.impact(d)`): a held table the posture
   dashboard reads carries a small screen glyph after its name, and one line under the list says what the dashboard
   shows meanwhile, its score and its day ("Dashboard 93.6 · Tue 26"). The record names readers, not people: it names
   the dashboard and the pages and flows that read an output, and it counts nobody. So "who notices" is only what the
   record names, and nothing is said of readers it does not. A day that went out, in its roomy form, has names and
   numbers too, no bars.

The other twenty-two, grouped:

**What waits and the panel's words.**

| # | Ruling |
|---|---|
| 2 | Every output the count names is drawn: a box for every section that has outputs, in the flow's order, so the tiles add up to the 40 and the went-out ones to the 29; in the compact form a quiet section may be a fraction ("7/7"), never left out |
| 3 | The way back to the day that waits is a small rose pill in the masthead's row ("⏸ 27"), not a 40 px bar; nothing between the masthead and the headline |
| 4 | Under a paused headline "Readers see Tue Mar 26 · 11 of 40 wait" stays; an event going on is a chip of at most four words |
| 5 | A headline's second half: at most six words and one number ("Backups: Completed down 30 points."), two lines on every paused morning |
| 6 | The time line says what is true, once: the hold mark's title from the record's holds, no "2" badge, a one-step day never opens by itself, no time printed twice, the compact line's first and last times at its ends |

**Why.**

| # | Ruling |
|---|---|
| 7 | A compact strip of checks keeps an 11 px name under each mark that held or warned; the group heads go first |
| 8 | The ring is this day only: Feb 20 on Mar 19's 28 days is a plain dot; one day far off stands beyond a drawn break with its own number |
| 9 | A ringed day wears the state of the picture's own check: rows as usual are a plain dot, never the triangle (ends the clash of rulings 8 and 22 of round one) |
| 10 | Ranked bars on one fixed 0–100% track in every picture, all in the data ink, ▲ or ▼ where the record says more or less often, a pair at its usual odds not listed |
| 11 | A share's 28 days on the lane's honest scale, or zoomed with both ends labelled and a break; the number at the right the day's own; each label on its series |
| 12 | "Usual" a band you can see: a plot reaches a fifth of the band's height beyond it either side; one style, a soft fill with hairline edges; a single-value usual drawn and printed as one value |

**The cell, the key and the glyphs.**

| # | Ruling |
|---|---|
| 13 | One glyph a state: unusual the outlined triangle with "!" from 12 px up (the counts too), the solid triangle only in a ring and the 6 px strip; decided the ticked box in the corner on every decided day, how it was decided the small glyph in the foot; the sidebar the same |
| 14 | The key is the month's: its specimen the month's most telling held day, kept after a decision; every glyph the grid draws has its entry, and where there is no room for an entry the grid does not draw that glyph; "All marks" opens the whole key, the kinds of thumbnail drawn small |
| 15 | Thumbnails one grammar with the panel: the told-apart test as the hundred marks small; a share's band always visible; a filled day whose own rows never went out an outlined bar; in a short week the name on the numeral's row |
| 16 | The hover card as wide as its picture; nothing of the cell beside it shows past its edge |

**The quiet morning, the Timeline, one column, the keyboard.**

| # | Ruling |
|---|---|
| 17 | The quiet morning's score is a picture with three labels ("Control Posture", the score, an arrow with its change); the chart within 16 px of the score; a day outside the band ringed; the rest in titles |
| 18 | The Timeline tells a file's day by shape as well as colour, the month strip's four shapes |
| 19 | One column (the tablet, 1024×768, the phone) is the phone's order: masthead, week, headline, Why, the choice and *Decide*, What waits, the time line; no sticky foot; *Decide* in the first view at 1024×768 |
| 20 | The Tab order follows what is drawn; What waits at most seven stops (one for the tables that went out, arrows inside); focusing a choice shows no tooltip |

**Themes, small things, and what stays.**

| # | Ruling |
|---|---|
| 21 | Walnut's data ink a warm neutral, Pewter's a steel grey (chroma at most .02), told from "decided" by lightness and shape, the generator's rule saying so; Contrast: High plain at a glance (every tile and card a 3:1 edge, dim text 7:1, firm hairlines) |
| 22 | The break glyph never touches its number; one face (the mono, tabular) for numbers in a picture; the masthead one row at 1180 px; a cell's "+N" in one place |
| 23 | Kept as they are: the month's strip of day marks and the sidebar's months; the held count on every held day; the quiet first week at its 84 px floor; the stress picture's same "+N" on every flagged day |

## The second fix round

Five engineers, one a group of files, each in a worktree of their own: the cell; Why; What waits and the choice; the
page and State; the look, the themes and the shell (`process/workflows/overview-4-fix.js`, its second round). Each
pictured their work in at least three rounds, ran the smoke and State tests and committed; their five commits are on
the branch (`579aaae` to `d024f6c`). Then one engineer with every file holds the page together: the masthead as one
rule, the tip on the choice taken out of the page's own code, the key at two lines at most, the walkthrough scripts.
That pass is told in the next section.

## The integration pass, the third look and the last fixes

**The integration pass** (`f414a6e`). After the second round's five, one engineer with every file held the page
together: the masthead's width under one rule (the look's measured levels), one row at 1180×820, 1366×768 and
1410×990; the calendar's key at two lines at every width, fitted again when a late font changes the width of its
words (its first line could fall out of sight); *Decide* in the first view at 1024×768 on all four paused mornings;
Why's picture gives back what it is over (Mon Mar 11 ran 65 px past the panel's foot at 1410×990), and the fit rule
returns full forms where they still fit; the quiet morning's score a framed plot with the usual band at half its
height; one source for the checks' short names (`State.checkShort`); the tip on the choice taken out of the page's own
code; a firm edge for What waits under Contrast: High. All eleven walkthroughs were rehearsed twice on it.

**The third look.** The same five lenses, on 72 pictures of the page at `f414a6e`, each first saying what became of
the majors its lens raised in round two.

| Lens | Round 1 | Round 2 | Round 3 | Would they show it to the owner |
|---|---|---|---|---|
| The hand test (by looking) | 6 | 7.5 | 8 | "Yes, today." |
| The engineer at seven | 7 | 7.5 | 8.5 | "Yes. No blocker or major stands in the way." |
| The evidence | 6 | 7 | 8 | "Yes. I would show it today: no blocker is left." |
| The craft | 6 | 7 | 7.5 | "Yes, I would show it today. Nothing is a blocker." |
| Holds everywhere | 5 | 7 | 7.5 | "Yes, after two fixes." |

It found 47 problems: no blocker, 9 majors, 38 minors (Why 16 with 4 majors, the page 11 with 2, the cell 11 with 1,
What waits 6 with 2, the look, the shell and the themes one each). Of round two's 21 majors, as the lens that raised
each counted them: 16 ended, 5 partly, none not. How well each ask is answered, by lens (craft, evidence, by looking,
at seven, holds): themes 8, 8, 8.5, 8, 8.5; the triangle 9.5, 9, 10, 10, 10; the day cells 8.5, 8, 7.5, 8.5, 7.5; Why
8, 7.5, 8, 8.5, 8; what waits 7, 8, 7, 8.5, 8.5; the window 8, 8, 9, 8, 7; the steer 8, 8, 8, 8.5, 8.

The nine majors:

- Beside a big amber "71 in 100" only 21 marks were amber: the eye counted 21 (by looking).
- Every day that went out wore a tick in its cell's foot that the key named "as usual", unusual days included (by
  looking).
- The sections' fraction changed meaning between days: held on a paused day, went out on a past one (by looking).
- What waits had become text: six figures and a table of table sizes, the count of what went out the smallest and
  most detached (craft).
- "Usual" was still three drawings: a ribbon, a flat box filling its plot, a stepped area from the plot's floor
  (craft).
- On a learned test's 28 days the soft band was not a usual range at all (it ran from chance to what shuffled rows
  reach, so most ordinary days stood outside it), yet it was drawn as one (evidence).
- A compact strip of checks lost its heads and its "not judged" entry while keeping the dotted rings (evidence).
- A grey bar on the top edge of a cell (an event going on) that no key named, and that read as a tile cut off
  (holds).
- A young month in a short window: the calendar's card ran under the window at 1366×768 (holds).

**The third rulings** (`rulings-3.md` in the scratch space; twenty-three, the last of the pass).

| # | Ruling |
|---|---|
| 1 | All 71 told-apart marks in the day's tone: the first fifty a dimmer step, the rest full, the others outlines; the coin's line says "chance". (Replaces the neutral first fifty of the first rulings.) |
| 2 | A threshold is a line, "usual" is a band: the soft band is only a two-sided usual range the record holds, labelled, at most about half its plot. What a learned test is held against ("chance", "noise", "odd above") is a thin line, never a fill |
| 3 | A far-off day's break stands on the value axis; its own segment is dashed |
| 4 | Direction is an arrow (↑, ↓), never a triangle |
| 5 | A bracket adds up on the screen: its ends are printed with the decimals that give the gap as printed |
| 6 | Under the time axis of a file's rows: the file's own days of those 28 that needed a look, each titled with the check that spoke |
| 7 | A compact strip keeps its heads and its "not judged" entry; names in the sans |
| 8 | The tick in a cell's foot is "went out", in the key and in All marks |
| 9 | The key names what the grid draws at that width, no more and no less |
| 10 | Decided inside a ring at one times density is a plain tick |
| 11 | A small miss still shows a gap on a cell's share lane |
| 12 | No orphan "+N"; one rule a row for names in a short week |
| 13 | What waits is the reach, not a table of figures: a quiet section is its label and tiles; one that holds says the pause glyph and its count; the product's fraction carries the glyph that says what it counts; the held tables are named, with the dashboard's glyph, and **no row counts** (a table's size is not what readers lose); the section's head carries the tiles' key with its totals |
| 14 | A day that went out, with room: the same form |
| 15 | The event's bar leaves the calendar's cells; the hover card, the Timeline and the panel's chip tell the event |
| 16 | A young month in a short window folds the month before to its one line |
| 17 | The Month tab says "Month" |
| 18 | The Timeline has a key line of its own shapes |
| 19 | The compact time line keeps 12 px between its marks; the persons' discs give way first |
| 20 | The sidebar's flow follows its day (the decided glyph once decided) |
| 21 | A link is underlined where a theme's action colour is a neutral (Walnut, Pewter) |
| 22 | A cell's accessible name says what the screen says |
| 23 | Left as they are: the held count on every held day; the solid small triangle in the month's 6 px strip; the quiet morning's thumbnails beside the calendar; the band under the cards at 2560 px (the row cap is the owner's); Feb 20 as the record has it |

Ruling 13 is the third answer to the owner's fifth ask, and the record of how it was reached is worth keeping: unnamed
tiles (round one: "which tables?"), then names with a bar of rows (round two: on one scale three of five were
hairlines and read as "readers have nothing"), then names with the rows as numbers (round three: "table sizes, not
what readers lose"). What stands now is what the record can truly say of impact: which of the product's tables are a
day behind, which of them the dashboard reads, and what the dashboard shows meanwhile. The record names no other
reader of a product table (Q-383, Q-384).

**The last fixes.** Three engineers, each in a worktree of their own: the day cell and What waits (`732f2a8`), Why
(`1e26ccb`), the page, the look and the shell (`7f65fa4`). Then the designer's own: in the tight level (a window as
short as 1366×768) the strip's "not judged" entry keeps its place only on the names' row, and in a narrow panel the
compact sections of What waits stand two by two, so that What waits stands whole above the foot on a young month's
paused morning and at month end too (`b4c087f`); the presenting page's callouts and its "Judged" exhibit with all
three rounds; this record. There was no fourth look: the designer went through the 72 pictures of the final
page, the checks (`smoke.cjs` 288 cases, `state-test.cjs` 45, the generator's rules, the repository's own tests) and
a rehearsal of all eleven walkthroughs before recording them.

**The pictures' own callouts, looked at last.** Read one by one, a dozen rings and number discs of the presenting
page stood on the labels they pointed at ("71 in 100", "Status", "Tue 26", the "W" of "Written rules", the day's own
number beside its ring). They were moved, never the page: a ring takes its thing's label in (the usual band with
"usual 1,433–1,441", a track with its name) or ends short of the next line (`grow` may be negative); a disc may sit
clear of its ring (`out`) or stand alone beside a glyph among rows too close for a ring (`dot`, `scripts/annotate.cjs`);
on the whole page's picture, where a ring is nine of the page's pixels wide, the product is ringed and not its rows.

## As built

The page part by part, as the second fix round left it (`28b467a`). The integration pass and the last fixes after the
third look changed the points listed first: **where the text below differs from this list, the list is the page as
it stands.**

**Changed since `28b467a`** (the section above has each with its reason):

- *What waits*: no fractions on a quiet section; "pause n" in rose on one that holds; the product's "pause 5 / 13";
  the held tables named with the dashboard's glyph and **no row counts** on the screen (they are in each row's
  title); the tag is "Tue 26"; the tables that went out are a line of dim tiles after a small tick; the count at the
  reach's end is gone: the section's head row carries the tiles' key with its totals ("11" and "29"). A day that went
  out, with room, is drawn the same way.
- *The day cell*: the told-apart thumbnail draws all 71 marks in the day's tone (the first fifty dimmer); the foot's
  tick is keyed "Went out"; the key names only what the grid draws at that width, on two lines at most, and is
  fitted again when a font arrives late; decided inside a ring is a plain tick at one times density; a small miss
  shows a gap on a share lane; a cell that drops its name drops its "+N"; the event's bar is gone from the cells and
  the hover card names what was going on.
- *Why*: the hundred marks as above, the coin's line labelled "chance"; no band on a learned test's 28 days ("chance"
  and "noise" lines on the told-apart test's, "odd above" on the whole-day test's) and no filled ground under its
  histogram; every usual band labelled and at most half its plot; a far-off day's break on the value axis; arrows
  for direction; a bracket's ends printed with the decimals that make it add up (Thu Mar 7: 9.07% against
  10.24–12.75%, −1.2 pt); under the time axis of a file's rows, the file's own days that needed a look (Access
  reviews: Sun Mar 10); a compact strip keeps its heads and its "not judged" entry (in the tight level that entry
  keeps its place only on the names' row).
- *The page*: the Month tab says "Month"; a young month in a short window folds the month before to its line
  (`fitBefore`); the Timeline has a key line; the compact time line keeps 12 px between its marks; a cell's
  accessible name uses the cause's short form; the masthead's width has one rule; the quiet morning's score is a
  framed plot with the band at half its height.
- *The look, the themes and the shell*: links underlined in Walnut and Pewter (`--lk-link-line`, checked by the
  generator); the sidebar's flow shows the decided glyph once its day is decided; under the tight level the fade
  above the foot is 12 px.
- *The scripts*: `smoke.cjs` has 288 cases; the walkthroughs were rehearsed on this page and recorded from it.

**The day cell** (`app/js/parts/cell.js`, `app/css/parts/cell.css`). A day that needed a look shows a thumbnail of
its lead finding, from `State.cell(d).lead`, the same facts Why and the hover card read: a value off its band (the row
count as a line over each day's own judged range, an empty file in its own lane under a dotted break); a share off
its range, on **one lane from 0 to 100%** for every cell of the month, its usual band the lane's full height and at
least 2 px wide so it shows round the day's mark; counts side by side; **the told-apart test as the hundred marks
drawn small in three states**, as in the panel (10×10 or 20×5, whichever gives the larger mark); the whole-day
histogram; a pair's grid. "This day" is a ring holding the state's glyph. Under the picture the lead's short name and
"+N", the "+N" always at the end of the label's last line; in a short week row (1366×768, the tablet) the short name
moves to the numeral's row, and is dropped only where it fits nowhere. **One glyph a state**: unusual the outlined
triangle with "!" in the corner; decided the ticked box in the corner on every decided day, a day kept back too; how
it was decided (kept back, as is, new level, sent again, filled, restated) the small glyph in the foot. **The foot**:
a dim tick where the day went out on its own; else a 4 px bar the cell's width of how late the day's own data reached
readers (one scale for the month: Mon Mar 11 is 47 h, the longest), **an outline, not a solid bar, where the day was
filled and its own rows never went out** (Sat Mar 23, `wentOut.lateOwn` false), its hours where they fit, and the
hourglass with what it held back; the numbers in the mono, tabular. **The key is the month's** (`cellsFoot`): its
specimen is the decided day whose own data reached readers latest (Mon Mar 11: 47 h, 11 held back), the same on every
day selected and after a decision; beside it an entry for every glyph the month draws (Unusual, Decided, Waits, As
usual, Rule change, then Sent again, Filled, As is, New level, Kept back, Restated where the month has them) in two
short lines. Where the line runs out the specimen tightens, then an entry gives way (the "how" glyphs, rarest first,
then the flag) **and the grid stops drawing that glyph at that width** (`data-ct-drop` on `.ov-slot`): nothing is
drawn that the key does not name, checked at nine widths on four scenarios. At 1180×820 the four entries that never
give way wrap to a third line. **All marks**, a link at the line's end (`data-act="cells-key"`), opens the whole key
in a popover (Esc or a press outside closes it, focus goes back): every glyph with its word, the foot's bars (late by,
filled in, waiting now), the held count, "+N", and each kind of thumbnail drawn small from a real day with its date.
**The hover card** is as wide as its picture (the hundred marks about 120 px square with "71 in 100 / chance 50"
beside them; lanes 200 px), and the cells it partly covers fade while it is open.

**Why** (`app/js/parts/why.js`, `app/css/parts/why.css`). One picture for the check that spoke; a press on the strip
draws any other. *Amount*: the 28 days on the band each was judged by; a day far off has them in the top part and the
fall measured from the day before ("−1,438") to a labelled 0, the tallest stroke in the panel, the break glyph at
least 4 px clear of the number; *Over time | Spread* flips to a histogram on round bins. *Share*: a lane a value, both
ends labelled, the gap in points from unrounded values; **a usual narrower than 0.2 pt is drawn as one tick and
printed as one number** (log-east 33.2% on the shift morning), the exact range in its title. **A share's 28 days**: all
lanes on one span of points, each window centred on its band, both ends numbered with a hairline and a break where it
does not start at 0, the day's own value at the right with the lane's name under it, the lanes 10 px apart. *Told
apart*: the hundred marks in three states (50 quiet, the day's count in its tone, the rest empty); **its 28 days with
one ring, on the day itself**: a past day is a plain mark in its recorded state, and a day far from the rest (Feb 20
at 100) stands in a row at the plot's top beyond a dashed cut and a drawn break with its own number, the axis covering
the rest (50 to 73 on Mar 19). *Whole day*: the histogram, the ends "usual" and "odd", the day in its true place, its
rank ("ties the highest" on Sun Mar 17). **Ranked bars** ("Tells apart", "Share of difference"): each bar its share on
a fixed 0–100% track of 140 px, the same in every picture, all in the data ink on a faint track, ▲ or ▼ after the
number where the record says a pair was seen more or less often than usual, a pair at its usual odds left out (Mar
17 shows two short bars, not three; Mar 19's Status at 61% is about 120 times Found by at 0.5%). **The ring wears the
state of the picture's own check**: a plain dot where it passed (a step's rows over time on Thu Mar 7, with an axis
break, since it does not start at 0), the triangle where it was unusual, the day's glyph where it held. **One usual**:
a soft fill with hairline edges everywhere, stepped where the record steps, and every plot reaches at least a fifth of
the band's height beyond it either side (`padBand`). Numbers inside a picture are the mono, tabular ("usual
1,433–1,441", "holds at 25%"). **The strip** is one tab stop with arrows; **in the compact and tight forms it keeps an
11 px name under each mark that held or warned** (ROWS and SCOPE on the paused morning at 1366×768), the group heads
and the NOT JUDGED key gone. An ordinary day (Tue Mar 12) shows its twenty files as small pictures of their last 28
days of rows, grouped by flow.

**What waits and the choice** (`app/js/parts/waits.js`, `app/css/parts/waits.css`). One mark an output: an upright
tile with the state's glyph. **The reach draws every section that has outputs**, in the record's order: Org 0/4,
Bronze 1/15, Apps 0/3, Posture 5/5, then the product ringed in rose with its name whole and "5 / 13", then "✓ 29/40":
40 tiles, 11 held, 29 hollow, as `State.impact` counts them. **The held tables named, with numbers, no bars** (from
940 px of window height): each a row with its pause tile, its name and the rows readers still have, 12 px tabular on
the right (fact_control_status 19,332, app_scorecard 2,381, org_posture 246, failing_by_unit 1,183, remediation_queue
1,183), under the tag "Tue 26 · rows"; **the eight that went out on their own line** under the rose band, "✓ 8". **Who
notices, from the record only**: a screen glyph after each held table the posture dashboard reads (app_scorecard,
org_posture, remediation_queue: `State.impact(d).outputs[].dashboard`), and one line, "Dashboard 93.6 · Tue 26", the
score readers see meanwhile and its day (`State.impact(d).score.last`; where later days went out since, that day's:
month-end says 93.8 · Sun 31), a press to the Status page; shown only while the day waits or is kept back. Below
940 px the band is one line, the tag and five tiles, the went-out line under it. A day that went out with room (Thu
Mar 7 at 1410×990) is the roomy form: the tables named with their rows that day as numbers under "Thu 7 · rows", the
pipeline two by two, the finding's output (platform_impact in Posture) marked with the day's glyph. After a decision
that keeps the day back: the same rows in pale ink with the kept glyph and nothing rose. **The keyboard**: at most
seven stops in the section (each held table, one stop for the tables that went out with arrows inside, the count).
**The choice**, on the foot's Recommended line: two bars where the rows differ (1,438 apps against a hairline at 0);
where a share held the day, each choice's share on one lane against its usual band; else the two days as two marks on
a line. It shows no tooltip and is no tab stop (its reason is behind See why): waits.js stops the pointer and focus
events that reach the page's tip, since the page's own code still sets one (the integration pass takes that out).
Compact: every section a fraction, two by two, about 50 px.

**The page's own pieces** (`app/js/views/home.js`, `app/css/home.css`, `app/js/state.js`). The month's head: the rose
pill for the day that waits, the strip of day marks, and the counts, each day in one class, **the unusual count with
the outlined triangle**; a day kept back counts, draws and reads as decided (the ticked box) in the strip, the counts,
the masthead and the cell. **The way back** on a past day is a small rose pill in the masthead's row ("⏸ 27", named
"Wed Mar 27 still waits: back to it"); nothing stands between the masthead and the headline. **Headlines**: the
second half is the cause's short form (`cause.brief`, at most six words and one number: "Backups: Completed down 30
points", "Logging: Log pipeline, east up 20 points"), two lines on every paused morning, past days too. Under a paused
headline, "Readers see Tue Mar 26 · 11 of 40 wait", and an event as a chip ("Logging migration", `events[].short`).
**The day's time line**: the hold mark's title from the record's holds ("05:25 · 20 files arrived · Held by Access
reviews: Rows, Scope"), no badge; a day with one step is no button and never opens; where the steps are open no time
is printed twice; compact, it is one 24 px line with its first and last times at its ends. **The quiet morning**
(Fri Mar 22): the row of the cells' thumbnails, then the score as three labels ("Control Posture", a link; the score;
an arrow with "+0.2"), the chart about 12 px under the score, the plot reaching three tenths of the band's height
beyond February's band either side, a day outside the band ringed (none in March). **The Timeline** (files by days):
each file's day by the month strip's shapes at 9 px (a dim tick, the triangle, the ticked box, the pause bars, a
square for a file that only waited on another's hold, a dotted ring). **One column** (below 860 px: the tablet,
1024×768, the phone) is the phone's order, with no sticky foot: headline, Why, the choice and *Decide*, What waits,
the time line; at 1024×768 *Decide* ends at 727 of 768 on the paused morning. **The Tab order** in two columns follows
what is drawn: the time line before the foot. **At 1180 px** the masthead keeps one row: the Month tab its glyph, a past
day's pill its glyph beside the way back (a width rule in home.css and the look's measured levels, two rules for now).

**State's additions** ([STATE.md](../STATE.md)), the second round's: `cause.brief` and `verdict.brief` (a cause's
short form), `tests[].short` (a check's name: Rows, Scope, Shares), `events[].short`. `node scripts/state-test.cjs`:
45 journeys, the new O8 holding every cause's brief to six words. The first round's still stand: `tests[].empty`,
`wentOut.lateMinutes` and `lateOwn`, the plain words, `choices[i].share`, the stress through State.

**The look** (`process/looks/night/look.src.css`, `look.src.js`, built into `app/looks/night/`). Quiet weeks at
`minmax(84px, .7fr)`; rose by lightness, **the dark masthead band lifted from L .45 to .49** (as far as it goes: the
cerulean on it is then 3.14:1, ink-2 4.74:1); the ink focus ring inside the selected tile; the fade and cue above the
foot. **The tight level** under `[data-fit=tight]` on the panel (the headline a size down, the gaps a step closer, a
20 px fade). **The masthead's levels** (`tighten`): four, the Month tab a 38 px glyph at level 2, the minutes folded
into the pill's title at 3, the head stacked only at 4. **One column**: the foot is a plain block with a hairline
above it, never sticky, never a band. **Selection one way**: today, where nothing else marks it, is "TODAY" with a
6 px dot, no ring; the Timeline's day column carries the cell's corner brackets over the week's tint. **The status
page**: a quiet day's bar drawn at 58% height, so decided differs from quiet by shape as well as lightness. **Contrast:
High** now changes structure: a flat ground, a 1 px edge on every card, the panel, the rail and each raised tile,
firm calendar hairlines, quiet marks lifted; standard against high, 83 to 89% of pixels change in dark (0.9% before),
33 to 37% in light.

**The themes** (`process/looks/night/palettes.json`, written by `palettes.cjs` into `app/looks/night/palettes.css`).
As in the first round's table, but for the data ink of two:

| Theme | Data ink, dark | Data ink, light | Sampled on a cell's bar |
|---|---|---|---|
| **Walnut** | a parchment grey, .76 .022 80 | .575 .028 70 | C .021 to .025, hue 67 to 75: a warm grey |
| **Pewter** | a steel grey, .75 .016 240 | .56 .015 241 | C .014, hue 237 to 244: steel; the states are the only colour |

**The generator's rule for a neutral data ink** (`rule.neutralStep` 10, `rule.decidedStep` 12): a data ink under the
neutral limit (chroma .04) has no hue to keep it from the green of "as usual" or the ink of "decided", so it is told
from them by lightness and by shape: from the green 15 OKLab in normal vision and at least 10 units of OKLab lightness
in each simulated vision (the green is always the tick glyph; the data ink bars, dots and bands); from the status
page's decided bar at least 12 units of lightness (and the quiet bar drawn lower). A chromatic data ink keeps the 15
OKLab rule. At `28b467a`: 0 rule problems, 0 contrast failures; 16 items reported apart as the look's own (the smalt
button on the decision sheet at 2.59 to 3.00:1, and cerulean's chroma equal to rose's), the button on the dark rose
band now told in the table and not checked. The sidebar's months draw decided as an outlined square with its tick.

**The fit rule** (`fitPanel` in `app/js/views/home.js`). In order:

1. It runs after every draw, face swap and resize, at most once a frame, and again when a part draws itself anew,
   never while a fit is running.
2. Day steps that the fit opened earlier (`data-auto`) are folded again, to measure.
3. It acts only where the panel is a card of its own height (two columns, the Day face, the middle a scroller). In
   one column it clears every `data-fit` and stops; the Month face of a panel of its own height has its own fit,
   `fitMonth` (the chart from 84 px, the gaps, then the thumbnails at their smallest, then the chart grows to 300 px).
4. It rests every picture at its base size (`OverviewParts.rest`) and clears `data-fit`.
5. While the panel's middle overflows, it sets `data-fit="compact"` on the next section, in order: the day's time line
   (`.ov-sofar`), Why (`[data-part=why]`, or an ordinary day's `[data-part=extra]`), What waits (`[data-part=waits]`).
   **The time line keeps its full form while the person has its steps open**; the others give way.
6. **The last level**: every section compact and still over, the panel takes `data-fit="tight"`; then What waits and
   Why take their full forms back, in that order, as far as the panel still fits.
7. The pictures grow into the room left (`OverviewParts.grow`).
8. On a day that fit with no section compact, the day's steps open into the room unless the person folded them.
9. **Then, on a day that went out with 110 px or more to spare**, What went out takes `data-fit="roomy"` (and
   `data-room`), shedding named rows into tiles until it fits; never on a day that waits.
10. What still does not fit scrolls, ending on the look's fade and cue.

**The scripts.** `node scripts/smoke.cjs`: **283 cases at `28b467a` (288 at the end of the pass), none marked as
expected to fail**. New since `ae11d3c`:
1366×768 What waits above the foot, Thu Mar 7's blank at 1410×990, four past days with nothing between the masthead
and the headline and the way back in it, *Decide* in the first view at 1024×768 with nothing sticky, and no title on
the paused morning that says a file with no rows had "as many rows as usual". `walk.cjs`, `try-shots.cjs`,
`site-shots.cjs` and `site.cjs` as the first round left them (the presenting page's own commits changed them since).
The walkthroughs (`scripts/journeys/`) were brought to the final page by the integration pass and the last fixes.

**The commits.**

| Commit | Title |
|---|---|
| `2fbc2c1` | Workflows for the fourth pass's finishing and for judging the whole page |
| `31fb3b4` | The day cell, finished: a thumbnail of the day's lead finding, today first at a squint |
| `a5b16d8` | Why, finished: the checks that spoke are named, the pictures honest and grown to the panel |
| `880ca18` | What waits and the choice, finished: the product's own tables in its ringed box, the recommendation said once |
| `a23e48e` | Themes agree with the look: Cobalt read from the look's own tokens, no navy left, the sidebar's month of marks |
| `985d549` | Tell the fourth pass in pictures on the presenting page |
| `2d8c617` | Record the overview's fourth pass: six asks, then pictures first |
| `d0e7520` | The day cell after the whole-page judges: no number clipped, shares on one scale, how late and how much |
| `2d20542` | What waits after the judges: the held tables named with their rows, the choice always a picture |
| `f34db04` | Why after the judges: only what the record holds, 71 marks that count to 71, the fall the tallest stroke |
| `c870da5` | The look after the judges: quiet weeks shorter, rose told by lightness, an ink focus ring, a cue where the panel scrolls |
| `e52d0a9` | A theme changes the blue: each theme its own action, selection and data ink |
| `6a8b005` | The page after the judges: counts that add up, past days and the quiet morning as pictures |
| `50275eb` | The walkthroughs follow the page: B1 walks the new pictures, captions say what is now on the screen |
| `5ec327b` | The presenting page shows the page as it now is: callouts by today's classes, a wheel that says what is true |
| `ae11d3c` | The panel fits every window: one rule that makes sections compact in turn, and what crossed files |
| `35b5b59` | Record the whole page's judging, the rulings and the fix round |
| `6819fe3` | The workflows of the fix round and of the whole page's second judging |
| `f8370c6` | Seven last things: the short laptop shows What waits whole, the quiet morning fits, a past day's room is used |
| `363c9bd` | The steps a person opened are not folded away under them |
| `579aaae` | The day cell after the second look: a key for the whole month, one grammar with the panel |
| `75b88d2` | Why after the second look: honest scales, and the names kept where the strip is compact |
| `90a497b` | What waits says what the impact is: the rows readers still have as numbers, who notices, every output drawn |
| `7233f9c` | Themes and the look after the second look: no blue left in Walnut and Pewter, a High contrast that shows |
| `d024f6c` | The page after the second look: the way back to today as a mark, true titles, short headlines, shapes in the Timeline |
| `28b467a` | The second fix round's briefs, and the judges' brief for the page as it stands |
| `7aa2974` | Record the second look, the second rulings and the second fix round |
| `f414a6e` | The last integration pass: one rule for the masthead, a key that always fits, Decide in view in one column |
| `cc5ebf4` | The briefs of the last passes: the presenting page, the record, the third look and its fixes |
| `1ec8204` | The presenting page follows the second look: callouts on what the page now draws, both rounds of judging |
| `732f2a8` | The day cell and What waits after the third look: the reach instead of a table of figures |
| `1e26ccb` | Why after the third look: 71 marks in the day's colour, thresholds as lines, has this file done it before |
| `7f65fa4` | The page, the look and the shell after the third look: nothing unkeyed in the calendar, a young month that fits |
| `b4c087f` | A short window keeps What waits whole on a young month's paused morning too |

## What is left

True at the end of the pass, after the last fixes. Nothing here stopped any of the five judges from saying they would
show the page.

**Not done, by ruling or by choice.**

- Some "how" glyphs are not drawn in the cells where the key has no room to name them at that width; they stay in the
  hover card and in All marks.
- At scale nothing pictures how many sources were off, and the stress picture's "+N" is the same on every flagged day:
  it proves the form, not a month.
- At 1024×768 the calendar is below the first view: one column is the phone's order, *Decide* first.
- Who notices names the dashboard only. The record also names the Evidence feeds page and, on Mar 21, the
  Certificates catalogue flow; both read a Bronze output, not a product table, and are not on the screen.
- The held count stands on every held day, and it is 11 on each this month.
- The quiet morning's row of thumbnails repeats cells the calendar shows beside it.
- At 2560×1440 the cards stop about 270 px above the sidebar's end, and on a young month at 1180×820 with the month
  before folded about 37 px above it: the row cap of 156 px, which is the owner's to change.
- On Mon Mar 11 at 1180×820 the compact time line drops the persons' discs, and with them the last decision's mark:
  the line ends at the file sent again. The steps as told and the line's accessible name still say who decided.
- Why's small 28-day trends of a share and the tiny sparks carry no "usual" label (their titles say the range). The
  Spread view's band still runs along the axis.
- A decided day's time line draws the person's initial in a disc that no key names (its title says who).
- Under simulated deuteranopia *Decide* is still the most chromatic thing in the panel; the rose band cannot be
  lighter without the cerulean on it falling under 3:1.
- Minors of the third look not taken: a number's face mixed in a few places; "Checks failing 1,166" on the quiet
  morning with no reference beside it; "+N" on a line of its own under a long name; the hover card's own words
  ("chance 50") beside a picture that now says "chance" itself.

**Fragile, or not held.**

- A compact form is fixed in size, so a step can overshoot: at 1366×768 and 1180×820 a day can show 50 to 80 px of
  blank above the foot while its sections are compact (the paused morning at 1180×820 about 77), and the fit rule
  never gives the day's time line back its full form.
- Month-end at 1024×768: *Decide* clears the first view by about one pixel; a smoke case holds it, and anything that
  adds height to that panel tips it.
- The look's own smalt (Cobalt, and Brand blue on every theme): on the decision sheet 2.59 to 3.00:1, and cerulean as
  saturated as rose: the 16 items the generator reports apart and does not count. The look's and the owner's call.
- Mar 17's histogram: the day sits on the cut, so the cut's line and the rank's leader overlap. True to the record.
- Tue Feb 20 on the told-apart test's 28 days is the record's 100, with the test speaking and holding nothing; it is
  drawn as the record says, beyond a break, and reads as a day the test called wholly different and nobody held.
- On month-end, Wed Mar 27's headline says "Readers see Sun Mar 31" where the choice says "Keep Tue 26": the later
  days have gone out since. Not looked into.

**Dead code.** `app/looks/graphite`, `app/looks/kiln` and `app/looks/join-beak` still style the event's bar, which
no longer exists.

**Still to do.** The owner's look, and their answers to what is theirs to overrule (the presenting page lists six).
In the app itself nothing has changed: every row of this pass in docs/OPEN_QUESTIONS.md is a proposal.

**The maintainers' questions** (docs/OPEN_QUESTIONS.md): Q-369 to Q-386. Q-375 still decides the most (a theme's own
action colour against "smalt is the one action colour"); Q-383 and Q-384 answer the owner's fifth ask as far as the
record goes; Q-373, Q-374 and Q-383 were amended a last time after the third look.

## Sources

From the six researchers and two critics, as they returned them. *search-extract* rests on a search result's own
words; *knowledge* on the researcher's memory, unverified here. No page could be opened.

### Themes (ask 1)

- Hue harmonies by rotation: complementary 180°, analogous about 30°, triadic 120°, split-complementary 150° and
  210°, tetradic. (Figma resource library; inventivehq, color harmonies guide; search-extract;
  https://www.figma.com/resource-library/types-of-color-palettes/,
  https://inventivehq.com/blog/color-harmonies-guide-web-design)
- The golden-ratio hue step (0.618 of a turn) maximises the separation of any number of new hues; from Martin
  Ankerl's post, used by `color-generator`. A trick for many category colours, not a theme rule. (devongovett/
  color-generator; search-extract; https://github.com/devongovett/color-generator)
- The page's states are the brand blue's harmony (complement 85 = amber, triad 25 and 145 = rose and green, golden
  step 42.5 = kiln); the free arc is 190 to 325. (computed by the researcher; knowledge)
- Linear's themes come from three inputs, a base, an accent and a contrast value, in LCH; the contrast value makes
  high-contrast themes. (Linear, "How we redesigned the Linear UI"; search-extract;
  https://linear.app/blog/how-we-redesigned-the-linear-ui)
- Solarized holds symmetric CIELAB lightness, so light and dark keep the same contrast. (Solarized; search-extract;
  https://github.com/altercation/solarized)
- GitHub's colour-blind themes change status colours, and users report status got harder to tell apart. (GitHub
  changelog 2022-04-19; community discussion 44944; search-extract;
  https://github.blog/changelog/2022-04-19-protanopia-deuteranopia-colorblind-themes-beta/)
- Average colour preference peaks at saturated blue and is lowest at dark yellow. (Palmer and Schloss 2010, PNAS;
  search-extract; https://pmc.ncbi.nlm.nih.gov/articles/PMC2889342)
- The most installed editor themes are low-chroma blue-greys (One Dark Pro, GitHub). (DEV Community and Hackr.io
  lists, figures of different dates; search-extract; https://hackr.io/blog/best-vscode-themes)
- At the same luminance a saturated colour looks brighter, most in dark surroundings. (Helmholtz-Kohlrausch effect;
  search-extract; https://en.wikipedia.org/wiki/Helmholtz%E2%80%93Kohlrausch_effect)
- Slack keeps "follow the OS" as a setting of its own; a theme previews live, with no Apply. (Slack engineering,
  "Building dark mode on desktop"; Joplin forum; search-extract;
  https://slack.engineering/building-dark-mode-on-desktop/)

### The join (ask 2)

- Split views keep the selection that leads to the detail highlighted; no connector. (Apple HIG, Split views;
  search-extract; https://developer.apple.com/design/human-interface-guidelines/split-views)
- On an expanded window a visual indicator on the list item is essential. (SAP Fiori for Android; Android
  list-detail guide; search-extract;
  https://developer.android.com/develop/ui/compose/layouts/adaptive/canonical-layouts)
- Windows list/details: a selection visual in the list, the details pane updated; no connector. (Microsoft Learn;
  search-extract; https://learn.microsoft.com/windows/apps/design/controls/list-details)
- A popover's arrow points at what revealed it; from iOS 26 a popover animates from its source. (Apple HIG,
  Popovers; UIKit docs; search-extract; https://developer.apple.com/design/human-interface-guidelines/popovers)
- Radix's popover arrow is optional, 10 by 5 px by default. (Radix Primitives; search-extract;
  https://www.radix-ui.com/primitives/docs/components/popover)
- Common region groups elements inside one bounded region; uniform connectedness overcomes proximity. (Palmer 1992;
  Palmer and Rock 1994; search-extract; https://pubmed.ncbi.nlm.nih.gov/1516361/)

### The day cell (ask 3)

- Status pages draw one bar a day coloured by how bad it was, the detail on hover. (Atlassian Statuspage; Oh Dear;
  search-extract; https://support.atlassian.com/statuspage/docs/display-historical-uptime-of-components)
- A day with no data must not show as operational. (incident.io; Atlassian community; search-extract;
  https://docs.incident.io/status-pages/uptime-backfill)
- Dagster rolls an asset up to its most elevated status. (Dagster docs; search-extract;
  https://docs.dagster.io/guides/observe/asset-health-status)
- Unit and waffle charts stop working when the units get many. (ApexCharts; visualizing.org; search-extract;
  https://apexcharts.com/docs/chart-types/unit-chart/)
- Position on a common scale is read best and colour last. (Cleveland and McGill, as taught at Cornell;
  search-extract; https://info3312.infosci.cornell.edu/slides/04-graphical-perception.html)
- Sparklines are small, intense, word-sized graphics. (Tufte; search-extract;
  https://www.edwardtufte.com/notebook/sparkline-theory-and-practice-edward-tufte/)
- Semantic zoom shows more as space grows, and what one level shows stays at the deeper ones. (infovis-wiki; arXiv
  1906.05996; search-extract; https://arxiv.org/pdf/1906.05996v1.pdf)

### Why (ask 4)

- A volume monitor draws observed values over time with the expected values as a shaded band. (Datadog; Soda;
  DataKitchen; search-extract;
  https://docs.datadoghq.com/data_observability/quality_monitoring/guides/anomaly_detection/)
- Row-count monitors also alert on a flatline. (Datadog blog; search-extract;
  https://www.datadoghq.com/blog/monitor-warehouse-data-quality-beyond-pipeline-health/)
- Widening the band does not change past results. (Soda; search-extract;
  https://docs.soda.io/data-observability/metric-monitor-page)
- A cropped axis must be signalled, and readers still misread it. (Datawrapper; Tableau; Observable; search-extract;
  https://observablehq.com/blog/never-okay-crop-y-axis-except-when-it-is)
- A classifier's held-out accuracy stays near chance when two samples come from one distribution. (Lopez-Paz and
  Oquab, ICLR 2017; search-extract; https://arxiv.org/abs/1610.06545)
- An AUC is the chance a randomly picked row of today ranks above an earlier one: "71 in 100", not accuracy.
  (knowledge)
- Natural frequencies are understood better than probabilities. (Gigerenzer and Hoffrage 1995; search-extract;
  https://pmc.ncbi.nlm.nih.gov/articles/PMC4604268)
- The isolation forest's score nears 1 for anomalies; its rank among recorded days is what a reader can use.
  (Liu, Ting and Zhou 2008; search-extract; knowledge for the rank; https://en.wikipedia.org/wiki/Isolation_forest)
- Mosaic displays shade each cell by its residual against independence. (Friendly 1994; search-extract;
  https://friendly.github.io/psy6136/VCDR/chapter05.pdf)
- The dark cockpit: in normal operation nothing is lit; a lamp test shows the lamps work. (Lean Enterprise
  Institute; PPRuNe; search-extract;
  https://www.lean.org/the-lean-post/articles/the-dark-cockpit-what-aviation-can-teach-lean-leaders/)

### What waits (ask 5)

- Impact is counted in affected users and reports. (Monte Carlo blog; search-extract;
  https://www.montecarlodata.com/blog-powerbi-integration/)
- Prioritise by business risk and show incidents per data product. (Sifflet; search-extract, vendor claims;
  https://www.siffletdata.com/blog/business-aware-observability)
- A status notice says what is affected and what still works. (UptimeRobot; OpenStatus; search-extract;
  https://www.openstatus.dev/guides/feature-degradation)
- Priority is impact times urgency, two facts. (IT Process Maps; PagerDuty; search-extract;
  https://www.pagerduty.com/resources/learn/incident-priority-matrix/)
- Alert on symptoms, not causes. (Prometheus docs, after Ewaschuk; search-extract;
  https://prometheus.io/docs/practices/alerting/)
- Popularity counts are "not always accurate". (G2 reviews of Select Star; search-extract;
  https://www.g2.com/products/select-star/reviews)
- Icon arrays help, and work when the display matches the ratio asked. (Galesic, Garcia-Retamero and Gigerenzer 2009;
  Tubau 2018; search-extract; https://link.springer.com/article/10.1007/s00426-018-1041-4)

### The empty band (ask 6)

- A dashboard should confine its display to a single screen. (Few, via a UXmatters review; search-extract;
  https://uxmatters.com/mt/archives/2007/04/book-review-information-dashboard-design.php)
- If users must see it, don't put it in a status bar. (Microsoft Windows guidelines, status bars; search-extract;
  https://learn.microsoft.com/en-ie/Windows/Win32/uxguide/ctrl-status-bars)
- Month rows expand to fill the height. (FullCalendar `expandRows`; search-extract;
  https://fullcalendar.io/docs/expandRows) Google, Apple and Outlook fill the window in month view (knowledge).
- Contribution-graph components keep their key under the grid. (Kibo UI; search-extract;
  https://www.kibo-ui.com/components/contribution-graph)
- 57% of viewing time is above the fold, and most of it in the top half. (NN/g, scrolling and attention;
  search-extract; https://www.nngroup.com/articles/scrolling-and-attention/)

Not found by search, among others: any study comparing a pointer with no pointer in a list-detail layout; a
published minimum hue distance between an accent and a status colour; the volume charts of Monte Carlo, Bigeye,
Metaplane, Elementary and Sifflet from their own pages; research on toggles in charts; a study comparing lineage
strips with grouped lists for impact; Google Calendar's and Apple Calendar's own row heights in month view.
