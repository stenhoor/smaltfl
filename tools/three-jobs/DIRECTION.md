# The direction: what to build, after four directions and four judges

Four designers each built a landing page and a paused-day view (2026-11-29). Four judges scored them from screenshots:
a product designer, an on-call data engineer, an executive reader, and the owner by their own tests. Totals out of 80:
*Annotated month* 63, *Quiet instrument* 62.5, *Operations console* 56, *Canvas with a time rail* 52.5. The designer and
the engineer chose Quiet instrument as the base; the executive and the owner chose Annotated month. They agree on what
to take from each. This file is that combination, and it is binding on every builder. [BRIEF.md](BRIEF.md) still holds.

**Where the sources are** (lift markup and CSS from them; they are self-contained pages with real figures):
`D = /tmp/claude-0/-home-user-smaltfl/4773b4ee-0b05-5637-abcb-83b91f988087/scratchpad/proto/directions`

| Direction | Files | Take from it |
|---|---|---|
| a-quiet | `D/a-quiet/home.html`, `day.html`, sources in `_work/src/` | **The system and the frame.** The rail, the inset pane, key hints, the calendar's weights, the day told as a timeline, the diagnose headline and spine, radio choices, the phone's spine |
| b-story | `D/b-story/home.html`, `day.html` | **The landing page's centre.** The two-tone headline, the annotated month, the score panel with a real axis, the hover card that leads with a picture, feeds as rows with their 28-day strips |
| c-console | `D/c-console/home.html`, `day.html`, `extras/home-timeline.png` | The panel's five tabs, the decision footer, *The hold / Everything*, the stop mark, the replay bar, Calendar / Timeline, a month strip beside each flow, the focus tooltip |
| d-canvas | `D/d-canvas/home.html`, `day.html` | The full-bleed canvas with floating panels, the rose path ending in named outputs, the rail of days with events written on it, notes set against their week, two bars for a change of mix |

Screenshots of each are in `D/<id>/shots/`. The judges' full text is `D/../judges.md`.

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

In this order, and nothing said twice on the screen:

1. **The headline, in two tones on one line** (b-story): "Today is paused." in ink, "Access reviews arrived empty." in
   muted. Under it one line, what readers see first: "Readers see Tue Mar 26 · ⧗ 11 of 40 outputs wait". Then *Decide*
   (the one filled button), *See why →*, and beside the button what deciding will do: "Recommended: keep Tue 26".
   On a morning with nothing wrong the same place says "Today went out on its own." and "20 files, every check
   passed.", with no button and no rose anywhere. That quiet page must look finished.
2. **Beside the headline, the hold in small** (a-quiet): a card for the cause (Access reviews, 0 rows against its
   usual as the shape, with numbers on its axis) joined by a short rose connector and stop mark to a card for what
   waits (40 small squares, 11 ringed rose, "⧗ 11 of 40 wait"). Each opens what it shows.
3. **The month**, one card: its name with ‹ ›, *Calendar | Timeline*, three figures in its head (went out on their
   own; needed a decision, with how many wait; the posture score with the day it is from), the calendar with its notes
   (§3), and beside it **the score panel** (b-story): "93.6 of 100 · Steady · +0.1 since Mar 1" over a line with
   numbers on its axis, last month's range shaded and named, the low labelled, a hollow point for a day still
   waiting, and a rule that follows whichever day is pointed at in the calendar. When today is paused it says which
   day's score can be quoted.
4. Ways into the other jobs are in the frame (*New*, *Status page*, *Search or ask*), not blocks on the page.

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
- **The month's sentence** ("21 of 26 days went out on their own") is set large in the empty cells before the 1st
  where the month leaves room, else above the grid.
- **Notes beside the grid** (b-story's idea in d-canvas's form): one note a cause, on its own week's row, the day
  first, the cause in bold, what was done under it, the cell's glyph repeated. The rule change and today's pause are
  notes too. No leader lines: pointing at a note lights its days and dims the rest; pointing at a day lights its note
  and moves the score panel's rule.
- **The hover card** leads with a picture chosen by the problem: the shape for a count, two bars (usual and the day)
  for a change of mix, a range bar for a share; then one sentence, then who decided and how long it was held, then
  "Select for its story · Enter".
- **A day selected** turns the notes column into that day's story in place (a-quiet): a small vertical timeline, a
  glyph a step (arrived, held with its picture, filled, sent again, published), who and why in their words; "‹ March
  · Esc", previous and next day, *Open day ↗*, and *Compare versions* where a file came twice.
- **Keys:** arrows move by day, Enter selects, Esc goes back, Page Up and Down change month.
- **Timeline** (c-console): the same month with days as columns, reading down through *The day*, *Going on*, *Rules*
  and a strip for each flow and file, so it shows which file misbehaved on which days. Pointing at a file's row
  lights its days in either view. Same selection, same hover card.
- **Phone:** a month of its own: compact week rows of numerals and marks, the notes as a list under it, a day's
  story as a sheet.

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

Lift a-quiet's base (`D/a-quiet/_work/src/base.css`) and keep to BRIEF §2. Radii 6, 10 and 14. Hairlines are ink at 8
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
