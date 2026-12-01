# The overview page, fourth pass: six asks, then pictures first

2026-12-01. The owner looked at the overview in the third pass's look ([overview-3.md](overview-3.md)) and sent six
asks about it. A study answered them, the groundwork went into the code, each part was built several ways and six
panels chose. The owner then saw the first choices on the page and steered the round: fewer words, more pictures.
Three parts were built again picture-first and three more judges chose. This is what they said, what the study found
and got wrong, what was built to compare, what the panels said and what was decided. [DIRECTION.md](../DIRECTION.md)
§2, §5 and §6 point here; where they and this file differ on the overview, this file is the later word. What it asks
of the maintainers is Q-369 to Q-377 in [docs/OPEN_QUESTIONS.md](../../../docs/OPEN_QUESTIONS.md).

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

## As built

Written when the finishing pass is merged.

## What is left

Written when the finishing pass is merged.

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
