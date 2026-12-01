# The prototype's brief: what every builder and reviewer draws from

A working HTML prototype of smaltfl's next interface, on Larkspur's tour data, and walkthrough videos of it. It follows
the review of 2026-11-29 ([docs/research/ui-three-jobs.md](../../docs/research/ui-three-jobs.md)), whose first sketches
the owner found too plain. This brief is the single source for direction, rules and content. Read it before anything.

## 1. What the owner said

On the first sketches (2026-11-29, second message):

> "They just feel a little too simple and blocky. It doesn't feel like a modern UI that I want to utilize. It's
> definitely less words, so you got that direction correct. It needs a lot more polish in terms of that modern UI
> design, look and feel, how to explore different things."

> "I did like the calendar view. I get why you took it away because it was a little overwhelming, but maybe there's
> just a better way of doing it that's more in line with principles from applications that are developed with data
> engineering in mind, as well as that storytelling to executives."

> "It just feels very minimal and not something that's very polished."

> "Create mock HTML of what you'd like to build out, and then some demo videos of you exploring and showing the
> different use cases, especially from those three different data engineer points of view, from creating a new flow
> to figuring out what went wrong and correcting it, as well as getting asked a question and being able to dive into
> the data and understand it, starting at the landing page and moving to the desired outcome. Think about different
> styles of those variations: is it quick to find the answer? Is it more detailed? Is the data fine? Should it be
> updated in a different way?"

Earlier, and still binding (the Data model rounds, `tools/explorer/peer/`):

> "You keep defaulting back to a ton of words and things that technically work but feel clunky." "Images over words,
> plain words, the best UI practice." "I don't know what to immediately focus on." "I would rather discover the more
> in detail stuff if I want to dive in so I am not overwhelmed." "Set the demo up like the problem showed up today."

So the target has two sides that must both hold: **calm** (few words, one focus) and **rich** (a tool that looks
made by a design team in 2026, with depth, texture, data graphics and things to explore). Minimal and flat fails as
surely as wordy does.

## 2. What is fixed (ADR 0028; not negotiable)

*2026-12-01: the owner's third message reopened colour, surface and type ("very generic", "generate excitement").
The look built from it is [process/overview-3.md](process/overview-3.md); where this section and that file differ
(the share of a screen that is neutral, gradients, cerulean and kiln in the interface, a second face, the size 11),
that file is the later word, and the questions it raises for ADR 0028 are Q-361 to Q-368.*

- **Colour by role.** One action colour, smalt. Status hues only on a status. No teal, no violet, no gradients of
  hue. About nine tenths of a screen neutral.

  | Role | Light | Dark |
  |---|---|---|
  | `--bg` page | `#f4f5f8` | `#0f131a` |
  | `--surface` cards, panels | `#ffffff` | `#171c25` |
  | `--sunk` hover, table heads, chips | `#eceff5` | `#1e2430` |
  | `--line` dividers | `#d6dbe4` | `#434955` |
  | `--edge-control` control borders | `#7a8295` | `#8a93a6` |
  | `--muted` / `--ink-2` / `--ink` text | `#5c6375` / `#3f4656` / `#151922` | `#98a1b3` / `#c3c9d6` / `#e8ebf1` |
  | `--action` / `--action-wash` | `#003399` / `#e0e6f3` | `#8fa8ff` / `#1d2742` |
  | `--bad` on `--bad-wash` (paused, needs a decision) | `#a3195b` on `#f8e3ec` | `#ff86b5` on `#3a1828` |
  | `--warn` on `--warn-wash` (unusual) | `#8a5a12` on `#f8eedb` | `#e3b55f` on `#33280f` |
  | `--ok` on `--ok-wash` (passed, confirmed; explicit only) | `#1d6b3a` on `#e2f0e6` | `#67d391` on `#142a1c` |

  Neutral tints between these (alpha of ink on surface, a lighter line) are allowed; new hues are not. A normal day
  shows no status colour.
- **Type.** Geist and Geist Mono (Google Fonts). Text sizes 12, 13, 15, 17, 20, 24, 32 px only (10 and 11 inside an
  SVG drawing). Weights 400, 500, 600. Mono for identifiers, values and code only. Sentence case.
- **Never colour alone.** Every status has a glyph and a word. Text 4.5:1, controls and marks 3:1. Links underlined
  where they sit in text.
- **One primary (filled) action per screen**, and some screens have none.
- **Two levels, on demand.** The few things that matter first; the rest one labelled step away (a hover card, a
  panel, a tab). Never a third level.
- **Plain words, once.** The conclusion first. Views are named Overview, Pipeline, Data model, Outputs, Access,
  Audit log. States are Normal, Unusual, Paused, Decided, Not published, Not judged. The call to action on a paused
  day is *Decide*. No ADR or question numbers, no hashes on a first screen.
- **The owner's seven tests** (each first screen must pass): counts are icons (⧗ 11, the list on hover or tap); a
  link is two to four words; one focus a newcomer names in five seconds; every block answers "why is this here?";
  pictures before words; detail on demand; today is today.
- **Budgets.** At most 200 visible words in a 1440×900 window (250 on a decision screen), counted by
  `node tools/explorer/peer/tools/render.cjs`.
- **Sizes.** Works at 390×844, 820×1180, 1180×820 and 1440×900. Phone rules are the base; nothing scrolls sideways.
- **Motion with a job only** (§6). Reduced motion gets a fade or an instant change.
- **Plain DOM, SVG and CSS. No framework, no build step, no runtime dependency** but Google Fonts.

## 3. What "modern and polished" means here

The first sketches were stacked bordered boxes with text in them. Polished means, concretely:

1. **Depth without boxes.** Layered surfaces: page, raised card, floating panel, overlay, each a step apart in tone
   and shadow. Hairline borders at low contrast (alpha of ink), soft two-layer shadows on what floats, none on what
   doesn't. Never a border, a shadow and a tinted fill on one element; never a box inside a box inside a box. Group
   by space first.
2. **A real app shell.** A product frame with a navigation that says where you are, a command bar (search or ask,
   Ctrl K), today's date and the flow's name, a quiet way to switch flow and person. It should look like a tool
   someone lives in, not a document.
3. **Typographic craft.** Tight tracking on large sizes, tabular figures, numbers right-aligned in columns, labels
   quieter than values, units said once, no orphaned words, optical alignment of icons and text.
4. **Iconography.** One stroke-icon family (1.5 px, round joins) beside words: never an emoji, never a bare icon for
   something that isn't universal.
5. **Data graphics with finish.** Sparklines with a soft area and an emphasised end point; a trend with its usual
   band and notes written on it; distributions as smooth shapes; bars with rounded ends; faint grids; values labelled
   directly, no legends where a label will do. Charts are drawn to scale from the data file.
6. **Texture in the data itself.** The calendar, the strips of days, the lineage canvas and the distributions are
   the richness. Decoration is not.
7. **States for everything.** Hover, focus, pressed, selected, disabled, loading (skeletons), empty, error. Popovers
   and hover cards with a caret; toasts; a command palette; menus. Each interactive thing looks interactive and
   answers within 100 ms.
8. **Ways to explore.** From any number, mark or node there is an obvious next step: a hover card that previews, a
   click that focuses and dims the rest, a panel that opens beside (not over) the work, breadcrumbs back, and a
   command bar that finds anything. Cross-highlighting: point at a day and its files light; point at a file and its
   days light.
9. **Rich but calm.** Density where an engineer wants it (a month of days, twenty files, forty outputs on one
   screen), calm where a decision is made. The cure for "minimal" is more picture, never more words.
10. **A storyteller's top.** Each screen opens with the answer a leader could read aloud, then shows why.

References for the level of craft (not to copy): Linear (quiet lists, status as small shaped icons, keyboard first),
Vercel and Stripe dashboards (one headline number with its chart, generous space, tabular figures), Dagster+ and
Datadog (asset health, the usual band shaded, the odd point marked), GitHub's and Statuspage's strips of days, Apple
Health trends (one sentence and a chart with the usual range), Airflow's and Dagster's calendars and partition bars,
Figma and Hex (a canvas with floating inspectors).

## 4. The calendar, again

The owner liked the calendar and found the old one overwhelming (a cell a day with words and table names, beside a
panel of five paragraphs). It comes back. What it has to do:

- **For an engineer:** each day's outcome at a glance, with only the days that needed someone taking colour; the
  day's file or cause on demand; move by arrow keys; open a day in one tap; see what was going on (a planned
  migration, a reorganisation) and when rules changed, as marks on the days they cover.
- **For a leader:** the month readable in ten seconds: how many days went out on their own, which days didn't and
  what was done about each, written on or beside the calendar as a few notes, not a legend.
- **Patterns to draw on:** Airflow's and Datadog's calendar heatmaps (a quiet grid, colour as the exception),
  Dagster's partition bars, Statuspage's bar a day with the detail on hover, GitHub's contribution grid, a
  stock-chart's annotated events, the decision sheet's seven bars. A hover card for a day is a small story: what
  arrived, what stopped, what was decided, by whom, how long it took, with one picture.
- Today is marked as today. Days to come are quiet outlines.

## 5. The product, in a page

smaltfl runs daily data pipelines in the browser. **Files** arrive each morning; **checks** judge each file against
written rules and against its own history; **steps** (notebook cells) build **outputs**; a day whose data looks wrong
is **paused**, not published, until a person **decides** (keep the last good day, fill from another day, publish as
is, accept a new level, wait for a corrected file). Every run and decision goes into a **record** an auditor can
check. A **flow** can read other flows. The **data model** says what each file's rows are and how things relate.

**Larkspur estate** (a made-up financial group) is the demo: *Control Posture v1*, a data product scoring how well
2,416 applications meet 14 security controls.

- It reads four flows: **HR organisation** (2 files), **Inventory** (4 files), **Evidence feeds** (13 files, one a
  control: Findings, TLS, WAF, Pen tests, Encryption, Key rotation, Backups, DR exercises, MFA, Access reviews,
  Logging, Vault, EDR) and **Applications**; and has its own steps: **Evidence** (the feeds joined), **Posture** (what
  applies, what passes), **Product** (the published tables). 20 files a day, 40 outputs.
- Kinds of thing: Organisational unit (245), Person (245), Application (2,416), Platform (46), Control (14).
- People: the **Owner**, and **Sloane Marsden**, security lead, who may decide paused days.
- The record covers Thu Feb 1 to Sun Mar 31, 2024; its "now" is Mon Apr 1, 08:00 UTC.

The data file (`app/js/data.js`, made from the built tour: see `DATA.md` once it exists) is the only source of
numbers. Until it exists, these facts are safe to draw with:

- **March:** 31 days. Unusual, published: Thu 7, Sun 10, Sun 17, Mon 18, Tue 19, Fri 29. Decided: Tue 5 (as is),
  Wed 6 (new level), Mon 11 (corrected), Thu 21 (corrected), Sat 23 (filled), Thu 28 (restated). Paused and waiting:
  Wed 27. The other 18 normal. February: 27 of 29 went out on their own; Fri 16 and Mon 26 were decided.
- **Wed Mar 27:** the Access reviews file arrived empty at 05:25 UTC: 0 rows where 1,433 to 1,437 are usual; 1,438
  applications in scope have no row. Its check stops the day. 11 of 40 outputs wait; the other 29 went out; readers
  see Tue Mar 26. Choices: Publish as is (0 applications), Keep Tue 26 (1,438; recommended: "Something is wrong in
  the rows: readers keep the last good day until a corrected file arrives"), Fill from Tue 26 (1,438, each row
  marked as filled).
- **Mon Mar 11:** Backups' export mislabelled a third of its jobs: "COMPLETED" 64% where 94 to 97% is usual. Held.
  Sloane Marsden filled it from Sun Mar 10 at 08:30 ("A third of the backups can't have finished partly overnight
  while their statuses still pass: the export mislabelled them"). The backup team sent the file again on Wed Mar 13,
  03:10; she published it at 04:30. 11 outputs released.
- **Tue Mar 5 and Wed Mar 6:** a planned migration moved a third of the logging file to the cloud pipelines
  ("pipeline log-east up 60%"). A learned check held Tue 5; it was real: published as is, and on Wed 6 the new level
  was accepted so it stops pausing. The event "Log pipelines move to the cloud, Tue 5" is in the record.
- **Thu Mar 21:** TLS listed 815 applications twice (a key repeated); a corrected file was published.
- **Sat Mar 23:** EDR coverage arrived empty; filled.
- **Thu Mar 28:** the catalogue's fifteenth control (SBOM) arrived before the data model had it; declared by the
  security lead, the day restated and published. Coverage fell 8.3 points that day, from 99.1 to 90.8, by the new
  control alone; the score did not move.
- **Fri Mar 22 for Mon Mar 25:** the WAF band was tightened ahead: a day is held when more than a tenth of WAF's
  applications fail (it was 15%). "The control board's standard holds a day when more than a tenth fail."
- **The score:** 93.8 of 100 on Sun Mar 31; steady between 93.0 and 93.8 over March; +0.3 since Mar 1. 1,139 of
  19,164 checks failing; 19,164 of 21,314 checks have evidence (90.8%). What moved it in March, applications
  failing each control: Endpoint detection 138 to 111; Vulnerabilities within SLA 113 to 133; Quarterly access review
  68 to 49; Encryption at rest 152 to 164.
- **Segments** (Thu Mar 7): Retail Banking 92.2, Commercial Banking 92.8, Group Functions 93.3, Wealth Management
  93.8, Insurance 94.6; 2,410 applications, 356 critical; 101 critical failing a control; 77 overdue; 18 exceptions
  expiring within 30 days.

Never invent a number. Where the data file lacks one, leave the thing out or label it an illustration.

## 6. What the research settled (the review's findings, as rules)

- **Problems first, one row a cause.** One empty file is one issue with its checks as evidence, never two.
- **Open on the cause.** A paused day, and a flow entered, centres and selects what holds it.
- **Draw the hold.** The cause in rose, one rose path to what waits, ⧗ on what waits; everything else quiet.
- **Focus and step back.** Point at or select a node: what it is built from and feeds stays; the rest drops to
  about half (never below 46% opacity for text in light, 36% in dark).
- **One design for one thing.** A file looks the same on the map, in the pipeline's panel and in an answer.
- **The day against its usual, as one picture:** the last 28 days a soft shape, the usual range darker, the day a
  line in its state's colour, then the words ("0 rows · lower than all of the last 28 days").
- **A status page for leadership:** the answer first, a small set of states said by what readers see, a bar a day,
  what was done about each bad day, the score with its parts. Plain, specific, slightly boring words.
- **Building starts from a source or a start page, never a bare canvas.** A node at rest: a type mark, a name, at
  most one status. Every step shows a sample of its result before it runs, and says it is a sample.
- **Motion:** a scale of about 100, 150, 250 and 400 ms on `cubic-bezier(.22, 1, .36, 1)`, exits shorter than
  entrances, transform and opacity only. Five uses: arrive and leave; one thing becomes another (a day's cell into
  the day, a card into its panel); a state changes where it stands; a path draws once; replay a day one step at a
  time at the reader's pace. Plus real progress while something is checked. Never a loop, marching lines, an
  entrance on every view, a list that staggers in.

## 7. The journeys the prototype must carry

Every journey starts on the landing page and ends at an outcome. Each is a walkthrough video. "Today" is set by the
scenario (the address's `#name`), since the owner asked that problems show up *today*.

**A. Creating a new flow**

| | Variation | Scenario | The walk |
|---|---|---|---|
| A1 | Quick: a flow made already | `new-catalogue` | New › From the catalogue › *Certificates* shown dashed where it would sit, with what it reads and gives › Add › its first day runs and publishes › its card on the canvas |
| A2 | Detailed: from files | `new-files` | New › From files › three CSVs dropped › each file's proposal (what a row is, its key, its columns) confirmed, one of them uncertain › the map grows › checks proposed and tried on the days recorded ("would have paused 0 of 55 days") › a join with its result on a sample (matched, unmatched, five rows) › an output with its contract › the first day runs › published › Save to folder |
| A3 | Something is off while building | `new-mismatch` | From files › a file whose key column is named `AppID` where the model has `app_id`: the app proposes reading one as the other, shows what joins on it › confirmed › a proposed check is too tight (it would have paused 6 of 55 days): loosened with the days shown › first day publishes |

**B. Diagnosing a problem and correcting it**

| | Variation | Scenario | The walk |
|---|---|---|---|
| B1 | Quick | `today-empty` (Wed Mar 27) | Landing: today is paused, one line says why › Decide › Keep Tue 26 (recommended) › done: the day is decided, the record has who and why |
| B2 | Detailed, an issue fixed in two steps | `today-mislabel` (Mon Mar 11) | Landing › the day › the hold drawn on the pipeline, replayed › the Backups file: today against usual by value › the rows › Fill from Sun 10 with a reason › *later*: the corrected file arrives (Wed 13) › compare the two versions › publish |
| B3 | The data is fine | `today-shift` (Tue Mar 5) | Landing: paused by a learned check › the file: a third of rows moved pipeline › what was going on: the planned migration › it is real: Publish as is with a reason › next day: Accept the new level, so it stops pausing |
| B4 | The rule should change | `today-rule` (Fri Mar 22) | A leader's standard changed: WAF should hold at a tenth, not 15% › the rule on the file › change it from Mon 25, with a reason › Try it on the last 14 days (which would have paused) › recorded as a dated change; the calendar shows it coming |

**C. Answering a question from leadership**

| | Variation | Scenario | The walk |
|---|---|---|---|
| C1 | Quick: "Can I quote March's number?" | `month-end` (Mon Apr 1) | Landing › Status page: the answer first, three numbers, a bar a day › Copy link |
| C2 | Detailed: "Why did coverage fall on the 28th?" | `month-end` | Ctrl K, the question asked › the answer as a picture: the chart with the change written on it › the change itself (a new control declared; run both ways: coverage −8.3, the score not at all) › Copy as image |
| C3 | Into the data: "Which unit drags the score, and which applications?" | `month-end` | Outputs › the segments, lowest first › one segment › its failing controls › the applications failing one › the evidence file behind a row |
| C4 | Is the number right? "Access reviews shows nothing. Did everyone fail?" | `today-empty` | Ctrl K › Access reviews this month as a strip › today: the file arrived empty, paused; readers see Tue 26's 1,438 › the brief, cause first › Copy as text |

The prototype is scripted: it holds the states these journeys pass through, with real transitions, and no general
engine. A decision changes what the page shows from then on (the badge, the calendar, the record, a toast).

## 8. How work is judged

Each screen, from screenshots at 1440×900 and 390×844, light and dark:

1. The **seven tests** and the **word budget** (§2).
2. The **polish rubric**, each 0 to 2: depth and layering; rhythm and alignment; type craft; colour discipline with
   richness; icons; data graphics; states and affordances; ways to explore; a storyteller's top; rich but calm.
   A screen below 15 of 20 is not done. "Blocky", "flat", "empty" or "a document, not a tool" in any reviewer's
   five-second read sends it back.
3. **True to the data file.** Every number on screen is in `data.js`.
4. **No page errors, nothing scrolls sideways.**
