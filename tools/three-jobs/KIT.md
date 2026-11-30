# The kit: every shared control and surface

`app/css/kit.css` and `app/js/kit.js` (`window.Kit`). See each part in each state in `app/gallery.html` (light, dark,
390 px); its script is where to copy a call from (the pictures in its slots are the Charts' own, as yours will be).
Loads after `tokens.css`; the script after `icons.js` and `core.js`.

## How to use it

- **A function returns an element** (built with `App.h`): `App.add(host, Kit.button('Decide', { kind: 'primary' }))`.
  `Kit.tip` and `Kit.hovercard` attach to an element that exists; `Kit.menu` and `Kit.popover` open at once.
- **A part that is only a look needs no function**, just its classes (a card, a well, a chip, the type roles).
- **A control with a value** keeps it in `el.value` (read it, or set it: setting never calls `onChange`).
  `onChange(value)` hears the person. `el.input` is the real `<input>`, `<select>` or `<button>` inside.
- **`act: 'name'`** on any control writes `data-act="name"` for the walkthroughs. The kit writes these itself:
  `[data-act=close]` (the X of a sheet and of a panel), `[data-act=back]` (the back line), `[data-act=copy]`,
  `[data-act=retry]`, `[data-act=drop]`, `[data-tab=ID]`, `[data-seg=ID]`, `[data-choice=ID]`, `[data-item=ID]` (a row
  of an open menu), `[data-step=ID]`. Quote an id that holds a colon: `[data-choice="fill:2024-03-26"]`.
  Two controls on screen with one `data-act` (a panel's Decide under a sheet's): scope the selector (`.k-sheet …`).
- **States are attributes:** `aria-pressed`, `aria-checked`, `aria-selected`, `aria-expanded`, `aria-busy`,
  `aria-disabled`, `disabled`, `data-tone`, `data-size`. A pointer state has a class twin for a still picture:
  `.is-hover`, `.is-active`, `.is-focus`.
- **Names:** bare for what BUILD.md fixes (`.btn`, `.link`, `kbd`, `.keys`, `.num`, `.mono`, `.sr`, `.stack`, `.row`,
  `.cluster`, `.grid`, `.spacer`, core's `.toast`); `.t-…` for type; `.k-…` for the rest. Never restyle a `.k-` class
  from a view's stylesheet: wrap it in your own element, or report what is missing.
- **Everything takes the width it is given.** A table, a file, the choices, a pair, the steps and a sheet's inside
  never push their parent wider (they scroll or fold inside themselves), so they need a parent that has a width: a
  block, a grid cell, `flex: 1`. In a shrink-to-fit place (an inline-flex, `flex: none`) they collapse.
- **`--k-ground`** is the ground a part stands on, for what must be opaque (a table's sticky head). `.k-card`,
  `.k-well`, `.k-float`, the sheet and the panel set it; on a ground of your own write `style="--k-ground: var(--bg)"`.
- **Tone** (DIRECTION §5): rose (`bad`) only on what waits now; amber (`warn`) on a glyph alone; a decision in ink;
  green (`ok`) only at the moment something is confirmed; the action blue only on actions. State's `tone` is a hint
  about the day, not the look: pass keys to `Kit.state`, and `now: false` for history.
- **Keyboard and screen readers are built in** (roles, roving focus, arrow keys, Esc, focus returned). An icon-only
  control needs a name: `Kit.button(…, { iconOnly: true })` takes its label; elsewhere write `aria-label`.
- **A finger gets larger targets, by itself** (`pointer: coarse`): buttons, inputs, a segmented control and the number
  box 36 px, small ones 30, a menu's row 40, a list's row 44. Leave room for it: never fix a control's height.

## 1. Type

| Class | Is | For |
|---|---|---|
| `.t-headline` (`Kit.headline(answer, cause, { tag })`) | 32/600 (24 on a phone); `<b>` in ink, `<span>` muted | The landing answer in two tones, once a screen |
| `.t-page` | 24/600, −0.02em | A page's or a day's title |
| `.t-section` | 15/600 | A section's title (`Kit.head` draws one) |
| `.t-lead` | 15/400, ink-2 | The one line under a headline |
| `.t-body` · `.t-small` | 13/400 · 12 | Running text · a caption |
| `.t-label` | 12/500, muted | The label over a figure or a field |
| `.t-fig` (+ `.t-fig-24`, `.t-fig-20`) | 32, 24 or 20 / 600, tabular, −0.02em | A figure |
| `.mono` · `.num` | Geist Mono · tabular figures | Identifiers, paths, times · any number that can change |
| `.t-ink` `.t-2` `.t-muted` | the three text colours | |

```js
Kit.headline('Today is paused.', v.cause.human + '.')      // <h1 class="t-headline"><b>…</b> <span>…</span></h1>
h('p.t-lead', null, v.readersSaid)
h('span.t-fig.t-fig-24.num', null, fmt.n(file.rows))
```

## 2. Buttons

`Kit.button(label, { kind, icon, iconEnd, keys, sm, iconOnly, act, onClick, wait, disabled, pressed, autofocus, tip })`
makes `button.btn.btn-<kind>` holding an icon, `<span>` label, `<kbd>`.

| Option | Does |
|---|---|
| `kind` | `'primary'` (filled: **one a screen**, some screens none), `'line'` (default), `'ghost'` (quiet: bars, rows) |
| `icon`, `iconEnd`, `keys` | A leading icon; a trailing one; a key hint inside the control (`'D'`, `'Ctrl K'`) |
| `sm` · `iconOnly` | 26 px (`.btn-sm`; a button is 32) · the icon alone (`.btn-icon`): the label becomes its name and its tooltip |
| `pressed: true or false` | A button that stays on (`aria-pressed`); you flip it |
| `wait: true` | Where `onClick` returns a promise the button is busy until it settles. `Kit.busy(button, on)` by hand |
| `disabled`, `autofocus` | `autofocus` is what a sheet focuses when it opens |

States: hover, pressed (`:active`), `:focus-visible`, `disabled`, `aria-busy` (a spinner takes the icon's place, or
covers the label), `aria-pressed`, `aria-expanded` (its menu is open). `Kit.will(text, strong)` is `span.k-will`, the
line beside a primary button saying what it will do. In markup: `<button class="btn btn-line btn-sm">`.

```js
Kit.button('Decide', { kind: 'primary', keys: 'D', act: 'decide', onClick: () => { App.openSheet('decide', { date }); } })
Kit.will('Recommended:', 'keep Tue 26')
Kit.button('Replay the day', { kind: 'ghost', icon: 'play', iconOnly: true, keys: 'R', onClick: replay })
```

## 3. Links

| Call | Makes | For |
|---|---|---|
| `Kit.link(text, { href, onClick, arrow, inline, icon, act })` | `a.link` or `button.link` | Two to four words. `arrow: true` it goes on, `'out'` it leaves the view. `inline: true` (`.link-in`) inside a sentence: underlined |
| `Kit.back(label, { onClick, keys })` | `button.k-back` | The way back: "‹ March  Esc". `keys: false` for none |
| `Kit.keys('Ctrl K')` | `kbd`, or `span.keys > kbd…` | Keys as pressed. `Enter`, `Up`, `Down`, `Left`, `Right` draw as arrows |

## 4. Segmented control · 5. Tabs · 6. Choice rows

| Call | Makes | Notes |
|---|---|---|
| `Kit.segmented({ options: [{ id, label, icon, title }], value, onChange, label, size })` | `div.k-seg[role=radiogroup] > button[role=radio][data-seg]` | Two or three ways to see one thing. The thumb slides. `size: 'sm'`. Icon only: give `title` |
| `Kit.tabs({ tabs: [{ id, label, count, icon, disabled }], value, onChange, label })` | `div.k-tabs[role=tablist] > button.k-tab[data-tab]` | The line slides. It scrolls sideways when there is no room. You swap what is under it (`Kit.swap`), or let `Kit.panel` |
| `Kit.choices({ options, value, onChange, label })` | `div.k-choices[role=radiogroup] > div.k-choice[role=radio][data-choice]` | A decision's rows. An option: `{ id, title, hint, figure, unit, consequence, picture, recommended, disabled }` |

Choices: the recommended one is moved first and takes a neutral "Recommended" chip; the chosen row has the action
wash and a filled radio; `figure` is right-aligned and tabular with a quiet `unit`; `consequence` is the line under
the title; `picture` is an element at the right (`Charts.seven`; under the figure in less than 380 px of room);
`disabled: true` with a `hint` saying whose it is ("Owner only") for a choice this person may not make; a `figure` of
`null` or `''` draws none. **Give each option an id of its own**: State offers two fills on one day (`choice: 'fill'`
twice), told apart by `from`. `onChange(id, option)` hands back the option you gave, with whatever else you put on
it. Arrows move and choose in all three.

```js
Kit.segmented({ options: [{ id: 'calendar', label: 'Calendar' }, { id: 'timeline', label: 'Timeline' }], value: mode, label: 'Month as', onChange: (m) => App.go('overview', { mode: m }, { replace: true }) })
Kit.tabs({ tabs: [{ id: 'summary', label: 'Summary' }, { id: 'checks', label: 'Checks', count: 17 }], value: 'summary', onChange: show })
Kit.choices({ label: 'What readers get', value: 'keep', onChange: (id, o) => pick(o.choice), options: day.choices.map((c) => ({ id: c.choice + (c.from ? ':' + c.from : ''), choice: c, title: c.label, recommended: c.recommended, figure: fmt.n(c.rows), unit: c.noun, consequence: c.said, disabled: !c.may })) })
```

## 7. Fields

| Call | Makes | Notes |
|---|---|---|
| `Kit.field({ label, note, hint, error, control })` | `div.k-field > label.k-label + control + .k-hint or .k-err` | Wires the label and the hint to the control. `field.setError(text or null)` |
| `Kit.input({ value, placeholder, onInput, onChange, onEnter, icon, keys, type, disabled, invalid, label, autofocus })` | `input.k-input` (in `span.k-input-wrap` with an icon or keys) | `label` is its `aria-label` where no field names it |
| `Kit.textarea({ value, placeholder, rows, maxRows, onInput })` | `textarea.k-textarea` | "Why, for the record". Grows to `maxRows` (8) |
| `Kit.number({ value, min, max, step, unit, marks, onChange, label })` | `div.k-number`: a number box with its unit, a slider beside | For a band's limit. `onChange` hears every move. `marks: [{ value, label }]` where it stood: a tick under the track, its words centred on it (kept inside the track at either end) |
| `Kit.select({ options: [{ value, label }], value, onChange, label })` | `span.k-select > select` | The system's own list |
| `Kit.switch({ checked, onChange, label, hint, disabled })` | `button.k-switch[role=switch]`, in `label.k-toggle` with words | Without `label` give `ariaLabel` |
| `Kit.checkbox({ checked, onChange, label, hint, indeterminate, disabled })` | `label.k-toggle.k-check > input` | |
| `Kit.menu(anchor, items, { placement, label, onClose })` | `div.k-pop.k-menu[role=menu]`, opened now | Returns `{ el, close }`; a second press on the anchor closes it |
| `Kit.menuButton(label, items, { kind, icon, iconOnly, placement })` | A `.btn` with a chevron that opens the menu | `items` may be a function |

A menu's item: `{ id, label, icon, sub, hint, keys, checked, disabled, act, onSelect }` (`onSelect` returning `false`
keeps it open); `'-'` a separator; `{ head: 'Flows' }` a heading. `checked: true or false` makes it one of a set.
Arrows, Home, End and a letter move; Enter chooses; Esc, Tab and a press outside close and give the focus back. An
`onSelect` that opens a sheet or moves the page should wait a tick (`setTimeout(fn, 0)`), so the focus lands first.

```js
const reason = Kit.field({ label: 'Why, for the record', note: 'optional', control: Kit.textarea({ rows: 2 }) });
Kit.field({ label: 'Hold a day above', control: Kit.number({ value: 15, min: 0, max: 30, step: 0.5, unit: '%', marks: [{ value: 15, label: 'now 15%' }], onChange: (v) => tried(State.tryRule({ file, rule, value: v / 100 })) }) })
Kit.menuButton('Share', [{ label: 'As text', icon: 'file-text', keys: 'T', onSelect: copyText }, '-', { label: 'Open the audit log', icon: 'scroll-text', disabled: true }], { icon: 'send' })
```

## 8. Chips and states

| Call | Makes | Notes |
|---|---|---|
| `Kit.state(key, { thing, word, how, size, bare, now, wash })` | `span.k-state[data-state][data-tone]`: a glyph and its word | See below |
| `Kit.state.day(day, opts)` · `Kit.state.thing(thing, opts)` | The same, from one of State's days · files, flows, steps, outputs, checks | Takes its `word`, and a decided day's `how` |
| `Kit.waits(n, names, { text, title, noun, quiet })` | `button.k-waits`: ⧗ and a count | The names open on hover, focus or a tap. `text`: words after the count ("of 40 wait"). `quiet`: it no longer waits |
| `Kit.illustration(why)` | `span.k-illus` | On every part carrying `illustration: true`; its `why` on hover or focus |
| `Kit.chip(text, { kind, icon, count, onClick, pressed })` | `span.k-chip` (+ `.k-chip-ink`, `-line`, `-mono`) | Neutral. `kind: 'ink'` is "Recommended". With `onClick` a filter that stays pressed |
| `Kit.count(n)` · `Kit.avatar(name, { size })` · `Kit.tile(icon, { size, tone })` | `.k-count` · `.k-avatar` (initials, 24 px; `sm` 18 px, one initial) · `.k-tile` (a type mark: `lg` 32, `xl` 40) | |

`Kit.state` keys. A day's outcome: `normal`, `unusual`, `waiting` (reads **Paused**), `decided` (with `how`: "As is",
"Filled", "New level", "Corrected", "Restated", or the key), `kept` (**Not published**), `unjudged`, `failed`,
`toCome`, `notArrived`. With `thing: true`, a thing's state: `fine`, `unusual`, `held`, `waiting` (**Waits**, the
hourglass), `kept`, `notJudged`, `refused`, `published`, `passed`, `filled`, `waited`, `toCome`, `notArrived`.
Only `waiting` and `held` take the rose wash, and only while rose (never with `now: false` or another `tone`);
`unusual` an amber glyph; `decided` ink; the rest are quiet.
`size: 'sm' | 'lg'`; `bare: true` the glyph alone (its word for a screen reader and as a tooltip); `tone: 'ok'` a
green glyph, only at the moment something is confirmed;
**`now: false` for anything that is history** (ink, no wash); `wash: false` rose words with no ground; `word`
overrides the word (a count: `Kit.state('waiting', { size: 'sm', word: '1' })`).

```js
Kit.state.day(day)                                   // ‖ Paused · ☑ Decided · Filled · △ Unusual
Kit.state.thing(file, { now: day.outcome === 'waiting' })
Kit.waits(v.waits.n, State.day().waited.outputs.map((o) => o.name), { text: 'of ' + v.waits.of + ' wait' })
```

## 9. Surfaces

| Markup or call | Is |
|---|---|
| `.k-card` | Raised one step: `--raise` on `--raise-bg`, radius 10, padding 16. As `<a>` or `<button>` (or with `.k-card-go`) it lifts on hover; `aria-pressed`, `aria-current` or `aria-selected="true"` rings it in ink (the ring stays while it lifts). `.k-card-flush` has no padding |
| `.k-well` | Sunk one step: for a quiet aside, an empty state, a sample |
| `.k-float` | The floating surface (`--float`, radius 14) for what is not in a frame host: the command bar, a tool bar on a canvas |
| `Kit.head(title, { count, sub, action, size, tag })` | `div.k-head`: a section's title, a count, a quiet line, actions at the end. `size: 'sm'` a small muted label |
| `.k-sec` | A part of a panel or a sheet: a head, then content; a hairline between two |
| `Kit.row({ icon, mark, title, sub, end, chevron, current, selected, onClick, href, dense, disabled })` in `div.k-list` | `.k-row`: a list's row: a mark, a name with a quieter line under it, something at its end (a figure, a state, a strip). A button with `onClick`, a link with `href`; `current` is the one on show; `dense` 28 px one-liners |
| `Kit.meta([…])` | `p.k-meta`: small facts with a dot between ("Evidence feeds · arrived 05:25") |
| `Kit.fold(summary, content, { open, onToggle })` | `details.k-fold`: more, on demand, in place; closed, it is not on the screen nor in the count of words |
| `hr.k-hr` · `span.k-vr` | A hairline across · upright |
| `Kit.defs([[label, value, { mono }], …])` | `dl.k-defs`: the label left, the value right |
| `Kit.stat({ label, value, unit, change, since, direction, spark, mark, size })` | `div.k-stat`: label, figure (`sm` 20, `md` 24, `lg` 32), the change with an arrow and since when, a slot for a spark line (`spark`: an element, 120 px), `mark` an element after the label |
| `Kit.quote(text, { who, when })` | `figure.k-quote`: someone's reason in their words, verbatim |
| `Kit.facts([{ icon, text, tone }])` | `ul.k-facts`: an icon and a line each; `text` may be elements; `tone` colours the icon |

Never a border, a shadow and a tinted fill on one thing, and never a card in a card: group by space, then a hairline.

```js
h('div.k-card', null, Kit.stat({ label: k.label, value: k.said, unit: 'of ' + k.of, change: k.change, since: 'since ' + k.sinceLabel, spark: Charts.spark(k.series) }))
Kit.head('Needed a decision', { count: 6, action: Kit.link('Audit log', { arrow: true, onClick: () => App.go('audit') }) })
Kit.quote(step.why, { who: step.who.name, when: step.when })
```

## 10. Overlays

| Call | Does | Options |
|---|---|---|
| `Kit.tip(el, text, { keys, placement, delay, within })` | A tooltip: 12 px on an inverse surface, after 400 ms of hover, at once on keyboard focus | `text` may be a function of the anchor. Returns the function that removes it |
| `Kit.hovercard(anchor, render, { placement, width, delay, gap, within, class })` | A small story on the floating surface, with a caret. Stays while the pointer is inside it, flips to stay in the window, one at a time | `render(card, anchor)` returns what goes in, or nothing for no card. Returns `{ open, pin, close, off }` |
| `Kit.popover(anchor, render, { title, label, placement, width })` | The same surface opened by a press, with room for controls. The focus goes in and comes back | `render(el, close)`. Returns `{ el, close }`; a second press closes |
| `Kit.sheet({ title, sub, icon, body, foot, close, size })` | The inside of a sheet: head, a scrolling body with soft edges, a foot that stays | `size: 'wide'` (880 px) or `'narrow'` (400). `el.body` scrolls. No `close`: no X |
| `Kit.panel({ over, overIcon, icon, title, state, sub, tabs, body, foot, actions, close })` | The inside of the panel: a small line over the title, the title with a tile and its state, tabs, body, foot | `tabs`: `Kit.tabs`' options; `body`: elements, or `(tabId) => elements` drawn again on each change |
| `Kit.toast(text, { tone, undo, ms })` | `App.toast` with a tone (`'ok'` by default: a check; `'plain'`, `'bad'`) and the bar timed to `ms` | |
| `Kit.dismiss()` | Closes whatever floats | |

- `within: 'selector'` makes one call serve every matching element inside `el` (a strip's ticks, a calendar's days):
  `Kit.tip(strip, (tick) => tick.dataset.name, { within: '[data-name]' })`. Anchors may be SVG.
- A hover card's parts: `.k-hc-top` (a line: the day left, its state right), `.k-hc-title`, `.k-hc-pic` (the picture
  first), `.k-hc-text`, `.k-hc-foot` (who, how long, a key). `pin()` opens it until a press elsewhere (a tap).
- What floats lands above whatever its anchor is in (a menu inside a sheet). Esc closes the topmost first; a tooltip
  and a pointer-opened card never swallow Esc.
- **The frame gives the sheet and the panel their surface and place** (SHELL.md); these two draw none. In a narrow
  sheet the foot's `Kit.will` takes a line of its own and the primary button the rest. Put `h('span.spacer')`
  between what sits left and right in a foot. `.k-scrim` is a scrim for an overlay of your own.
- **In a body, the kit's blocks stand 16 px apart by themselves** (`body: [choices, reason]`; a popover's too): a
  margin or a layout of your own takes its place. Parts with a small head and a hairline between: `.k-sec`.
- `Kit.panel` with `tabs` makes its body the chosen tab's `tabpanel`; a tab's id is on the button (`el.tabs`).

```js
App.sheet('decide', { render(el, params, close) { App.put(el, Kit.sheet({ title: 'Decide ' + day.label, sub: v.cause.human,
  body: [choices, reason], foot: [Kit.will('Recommended:', 'keep Tue 26'), h('span.spacer'), cancel, decide], close })); } });
App.panel('file', { render(el, s) { App.put(el, Kit.panel({ over: file.flowName, overIcon: 's-flow', icon: 's-file', title: file.name,
  state: Kit.state.thing(file), tabs: { tabs, value: s.tab || 'summary' }, body: (tab) => parts[tab](), foot: [why, decide], close: App.closePanel })); } });
Kit.hovercard(cell, () => [h('div.k-hc-top', null, day.label, Kit.state.day(day, { size: 'sm' })), h('div.k-hc-title', null, day.cause.human), h('div.k-hc-pic', null, picture)])
```

## 11. Data

| Call | Makes | Notes |
|---|---|---|
| `Kit.table({ columns, rows, mark, caption, more, height, mono, onRow, empty })` | `div.k-table-wrap > .k-table-cap + .k-table-scroll > table.k-table + .k-table-more` | A sticky head, 30 px rows, row hover |
| `Kit.pair(left, right)` | `div.k-pair`: two tables side by side from 560 px of room, stacked below | Pointing at a row lights the same row of the other |
| `Kit.timeline(steps, { dense })` | `ol.k-timeline`: the time, a glyph, what happened, who and why | A step not happened yet is hollow |

- A column: `{ key, title, align, mono, width, lead, render(value, row) }`, or just a title where rows are lists
  (State's `sample.columns` and `sample.rows` as they are). A column of numbers aligns right by itself.
- `mark(row, column, value, index)` returns `'changed'` (bold on a tint with a bar), `'bad'` (rose, bold, dotted
  underline: only while it waits), `'gone'` (struck) or nothing; a screen reader hears the word.
- `caption`: text or elements (a name, then a state chip at the right); `more`: the line under it ("The first 8 of
  1,486"); `height`: px before it scrolls; `mono: true` for raw rows; `onRow(row, i)` makes rows open something.
- A step: `{ time, day, icon, title, text, why, who, when, pic, tone, pending, open }`. `why` is drawn as their
  words; `tone`: `'bad'` only while it waits, `'ok'` at the moment it is published, `'ink'`; `pending: true` hollow;
  `open: true` the line below it is dashed (it still waits).

```js
Kit.table({ columns: s.columns, rows: s.rows, mono: true, caption: day.label, more: 'The first ' + s.rows.length + ' of ' + fmt.n(s.total), mark: (row, c, v, i) => (again.rows[i][c.key] !== v ? 'changed' : null) })
Kit.pair(Kit.table({ … caption: 'Tue Mar 26' }), Kit.table({ … caption: [h('b', null, 'Wed Mar 27'), Kit.state.thing(file, { size: 'sm' })], empty: 'The file arrived with no rows' }))
Kit.timeline(day.timeline.map((s) => ({ time: s.time, icon: 's-paused', title: s.text, why: s.why, who: s.who && s.who.name, tone: 'ink' })).concat([{ title: 'Decide', icon: 's-decided', pending: true }]))
```

## 12. Feedback and empty

| Call | Makes | For |
|---|---|---|
| `Kit.skeleton(kind, { n, height })` | `div.k-skels > .k-skel…` | `'lines'`, `'figure'`, `'row'`, `'block'`: the shape of what is coming, while it loads and no longer |
| `Kit.spinner({ label, size })` | `svg.k-spin` (with `label`: `span.k-loading`) | The one thing that loops; only while something real is in progress |
| `Kit.empty({ icon, title, text, action })` | `div.k-empty` | Nothing here: an icon, one line, one action |
| `Kit.error({ title, text, retry, action })` | `div.k-empty[data-kind=error]` | What happened, and "Try again" (`retry` may return a promise) |
| `Kit.banner(text, { icon, tone, strong, action })` | `div.k-banner` | One line across a view. `tone: 'warn'` or `'ok'` colours the icon; `'bad'` (it waits now) takes the rose wash |
| `Kit.steps({ steps: [{ id, label }], at, onStep })` | `ol.k-steps` | A wizard's steps. Before `at`: done, and pressable with `onStep`. Under 600 px only `at` is named |
| `Kit.progress({ label, value, max, said })` | `div.k-progress[role=progressbar]` | Real progress: `bar.set(value, said)` |
| `Kit.dropzone({ title, hint, accept, onFiles, onPick })` | `div.k-drop[data-act=drop]` | `data-over` while something is dragged over. `onPick`: a press offers the scenario's own files |
| `Kit.file({ name, text, size, mark, height, copy })` | `figure.k-file` | A file shown: mono, numbered lines, a copy button. `name` may be a path: its folders are quiet and give way first ("…/flow.json") |
| `Kit.copy(text, { label, done, sm, iconOnly, kind })` | `button.btn.k-copy[data-act=copy]` | Says "Copied" for a moment. `text` may be a function |

```js
App.put(el, Kit.skeleton('figure'), Kit.skeleton('lines', { n: 3 }));           // then App.put(el, theRealThing)
Kit.empty({ icon: 'search', title: 'Nothing matches “' + q + '”', text: 'Try a file, a day or a person.', action: Kit.button('Clear', { sm: true, onClick: clear }) })
Kit.file({ name: f.name, text: f.text, size: f.size, mark: saved.illustration ? Kit.illustration(saved.why) : null })
```

## 13. Motion

Only BRIEF §6's five uses, on the tokens' times and ease, transform and opacity only. Less motion: a fade, or none.

| Call | Does |
|---|---|
| `Kit.enter(el, { delay })` | Arrive: rise 6 px and fade in, 250 ms. Returns `el` (`App.add(host, Kit.enter(card))`). Class: `.k-enter` |
| `Kit.leave(el)` | Fade out in 150 ms, then leave the page. A promise |
| `Kit.flip(el, change)` | One thing becomes another: `change()` alters the page and returns what `el` became (nothing: the same element, moved). 250 ms |
| `Kit.draw(path, ms or { ms, delay })` | An SVG path draws once (400 ms): the hold's path. Solid lines only |
| `Kit.swap(el, next)` | A crossfade in place: `next` is the element that takes its place, or a function that changes what `el` holds |

Never an entrance on every view, a list that staggers in, or anything that loops but the spinner and a skeleton.

```js
Kit.flip(dayCell, () => { showStory(day); return storyHead; });
paths.forEach((p, i) => Kit.draw(p, { delay: 150 + i * 110 }));
Kit.swap(count, (el) => { el.textContent = State.waiting().length; });
```

## 14. Layout

| Class or call | Is |
|---|---|
| `.stack` | A column, 12 apart. `.gap-0` … `.gap-7` (0, 4, 8, 12, 16, 24, 32, 48) set the gap of any of these. A button, link, chip, state or segmented control in it keeps its own width (`align-self: stretch` on yours for a full-width one) |
| `.row` | A line, centred, 8 apart. `.row-top`, `.row-base`, `.row-end`, `.row-between` |
| `.cluster` | A line that wraps |
| `.grid` | As many equal columns as fit: `style="--min: 240px; --gap: 16px"` |
| `.spacer` | Takes the room that is left in a row |
| `Kit.scroll(children, { class })` | `div.k-scroll > div.k-scroll-view`: fills what is left of a flex column and scrolls, with a soft edge at the top once moved and at the bottom while more waits. `el.view` scrolls. `Kit.shadows(view)` for one made in markup |
| `Kit.icon(name, { size, stroke, cls })` | icons.js's icon as an element. Give it the size it is shown at, so its line stays 1.5 px |
| `.sr` | For a screen reader only |

The focus ring (`:focus-visible`, 2 px in the action colour), the selection colour, thin quiet scrollbars and the
reset are the kit's too: write none of your own.

## What the kit asks of the frame (as built)

- The sheet's host is a flex column with a height limit, a surface and a radius; `Kit.sheet` and `Kit.panel` fill it
  (`flex: 1`, `min-height: 0`) and scroll inside. `data-size` on `.k-sheet` (`wide`, `narrow`) is what the frame
  sizes its dialog by (SHELL.md §3).
- A panel standing beside the view (from 1360 px, `data-panel-mode="side"` on the frame's body) is on `--surface`;
  floating, or as a phone's sheet, on `--float-bg`. kit.css follows that for `--k-ground`.
- `App.toast` needs the frame's toasts host; the kit styles core's `.toast`, `.toast-text` and `.toast-undo`.
