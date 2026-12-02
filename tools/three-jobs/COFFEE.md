# The coffee company: a second company that starts from nothing

`app/coffee/index.html` is Smalt Coffee & Tea, the company stenhoor/SampleDatasets generates, as it stands on its first
morning: nothing taken in, no flow, no output, its files waiting in a folder. It is a page of its own beside Larkspur's
(`app/index.html`), served at `/three-jobs/coffee/`, and is built up with the owner screen by screen from here. The menu
at the rail's top left goes from one company to the other (`js/companies.js`).

## What it shares, and what is its own

It loads Larkspur's styles, look, icons, core, kit, charts and frame unchanged (`../css`, `../looks/night`, `../js`), and
keeps its own state, data and views in `app/coffee/`:

| File | What it is |
|---|---|
| `index.html` | The page: the frame's skeleton, the shared styles and scripts by `../` paths, `data-company="coffee"` on `<html>` |
| `waiting.js` | `window.COFFEE`: the sources and every file of the window as it arrives (made by the script, below) |
| `files/<source>.js` | `window.COFFEE_FILES[source]`: each file of the first 14 days, its first lines and its shape, column by column |
| `state.js` | `window.State` for this page (below) |
| `views/start.js` | `overview`, "Let's get started": the folder and one file opened as a picture of its shape |
| `views/empty.js` | Pipeline, Data model, Outputs, Access, Audit log, Status page and New flow while nothing is taken in; Search or ask |
| `coffee.css` | Their layout (`.cf-`), tokens only |

Nothing of Larkspur's page changes but one line (`js/companies.js` before `js/shell.js`). The frame learnt three
things, each added so that a page without them is as it was: the companies in its menu (`window.COMPANIES`), a line
"None yet" where a company has no flow, and the words of the line said once on a public address (`window.__told`).

## What the state answers

The frame asks twelve things, in the shapes Larkspur's State gives them (SHELL.md, STATE.md):

| Call | Here |
|---|---|
| `start(name)` | The only scenario, `start`: the first morning, nothing taken in. Emits `{ type: 'start' }` |
| `scenario()`, `scenarios()` | `{ id: 'start', title: 'The first morning', said, today, now, journeys: [] }` |
| `today()` | `{ d, label, wd, short, now, time, clock, month, scenario }`: the clock's day. It opens on Thu Oct 2 2025, 10:00 UTC |
| `later()` | Each morning still to come: `{ id, at, when, kind: 'arrive', day, dayLabel, covers, text, said, files, quiet: false }`. `day` and `dayLabel` are the morning itself (the rail's foot says "Next: Fri Oct 3" on Thu Oct 2), `covers` the day its files are for; `said` is "Thu Oct 2’s files arrive · Fri Oct 3, 10:00" |
| `advance()` | The next morning (10:00 UTC a day later) and every file that arrived in between: `{ ok, happened, now, today, opens, undoToken }`, or null at the end. `opens` is the first file still waiting among those that just came (the change it emits carries it too) |
| `undo(token)` | Takes back the last act: a morning, or a file taken in |
| `on('change', fn)` | `start`, `advance`, `take`, `undo`, `actAs` |
| `who()`, `people()`, `actAs(id)` | One person, the Owner |
| `flows()`, `waiting()` | `[]`: no flow yet, nothing waits for a decision |

And the page's own:

| Call | What it gives |
|---|---|
| `arrived()` | The files that have arrived by the clock, in arrival order: `{ source, day, version, name, bytes, rows, exported, arrived, onTime, why, taken, fresh }`. `fresh`: it arrived since the morning before (on the first morning, every file) |
| `sources()`, `source(id)` | `{ id, name, from, group, row, format, cadence, columns, dialect, about, taken }`: names as the company says them |
| `expects(source, day)` | Whether a source sends a file that day by its cadence alone (daily; Mondays; business days). The folder's faint places |
| `file(name)` | A promise of the file's facts with its `shape`; loads `files/<source>.js` by a script tag the first time (the app has no fetch, and opens from `file://`) |
| `shape(name)` | The shape once loaded, else null |
| `taken()`, `take(name)` | Taking a file in takes its source in, for the session only. `{ ok, source, undoToken }` |

Nothing is kept across a reload, and nothing in the browser's storage.

## The data, and how it is made

`scripts/make-coffee.mjs` writes `waiting.js` and `files/` from the generated dataset (the pin is `coffee.json`: the
repository, commit, tier m and seed 1; the same pin gives the same bytes). It reads each day file whole and counts its
shape: how it is written (delimiter, decimal comma, line ends, byte-order mark, a comma at each line's end), each
column's kind (number, count, code, name, id, time, date, list, object, text) with its picture (16 bins, the top values,
24 hours, the lines a row carries, the blanks), and the fewest columns that name a row. The page draws those counts and
guesses nothing.

    node scripts/make-coffee.mjs --data DIR          # a dataset generated already (DIR/views/feeds/)
    node scripts/make-coffee.mjs --data DIR --check  # write nothing; fail if app/coffee/ is not what it makes

### A column's shape

Every column has `name`, `kind`, `blanks` (rows with nothing in it) and `distinct` (its different values). By kind:

| Kind | What else it carries |
|---|---|
| `number` | `min`, `max`: the true least and most. `bins`: 16 counts from `from` to `to` on `scale`. `scale: 'log'` where every value is above zero and the most is fifty times the least or more: the bins are equal steps of size, from the true least to the true most, and `zeros` counts the zeros, which stand apart from the bins. `scale: 'linear'`: from the true least to the true most, or, where a few values lie far out, from the 1st to the 99th hundredth with `under` and `over` counting the values outside the bins. `median`; `low`, `high` (the 1st and 99th hundredths); `negative` (values below zero); `whole` (no decimals); `top` (every value with its rows, where there are 12 or fewer); `scientific: true` with `top` where the values are written like `8.90E+12` (then no bins) |
| `count` | A whole number with 12 values or fewer: the same fields; `top` is every value with its rows |
| `id` | Names a row or a thing: `unique` (one a row), `top` (the three most repeated), and from a number its `min`, `max` |
| `code` | 40 values or fewer, used again and again: `top` (the eight commonest with their rows); `ordered` (every value with its rows, in number order) where the values are digits alone, such as an hour written `00` to `23` |
| `name` | A thing named on many rows (more values than a code): `top` (the five commonest) |
| `text` | Nearly every row its own words: `top` (three), `minLen`, `maxLen` |
| `time` | `written` (the pattern, such as `M/D/YYYY h:mm:ss AM`), `first` (its first value as written), `hours` (24 counts), `from`, `to` (the first and last calendar day, as written, no zone applied), `days` (how many calendar days), `onDays` (each day with its rows, where there are four or fewer), and `bins` (16 counts from `from` to `to`) where the days run over more than a week |
| `date` | `min`, `max`, `top` (each day with its rows, where there are eight or fewer) |
| `list`, `object` | NDJSON only: `inner` (the keys inside), `sizes` (rows with 0, 1, … 7 or more inside), `total` |
| `empty` | Nothing in any row |

A file's `key` is `{ columns, repeats }`: the fewest columns that name a row (`repeats: 0`), else the column that comes
closest with the rows that repeat it.

## What is not in app/, and why

The day files themselves (92 MB) stay out: `served.cjs` fetches every file of the folder and the docs deploy copies it
whole. So does everything that says what is odd where in the dataset (its key of what was put in on purpose, and its
story): the owner meets the odd days as a newcomer would, and `scripts/coffee-smoke.cjs` fails if a word of it reaches
`app/coffee/`. A late or repeated file is there with the time it arrived and the sender's own reason, as a person would
see it arrive.

## Checks

    node scripts/coffee-smoke.cjs      # the page at five windows, dark and light, scrollbars hidden and taking room; its acts
    node scripts/served.cjs            # opens coffee/index.html with the rest of the folder
