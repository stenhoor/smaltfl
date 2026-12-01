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
