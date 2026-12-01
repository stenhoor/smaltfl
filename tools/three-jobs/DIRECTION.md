# The direction: what to build, after four directions and four judges

Four designers each built a landing page and a paused-day view (2026-11-29). Four judges scored them from screenshots:
a product designer, an on-call data engineer, an executive reader, and the owner by their own tests. Totals out of 80:
*Annotated month* 63, *Quiet instrument* 62.5, *Operations console* 56, *Canvas with a time rail* 52.5. The designer and
the engineer chose Quiet instrument as the base; the executive and the owner chose Annotated month. They agree on what
to take from each. This file is that combination, and it is binding on every builder. [BRIEF.md](BRIEF.md) still holds.

**Where the sources are** (lift markup and CSS from them; they are self-contained pages with real figures):
`D = tools/three-jobs/process/directions` (kept in the repository as the design record)

| Direction | Files | Take from it |
|---|---|---|
| a-quiet | `D/a-quiet/home.html`, `day.html`, sources in `src/` | **The system and the frame.** The rail, the inset pane, key hints, the calendar's weights, the day told as a timeline, the diagnose headline and spine, radio choices, the phone's spine |
| b-story | `D/b-story/home.html`, `day.html` | **The landing page's centre.** The two-tone headline, the annotated month, the score panel with a real axis, the hover card that leads with a picture, feeds as rows with their 28-day strips |
| c-console | `D/c-console/home.html`, `day.html`, `shots/home-timeline.png` | The panel's five tabs, the decision footer, *The hold / Everything*, the stop mark, the replay bar, Calendar / Timeline, a month strip beside each flow, the focus tooltip |
| d-canvas | `D/d-canvas/home.html`, `day.html` | The full-bleed canvas with floating panels, the rose path ending in named outputs, the rail of days with events written on it, notes set against their week, two bars for a change of mix |

Screenshots of each are in `D/<id>/shots/`. The judges' full text is `process/judges.md`.

## 1. The frame

- **A left rail on the page tone** (a-quiet): the flow's name with a switcher; *Search or ask* with `Ctrl K`; the six
  views (Overview, Pipeline, Data model, Outputs, Access, Audit log), Pipeline carrying a small rose ‖ count when a day
  waits; under them **Flows**, the four it reads, each with its state mark and a strip of its month (c-console); the
  person at the foot, with the theme switch.
- **One raised pane** for the view, inset from the window, with a 48 px bar: the view's name, today's date, the view's
  own actions, then *Status page* and *New*. Key hints sit inside controls (Decide `D`, New `N`, Replay `R`, `Esc`).
- **Phone:** the rail becomes a top bar and a bottom bar of five tabs; a panel becomes a sheet.
- **Overlays:** the command bar (it finds things and answers questions, with a picture first), menus, toasts with
  Undo, hover cards with a caret. Skeletons while something loads.

## 2. The landing page

Second pass, 2026-11-30, after the owner walked the first ([process/overview-2.md](process/overview-2.md) says why):
**one day in focus, in one panel bound to its cell in the calendar.** Nothing is said twice on the screen.

Third pass, 2026-12-01, on how it looks ([process/overview-3.md](process/overview-3.md)): **the line is gone.** The
selected day is held in cerulean corner brackets, its week sits on a soft band, the panel's edge grows a beak level
with it, and the panel's head is a masthead that shows the day again. The calendar and the panel are two cards with
one top and one foot; the recommendation and *Decide* live in a foot of the panel that never moves; while a day
waits the masthead sits on a rose band and the month's first words are a rose pill. Where the items below still
speak of a line, a notch or the action colour on the selection, that file is the later word.

Fourth pass, 2026-12-01, six asks and then the owner's steer ([process/overview-4.md](process/overview-4.md)):
**pictures first.** The beak is gone (the cell's brackets are echoed round the panel's day numeral); both cards fill
the window's height; a day cell is a thumbnail of the day's finding, Why one picture that rings the odd point, What
waits a small diagram of the reach with the published product ringed. Cover the words and the decision still shows.
Where the items below put words in a cell or a sentence under a picture, that file is the later word. After the whole
page was judged: a past day and the quiet morning are pictures too (no sentence but the headline), and the panel fits
every window: its sections take a compact form in turn (the day's time line, then Why, then What waits) before the
middle scrolls, and the foot never covers anything. After the second look (7 to 7.5 of 10, no blocker): every
output the count names is drawn; who notices is what the record names (the dashboard and the score it shows
meanwhile); the way back to the day that waits is a pill in the masthead; one column is the phone's order with no
sticky foot. After the third and last look (7.5 to 8.5, no blocker, every judge would show it): What waits is the
reach, not a table of figures (the held tables named, no row counts: a table's size is not what readers lose); a
threshold is a line and "usual" a band; nothing in the calendar that its key does not name.

1. **The month's head**, over the calendar: its name with ‹ › and *Calendar | Timeline* beside them; one line of
   counts in body type that also filters, the one that waits first and naming its day ("‖ Wed Mar 27 waits · 21 of 27
   went out on their own · 5 decided · 5 unusual"; a press on it selects that day); under it what the page covers
   ("All four flows · 20 files a day"). No large figures.
2. **The calendar** at the left, drawn as §3 says.
3. **One panel** at the right, from the month's head down, always about the selected day; a day is always selected:
   the oldest day that waits, else today. It is bound to its cell four ways at once: the cell is ringed (the action
   colour: a selection, never a state); one line in the same colour leaves the ring's foot, runs along the foot of its
   week, up the gutter and into the panel's head, where it ends in a notch; the panel's first tab repeats the cell
   ("Wed Mar 27 · Today") under the same colour's underline, the day's state at its right; the two share the raised
   surface. The ring, the line, the notch and the underline are one shape in one colour: the state's colour stays on
   the cell and on the panel's state. (As built: the first draft's line was in the state's colour and ended level with
   the week; three reviewers read a rose line beside a blue ring as two things, pointing at the middle of the panel.)
4. **What the panel says, conclusion first and the action last**: the headline in two tones ("Today is paused." in
   ink, "Access reviews arrived empty." in muted) and what it reaches ("Readers see Tue Mar 26 · ⧗ 11 of 40 outputs
   wait"); *Why*: the file, the flow it belongs to, its picture at the panel's width; *What waits*: the forty outputs
   as squares, the eleven named; the recommendation as a sentence, then the one filled button, *Decide*, with one link
   to the pipeline on that day (*See why →* while it waits, *Open the day →* on any other day); the day so far folded
   to its latest step, a press away from every step. The button is there only while the selected day waits. An
   ordinary day says its files flow by flow, what went out in one line, and the score with the month's line so far.
5. **Day | Month** are the panel's own two tabs, the day's in the cell's words and the month's the word *Month* (its name was the month's until the third look found the masthead saying the month twice). *Month* holds the days that needed someone as a tight dated list
   (pressing one selects it and returns to *Day*) and the score, named for what it covers ("Control Posture · all
   four flows · 2,416 applications") with its line, last month's range and the day that may be quoted (in ink).
6. **A quiet morning**: today is selected, the panel opens on *Month* with today's line first ("Today went out on its
   own. 20 files arrived and every check passed."), no button, no rose anywhere. It must look finished.
   **A past day selected while a day waits**: the panel is that day's; one line pinned at its top keeps the day that
   waits in sight ("‖ Wed Mar 27 still waits · Back to it"), a link. **The month over, a day still waiting**: the
   page opens on that day's month, on that day.
7. **Under 860 px of room** (a tablet upright, a phone; a 1180 window keeps two columns): one column, the panel first as a card whose head is the selected day's week as a strip of seven
   days with the day ringed; then the month's head and the calendar; *Month* folded under them.
8. Ways into the other jobs are in the frame (*New*, *Status page*, *Search or ask*), not blocks on the page.

## 3. The calendar

The judges' one shared complaint about all four: thirty-one rounded tiles are still a wall of blocks. So:

- **An ordinary day is not a tile.** It is its numeral and, under it, a fine strip of ticks, one a file, on the
  pane's own ground: no box, no fill, no border.
- **A day that needed someone is raised:** a white tile with a soft shadow and one glyph at its top right. Unusual:
  the triangle, in amber, no fill. Decided: the ticked box in ink, no hue, its how-word (As is, Filled, New level,
  Corrected, Restated) in the hover card and the note. Paused and waiting: the only filled cell, a rose wash with ‖.
- **Today** is ringed and says "Today". **Days to come** are faint numerals with nothing under them.
- **The tick strip** keeps each file at a fixed place across days. The file that was off stands taller in its
  state's colour (rose only while it waits; ink once decided; amber if unusual). Pointing at a tick names the file.
- **What was going on** is a thin bar along the top of the days it covers; **a rule change** a small mark on the day
  it takes effect. Both are named in the notes, never in a legend.
- **The month's sentence** is the line of counts in the month's head (§2), in body type: nothing is set large in the
  calendar's empty cells.
- **The month's notes** (one note a cause, the day first, the cause in bold, what was done, the cell's glyph repeated)
  are the panel's *Month* face (§2), listed tight. Pointing at a note lights its days; pointing at a day lights its
  note where the list is on screen.
- **The hover card** leads with a picture chosen by the problem: the shape for a count, two bars (usual and the day)
  for a change of mix, a range bar for a share; then one sentence, then who decided and how long it was held, then
  "Select for its story · Enter".
- **A day selected** is the panel's subject (§2): its title, its picture, and its story as a small vertical timeline,
  a glyph a step (arrived, held with its picture, filled, sent again, published), who and why in their words;
  *Open the day →*, and *Compare versions* where a file came twice. The raised days and *Month*'s list are the way
  through the days that needed someone.
- **Keys:** arrows move by day, Enter selects, Esc goes back, Page Up and Down change month.
- **Timeline** (c-console): the same month with days as columns, reading down through *The day*, *Going on*, *Rules*
  and a strip for each flow and file, so it shows which file misbehaved on which days. Pointing at a file's row
  lights its days in either view. Same selection, same hover card.
- **Phone:** the panel first as a card headed by the selected day's week (§2), then a month of its own: compact week
  rows of numerals and marks.

## 4. The paused day (Pipeline)

- **A full-bleed dotted canvas** (d-canvas) with the header and the panel floating on it on soft two-layer shadows.
  Never a bordered canvas inside a pane inside a window.
- **The headline** (a-quiet): "One empty file holds 11 of 40 outputs." then "The other 29 went out. Readers see Tue
  Mar 26." *Brief* and *Replay* `R` beside it. The header names the cause on every day; never "one of 20 files".
- **The canvas:** flows as cards; the flow that holds is open, its 13 files as rows each with its 28-day strip
  (b-story), the cause first and selected; the others folded. Steps as pills. The hold runs as one straight rose
  spine from the cause through a stop mark labelled "Its check" (c-console; it opens the check, in words, with its
  limit) to Evidence, Posture and Product, ending in outputs named in plain words ("App scorecard", "Coverage",
  "9 more") with "29 others went out" apart (d-canvas).
- **Only the cause is filled rose.** A step that waits stays neutral and carries a rose ⧗ with its count. The path
  is the only other rose. Lines lit by pointing are ink, never the action blue.
- ***The hold | Everything*** (c-console) switches between the path alone and the whole pipeline.
- **Pointing at a node** keeps what it is built from and feeds at full strength and drops the rest to 46% (36% in
  dark); a small card says what it means for the hold ("Not touched by the hold · 3 outputs published").
- **Replay** (c-console): Arrived 05:25, Stopped, Waits, then Decide drawn hollow because it has not happened. One
  step at a time; Play stops at the decision.
- **A rail of days** along the foot (d-canvas): February and March as a bar a day, events written over the days they
  cover, Today flagged, the day on screen ringed. Choosing a past day redraws the pipeline as it stood, with a
  "Back to today" chip.
- **The panel** (c-console): the flow named above the file, then "Each row is one application in scope."; tabs
  *Summary · Data · Checks 17 · History · Details*. Summary holds, in order: the day against its usual, large, with
  faint gridlines and numbers ("0 rows · lower than all of the last 28 days"); the file's own facts (when it was
  exported, whether this has happened before, e.g. "the first empty Access reviews in 59 days"); what waits by step;
  the choices as radio rows, the recommended first, each with its figure right-aligned, its consequence in a line and
  its seven bars labelled; and a fixed foot with "Why, for the record" beside *Decide*. *Data* shows real rows, the
  last good day's beside today's.
- **Phone:** the canvas as a vertical spine (a-quiet); the reason and *Decide* pinned at the foot (c-console).

## 5. One mark for one thing

Third pass, 2026-12-01 ([process/overview-3.md](process/overview-3.md)): **every colour has one job.** Smalt is "do
this": the one filled button, links. Deep cerulean, the product's own colour, is "where you are": the selected day,
the current place in the rail, the active tab, the chip, the chosen option in a sheet. Rose is "waits now" and
nothing else, one hue, the most saturated thing on a paused morning. Amber and green are state marks, a bare glyph
and a tick. Kiln is the keyboard's focus ring in dark (smalt in light). Data that counts things is the smalt grinds,
one hue by lightness. A decided mark is ink. So of the bullets below, "the action blue is for … the focus ring, the
selected tab" no longer holds: selection and the active tab are cerulean, the focus ring kiln.

Fourth pass, 2026-12-01 ([process/overview-4.md](process/overview-4.md)): a file is no longer a tick in a cell. A
day is drawn by its finding (a thumbnail), and words are labels of at most three words and numbers (BUILD.md §4,
rule 2). The colours keep their jobs in every theme: a theme turns the ground and its own accents (one action, one
"where you are", one data ink), never rose, amber or green. "Usual" is one soft band and "this day" one ring holding
the state's glyph, on every picture. After the second look: one glyph a state at every size (unusual the outlined
triangle with "!", decided the ticked box, how it was decided a small glyph in the foot); the ring holds the state of
the picture's own check; ranked bars on one 0–100% track; and the calendar's key is the month's, the grid drawing no
glyph the key cannot name at that width, "All marks" a press away.

| Thing | Drawn as |
|---|---|
| A file | a tick in a strip; a row or a card with the file icon and its plain name where it is a subject |
| A step | a pill |
| An output | a small square in a strip; its plain name where it is a subject |
| A flow | a card with the flow icon |
| Normal | no mark (a quiet check only where a state must be said) |
| Unusual | the triangle, amber, never a fill |
| Paused, waiting | ‖, rose, the only wash on a screen |
| Decided | the ticked box, ink, with its how-word |
| Not published, Not judged | the crossed box; the dotted circle |
| What waits | ⧗ with a count; the names on hover, focus or tap |

- **Rose only on what waits now.** A day decided last week is ink. No amber fills. No green on data that was wrong;
  green is for the moment something is confirmed (a published step in a story, a toast), nowhere else.
- **The action blue is for actions:** buttons, links, the focus ring, the selected tab. Never on data, never on
  lineage, never on a word that is not a link ("Recommended" is ink on a neutral chip).
- **Every drawing has a scale:** numbers on an axis, or the usual range named. A seven-bar picture says which bar is
  the day. A missing value is drawn as missing, never as a full-height outline.
- **A mark has its word** wherever it stands alone.

## 6. The look

Third pass, 2026-12-01: the look in force is **night** ([process/overview-3.md](process/overview-3.md), "As built"):
a blue dark drawn from the smalt scale with one cobalt light behind the rail and the frame, white cards on a
smalt-tinted ground in light; radii 8, 12 and 18; raised surfaces lit on their top edge, shadows on what floats;
Martian Mono, uppercase at 11 px, for short labels; the Twin mark in the rail. It is a layer
(`app/looks/night/`, built from `process/looks/night/`) over what this section describes, which is the first look
and still opens with `index.html?look=none`.

Fourth pass, 2026-12-01 ([process/overview-4.md](process/overview-4.md), "As built"): four themes and two settings.
**Cobalt**, the default, is night with about half the colour taken out of the ground; **Verdigris**, **Walnut** and
**Pewter** (`?palette=verdigris|walnut|pewter`) each turn the ground and have **their own accents**: one action colour,
one "where you are" and one data ink (after the whole page was judged, ruling 9: "a theme changes the blue").
**Accent: Brand blue** (`?accent=brand`) puts smalt and cerulean back over any theme's ground; **Contrast: High**
(`?contrast=high`) works over each. Rose, amber and green never move. Values in `process/looks/night/palettes.json`;
smalt as the one action colour (ADR 0028) is the maintainers' to hold (Q-375). After the second look Walnut's data
ink is a warm neutral and Pewter's a steel grey, told from "as usual" and "decided" by lightness and shape (the
generator's rule), and High contrast changes structure: an edge on every card, firm hairlines, a flat ground.

Lift a-quiet's base (`D/a-quiet/src/base.css`) and keep to BRIEF §2. Radii 6, 10 and 14. Hairlines are ink at 8
to 10% alpha. Two shadows only: raised (a tile, a card on the pane) and floating (a panel, a popover, the command
bar). Space on 4, 8, 12, 16, 24, 32, 48. Tabular figures everywhere a number can change. Mono only for identifiers
and times. Motion as BRIEF §6: about 100, 150, 250 and 400 ms on `cubic-bezier(.22, 1, .36, 1)`.

## 7. What no direction had, and the prototype must

From the judges' "still missing" lists. Each is a thing on a screen, not a paragraph:

1. **A quiet morning** that looks finished (the landing page with nothing wrong).
2. **What Decide will do**, visible before it is pressed.
3. **Asking:** the command bar open, with an answer that leads with a picture.
4. **States:** loading, empty, error, pressed, a toast after a decision.
5. **The file's own facts**, and **the check that stopped the day in words with its limit**.
6. **Has this happened before**, and a **clock**: how long the day has waited.
7. **A row of data:** the last good day's beside today's.
8. **Can I quote the number?** Which day's score stands while today is paused.
9. **Who has it and what happens next**, for a reader who does not decide.
10. **A verdict on the month**, not a tally; and what the unusual days were, in a word each.
11. **Files by days** on the landing page (the Timeline), and pointing at a file lighting its days.
12. **A phone month** of its own.

## 8. Corrections to the brief's facts (the data file is the source)

`app/js/data.js` was checked against the record (about 21,000 values). Where BRIEF §5 and the data differ, the data wins:

- Thu Mar 28: the change was recorded by the Owner at 09:10; Sloane Marsden had decided it, agreed at 09:15 and
  restated the day at 09:25.
- The WAF reason, verbatim: "The control board's standard holds a day when more than a tenth of a WAF's applications
  fail. The band of 0 to 15% was looser than that: a tenth, from Monday". Recorded by the Owner on Fri Mar 22, 16:30.
- "19,164 of 21,314" is 89.9% as a fraction; 90.8 is the recorded coverage, a weighted figure. Do not pair them.
- Segments are carried for Thu Feb 1, Fri Mar 1 and Sun Mar 31 (Retail Banking 92.9, Commercial Banking 93.4, Group
  Functions 93.6, Wealth Management 94.0 on Mar 31), not for Thu Mar 7.
- 22 files: 20 daily and 2 fixed. The estate has 3 files of its own (Control catalogue, Requirements, Exceptions) and
  a Bronze section that checks them.
- Sloane Marsden may publish as is, keep back, fill, or publish the part that arrived. Only the Owner may accept a
  new level (Wed Mar 6, 08:40).
- 05:25 is when each day's run took in its files. Access reviews' own export stamp on Wed Mar 27 is 05:10.
- Sat Mar 23's EDR file was filled from Sun Mar 24 (carried back), decided Sun Mar 24 at 08:15.
- On Tue Mar 26 the score is 93.6 and coverage 99.2. March so far on Wed Mar 27: 21 of 26 complete days went out on
  their own, 5 decided, 5 unusual, today paused.
