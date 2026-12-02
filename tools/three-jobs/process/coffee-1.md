# The coffee company, from nothing: the first evening

A second company for the prototype, to be built up step by step with the owner: files first, then the first flow,
then mornings arriving. This is the record of where it starts. Nothing is loaded.

## What the owner said

On 2026-12-02, at the end of the overview's fifth pass:

> There is a repo out here (https://github.com/stenhoor/SampleDatasets) that has a way to generate datasets. What I
> want you to do is take the data set and get things set up so we can pretend to use this new dataset to start a
> completely new company and flow where we walk through together starting from scratch. This repo should have an
> example that should be tailored to what we need which should have data coming in over time that changes with things
> that are missing and oddities on certain days. What I would like to start with you is pretending like we are
> starting off from scratch so get a new demo section created and then you and I are going to walk through adding the
> first flows and seeing how everything looks and feels. As we work through things we will capture key moments that we
> can create walkthroughs for so we can build out the demo of how this tool will actually work. So in the morning it
> would be great to have a new section created and a nice lets get started page if we don't already so that you and I
> can start adding the initial files and flows and go from there don't actually load anything up yet let make sure we
> can do this all together so I can see what works and doesn't and updates things as we go.

Asked three things before they left, they chose:

| Question | Answer |
|---|---|
| Where the new company lives | In the prototype, a second company beside Larkspur |
| How its work is kept apart from the overview's pass | Its own branch, its own pull request when green |
| How far along it is in the morning | Empty, with the files waiting: nothing loaded, the first file added together |

## The data

[stenhoor/SampleDatasets](https://github.com/stenhoor/SampleDatasets) holds smaltset, the generator of **Smalt Coffee
& Tea**: roasteries, cafés in three regions, an online shop, wholesale accounts. Its "feeds" view is made for smaltfl:
ten sources' daily files with late, missing and odd days planted in them, the time each file was exported and the time
it arrived, and an answer key. `coffee.json` pins what the prototype uses: the generator's commit, tier `m`, seed 1
(the same three give the same bytes).

| Source | The company's word | Sent by | A row is | Written as | How often | Rows a day |
|---|---|---|---|---|---|---|
| `pos_americas` | Tills, Americas | Till vendor A | a ticket line | CSV | daily | about 950 |
| `pos_europe` | Tills, Europe | Till vendor B | a receipt line | CSV with `;`, decimal commas, CRLF | daily | about 800 |
| `pos_apac` | Tills, Asia Pacific | Till vendor C | a ticket line | CSV with a byte-order mark | daily | about 290 |
| `pos_hourly` | Tills by hour | The vendors' cloud | a café in an hour | CSV | daily | about 3,350 |
| `web_orders` | Web orders | The online shop | an order, its lines nested | NDJSON | daily | about 260 |
| `wholesale_orders` | Wholesale orders | The accounts' EDI | an order line | CSV | daily, none at weekends | about 180 |
| `erp_products` | Products | The ERP | a product in a country | CSV | Mondays | about 30,500 |
| `wms_inventory` | Stock counts | The warehouses | a product at a centre | CSV | Mondays | about 8,800 |
| `crm_customers` | Customers | The CRM | a change to a customer | CSV | daily | about 160 |
| `fx_rates` | Exchange rates | A rate publisher | a publication day | CSV, a comma at each line's end | business days | 1 |

The window is 92 days, Wed 2025-10-01 to Wed 2025-12-31: 737 files, 92 MB. There is **no history before the first
day**: on day one nothing can be compared with anything.

What is planted where is in the generated dataset (`views/feeds/answer_key.json`, `feed_incidents.csv`,
`feed_traps.csv`) and stays there. It is not in this repository and not in the page: the owner meets the odd days as
a newcomer would, and the answer key is what we check the tool against afterwards.

## What the page is given

`scripts/make-coffee.mjs` generates the feeds at the pin (or reads a dataset already generated: `--data DIR`) and
writes into `app/coffee/`:

- `waiting.js` (`window.COFFEE`): the ten sources and every file of the window as it arrives: source, day, version,
  name, bytes, rows, when it was exported, when it arrived, whether that was on time, and the sender's reason where a
  file came late or again.
- `files/<source>.js` (`window.COFFEE_FILES`): for each file of the first fourteen days, its first lines as they are
  and its shape, counted from the whole file: how it is written (delimiter, decimal mark, line ends, byte-order mark,
  whether it is UTF-8), each column's kind and picture (a number's spread, a code's values, a time's hours, a name, an
  id, a date, a nested list), its blanks, and the fewest columns that name a row.

`--check` fails if `app/coffee/` is not what the pin makes. The day files themselves are not in the page.

## Where today's engine stands with these files

The prototype shows the tool we want. This is what the app as it is today does with each source, tried in Node on the
real modules (`src/core/newsource.ts`, the engine as the tests drive it), so that the morning's talk starts from facts.

| Source | The app's "Add a source" door today | What it would take |
|---|---|---|
| Tills, Americas | Reads. Proposes no key (no single column names a row) | A person ticks ticket and line |
| Tills, Asia Pacific | Reads; the byte-order mark is dropped. No key proposed | txn_id and seq |
| Tills by hour | Reads. No key proposed | store, business_date and hour |
| Wholesale orders | Reads. No key proposed | po_number and line |
| Customers | Reads, and proposes crm_id: the only one that gets a key | |
| Products | Reads: 30,465 rows in about a tenth of a second | sku and country |
| Stock counts | Reads | dc and sku |
| Tills, Europe | **Refused**: semicolons are not read ("Row 1 has 6 fields where the header has 1"). With the delimiter given by hand the engine reads it, but "4,90" stays text | A delimiter and a decimal mark at the door and in the binding |
| Exchange rates | **Refused**: "Column 10 has no name in the header" (the comma at each line's end) | Dropping an empty last column |
| Web orders | **Refused** as CSV. Bound by hand as NDJSON the engine reads it, lines as JSON text | NDJSON at the door; a step that unnests the lines |

Three more things the walk will meet: a source added at the door is one fixed file, not a daily feed; it is not judged
(no history, no learned test); and the door names the dataset from the file's name (`pos_americas_2025_10_15`).

## What is decided before the first screen

1. **Its own page**: `app/coffee/index.html`, served at `/three-jobs/coffee/`. It shares the kit, the charts, the
   shell, the styles and the look; its own code is in `app/coffee/`. Larkspur's page, record and state do not change.
2. **One press apart**: the menu at the rail's top left lists both companies, on both pages.
3. **Day one**: the page opens on the company's first morning, Thu Oct 2 2025 at 10:00 UTC, with Wed Oct 1's eight
   files in. Products and stock counts first come on Mon Oct 6. "Next" in the rail's foot brings the next morning.
4. **Nothing is taken in**: no source, no flow, no output. The other views are honest empty states.
5. **The overview is "Let's get started"**: one headline; the folder as a picture (the files that have arrived, by
   source and by day); one file opened as a picture of its shape, from the real file; one filled button.
6. **Taking a file in is one press, for now**, and only for the session: what comes after (describing the source, the
   first flow, the first morning's checks) is built with the owner, screen by screen.
7. **Every mark is from the real files.** Nothing is acted.
8. **Plain words**: the company's names for its sources; a dialect as a chip of the thing itself.
9. **Held as Larkspur's page is**: no page error, nothing past the window's edge, the type scale, one filled button,
   in dark and light, with scrollbars hidden and taking room, from 3440 wide to a phone.

## The first evening, as built

### Four readers first

Before a line was written, four readers each took one question (`process/workflows/coffee-study.js`): what the feeds
hold and how they arrive; what today's engine does with each of them (tried in Node, on the real modules: the table
above is theirs); where a second company fits in the prototype (its own page that shares the frame, the kit and the
look: the frame asks the state twelve things, listed in [COFFEE.md](../COFFEE.md)); and how good tools start a person
from nothing. The last one's findings set the page: an empty first screen gets a person to one real act; it shows the
product's own furniture, never a tour, a checklist, a catalogue of connectors or a form before the data; the best
tools read what you have and propose, then ask for one press. Nobody they found draws files that have arrived and
are not yet taken in as a picture: there was room here.

### The page, first built

One engineer built it in a worktree (`process/workflows/coffee-foundation.js`), judging by pictures over seven
rounds: the page and its state, the overview, the other views' empty states, the menu between the two companies, and
the checks. Larkspur's page gained one line (`js/companies.js` before `js/shell.js`), and the frame learnt three
things, each so that a page without them is as it was: the companies in its menu, "None yet" where a company has no
flow, and the words of the line it says once on a public address.

### The first look

Three judges looked at it without the brief (`process/workflows/coffee-judge.js`): one with the owner's eyes at
their window, one as a data engineer on a first morning who checks every number against the file, one for the craft
(every size, the keyboard, the phone, a fortnight of mornings).

| Lens | Mark | In their words |
|---|---|---|
| The owner's eyes | 5.5 | "The bones are right, why is it grey?" |
| A first morning | 6 | "The pictures lie or stay silent where it matters most to a data engineer." |
| The craft | 5 | "One designed thing in the still pictures; it does not hold once you drive it." |

All three would start the morning on it once the blockers and the look were dealt with. What they would keep: one
headline and almost no other sentence; one filled button; the folder as paper tiles by source and day, hollow while
waiting and solid once taken in; a dialect as chips of the thing itself; the file's facts as large numbers; the
column cards drawn from the real file; what names a row said over its columns with "895 of 895"; blanks as a hatched
bar with their count; one kit with Larkspur's page. What they found:

- **Two blockers.** After a fortnight of mornings the folder scrolled sideways inside its box at laptop width and on
  a phone, its names and headings sliding away, tiles cut in half, day numbers running together ("151617"). And
  Ctrl K opened a dialog with no input, so the letters typed next reached the page's shortcuts: "tills" switched
  the page to the light scheme.
- **One tone.** Tiles, bars, chips, the taken-in mark and the key were all the same blue-slate, with no colour that
  meant anything but the button's. A file whose dialect needs care looked exactly like one that does not.
- **Pictures that were not true to the file.** A number's two end labels were the 1st and 99th hundredths, read as
  the least and the most (a till price "3.24 to 124" where the file runs from 3 to 719). A key that repeats looked
  like one that holds. A customer's first day, 2012 to 2025, was drawn as the hours of a day.
- **Day one wasted its width.** At the owner's window the one column that had files was a strip of small marks
  beside thirteen columns of dots, and the button stood far from the file's name.
- **Nothing said what was new, or what had not happened.** The underlined day was today's empty column; after Next
  the open file stayed the first morning's; after *Take it in* nothing said the file was not checked.

### The rulings after it

1. **Colour with jobs, never colour alone.** A file that waits is cerulean (a dashed outline, a soft fill), and so
   are the mark for what is new this morning and the brackets round the open file. A file taken in is solid, with a
   check. What to look at before trusting a file is amber, with a glyph or a number: how a file is written where
   that is not plain, a key that does not hold, a column's blanks, values below zero, a file late or sent again.
   The one filled button is the action's blue. No rose and no green: nothing here waits for a decision, and nothing
   has been found sound.
2. **The folder's columns are sized by what they hold.** The newest day is wide, each file a real tile: its paper
   shape, a bar of its rows, its rows and its size. Older days narrow in steps; the days to come are a slim tail.
   The folder takes the width it needs and the open file the rest. Over the first fourteen mornings it never scrolls
   sideways; past what fits, and on a phone, the days scroll inside the folder's box and the names stay.
3. **What is new this morning is marked**, on its tile and at its column's head, and a press of Next opens the first
   waiting file among those that came. There is no "today" column: a column is the day its files are for.
4. **A number's ends are what they say.** `scripts/make-coffee.mjs` now counts a number's bins from its true least
   to its true most: in equal steps of size where the most is fifty times the least or more (its zeros apart), else
   evenly, saying how many values lie outside where a few lie far out. A time carries the days it runs over. A code
   written in digits keeps its own order. ([COFFEE.md](../COFFEE.md), "A column's shape".)
5. **A column's kind is one of seven words, the same in every file**: id, values, number, time, date, text, list.
6. **The strip of kind icons goes**; what names a row is said once at the head of the columns and drawn on its own
   cards, amber with its repeats where it does not hold.
7. **"Take it in" stands with the file's name** and stays in view; the press says what did not happen: "taken in",
   "not checked yet".
8. **The keyboard and the phone**: arrows move across the tiles; focus never falls to the page; a press on a tile
   brings the file into view; the button is in view once a file is open.
9. **Ctrl K is a real search**: sources, files that have arrived, views and commands, in the form of Larkspur's bar;
   no key typed there reaches the page.
10. **Next names the morning it brings**: "Next: Fri Oct 3" on Thu Oct 2.

Left for the walk with the owner, on purpose: a unit on money columns (the file does not say which are money:
describing a source is the next step); what a row is, in words; whether a taken-in source's later files arrive
taken in or waiting; a company accent of its own.

### The fix round, as built

Three people in parallel (`process/workflows/coffee-fix-1.js`), after the lead had changed the data and the state so
that neither engineer waited on the other (a number's true ends and scale, a time's days, what is new each morning,
the morning Next brings).

**The folder.** Its columns are sized by what they hold (`plan()` in `app/coffee/views/start.js`): the newest days
wide (the paper, the rows, the size and the time the file came), then narrower (the paper and the rows), then slim
marks; the days to come are a faint tail, with a calendar mark where a source's first file will stand. A file that
waits is a dashed cerulean paper; taken in, a solid one with a check. What came this morning has a dot, and its column
says NEW. A file late or sent again has an amber badge in its tile's corner. The sources' names and the group headings
never leave. The folder takes the width it needs (22 to 45% of the page, half on a laptop) and the open file the rest:
on the first morning at the owner's window it is one column of eight tiles beside a file that has two thirds of the
window. Over the first fourteen mornings it never scrolls sideways at 3440, 1920, 1410 or 1366 wide; past what fits,
and on a phone, the days scroll inside its box, which opens on the newest.

**The bar of a file's rows** changed twice on the way. First built, it measured every file against one scale for the
whole folder, in steps of size: 259 rows looked almost as long as 895, and nothing on the page said so. It is now each
file's rows against the largest file its own source has sent so far, on an even scale: a short file among a source's
full ones shows at a glance, before any flow exists. A source's first file has nothing to be measured against, so no
bar is drawn until its second file comes: the first morning is papers, numbers and the times the files came, and the
second morning brings the bars.

**The open file.** *Take it in* stands beside the file's name, the largest control on the page, and the head stays in
view while the panel scrolls. How the file is written stands with its facts, the odd parts amber (`;` `1,5` `CRLF`
`BOM` `NDJSON`, a padded separator as `a, b`, a comma at a line's end as `,⏎`). The strip of kind icons is gone: what
names a row is said once at the head of the columns ("ticket + line 895 of 895") and drawn on its own cards; where it
does not hold it is amber with its repeats ("order 256 of 259 · 3 repeat"), and its card shows the most repeated
values. A card's kind is one of seven words. A number is drawn between its true ends, in steps of size where it runs
over decades (a till price from 3 to 719 shows two humps where it showed one bar and a tail), its zeros a bar apart
with their count; one value is shown as the file writes it (an exchange rate reads 1.0483, a European zero `0,00`). A
time shows its first value as written and the days it runs over; a customer's first day is drawn over its years. An
hour written `00` to `23` is a bar a value in that order. A file with its header alone is one picture: an empty
paper, "0 rows", its columns named. The first rows of an NDJSON file are now read whole by the script: read from a
line cut at 400 characters, the last keys of a long line had shown as blanks.

**After a press.** The toast says the source's name, "taken in" and "not checked yet", with Undo; the source's row
carries the check and the product's own not-judged mark; where the button stood the file says "Taken in · not
checked". A press of Next opens the first waiting file among those that just came. The arrow keys move across the
tiles (one tab stop), and after a take the focus is on the newly opened file's tile. On a phone a press on a tile
brings the file into view with its button.

**Search.** Ctrl K and `/` open the same bar as on Larkspur's page (`app/coffee/views/search.js`; the page loads
`css/ask.css` as it is): the folder's sources with their marks when nothing is typed, the files that have arrived by
name, source, sender or day said any plain way, the views, the frame's commands. The input has the focus the moment
the bar opens and keeps it.

Where it departs from the rulings: the folder's least width is 22% of the page, not 28% (without bars the first
morning's tiles need less); on a laptop it may take half (so that the newest day keeps its rows after a fortnight);
Next on a phone stays in More, as on Larkspur's page.

### The second look

The same three lenses went over the rebuilt page (`process/workflows/coffee-judge.js`, with the fix round's pictures):

| Lens | First look | Second look |
|---|---|---|
| The owner's eyes | 5.5 | 6.5 |
| A first morning | 6 | 7 |
| The craft | 5 | 6.5 |

No blocker, and all three would start the morning on it. In their words: "about 20 words in all, a big improvement";
"polished, not yet exciting"; "the first morning is now one designed thing, and it clearly belongs beside Larkspur's
overview. It stops holding when the owner presses Next and keeps going." What they found was past the first morning:

- **What names a row was worked out again for every file**, so one source's key changed from file to file, and one
  late file showed a column that was never the key, in amber, with 65 repeats. (The cause was small: a line's number
  with more than a dozen values that day was typed as a quantity, and a quantity was never tried as part of a key.)
- **A file that did not come was the quietest mark in the folder**: a faint dotted square, not in the key.
- **A file with its header alone was drawn as plainly as a sound one.**
- **After the first fortnight a file opened as an empty panel** that said "Not counted", with the button still on it.
- The time a file came showed on the first morning only; the sender's reason for a late file was a hover tip; a tile
  under keyboard focus opened its hover card over the row below; with two files in one day the folder's last row was
  pushed out of its box; the search drew a bar for a first file on a scale of its own.

### The second fix pass

Done by the lead, in the script and the page:

- **A source's key is its first file's.** `make-coffee.mjs` finds what names a row once, in a source's first file with
  rows, and measures every later file by those columns: where they no longer name every row the file says so, in
  amber with its repeats, and names what does hold in it beside that. A whole number may be part of a key.
- **Every day is counted** (737 files, 3.2 MB of shapes, a script a source loaded when one of its files is first
  opened): a file of any morning opens as a picture.
- **A file that did not come** is an amber paper struck through where its tile would stand, as large as a tile, and
  the folder's key counts them ("1 not come"). **A file with no rows** has an empty paper and an amber nought.
- **The newest day** is sized first, so its tiles keep their size and the time they came on every morning; on a
  window under 1,700 px the folder may take half the page.
- **The sender's reason** for a late or repeated file is read under the file's name, in the sender's words.
- A wide tile opens no hover card (it says its facts itself); the folder's rows give back the height a taller cell
  took; a day's head is one line in a wide or a middle column; a taken-in source's row has a solid edge at its name;
  no bar is drawn while every file of a source has the same rows; the key counts what came this morning ("8 new");
  a number's ends keep two decimals (110.07); the search's bar is the folder's own; the first rows fade at the right
  where they are cut.

Left from the second look, by choice: an amber mark on the first morning's tiles for an odd dialect (the chips stand in
the same row); a column whose values are written two ways ("0" and "0.00"); one kind for a column of the same name
across sources (a product code is values in the tills' files and an id in the wholesale file, by what each file
holds); the themes other than Cobalt, where the look's own "where you are" colour is not a blue; the phone's legend on
one line.

### The third look

The same three once more (`process/workflows/coffee-judge-3.js`), on the page after the second pass:

| Lens | First | Second | Third |
|---|---|---|---|
| The owner's eyes | 5.5 | 6.5 | 7 |
| A first morning | 6 | 7 | 7.5 |
| The craft | 5 | 6.5 | 7.5 |

No blocker; all three said yes to the morning. "The second pass made the page hold"; "polished but not exciting, with
no moment as strong as Larkspur's paused day". What was half done, and is now done: the amber nought of a file with
no rows showed only in a wide column (it shows at every size, inside the paper in a slim one); on a number's card a
decade's name ran into a long end ("10k47,440": a decade is now named only where the two ends leave it room); a time
said its first value but not its pattern (the pattern of its date is a chip, amber where it is not year first:
`DD.MM.YYYY`, `M/D/YYYY · 12h`); a slim column was a row of identical marks (each keeps a small bar of its rows); after
the first morning the headline counted the whole backlog (it leads with what came: "Eight new files, 112 waiting.");
a file opened from the search left the focus on the page (it goes to the file's tile); a sender's name that would be
cut gives way whole; the first rows fade at the right where they are cut; the bar's key says what it measures
("rows, of its largest"); a header-only file's nought is large.

Left from the third look, by choice or for the walk: a file with one row or none leaves its panel mostly empty; a
taken-in row could stand out more at 3440; a count column's zeros are not counted on its card as a number's are; a
file sent again does not say whether its bytes differ from the first; the open tile under keyboard focus carries its
brackets and the focus ring at once; on a laptop after a fortnight the newest day keeps its rows but not its time.

### A first flow, tried in a scratch folder

Nothing in the page is loaded from this. So that the first flow can be added with the owner without hitting a wall,
one engineer tried today's engine on the files in a scratch folder (`process/workflows/coffee-engine-spike.js`): a
first flow as a newcomer would write it (the Americas tills, a gate on ticket and line, one check step, sales by café
and day), then each other source as a flow of its own, each run for the whole quarter through the repository's own
recorder.

| What | Today's engine |
|---|---|
| A day of the first flow | Read, checked and published in about a tenth of a second; the quarter recorded in ten seconds (a month file of half a megabyte) |
| From the first day | The written rules: the key, a check step's rules, "the same file as yesterday's", a file with no rows |
| What is learned | Nothing for the first five weeks: there is no history before the first day, so each day reads "not judged yet" until the thirty-fifth |
| A file that does not come | Not said. With one source the day is simply not there; with several, the day reads the last file again and publishes |
| A file that comes late, before its day has run | The recorder stops |
| A source with days of no rows by its nature | Held on every such day, even once a person has published one as it is |
| A source that sends once a week | Never judged within a quarter |
| A column typed from the first day's file | A later file with wider values is refused (a whole number that later has decimals) |
| How a file is written (a delimiter, an encoding) | Does not reach the engine from a flow's binding: a semicolon file is refused, though the engine's reader can read it |
| NDJSON | Read; nested lines cannot be unnested (the SQL has no JSON functions) |
| A key that repeats by design | Holds the day; there is no tolerance to set |

These are for the maintainers to weigh once the walk has shown which matter; none is built here.

### Checks

`node scripts/coffee-smoke.cjs` (61 cases): the page at 3440x1270, 1920x1080, 1410x990, 1366x768 and 390x844, dark and
light, with scrollbars hidden and taking room: no page error, nothing past the window's edge, the type scale, one
filled button, no sentence at rest but the headline; then its acts, the folder after fourteen and thirty mornings,
the colours' jobs, the bars, the file that did not come, the key carried from a source's first file, a file past the
first fortnight, the keyboard, the phone, and that nothing in `app/coffee/` names what the generator puts in on
purpose. `node scripts/coffee-search-smoke.cjs` (20 cases): the search's focus, keys, what it finds and opens.
`node scripts/make-coffee.mjs --data DIR --check`: `app/coffee/` is what the pin makes. Larkspur's own checks are as
they were (`state-test.cjs` 55, `smoke.cjs` 409, `served.cjs`, which now opens the coffee page too).

## The morning: where we start

The page opens on Thu Oct 2 2025, 10:00 UTC: eight files waiting, nothing taken in, the Americas tills' file open.
From there, together:

1. **The first file.** Look at one file's picture and say what is missing before it can be trusted (what a row is, in
   the company's words; which columns are money, and in what; what the times mean). That is the next screen:
   describing a source. Today *Take it in* is one press that only marks the source for the session.
2. **The first flow.** What the newcomer wants first from the tills (the spike used sales by café and day), drawn on
   the Pipeline view, which today says "No flow yet".
3. **The mornings.** Press Next and watch the files come: what the folder should say when a file is late, comes
   again, or does not come; what the first judged morning should look like, given that nothing can be learned for
   weeks.

What to capture as walkthroughs on the way (`scripts/vxkit.cjs` opens the coffee page with `page:
'coffee/index.html'`): the first morning as it stands; the first file described; the first flow drawn; the first
morning the folder has something to say.

Decisions left for the owner, each built one way for now:

| Question | Built as |
|---|---|
| Does a taken-in source's next file arrive taken in, or waiting? | Taken in (its tile is solid when it arrives) |
| Does the company get an accent of its own? | No: the look and themes are Larkspur's |
| Is the bar "against its source's largest so far" the right measure? | Yes, from a source's second file |
| Should this morning's column carry a wash as well as its NEW mark? | No: colour is kept rare |
| Is a file with no rows always something to look at? | Yes, an amber nought every time, until a source can be told that some days are empty |
| Is a file "not come" once its morning has passed? | Yes: by its source's cadence alone, from 10:00 UTC the day after |

## What is left

- What the third look left is listed under it above; nothing in it stops the morning.
- A unit on money columns, what a row is in words, and a time's zone wait for the screen that describes a source.
- One walkthrough is recorded for the coffee company (`scripts/journeys/d1.cjs`, the first morning); the moments
  after it are to be captured as they are built.
