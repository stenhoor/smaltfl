# three-jobs

## Walkthrough videos

A walkthrough is a short script that drives the prototype the way a person would, while an overlay tells the story:
a caption with its step number, a chapter label, a pointer, a ring on what is pointed at, the key that was pressed,
title cards. `scripts/vxkit.cjs` is the kit. It serves `app/`, opens `index.html#<scenario>`, records the page, and
writes three files: `<name>.mp4`, `<name>.jpg` (a poster) and `<name>-sheet.png` (a contact sheet, one frame every
3 seconds with its time above it). It does not edit or depend on the explorer's kit.

It needs Node with Playwright and Chromium (`require('playwright')`), and ffmpeg with ffprobe. The page's fonts come
from Google Fonts, so the machine has to reach them; where a page declares no Geist, the kit loads it for the captions.

### Writing one

One file a journey ([BRIEF.md](BRIEF.md) §7), in `scripts/`, named for it (`b1_quick.cjs`). The selectors are the
prototype's own; the ones below are made up.

```js
// B1, quick: today is paused, one line says why, Decide, keep the last good day.
const path = require('node:path');
const { session } = require('./vxkit.cjs');
(async () => {
  const app = process.argv[2] || path.join(__dirname, '../app'), out = process.argv[3] || path.join(__dirname, '../out');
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
node tools/three-jobs/scripts/b1_quick.cjs [APP] [OUT]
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
