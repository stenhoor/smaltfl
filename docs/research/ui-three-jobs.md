# The app, walked as three data engineers: a review by the job (2026-11-29)

The maintainer, on 2026-11-29: *"going through and critiquing each page and coming up with a plan […] from two
different perspectives. […] Really, there's three perspectives, I suppose. A data engineer going in and actually
creating a new flow. A data engineer going in and diagnosing a problem with a flow that's been identified. And a data
engineer communicating out the status of a particular flow, or diving in and understanding some detail about it based
off of a request from leadership. Right now, there's a ton of words all over the place, which makes it hard to identify
relationships and understand how to move and navigate through the application. I've been working a little bit on the
ontology, and it's getting a little closer, but like the main page is super overwhelming."* They asked for research on
UI practice in general, in data engineering tools, and in explaining data engineering to leadership; on animation that
helps tell the story; on colour that highlights what matters; and on detail given only when asked for.

This file is the review's text for the repository. The full review, with its screenshots, four drawn proposals and a
replay of the paused day that plays, is a private claude.ai page (https://claude.ai/artifact/Uw3SBPRTMAER3ZVuUy6bkd).
Nothing in the app was changed. [ADR 0028](../adr/0028-one-visual-system.md) stands; this review orders what is left of
it by the three jobs and proposes four additions. Its six questions (Q-355 to Q-360) are open in
[OPEN_QUESTIONS.md](../OPEN_QUESTIONS.md); an ADR follows the maintainers' answers.

**How it was made.** `npm run build:app -- --variant tour --out dist/site/app --page feeds=../feeds/` from `main` at
d5a78a8, with the pins as committed (smaltdb at f383dd4): the build the site's deploy makes for `/app/`. The deployed
address is blocked from the session's network, so the local build of the same commit was walked. A copy of
`tools/browser/tour.cjs` with one more measure ([ui-three-jobs/measure.cjs](ui-three-jobs/measure.cjs) writes it)
drove 63 stops at 1440×900 ([walk.json](ui-three-jobs/walk.json)), 21 at 390×844
([walk-phone.json](ui-three-jobs/walk-phone.json)) and the Data model map's levels
([walk-map.json](ui-three-jobs/walk-map.json)). At each stop it counts, in the window: visible words as the Data model
rounds counted them (`tools/explorer/peer/tools/render.cjs`; hidden and covered text left out), runs of more than 12
words, controls, controls filled in the action colour, elements bordered on four sides, and how many windows tall the
page or the open panel is. The tablet sizes were not walked.

## The yardstick

The owner's seven tests, from the Data model's peer rounds (`tools/explorer/peer/r3/brief.md`), with their budget of
200 visible words a screen (250 on a decision screen):

1. **Counts are icons:** ⧗ 2, the list on hover, focus or tap.
2. **A link is two to four words.**
3. **One focus:** a first-time viewer names it within five seconds.
4. **Every block answers "why is this here?"**, or it folds or goes.
5. **Pictures before words.**
6. **Detail on demand:** what it is, its state, one number.
7. **Today is today.**

## What was measured

First screen at 1440×900. *Filled* counts buttons in the action colour; Run is one of them on every page. The seven
marks are the reviewer's reading of each screenshot against the tests (✕ the tests failed); the rest is measured.

| Screen | Job | Words | Filled | Tests failed | In a line |
|---|---|---|---|---|---|
| Main page (Month) | all | 281 | 2 | 1 3 4 5 6 7 | Eleven blocks on the first screen; 43 controls, 38 bordered boxes, 3.25 screens |
| Day, paused | diagnose | 165 | 2 | 3 4 5 7 | Paused said five ways; the hold isn't drawn |
| Flow panel | diagnose | 376 | 3 | 3 4 5 6 | Good bones, three filled buttons |
| Inside the flow | diagnose | 117 | 2 | 3 5 | The held file is off screen |
| File panel (Quality) | diagnose | 290 | 3 | 1 3 4 5 6 | One empty file told as two issues; 2.8 screens, 8 tabs |
| **The same file on the map** | diagnose | 109 | 2 | none | One picture, one count, one button |
| **Decision sheet** | diagnose | 55 | 0 | none | Each choice drawn as what readers get |
| Day, corrected | diagnose | 308 | 1 | 1 3 4 5 6 | A day's life as six chips and two paragraphs |
| Compare | diagnose | 368 | 1 | 5 6 | What changed, as lists of words |
| Brief (a step's News) | report | 296 | 2 | 3 4 6 7 | Three taps deep, and leads with a symptom |
| Outputs (Results) | report | 514 | 1 | 3 6 7 | The nearest thing to a report, with a second score |
| Audit log (Record) | report | 222 | 1 | 4 5 | Right for an auditor; hashes lead |
| Add a source | create | 157 | 3 | 3 5 | The rule before the file |
| Add a flow | create | 332 | 2 | 3 5 6 | Paragraphs to compare |
| Join form | create | 111 | 0 | 5 6 | 25 boxes, no look at the result |
| Notebook page | create | 353 | 2 | 3 6 | Opens on a picture, then runs 68 screens |
| Rules and files | create | 353 | 1 | 1 3 4 5 6 | 3,022 words over 8.3 screens |
| Access (Policies) | create | 201 | 1 | 6 | Short and clear; the table is forty columns wide |
| **Data model map** | all | 128 | 2 | none | The screen the others should resemble |

Three of nineteen pass all seven. Also measured: the main page holds 1,360 words, 1,078 of them before its first
chart; the phone's main page is 5.7 screens and its first third is header and pickers; a file's panel has 8 tabs and a
step's 11 (ADR 0028 §8 agreed five); a passing file's Quality tab takes 2.8 screens to say 17 checks passed.

## What is right, and should be copied

- **The Data model map** (128 words): one line says what waits, kinds, files and relations are drawn, counts are ⧗.
- **A file on the map** (109 words): its state, the day against the last 28 as one picture, ⧗ 11 waiting, one Decide.
- **The decision sheet** (55 words): each choice a picture of what readers get, one recommended.
- Smaller parts: the waiting band, *What needed a look*, the notebook's bars of what each step did, a selected card's
  lines turning the action colour, the "↑ 7 more" chips at a canvas's edges, the flow panel's order.

## What makes it heavy

1. **Each fact is a sentence, said again on every surface.** One paused day is told in more than a dozen places (the
   band, a month card, a count, the calendar cell, the day panel, the log, the flows' rows, the status line, the day
   head five ways, two canvas cards, two panels, the brief, the map), each in different words.
2. **The same thing has two designs.** Access reviews on the map is 109 words and passes every test; in Pipeline's
   side panel it is 290 words, two issues and three filled buttons.
3. **Relations live in words.** "11 of 40 outputs: access_reviews_checked, app_scorecard, coverage and 8 more." The
   canvas never draws the hold spreading.
4. **Two of the three jobs have no door.** Nothing on the main page starts a flow or makes a status report.
5. **Nothing moves outside the map.** `src/app/datamodel/explorer.css` has about 60 transition and animation
   declarations (and no scale: 24 durations from 140 ms to 1.6 s); `src/app/page.html` has 13. A day's story is a
   numbered list.

## The three walks

Ids continue the earlier review's (docs/research/ui-design-review.md): `jd` diagnose, `jr` report, `jc` create.
Findings that the earlier review made and that are still open, since ADR 0028's phases 2, 3, 5 and 6 are not built,
name it.

### Diagnose: "Something is wrong with Wednesday. What, why, what does it touch, what do I do?"

Main page › Day › into the flow › the file › Decide › afterwards.

| | Finding | Fix |
|---|---|---|
| jd1 | Run is the loudest control on a page where nothing needs running (s1) | Run into Pipeline's toolbar |
| jd2 | The status line is about Thu Feb 1 while the page is about March (s2) | A ⧗ count in the header |
| jd3 | Two pickers and two month cards come before the one thing that needs the reader | The band first; *As known on* behind a tap |
| jd4 | The month is a sum to do: 24, 6, 7, 6 and 1, then "13 of 31" (m2) | Three figures |
| jd5 | The day panel repeats the band in five paragraphs and lists what waits by table name | ⧗ 11, the names on a tap |
| jd6 | Paused is said five ways in three lines of the day head; a hash sits beside the verdict (d1, d2) | One badge, one sentence, one button, Details |
| jd7 | **The hold isn't drawn.** Evidence feeds and Posture are rose; every line between them is grey; Product, where eleven outputs wait, is neutral with a "−10 rows" pill | The cause, one rose path, ⧗ on what waits |
| jd8 | A line from Posture runs into control_catalog's port on its way to Product | Lines routed round cards |
| jd9 | **Entering the paused flow doesn't show what paused it:** the held file is below "↓ 10 more" | Open on the cause, centred and selected; what is wrong sorted first |
| jd10 | One empty file is two issues, "1,438 in scope with no app" and "Almost no apps: 0", each with a Decide; the picture counts missing keys (p2) | One cause; the map's picture of 0 rows against the usual 1,433 to 1,437 |
| jd11 | The decision sheet doesn't say why | One line of cause above the choices |
| jd12 | A corrected day's life is six chips and two paragraphs; Compare answers in lists | A timeline to step through; the rows that differ |
| jd13 | ⚠ beside "A normal Thursday": the mark is for one dataset, the words for another | One verdict for the day |

### Report: "Can we trust it this month? And why did that number move?"

The score › Outputs › the brief › something to send.

| | Finding | Fix |
|---|---|---|
| jr1 | The posture score, the number a leader asks for, starts 2.3 screens down the main page (m10) | One of the main page's three figures |
| jr2 | The answer to "why did coverage fall?" is a 30-word link; the chart carries marks and no words | Each change written on the chart, in a few words |
| jr3 | **Two scores.** The main page reads the record: 93.8, steady over 30 days published. Outputs reads the days run in this browser: 93.3, "steady over 2 days published"; on the paused day 93.4 "as published · Thu 1" | One score, from the record, wherever it shows |
| jr4 | Outputs shows six tiles at one volume and nothing that says "paused" | The score as headline, the others as its parts, a status badge |
| jr5 | The brief is the News tab of a step called `effective`, one of eleven tabs (u4) | A Brief button on the main page and the day |
| jr6 | The brief's headline is the effect, "Status No data: 7.4%"; the cause is a clause later | Lead with the cause and what it touches |
| jr7 | Its band says readers see Thu 1, 55 days old; the day's head, on the same screen, says Tue 26 | One answer, from the record |
| jr8 | There is no page for the month, and only the brief can be copied | A status page a flow, with link, text and image |
| jr9 | The words are the builder's: held, restated, new level, as is, a cut line | Published, not published, waiting; a glossary |

### Create: "I have files. I want a flow that reads them, checks them and publishes something."

Where to start › a source › a flow › a join › steps › rules › saving.

| | Finding | Fix |
|---|---|---|
| jc1 | **No front door.** A new flow is a folder of `flow.json` and notebooks built on the command line; the app adds to one that exists, from two outlined buttons above the Day tab's canvas | New in the header: from files, from the catalogue, from a folder |
| jc2 | Add a source says the rule before the file ("the ontology comes first") and has three filled buttons | The file dropped first; what the app proposes shown on it, to confirm |
| jc3 | Flows to add are paragraphs to compare: 332 words | Each shown as a dashed card where it would sit |
| jc4 | The join form asks the right four things and never shows the join | Matched, unmatched and five rows, as the choices are made |
| jc5 | The notebook page opens on bars of what each step did, then runs 68 screens | The bars as an index; a cell opens from its bar |
| jc6 | Cards speak shorthand: "NOTEBOOK · 5 OUTPUTS", "7 steps · 5 built", "−18.1k rows"; a notebook unfolded on the canvas is a knot | The name first, a type mark, one number; one thing and its neighbours |
| jc7 | Rules and files is the old Ontology page, one tap behind the map (o1, o2) | ADR 0028 phase 4's second part |
| jc8 | **What is built stays in the browser.** Nothing writes the flow's folder back | Save to folder |

## What the research adds

Six threads of notes and one report ([ui-three-jobs/report.md](ui-three-jobs/report.md)), by web search alone on
2026-11-29: the session could not open pages, and its
shared allowance of 200 searches ran out, so some questions were never searched (motion on node diagrams, browser
support for the newer animation features, explaining lineage to non-engineers, what format leaders read). Every claim
in the notes is marked as resting on several results, one result, this repository's earlier notes, or background
knowledge. The marks carried here: **[several]**, **[one]**, **[notes]**, **[bg]**.

**Calm, for people who use it all day.**
- Hiding detail works when the split is right, the path to the second level is obvious, and there are two levels at
  most (NN/g) **[one]**. Two-level structures beat three (Larson and Czerwinski 1998) **[several]**.
- Readers scan: on pages of about 600 words, about a fifth of the words are read, 28% at most (Nielsen 2008, one
  dataset) **[one]**; concise, scannable, objective text raised measured usability by 124% (1997) **[one]**.
- Icons need visible labels: 88% predicted correctly with labels, 60% without **[one, a vendor study]**.
- Folklore, each with a better-supported version in the report: seven items in a menu, the three-click rule, "overview
  first" as a law (Shneiderman offered it as description; for large graphs, search and expand: van Ham and Perer 2009),
  maximise data-ink, a product tour teaches the product. **60-30-10**, which docs/research/ui-design-review.md cites
  as research, is an interior-design rule of thumb with no study found behind it **[bg]**; its conclusion (about nine
  tenths neutral) rests on Few and on the measurements, not on it.

**Diagnosing, in the tools engineers know.**
- The tools agree on a skeleton: health rolled up worst-of to three levels and unknown (Dagster+, dbt), what is wrong
  first with a preview drawer (Monte Carlo, Elementary), one page joining evidence, lineage both ways and a status a
  person sets **[several]**.
- Build tools take the reader to the failure: Buildkite opens its canvas on the first failed step and hides what
  passed; GitHub Actions expands the failed step **[several]**. Data tools mostly don't.
- A cause in three parts: root cause, critical failure, impact (Datadog Watchdog) **[several]**.
- "Never render the hairball": one asset and its neighbours, grown by a click; column lineage a click away
  (a designer's case study of Datafold) **[one]**.
- Outcomes are a short vocabulary a person sets, kept apart from what the checks found (GitHub's status and
  conclusion, Grafana's state and health) **[several]**.
- No tool found has a first-class state for data built and held until a person decides **[several]**.

**Building, in the tools engineers know.**
- A pipeline starts from a source (Tableau Prep, Airbyte, Lakeflow Designer, Foundry), a start page of cards
  (Microsoft Fabric), a prompt, or a code scaffold; none found offers a bare canvas as the only way in **[several]**.
- A node at rest shows a type mark, a name and at most one status; numbers appear only from a run **[several, notes]**.
- Visual builders preview the selected step on a sample and treat the full run as a separate act; the best say it is
  a sample (Tableau Prep, Power Query, Alteryx) **[several]**.
- Two editable forms of one pipeline drift (Kestra, Coalesce, Glue); the precedents for code-cell steps keep the code
  as the source and the graph as a view (Hex, the Lakeflow Pipelines Editor) **[several]**.
- dbt's visual Canvas is "no longer being sold or enabled for new dbt platform accounts" since 2026-11-12 **[two
  results; reason unknown]**.

**Telling leadership.**
- BLUF, Minto and Duarte say the same: the answer first, the support after, detail on request. SBAR, which the brief
  follows (ADR 0012), puts the recommendation last **[several]**. No evidence-based length for a status update was found.
- Status pages are a settled form: five component states, four incident phases, a bar a day, updates that say when
  the next one comes, a tone "plain, specific, slightly boring" **[several]**.
- A composite score needs its parts beside it, and unmeasured parts shown as gaps **[several]**.
- Red, amber and green have no standard thresholds. NHS England's *Making Data Count* pairs two icons a measure: the
  trend by a statistical rule, and whether the target can be met **[one]**.
- Readers prefer charts with more annotation, and titles shape what is remembered (a 302-participant study,
  IEEE TVCG 2022) **[one]**.

**Motion that explains.**
- Animation helps when the change is itself the thing to understand, it is simple and slow enough to follow, objects
  keep their identity, and the viewer controls the pace (Tversky et al. 2002; Heer and Robertson 2007) **[several]**.
- For analysis over many steps, static small multiples beat playback (Robertson et al. 2008; Brehmer et al. 2020;
  Archambault et al. 2011) **[several]**. Animation wins between exactly two states and for one step at a time.
- Slow-in and slow-out help tracking (Dragicevic et al. 2011); staggering has "a negligible, or even negative, impact"
  (Chevalier et al. 2014) **[several]**.
- The design systems agree on a scale: about 50 to 150 ms for feedback, 150 to 300 ms for small things entering or
  leaving, 300 to 500 ms for large surfaces (Material 3, Carbon, Fluent, Atlassian, NN/g) **[several]**.
- "Avoid adding motion to interactions that occur frequently" (Apple HIG) **[one]**. Memorisely, whom the owner
  follows: every animation has a job (feedback, orientation, continuity, rarely delight), about 200 ms, ease out,
  transform and opacity, exits quicker than entrances (read in full; `tools/explorer/peer/inspiration.md` §7).
- Local: the browser regression counts timers and animation frames as unfinished work (ADR 0025), so motion affects it.

**Colour and what stands out.**
- A single-feature target is found in about a quarter of a second whatever the count; search slows as the field
  around it varies (Duncan and Humphreys 1989), so several highlights defeat each other **[several]**.
- Control rooms: grey when normal, colour for abnormal states, each value against its normal range, alarms on a
  budget (about one in ten minutes an operator, 80/15/5 by priority). The gains quoted (abnormal conditions spotted
  before the alarm 48% against 10%) come from one small simulator study quoted through slides **[several, weak]**.
- Where alarm volume was measured, 85 to 99% of hospital device alarms needed no action (Joint Commission 2013)
  **[several]**; Google's SRE workbook budgets two incidents a shift **[one]**.
- Computed on `src/app/page.html`'s tokens: ok, warn and bad differ from each other by hue alone (1.02 to 1.25:1 in
  both themes), so the glyph and the word carry a status, as P8 says; a wash alone can't mark a state under 3:1;
  dimmed primary text keeps 3:1 down to 46% opacity (light) and 36% (dark), 4.5:1 down to 59% and 50%.
- docs/research/ui-month-overview.md's "five to seven categories (Healey; Miller)": Healey calls the colour figure
  anecdotal, and Miller's does not apply to items in view **[several]**.

## The proposal

Drawn on the review page; in words:

1. **The main page.** A header with ADR 0028's names, Run moved into Pipeline, *Search or ask*, a ⧗ count and New.
   Then one verdict line as the map's ("‖ Wed Mar 27 is paused · Access reviews arrived empty · ⧗ 11 · readers see
   Tue 26 · Decide"), three figures (went out on their own 24 of 31; needed a decision 7; posture score 93.8), the
   month as one strip of bars, and the first rows of *What needed a look*. About 90 words and one filled button. The
   calendar, the rows of flows and files, the score's detail and *As known on* open below, as *Rules and files* sits
   behind the map. On a day with nothing waiting the line is neutral and has no button.
2. **The hold, drawn.** On a paused day the canvas shows the cause in rose, one rose path to what waits, ⧗ on the
   outputs held back, and everything else quiet. A day, and a flow entered, opens on what holds it. Pointing at or
   selecting a card keeps what it is built from and feeds at full strength and drops the rest to about half.
3. **Replay the day.** The day's events (arrives, empty, stopped, waits, decide, after) as steps on a track, with the
   canvas as the stage; Play stops at the decision; each choice is acted out, as the decision sheet's pictures are.
4. **A status page.** For a flow and a month, from the record: a verdict ("One day is paused. 30 of 31 are
   published."), three numbers with their parts, what needed a decision and what was done, what moved the score; a
   link, text and an image to send.
5. **A new flow.** A start page with three ways in (from files, from the catalogue, from a folder), then the
   prototype's build journey (`tools/explorer`, `v1_setup`) in five steps with the map growing beside them, a look at
   every step's result on a sample, and *Save to folder*.
6. **Motion, as a scale and five patterns.** About 100, 150, 250 and 400 ms on the map's curve
   (`cubic-bezier(.22, 1, .36, 1)`), exits shorter than entrances. *Arrive and leave* (a panel, a toast); *one thing
   becomes another* (a day's bar into the day, a card into its panel, a flow's card into its canvas); *a state changes
   where it stands* (Paused to Decided); *a path draws once* (the cause to what waits); *replay*, at the reader's
   pace; and *real progress* while a day is checked. Never a loop, marching lines, an entrance on every view, a list
   that staggers in, or a month that plays itself. With reduced motion, a fade or an instant change; the last frame
   says everything.

## The plan

ADR 0028's phase 1 and the first part of phase 4 are built. What is left, ordered by the jobs, with what is new:

| | Phase | For | What | Held by |
|---|---|---|---|---|
| 1 | The shell and the main page | all | ADR 0028 phase 2, redrawn as proposal 1; one score from the record; the month page as it is, one tap away | 200 words and one filled button on the first screen, counted by the regression; the five-second test |
| 2 | The hold, drawn | diagnose | New, with ADR 0028's day head: proposal 2; cards name first; a day shown at once from the record and checked behind it with real progress (ADR 0028 §11); the motion scale and its first four patterns | The diagnose walk in four taps to the cause; no status colour on a normal day; reduced motion checked |
| 3 | One panel | diagnose | ADR 0028 phase 3: five tabs; Summary is the map's card; one cause with its checks as evidence; Replay and Compare under History; the level, card and tab in the address | A file's panel within 200 words; one design for a file wherever it shows; the two-minute test |
| 4 | The status page and the brief | report | New, with amendment 1's workstream C: proposal 4; a Brief button on the main page and the day, leading with the cause; Outputs with a badge and the score's parts | A newcomer judge answers "can we trust March, and what happened on the 27th?" from the status page alone |
| 5 | A new flow | create | New: proposal 5 | A flow from three files to a published dataset without leaving the app; the folder it saves builds on the command line with the same hashes |
| 6 | Words, and the rest | all | ADR 0028 phases 4 (second part), 5 and 6 | Every first screen within its word budget |

**How each phase is checked.** As the Data model rounds were: a walk for each job, a focus sentence for each screen,
the seven tests and the five-second test. Added: the words visible on a stop's first screen and its filled buttons,
counted by the tour (the measure in [ui-three-jobs/measure.cjs](ui-three-jobs/measure.cjs), to become an `expect` in
`tools/browser/tour.cjs`), and three before-and-after screenshots to the owner at the start of each phase.

**What it costs.** The 38 stop sets assert the screens' words, and phases 1 to 3 change strings they check. The
regression's budget stands at 1,324 of 1,330 engine seconds, so new stops sit on days already open or replace old
ones; raising it is the maintainers' to agree (ADR 0025). The tour waits for the page to be still, so it should run
with reduced motion emulated, and one set should check the motion itself. `src/app/main.ts` is 22,672 lines: the
header and the main page are a good moment to give each view a file of its own.

## Questions for the maintainers (Q-355 to Q-360)

| ID | Question | The reviewer's pick |
|---|---|---|
| Q-355 | Where does a new flow start: in the app from files, with the app saving the folder; in the editor, with the app as its preview; or the editor for now? | In the app, from files, saving the folder: one source of truth, and a door for the builder. The largest piece of the plan |
| Q-356 | Who opens the status page: only the engineer, who sends a brief; leadership too, by a read-only link; or leadership as a person in Access? | Leadership too, by a link: the page is made from the record, so it costs little, and every word on it must then be a leader's word |
| Q-357 | The month page: one tap behind the new first screen, or replaced? | One tap behind, as *Rules and files* sits behind the map: the stop sets go on passing while the new screen is judged |
| Q-358 | How much motion: feedback and continuity only; those and two that explain (the path drawn once, Replay the day); or more (lines moving while a day runs, a month that plays)? | Those and the two that explain |
| Q-359 | What first: the shell and the main page; the diagnose path; or the new flow? | The shell and the main page, then the hold drawn |
| Q-360 | How should each phase be reviewed: in the app, with three before-and-after screenshots to the owner a phase and judges on the seven tests between; peer rounds as for the map; or a prototype first? | In the app, with screenshots to the owner |

## Sources

The report made from the six threads' notes is [ui-three-jobs/report.md](ui-three-jobs/report.md): 13,400 words and
223 sources, each claim marked by how firmly it stands, with a table of the rules that are folklore. The six
threads' notes it was made from are in [ui-three-jobs/notes/](ui-three-jobs/notes/) (about 680 KB), each section with
its findings, their sources, what is inferred and what was never searched. The sources the findings
above lean on most:

NN/g: [progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/),
[how little users read](https://www.nngroup.com/articles/how-little-do-users-read/),
[icon usability](https://www.nngroup.com/articles/icon-usability/),
[the 3-click rule](https://www.nngroup.com/articles/3-click-rule/),
[text scanning patterns](https://www.nngroup.com/articles/text-scanning-patterns-eyetracking/),
[plain language for experts](https://www.nngroup.com/articles/plain-language-experts/).
Overview and graphs: [Craft and Cairns 2005](https://www-users.york.ac.uk/~pc530/pubs/craft_cairns.pdf),
[van Ham and Perer 2009](https://dig.cmu.edu/publications/2009-doigraphs.html).
Diagnosing: [Dagster, asset health status](https://docs.dagster.io/guides/observe/asset-health-status),
[Buildkite, the new build page](https://buildkite.com/resources/changelog/266-introducing-the-new-build-page-engineered-for-scale-and-flexibility/),
[Datadog Watchdog, root cause analysis](https://docs.datadoghq.com/watchdog/rca/),
[Honeycomb, identify outliers](https://docs.honeycomb.io/investigate/analyze/identify-outliers/),
[Monte Carlo, alerts](https://docs.getmontecarlo.com/docs/incidents),
[Bodrova, a Datafold lineage case study](https://anastasiabodrova.com/case-datafold.html).
Building: [Microsoft Fabric, pipeline landing page](https://learn.microsoft.com/en-ca/fabric/data-factory/pipeline-landing-page),
[Tableau Prep, get started](https://help.tableau.com/current/prep/en-us/prep_get_started.htm),
[Databricks, Lakeflow Designer](https://docs.databricks.com/gcp/en/designer/interface),
[Foundry, preview a pipeline](https://www.palantir.com/docs/foundry/pipeline-builder/outputs-preview-pipeline),
[Hex, execution model](https://learn.hex.tech/docs/explore-data/projects/project-execution/execution-model),
[Kestra issue 19338](https://github.com/kestra-io/kestra/issues/19338),
[dbt, the archived visual editor page](https://docs.getdbt.com/docs/cloud/visual-editor-interface).
Leadership: [IHI, the SBAR tool](https://www.ihi.org/library/tools/sbar-tool-situation-background-assessment-recommendation),
[AR 25-50 (BLUF)](https://corpslakes.erdc.dren.mil/employees/pdfs/AR25-50.pdf),
[PagerDuty, communicate with stakeholders](https://support.pagerduty.com/docs/communicate-with-stakeholders),
[incident.io, incident communication](https://incident.io/blog/incident-communication-best-practices),
[NHS England, Making Data Count](https://www.england.nhs.uk/wp-content/uploads/2019/12/making-data-count-strengthening-your-decisions.pdf),
[Striking a Balance, IEEE TVCG 2022](https://vis.csail.mit.edu/pubs/vis-text-balance.pdf),
[Few, Dashboard Confusion](https://www.perceptualedge.com/articles/ie/dashboard_confusion.pdf).
Motion: [Tversky et al. 2002](https://hci.stanford.edu/courses/cs448b/papers/Tversky_AnimationFacilitate_IJHCS02.pdf),
[Robertson et al. 2008](https://faculty.cc.gatech.edu/~stasko/papers/infovis08-anim.pdf),
[Brehmer et al. 2020](https://arxiv.org/pdf/1907.03919),
[Chevalier et al. 2014](https://visualcognition.psych.northwestern.edu/publications/ChevalierDragicevicFranconeri2014.pdf),
[Apple HIG, motion](https://developer.apple.com/design/human-interface-guidelines/motion),
[Material 3, easing and duration](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs),
[Carbon, motion](https://carbondesignsystem.com/elements/motion/overview/),
[Memorisely, the basics of UI motion](https://www.memorisely.com/blog/the-basics-of-ui-motion).
Colour: [Healey, perception in visualization](https://www.csc2.ncsu.edu/faculty/healey/PP/),
[ISA, the High Performance HMI overview](https://www.isa.org/getmedia/06130a38-f7af-4b35-8c9c-2c34f25c1977/The-High-Performance-HMI-Overview-v2-01.pdf),
[the Joint Commission on alarms](https://pubmed.ncbi.nlm.nih.gov/23776996/),
[Google SRE workbook, on-call](https://sre.google/workbook/on-call/),
[Carbon, status indicators](https://carbondesignsystem.com/patterns/status-indicator-pattern/).
Read through web search on 2026-11-29 (direct page fetches were blocked by the session's network settings; Memorisely's
page was read in full).
