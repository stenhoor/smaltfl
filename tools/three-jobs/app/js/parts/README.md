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
| `evidence.js` | `evidence`, `subjectEvidence`: the open file's column of the expanded day, and a table's or a step's | `css/parts/evidence.css` |

Every part's context carries `expanded` (true while the day is open beside or over the month, views/home.js). In the
expanded day Why draws no strip of check marks (the open file's column is the strip, larger) and its picture large: about
three tenths of its story column's height, 200 to 300 px, measured and drawn to that height once, its words at 13 px
(the told-apart values and the shares in taller rows); from 760 px of its own width the rows over time and their spread
side by side. The day with no finding draws its ranked list alone there (no lane) and marks the open file
(`aria-current="true"` on its row, set by views/home.js) with a bar at the row's edge and a wash, never by colour alone.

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
inside", a dotted ring and its count for a file with no room figure), then ONE picture a size (the whole page's ruling
16: never two pictures of the same twenty files) and a line of counts.

- **The ranked list** (the expanded day, `ctx.expanded`: the story column, and the phone). The files ranked, the
  closest first, across the column: a row a file (`button.cm-row`, `data-act=calm-file`), its name, a bar of the room it
  used, its room as a percentage. Every bar runs toward ONE line drawn once down all the rows (`.cm-rline`, dashed, named
  "would flag" in the scale's head); the head names the currency once ("room used") and the bar's left end ("usual").
  The closest call (`data-top`) is first and in ink: its bar, its name with its check under it in the label face, its
  room large with its raw value against its line under it (`.cm-raw`, "61%" over "0.60 · line 0.68": ruling 17, the
  numbers the open file's column gives, State.calm(d).closest.numbers written as parts/evidence.js writes them). The
  name and number columns are fixed widths measured from the words (`--cm-nw`, `--cm-vw`); a row's height follows the
  window's height alone (22 to 40 px, vh), so on a tall window the list takes the column's room and nothing is laid out
  by the part's own width. Below 520 px of its own width (a phone) the number column holds the percentages alone, the
  raw value stands on a second line under the closest call's bar, and the line is drawn row by row, stopping above it.
- **The lane** (beside the month: the day's panel). Every daily file is a mark on one line by how much of its room
  toward speaking the day used (`used`: 0 at the middle of its usual, 1 where one of its checks would speak). The line's
  ends are named "usual" and "would flag"; the second is a dashed threshold line, never a band. Marks that would touch
  pile upward. The closest call is ringed and named above it by a leader, its block reading rightward from its mark
  where no file stands: its short name, its check and the room ("Pen tests / Whole day 61%"), and under them its raw
  value against its line in the label face ("0.60 · line 0.68"), in ink, never amber, never a triangle. The next two
  closest are named in ink too (`.cm-name2`, each on the first row of words where it fits, by a leader to its mark).
  Nothing stands on the closest call: a mark that would touch its ring stands beside it. A file with no room figure is
  a dotted ring apart at the left.
- **A file.** Each mark or row is a button (`data-act=calm-file`, `data-file`): hovering or focusing it opens a hover card with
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

Its forms:

| Form | When | What it draws |
|---|---|---|
| list | the expanded day (`ctx.expanded`) | the ranked list alone across the column, then the counts, when and what is coming |
| full | beside the month, the section has no `data-fit` | the lane (124 px) with its three closest named, the counts, when and what is coming |
| compact | the section's `data-fit="compact"` | the lane lower (84 px), the closest call on one line (its raw value after it where the lane is wide enough), the counts each on one line with its label, one flag, no time |
| tight | the panel's `data-fit="tight"` | the lane alone (76 px) with the closest call |

The lane is drawn again only when its own width changes (a ResizeObserver on it) and its height is fixed for each
form, whatever the width, so a scrollbar that comes and goes cannot set it swinging; it never grows into the panel's
spare height. The list is never laid out by its width at all. What a check may read: `.cm[data-form]`, `.cm-mk` (the
lane's marks, `data-top` on the closest), `.cm-thresh`, `.cm-closest`, `.cm-name2`, `.cm-none`, `.cm-rank`, `.cm-row`
(`data-top` on the closest), `.cm-rline`, `.cm-raw`, and `.cm-spark`, which exists only inside the hover card.

## waits.js: what waits, grown where its column is wide (the whole page's ruling 19)

`OverviewParts.waits` and `OverviewParts.choice`; the head of the file says what each draws. Where what waits has a
wide column of its own (the part's own width 640 px or more: the expanded day's story column, never the day's panel
beside the month), the style sheet alone grows it (a container query on `.wd`, nothing measured): the product's box
across the column at any height; in a window 1150 px tall or more, every tile larger, the pipeline's boxes two by two,
the named tables at 15 px, and:

- a day decided and gone out since: every table of the product named (`.wd-wnamed`, the held ones first with their
  ticked tile, then those that went out), in columns, under the tag of the day readers had meanwhile, in place of the
  band and the line of what went out; one Tab stop;
- a day that went out: the reach in its quiet form (the roomy form, its tables named in columns) in place of the one
  line, except on a day with no finding (`.wd-out[data-calm]`), where the ranked list takes the column's height.

The day's panel beside the month is drawn as before at every size.

## evidence.js: the open file's column, and a table's or a step's (rulings-2; rulings-3 8 to 15, 21, 27, 29)

`OverviewParts.evidence`, loaded after `calm.js`. It draws the whole inside of `section.ov-ev[data-part=evidence]
[data-file]` (home.js makes the section) for the file open in the expanded day's second column. It grew from the try
`ev-lanes`, with what the judges asked for from `ev-tiles` and `ev-profile` (all three kept as made in
`process/tries/overview-5/`). Pictures first: at rest no sentence, a label is three words at most and a number.

- **Head.** The file's icon, name (`h3#ov-ev-name`), flow and state, the way back to the day's cause where another file
  is open (`data-act=ev-cause`) and About (`data-act=file-about`, which opens the details at the column's foot); under it
  the facts about the file as a whole while they pass, each a check to press, a chip: Columns, Fresh, Scope.
- **Checks** (`data-sec=checks`). The check Why draws beside it (the file is the day's cause and the check is
  `State.cell(d).lead.check`) first, as one compact row no taller than 32 px (`.evx-whyrow`): its glyph, its name, an
  arrow toward Why and its number, no picture. Then one scale, named once: "Room used", "usual" at the left, one line
  where a check speaks, solid ("holds") or dashed ("warns"). What spoke, each with its own picture (Rows a ring on a
  track of counts from 0 to the usual; Scope two bars, the list and what is here, the missing part a dashed gap; Shares
  an arrow a value from its usual to today on 0 to 100%; Pairs expected against today, the pair named in the row), its
  number at one size. Then the measured checks that passed (`State.room`), the closest first, as lanes: the room used
  as a percentage, large, and under it the raw value against its line ("61%" over "0.60 · line 0.68"); a band's subject
  under the name as data (`.evx-subj`, "Status = Not assessed", never cut). Then two groups: the checks that passed with
  no figure as ticks (one tab stop, the arrow keys between them), and the checks with nothing to judge as one button
  (`data-act=check-group`, `data-checks`): "11 not judged" and the reason as a second label ("file empty"). A check
  measured twice (two bands) keeps `data-act=check` on its first lane; the second is `data-act=check-also`.
- **Columns** (`data-sec=columns`): the coded columns Why does not draw, at most four, each today's shares as one stacked
  bar on 0 to 100% over the usual's (named "usual" beside it), every segment named (its label, its first letters where
  narrow: `data-fw`, `data-sw` and the container rules of evidence.css; a value under a tenth in the key under the bar),
  a bad value hatched, a written band's limit a tick, the checks that judge the column pinned on the key's row
  (`data-act=check-pin`, which presses the check itself). An empty file draws the usual at full strength, named, and
  today as a thin outline, "0 rows".
- **Rows** (`data-sec=rows`), only where the data carries rows: the first rows in the file's own column order, a glyph a
  column for what it is, the cells of the finding `td[data-mark=bad]` (weight, a rule and a tint): a value that rose past
  its usual and the two cells of a pair found, never a value that fell; three rows at the least (two in a window under
  1040 px tall) and up to eight where the column has room, whole rows only; four columns in a narrow column.
- **Month** (`data-sec=history`): bars of room used, a bar a day as high as the room its closest check used, the line
  across ("speaks"), a day that spoke (held or unusual) past the line in its state's colour under its glyph whatever
  check has a figure (`data-spoke`, `data-lifted` where no figure says so), days to come hollow, the day on show framed
  (its numeral never touches the frame); the scale tops at the larger of 1.25 times the line and the tallest bar, a bar
  past it cut with a break; at most 180 px (280 in a window 1200 px tall or more). One tab stop, the arrow keys between
  the days, a press opens that day with the same file (`ctx.openDay`).
- **About** (`data-sec=details`), hidden until the head's About opens it: `Panels.fileFacts` and `Panels.fileDetails`.

A check is `button[data-act=check][data-check=<id>][data-state][aria-expanded]`; pressed, it opens in place, one at a
time (`.evx-detail`, made on the press and gone once closed): the row keeps its glyph, name and number and its picture gives way; the box
shows its numbers large with a label under each (`.evx-bigs`), its own picture once, larger, with both ends in its unit
(not for the check Why draws), why a check that only warns held the day (`.evx-why`), at most two small lines in the
data model's words (a check that spoke never says what the check looks for), and for a written band the panel's own band
with its Change (`Panels.bandRow`: `.pn-band`, `[data-act=check-change]`). Escape closes it and leaves the day open (the
event goes no further). These hooks are relied on by the walkthroughs: keep them.

`OverviewParts.subjectEvidence(subject, o)` draws a published table's or a step's day in the same grammar, for
`Panels.subjectEvidence({ kind, id, date })` (panel.js passes `o.walk`, `o.subjectOf`, `o.details`): under the head the
page draws, its state and its facts (rows, contract) and About (`data-act=subject-about`); its tests (`data-sec=checks`:
the one Why draws as the compact row, a lane where the record has a figure, ticks where not, one not-judged group); the
files it is built from (`data-sec=from`: a tile a file in its state that day, then what it reads, itself, who reads it,
each `data-act=link`); its month as bars of room used (`data-sec=history`, days `data-act=ev-day-of`, a press opens
that day); About (`data-sec=details`).

It comes to rest at once: laid out by flex and container queries, never by a measuring loop. In a framed column (a
height of its own) the section takes the height left, and the pictures of what spoke, the lanes, the rows and the month
grow into it, each to a cap (the checks' section is capped at the sum of its rows' caps, `--cap`), and what is left
stays at the column's foot, never between rows. The one measure is the count of rows on show, read again only when the
rows' box changes size.
