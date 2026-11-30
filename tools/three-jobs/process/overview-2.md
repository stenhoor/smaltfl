# The overview page, second pass: one day in focus, bound to the calendar

2026-11-30. The owner walked the prototype and is taking it a page at a time, the overview first. This is what they
said, what a study of the page found, and the plan that follows. [DIRECTION.md](../DIRECTION.md) §2 and §3 are changed
to match; where they and this file differ on the overview's layout, this file is the later word.

## What the owner said

> The calendar is doing well. My main concerns are the portion at the top right, [...] the highlight for today of
> what's going on and what's wrong. And it just feels disconnected from the calendar. And then you have two sections
> to the right of that that show kind of a timeline view, like maybe like a news feed, and then the like overall
> posture of the flow [...] I'm not sure if it's one flow or all flows together. [...] with the two sections on the
> right of the calendar, it's a little confusing as to like where your focus is. Like maybe those should only appear
> if you're drilling into something, or maybe only one should appear and you should be able to swap between the two
> views. [...] how we can make it where the thing that I should be the most interested in, which is, hey, today
> something is wrong, can be more attached to where the problem is and how I can go address it.

Three concerns: the top-right cards are cut off from the calendar; two columns beside the calendar split the focus,
and the score does not say what it covers; today's problem is not tied to where it is nor to the way to address it.

## What the study found

Two researchers searched for published practice (this machine can search the web and cannot open pages, so each
finding below says where it rests on a search result's quotation and where on memory). Three designers each read the
page from screenshots through one lens (the engineer on call, an information designer, a product lead) and proposed a
layout without seeing each other's. All three proposed the same one, and it is what the research points to.

**The page as built, measured** (1440×900, the paused morning):

- **A day's detail lives in three places.** Today's is in two cards at the top right; a selected day's takes the
  middle column; a day pointed at gets a floating card. There is no one place for "the day in focus".
- **Two selections at once.** The headline, the cards and *Decide* are always about today; the calendar's own
  selection moves only the middle column. Select Mon Mar 11 and the page speaks of Wed 27 at the top and Mon 11 in
  the middle.
- **Nothing binds the cards to the day.** They stand about 820 px from today's cell, on another surface, in the band
  above the month's head; the only connector joins one card to the other; nothing in them repeats the cell (the date
  is 12 px inside a chart). Proximity, common region and connectedness all group them with the page's head, not with
  the day. *Decide* is 535 px from the day it decides and about 700 px from the evidence for it.
- **Five things at the largest size.** The two lines of the headline, "21 of 27", "6" and "93.6", the last three on
  one baseline like a row of dashboard tiles: after the headline the eye has no second step.
- **Three columns of equal weight**, and the third is about something else: the calendar and the notes are about the
  pipeline's days; the score is what the data says about the bank's controls. Nothing says the score covers the whole
  estate, so the owner could not tell.
- **Today's pause is said six to eight times** and rose stands in about eleven places, in two clusters 600 px apart,
  which reads as two problems. The mark for the day that may be quoted is rose though nothing about it waits.
- **Smaller things**: the notes leave holes where they keep level with their weeks; *Calendar | Timeline* stands over
  the score, far from the calendar it changes; today's cell, the page's subject, is its smallest part.

**What practice says, as rules for this page** (sources at the foot):

1. *One detail pane that follows the selection, and something is selected when the page opens.* Material's
   list-detail layout, PatternFly's primary-detail, Airflow's grid with its one details panel; SAP Fiori: select the
   first item rather than leave the pane empty.
2. *The selection is shown in both places.* A selected state on the cell that is not the colour of its state, and a
   pane whose title names the cell (Apple's split views: the selected appearance "clarifies the relationship between
   the content in various panes"; PatternFly).
3. *The alert stands at the thing it is about.* Carbon: an inline notification sits by its item, in its container,
   until it is resolved; Grafana shows an alert's state on the panel it concerns; Prefect marks failures in the
   history chart itself; Statuspage puts a day's incidents at that day's bar.
4. *A shared region binds harder than a line, and a line harder than nearness* (Palmer, by way of NN/g).
5. *One accent, in one region.* A single hue is found at once whatever surrounds it; as soon as several unrelated
   things share it, it is not (Healey and Enns; Ware). At most two things at the largest size (NN/g).
6. *Details on demand* (Shneiderman): what is on the first screen says it matters, so history and the score come by
   their own controls (NN/g on progressive disclosure). Views are added sparingly (Baldonado and others).
7. *Say what a figure covers, and keep "did it run" apart from "what the data says"* (dbt names what a health tile
   covers; SRE practice keeps the two apart).
8. *The conclusion first, the action last, in one block* (BLUF; SBAR; Datadog's and PagerDuty's incident pages):
   status, what it reaches, the evidence, the recommendation, then the button.
9. *Pointing previews, pressing decides.* Nothing needed to act lives only in a hover card (NN/g; WCAG 1.4.13).
10. *On a phone, one surface at a time*: the month, with the selected day's detail above or under it (the iPhone's
    month view; Material's compact width).

## The plan

**One sentence: the day in focus gets one panel, bound to its cell in the calendar, and everything about that day
lives there: what is wrong, where, what waits, and the button.**

```
 March 2024 ‹ ›   ‖ 1 waits · 21 of 27 went out on their own · 5 decided · 5 unusual      [Calendar|Timeline]
 All four flows · 20 files a day                                                              [ Day | Month ]
                                                        ┌──────────────────────────────────────────────────┐
  Mon   Tue   Wed   Thu   Fri   Sat   Sun               │ WED MAR 27 · TODAY                 ‖ Paused 15 min │
                           1     2     3                │ Today is paused.                                   │
   4   [5]   [6]   [7]     8     9   [10]               │ Access reviews arrived empty.                      │
 [11]   12    13    14    15    16   [17]               │ Readers see Tue Mar 26 · ⧗ 11 of 40 outputs wait   │
 [18]  [19]   20   [21]   22   [23]   24                │                                                    │
  25    26  ▐27▌    28    29    30    31                │ Why   Access reviews · Evidence feeds              │
             └──────────────────────────────────────────◀  0 rows ┃ // ▁▃▇▇▃▁ 1,433–1,437 usual            │
                                                        │ What waits   ▪▪▫▫▪▫▪▪  App scorecard, Coverage, +9 │
                                                        │ Recommended: keep Tue 26 until the file is sent    │
                                                        │ [ Decide  D ]   See why →   Open the day →         │
                                                        │ 05:25 20 files arrived · 05:26 held by its check   │
                                                        └──────────────────────────────────────────────────┘
```

**What stands where.**

- *The month's head*, over the calendar: its name with previous and next; one line of counts in body type that also
  filters ("‖ 1 waits · 21 of 27 went out on their own · 5 decided · 5 unusual": pointing at one lights its days);
  under it, what the page covers ("All four flows · 20 files a day"). *Calendar | Timeline* sits on the calendar.
- *The calendar*, at the left, drawn as it is. The large "21 of 27" leaves the empty cells.
- *One panel*, at the right, as tall as the calendar. It is always about the selected day, and a day is always
  selected: the oldest day that waits, else today.

**How the panel is bound to its day**, by four means at once: the selected cell is ringed (the action colour, so it
is never mistaken for a state); a thin line in the day's own colour (rose while it waits, ink otherwise) runs from
the cell along the foot of its week to the panel's edge and ends in a notch there, level with the day; the panel's
first line repeats the cell ("WED MAR 27 · TODAY" with its mark); and the two stand on the same raised surface.
Selecting another day moves all four together.

**What the panel says**, conclusion first and the action last:

1. The headline in two tones, moved here from the top of the page: "Today is paused." "Access reviews arrived
   empty." Then what it reaches: "Readers see Tue Mar 26 · 11 of 40 outputs wait".
2. *Why*: the file and the flow it belongs to (which says where the problem is), and its picture at the panel's
   width, with numbers on its axis.
3. *What waits*: the forty outputs as squares, the eleven named ("App scorecard, Coverage and 9 more").
4. The recommendation as a sentence, then the page's one filled button, *Decide*, with *See why* (the pipeline on
   that day) and *Open the day* beside it. The button is there only while the selected day waits.
5. The day so far, as a short timeline.

**The other content is one switch away, in the same panel: Day | Month.** *Month* holds what the two columns held:
the days that needed someone, as a tight dated list (pressing one selects it and returns to *Day*), and the score,
named for what it covers: "Control Posture · all four flows · 2,416 applications", with its line, last month's range
and the day that may be quoted. This is the second of the owner's two ideas (one panel that swaps), chosen over
showing the side only on a drill-in because a panel that comes and goes moves the calendar and leaves a quiet
morning blank.

**The other states.**

- *A quiet morning*: nothing is rose and nothing is filled. Today is selected and ringed; the panel opens on *Month*,
  whose first line is today's ("Today went out on its own. 20 files arrived and every check passed."), with the
  month's list and the score under it.
- *A past day selected while a day waits*: the panel is that day's (its title, its picture, its story as built, *Open
  the day*, *Compare versions*). One line pinned at the panel's top keeps today in sight, "‖ Wed Mar 27 still waits ·
  Back to it", as a link. Today's cell keeps its rose. Esc goes back.
- *The month over, a day still waiting* (Mon Apr 1): the page opens on March, on Wed Mar 27, titled "WED MAR 27 ·
  WAITING 5 DAYS". A line over the calendar says how today itself went, with the way to April.
- *A narrow window and a phone*: one column. The panel comes first as a card whose head is the selected day's week
  as a strip of seven days, the day ringed (the strip does what the line and notch do on a desk); then the month's
  head and the calendar; *Month* folded under them.

**What leaves the page**: the two cards at the top right and their connector (their content is the panel's *Why* and
*What waits*); the three large figures; the notes and the score as standing columns; rose anywhere but today's cell,
the line to the panel and the panel's own marks.

**What stays**: the calendar's drawing, its hover cards as previews, its keys, Timeline, the young month's companion,
every hook the walkthroughs press.

## As built, and where it departs from the plan

Built by one designer from this plan, judged against the old page by three reviewers who had not seen the plan's
reasoning (one held it to the owner's three concerns, one to craft, one to behaviour and to the record), finished by a
fourth from their findings, then looked at by the lead at every size. All three reviewers said the structure answers
the three concerns at 1440 and listed what did not yet; what they found changed the plan in these places:

- **The line is the selection's, not the state's, and it ends where the day is named.** One stroke in the action
  colour leaves the selected cell along its ring's own foot, runs along the foot of the week to the gutter, up the
  gutter and into the panel's head, and ends in a notch at the tab that repeats the cell. The plan's line was in the
  day's colour and ended level with the week: there the notch pointed at the middle of the panel, 490 px below the
  line that names the day, and a rose line beside a blue ring read as two things. Rose stays on the cell's wash and
  on the panel's state.
- **Day | Month are the panel's own tabs, in its head.** The Day tab is in the cell's words ("Wed Mar 27 · Today",
  "Wed Mar 27 · waiting 5 days"), the Month tab is the month's name, the day's state and the minutes waited stand at
  the right. The plan's separate switch and title line made two look-alike switches on a diagonal.
- ***Calendar | Timeline* stands beside the month's name**, in the head of what it changes.
- **The count that waits names its day** ("‖ Wed Mar 27 waits" where the plan had "1 waits"), and a press on it
  selects that day: the first words at the top left say what is wrong and lead to it.
- **One link beside *Decide*.** *See why* and *Open the day* both went to the pipeline on that day, so a day that
  waits says *See why* and any other day *Open the day*. The arrows that stepped to the day before or after that
  needed someone are gone from the panel: the raised days and *Month*'s list do that.
- **The day so far is folded to its latest step** ("05:25 20 files arrived. 2 steps"), so the panel ends at the
  calendar's foot and its last strong thing is the button. A press opens every step.
- **An ordinary day says more than ticks and squares**: its files flow by flow, "40 of 40 outputs published" as one
  line, and the score with the month's line up to that day.
- **Two columns hold from 860 px of room**, so a 1180 window keeps the calendar beside the panel. One column below
  that (a tablet upright, a phone), the panel first under the week's strip.
- **Smaller things**: the keyboard's place on a day is a dashed outline outside the cell, never like the ring; after
  a decision, by the button or the D key, the page stays on that day; a day that is not the one waiting sets its
  headline at 20, so the page's one 24 is the day that waits; a hover card opens inside the view on every column;
  the counts never leave a dot alone at a line's end.

Measured on the paused morning at 1440×900: 205 visible words, one filled button, the sizes 12, 13, 15, 20 and 24,
nothing past the window's edge at any of the four sizes; `node scripts/smoke.cjs --only overview --all` passes on
every scenario, light and dark.

Left as it is: at month-end the line over the calendar says how today went and offers no way to April (the record
holds February and March); a February day selected under a young March draws a long line up the gutter.

## The fork not taken, for the owner to overrule

The headline leaves the page's top left, the spot read first. All three designers accepted that: the panel's headline
is the largest type on the page, today's cell is the only filled rose, the line leads from one to the other, and the
month's first line begins "Wed Mar 27 waits". The other way round is possible with the same binding: **the panel at the left
and the calendar at the right**, which keeps "Today is paused." at the top left and makes the calendar the context
beside it. It reads verdict-first, at the cost of the usual order (pick on the left, detail on the right) and of a
heavy left side beside the rail. If the right-hand panel reads as secondary when walked, this is the next thing to
try.

## How we will know

Against the owner's three concerns, on screenshots: the cause, what waits and *Decide* stand in one region with a
visible join to today's cell; at 1440 no more than two columns stand under the month's head; the score is not on the
first screen unless asked for, and where it stands it says what it covers; one thing at the largest size; rose in one
region and in the frame's badge; a past day selected changes one panel and nothing else; the quiet morning looks
finished; the phone shows today's problem and *Decide* before the calendar.

## Sources

### A calendar and the detail of one day

- In Material's list-detail canonical layout, picking an item in the list updates the detail pane to show that item. On expanded widths both panes show at once. On medium and compact widths only one shows, list or detail, depending on what the person did last. The list keeps a fixed width and the detail pane flexes. [Android developers, Canonical layouts / ListDetailPaneScaffold](https://developer.android.com/guide/topics/ui/layout/canonical-layouts)
- SAP Fiori for Android, which builds on Material 3, says the selected list item should be highlighted or otherwise marked visually. When nothing is selected yet, it recommends selecting the first item and showing its details rather than leaving the pane empty. [SAP Fiori Design for Android, List-Detail](https://www.sap.com/design-system/fiori-design-android/v26-4/layouts/list-detail/list-detail)
- PatternFly's primary-detail pattern requires a selected state on the row or card that currently fills the details pane. If the drawer is open and nothing is selected, the pane shows an empty state that asks for a selection. The older v5 guidance says the drawer's title should tie back to the selected item, and that on mobile only one of the two shows at a time. [PatternFly, Primary-detail design guidelines (current and v5 archive)](https://www.patternfly.org/patterns/primary-detail/design-guidelines)
- Apple's split-view guidance says to keep the current selection highlighted in every pane that leads to the detail view. In Apple's words, the selected appearance 'clarifies the relationship between the content in various panes and helps people stay oriented.' WWDC23 defines an inspector as a view that shows more detail about the selected content. [Apple Human Interface Guidelines, Split views; WWDC23 session 10161](https://developer.apple.com/design/human-interface-guidelines/split-views)
- An inspector should change its content, or what it enables, as soon as the selection or focus changes. It shows nothing that is unrelated to the selection. [Mario Guzmán, Inspector Guidelines (third party, follows the macOS conventions)](https://marioaguzman.github.io/design/inspectorguidelines)
- Shneiderman's mantra is 'overview first, zoom and filter, then details-on-demand'. Details on demand means the person selects an item or group to see its details. They are not shown unasked beside the overview. [Shneiderman, 'The Eyes Have It' (1996)](https://webspace.science.uu.nl/~telea001/uploads/VACourse/Shneiderman96.pdf)
- In GitHub's contribution graph, clicking a day cell filters the 'Contribution activity' list under the graph to that day, and Shift-click selects a range. Since 2023 the graph can be moved through with the keyboard, and Enter applies the filter. The graph and the list are one view: the list is the graph's selected day. [GitHub blog 'Viewing past contributions'; GitHub changelog 2023-03-02](https://github.blog/changelog/2023-03-02-accessibility-improvements-for-the-contribution-graph/)
- In Airflow's Grid view, clicking a task instance's status box or a run's duration bar updates one details panel beside the grid. One panel changes with the selection; there are not several fixed panels. The Calendar view is described as a long-range picture of success and failure, with no panel of its own named. [Apache Airflow UI docs, 2.11.2](https://airflow.apache.org/docs/apache-airflow/2.11.2/ui.html)
- Dagster rolls an asset's health up to the most severe status among its parts: latest materialization, freshness and checks. Clicking a run opens a separate run details page with timing, errors and logs. So the overview carries the worst state and the detail lives one click away. [Dagster docs, Asset health status; Webserver UI](https://docs.dagster.io/guides/observe/asset-health-status)
- Atlassian Statuspage's bar-a-day uptime showcase puts each day's detail at the bar. Hovering a day shows that day's outage duration and its related incidents, and links them. The detail is anchored to the mark, not listed in a separate panel. [Atlassian community announcement 'enhanced Uptime Showcase tooltips'; Statuspage support docs](https://support.atlassian.com/statuspage/docs/display-historical-uptime-of-components)
- In month view, the iPhone Calendar app has a list toggle that splits the screen: the month grid on top and the selected day's events in a list below it. Tapping a day changes the list. The detail sits under the grid in the same column, not in a column beside it. [Apple iPhone User Guide; MacRumors forum](https://support.apple.com/ml-in/guide/iphone/iphfd1054569/12.0)
- Outlook's month view had an agenda pane on the right for the selected day. Users called its removal in new Outlook a regression and asked for it back, which suggests people value a day pane that follows the selected day beside the month grid. [Microsoft Q&A threads; Microsoft support 'Change how you view your Outlook calendar'](https://learn.microsoft.com/en-us/answers/questions/5817237/how--show-detailed-events-on-a-monthly-calendar)
- Notion offers three ways to open an item from a database view: side peek (the screen split in two), center peek (a box over the view) and full page. Calendar views default to center peek, while table, board, timeline and list default to side peek. The default is set per view, and a button grows a peek to full page. [Notion release notes 2022-07-20; MakeUseOf](https://www.notion.com/releases/2022-07-20)
- DateLens, a fisheye calendar, grows the focused day in place and shrinks the others. In two studies it beat the Pocket PC calendar on complex tasks, especially those spanning long periods, but not overall: with 11 participants in an early benchmark the total time difference was not significant (p=.08). The cost is distortion: other days become too small to read. [Bederson, Clamage, Czerwinski, Robertson, ACM TOCHI 2004](https://faculty.cc.gatech.edu/~stasko/7450/Papers/bederson-tochi04.pdf)
- In coordinated multiple views, brushing and linking means items selected in one view are highlighted in the others. Roberts names 'indicating to the user how the different views are linked' as a standing challenge. Baldonado et al. (2000) give eight guidelines for when to use several views. Among them is parsimony: use several views sparingly, because each adds cost to learn and room it takes. [Roberts 2004/2007 (via secondary sources); Baldonado, Woodruff, Kuchinsky, AVI 2000](https://www.cs.kent.ac.uk/pubs/2004/1822/content.pdf) *(from memory, not checked here)*
- In a survey of 106 annotated charts from six news graphics desks, Amanda Cox of The New York Times is quoted calling the annotation layer 'the most important thing we do'. Datawrapper's guidance is to put explanations as close to the data as possible. On narrow screens it numbers the annotations and moves them below the chart, with the number kept at the mark. [Ren et al., ChartAccent (PacificVis 2017); Datawrapper blog and Academy](https://sites.cs.ucsb.edu/~holl/pubs/Ren-2017-PacificVis.pdf)
- NN/g describes a dashboard as at-a-glance information people can act on quickly. Position and length are the strongest encodings, and color makes an outlier stand out. Tableau's eye-tracking found that very large numbers pull attention straight to themselves, and that high-contrast areas act as guideposts that must be used sparingly. [NN/g 'Dashboards: preattentive'; Tableau eye-tracking study](https://www.nngroup.com/articles/dashboards-preattentive/)
- NN/g: tooltips appear on hover or keyboard focus, are not normally available on touchscreens, and must not carry anything vital to finishing the task. Design-system guidance generally puts richer, actionable content in a click-triggered popover that stays anchored to its trigger and closes on Escape, with focus returning to the trigger. WCAG 1.4.13 asks that content shown on hover can be dismissed without moving the pointer. [NN/g Tooltip guidelines; PatternFly popover; Harvard accessibility technique](https://nngroup.com/articles/tooltip-guidelines)
- Google Calendar month view: clicking an event opens a card anchored to it, and clicking '+N more' opens a small panel for that day, anchored over the day cell. Google Flights' date grid highlights a selected cell and shows its fares under the grid. Airbnb's date picker marks the selected range in the grid itself. In all three, the selection stays visible in the grid while the detail shows. Product behaviour as remembered *(from memory, not checked here)*
- An expanding row under the selected week (the 'details row', as in Apple's Photos years grid or an iTunes-style album expander) keeps detail attached to its place at no distortion. It costs layout shift: the weeks below move down, and the expander often carries a notch pointing at the selected cell. When several items can be open, it becomes hard to compare them (NN/g on accordions: interaction cost and lost context). [NN/g 'Accordions on desktop' (cost of one-at-a-time panels); expander-row convention as remembered](https://www.nngroup.com/articles/accordions-on-desktop/) *(from memory, not checked here)*
- When one panel changes with the selection, it is right where the panels show different facets of the same selected thing (Airflow's details panel, an Apple inspector). Several fixed panels side by side are right where each answers its own standing question at a glance and the person compares across them; Few's 'single screen' dashboard is the case. When fixed panels sit beside an interactive view, people cannot tell which panel follows the selection unless the panel says so in its header. Stephen Few, Information Dashboard Design; synthesis of the Airflow and Apple findings *(from memory, not checked here)*

Not found by search: Linear's issue peek and its keyboard preview (the Notion search returned nothing on Linear); Fantastical's month view with its day list; Prefect's run calendar (no results); Google Calendar's '+N more' day popover and Google Flights' or Airbnb's date grid behaviour from their own docs: these rest on my knowledge only; The wording of Baldonado, Woodruff and Kuchinsky's eight guidelines (only secondary mentions found; the parsimony rule is from memory); NN/g's 2014 'Accordions are not always the answer' article, and any NN/g piece comparing in-place expansion with a side panel; Material Design 3's own list-detail page on m3.material.io (only the Android and SAP versions came back); The text of Apple's inspector guidance on the current HIG, beyond the split-view and panels pages; Ware's and Tufte's work on focus plus context and annotation at the mark (not searched; out of budget)

### One focus on a page that monitors something

- Dagster+ gives every asset one combined health status (Healthy, Warning or Degraded, merging its last materialization, freshness and checks). The same status shows on the home page, in the catalog and in the lineage view, so the thing that is wrong carries its state wherever it is drawn, and the home page doesn't keep a separate alert widget. [Dagster docs, asset health status](https://docs.dagster.io/guides/observe/asset-health-status)
- Dagster's older Overview > Asset Health page listed failed and missing materializations and check warnings and errors. Its Timeline belongs to the runs view, not the health overview: history and current health sit on separate tabs. [Dagster changelog and docs](https://docs.dagster.io/guides/observe/asset-health-status)
- Airflow 3's Home page leads with component health and links to DAGs filtered by status (for example, failed DAGs). Later versions add success and failure rates over a chosen time range. In the Grid view a failure is a coloured cell in a row a task and a column a run, and clicking the cell opens its logs and its actions (clear, mark success or failed). The failure, where it sits and what to do are one cell and one click. [Apache Airflow 3 UI docs](https://airflow.apache.org/docs/apache-airflow/stable/ui.html)
- Prefect's home page marks failures as red bars inside the Flow Runs histogram, inside the history chart itself, rather than in a separate alert panel. [Prefect v3 docs, Debug a data pipeline tutorial](https://docs.prefect.io/v3/tutorials/debug)
- dbt's data health tile reports two plain states, 'Data may be stale' and 'Data quality degraded', at the dashboard that uses the data, and links back to the catalog. A model is degraded when it failed to build, has failing tests or reads stale sources. The status is stated where it is consumed, with its scope (the exposure) named. [dbt docs, data health tile and signals](https://docs.getdbt.com/docs/explore/data-tile)
- Grafana ties alert state to the panel it concerns: a time series panel linked to an alert rule shows a heart icon by its title (a broken red heart when alerting) and coloured annotations on the graph where the state changed. The separate Alert list panel shows only what is active now, with no history and no time-range filter. Grafana keeps 'now' and 'history' apart and puts the state on the chart it is about. [Grafana docs, view alert state](https://grafana.com/docs/grafana/latest/alerting/monitor-status/view-alert-state/)
- Datadog's Watchdog root cause analysis has three parts: root cause (a change in state, such as a deployment), critical failure (the symptom) and impact (the services and users affected, indirect ones included). Datadog's incident Overview tab records customer impact with a start, an end or 'ongoing', and a scope. [Datadog docs, Watchdog RCA and Incident Details](https://docs.datadoghq.com/watchdog/rca/)
- Monte Carlo marks incidents on the lineage graph against the objects they concern, and its impact radius reaches downstream BI reports and their users. Each incident carries an owner, a severity and a status (for example, investigating). [Monte Carlo product pages; GitLab handbook on Monte Carlo](https://www.montecarlodata.com/platform/data-lineage-impact/)
- Vercel shows a failed deployment's status next to its name in the list. On the deployment's own page, a summary of the error sits in the preview section, with the logs behind it. The summary sits on the failing thing, and the detail is one step deeper. [Vercel docs, troubleshoot a build](https://vercel.com/docs/deployments/troubleshoot-a-build)
- Sentry's Issue Summary tells 'what is going wrong at a glance' at the top of the issue, and the suggested fix sits further down the same page. Sentry's AI fix works in three steps: root cause, solution, then code. [Sentry docs, Issue Details and AI suggested solution](https://docs.sentry.io/product/issues/issue-details)
- PagerDuty keeps impact (the business services affected, picked in the Status Updates tab) and the timeline (every status change and action) as separate tabs of the incident page. Where several incidents hit one service, the dashboard shows only the highest priority beside it: one mark a thing, the worst. [PagerDuty support docs, status dashboard](https://support.pagerduty.com/docs/status-dashboard)
- Linear's Inbox has a Priority tab that splits what needs you from other updates. Opening an item gives a single-item view where the actions are taken (J/K to move between items). Triage happens one item at a time, with its actions next to it. [Linear changelog 2026-09-03 and Inbox docs](https://linear.app/changelog/2026-09-03-priority-inbox)
- Carbon says an inline notification sits near the item it concerns, inside that container, and persists until it is resolved. A banner is for system-wide messages, goes at the top of the content area it relates to, shows one at a time and is not sticky. A message about one thing belongs inline at that thing, not in a separate box. [IBM Carbon Design System, notification usage and pattern](https://carbondesignsystem.com/components/notification/usage/)
- NN/g on visual hierarchy: make at most two elements big so they stand out ('if everything is contrasted, then nothing stands out'), and use about two primary and two secondary colours. Smashing Magazine adds that most people can tell apart about three levels of dominance. [NN/g, Visual Hierarchy in UX; Smashing Magazine, Dominance, Focal Points and Hierarchy](https://www.nngroup.com/articles/visual-hierarchy-ux-definition/)
- NN/g on progressive disclosure: whatever appears on the initial display tells users it is important, and too many options there 'fails to focus users' attention on truly important issues'. Several secondary displays, each opened by its own control on the initial display, are better than a third level. [NN/g, Progressive Disclosure (Nielsen)](https://nngroup.com/articles/progressive-disclosure/)
- NN/g treats proximity as a strong default that can overpower similarity of colour or shape. Nielsen's own article cites Palmer (1992): a shared border (common region) can override proximity and similarity, and connectedness beats proximity when the two compete. A TVCG study found connectedness adds little when it only repeats proximity. In practice: a connector line between two cards that already sit side by side binds them only weakly to each other, and binds neither to the calendar below. [NN/g on proximity and common region; Nielsen at UX Tigers; Pocket Universal Principles; TVCG 2014](https://www.uxtigers.com/post/gestalt-principles)
- Preattentive pop-out: a single unique hue is found in constant time whatever the number of distractors (Healey). A target defined by a combination of hue and shape needs serial search. So the one urgent cell should differ from everything else by one feature (its hue) that no other element on the page shares. [Healey and Enns 2012 (TVCG), as quoted in UBC lecture slides; Ware via arXiv 2601.20080](https://www.csc2.ncsu.edu/faculty/healey/download/tvcg.12a.pdf)
- In practice and in Healey's and Ware's demonstrations, pop-out holds when one item, or very few, carries the accent; it fails as soon as several unrelated elements share the alert colour. Ware advises reserving a strong colour for the few things to be found quickly. No number was found in the search. Ware, Information Visualization: Perception for Design *(from memory, not checked here)*
- Few's 13 common dashboard mistakes include 'Exceeding the boundaries of a single screen' (fragmenting data into separate screens or tiny slices), 'Arranging the data poorly' and 'Highlighting important data ineffectively or not at all'. He defines a dashboard as information arranged on a single screen so it can be monitored at a glance. [Stephen Few, Information Dashboard Design; 'Common Pitfalls in Dashboard Design' (via slides and The Data School summary)](https://www.thedataschool.co.uk/anh-vu/are-you-making-these-13-dashboard-design-mistakes-part-2)
- Esri's dashboard guidance, citing Few: the most important elements should be the largest and sit in the most prominent places, in the upper left, with the least important at the lower right. A common problem is too much colour; use colour only for data differences. [Esri ArcGIS Dashboards, author effective dashboards (citing Few 2017)](https://enterprise.arcgis.com/en/portal/10.6/use/author-effective-dashboards.htm)
- Few also warns that separate boxes with borders and backgrounds fragment a display: white space alone should group, and borders should be used sparingly, since each framed box reads as a separate item. A row of equal tiles each with its own big number gives every figure the same rank. Stephen Few, Information Dashboard Design (chapter on effective dashboard display media and design) *(from memory, not checked here)*
- Operational health and outcome measures are kept apart and labelled with their scope. dbt names the exposure a tile covers. Grafana's alert list can be limited to 'this dashboard'. Google's SRE practice separates SLO status (what users get) from cause-oriented alerts. A figure without its scope (one flow or all) is a known source of misreading. dbt docs; Grafana docs; Google SRE book, Monitoring Distributed Systems *(from memory, not checked here)*
- BLUF, from Army writing guidance and the Air Force's Tongue and Quill: the recommendation, conclusion or most important information comes first, ideally in one sentence. Garner adds that it works best when the reader already knows the mission and wants a recommendation. SBAR (Situation, Background, Assessment, Recommendation) backs up a BLUF, and the Assessment states a conclusion even when no action is needed. [Wikipedia BLUF; JMU Army style lesson; Bryan Garner, ABA Journal; Catalyst Coaching on SBAR](https://en.wikipedia.org/wiki/BLUF_(communication))
- Statuspage incident templates and the major cloud status pages put the current state and impact first ('Investigating: X is degraded for some users'), then updates newest first. Cause and resolution come in later updates. The layout reads impact, then what is being done, then history. Atlassian Statuspage incident templates; status pages generally *(from memory, not checked here)*

Not found by search: Dagster+ new UI's home page layout in detail: whether it leads with a failing-assets list or with a timeline (only health-status docs were found); Datadog SLO list and monitor summary page layout, and how Watchdog stories are placed on dashboards; Airflow 3 Home page: whether its failed counts link into the grid's failing cell (docs didn't say); Monte Carlo's official docs for its incident feed layout (only marketing pages and a customer handbook were found); NN/g's F-pattern article, and NN/g on dashboards or operational vs analytical dashboards: not searched for want of calls; Few's exact wording on borders and boxes fragmenting a display, and on equal-weight KPI tiles: given from knowledge, not from a quoted source; A published number for how many competing accents a screen can carry (Healey and Ware searches gave the mechanism, not a count); Atlassian Statuspage incident template wording: given from knowledge; Linear's Triage view (accept, decline, snooze) in its own docs: the search returned only the Inbox
