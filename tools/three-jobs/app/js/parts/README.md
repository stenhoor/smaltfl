# The overview's parts

Each part of the overview's day face that is drawn as a picture lives in files of its own here, registered on
`window.OverviewParts` (app/tries/README.md says how a part is called and what its context holds; views/home.js calls
them). The head of each file says what it draws and why.

| File | Part | Styles |
|---|---|---|
| `cell.js` | `cell`, `card`, `cellsFoot`: the calendar's day, its hover card, the month's key; `figure`, the rail's figure for a day (the headline's: a count, a share's points, a learned test's short name, how values were spelled where they came back spelled another way, "in capitals"; rulings-4 14) | `css/parts/cell.css` |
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
  "speaks" in the scale's head: the one word for a line that stands for checks of both kinds, as the file's month says
  it; a single check's own line is "holds" or "warns"); the head names the currency once ("room used") and the bar's
  left end ("usual"). A bar is the look's data ink (the page's blue), stronger the more of its room the file used
  against the most any file used (`--cm-u` on the bar: from .6 to whole, 3:1 on its track in dark and in light), so the
  closest rows draw the eye first; a file whose room rounds to 0% draws no bar, only its empty track, and any other bar
  is at least 3 px.
  The closest call (`data-top`) is first and in ink: its bar, its name with its check under it in the label face, its
  room large with its raw value against its line under it (`.cm-raw`, "61%" over "0.60 · line 0.68": ruling 17, the
  numbers the open file's column gives, State.calm(d).closest.numbers written as parts/evidence.js writes them). The
  name and number columns are fixed widths measured from the words (`--cm-nw`, `--cm-vw`); a row's height follows the
  window's height alone (22 to 40 px, vh), so on a tall window the list takes the column's room and nothing is laid out
  by the part's own width. Below 520 px of its own width (a phone) the number column holds the percentages alone, the
  raw value stands on a second line under the closest call's bar, the line is drawn row by row, stopping above it, and
  a file with no figure has its name over the empty bar's room (never cut) with its dotted ring at the line.
- **The lane** (beside the month: the day's panel). Every daily file is a mark on one line by how much of its room
  toward speaking the day used (`used`: 0 at the middle of its usual, 1 where one of its checks would speak). The line's
  ends are named "usual" and "speaks"; the second is a dashed threshold line, never a band. Marks that would touch
  pile upward. The closest call is ringed and named above it by a leader, its block reading rightward from its mark
  where no file stands: two lines at most, its short name and under it the room it used ("Pen tests / 61%"; rulings-5
  23: its check and raw value against its line are in the open day and the mark's hover card), in ink, never amber,
  never a triangle. The next two
  closest are named in ink too (`.cm-name2`, each on the first row of words where it fits, by a leader to its mark).
  Nothing stands on the closest call: a mark that would touch its ring stands beside it. A file with no room figure is
  a dotted ring apart at the left.
- **A file.** Each mark or row is a button (`data-act=calm-file`, `data-file`): hovering or focusing it opens a hover card with
  the file's 28 days (the band each day was judged by, the rows a line, the day ringed), its rows against its usual, and
  the room each of its checks used as thin bars ending at a tick where the check would speak; pressing it opens the file
  (`App.openPanel({ kind: 'file', id, date })`). The marks are one Tab stop; the arrow keys, Home and End walk them.
- **What ran.** The checks by kind as two counts with a label each (`data-act=calm-checks`, `data-kind`): ✓ as usual,
  ◌ not judged. Pressing one lists its checks by name with their counts, in a popover.
- **When.** One mark on a short line against the usual time's tick, with the time it went out beside it ("05:25"), over
  "On time" or the difference. What went out is the waits part's and is not drawn here.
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

`OverviewParts.waits` and `OverviewParts.choice`; the head of the file says what each draws. The pipeline's boxes and
their arrow are one piece (`.wd-lead`), so the arrow points from the boxes' middle wherever the piece stands. Where what
waits has a column of its own, the style sheet alone grows it by the part's own width (a container query on `.wd`,
nothing measured; the day's panel beside the month is narrower than either step and is drawn as before):

- 440 px or more (the open day's story column at 1410 px): the product's box takes the room the pipeline leaves, its
  held tables named at 13 px in columns (two at 1410 px) with 4 px between rows, and 8 px under the dashboard's line;
- 640 px or more (the story column at 1920 px and wider): the pipeline's boxes stand at the top of the reach, level with
  the product's box; in a window 1150 px tall or more, every tile larger, the pipeline's boxes two by two, the held
  tables named at 15 px in columns across the box (three at the owner's window), and:

- a day decided and gone out since: every table of the product named (`.wd-wnamed`, the held ones first with their
  ticked tile, then those that went out), in columns, under the tag of the day readers had meanwhile, in place of the
  band and the line of what went out; one Tab stop;
- a day that went out: where everything went out, ONE line at every width and in every column (rulings-5 17): the
  tick, "13 / 13" and a tile a table, each tile's name on hover (its `title`, `data-output`) and the list a press away
  (Outputs); the tables are named only for what is held. Where something did not go out, the reach in its quiet form
  (the roomy form, `.wd-roomy`, its tables named in columns) in place of the one line, except on a day with no finding
  (`.wd-out[data-calm]`).

The day's panel beside the month is drawn as before at every size.

## evidence.js: the open file's column, and a table's or a step's (rulings-2; rulings-3 8 to 15, 21, 27, 29; rulings-4 1 to 7, 18; rulings-5 1 to 12)

`OverviewParts.evidence`, loaded after `calm.js`. It draws the whole inside of `section.ov-ev[data-part=evidence]
[data-file]` (home.js makes the section) for the file open in the expanded day's second column. It grew from the try
`ev-lanes`, with what the judges asked for from `ev-tiles` and `ev-profile` (all three kept as made in
`process/tries/overview-5/`). Pictures first: at rest no sentence, a label is three words at most and a number. Marks
are the look's solid mark colours (`--lk-mark`, `--lk-mark-warn`, `--lk-mark-bad`, `--lk-mark-ink`).

- **Head.** The file's icon, name (`h3#ov-ev-name`), flow and state, the way back to the day's cause where another file
  is open (`data-act=ev-cause`) and About (`data-act=file-about`, which opens the details at the column's foot); under it
  the facts about the file as a whole while they pass, each a check to press, a chip: Columns, Fresh, Scope.
- **Checks** (`data-sec=checks`). What spoke stands first, above the scale's head (`.evx-spokes`), the one that held
  first, its number the largest in the column (`data-first`): the check Why draws as one compact row no taller than
  32 px (`.evx-whyrow`: its glyph, its name, an arrow toward Why and the same column, value and number Why leads with,
  "+1" where the check spoke of more columns: Tue Feb 20 "−65 pt Open +1"); then what spoke with its own picture on the
  lanes' columns (its label under the name, its bar in the track no taller than a lane's mark, its number at the right
  edge: Rows a ring on a track of counts, Scope the list and what is here, Shares a value a row, Pairs expected (a
  tick) against today on the scale of the file's rows, 8 px at most, in the warn tint at about 60%, quieter than the
  hold; opened, 16 px at most). A check that spoke with no figure is its glyph and its count, counted in the
  thing found (Tue Feb 20's Values: "9 new", the values that arrived, not the columns). Then the head, directly over the first lane: "Room used", "usual" at the track's left, the
  one line named "speaks" at its place, and one key for its two styles at the right ("holds" solid, "warns" dashed).
  Then the lanes: a check that spoke on the room scale first, then the measured checks that passed, the closest first:
  the room used as a percentage, large, and beside it the raw value against its line on one line (the number column is
  as wide as the longest); in a column under 520 px the raw value stands whole under the name. A band's subject under
  the name as data (`.evx-subj`, "Status = Not assessed"), on its own lane's row: the track and the one line through it
  span the whole row, so the line runs unbroken from the first lane to the last (under 520 px the line is the lane's
  own, `.evx-lane::after`, from `data-mode`). A whole-day test that stood aside (`State.tests(..)[i].aside`)
  is past the line in ink, no glyph, with the word "aside" (`data-aside`). Then two groups: the checks that passed with
  no figure as ticks, and those with nothing to judge as one button (`data-act=check-group`, `data-checks`). A check
  measured twice keeps `data-act=check` on its first lane; the second is `data-act=check-also`.
- **Values** (`data-sec=columns`): every coded column, the finding's first (the column Why draws, the columns the
  told-apart test credits, the columns a check that spoke names; a credited column that is not coded, Scanner, from what
  the test counted, its thin bar the days compared, also named "usual": they are the days the test calls usual), at
  most four and as many as the column holds at rest, then "+N columns" (`fitColumns`, read only when the column's size
  changes). One encoding on every day: today the thick bar (12 px), the usual the bar under it (6 px, its segments in
  the same order with the same gaps, each segment's start a tick in ink), each named at its left ("today", "usual");
  every segment named over it where the section is wide enough (`data-need`, the container rules of evidence.css), else
  in the key under the bars, a name and its number with no square (a bad value keeps its hatched one); a value that
  moved past its usual carries its move on its name in the state's tone (`.evx-smv`, "Completed 64% −30 pt"); where
  today's values are not the usual's (Tue Feb 20) the usual's segments are named under its bar (`.evx-uname`, "Open
  66%"). A value's short name leaves off a prefix ending in "-" that two or more of a column's values share, as Why
  does ("cloud", "dc-east"). A bad value hatched, a value off its usual in its state's colour, a written band's limit a
  tick; the checks that
  judge the column pinned on its own row, one a check (`data-act=check-pin`). An empty file's today is a 12 px rose
  outline, its "0 rows" over the outline's right end; the names are then the usual's and all stand in the key under
  the usual's bar, never over today's.
- **Rows** (`data-sec=rows`), only where the data carries rows: the first rows in the file's own column order, each
  column as wide as what it holds, a glyph a column, the cells of the finding `td[data-mark=bad]`. Under 560 px of
  column the heads drop their glyphs and a column is as wide as the wider of its head and its widest value
  (`--cols-head`); only where that does not fit (`data-tight` on the table, read once a width) does a column give way,
  no further than its widest cell: a head before a value. From 900 px the columns grow by up to half (`--cols-wide`). An empty file has
  no rows: the section then shows the rows readers still see (`State.file(id, file.readers.day).sample`), with
  `data-seen="<day>"` and `.evx-seen` ("readers see Tue Mar 26"), and marks no cell.
- **Month** (`data-sec=history`): bars of room used, the line across ("speaks"); a day that spoke (held or unusual) runs
  to the scale's top and ends in the break, in its state's colour (rose only while the day waits, strong ink where a
  held day was decided, amber where unusual) under its glyph (`data-spoke`, `data-far`); a day not judged has its ring at
  the foot and no bar; days to come hollow; a day that did not speak ends at least 6 px under the line. Every day keeps
  its numeral (under 440 px of column, a phone, a Monday's, the first's and the day on show's); the day on show framed
  no wider than its own day, its numeral in strong ink; the line's name a key at the head's right end ("speaks",
  `.evx-mkey`), clear of every frame. Where the column would scroll for a sliver at rest, the parts close up a step
  (`data-snug` on the section) and then the month gives up what is left (`fitColumns`).
- **About** (`data-sec=details`), hidden until the head's About opens it.

A check is `button[data-act=check][data-check=<id>][data-state][aria-expanded]`; pressed, it opens in place, one at a
time (`.evx-detail`, made on the press and gone once closed): the rows under it keep their height (`data-frozen` while
it is open), the row keeps its glyph, name and number and its picture gives way; the box shows its numbers large
(`.evx-bigs`), its own picture once, larger (not for the check Why draws), why a check that only warns held the day
(`.evx-why`), at most two small lines in the data model's words, and for a written band the panel's own band with its
Change and no sentence (`Panels.bandRow`: `.pn-band`, `[data-act=check-change]`). Escape closes it and leaves the day
open. These hooks are relied on by the walkthroughs: keep them.

`OverviewParts.subjectEvidence(subject, o)` draws a published table's or a step's day in the same grammar, for
`Panels.subjectEvidence({ kind, id, date })`: its state and facts and About (`data-act=subject-about`); its tests
(`data-sec=checks`: the one Why draws as the compact row above the head, lanes where the record has a figure, ticks
where not, one not-judged group, `t.state === 'notJudged'` as State says); the files it is built from (`data-sec=from`);
its month as bars of room used (`data-sec=history`, days `data-act=ev-day-of`); About (`data-sec=details`).

It comes to rest at once: laid out by flex, grid and container queries. In a framed column the lanes, the rows and the
month grow into the height left, each to a cap (the checks' section is capped at the sum of its rows' caps, `--cap`),
and what is left stays at the column's foot. Two things are read from the page, each only when a size changes: the rows
on show (the rows' box) and how many columns of values the column holds (the column's size).
