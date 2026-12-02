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
| `later()` | Each morning still to come: `{ id, at, when, kind: 'arrive', day, dayLabel, text, said, files, quiet: false }`; `said` is "Thu Oct 2’s files arrive · Fri Oct 3, 10:00" |
| `advance()` | The next morning (10:00 UTC a day later) and every file that arrived in between: `{ ok, happened, now, today, undoToken }`, or null at the end |
| `undo(token)` | Takes back the last act: a morning, or a file taken in |
| `on('change', fn)` | `start`, `advance`, `take`, `undo`, `actAs` |
| `who()`, `people()`, `actAs(id)` | One person, the Owner |
| `flows()`, `waiting()` | `[]`: no flow yet, nothing waits for a decision |

And the page's own:

| Call | What it gives |
|---|---|
| `arrived()` | The files that have arrived by the clock, in arrival order: `{ source, day, version, name, bytes, rows, exported, arrived, onTime, why, taken }` |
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

## What is not in app/, and why

The day files themselves (92 MB) stay out: `served.cjs` fetches every file of the folder and the docs deploy copies it
whole. So does everything that says what is odd where in the dataset (its key of what was put in on purpose, and its
story): the owner meets the odd days as a newcomer would, and `scripts/coffee-smoke.cjs` fails if a word of it reaches
`app/coffee/`. A late or repeated file is there with the time it arrived and the sender's own reason, as a person would
see it arrive.

## Checks

    node scripts/coffee-smoke.cjs      # the page at five windows, dark and light, scrollbars hidden and taking room; its acts
    node scripts/served.cjs            # opens coffee/index.html with the rest of the folder
