# three-jobs

A working prototype of the app by the engineer's job, and eleven walkthroughs of it. It is "what we want to build",
drawn on Larkspur's recorded February and March: not the app, and not part of the package or its tests. It answers
the owner's second request of 2026-11-29 ([BRIEF.md](BRIEF.md) has their words); the review it follows is
[docs/research/ui-three-jobs.md](../../docs/research/ui-three-jobs.md). [HANDOFF.md](HANDOFF.md) says where it stands.

## Open it

`app/index.html` is the whole prototype: plain HTML, CSS and JavaScript, no build step. Open the file, or serve the
folder (`npx serve tools/three-jobs/app`). On the site it is at
[stenhoor.github.io/smaltfl/three-jobs/](https://stenhoor.github.io/smaltfl/three-jobs/): the docs deploy copies `app/`
there as it is (`.github/workflows/docs.yml`) whenever `app/` changes on main. It is linked from no page of the site
and asks search engines not to list it: a design under review, on the demos' origin, keeping what it remembers under
`three-jobs:` keys of its own (the tries too). There it says what it is: the rail's own controls stand under
*Prototype · mock data*, and on a public address a line says so once, with the way to the working demo, until
someone answers *Got it*. The address's `#name` chooses the scenario, which sets "today":

| Address | Today | What you find |
|---|---|---|
| `#today-empty` (the default) | Wed Mar 27, 05:40 | Today is paused: Access reviews arrived empty |
| `#today-mislabel` | Mon Mar 11, 08:00 | Backups is held for its mix, not its count |
| `#today-shift` | Tue Mar 5, 08:25 | A planned migration moved the Logging file; a learned check holds the day |
| `#today-rule` | Fri Mar 22, 16:00 | Nothing is paused; the WAF band is to tighten from Mon Mar 25 |
| `#month-end` | Mon Apr 1, 08:00 | March is complete; one day still waits |
| `#new-catalogue`, `#new-files`, `#new-mismatch` | Tue Mar 26, 09:00 | A calm day, for building a new flow |

Its look is the third pass's ([process/overview-3.md](process/overview-3.md)): a blue dark, colour with jobs, and no
line between a day and its panel. `index.html?look=none#today-empty` opens the first look for comparison, and
`?look=<id>` any look or join that was tried on the way (`graphite`, `daylight`, `glass`, `instrument`, `editorial`,
`kiln`, `compose`, `join-beak`, `join-lens`, `join-chip`, `join-crest`, `join-tether`); [BUILD.md](BUILD.md) §6 says
how a look is built.

The fifth pass ([process/overview-5.md](process/overview-5.md)) took the docked panel off the overview: a day opens
in place, the story beside the file's column, which is drawn as pictures. Where the view is 1,960 px wide or more (a
2560 or 3440 window) the day is always open beside the whole month; at 1920 the month becomes a rail while a day is
open, on a laptop the day's week a strip on top, on a phone the day is the page. A day has an address:
`index.html#today-empty/day/2024-03-19/findings` opens Tue Mar 19 with Findings' column, `#today-empty/on/2024-03-26`
picks a day beside the month.

A second company starts from nothing beside Larkspur: `app/coffee/index.html` is Smalt Coffee & Tea, the company
[stenhoor/SampleDatasets](https://github.com/stenhoor/SampleDatasets) generates, on its first morning (Thu Oct 2 2025):
nothing taken in, no flow, its files waiting in a folder. Its overview is *Let's get started*: the folder as a picture
(a row a source, a column a day), one file opened as a picture of its shape, and one button, *Take it in*. *Next* at
the rail's foot brings the next morning's files. The menu at the rail's top left goes from one company to the other.
It is built up with the owner a screen at a time ([COFFEE.md](COFFEE.md) says what it is made of,
[process/coffee-1.md](process/coffee-1.md) how it began); on the site it is at `/three-jobs/coffee/`.

The fourth pass ([process/overview-4.md](process/overview-4.md)) put pictures first on the overview and added
themes. `index.html?palette=verdigris` (or `walnut`, `pewter`; Cobalt is the default) opens a theme, each with its own
action colour, selection and data ink; `?accent=brand` puts the brand's smalt and cerulean back over a theme's ground;
`?contrast=high` the high-contrast setting over any theme; all three are also in the user menu and `Ctrl K`, and kept
in the browser. `?try=<id>[,<id>]` opens a version of one part of the overview that was tried (`app/tries/`, its
README; the ones chosen or dropped are in `process/tries/overview-4/`), and `?sources=N&off=K` is the stress picture:
every calendar cell as N files, K of them off on a day that had something off. In a short window the panel's sections
take a compact form in turn (the day's time line, then Why, then What waits), then the panel a tight form, before its
middle scrolls. What waits names the published product's held tables, marks the ones the dashboard reads and says
what the dashboard shows meanwhile; *All marks* at the end of the calendar's key opens every mark the page draws.
The page was judged three times by five lenses in this pass (5 to 7 of 10, then 7 to 7.5, then 7.5 to 8.5).

Decisions change what the pages show from then on, with Undo. *Demo* at the foot of the rail switches the scenario and
moves time on to the next thing the record holds. `Ctrl K` searches or asks; `D` decides the day that waits; `N`
starts a new flow; `T` changes light and dark; `?` lists the keys. `app/gallery.html`, `app/charts.html` and
`app/icons.html` show every shared control, drawing and icon.

## What is where

| | |
|---|---|
| [BRIEF.md](BRIEF.md) | What was asked, the fixed rules, the eleven journeys, how it is judged |
| [DIRECTION.md](DIRECTION.md) | The look: four directions were built and judged (`process/`); this is the combination, and it binds |
| [DATA.md](DATA.md), `scripts/make-data.mjs` | The data (`app/js/data.js`): the tour's recorded two months, checked against the record |
| [STATE.md](STATE.md) | The runtime (`App`, `app/js/core.js`) and every fact (`State`, `app/js/state.js`): scenarios, selectors, acts; §6 lists what the record cannot support, which is acted and marked *Illustration* on screen |
| [BUILD.md](BUILD.md), [KIT.md](KIT.md), [CHARTS.md](CHARTS.md), [SHELL.md](SHELL.md) | Whose file is whose, the shared controls, the shared drawings, the frame |
| [COFFEE.md](COFFEE.md), `coffee.json`, `scripts/make-coffee.mjs`, `app/coffee/` | The second company: its page, state and views (`app/coffee/`), and its data: the generator pinned in `coffee.json` (repository, commit, tier, seed), from which `make-coffee.mjs` writes the folder's files as they arrive (`waiting.js`) and each file's shape counted from the whole file (`files/`). What the generator puts in on purpose stays out of `app/` |
| `scripts/journeys/` | One walkthrough a journey (`a1` to `c4`), on the video kit below |
| `site/`, `scripts/captions.cjs`, `scripts/site-shots.cjs`, `scripts/annotate.cjs`, `scripts/tried-shots.cjs`, `scripts/site.cjs` | The page that presents the prototype and its videos, and what builds it (captions from the scripts, pictures from the prototype, then the page with the videos in `out/site/`). The passes told in pictures (the fourth and fifth on the overview, the coffee company's first) are retaken with `node scripts/site-shots.cjs --only ov4`, `--only ov5` or `--only coffee` (numbered callouts named by selectors; a callout that finds nothing fails the run), then `node scripts/site.cjs`; `site/before/` and `site/tried/` keep what cannot be taken again |
| `process/` | The design record: the four directions with their screenshots, the judges' verdicts, the briefs the pieces were built from; a file a pass on a page (`overview-2.md` its layout, `overview-3.md` its look, `overview-4.md` its pictures and themes, `overview-5.md` its day opened in place); `looks/night/` the sources of the look in force |

Check it with `node scripts/state-test.cjs` (the eleven journeys and 26 regressions in the engine),
`node scripts/core-smoke.cjs`, and `node scripts/smoke.cjs` (every scenario, view and size: no errors, nothing past
the window's edge, type sizes and weights within the system, at most 45 words to read in the calendar's cells, and, in a browser
whose scrollbars take room as a Windows browser's do, the overview's panel coming to rest on every day; 292 cases, none
expected to fail; `SMOKE_SCROLLBARS=real` runs them all with such scrollbars). `node scripts/served.cjs` walks it as the site serves it: copied under
`/smaltfl/three-jobs/` and served over HTTP, every scenario, view, look and try, every file answering, nothing asked
outside its own folder, nothing kept in the browser outside its own keys, and the line it says once on a public
address. `node scripts/walk.cjs` drives the page and takes screenshots with measures (words,
`cellWords`, `cellNames`, sentences); `node scripts/try-shots.cjs none OUT` takes the overview's standard pictures
(`--palette`, `--sources N --off K`, `--only`); `node process/looks/night/palettes.cjs` checks the themes.
The coffee company's page has its own: `node scripts/coffee-smoke.cjs` (61 cases: every size, its acts, the folder over
a fortnight of mornings, the keyboard, the phone), `node scripts/coffee-search-smoke.cjs` (20) and
`node scripts/make-coffee.mjs --data DIR --check` (`app/coffee/` is what the pin makes).

## Walkthrough videos

A walkthrough is a short script that drives the prototype the way a person would, while an overlay tells the story:
a caption with its step number, a chapter label, a pointer, a ring on what is pointed at, the key that was pressed,
title cards. `scripts/vxkit.cjs` is the kit. It serves `app/`, opens `index.html#<scenario>`, records the page, and
writes three files: `<name>.mp4`, `<name>.jpg` (a poster) and `<name>-sheet.png` (a contact sheet, one frame every
3 seconds with its time above it). It does not edit or depend on the explorer's kit.

It needs Node with Playwright and Chromium (`require('playwright')`), and ffmpeg with ffprobe. The page's fonts come
from Google Fonts, so the machine has to reach them; where a page declares no Geist, the kit loads it for the captions.

### Writing one

One file a journey ([BRIEF.md](BRIEF.md) §7), in `scripts/journeys/`, named for it (`b1.cjs`): the eleven there are
the examples to copy from. A twelfth, `d1.cjs`, is the second company's first morning: it opens the coffee page with
the session's `page: 'coffee/index.html'`. The shape, with made-up selectors:

```js
// B1, quick: today is paused, one line says why, Decide, keep the last good day.
const path = require('node:path');
const { session } = require('../vxkit.cjs');
(async () => {
  const app = process.argv[2] || path.join(__dirname, '../../app'), out = process.argv[3] || path.join(__dirname, '../../out');
  const v = await session(app, { name: 'b1-quick', scenario: 'today-empty' });
  await v.chapter('B1 · Quick');
  await v.title('A problem, fixed in one tap', 'A file arrives empty · readers keep the last good day');
  await v.say('Today is paused. One line says why.', 1); await v.ring('.answer'); await v.wait(2600);
  await v.say('Decide what readers see.', 2); await v.tap('#decide'); await v.p.waitForSelector('.panel.open');
  await v.say('The recommended choice is chosen already. Say who decides.', 3); await v.typeIn('#who', 'Alex Kim');
  await v.tap('#confirm');
  await v.say('Decided, and on the record: who, when and why.', 4); await v.ring('.receipt'); await v.wait(3000);
  await v.title('Decided', 'Readers keep Tue Mar 26 until a corrected file arrives', { stay: true });
  const r = await v.finish(out);
  console.log(r.mp4, r.mb, 'MB', r.seconds, 's', 'steady', r.steady, r.errs.length ? 'ERRORS ' + r.errs.join(' | ') : 'no page errors');
})().catch((e) => { console.error(e); process.exit(1); });
```

`session(root, { name, scenario, w = 1440, h = 900, scheme = 'light' })` returns the helpers. A selector is a
Playwright selector or a locator; a helper waits up to ten seconds for its element (`timeout`) and brings it into view
with a smooth scroll first.

| Helper | What it does |
|---|---|
| `wait(ms)` | Wait. A caption needs about a second for every four words, and never less than two. |
| `say(text, n)` | The caption, a dark pill at the bottom centre, with step `n` in a smalt circle. `say('')` takes it away. |
| `chapter(text, { at })` | A small label that stays at the top left, such as `B2 · Detailed`: the part before the dot becomes a tag. It covers what is under it: `at: 'bl'` (or `chapterAt` on the session) moves it to the bottom left, `'tr'` and `'br'` to the right. |
| `ring(sel, pad)`, `unring()` | A 2 px smalt ring with a soft glow on an element, the rest of the page dimmed a little. It follows the element while the page scrolls, moves it or re-renders it. |
| `glide(sel, { dx, dy })` | Move the pointer there, eased, one real mouse move a frame, so the page's own hover states answer on the way. |
| `hover(sel, { after })` | Glide, and stay long enough for a hover card. |
| `tap(sel, { ring, pad, hold, after })` | Ring, hold, glide, ripple, click, unring. `ring: false` leaves the ring as it is. |
| `typeIn(sel, text)`, `type(text)` | Tap a field and type at a human pace, the same pauses every run; `type` goes to whatever has the focus (a command bar that Ctrl K opened). |
| `press(key, { times, gap, after })` | Press `'Control+k'`, `'ArrowDown'`, `'Enter'`, `'Escape'`. The key shows as keycaps beside the caption for a moment. |
| `scrollTo(sel, { block })` | Scroll an element to the middle of the window, smoothly, and wait until the page is still. |
| `pick(sel, value)` | Choose an option of a `select`. |
| `title(text, sub, { ms, during, stay })` | A title card on near-black, the chapter above it. As the script's first act the video opens on it; `stay: true` leaves it up, for a video that ends on it; `during` is a function run while the card hides the page. |
| `go(scenario, { reload })` | Change the address's `#name`; with `reload` the page starts again on it. The reload is cut from the video, and the caption, chapter, pointer and any title card come back as they were. To change the day unseen, do it under a card: `title('Two days later', 'Wed Mar 13', { during: () => v.go('today-mislabel-13', { reload: true }) })`. |
| `poster()` | Take the poster from this moment. Otherwise it is the first caption, once its ring has arrived. |
| `finish(outDir)` | Stop, encode, and return `{ mp4, poster, sheet, mb, seconds, fps, frames, steady, errs }`. |
| `p`, `base`, `errs` | The Playwright page, the server's address, and the page's errors so far (uncaught errors, and files the folder did not have). |
| `loc(sel)`, `box(sel)`, `close()` | The locator a helper would use; its box once it is in view and still; and the browser and server shut with no video written, for a script that gives up. |

The overlay never takes a pointer event and sits above everything, the page's own dialogs and popovers included (it
is in the browser's top layer). It is a child of `<html>`, not of `<body>`, so a page that renders its whole body again
keeps it. In the dark scheme (`scheme: 'dark'`, which sets `prefers-color-scheme`) the ring and the pointer take the
page's lighter smalt. A phone is `w: 390, h: 844`: the caption wraps and the key hint sits above it. The page runs in
English and in UTC on every machine (`locale`, `timezone`), and may use the clipboard, so "Copy link" works.

### Running one

```sh
node tools/three-jobs/scripts/journeys/b1.cjs [APP] [OUT]      # the video goes to tools/three-jobs/out/, which git ignores
```

| Environment | |
|---|---|
| `VX_SNAP=DIR` | Also saves every captioned step in `DIR/<name>/`: `NN.html`, the page as static, editable HTML (scripts and overlay out, the folder's stylesheets inlined, form state and scroll kept), `NN.png`, a screenshot without the overlay, and `captions.tsv`. Each step takes half a second longer; the moment the overlay is hidden is cut from the video. |
| `VX_NOVIDEO=1` | Records nothing: a dry run of the script, or snapshots alone. |
| `VX_FPS=30`, `VX_CRF=20` | 30 frames a second in place of 60; x264's quality in place of 18 (lower is better and larger). |
| `VX_KEEP=1` | Keeps the frames (`vx-<name>/` in the system's temporary folder, with `frames.tsv`: which frame is on which tick). |

Read the contact sheet before watching the video: is the caption there, is the ring on the right thing, does a step
stall. `node tools/three-jobs/scripts/sheet.cjs IN.mp4 OUT.png [everySeconds=3] [tileWidth=640] [across=4]` makes a
denser one (`… 1 480 6` for a frame a second). Then two numbers from `finish`: `errs` should be empty, and `steady`
near 1. It is the share of moving frames that came on time; a busy machine drops frames, so record one walkthrough at
a time and again if it falls under about 0.95.

### How it records

Playwright's own `recordVideo` re-encodes to VP8 at one megabit a second: text goes soft whenever something moves, and
stays a little soft after. Asking it for a double-size video with a device scale of two gives the same picture in a
corner of a grey frame, since a screencast frame is the viewport in CSS pixels whatever the scale. So the kit takes the
browser's screencast itself, as lossless PNG frames: one for every frame the page draws, 60 a second while something
moves and none while nothing does. Each frame is put on a whole tick of the video's clock, and ffmpeg is fed every
tick's frame once, to H.264 (`libx264`, `-preset slow -crf 18`, `yuv420p`, BT.709 and said so, `+faststart`, no
audio). The frames of the video are then the frames the browser drew, one for one. A list of images with durations
looks cheaper and is not exact: ffmpeg reads an image's time in twenty-fifths of a second, and motion comes out
juddering.

A video is as large as its viewport, 1440 by 900 unless the session says otherwise. At a walkthrough's pace it comes
to 3 to 4 MB a minute (nearer 6 where the pointer never rests). The frames wait in the temporary folder until the
encode, about 200 KB each: allow a gigabyte for a three-minute walkthrough. The encode takes about as long as the
video.
