# The overview's parts

Each part of the overview's day face that is drawn as a picture lives in files of its own here, registered on
`window.OverviewParts` (app/tries/README.md says how a part is called and what its context holds; views/home.js calls
them). The head of each file says what it draws and why.

| File | Part | Styles |
|---|---|---|
| `cell.js` | `cell`, `card`, `cellsFoot`: the calendar's day, its hover card, the month's key | `css/parts/cell.css` |
| `why.js` | `why` (and `mini`): a picture that points at the odd thing | `css/parts/why.css` |
| `waits.js` | `waits`, `choice`: what waits and the choice, as pictures | `css/parts/waits.css` |
| `calm.js` | `extra`: the day with no finding | `css/parts/calm.css` |
| `evidence.js` | `evidence`: the open file's column of the expanded day | `css/parts/evidence.css` |

Every part's context carries `expanded` (true while the day is open beside or over the month, views/home.js). In the
expanded day Why draws no strip of check marks (the open file's column is the strip, larger) and its picture large: about
three tenths of its story column's height, 200 to 300 px, measured and drawn to that height once, its words at 13 px
(the told-apart values and the shares in taller rows); from 760 px of its own width the rows over time and their spread
side by side. The calm lane takes its wide form there (the lane 160 px, the ranked list's rows at 13 px) and marks the
open file (`aria-current="true"` on its mark and row, set by views/home.js) with a ring and a bar, never by colour alone.

One source each (round 5, rulings-1 G): a check with nothing to judge is State's `notJudged` (with its sentence
`nothing`); what waits is grouped by `State.impact(d).groups`, in waits.js and in the panels alike; the cell's "47 h"
on Mon Mar 11 is how late the day's own file reached readers (`wentOut.lateMinutes`), said under LATE BY in the key and
labelled "Late by" in the day's hover card, never how long its outputs waited (`heldBack.waited`, "3 h").

The column beside the story where the day's cause is a published table or a step is `Panels.subjectEvidence({ kind,
id, date })` (panels/panel.js): its checks as tiles with their numbers, its rows against their usual, its contract, the
files it is built from as a small flow with each file's state that day, what it reads and who reads it, its month.

## calm.js: the day with no finding (round 5 ruling 4)

`OverviewParts.extra`, loaded after `why.js` and taking the place of the one it registers (that one is no longer
called). It draws only where `State.calm(d)` has the day: a day with no finding whose files have arrived; on any other
day it returns null and the page draws nothing there. Everything it says is State.calm's (STATE.md, "State.calm").

The same skeleton as a day that needed someone: a small head, "How close", with the answer at its right ("✓ 20 of 20
inside", a dotted ring and its count for a file with no room figure), then one picture and a line of counts.

- **The lane.** Every daily file is a mark on one line by how much of its room toward speaking the day used (`used`: 0
  at the middle of its usual, 1 where one of its checks would speak). The line's ends are named "usual" and "would
  flag"; the second is a dashed threshold line, never a band. Marks that would touch pile upward. The closest call is
  ringed and named above it by a leader: its short name, its check and the number ("Pen tests / Whole day 61%"), in ink,
  never amber, never a triangle. Nothing stands on the closest call: a mark that would touch its ring stands beside it.
  A file with no room figure is a dotted ring apart at the left.
- **A file.** Each mark is a button (`data-act=calm-file`, `data-file`): hovering or focusing it opens a hover card with
  the file's 28 days (the band each day was judged by, the rows a line, the day ringed), its rows against its usual, and
  the room each of its checks used as thin bars ending at a tick where the check would speak; pressing it opens the file
  (`App.openPanel({ kind: 'file', id, date })`). The marks are one Tab stop; the arrow keys, Home and End walk them.
- **What ran.** The checks by kind as two counts with a label each (`data-act=calm-checks`, `data-kind`): ✓ as usual,
  ◌ not judged. Pressing one lists its checks by name with their counts, in a popover.
- **When.** One mark on a short line against the usual time's tick, "On time" or the difference. The time itself is
  the day's time line's (home.js) and what went out the waits part's: neither is drawn here.
- **Coming.** A flag with its date and two or three words for a rule change from today, an event going on, a rule
  change or an event within 14 days, or a named day within 7 (State.calm().coming); at most two, nothing where the
  record names nothing.

Its forms follow the width of its own element (a ResizeObserver) and the fit rule's attributes, never the window:

| Form | When | What it draws |
|---|---|---|
| full | the section has no `data-fit` | the lane (118 px), the counts, when and what is coming |
| wide | full, and its element 640 px wide or more (600 to leave) | the lane taller (150 px) and the counts on the left; the files ranked on the right, each a thin bar of its room with its name and number, the closest first (`data-act=calm-file`, one Tab stop, arrows walk) |
| compact | the section's `data-fit="compact"` | the lane lower (84 px), the closest call on one line, the counts each on one line with its label, one flag, no time |
| tight | the panel's `data-fit="tight"` | the lane alone (76 px) with the closest call |

The lane's height is fixed for each form, whatever the width, so a scrollbar that comes and goes cannot set it
swinging; it never grows into the panel's spare height. What a check may read: `.cm[data-form]` (`data-wide`),
`.cm-mk` (the marks, `data-top` on the closest), `.cm-thresh`, `.cm-closest`, `.cm-none`, `.cm-rank`, and `.cm-spark`,
which exists only inside the hover card.

## evidence.js: the open file's column (the fifth look's third set of rulings)

`OverviewParts.evidence`, loaded after `calm.js`. It draws the whole inside of `section.ov-ev[data-part=evidence]
[data-file]` (home.js makes the section) for the file open in the expanded day's second column. It grew from the try
`ev-lanes`, with what the judges asked for from `ev-tiles` and `ev-profile` (all three kept as made in
`process/tries/overview-5/`). Pictures first: at rest no sentence, a label is three words at most and a number.

- **Head.** The file's icon, name (`h3#ov-ev-name`), flow and state, the way back to the day's cause where another file
  is open (`data-act=ev-cause`), then the facts about the file as a whole while they pass, each a check to press with a
  short label: Columns, Fresh, Scope.
- **Checks** (`data-sec=checks`). One scale, named once: "usual" at the left, one line where a check speaks, solid
  ("holds") or dashed ("warns"). What spoke first, each with its own picture (Rows a ring on a track of counts from 0 to
  the usual; Scope two bars, the list and what is here, the missing part a dashed gap; Shares an arrow a value from its
  usual to today on 0 to 100%; Pairs expected against today, the pair named). The check Why draws beside it (the file is
  the day's cause and the check is `State.cell(d).lead.check`: the one picture Why draws) is its glyph, its name, its
  number and an arrow toward Why, no picture. Then the measured checks that passed (`State.room`), the closest first, as
  lanes, the figure at the right with what it is held against under it. Then two groups: the checks that passed with no
  figure as ticks (one tab stop, the arrow keys between them), and the checks with nothing to judge as one button
  (`data-act=check-group`, `data-checks`) with the reason in three words where they share one.
- **Columns** (`data-sec=columns`): the coded columns Why does not draw, at most four, each today's shares as one stacked
  bar on 0 to 100% over the usual's, a bad value hatched, a written band's limit a tick, the checks that judge the column
  pinned to its line (`data-act=check-pin`, which presses the check itself).
- **Rows** (`data-sec=rows`), only where the data carries rows: the first rows in the file's own column order, a glyph a
  column for what it is, the cells a finding is about `td[data-mark=bad]` (weight, a rule and a tint); three rows at the
  least and up to eight where the column has room, whole rows only; four columns in a narrow column.
- **Month** (`data-sec=history`): a bar a day as high as the room its closest check used, the line across ("speaks"), a
  day that spoke with its glyph, days to come hollow, the day on show ringed; one tab stop, the arrow keys between the
  days, a press opens that day with the same file (`ctx.openDay`).
- **About** (`data-sec=details`), folded: `Panels.fileFacts` and `Panels.fileDetails`, made when opened.

A check is `button[data-act=check][data-check=<id>][data-state][aria-expanded]`; pressed, it opens in place, one at a
time: its numbers large with a label under each, its own picture larger with both ends in its unit (not for the check
Why draws), at most two small lines from the record in the data model's words, why a check that only warns held the day
(the record's `why`, small), and for a written band the panel's own band with its Change (`Panels.bandRow`: `.pn-band`,
`[data-rule]`). Escape closes it and leaves the day open (the event goes no further).

It comes to rest at once: laid out by flex and container queries, never by a measuring loop. In a framed column (a
height of its own) the section takes the height left, and the lanes, the pictures of what spoke, the rows and the month
grow into it, each to a cap, before any room is left empty. The one measure is the count of rows on show, read again
only when the rows' box changes size.
