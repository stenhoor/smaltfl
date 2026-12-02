# The overview page, third pass: how it looks

2026-11-30. The owner walked the overview as the second pass left it ([overview-2.md](overview-2.md)) and asked, before
going into its content, for a pass on its look and feel. This is what they said, what a study found, what was built to
compare, what two panels said, and what was built. [DIRECTION.md](../DIRECTION.md) §5 and §6 are changed to match;
where they and this file differ on the look, this file is the later word.

## What the owner said

> Before I dive too deep into the content, can we do a pass on like the general look and feel, like the box that
> connects the day and the calendar, like with the line over to the other section, feels really wonky with like the
> three little prongs. I think we could do some research on a better way of showing that visual. I get what you're
> trying to do with like the arrow that goes into the calendar, and it's a little hard, but I think we could do a
> better job there. Also, like the length of the sidebar is not the same length as the calendar, which kind of feels
> fine. I just feel like it's very generic and not like something that is like exciting to look at. So from like a
> color point of view and like design, like generate excitement. [...] at least like make it look and feel like a
> really polished, well thought out modern app design. Again I think we are going in the right direction just needs
> some more tweaking to make it look even better.

Three asks: a better way to show that the selected day and the panel are one thing; colour and design that generate
excitement, a polished modern app and not a generic one; a composition that looks meant. The page's structure and
content stand.

## What the study found

Two researchers searched for published practice (this machine can search the web and cannot open pages, so each
finding in [Sources](#sources) says whether it rests on a search result's own words or on memory). Two designers each
read the page from screenshots, alone: one for brand and colour, one for geometry. `process/workflows/look-study.js`
is the brief.

**The join, measured.** One 2 px stroke in the action colour, about 970 px long, with three turns. It leaves the
selected cell's ring, runs along the last two pixel rows of the calendar's own well (so for 360 px it reads as the
well's border), climbs the gutter 17 px from the calendar and 11 px from the panel, and ends in a chevron that points
back the way the line came: three strokes meeting at one point, the "three prongs". It is the loudest saturated thing
on the page, about ten times the area of *Decide*, and in the same colour.

**Why the page reads generic, measured.**

- **Almost no colour.** 0.74% of the paused screen and 0.18% of the quiet one has any chroma; the rest is five greys
  within about 15 points of lightness. "Nine tenths neutral" had become ninety-nine hundredths.
- **One hue does every job.** The action blue is the filled button, the selected day's ring, the line, the active
  tab, every link and the focus ring, so the one button does not stand out and selection cannot be told from action.
- **The brand is nowhere but the logo, and the logo is a stand-in.** The family's palette (Kiln: smalt on graphite,
  deep cerulean as this product's own colour, kiln orange for focus), its label face (Martian Mono), its mark (the
  Twin: two waves and a chip) and its chip for "the current item" do not appear.
- **Type has one voice.** 12 px is two thirds of the type; the headline is 1.2 times the month's title; labels are
  small grey body text.
- **Assembled, not composed.** A card inside a card inside a frame; a sunken calendar beside a raised panel; three
  bottoms and two tops (the panel's foot 29 to 94 px from the calendar's, depending on the day); the bottom fifth of
  a 900 px window empty; radii that do not nest.

**What practice says**, as rules for this page:

1. *No product draws a route from a cell to a side panel.* Calendars and list-detail layouts bind the two by the
   cell's selected state and a heading that repeats it (the iPhone's and iPad's month views, Fantastical; SAP Fiori
   and Android's list-detail guidance: "a visual indicator is essential to show the relation between the list item
   and the related details").
2. *Likeness and a shared region bind harder than a line* (the Gestalt findings by way of NN/g; brushing and linking
   in coordinated views marks one selection in every view with the same highlight, never a wire).
3. *Where a surface points at what it belongs to, the pointer is short, centred on its target and part of the
   surface* (Apple's popovers; Carbon's caret and its flush "tab tip").
4. *A leader line that reads as clean is short, straight or bent once, and ends in a dot, not an arrowhead*
   (technical drawing, cartography, d3-annotation's connector types).
5. *Motion can be the join, once*: a container that grows from the item into its detail keeps the object constant
   (Material's motion research; Heer and Robertson), under about 300 ms, never on a loop.
6. *Neutrals carry the brand's temperature, and surfaces step as one ladder*; in dark a raised surface is lighter and
   lit on its top edge, and only what floats casts a shadow (Linear's LCH themes, Refactoring UI, Material's dark
   scheme).
7. *Colour has jobs, and the alert hue is unique and the most saturated* (ISA-101 and the alarm-fatigue literature:
   vibrancy is safe where the normal state stays low in chroma and no brand colour sits near the alert's hue).
8. *One key action, distinct in colour and size, where the eye ends* (Material 3 Expressive's published research).
9. *A label voice and a clear hero*: a brand mono for short labels, the headline a real step above everything else,
   tabular numerals.
10. *One quiet light, not effects*: a single-hue glow and lit edges; no translucency or blur under text that is read
    (Apple's and Fluent's own guidance keeps glass to navigation and transient surfaces).

## What was built to compare

Eleven designers each built one thing on the real page, each in its own folder (`process/workflows/looks.js`; the
entries are kept in `process/looks/overview-3/`, their pictures in `site/tried/overview-3/`).

| | Entry | Idea |
|---|---|---|
| Join | Band and beak | The week on a soft band; a small beak on the panel's edge level with it; the panel as tall as the calendar. No line |
| Join | The lens | The panel's head carries the selected cell again, large; it grows out of the cell on selection. No line |
| Join | One surface, one chip | The cell takes the panel's surface; the brand's chip in both places. No line |
| Join | The crest and the chip | The brand's wave as a swell of the panel's edge. No line |
| Join | A leader line, done right | One hairline, no bend, dots at its ends: the control |
| Look | Kiln, at full strength | The brand's palette with a job for each colour, mostly flat: the study's own recommendation |
| Look | Cobalt glass and light | Material depth, a cobalt light behind the frame, the panel's head lit by its day's state |
| Look | Night instrument | Darker, hairlines, marks that are lit, mono figures, corner brackets on the selected day |
| Look | Colour fields | A blue dark from the smalt scale, state as fields of colour, larger and softer shapes |
| Look | Typeset | Type and data ink: a big date in the panel's head, rules instead of boxes |
| Composition | One height, one top, one foot | Two cards that share a top and a foot; the button in a foot of the panel that never moves |

## What the first panel said

Eight judges, one lens each (`process/workflows/looks-judge.js`): for the looks the owner's eyes, craft, signals,
brand, and whether it holds on every screen; for the joins the owner's eyes, geometry and motion, and a tester who
drove every case.

**The joins.** Band and beak came first for two of three (geometry: "one outline, no seam, no stroke crosses any
content"; and it was placed right on every case driven). The lens came first for the owner's eyes ("the day they
picked, shown again where the panel talks about it"). The chip alone is too little, the crest reads as a rendering
fault, and the line, however well drawn, is still read as a rule of the table. All three said the same of every
entry: the join alone cannot answer "not exciting".

**The looks.** The panel split, and the split is the finding:

| Lens | First | Last |
|---|---|---|
| The owner's eyes | Colour fields | Typeset |
| Craft | Cobalt glass | Kiln |
| Signals | Night instrument | Cobalt glass |
| Brand | Typeset | Colour fields |
| Holds everywhere | Colour fields | Night instrument |

No look scored 7 of 10 from anyone as it stood. Kiln, the instrument and the typeset page are careful and on brand,
and a viewer cannot tell them from the old page at five seconds ("what did you change?"). Glass has the best
material and is timid. Colour fields is the only one seen as changed, and it is heavy, says the date twice, and leaves
the kit's graphite. Three looks let the rose of the day that waits drift to mauve or grey, which the old page had
right. Every look stopped at the landing page's edge: the decision sheet looked the same in all five.

## The decision

No entry ships alone. The recipe below takes from each what its judges asked to keep; where judges disagreed the
choice is made here.

1. **Colour has jobs.** Smalt is "do this" (the one filled button, links). Deep cerulean, the product's own colour, is
   "where you are" (the selected day, the current place in the rail, the active tab, the chip). Rose is "waits now"
   and nothing else, the most saturated thing on the paused morning. Amber and green are state marks only, a bare
   glyph and a tick. Kiln is the keyboard's focus ring in dark; in light the ring is smalt, as the kit says. Data that
   counts things is one hue by lightness, the smalt grinds. A decided mark is ink.
2. **The join has no line.** The selected cell is held in cerulean corner brackets (the instrument's device: it does
   not compete with a rose cell as a ring does). Its week sits on a soft band. The panel's edge grows a beak level
   with that week, edged in cerulean. The panel's head shows the day again as a masthead: the numeral large, the
   chip, the weekday and month in Martian Mono. In the timeline the day is a column band. All of it moves as one,
   once, in about 200 ms.
3. **The composition is the composition entry's**: two cards with one top and one foot in every state; the panel's
   head and a foot stay while its middle scrolls if it must; the recommendation and the one button live in that foot.
4. **While a day waits the panel's masthead sits on a rose band**, that row only, under a 2 px rose rule; no coloured
   field on any other day. The headline is 32 over 24, two lines at most.
5. **The month's first words are a rose pill** where a day waits ("Wed Mar 27 waits").
6. **The calendar**: quiet days flat on the field; only a day that needed someone is a tile, lit from above; ticks in
   the smalt grinds; the tick that waits is the one lit thing; the rose cell is rose (the colour-fields value, at
   least 20 delta-E from a tile).
7. **Decide is a filled smalt button with white text in both schemes**, about 40 px tall: in dark it had been the
   palest thing on the page.
8. **Type**: Martian Mono for short labels at every width; Geist Mono for times, axes and the score; Geist for the
   rest.
9. **The frame**: the Twin mark; the current place marked by a chip; one cobalt light behind the rail and the frame.
10. **Every screen**, not the landing page alone.

The fork inside the recipe is how far the ground goes toward blue. Daylight's blue dark won the owner's-eye and the
"holds" lenses; the brand lens wants the kit's graphite. So two versions were built from the same recipe, *night* (a
blue dark from the smalt scale, bolder) and *graphite* (the kit's graphite, restrained), for a second panel to choose
between (`process/workflows/look-synthesis.js`).

## The second panel

Four judges (the owner's eyes, craft, signals, and whether it holds everywhere), each alone, on the two versions:

| Lens | Night (lens / would ship) | Graphite |
|---|---|---|
| The owner's eyes | 7.5 / 7 | 5.5 / 6 |
| Craft | 7 / 6.5 | 6 / 5 |
| Signals | 7.5 / 7 | 6.5 / 6 |
| Holds everywhere | 7 / 7 | 6 / 5.5 |

All four chose night. In their words: "Yes, that is a designed app"; "a finished product with a point of view"; the
rose cell "truly rose" (hue 359°, 22.6 delta-E from a raised tile, still 10.7 under protanopia and 20.4 under
deuteranopia); graphite "tidy but still a bit generic, the word the owner used". Against the best entry of the first
round (colour fields, 6 / 5.5 from the owner's-eye judge) night is a point and a half better, and about three points
better than the page as it stood.

What they sent back, which the finisher then worked through:

- **The beak still read as a line**: two cerulean strokes around the ground, "a stray parenthesis", "the little
  prongs at a smaller size". It had to become a solid part of the panel.
- **The panel's head read as one garbled label** ("WED MAR TODAY MARCH"): the Month tab has to look like a tab, and
  say which tab is active.
- **The join was missing on a quiet morning** (the panel opens on the month there): draw it for whichever day is
  selected.
- **Three roses** (the pill a berry, the band a magenta, the cell rose): one hue.
- **The signals judge wanted the grounds less blue**, so that cerulean and the word Today keep their meaning on a
  quiet morning; the owner's-eye judge chose night for its blue. The finisher was told to serve the owner's words
  and the rule that rose is seen first, and to say what was chosen.
- Smaller: the timeline's column band ran past the last row; the light scheme's band was heavy; the month before,
  under a young month, was crushed; Decide's glow outshone the rose; the focus ring lay on the rose field; the score
  in a mono face split at its decimal point.

## As built

The look is called **night**. A finisher took it over from its builder and worked through every fix of the second
panel; the lead then made it the prototype's own look and ran every check.

**One blue material at four depths, lit from behind.** In dark the grounds take the smalt hue at a low chroma
(`oklch(.155 .034 265)` for the window, up to `.25` for the panel): the window, the rail as the darkest pane, the
frame, the calendar as one rounded card, the panel as a raised card with a lit top edge. One cobalt light stands
behind the rail and the frame (alpha of smalt-500 and smalt-900; never under text that is read, never behind a
status). In light it is a pale smalt day: white cards on a smalt-tinted ground.

| Colour | Dark | Light | Its one job |
|---|---|---|---|
| Smalt, the button | `#3A68D8`, white on it at 5.06:1 | `#003399` | Do this: the one filled button |
| Smalt, links | `#9DB4F5` | `#003399` | Links |
| Deep cerulean | `#5CBDE8` | `#0B6A91` text, `#0E7FAE` marks | Where you are: the brackets, the band, the beak's rim, the chip, the active tab, the current place in the rail, the chosen option in a sheet, a selected row |
| Rose | `#FF86B5` on a field of `#511F31` | `#A3195B` on about `#FFC8D7` | Waits now, and nothing else: one hue (359°) for the cell, the band, the pills |
| Amber, green | `#E8B866`, `#67D391` | `#8A5A12`, `#1D6B3A` | Unusual; confirmed: a bare glyph and a tick, never a field |
| Kiln | `#FF8A5C` | (smalt `#003399`) | The keyboard's focus ring, outside what it rings |
| The smalt grinds | smalt-200 at .42 to .72 | smalt-700 at .34 to .55 | Data that counts: ticks, squares, the usual range, the score's line, a quiet day on the status page |
| Ink | | | A decided mark |

**The join**, in place of the line:

- *Brackets*: four cerulean corners (10 px arms, 2 px thick) standing 2 px outside the selected tile on whole
  pixels, around a rose cell and never on it. The one selection device: no ring, no bar, no tile under a quiet day.
- *Band*: the selected day's week on a soft cerulean surface (10% in dark, 5% in light), to the calendar card's edge
  that faces the panel.
- *Beak*: the panel's edge grown toward that week: one filled shape of the panel's own surface, 16 px deep on a
  52 px base with concave fillets and a rounded tip, lifted toward cerulean at its tip, under the panel's shadow,
  with a 1.5 px cerulean rim on its outer edges that runs on along the panel's edge and fades. Drawn on either tab,
  so a quiet morning keeps its join.
- *Masthead*: the panel's Day tab is the date block (the numeral at 32, the chip, the weekday and month on one line
  and "Today" or "waiting 5 days" under it, in Martian Mono); the Month tab is a tab beside it, after a divider, and
  the date dims when Month is chosen.
- In the timeline the day is a ringed column in runs that leave the "Going on" row clear and stop at the last row,
  and the beak points at the row with the day's mark.
- Brackets, band and beak move as one in 200 ms; the panel's cross-fade lands with them; nothing moves on load,
  resize or font load; reduced motion jumps.

**The composition**: the calendar and the panel are two cards with one top and one foot at 1440×900 (80 to 845) and
1180×820 (80 to 788), in every state; the panel's masthead and a foot stay while its middle scrolls if it must; the
foot holds the recommendation and *Decide* while a day waits, *Open the day* otherwise. The month before, under a
young month, is a section of its own with weeks at a fixed height.

**The paused morning**: the masthead row alone sits on a rose band under a 2 px rose rule; the pill that says
*Paused* is filled rose; the month's first words are a rose pill; the rose cell has a full rose edge and a soft glow
from its top, 22 delta-E from a raised tile; the tick that waits is the one lit mark on the calendar. On any other
day no field is coloured.

**Type**: Martian Mono, uppercase, 11 px, for eyebrows, weekday heads, the masthead's labels, the rail's headings
and the bar's date, at every width; Geist Mono for times and axes; the headline 32 over 24 where both tones fit two
lines, else one sentence at 24 over 20, else 20 over 17.

**Every screen**: the decision sheet's chosen option is cerulean and its button the filled smalt; the pipeline's
selected node takes a cerulean ring outside its rose edge; outputs, Search or ask, the audit log and the builder
mark the current thing in cerulean; the status page's strip keeps decided days ink, the paused day rose and quiet
days the grind.

**Checked**: the standard set of pictures flags nothing past the window's edge and no page error;
`node scripts/smoke.cjs` passes all 252 cases on the new look (it now accepts 11 px for the label face alone);
`node scripts/state-test.cjs` 37 of 37; all eleven walkthroughs rehearse clean and are recorded again, in the dark
scheme. Contrast, computed: ink 14.5:1 on the panel, muted 7.7:1 (5.2:1 on the rose band), cerulean 7.6:1, kiln
4.6:1 or more on every ground it can land on.

**How it is built in.** The look is a layer over the first look's sheets, not yet folded into them:
`app/looks/night/look.css` and `look.js`, built from `process/looks/night/` (`node process/looks/night/build.cjs`
writes each dark block twice and puts the brand's own Twin paths in). `index.html` loads it always;
`index.html?look=none` opens the first look, and `?look=<id>` any entry that was tried (`app/looks/<id>/`:
kiln, glass, instrument, daylight, editorial, graphite, compose, join-beak, join-lens, join-chip, join-crest,
join-tether), each on the first look's sheets as it was judged. A look may replace the overview's join through
`window.OverviewBinding` (`views/home.js`). It stays a layer on purpose while the owner is still choosing: the next
change to it is one file, and going back is one word.

## What is left

- **The owner's reading of it.** Three things are theirs to overrule: how blue the dark is (graphite is one switch
  away); whether the beak reads as part of the panel or as "the little arrow" again (the brackets, the band and the
  masthead hold without it); the rose band on a paused morning (the first thing to soften if it feels heavy).
- **On the Month tab while a day waits there is no foot**, so no *Decide* there (the pinned line "still waits · Back
  to it" is the way back). The page itself would have to draw it.
- **Long headlines step down** (today-mislabel and month-end run at 24 over 20), so the paused morning's head is not
  one size in every scenario.
- **The gap** of 9 to 17 px between the band's end and the beak's tip; the empty middle of the panel on a paused
  morning (the foot stays in place by design).
- **Folding the look into the shared code**, once the direction is confirmed: role tokens in `tokens.css` (where
  you are, focus, the filled button, the grinds, the rose field, the label face); the kit's selected states on
  them; the join, the masthead, the headline's fitting and the composition as page code in `views/home.js` and
  `home.css` (today a script wraps the tab's own words and places the shapes after each draw); the Twin in
  `shell.js`. The builders' and the finisher's own lists are in the workflow's results.
- **The departures from ADR 0028** are questions for the maintainers:
  [docs/OPEN_QUESTIONS.md](../../../docs/OPEN_QUESTIONS.md) Q-361 to Q-368.

## Sources

From the two researchers, as they returned them. *search-extract* rests on a search result’s own words; *knowledge* on the researcher’s memory, unverified here.

### Joining a selection to its detail

- A popover's arrow should point as directly as possible at the element that revealed it, and the popover should not cover that element or content the person still needs. Custom popovers should still look like standard ones. (Apple Human Interface Guidelines, Popovers; search-extract; https://developer.apple.com/design/human-interface-guidelines/popovers)
- Carbon adds a caret tip to show which trigger opened a popover, mainly when the trigger has no visible pressed state of its own. The caret is centred on the trigger and sits 4 px from it. For a 'tab tip' popover joined to a toolbar or header, the gap is 0 px ('because they are connected to each other'), the corners are square, and the edges are flush with the layer they sit in. (Carbon Design System, Popover usage; search-extract; https://carbondesignsystem.com/components/popover/usage/)
- Fluent 2 places the beak through its positioning settings. A Fluent-based system documents `withArrow` as off by default. Fluent also advises keeping popovers small so they do not block the main interface. (Fluent 2 Popover usage; Microsoft CoreAI design system Popover; search-extract; https://fluent2.microsoft.design/components/web/react/core/popover/usage)
- Material 3's tooltip caret is optional and hidden by default (Compose `caretSize`; pass null for no caret). The design spec's caret dimensions were not in the extracts. (Android developers, Compose Material 3 tooltips; search-extract; https://developer.android.com/develop/ui/compose/components/tooltip)
- In a list-detail layout, the selected item's own state is what ties it to the detail: 'On an expanded window, a visual indicator is essential to show the relation between the list item and the related details.' Android's guide says the list shows the item as selected. A supporting pane's opener shows a selected or pressed state while the pane is open. (SAP Fiori for Android (built on Material 3); Android canonical layouts guide; search-extract; https://developer.android.com/develop/ui/compose/layouts/adaptive/canonical-layouts)
- The iPhone and iPad Calendar month view can show a list under the grid: tapping a day shows that day's events below. No line joins the two; the selected day is marked on the grid and the list sits next to it. (iMore, 'How to switch calendar views on your iPhone or iPad'; Apple Community thread 255101293 (month view with a side list on iPad); search-extract; https://www.imore.com/how-change-calendar-view-options-your-iphone-and-ipad)
- Fantastical joins its month calendar to its event list by keeping them in sync: tapping a day jumps the list below to it, and a setting shows either all events or only the selected day's. There is no connector. (Flexibits, Fantastical for iOS help: calendar views; search-extract; https://flexibits.com/fantastical-ios/help/calendar-views)
- Google Calendar, Notion Calendar, Amie and Outlook bind a selected day to its detail through the selected cell's own state, a heading that repeats the date, and (in Google's case) a popover placed next to the cell with no tail or a short one. None draws a long line from a grid cell to a side panel. (own knowledge of the products; the searches returned no first-party description of these products' month-view selection; knowledge)
- Leader-line research and practice aim for short leaders that cross nothing: the shorter the leader, the less likely two cross. Leader shapes are classed as straight, orthogonal or Bézier. Esri's chief cartographer uses leaders only where labels cannot sit on their small features. (arXiv 1712.05936 (grid label placement); arXiv 2603.08657 (orbital boundary labeling); Esri ArcGIS blog (Charlie Frye); search-extract; https://arxiv.org/pdf/1712.05936)
- In technical drawing a leader is a thin continuous line, usually a short horizontal run at the text and then one angled 'dog leg' to the feature. It ends in an arrowhead when it points at an edge and a dot when it lands inside an object's outline (a face). Practitioners advise few leaders and light terminators. (CAD Setter Out, technical drawing standards: leader lines (cites BS ISO 128-22); engineeringtechnology.org; I'd Rather Be Writing, minimalistic callouts; search-extract; https://cadsetterout.com/drawing-standards/technical-drawing-standards-leader-lines/)
- d3-annotation offers connectors that are a straight line or a curve (including stepped curves such as d3.curveStep), an elbow callout type, and an end of 'arrow', 'dot' or none. (d3-annotation docs (Susie Lu); d3 graph gallery; search-extract; https://d3-annotation.susielu.com)
- Flourish presents slightly curved annotation arrows as a feature that guides the eye. Andy Kirk notes there is no instruction manual for placing arrows. No published criticism of 'swoopy' arrows turned up in the search. (Flourish blog, annotations; visualisingdata.com 'little of visualisation design' part 25; search-extract; https://flourish.studio/blog/introducing-annotations/)
- Context-preserving visual links route the lines around salient content. In a controlled study, visual links helped people find linked items, and context-preserving links were rated more attractive than straight links and gave more satisfaction than plain highlighting in complex views. The extracts gave no timing figures. A later CHI paper found that links to hidden or off-screen content were found faster than with search. (Steinberger, Waldner, Streit, Lex, Schmalstieg, InfoVis 2011; Geymayer, Steinberger, Lex, CHI 2014; search-extract; https://vdl.sci.utah.edu/publications/2011_infovis_context-preserving-links)
- Brushing and linking marks a selection made in one view in the other views with a shared highlight, not a line. Roberts' review names showing the user how views are linked as one of the main difficulties. (Koytek et al., MyBrush, IEEE VIS 2018; Roberts, multiple linked views (as quoted in recent arXiv papers); search-extract; https://openaccess.city.ac.uk/id/eprint/18383/1/2018_VIS_mybrush.pdf)
- Cockburn, Karlson and Bederson separate overview+detail (views apart in space), zooming (apart in time) and focus+context (no seam). In overview+detail, the main view's extent is usually shown in the overview as a movable field-of-view box. (Cockburn, Karlson, Bederson, ACM Computing Surveys 2008; UBC reading-group notes citing Hornbaek et al. 2002; search-extract; https://www.microsoft.com/en-us/research/wp-content/uploads/2008/01/cockburn-ComputingSurveys09.pdf)
- Matplotlib's inset zoom draws a rectangle on the magnified region and two connectors to the inset, choosing corners so they do not cross the indicator box. This is the 'this is that, magnified' trapezoid. (matplotlib Axes.indicate_inset_zoom docs; search-extract; https://matplotlib.org/3.10.5/api/_as_gen/matplotlib.axes.Axes.indicate_inset_zoom.html)
- Material's container transform links two views by morphing one container into the other, so the detail reads as the expanded list item. Google's motion research found a clear majority of participants preferred it when moving through a list. (Material motion system; Material blog, 'Motion research: container transform' (2022); search-extract; https://m2.material.io/blog/motion-research-container-transform)
- The View Transitions API morphs one element into another when they share a view-transition-name. Only one element may hold a name at a time, so set it on the selected element at click time and remove it after. Respect prefers-reduced-motion. Browsers without support just update the page. (Chrome for Developers, same-document view transitions; MDN; W3C CSS View Transitions Level 1; search-extract; https://developer.chrome.com/docs/web-platform/view-transitions/same-document)
- iOS 18's zoom navigation transition morphs the tapped cell into the incoming view (matchedTransitionSource plus navigationTransition(.zoom)). SwiftUI's matchedGeometryEffect is the general shared-element tool. (Apple WWDC24 session 10145, 'Enhance your UI animations and transitions'; search-extract; https://developer.apple.com/videos/play/wwdc2024/10145/)
- Animated transitions significantly improved object tracking and value estimation, and people preferred them. Principles: congruence, keeping landmarks, minimising occlusion. Animating one object into an unrelated one creates a false relation. (Heer and Robertson, 'Animated Transitions in Statistical Data Graphics', InfoVis 2007; UW CSE442 lecture notes; search-extract; https://idl.uw.edu/papers/animated-transitions)
- Uniform connectedness (a line or a box) is called the strongest grouping principle, overpowering the others. Common region (a shared boundary or background) groups items and overrides proximity. (Universal Principles of Design (O'Reilly), 'Uniform Connectedness'; Nielsen Norman Group, Common Region; search-extract; https://www.nngroup.com/videos/common-region-gestalt/)
- Guidance on spotlight and focus effects: making competing elements recede can make a target stand out more than boosting the target itself. Samsung One UI pairs blur and dimming for hierarchy and warns against overuse. ArcGIS subdues the rest of a map while keeping it visible. (Samsung One UI visual depth; ArcGIS blog; SDA101 'Emphasizing by de-emphasizing'; search-extract; https://developer.samsung.com/one-ui/structure/visual-depth.html)
- React Flow's built-in edges are bezier (the default), straight, step, smoothstep (right angles with rounded corners) and simplebezier. No source in the extracts ranks how they look. (React Flow docs, edge types; search-extract; https://reactflow.dev/examples/edges/edge-types)
- Linear rebuilt its themes on LCH so that surfaces at different elevations (background, panel, dialog) and the accent step evenly. The theme reportedly comes from about three inputs (base, accent, contrast). (Linear blog, 'How we redesigned the Linear UI'; sspai review (one source for the three-input figure); search-extract; https://linear.app/blog/how-we-redesigned-the-linear-ui)
- Why the current connector looks wonky. It turns three times at right angles where good leaders turn once or not at all. It runs along the foot of a week, right on the cell borders, so it reads as a border drawn wrong rather than a pointer. It changes length and route with every selection (Mar 11 against Mar 27), so the page's composition shifts. It ends in a sideways chevron at the panel's corner, an arrowhead (an edge marker) where the target is a surface. And the ring, the line and the chevron add up to the 'three prongs' the owner named. Because a line is the strongest grouping cue, a weak, wandering line draws more attention than the information it joins. (own analysis of ov-paused-dark.png, ov-past-dark.png and ov-timeline-dark.png against the findings above; knowledge)

Not found by search: How Google Calendar's month-view popover is placed and drawn (tail or not, size). The search returned only third-party calendar libraries.; How Amie, Outlook and Notion Calendar mark a selected day in month view. The results described their panels but not the selected cell.; Material 3's tooltip caret and Fluent 2's beak dimensions from the specs themselves. Only code defaults turned up, without numbers.; Any published criticism of 'swoopy' curved annotation arrows. None came up; only Flourish's endorsement.; The full set of d3-annotation's connector types in one place, beyond line or curve, elbow, and the arrow and dot ends.; Timing figures from the context-preserving visual links study, and a direct comparison of a single connector against a shared highlight for a two-view layout like this one.; Current iPadOS Calendar's split month-and-list layout in Apple's own guide. Only a community thread and an older iPhone guide described it.; Research on node-editor edge aesthetics beyond React Flow's list of types.

### What makes an interface read as designed

- In its 2024 redesign Linear rebuilt its theme generator in LCH instead of HSL, so that surfaces at different elevations (background, panels, dialogs, modals) step evenly. The generator takes a contrast input and can produce high-contrast themes from it. A third-party analysis says the inputs are base, accent and contrast, and that the default dark base is almost colourless (chroma about 2, hue 270, so a trace of blue). (Linear, 'How we redesigned the Linear UI' (linear.app/blog); thedjpetersen.com, 'The Three-Variable Theme'; search-extract; https://linear.app/blog/how-we-redesigned-the-linear-ui)
- Linear's March 2026 refresh moved its default greys from a cool, blue-ish hue to a warmer grey that still feels crisp but is less saturated. It cut the number of separators, and its principle was that what is central to the task stays in focus while orientation and navigation recede. So the best-regarded tool did not get its polish from more colour. It got it from calibrated neutrals, fewer lines and a clear hierarchy. (Linear, 'Behind the latest design refresh' and changelog 2026-03-12; search-extract; https://linear.app/now/behind-the-latest-design-refresh)
- Grafana's October 2026 visual refresh brought in 'deeper and more opinionated grays', kept its orange as the brand colour but used it more sparingly through a new accent token, and made the main action buttons solid white in dark mode. (Grafana Labs, What's new 2026-10-26, 'Grafana visual UI refresh'; search-extract; https://grafana.com/whats-new/2026-10-26-grafana-visual-ui-refresh/)
- Vercel's Geist colour system gives every hue a 10-step scale (100 to 1000) with fixed roles: steps 4 to 6 for borders (default, hover, active), 7 to 8 for high-contrast component backgrounds, 9 to 10 for secondary and primary text. It has a separate gray-alpha scale for shadows and overlays, where the ground should show through. (Vercel, Geist Colors; search-extract; https://vercel.com/geist/colors)
- Stripe rebuilt its interface colours in CIELAB, whose lightness is perceptually uniform, so every hue at a given step has the same contrast while keeping as much of its intended hue and saturation as possible. (Stripe, 'Designing accessible color systems'; search-extract; https://stripe.com/blog/accessible-color-systems)
- Supabase and Raycast (as reverse-engineered by third parties, not from official docs) build dark depth from stepped near-black surfaces and faint 1 px white strokes at about 6 to 8 percent, not from shadows. The brand hue (Supabase's green) is kept to the logo, links and accent borders. Raycast's elevated cards reportedly use an outer and an inset ring. (open-design.ai and hagicode DESIGN.md write-ups (third-party); search-extract; https://open-design.ai/systems/raycast/)
- Arc asks each user for a theme colour or gradient, and per a third-party write-up the sidebar takes the chosen colour's warmth, borders are rare, and panes are separated by tinted washes. (Blake Crosley design study of Arc; open-design.ai Arc system page; search-extract; https://blakecrosley.com/guides/design/arc)
- Google's research for Material 3 Expressive used eye tracking on 10 apps: people spotted key elements up to four times faster in the Expressive designs, and older users found them as fast as younger ones. The example was a Send button made larger, given a distinct colour and placed near the keyboard. Google ran 46 studies with over 18,000 participants. A strong minority preferred calmer versions. The write-up was published by accident and taken down. (Google Design, 'Better, Easier, Emotional UX' (via Android Authority, Dezeen, Chrome Unboxed); search-extract; https://design.google/library/expressive-material-design-google-research)
- Apple's guidance is to use Liquid Glass sparingly, mostly for buttons in the navigation layer and for key actions. Critics in 2025 centred on readability of translucent elements over content. When Linear made its own version, it skipped refraction and kept legibility under accessibility settings. (MobileSyrup, Cult of Mac, TechCrunch (June 2025); Linear, 'A Linear spin on Liquid Glass'; search-extract; https://linear.app/blog/linear-liquid-glass)
- Fluent 2 keeps translucent Acrylic for transient, light-dismiss surfaces (popovers, menus). Mica, opaque and subtly tinted by the desktop when the window is active, is the base layer, and it turns neutral when the window is inactive, so the tint itself signals focus. (Fluent 2, Material; Microsoft Learn, Materials; search-extract; https://fluent2.microsoft.design/material)
- Material's dark-theme guidance: dark grey (#121212), not black. Higher surfaces are lighter. Saturated hues vibrate and fail 4.5:1 on dark, so accents are desaturated (the 200 tone). Large surfaces avoid bright colour. Contrast must hold on every elevation. Material 3 replaced opacity overlays with tonal 'surface container' roles of slightly raised chroma. (Material Design 2, Dark theme; Material blog, 'Tone-based surface color in M3'; Android Wear colour roles; search-extract; https://m2.material.io/design/color/dark-theme)
- OKLCH lightness is perceived lightness, unlike HSL, so a palette built in it keeps chroma and lightness steady across hues. Evil Martians' Harmony palette advertises equal contrast within lightness groups, consistent chroma and P3 support. Evil Martians also corrected its own article to say contrast should be measured (they suggest APCA), not inferred from OKLCH lightness. (Evil Martians, 'OKLCH in CSS'; Harmony; uxdesign.cc critique; search-extract; https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl)
- Display-P3 accents are written as an sRGB declaration followed by a color(display-p3 …) one, or as custom properties set inside @supports (color: color(display-p3 1 1 1)). Screens that can show it are detected with @media (color-gamut: p3). (WebKit, 'Wide Gamut Color in CSS with Display-P3'; Chrome, 'Migrate to HD CSS color'; search-extract; https://webkit.org/blog/10042/wide-gamut-color-in-css-with-display-p3/)
- APCA's author argues that WCAG 2's ratio overstates contrast for dark colours, so a pair that passes 4.5:1 can still read poorly near black. APCA is proposed for WCAG 3 and is not part of WCAG 2 conformance. The evidence on whether dark or light reads better is thin. (Myndex (Andrew Somers), APCA introduction and WhyAPCA; search-extract; https://github.com/Myndex/apca-introduction)
- Refactoring UI-style advice as repeated by practitioners: premium products use warm or cool neutrals, made by mixing a little of the brand hue into the grey scale, not flat grey. A blue brand on pure grey makes the brand look pasted on. Text on coloured or tinted fills needs its own tokens, not the ordinary grey text. (UX Planet, 'The one color decision that makes a UI look expensive'; Atlassian Design, Color; search-extract; https://uxplanet.org/the-one-color-decision-that-makes-a-ui-look-expensive-d6890efe11ba)
- Refactoring UI (Wathan and Schoger) also teaches hierarchy by colour and weight before size, shadows made of two parts (a tight dark one and a soft wide one), and avoiding grey text on coloured backgrounds. I could not find the book's own text through search. (Refactoring UI; knowledge)
- Sameness in SaaS dashboards is put down to shared defaults: Tailwind and shadcn standardise spacing, radii, shadows, card styles and navigation, and AI generation reproduces them. The remedy given is to set your own tokens (palette, type scale) before building components and to design around the users' own workflow. (saasui.design; Design Systems Collective; Hacker News 'Why does every B2B SaaS look like Linear/Stripe?'; search-extract; https://www.saasui.design/blog/saas-ui-looks-ai-generated)
- ISA-101 high-performance HMI practice: muted grey grounds, with saturated hues kept for abnormal states so that alarms stand out. Critics say all-grey screens can feel dull. Specific grey values differ between vendor guides and are not normative. (ISA Interchange, 'The high performance HMI'; control.com, 'Going Gray'; Automation World, 'The Great Graphics Debate'; search-extract; https://blog.isa.org/the-high-performance-hmi)
- Putting everything in red leads to alert fatigue. Red Hat's colour guidance uses its brand red sparingly and gives neutral, info and success states other hues, and says new work must not collide with existing status colours. Carbon asks for at least three of symbol, shape, colour and type in a status indicator. (uxdesign.cc, 'How to design to alert users without overwhelming them'; Red Hat UX colour; Carbon status indicator pattern; search-extract; https://www.carbondesignsystem.com/patterns/status-indicator-pattern)
- For data colour: categorical hues are for unordered things (entities). Ordered quantities take a single-hue sequential scale that varies mostly in lightness. Avoid rainbows. Varying lightness keeps a scale readable for colour-blind viewers. (Datawrapper, 'Which color scale to use'; Wilke, Fundamentals of Data Visualization ch. 4; Atlassian; search-extract; https://www.datawrapper.de/blog/which-color-scale-to-use-in-data-vis)
- Common region (being enclosed in one bounded area) is reported as strong enough to overcome similarity, proximity and connection. Palmer and Rock's uniform connectedness (one continuous region of colour or surface) holds even against proximity and similarity. Element connectedness (sharing a border) groups the head of a hammer with its handle. In other words, one shared surface or a shared edge binds two things more strongly than a thin line drawn between them. (Nature Methods 'Points of view' (Wong, 2010); Palmer and Rock 1994 via PMC review; Wagemans et al., 'A century of Gestalt psychology'; search-extract; https://www.nature.com/nmeth/journal/v7/n11/full/nmeth1110-863.html)
- No design system found describes a connector line from a calendar's selected day to a detail panel. Appian's SAIL describes a month view with a detail panel beside it, and SAP Fiori and PatternFly style the selected day apart from today. One user complaint about an email client is that a low-contrast selection highlight made the selected days hard to see. (Appian SAIL calendar; SAP Fiori calendar; PatternFly calendar month; eM Client forum; search-extract; https://docs.appian.com/suite/help/26.9/sail/calendar.html)
- The View Transitions API pairs an element in the old and new states by a shared view-transition-name and morphs one into the other (a 'shared element'). Names must be unique on the page, focus is not managed for you, and Chrome advises fit-content width on text that morphs. (Chrome for Developers, 'Same-document view transitions'; search-extract; https://developer.chrome.com/docs/web-platform/view-transitions/same-document)
- Common motion guidance: about 200 ms for most UI changes, ease-out rather than ease-in, bounce kept out of most interface motion (if used at all, low, 0.1 to 0.3, on drag gestures). Springs suit interruptible motion. Give a reduced-motion variant. These are practitioner rules, not a standard. (web.dev, 'Choosing the right easing'; Val Head; Emil Kowalski's animation standards; search-extract; https://web.dev/articles/choosing-the-right-easing)
- Inter's display optical size has tighter letter spacing and higher contrast for large text. GoCardless's house style tracks headings at -2 percent at 32 px and -3 percent at 64 px. Brand guides recommend tabular numerals (tnum) for numbers that are compared. (rsms.me/inter; GoCardless brand typography; CoinGecko brand typography; search-extract; https://brand.gocardless.com/typography)
- Kurosu and Kashimura (1995) had 252 people rate 26 ATM layouts: rated beauty correlated more with perceived ease of use than with actual ease of use. Tractinsky, Katz and Ikar (2000, 'What is beautiful is usable') found that aesthetics changed how usable a system felt after use, while its actual usability did not change those ratings. Limits: the 1995 raters had not used the designs, and Tuch and colleagues and Hassenzahl report conditions where the effect weakens or reverses. (Tractinsky et al. 2000, Interacting with Computers; Wikipedia 'Aesthetic–usability effect'; Laws of UX; search-extract; https://en.wikipedia.org/wiki/Aesthetic%E2%80%93usability_effect)
- Norman's visceral level is the fast judgement from appearance alone, made before any use. The behavioural level is the experience of use. The reflective level is the later overall judgement, and it can overrule the first impression. (Don Norman, jnd.org 'Emotional design'; Wikipedia 'Emotional Design'; search-extract; https://jnd.org/emotional-design/)
- The 60-30-10 habit (dominant neutral, secondary, accent) is decorating folklore carried into UI. No published UI evidence for it surfaced. It agrees with the brief's 'nine tenths neutral' rule only in spirit. (general practice; knowledge)
- Things in the brand kit bear on the hue choices. The magenta of the family's language layer (#B0249F, #F57FE6 on dark) sits next to this page's rose 'waits now' colour (#a3195b, #ff86b5). Kiln orange (#FF8A5C on dark) sits next to the amber warn colour (#e3b55f), and the kit makes kiln a fill only. Cerulean (#5CBDE8 dark, #0B6A91 light) is a distinct hue from the periwinkle action colour (#8fa8ff). The kit's icon rule makes a chip mark 'the current item'. Cerulean #5CBDE8 on a #161B27 surface computes to about 8:1 and #0B6A91 on white to about 6:1, so both pass as text. (smalt-brand BRAND.md and the prototype's tokens.css (read here); contrast computed here with the WCAG 2 formula; knowledge)

Not found by search: Could not open any page, so every 'search-extract' rests on the search tool's summary of extracts, not the source text. In particular, Refactoring UI's own wording (two-part shadows, grey on colour) is from knowledge.; Did not search Stripe's current dashboard redesign, Notion Calendar, Amie, Superhuman, Attio, Hex, Prefect, Tinybird, Railway or PostHog individually. Nothing about Notion Calendar's design surfaced in the one search that tried.; Did not find a head-to-head experiment ranking common region against a connecting line for a calendar and side panel. The Gestalt claim is general, not specific to this layout.; Did not find Fluent 2's or Material 3's exact tinting formulas, or Linear's published neutral values (only a third-party analysis).; Did not verify the third-party hex values for Raycast and Supabase against the live products.; Did not render or measure the proposed hex values on the page. Contrast was computed by hand for cerulean and the action colour only, and every other pair needs checking (WCAG 2 and APCA) before building.
