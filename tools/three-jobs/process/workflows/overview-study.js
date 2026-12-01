export const meta = {
  name: 'overview-study',
  description: 'Study the prototype overview page against the owner feedback: outside research by web search, and independent critiques with a proposed layout each',
  phases: [
    { title: 'Study', detail: 'researchers search for practice; critics read the page from screenshots and propose a layout' },
  ],
}

const T = '/home/user/smaltfl/tools/three-jobs'
// Scratch space: pass { scratch: '<this session's scratchpad>' } in args.
const S = (args && args.scratch) || '/tmp/three-jobs-scratch'
const SHOTS = `${S}/proto/ov2/current`

const OWNER = `THE OWNER'S WORDS (2026-11-30, after walking the prototype; they are the product's owner and a data engineer):
"This is a huge step in the right direction. [...] My initial thoughts on the overview page is that the calendar is doing well. My main concerns are the portion at the top right, I think is what you're trying to use as like the highlight for today of what's going on and what's wrong. And it just feels disconnected from the calendar. And then you have two sections to the right of that that show kind of a timeline view, like maybe like a news feed, and then the like overall posture of the flow that we're working on, I guess, or the overall flow. I'm not sure if it's one flow or all flows together. My concern is that with the two sections on the right of the calendar, it's a little confusing as to like where your focus is. Like maybe those should only appear if you're drilling into something, or maybe only one should appear and you should be able to swap between the two views. I'm not sure which way would be best there. I also am interested in how we can make it where the thing that I should be the most interested in, which is, hey, today something is wrong, can be more attached to where the problem is and how I can go address it. I think you're trying to do that in the top right again, but again, it just feels very disconnected from the calendar, and I'm not sure exactly why or how to fix that. But if we could go do some UI research and come up with a good plan on that."`

const PAGE = `THE PAGE. The landing page ("Overview") of a working prototype of smaltfl, a data-pipeline product, on a demo estate called Larkspur (a bank's control data: twenty daily files from four flows are checked, joined and published as forty tables; a day whose file fails a check is "paused" until a person decides what readers get). As built today, at 1440x900, top to bottom: a two-tone headline at the top left ("Today is paused." in ink, "Access reviews arrived empty." in muted), a line under it ("Readers see Tue Mar 26 · 11 of 40 outputs wait"), the one filled button Decide with "Recommended: Keep Tue 26" and a link "See why"; AT THE TOP RIGHT two small cards joined by a connector: the cause (the file Access reviews: its 0 rows against the usual 1,433 to 1,437, drawn as a distribution) and Outputs (forty squares, eleven of them waiting). Under these, a month: its name with previous and next, a Calendar | Timeline switch, then THREE COLUMNS side by side, each headed by a large figure: (1) the calendar: "21 of 27 went out on their own" set in the empty cells before the 1st; an ordinary day is a numeral over a strip of ticks (a tick a file), a day that needed someone is a raised tile with one glyph, today is the one rose cell at the bottom; (2) "6 needed a decision" over notes placed level with their weeks ("5-6 Logging · As is, then new level", "11 Backups · Corrected", "27 Access reviews · Paused"); (3) "Posture score 93.6 of 100" with a line chart of the month, "Quote Tue Mar 26", and two small figures (checks failing, with evidence). Pointing at a day opens a hover card with its picture; selecting a day replaces the notes column with that day's story (a timeline). The left rail (the app frame) lists the views and the four flows, each with a strip of the month.
Screenshots (open them with the Read tool; they are PNG): ${SHOTS}/owner-screenshot.png (the owner's own, dark), empty-light.png, empty-dark.png (the same, as built), empty-hover.png (a day pointed at), empty-selected-mar11.png (a past day selected: its story in the middle column), quiet-light.png (a day with nothing wrong), monthend-light.png (the month complete, a day five days late still waits), young-light.png (the fifth of the month, with the month before under it), empty-1180.png, empty-phone.png and empty-phone-full.png.
Background, to read as far as it helps: ${T}/BRIEF.md (what the owner asked for the first time: sections 1, 2, 4), ${T}/DIRECTION.md sections 2, 3 and 5 (what this page was meant to be), /home/user/smaltfl/docs/research/ui-month-overview.md (earlier research on a month screen and the panel for a day), /home/user/smaltfl/docs/research/ui-three-jobs.md (the review this prototype follows).`

const TASKS = {
  r1: { kind: 'research', label: 'research:calendar-and-detail',
    task: `YOUR QUESTION: how do well-made interfaces attach the detail of ONE item to the place it sits in a calendar, a grid or a timeline, and how do they show one focus beside an overview? Cover, with named products and published guidance: (a) a month grid with the selected day's content beside or under it (Apple and Google Calendar, Outlook's agenda pane, Fantastical; GitHub's contribution graph that lists a day's activity; Airflow's calendar and grid views, Dagster's timeline and asset health, Prefect's run calendar; status pages with a bar a day); (b) master-detail and inspector panes whose content follows the selection (PatternFly primary-detail, Material's list-detail canonical layout, Apple's inspector and split view guidance, Linear's and Notion's side peek), and what makes the selected item and its pane read as one thing (a selected state, the pane's title echoing the item, a shared surface, a caret or notch, a connector); (c) detail opened in place: an expanding row under the week (Google Flights' and Airbnb's date grids), anchored popovers and callouts with a caret, focus plus context and fisheye calendars (Bederson's DateLens), and what each costs (layout shift, distortion, occlusion); (d) linked views: brushing and linking in coordinated views, Shneiderman's overview first, zoom and filter, then details on demand, annotation layers that put the note at the mark (the way news graphics annotate a chart); (e) one panel that changes with the selection, against several fixed panels side by side: when each is right.` },
  r2: { kind: 'research', label: 'research:focus-and-incident',
    task: `YOUR QUESTION: on a landing page that monitors something, how is "something is wrong right now" tied to WHERE it is wrong and to WHAT TO DO about it, and how is one focus kept when the page also carries history and a score? Cover, with named products and published guidance: (a) the home or overview screens of data-pipeline and observability tools, and what they lead with when something is failing: Dagster+ (overview, asset health, timeline), Airflow 2 and 3 home and grid, Prefect's dashboard, dbt Cloud, Monte Carlo and other data-observability incident feeds, Datadog (monitors, SLO status, Watchdog), Grafana alerting, PagerDuty, Sentry, Vercel, Linear's triage and inbox; (b) the alert in context: an inline banner or callout at the thing that is wrong against a separate widget; one primary action a screen; what incident pages say first (summary, impact, cause, what to do); (c) visual hierarchy and a focal point: NN/g on visual hierarchy, on the F-pattern and on progressive disclosure; Gestalt proximity, common region and connectedness (which of them binds two things hardest); preattentive pop-out and how many competing accents a screen can carry; (d) dashboards: Stephen Few on fragmenting a dashboard into separate boxes and on putting the most important thing at the top left; equal-weight KPI tiles as an anti-pattern; an operational view against an outcome view on one page (a pipeline's health against what its data says) and how tools separate or label the two and state what a figure covers (its scope); (e) telling it to leadership: the conclusion first (BLUF, SBAR, the inverted pyramid), one sentence, one figure, what to say with it.` },
  c1: { kind: 'critique', label: 'critique:on-call',
    task: `YOUR LENS: you design incident-first tools (the on-call engineer's first screen). Someone opens this page at 05:40 because a day is paused. What do they need in the first five seconds, the next twenty, and to act? Judge the page for that person first, and then for the quiet morning and for the person who browses the month's history.` },
  c2: { kind: 'critique', label: 'critique:information-design',
    task: `YOUR LENS: you are an information designer (visual hierarchy, Gestalt grouping, coordinated views, data graphics). Judge where the eye goes and why, what competes with what, what is said more than once, which things belong together but stand apart, and which stand together but do not belong. Measure: count the things set at the largest size, the separate regions, the places the same fact appears, the distance in pixels between things that are about the same day.` },
  c3: { kind: 'critique', label: 'critique:product-and-leadership',
    task: `YOUR LENS: you lead product for tools that both an engineer and a leader open. Judge what the page claims to be about (a pipeline's days, or what the data says: the posture score), whether a newcomer can tell what each region covers (one flow or the whole estate; today or the month), what a leader takes away at a glance, and what belongs on this page against the Status page and the Pipeline page.` },
}

const RESEARCH_SCHEMA = {
  type: 'object',
  properties: {
    findings: { type: 'array', items: { type: 'object', properties: {
      claim: { type: 'string', description: 'one finding, in a sentence or two, concrete enough to act on' },
      source: { type: 'string', description: 'who says or does it' },
      url: { type: 'string' },
      basis: { type: 'string', description: 'search-extract (what a search result quoted), or knowledge (your own, unverified here)' },
    }, required: ['claim', 'source', 'basis'] } },
    rules: { type: 'array', items: { type: 'string' }, description: 'what follows for THIS page, each a rule that could be checked on a screenshot, with the finding it rests on' },
    unsearched: { type: 'array', items: { type: 'string' }, description: 'what you meant to look up and could not' },
  },
  required: ['findings', 'rules', 'unsearched'],
}

const CRITIQUE_SCHEMA = {
  type: 'object',
  properties: {
    eyePath: { type: 'string', description: 'where the eye lands first, second and third on the paused page as built, and why' },
    measures: { type: 'array', items: { type: 'string' } },
    problems: { type: 'array', items: { type: 'object', properties: { what: { type: 'string' }, why: { type: 'string' }, severity: { type: 'string' } }, required: ['what', 'why', 'severity'] }, description: 'the most harmful first' },
    keep: { type: 'array', items: { type: 'string' } },
    whyDisconnected: { type: 'string', description: 'your diagnosis of why the top-right cards feel disconnected from the calendar, in terms a designer can act on' },
    proposal: { type: 'object', properties: {
      name: { type: 'string' },
      wireframe: { type: 'string', description: 'the paused page at 1440x900 as an ASCII wireframe, about 60 lines by 150 columns at most' },
      how: { type: 'string', description: 'what stands where, what is attached to what and by what means, what the right-hand side shows by default and how the other content is reached, where the one filled button is' },
      states: { type: 'string', description: 'the quiet day, a past day selected, the month complete with a day still waiting, the phone' },
      risks: { type: 'string' },
    }, required: ['name', 'wireframe', 'how', 'states', 'risks'] },
  },
  required: ['eyePath', 'measures', 'problems', 'keep', 'whyDisconnected', 'proposal'],
}

const researchPrompt = (t) => `You are a design researcher. A product team is reworking ONE page and needs what published practice and well-made products say, as rules they can apply this week.

${OWNER}

${PAGE}

${t.task}

HOW TO WORK. This machine cannot open web pages: only web search works (load the WebSearch tool with ToolSearch if it is not listed), and its calls are capped and shared with a colleague searching beside you. So: at most 18 searches, the most valuable first, each a precise query naming the product or the author; read what the results quote. Do not try to fetch pages. Say of every finding whether it rests on what a search result quoted (search-extract) or on your own knowledge (knowledge): both are welcome, and they must not be mixed up. Prefer a product's own documentation, a design system's guidance, and named researchers (NN/g, Few, Tufte, Shneiderman, Bederson, Ware) over blog posts. Skip what is generic ("keep it simple"): a finding must be specific enough to change a layout.

RETURN the findings, then the rules that follow for this page (each tied to a finding and checkable on a screenshot), then what you could not look up.`

const critiquePrompt = (t) => `You are a senior product designer reviewing ONE page of a working prototype for its owner, and proposing how to restructure it.

${OWNER}

${PAGE}

${t.task}

DO: open the screenshots and look hard, the owner's own first. Then (1) say where the eye lands first, second and third on the paused page, and why; (2) measure what your lens calls for; (3) list the problems, the most harmful first, each with why it harms; include the owner's three concerns (the top-right cards feel disconnected from the calendar; two sections beside the calendar split the focus, and it is unclear whether the score is about one flow or all of them; "today something is wrong" is not attached to where the problem is and how to address it) and say whether you agree and what causes each; (4) say what must be kept (the owner says the calendar is doing well); (5) diagnose in a designer's terms WHY the top-right feels disconnected; (6) PROPOSE ONE restructure of the page that answers all three concerns, as an ASCII wireframe of the paused page at 1440x900 with a description: what stands where; what is attached to what, and by what means (adjacency, a shared surface, a caret, a connector, a selection echoed in a title); what the space beside the calendar shows by default and how the rest is reached (the owner offers two ideas: show it only when drilling in, or one panel that swaps); where the one filled button stands; then the same page on a quiet day, with a past day selected, at the month's end with a day still waiting, and on a phone. Be concrete and opinionated: one proposal, not a menu. Fixed rules you must keep: one action colour and one filled button a screen; rose only on what waits now; at most 200 visible words in the first screen (250 where someone decides); type sizes 12, 13, 15, 17, 20, 24, 32; plain words; nothing essential only in a tooltip; it must also work at 390 px.

RETURN what the schema asks.`

const ids = (args && args.ids) || Object.keys(TASKS)
const MODEL = (args && args.model) || undefined
const withModel = (o) => (MODEL ? Object.assign({}, o, { model: MODEL }) : o)
const results = await parallel(ids.map((id) => () => {
  const t = TASKS[id]
  const research = t.kind === 'research'
  return agent(research ? researchPrompt(t) : critiquePrompt(t), withModel({ label: t.label, phase: 'Study', schema: research ? RESEARCH_SCHEMA : CRITIQUE_SCHEMA })).then((r) => ({ id, kind: t.kind, ...r }))
}))
return results.filter(Boolean)
