# Colour, emphasis, status encoding and detail on demand in dense operational interfaces

Research notes of 2026-11-29. **Read this first: how far each line can be trusted.** Only WebSearch was available (page fetches are blocked), so every "source" is a search extract, not the page itself. 33 searches returned results; the session's shared budget then ran out ("200 WebSearch calls per turn, shared by every agent in it") and nine queued queries were refused; nothing could be retried. Questions 1 to 6 are therefore mostly search-backed. Questions 7 to 11 rest largely on background knowledge and on this repository's earlier research notes, and say so. Every finding carries a tag; lines under "Inferences" are my reasoning from the findings:

- **[S+]** two or more search results of this session agree. **[S1]** one search result only.
- **[P]** taken from this repository's earlier notes (`docs/research/ui-month-overview.md` of 2026-11-16, `ui-design-review.md` and `ux-deep-dive.md` of 2026-11-21), which were themselves read as search extracts; not re-checked here.
- **[BK]** my background knowledge, not confirmed by any search result in this session, with a confidence (high or medium). A link on a [BK] line is where the source lives as recalled from memory: it was not opened and was not returned by a search. Verify before quoting.
- **[calc]** computed in this session (WCAG 2.x relative luminance and contrast ratio; Ottosson's Oklab matrices, checked against sRGB red = L 0.628, C 0.258, h 29.2); reproducible.

Quoted words are the search extracts' wording unless a line says "recalled". Design-system pages are living documents; where no date is given, the date is that of the search, 2026-11-29.

## 1. Perception: pre-attentive attributes and pop-out, how many colours, why pop-out fails, luminance against hue

### Takeaway
One mark that differs from an otherwise uniform field on a single strong feature (colour, size, orientation, motion) is found in about a quarter of a second however many marks there are; the advantage is lost as soon as the target is a combination of features or the field around it is itself varied, which is exactly what several simultaneous highlights produce. The limits confirmed here are three or four steps of lightness or saturation in small separated marks, and luminance contrast (3:1 or more) for anything with detail. For hue the usual figure is five to seven colours found fast and twelve nameable at the outside, the background included: Healey calls "five to seven" anecdotal, and his own figure of seven and Ware's twelve are recalled, not confirmed by a search.

### Cited Findings

**Search-backed (2026-11-29)**
- **Pop-out.** A target with one property nothing else has (Healey's examples: a distinct hue, a curved form) "can be easily detected regardless of the number of distractors". Detection is put at under about 200 to 250 ms; an eye movement "takes at least 200 ms to initiate", so it happens within one glance. [S+] — [Healey, *Perception in Visualization*](https://www.csc2.ncsu.edu/faculty/healey/PP/) (NC State, living page, undated); [Bartram, IAT 814 lecture, 2009](http://www.sfu.ca/siatclass/IAT814/Fall2009/Lectures/IAT814-week5A.pdf)
- **Conjunctions do not pop out.** A target "made up of two or more features, only one of which is contained in each of the distractors" usually needs serial search, which is much slower and takes conscious effort (Treisman's feature integration theory). [S+] — [Healey](https://www.csc2.ncsu.edu/faculty/healey/PP/); [Feature integration theory, Wikipedia](https://en.wikipedia.org/wiki/Feature_integration_theory)
- **There are exceptions.** Conjunctions involving motion, depth, colour and orientation have been shown to be searched preattentively (Nakayama and Silverman; Driver and others). [S1] — [Healey](https://www.csc2.ncsu.edu/faculty/healey/PP/)
- **Healey's design advice:** avoid conjunction targets; preattentive features are asymmetric, so the make-up of the background counts as much as the target. [S1, a slide summary of Healey's work; the extract did not say which of two decks] — UC Irvine course slides, undated: [deck 1](https://ics.uci.edu/~majumder/vispercep/samreen.pdf), [deck 2](https://ics.uci.edu/~majumder/vispercep/percepcolforviz.pdf)
- **Similarity theory.** Duncan and Humphreys (1989): search difficulty is set by two things, how like the distractors the target is, and how unlike each other the distractors are (distractor heterogeneity). The two interact (varied distractors matter less when the target is very different), and the effect is "expressed along a continuum", not a parallel or serial switch. [S+] — [Duncan & Humphreys, *Psychological Review* 96(3), 433–458, 1989 (reprint chapter)](https://www.taylorfrancis.com/chapters/edit/10.4324/9781315712819-3/visual-search-stimulus-similarity-1989-john-duncan-glyn-humphreys); summaries in [PMC3345177](https://pmc.ncbi.nlm.nih.gov/articles/PMC3345177) and [a 2016 *Journal of Vision* article](https://repository.essex.ac.uk/30878/1/i1534-7362-16-10-18.pdf)
- **Which attributes guide attention.** Wolfe and Horowitz ask "What properties can guide attention and what cannot?" Colour, orientation and size guide efficiently; "fundamental properties like color, size, motion, and orientation appear on essentially all lists"; others (faces, for example) "have generated substantial literatures without firmly establishing themselves as preattentive attributes"; and a property can be striking once an item is attended without guiding attention to it. [S+; the extract did not say which page each sentence is from] — [Wolfe & Horowitz, *Nature Reviews Neuroscience*, 2004](https://search.bwh.harvard.edu/new/pubs/WolfeHorowitzNRN04.pdf); [Wolfe & Horowitz, "Five factors that guide attention in visual search", 2017](https://search.bwh.harvard.edu/new/pubs/FiveFactors_Wolfe-Horowitz_2017.pdf); later reviews returned by the same search, [PMC5678963](https://pmc.ncbi.nlm.nih.gov/articles/PMC5678963) and [PMC9879335](https://pmc.ncbi.nlm.nih.gov/articles/PMC9879335)
- **How many colours (Healey 1996).** The paper asks "How many colours can we display at once, while still allowing for rapid and accurate target identification?" It chooses colours by three effects: colour distance (CIE LUV, isoluminant), linear separation (D'Zmura 1991) and colour category (Kawai 1995: search time depends on the named colour regions target and non-targets fall in), tested with 38 observers. It records that the usual "five to seven colours" guideline came from anecdotal military practice, with no explanation given. [S+] — [UBC TR-96-10, 1996](https://www.cs.ubc.ca/tr/1996/tr-96-10); [IEEE Visualization '96 paper](https://www.csc2.ncsu.edu/faculty/healey/download/viz.96.pdf). The number the experiments settled on did not appear in the extracts (see Gaps).
- **Colour is for labels, luminance for detail (Ware).** Colour is "excellent for labeling and categorization, but poor for displaying shape, detail, or spatial layout". [S1] — [Ware, *Information Visualization: Perception for Design*, chapter 4 (course copy)](https://courses.grainger.illinois.edu/cs519/fa2017/InfoVisPerceptionForDesign-Chapter4.pdf). The book gives a set of 12 colours for labelling as a figure, recommends the greatest luminance contrast for text and a black or white border round coloured symbols, and its fourth edition asks for at least a 3:1 luminance contrast ratio between a pattern and its background where fine detail or text is shown. [S1; surfaced through an unofficial copy of the fourth edition, c. 2020, so check against the book] — [search result](https://dokumen.pub/information-visualization-perception-for-design-4nbsped-0128128755-9780128128756.html)
- **Colour is three channels (Munzner).** Luminance and saturation carry magnitude, hue carries identity. "Saturation & luminance: 3-4 bins max." Noncontiguous small regions of colour are harder to read than large contiguous ones; small regions need high saturation, large regions low. "Legible text requires luminance contrast." The rainbow is a poor default for ordered data; a ramp that varies luminance (viridis) is preferred. [S+] — [Munzner, colour slides, 2017](https://www.cs.ubc.ca/~tmm/courses/547-17/slides/color.pdf); [marks and channels slides](https://www.cs.ubc.ca/~tmm/talks/vad/VAD-marks.pdf); [lectures 5 and 6, 2018](https://www.cs.ubc.ca/~tmm/courses/532-18/slides/lect-5-6.pdf)
- A 2024 paper on how many colour categories a scatterplot can carry surfaced by title only; its findings were not in the extract. [S1, title only] — [arXiv 2404.03787](https://arxiv.org/pdf/2404.03787)

**From this repository's earlier notes**
- "About five to seven categories at once, a rule of thumb (Healey; Miller)." [P] — [Healey 1996](https://www.cs.ubc.ca/sites/default/files/tr/1996/TR-96-10_0.pdf). Position and length are read more accurately than area or colour (Cleveland and McGill, replicated by Heer and Bostock). [P] — [Heer & Bostock, CHI 2010](https://homes.cs.washington.edu/~jheer/files/2010-MTurk-CHI.pdf)

**Background knowledge (not confirmed by a search this session)**
- Treisman and Gelade (1980, *Cognitive Psychology* 12, 97–136): search time for a single-feature target is flat with display size; for a conjunction it rises roughly linearly with the number of items. [BK, high]
- Healey's 1996 result: up to seven isoluminant colours could be shown together with any one still found rapidly and accurately; with more, some became hard. [BK, medium: the "seven" is recalled, and the search extract did not confirm it]
- Ware's twelve labelling colours are red, green, yellow, blue, black, white, pink, cyan, grey, orange, brown and purple, the first six to be used before the second six; Ware puts the number of codes that can be perceived rapidly at about five to ten. [BK, high for the list, medium for "five to ten"]
- Munzner's book gives 6 to 12 distinguishable bins for categorical colour in small separated regions, counting the background and any highlight colour. [BK, high]
- Wolfe and Horowitz's 2004 table ranks guiding attributes: "undoubted" are colour, motion, orientation and size; shape, closure, curvature, depth cues and onset are "probable"; novelty, letter identity and faces are doubtful or probably not. [BK, high]
- Wolfe (1998, *Psychological Science* 9, 33–39), on about a million search trials: search slopes form one continuous distribution, with no clean split into "parallel" and "serial" searches. [BK, high]
- Haroz and Whitney (2012, *IEEE TVCG* 18(12)): more colour categories slowed search most when viewers did not know in advance which colour to look for; grouping like colours together reduced the cost. [BK, medium on the detail]
- Szafir (2018, *IEEE TVCG* 24(1), "Modeling Color Difference for Visualization Design"): the smaller a point or the thinner a line, the larger the colour difference needed to tell two marks apart. [BK, high]
- The chromatic channels carry about a third of the spatial detail of the luminance channel (Ware, chapter 4); ISO 9241-3 asks for a luminance ratio of at least 3:1 for text, 10:1 preferred (as quoted by Ware). [BK, medium]

**Computed here**
- In the tool's current light theme the three status colours are close to one lightness: ok `#1d6b3a`, warn `#8a5a12`, bad `#a3195b` have OKLCH L of 0.47, 0.51 and 0.48, and pairwise luminance contrast of 1.10, 1.13 and 1.25. Against muted grey text (`#5c6375`, L 0.50) they sit at 1.09, 1.02 and 1.23. In the dark theme, action against bad is 1.01 and ok against warn 1.02. A status-coloured word therefore differs from grey text, and from another status, by hue and chroma alone. [calc, from `src/app/page.html`]

### Inferences
- **Why pop-out fails when several things are emphasised.** Three mechanisms from the findings, each sufficient: (1) every extra kind of emphasis (a second hue, bold labels, tinted sections, badges) makes the non-targets less alike, and by Duncan and Humphreys that slows the search for any one of them; (2) status hues of similar lightness and chroma are similar to each other, so rose among amber and green is harder to find than rose among grey; (3) when one hue appears in several roles, the thing that needs someone is "that hue and that shape and that place", a conjunction. Monitoring is also the unknown-target case ("is anything wrong?"), where variety costs most [BK].
- **The budget that follows:** one class of target per view gets one feature nothing else on the view has. If the question is "what needs me?", the only saturated filled marks on the screen should be the answers.
- **Small marks are the hard case.** Calendar cells, card badges and glyphs are small and separated, where only three or four lightness steps hold and hue differences shrink. Give the urgent state a difference in fill and size, not only in hue.
- **The computed isoluminance cuts both ways.** It makes all status words legible as text (see question 8), but it means none of them stands out by lightness: pop-out has to come from a filled shape, size, weight or position. That is consistent with Ware and Munzner: use hue to name, luminance and area to be seen.
- **Checks.** (a) Distinct non-neutral hues on a first screen: at most four (one action, three status); on a normal day, one. (b) Each kind of emphasis in use (hue, fill, weight, size, enclosure, motion) means one thing. (c) The state that needs action is the only one with a saturated solid fill. (d) No more than four lightness steps in small cells. (e) Blur the screenshot by a few pixels: what is still distinguishable should be only what needs someone.

### Gaps
- Healey's count ("seven isoluminant colours") and Ware's list of twelve were not confirmed by an extract; both are recalled.
- No study was found that measures pop-out in a real dashboard as the number of emphasised items grows; the argument above is theory applied, not a measurement.
- The 2024 arXiv paper's numbers on categories against accuracy were not retrieved.

## 2. "Grey first, then colour": Knaflic, Few, Wilke, Tufte

### Takeaway
The practitioners agree on one procedure: draw everything in greys, then spend one strong colour on the one thing the reader should see, and let every difference in colour stand for a difference in meaning. The one controlled test of this advice found that removing clutter mostly made charts look more professional, while adding a focus was what changed clarity and what readers remembered.

### Cited Findings

**Search-backed**
- **Knaflic.** Start from a grey chart and choose deliberately where attention goes; "shades of grey and a single bold color"; grey is the base "because color stands out more against grey than black"; colour "used sparingly is your most strategic tool"; too many colours together lose their preattentive value; highlighting one point can make other points harder to see; the other tools are size, typeface (bold), enclosure and position. [S+, mostly secondary: a press article quoting her, reader highlights, her own guest post] — [SHRM article](https://shrm.org/topics-tools/news/technology/using-pictures-storytelling-to-present-business-data) (undated); [Knaflic, "Where are your eyes drawn?", Tableau blog, 2 Nov 2015](https://www.tableau.com/blog/where-are-your-eyes-drawn-45392); [*Storytelling with Data*, Wiley 2015](https://oreilly.com/library/view/storytelling-with-data/9781119002253)
- **Few, "Practical Rules for Using Color in Charts" (February 2008).** Confirmed in the extracts: rule 3, "Use color only when needed to serve a particular communication goal"; do not use colour to decorate; standardise on a few palettes, each for a purpose; the plot area's background is a single colour with no gradients; rule 6 covers sequential ranges; avoid red with green in one display; rule 9, avoid visual effects. From his earlier column: soft colours, "except when you wish to highlight specific data". [S+] — [Few 2008, Perceptual Edge](https://perceptualedge.com/articles/visual_business_intelligence/rules_for_using_color.pdf); [Few, "Uses and Misuses of Color"](https://www.perceptualedge.com/articles/dmreview/color.pdf) (a DM Review column; its date was not in the extract)
- **Wilke, chapter 19, "Common pitfalls of color use" (2019).** Three pitfalls: encoding too much or irrelevant information (giving many items each their own colour), nonmonotonic colour scales for data values, and not designing for colour-vision deficiency. About 8% of males and 0.5% of females have some colour-vision deficiency. [S+] — [Wilke, *Fundamentals of Data Visualization*, ch. 19](https://clauswilke.com/dataviz/color-pitfalls.html)
- **Tufte, "Layering and Separation" (*Envisioning Information*, 1990).** Marks that share a surface interact: "1 + 1 = 3" (after Albers), two lines make a third element of the space between them. Clutter and confusion are failures of design, not properties of the information; use graphic devices to separate layers and give them a hierarchy. [S+, all student commentary and course notes, not the book] — [MIT CMS.633 commentary, 2018](https://cms633.github.io/Fall-2018/commentary/edward-tufte-layering-and-separation.html); [University of Michigan notes](https://websites.umich.edu/~mmmc/516/notes/TuftePrinciples.pdf)

**From this repository's earlier notes**
- **Declutter and Focus.** "Decluttering a chart raised only how professional it looked; adding a focus raised clarity and decided what readers remembered." [P] — [Ajani, Lee, Xiong, Knaflic, Kemper and Franconeri, IEEE TVCG 2022](https://visualthinking.psych.northwestern.edu/projects/DeclutterFocus)
- Few's dashboard mistakes include weak highlighting, clutter and misused colour. [P] — [review of *Information Dashboard Design*, 2007](https://www.uxmatters.com/mt/archives/2007/04/book-review-information-dashboard-design.php)

**Background knowledge**
- Few's nine rules in full, as recalled: (1) a consistent background if objects of one colour are to look the same; (2) a background that contrasts enough with the object; (3) colour only for a communication goal; (4) different colours only for differences of meaning; (5) soft, natural colours for most information and bright or dark colours to highlight what needs attention; (6) one hue varied from pale to dark for a sequential range; (7) non-data components just visible enough to do their job; (8) no red with green; (9) no visual effects. [BK, high; rules 3, 6, 8 and 9 are confirmed above]
- Wilke's numbers: qualitative colour works best with three to five categories, and becomes a burden at eight to ten; avoid large filled areas of very saturated colour; a third use of colour beside distinguishing and showing values is highlighting, with an accent scale whose baseline colours "do not compete for attention". [BK, high] — [ch. 19](https://clauswilke.com/dataviz/color-pitfalls.html), [ch. 4](https://clauswilke.com/dataviz/color-basics.html)
- Tufte quotes Imhof's rules for colour (*Envisioning Information*, ch. 5): strong colours are unbearable over large adjacent areas but extraordinary "used sparingly on or between dull background tones", and large background areas should "do their work most quietly, allowing the smaller, bright areas to stand out most vividly". His "smallest effective difference" (*Visual Explanations*, 1997): make all visual distinctions as subtle as possible, but still clear and effective. [BK, high]

### Inferences
- **A procedure that can be checked on a screenshot:** (1) render the screen with every status and accent replaced by grey: the structure, order and labels should still read; (2) add back only the marks that answer the screen's question; (3) each colour that remains maps to one meaning in a key that fits on a line.
- The Ajani study moves the weight from "remove things" to "pick the focus": a screen stripped of decoration but with five equal highlights has done the less useful half.
- Few's rule 7 and Tufte's smallest effective difference give the test for badges, borders, section tints and gridlines: visible enough to do the job, and no more. A tint, a border and a label on one container is three devices for one separation.
- Numbers to hold: at most one accent per chart; three to five categorical colours where categories must be coloured at all [BK]; a normal series in grey.

### Gaps
- Knaflic's and Tufte's wording comes from secondary summaries; neither book was read.
- Five of Few's nine rules are recalled, not confirmed.
- The Ajani study's sample and effect sizes were not retrieved.

## 3. Control rooms and cockpits: ISA-101, High Performance HMI, ASM, ISA-18.2, EEMUA 191, the dark cockpit

### Takeaway
Process control and aviation reached "quiet when normal" through incidents and experiment: grey displays, colour kept for abnormal states, each value drawn against its normal range with a trend beside it, lights out when all is well, and a hard budget on alarms (about one in ten minutes per operator, 80/15/5 by priority). The measured gains quoted for it are large (abnormal conditions spotted before the alarm 48% of the time against 10%, handled in 10.6 minutes against 18.1) but come from one small simulator study that is quoted through slides.

### Cited Findings

**Search-backed**
- **The measured result (ASM Consortium, Nova Chemicals ethylene plant).** With the redesigned interface operators detected abnormal situations before any alarm 48% of the time against 10% with the traditional one; handled the scenario successfully 96% against 70%; and finished in 10.6 minutes against 18.1 (a 41% reduction). [S+] — [Nasby, High Performance HMI slides, 14 Sept 2017](https://www.grahamnasby.com/files_publications/NasbyG_2017_HighPerformanceHMIs_IntelligentWastewaterSeminar_WEAO_sept14-2017_slides-public.pdf); [ASM Consortium slides, 16 Nov 2007](https://process.honeywell.com/content/dam/process/en/documents/document-lists/doc_asm-consortium/presentations/November%2016%202007%20-%20Effective%20Automation%20to%20Improve%20Operator%20Performance.pdf); [PAS/ISA, *The High Performance HMI Overview* v2.01](https://www.isa.org/getmedia/06130a38-f7af-4b35-8c9c-2c34f25c1977/The-High-Performance-HMI-Overview-v2-01.pdf); [ABB white paper](https://library.e.abb.com/public/d62da22416d94dbf9b60a4dd3efc1471/8VZZ000576T0000_High_Performance_HMI_WP_v3.pdf) ("about half the time")
- **Caveats on that result.** The figures come from slide decks, not the study report. Sources disagree on the sample: one document speaks of 21 experienced operators, a trade article of 11 operators on the multi-window interface of another unit at the same site. The "improvement" is quoted as 37% in one deck and 26% in another. [S+] — [EPRI, Operator HMI Case Study](https://restservice.epri.com/publicdownload/000000000001017637/0/Product); [Chemical Processing article](https://www.chemicalprocessing.com/automation/automation-it/article/11376291/process-engineering-asm-outperforms-traditional-interface-chemical-processing)
- **What a High Performance HMI is.** Grey backgrounds "to minimize glare and reflection issues"; "analog representation of important measurements, including their value to normal, abnormal, alarm, and interlock conditions"; trends embedded in the graphics so that history is on screen whenever a graphic is called up. [S+] — [PAS/ISA overview v2.01](https://www.isa.org/getmedia/06130a38-f7af-4b35-8c9c-2c34f25c1977/The-High-Performance-HMI-Overview-v2-01.pdf); [Control Engineering](https://www.controleng.com/high-performance-hmis-designs-to-improve-operator-effectiveness/)
- **Hollifield: it is not greyscale.** The aim is colour used deliberately, not removed: a saturated red kept for alarms only, paired with a text state label so the signal is not colour alone; almost every graphic has one or two values better shown as trends, and a trend should show whether the value is in its good range. [S1: "one interview" in the extract, which did not say which of two pages] — [Control Global, "The Ultimate HMI"](https://www.controlglobal.com/visualize/hmi/article/11380724/human-machine-interface-the-ultimate-hmi) or [Control Engineering](https://www.controleng.com/high-performance-hmis-designs-to-improve-operator-effectiveness/) (both undated in the extract)
- **ASM Consortium on grey.** A light grey background allows "a broader range of foreground color choices" for drawing attention than white or tan, which matters for colour-vision deficiency; salience is adjusted through "movement, form and color"; grey-scale coding of all non-alarm information makes alarms easier to perceive. Recolouring existing displays grey does not make them compliant: the guidelines also cover display hierarchy and layout, and their second edition cut 81 guidelines to 64. [S1 each] — [ASM, "Why Gray Backgrounds for DCS Operating Displays", 28 Feb 2011](https://process.honeywell.com/content/dam/process/en/documents/document-lists/doc_asm-consortium/white-papers/February%2028%202011%20-%20Why%20Gray%20Backgrounds%20for%20DCS%20Operating%20Displays.pdf); [ASM white paper, 31 Mar 2015](https://process.honeywell.com/content/dam/process/en/documents/document-lists/doc_asm-consortium/white-papers/March%2031%202015%20-%20Operator%20Situation%20Awareness%20and%20Delivering%20ASM%20compliant%20High%20Performance%20HMIs%20Failure%20Modes%20and%20Success%20Factors.pdf); [Control Engineering](https://www.controleng.com/creating-an-asm-compliant-hmi-goes-deeper-than-screen-color-selection/)
- **ISA-101.** ANSI/ISA-101.01-2015, *Human Machine Interfaces for Process Automation Systems*. It favours a more monochromatic scheme for graphic objects, where earlier practice left each designer to decide what colours meant, and defines a display hierarchy of Levels 1 to 4, Level 1 being the widest overview. [S+ for existence and hierarchy; the normative wording was not retrieved] — [ANSI webstore](https://webstore.ansi.org/standards/isa/ansiisa101012015) (the standard); [Control.com, "Going Gray"](https://control.com/technical-articles/going-gray/) (colour); [Society of Operations Engineers](https://soe.org.uk/resources/control-room.html) (Level 1); [an exam study guide](https://open-exam-prep.com/study-guides/isa-cap/system-design-hmi-alarms-enterprise/hmi-design-isa101) (Levels 1 through 4, low authority)
- **ISA-18.2 alarm metrics (secondary sources).** About one alarm per ten minutes per operator position in steady state (about 150 a day), about two per ten minutes as the manageable ceiling; a flood is more than ten alarms in ten minutes, and the system should be in flood under 1% of the time; annunciated priorities should split roughly 80% low, 15% medium, 5% high. One vendor page reports a real plant at about 30/40/30 and calls it priority inflation. Sources disagree on standing alarms (fewer than 5, or fewer than 10, per operator; "stale" meaning active over 24 hours). [S+ for rates and split; S1 for the rest; these are vendor and training pages, and the extract did not tie each figure to one page] — among the results: [Nasby, ISA-18.2 introduction, Oct 2013](https://www.grahamnasby.com/files_publications/NasbyG_2013_IntroToAlarmMgmt_YorkRegion_oct2013_slides.pdf); [processcontrolguide.com](https://processcontrolguide.com/isa-18-2-alarm-management/); [instrunexus.com](https://instrunexus.com/a-comprehensive-analysis-of-alarm-management-and-the-isa-18-2-standard/)
- **EEMUA 191.** "The long term average alarm rate in steady operation should be less than one alarm in 10 minutes"; fewer than ten alarms in the first ten minutes of a major upset. One vendor chart bands the rate per ten minutes as acceptable (0 to 1), manageable (2 to 4), demanding (5 to 9) and unacceptable (10 or more); an ASM paper calls 1 to 2 "manageable". EEMUA 191 is a guideline, not a mandate. [S+] — [Emerson, "Alarm management by the numbers"](https://d1-live.emerson.com/documents/automation/article-alarm-management-by-numbers-deltav-en-38292.pdf) (the bands); [ASM benchmark paper, 28 Feb 2005](https://process.honeywell.com/content/dam/process/en/documents/document-lists/doc_asm-consortium/white-papers/February%2028%202005%20-%20Acheiving%20Effective%20Alarm%20System%20Performance%20Benchmarking.pdf) ("manageable"); [ABB SCADA alarm white paper](https://library.e.abb.com/public/72f20c70c7b44d889d463db81df5c38d/SCADA%20Alarm%20Management%20White%20Paper.pdf) (a guideline); [automation.com on revision 3, 2014](https://www.automation.com/en-us/articles/2014-1/eemua-191-implications-of-revision-3-on-kpis)
- **How plants measure against it.** In the ASM Consortium's benchmark the steady-state guideline was met by about a third of consoles, and only 2 of 37 came close to the guideline for upsets. [S1] — [ASM, "Achieving Effective Alarm System Performance", 28 Feb 2005](https://process.honeywell.com/content/dam/process/en/documents/document-lists/doc_asm-consortium/white-papers/February%2028%202005%20-%20Acheiving%20Effective%20Alarm%20System%20Performance%20Benchmarking.pdf)
- **Dark cockpit.** Airbus's "lights out" rule: when systems are normal their lights are off, so any lit indicator stands out; pushbuttons appear blank when the system is operating; first used on the A310. On the ECAM, colour is urgency: level 3 is red with immediate crew action, level 2 amber with a sound, level 1 amber with no sound; green is normal; action items are blue. [S+ for the principle and the three levels; S1 for the A310 and for blue, from enthusiast and training pages] — [Airbus A318 manual, "Dark Cockpit Concept for Overhead Panel; Color Coding"](https://www.manualslib.com/manual/2570669/Airbus-A318.html?page=207) (the principle); [ECAM, Wikipedia](https://en.wikipedia.org/wiki/Electronic_centralised_aircraft_monitor) and [a pilot training page](https://v1prep.com/library/a320-ecam-and-warning-system.html) (the levels); [Simple Flying](https://simpleflying.com/airbus-boeing-aircraft-technical-differences/) (among the pages on Airbus and Boeing differences; the extract did not say which named the A310)
- **Still current.** A 2026 Lloyd's Register press release is titled "Alarm overload is undermining safety at sea as new research shows crews face tens of thousands of daily alerts". [S1, title only] — [Lloyd's Register, 2026](https://www.lr.org/en/knowledge/press-room/press-listing/press-release/2026/alarm-overload-is-undermining-safety-at-sea-as-new-research-shows-crews-face-tens-of-thousands-of-daily-alerts/)

**From this repository's earlier notes**
- Astro, a design system for aerospace operations software, has six statuses, each its own shape and colour at 12 px; a count is a separate boxed number; combined statuses show the most urgent. [P] — [rux-status](https://github.com/RocketCommunicationsInc/astro/tree/main/packages/web-components/src/components/rux-status)
- GOV.UK draws *Completed* as plain black text so that what needs action stands out. [P] — [GOV.UK task list](https://github.com/alphagov/govuk-design-system/blob/main/src/patterns/complete-multiple-tasks/index.md)

**Background knowledge**
- ISA-101's four levels: Level 1, an overview of the operator's whole span of control with key indicators and top alarms; Level 2, the unit's main operating displays; Level 3, equipment detail; Level 4, diagnostics and support. The standard asks for a written HMI philosophy and style guide and does not prescribe a palette. [BK, high for the levels, medium for "no palette"]
- ISA-18.2 defines an alarm as a means of indicating an abnormal condition "requiring a timely response"; a condition that only needs awareness is an alert, shown separately from alarms. Priority is assigned from the severity of the consequence and the time available to respond. [BK, high for the definition, medium for the wording on alerts]
- US airworthiness rule 14 CFR 25.1322 (2010) sets three alert levels by urgency of awareness and of response: warning (immediate awareness, immediate response; red), caution (immediate awareness, later response; amber or yellow), advisory (awareness, possibly a later response; any colour except red or green). Warnings and cautions must reach the crew through at least two senses; alerts must be removed when the condition ends and nuisance alerts minimised; and "use of the colors red, amber, and yellow on the flight deck for functions other than flightcrew alerting must be limited and must not adversely affect flightcrew alerting". [BK, high; recalled wording] — [eCFR](https://www.ecfr.gov/current/title-14/section-25.1322)
- Airbus pushbutton colours: red, a failure needing immediate action; amber, a failure to be aware of; green, normal operation; blue, normal operation of a system used temporarily; white, an abnormal switch position or a test result. [BK, medium]
- In High Performance HMI graphics each alarm priority has its own colour, its own shape and a number, so priority is coded three ways. [BK, medium]

### Inferences
- **The two "improvement" figures are one result.** 96 against 70 is 26 percentage points and a 37% relative gain; 10.6 against 18.1 minutes is a 41% reduction. The two operator counts may also be one study (21 operators in all, 11 of them on the traditional interface), but that is a guess.
- **Translation to a pipeline monitoring tool**, rule by rule:

| Control-room rule | On a daily pipeline tool | Check |
|---|---|---|
| Lights out when normal | A normal day, card or check carries no status hue and no badge | On an all-normal screen the only saturated colour is the action colour |
| Alarm colour used for nothing else (HP HMI; 14 CFR 25.1322 [BK]) | The "needs a decision" hue never appears on a chart series, a section, a tag or an illustration | Search the stylesheet for each status token: every use is a status |
| Analogue indicator against its normal range | A value is drawn as a position inside its usual band, not as a bare number with a coloured word | Each headline number shows its usual range or a sparkline with a band |
| Embedded trend | The trend sits beside the value on the overview, not a click away | Sparklines on the overview open the full chart |
| Display hierarchy, Levels 1 to 4 | Month is Level 1, the day and its pipeline Level 2, a card's panel Level 3, hashes and provenance Level 4 | Nothing from Level 4 appears on Levels 1 and 2 except as a link |
| An alarm needs a response; otherwise it is not an alarm [BK] | Every mark at the top attention level has its action beside it | Each such mark is within one tap of the control that resolves it |
| 80/15/5 priority split | Of everything flagged over a month, the top level is about one in twenty | Count flagged days and cards by level over a recorded month |
| About one alarm in ten minutes; flood above ten | A budget on what asks for a person per day, not a style rule | Count decisions asked per day; the SRE figure in question 4 is two per shift |
| Redundant alarm coding (colour, shape, number) | Glyph, fill and word on every status | Greyscale and colour-blind renders still tell the states apart |

- The ASM warning applies to software too: turning a busy screen grey without redoing what is on it, in what order and at what level, changes its colours and not its performance.

### Gaps
- ISA-101's and ISA-18.2's normative text, and EEMUA 191 itself, were not read: all numbers above are from vendors', consultants' and consortium papers that quote them.
- The primary report of the ASM study (Errington, Reising, Bullemer and others, about 2005 to 2006) was not retrieved; its sample size and statistics are unconfirmed.
- No measured study was found that transfers High Performance HMI results to software monitoring dashboards; the table above is inference.
- The Hollifield handbook (*The High Performance HMI Handbook*, PAS 2008) was not read.

## 4. Alert fatigue and banner blindness

### Takeaway
Wherever alert volume has been measured, most alerts needed no action (85 to 99% of hospital device alarms) and most were dismissed (49 to 96% of drug alerts), and in one clinical study each added reminder lowered the odds that any was accepted. The documented remedies are budgets and ranking, not louder styling: about two incidents a shift, about one alarm in ten minutes, three priorities with the top at about 5%, one incident a cause, and nothing styled like an advertisement.

### Cited Findings

**Search-backed**
- **Hospital alarms.** The Joint Commission's Sentinel Event Alert 50 (2013) reports that 85 to 99% of bedside device alarms are false or need no clinical action (one abstract gives 85 to 95%). It followed 98 alarm-related sentinel events from January 2009 to June 2012: 80 deaths, 13 with permanent loss of function, 5 with lesser harm. Causes included alarms that were missing, wrongly set or inaudible; the response was a national patient safety goal (NPSG.06.01.01). [S+] — [PubMed 23776996, 2013](https://pubmed.ncbi.nlm.nih.gov/23776996/); [Patient Safety Solutions, May 2013](https://www.patientsafetysolutions.com/docs/May_2013_Joint_Commission_Sentinel_Event_Alert_Alarm_Safety.htm); [PSQH](https://www.psqh.com/news/how-palomar-health-reduced-nuisance-iv-alarms/); [HCPLive](https://www.hcplive.com/view/recommendations-to-reduce-alarm-fatigue-issued-by-joint-commission)
- **Drug alerts in order-entry systems.** Override rates of 49 to 96% are reported in the literature; an inpatient study found 73.3% of allergy, interaction and duplicate alerts overridden. Alert fatigue is defined as a high number of irrelevant alerts leading users to override them by habit. [S+] — [BMC Medical Informatics and Decision Making, 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC8864797); [PMC6748819](https://pmc.ncbi.nlm.nih.gov/articles/PMC6748819)
- **Labelling severity did not help by itself.** In van der Sijs's work on Dutch hospitals, levels of seriousness added to the alert text "were perceived helpful but resulted in increased override rates"; in a later simulation a quarter of residents showed signs of alert fatigue. [S1] — [van der Sijs, doctoral thesis, Erasmus University, 2009](https://repub.eur.nl/pub/16936)
- **Site reliability engineering.** "We target a maximum of two incidents per on-call shift", to leave time for follow-up; one incident is one problem however many alerts fired for it. The often-quoted "two to three" and "fewer than two" are paraphrases. [S+: the Workbook page, and 2026 secondary guides in the same results that make the point about paraphrase] — [Google, *The Site Reliability Workbook*, "On-Call", 2018](https://sre.google/workbook/on-call/)
- **Pages are for symptoms.** Pages reflect impact on users (errors, latency, availability); causes belong on dashboards and in tickets unless they reliably and soon predict a symptom. [S1: said by secondary guides of 2026 paraphrasing Google; the extract did not say which page, so the two below are candidates, and the primary is the SRE book under background knowledge] — among the results: [an alert-fatigue guide, Aug 2026](https://antimetal.com/explore/alert-fatigue-causes-consequences-fixes); ["The Alert Budget", Sept 2026](https://drlongnecker.com/blog/2026/09/the-alert-budget/)
- **Process plants** (question 3): only about a third of surveyed consoles met the steady-state alarm guideline, and 2 of 37 came close in upsets. [S1] — [ASM benchmark, 2005](https://process.honeywell.com/content/dam/process/en/documents/document-lists/doc_asm-consortium/white-papers/February%2028%202005%20-%20Acheiving%20Effective%20Alarm%20System%20Performance%20Benchmarking.pdf)
- **Banner blindness.** Users learn to skip anything that looks like an advertisement, sits near one or occupies a place where advertisements usually are (the top of the page, the right rail); on phones, experienced users scroll past the top of an image on the assumption that it is an advertisement; an advertisement can make users look away from an area and not return to it. [S+] — [Pernice, "Banner Blindness Revisited", NN/g, 22 Apr 2018](https://www.nngroup.com/articles/banner-blindness-old-and-new-findings/); [NN/g video](https://www.nngroup.com/videos/banner-blindness/)
- The term is from Benway and Lane (1998), who found that people hunting for information "routinely missed large, brightly colored banners that held the exact answer they wanted"; a notice "styled like a loud promo box" is skipped with the advertisements. [S1, secondary pages; the extract did not say which page each sentence is from] — among the results: [ux.center summary](https://ux.center/en/laws-of-ux/banner-blindness/); [ClickZ](https://clickz.com/research-internet-users-plagued-by-banner-blindness/58428/)
- **Indicators.** NN/g separates indicators, validations and notifications. An indicator is contextual (attached to an element and shown next to it) and conditional (not always present). Because indicators add clutter, the test is "Would it be missed if it weren't provided?" [S1] — [NN/g, "Indicators, Validations, and Notifications"](https://nngroup.com/articles/indicators-validations-notifications) (c. 2015 [BK])

**From this repository's earlier notes**
- In one clinical study, acceptance of reminders fell 30% for each extra reminder in an encounter. [P] — [Ancker and others, 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5387195)
- Carbon: more than five or six status indicators "can overwhelm"; where no action is needed it may show none. [P] — [Carbon status indicator pattern](https://github.com/carbon-design-system/carbon-website/blob/main/src/pages/patterns/status-indicator-pattern/index.mdx)

**Background knowledge**
- Google's SRE book (2016), chapter 6: "Every page should be actionable"; "I can only react with a sense of urgency a few times a day before I become fatigued"; a page that merits only a robotic response should not be a page. Its introduction allows three outputs of monitoring: alerts (a person must act now), tickets (a person must act, not now) and logging (nobody needs to look, kept for diagnosis). Chapter 11 derives the cap of two incidents per 12-hour shift from about six hours of work per incident. [BK, high; recalled wording] — [SRE book, ch. 6](https://sre.google/sre-book/monitoring-distributed-systems/)
- Security operations: vendor surveys report thousands of alerts a day per team with most never examined (one 2023 survey: 4,484 a day, 67% not dealt with). [BK, medium; vendor surveys with commercial interest; not searched]
- Inattentional and change blindness (Simons and Chabris 1999; Rensink and others 1997): a change that happens while attention is elsewhere is often not seen at all, however large. [BK, high]

### Inferences
- **How many things may ask for attention at once.** No source gives one number for a screen. The numbers that exist are rates and shares: two incidents a shift (SRE), one alarm in ten minutes and ten as a flood (ISA-18.2, EEMUA), 5% at the top priority (ISA-18.2), five or six indicators before a view overwhelms (Carbon). A daily tool can adopt them as: at most a handful of items waiting for a person at any time, shown as one list; if a typical day asks for more than two decisions, the checks need rationalising, not the styling.
- **How to rank.** By consequence and time available to respond [BK], in three levels at most, matching aviation's warning, caution and advisory and SRE's alert, ticket and log: act now; act, not now; for the record. The third level should not be a mark on the overview at all.
- **One cause, one mark.** SRE's "one incident is one problem" and the repository's own finding that one empty file became two issues with three buttons are the same rule: collapse symptoms under their cause before styling anything.
- **Severity words can backfire.** The van der Sijs finding suggests that adding a severity ladder teaches people which rungs to ignore. The top rung must be rare and always actionable, or the ladder trains dismissal.
- **A loud banner is the wrong container for the one thing that matters.** A wide tinted box at the top or the right is where people have learned not to look. A needs-action item is more likely to be seen as a row in the content, beside the thing it concerns, with its action.
- **Checks.** (a) Share of flagged items at the top level over a recorded month: about 5%, and every one has an action. (b) Marks per cause: one. (c) Items that stay flagged for more than a day: few, and listed. (d) Informational facts ("built", "ok", "new"): no badge.

### Gaps
- Security-operations evidence was not searched (the query was refused when the budget ran out); the figure above is recalled from a vendor survey and should not be quoted without checking.
- The 49 to 96% range is cited by a 2022 paper to an earlier review that the extract did not name.
- No source was found that sets a tested maximum of simultaneous attention-demanding items for a software screen.
- NN/g's notification and indicator guidance was read only as an extract.

## 5. Status and severity in design systems

### Takeaway
The systems converge on four or five status meanings (danger, warning, success, information, neutral), a separate severity ladder of three to six steps where one is needed, and the rule that a status is a shape or icon plus a colour plus a word. They separate "needs action" from "for information" by attention level and by whether an action is offered, and the stricter ones show nothing at all for the normal state.

### Cited Findings

**Search-backed**

| System | States it allows | "Needs action" against "for information" | On overuse and colour alone |
|---|---|---|---|
| **IBM Carbon**, status indicator pattern | Colour meanings: red danger or error, orange serious warning, yellow regular warning, green normal or success, blue passive notification. Indicators are classed as high, medium or low attention. A shape scale maps severity 1 to 10 into low (0 to 3), medium (4 to 6), high (7 to 9) and critical (10) | "High-severity levels … may prompt immediate action, while lower levels may allow for a more passive response" | An icon indicator needs an icon, a shape, a meaningful colour and an inline label. Current page: rely on at least two of colour, shape, symbol. The v10 page: four elements (symbol, shape, colour, type), at least three present. At least 3:1 contrast between the colours used for status and against the background |
| **PatternFly** | Status: danger, warning, success, info (and a custom alert variant for a message with no severity). Severity icons: critical, important, moderate, minor, none, undefined | Status and severity are different scales; "undefined" is for a severity not yet determined | "You should not rely on color alone to convey status" |
| **Atlassian** lozenge and badge | Lozenge appearances: default, success, removed, inprogress, new, moved. An older scheme: neutral, success, warning, danger, information, discovery | "Moved" marks items that changed and need attention; default covers "to do" | Subtle is the default and bold is to be used sparingly (the code reference says the bold switch is deprecated and lozenges will be bold by default: the two conflict). A badge is for numbers; a non-numeric status is a lozenge |
| **GitHub Primer** | Roles: accent, success, attention, danger, open, closed, done, sponsors; tokens also for severe and neutral. Each role has a muted and an emphasis variant | Attention covers warnings and work in progress; danger covers errors and destructive buttons | Emphasis backgrounds always take the on-emphasis foreground; foreground colours are for text and icons on default or muted grounds |
| **Material 3** | Accent roles primary, secondary, tertiary; one status role, error | Error is "attention-grabbing … indicating urgency"; tertiary is for small elements that need emphasis without immediate attention, "such as a badge or notification" | "Use caution when changing color roles for visual effect" |
| **Fluent 2** badge | Semantic colours on a badge (Power Apps names the intents informative, positive, caution, critical) | Semantic colour is to show what to do next; a warning or danger badge should come with a way to resolve the problem | One or two words; a badge elsewhere in the system (tree, avatar) has a text equivalent in a tooltip |
| **Grafana** | Thresholds on a value; the base colour is green, "generally the 'good' color" | Colour should carry meaning, such as blue for good and red for bad | Limit colour elsewhere so that errors and crossed thresholds direct attention; colour as the only indicator excludes colour-blind readers |
| **Datadog** monitors | OK, Warn, Alert, No Data | "Triggered" means Alert, Warn or No Data; "non-reporting is not the same as no data" | Status colour may be applied to the text or to the background of a count |

Sources, all live documentation found by search on 2026-11-29: [Carbon, current](https://carbondesignsystem.com/patterns/status-indicator-pattern/) and [v10](https://v10.carbondesignsystem.com/patterns/status-indicator-pattern/) [S+ across versions, S1 for each rule]; [PatternFly icons](https://www.patternfly.org/design-foundations/icons/), [alert](https://www.patternfly.org/components/alert/design-guidelines/), [icon, v5](https://v5-archive.patternfly.org/components/icon/) [S+]; [Atlassian lozenge usage](https://atlassian.design/components/lozenge/usage), [examples](https://atlassian.design/components/lozenge/examples), [badge usage](https://atlassian.design/components/badge/usage) [S+]; [Primer colour usage](https://primer.style/product/getting-started/foundations/color-usage/) (about 1,000 days old when found) and [token names](https://primer.style/product/primitives/token-names/) [S+]; [Material 3 colour roles](https://m3.material.io/styles/color/roles) [S1]; [Fluent 2 badge](https://fluent2.microsoft.design/components/web/react/core/badge/usage), [Power Apps badge](https://learn.microsoft.com/en-us/power-apps/maker/canvas-apps/controls/modern-controls/modern-controls-badge) [S1 each]; [Grafana best practices](https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/best-practices/), [thresholds](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/configure-thresholds/), [blog](https://grafana.com/blog/3-tips-to-improve-your-grafana-dashboard-design/), [community forum](https://community.grafana.com/t/how-do-i-design-and-set-up-dashboards-in-grafana/162161) [S+; the restraint and colour-blindness advice is from the blog or the forum, several years old, not the reference docs]; [Datadog monitor status](https://docs.datadoghq.com/monitors/manage/status), [status graphs](https://docs.datadoghq.com/monitors/status/graphs/), [monitor summary widget](https://docs.datadoghq.com/dashboards/widgets/monitor_summary.md) [S+ for the four states; the colours are not documented in the extracts].

- NN/g's test for any indicator: "Would it be missed if it weren't provided?" [S1] — [NN/g](https://nngroup.com/articles/indicators-validations-notifications)

**From this repository's earlier notes**
- Carbon also assigns grey to not started and purple to undefined; one shape should not appear in several colours; yellow and orange shapes get a darker outline; a numbered badge needs a 48 px button, otherwise use a dot. [P] — [Carbon pattern source](https://github.com/carbon-design-system/carbon-website/blob/main/src/pages/patterns/status-indicator-pattern/index.mdx)
- PatternFly: status and severity are not interchangeable; each needs text, colour and an icon together; a severity scale has three to six levels. [P] — [PatternFly source](https://github.com/patternfly/patternfly-org/blob/main/packages/documentation-site/patternfly-docs/content/patterns/status-and-severity/status-and-severity.md)
- GOV.UK: start with the fewest statuses, since each one added is harder to remember. [P] — [GOV.UK tag](https://github.com/alphagov/govuk-design-system/blob/main/src/components/tag/index.md)
- Grafana keeps an alert rule's state and its health as separate lists; GitHub keeps a check's status apart from its conclusion. [P] — [Grafana](https://github.com/grafana/grafana/blob/main/docs/sources/alerting/fundamentals/alert-rule-evaluation/alert-rule-state-and-health.md); [GitHub](https://github.com/github/docs/blob/main/content/pull-requests/reference/status-checks.md)

**Background knowledge**
- Fluent 2's badge colours are brand, danger, important, informative, severe, subtle, success and warning. [BK, high]
- Material 3's baseline scheme has no success or warning role; products add them as custom colours. [BK, high]
- Datadog draws OK green, Warn yellow, Alert red and No Data grey. [BK, high; not in the extracts]
- Primer has separate components for a state (open, closed, merged, draft), a metadata label and a counter. [BK, high]

### Inferences
- **A ladder that every system above would recognise:** neutral (nothing shown), information (a word, no colour), attention (warn hue, glyph, word), action (bad hue, filled glyph, word, and the action beside it), and done or passed (shown only where confirmation was asked for). That is three attention levels above neutral, matching Carbon's high, medium and low.
- **Two scales, not one.** PatternFly, Grafana and GitHub each keep "what state is it in" apart from "how bad" or "how did it end". A calendar that mixes "what the checks found" with "what people then did" in one mark is the case they warn against.
- **Missing data is its own state.** Datadog's No Data and PatternFly's undefined are neither good nor bad; a day with no data drawn as fine is a false "normal".
- **Carbon's two-of-three rule is the weakest acceptable form;** the stricter reading (icon, shape, colour and label) is what Carbon asks of its icon indicators and what PatternFly asks of all.
- **Checks.** (a) Status meanings in use: five or fewer; severity steps: three. (b) Every status has a glyph and a word. (c) One shape never appears in two colours. (d) Warning and danger marks have a way to resolve them. (e) Bold or filled badges per view: countable on one hand; more than five or six is Carbon's threshold.

### Gaps
- The Fluent 2 extract did not contain an explicit "not colour alone" rule; the Material 3 extract contained no badge guidance and no "use sparingly" wording.
- Datadog's status colours and Grafana's alert states were not confirmed by an extract.
- The Atlassian conflict (bold sparingly against bold by default) needs the live page to resolve.
- No design system found gives a numeric cap on badges per screen other than Carbon's "five or six".

## 6. Colour for action against colour for status

### Takeaway
Systems name colours by job, and the collisions come where one hue is given two jobs: GitHub's green is both "success" and the primary button; Carbon's blue is both its interactive colour and "information". A tool that keeps one blue for action has to draw informational status without blue. The 60-30-10 split is an interior-design heuristic for which I know of no evidence (the search for it was refused when the budget ran out); what is supported is only that an accent works while it is rare.

### Cited Findings

**Search-backed**
- **Primer.** Accent covers links, focus states and neutral information; success covers primary buttons and positive states; danger covers danger buttons and errors. So action and status share hues by design. [S1] — [Primer colour usage](https://primer.style/product/getting-started/foundations/color-usage/)
- **Material 3.** Primary is for "important actions and elements needing the most emphasis"; secondary for elements that need neither immediate attention nor emphasis; tertiary for small elements needing special emphasis; error is static under any dynamic scheme. [S1] — [Material 3 colour roles](https://m3.material.io/styles/color/roles)
- **Carbon** uses blue for passive notifications. [S1] — [Carbon](https://carbondesignsystem.com/patterns/status-indicator-pattern/)
- **Grafana** suggests blue for good and red for bad. [S1] — [Grafana](https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/best-practices/)
- **The accent must be rare** (questions 1 to 3): Knaflic's single bold colour on grey, Few's soft colours except to highlight, High Performance HMI's colour for abnormal states only. [S+] — [Few](https://www.perceptualedge.com/articles/dmreview/color.pdf); [PAS/ISA overview](https://www.isa.org/getmedia/06130a38-f7af-4b35-8c9c-2c34f25c1977/The-High-Performance-HMI-Overview-v2-01.pdf)

**From this repository's earlier notes**
- The 60-30-10 rule is described as "interior design, applied to interfaces by NN/g": 60% background, 30% structure, 10% accent. The tool measured 89 to 98% neutral and under 3% saturated on first screens, "near 90-8-2". Atlassian's guidance: accents never on colours with a fixed meaning. [P] — [NN/g, colour](https://www.nngroup.com/articles/color-enhance-design/); [Atlassian colour](https://atlassian.design/foundations/color)

**Background knowledge**
- 60-30-10: I know of no controlled study behind it, in interiors or in interfaces; it circulates as a proportion heuristic. [BK, medium; the query was refused, so "no evidence" here means none known, not none found]
- Carbon's interactive colour is a blue of the same family as its information status. [BK, high]
- States of one element, and what distinguishes them: hover (the pointer is over it; transient), focus (where the keyboard is; must be visible, WCAG 2.4.7, level AA), pressed (momentary), selected or current (persists; says whose detail is shown), disabled. WCAG 1.4.11 asks 3:1 for the visual information needed to identify a state. WCAG 2.4.13 (level AAA) describes a sufficient focus indicator: at least the area of a 2 CSS px perimeter, changing contrast by 3:1 between focused and unfocused. [BK, high] — [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- Material 3 draws hover, focus and pressed as a translucent layer of the content colour, at roughly 8 to 12% opacity, and reserves a container colour and an icon change for selected. [BK, medium on the percentages]
- The WAI-ARIA Authoring Practices warn that focus and selection are different things that users can confuse when drawn alike ("the perception of dual focus"). [BK, high] — [APG, keyboard interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/)

**Computed here**
- The tool's action wash on its surface is 1.25:1 in the light theme and 1.16:1 in the dark; the status washes are 1.15 to 1.22:1 in the light theme and 1.09 to 1.18:1 in the dark. A wash alone cannot be what identifies a selected row or a state under the 3:1 rule; it needs a bar, an outline, a glyph or a change of weight. [calc]
- The action colour against body text is 1.62:1 (light) and 1.91:1 (dark); against the surface it is 10.86:1 and 7.49:1. A link inside text is therefore not distinguishable by lightness and needs an underline (the earlier review found the same 1.6:1). [calc]

### Inferences
- **Rules for avoiding collisions:** (1) the action hue appears only on things that can be activated and on the current selection; (2) no status uses the action hue: "information" and "in progress" are neutral text, as GOV.UK draws completed; (3) no action uses a status hue, except a destructive action in the danger hue, which the systems above agree on; (4) chart series are not drawn in a status hue unless they are that status.
- **Selection is not hover.** In a picture with highlight on hover (question 10), three states are in play at once: the hovered node, the selected node, and the focus ring. A workable split: hover changes nothing about hue (outline or elevation); selected takes the action hue with a non-colour mark; focus is always a ring.
- **An accent budget that can be measured** needs no 60-30-10: share of saturated pixels on a first screen, and the count of saturated hues. The repository's review already sets at most 3% saturated and three hues; the control-room literature would add "on a normal day, none but the action hue".

### Gaps
- No search result on the origin or evidence of 60-30-10 (query refused). The NN/g page was not re-read.
- No source read here measures the cost of an action and status colour collision.
- Guidance on selected, focused and hovered states rests on recalled standards text.

## 7. Colour scales for calendars and heatmaps

### Takeaway
(Mostly background knowledge.) A day's outcome is a small set of categories with an order of urgency, so it wants a few marks whose lightness or saturation rises with urgency, not a continuous ramp; counts and deviations want a sequential or diverging ramp of four or five steps at most, built in a perceptually uniform space with lightness changing in one direction. Arithmetic on the contrast formula shows that only two filled levels above the background can each be 3:1 apart, which is why a calendar cannot carry five states by lightness.

### Cited Findings

**Search-backed**
- Small, separated regions hold only "3-4 bins" of saturation or luminance, and need higher saturation than large regions; ordered data should not use a rainbow by default, and a ramp that varies luminance (viridis) is preferred. [S+] — [Munzner, colour slides](https://www.cs.ubc.ca/~tmm/courses/547-17/slides/color.pdf)
- A nonmonotonic scale is one of Wilke's three pitfalls of colour. [S+] — [Wilke, ch. 19](https://clauswilke.com/dataviz/color-pitfalls.html)
- For a sequential range Few keeps to one hue, pale for low and darker for high (rule 6). [S1] — [Few 2008](https://perceptualedge.com/articles/visual_business_intelligence/rules_for_using_color.pdf)

**From this repository's earlier notes**
- Days coloured on a calendar make holidays and odd days stand out (van Wijk and van Selow, 1999); the limit is precision: colour is the least accurate channel for a magnitude. [P] — [van Wijk & van Selow](https://research.tue.nl/en/publications/cluster-and-calendar-based-visualization-of-time-series-data/); [FT visual vocabulary](https://github.com/Financial-Times/chart-doctor/blob/main/visual-vocabulary/README.md)
- GitHub's contribution graph is a year of day squares under a total, and a square opens its day. [P] — [GitHub docs](https://docs.github.com/en/account-and-profile/how-tos/contribution-settings/viewing-contributions-on-your-profile)

**Background knowledge**
- Brewer's three kinds of scheme: sequential (ordered low to high, lightness steps), diverging (two hues leaving a light neutral midpoint, for data with a meaningful middle) and qualitative (hue differences at similar lightness, for kinds). ColorBrewer offers sequential schemes of 3 to 9 classes, diverging of 3 to 11 and qualitative of 3 to 8, 9 or 12 depending on the scheme, and marks which are safe for colour-blind readers. [BK, high] — [ColorBrewer](https://colorbrewer2.org/); Harrower and Brewer, *The Cartographic Journal* 40(1), 2003
- viridis (van der Walt and Smith, 2015; matplotlib's default since version 2.0, January 2017) is perceptually uniform, rises in lightness throughout and survives colour-vision deficiency and greyscale. [BK, high] — [viridis](https://bids.github.io/colormap/)
- Oklab (Ottosson, December 2020) is a perceptual space built so that equal steps look equal and hue stays constant as lightness changes; OKLCH is its lightness, chroma and hue form; both are in CSS Color 4 and in all major browsers since 2023. [BK, high] — [Ottosson](https://bottosson.github.io/posts/oklab/); the repository's review cites [Evil Martians on OKLCH](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl) [P]
- Equal OKLCH lightness is not equal WCAG contrast: WCAG's ratio is computed from relative luminance, so a ramp built in OKLCH must still be checked with the WCAG formula. [BK, high]
- Against the rainbow: Rogowitz and Treinish (1998), Borland and Taylor (2007, "Rainbow Color Map (Still) Considered Harmful"), Crameri and others (2020). The nuance: Liu and Heer (CHI 2018) found ramps that change hue as well as lightness in one direction (viridis, magma) supported faster and more accurate comparisons than single-hue ramps; Reda and Szafir (2021) found that the distinct colour bands of a rainbow can help some judgements about distributions. [BK, high for the first three, medium for the detail of the last two]
- GitHub's graph uses five levels, zero and four shades. [BK, high]
- Direct labels beat a legend where there is room (Wilke, ch. 20, "Redundant coding", designs figures without legends). [BK, high] — [Wilke, ch. 20](https://clauswilke.com/dataviz/redundant-coding.html)
- A colour's appearance shifts with its surround (simultaneous contrast), so the same cell colour reads differently beside different neighbours; gaps between cells reduce it, and exact values belong in the detail shown on demand. [BK, high]

**Computed here**
- On white the widest contrast available is 21:1; steps that are each 3:1 apart fit 2.77 times (log 21 / log 3). On the tool's light page (`#f4f5f8`) the figure is 2.69, on its dark surface (`#171c25`) 2.58. So a ramp can hold two filled levels above the background that are each 3:1 from their neighbours (3:1 and 9:1 against white); a third would need 27:1. At a looser 1.5:1 per step, seven steps fit. [calc]

### Inferences
- **Which scale for which question:**

| What a cell says | Kind of data | Encoding |
|---|---|---|
| The day's outcome (normal, unusual, waiting, decided, kept) | Categories with an order of urgency | A neutral cell for normal; marks that differ in shape and fill; lightness or saturation rising with urgency; hue as the third cue. Not a ramp |
| How many (rows, findings, minutes late) | Ordered, from zero | Sequential, one hue or viridis-like, four or five steps, the lightest step visibly different from "no data" |
| How far from usual (above or below) | Ordered around a midpoint | Diverging, neutral at "as usual", at most three steps a side |
| No data | A state of its own | A distinct empty mark (outline, hatch), never the lightest step of a ramp |

- **Two readings of the arithmetic.** It agrees with Munzner's three or four bins from the perceptual side, and it explains why WCAG does not ask 3:1 between the steps of a heat map (the criterion's own example of an essential presentation [BK, medium]): the values must then be reachable another way, as text on demand or in a table.
- **The legend is part of the scale.** For discrete outcomes the key can be the counts ("3 waiting, 2 unusual"), each mark taught beside its number [P]; for a ramp, the key shows the end values and what "usual" is.
- **Build ramps in OKLCH, verify in WCAG.** Hold hue, step lightness evenly, lower chroma at the light end, then compute each step's ratio against the background and its neighbours.

### Gaps
- None of ColorBrewer, viridis, Oklab or the rainbow literature was confirmed by a search this session (four queries refused).
- No study was found that compares glyph marks with colour ramps for day outcomes on a calendar.
- Whether WCAG's Understanding document names heat maps under the essential exception is recalled, not checked.

## 8. Accessibility: colour-vision deficiency, Okabe-Ito, WCAG 1.4.1, 1.4.3 and 1.4.11, redundant encoding, dark mode

### Takeaway
About one man in twelve and one woman in two hundred cannot rely on some hue differences, most often red against green. WCAG 2.2 therefore asks that colour never be the only cue (1.4.1), that text reach 4.5:1 (1.4.3) and that controls, states and meaningful parts of graphics reach 3:1 (1.4.11). In practice a status is carried by shape, position and a word, with hue as the third cue; a "colour-blind safe" palette does not remove that need, as its own contrast figures show.

### Cited Findings

**Search-backed**
- About 8% of males and 0.5% of females have some colour-vision deficiency; deuteranomaly is the commonest form. The usual forms confuse certain reds and greens, rarer ones blues and yellows. [S+] — [Wilke, ch. 19, 2019](https://clauswilke.com/dataviz/color-pitfalls.html); [Atlassian, choosing chart colours](https://www.atlassian.com/data/charts/how-to-choose-colors-data-visualization)
- Design systems state the rule directly: PatternFly, "You should not rely on color alone to convey status"; Carbon, at least two of colour, shape and symbol (three of four in v10) and 3:1 contrast for indicators; a Grafana page, colour as the only indicator excludes colour-blind readers, pair it with another cue and avoid red beside green; Fluent 2's tree and avatar pages, each badge has a text equivalent in a tooltip; Hollifield, the alarm red is paired with a text label. [S+ taken together; S1 each] — sources in questions 3 and 5
- Few: avoid red with green in one display. [S1] — [Few 2008](https://perceptualedge.com/articles/visual_business_intelligence/rules_for_using_color.pdf)

**From this repository's earlier notes**
- WCAG: colour cannot be the only cue (1.4.1); graphics need 3:1 against what is beside them, and thin lines render fainter (1.4.11); a target is at least 24 by 24 CSS px (2.5.8). [P] — [Understanding 1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html); [Understanding 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast)
- Bertin: shape is not selective, a reader cannot pick out one group by shape alone among others. [P, from a secondary source] — [Axis Maps](https://axismaps.com/guide/visual-variables)
- Icons need visible labels; one icon is read several ways. [P] — [NN/g, icons](https://www.nngroup.com/articles/icon-usability/); [GOV.UK tag](https://github.com/alphagov/govuk-design-system/blob/main/src/components/tag/index.md)
- The tool's paused, unusual and decided days differ by glyph, fill and height and read the same in greyscale and under deuteranopia; every text token passes AA in both themes. [P] — `docs/research/ui-design-review.md`

**Background knowledge (WCAG 2.2, W3C Recommendation of 5 October 2023; recalled wording)**
- **1.4.1 Use of Color (A):** "Color is not used as the only visual means of conveying information, indicating an action, prompting a response, or distinguishing a visual element." The Understanding document adds that two colours which also differ in lightness by a contrast ratio of 3:1 or more count as having a second visual distinction; technique G183 applies this to links: 3:1 against the surrounding text plus another cue on hover and focus. [BK, high] — [Understanding 1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)
- **1.4.3 Contrast (Minimum) (AA):** text 4.5:1; large text (18 pt, or 14 pt bold, about 24 px and 18.7 px) 3:1; inactive controls, decoration and logotypes are exempt. [BK, high] — [Understanding 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
- **1.4.11 Non-text Contrast (AA):** 3:1 against adjacent colours for the visual information needed to identify user interface components and their states (inactive ones exempt), and for the parts of graphics needed to understand the content, unless a particular presentation is essential. [BK, high] — [Understanding 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
- **1.4.13 Content on Hover or Focus (AA):** content that appears on hover or focus must be dismissible without moving the pointer (Escape), hoverable (the pointer can move onto it) and persistent until dismissed or no longer valid. [BK, high] — [Understanding 1.4.13](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html)
- **Motion:** anything that moves or blinks, starts by itself, lasts over five seconds and sits beside other content must be pausable (2.2.2, A); no more than three flashes a second (2.3.1, A). [BK, high]
- Birch (2012, *JOSA A* 29(3)): red-green deficiency in about 8% of men and 0.4% of women of European descent, 4 to 6.5% of men of Chinese and Japanese descent. [BK, high]
- **Okabe and Ito's palette** (Color Universal Design, 2002, revised 2008; popularised by Wong, *Nature Methods*, 2011): black `#000000`, orange `#E69F00`, sky blue `#56B4E9`, bluish green `#009E73`, yellow `#F0E442`, blue `#0072B2`, vermilion `#D55E00`, reddish purple `#CC79A7`. [BK, high] — [Okabe & Ito](https://jfly.uni-koeln.de/color/)
- "Get it right in black and white" (Maureen Stone): a design that works without hue will work with it. [BK, high]
- Dark themes: Material's guidance is a dark grey surface (`#121212`), not black, and desaturated accents so that text on them still reaches 4.5:1. Reading studies (Piepenbrock and others, 2013; Buchner and Baumgartner, 2007) found dark text on a light ground gives better acuity and proofreading than the reverse, most of all for small text; NN/g (2020) concludes light mode is better for performance for people with normal vision and that dark mode should be offered as a choice. [BK, high] — [Material 2, dark theme](https://m2.material.io/design/color/dark-theme.html); [NN/g, dark mode](https://www.nngroup.com/articles/dark-mode/)

**Computed here**
- **Okabe-Ito against white:** yellow 1.32:1, orange 2.25, sky blue 2.31, reddish purple 3.06, bluish green 3.42, vermilion 3.87, blue 5.19. Three of the seven hues fail 3:1 as thin marks on white; only blue passes 4.5:1 as text. Against `#121212`: blue 3.61, vermilion 4.84, bluish green 5.48, reddish purple 6.12, sky blue 8.12, orange 8.32, yellow 14.17. [calc]
- **Okabe-Ito against itself:** of the 21 pairs of the seven hues, one reaches 3:1 in luminance; orange against sky blue is 1.02:1 and bluish green against vermilion 1.13:1. The palette separates by hue chosen to survive colour-vision deficiency, not by lightness: it does not survive greyscale. [calc]
- **The tool's status tokens as text:** on the light surface, action 10.86:1, bad 7.38, ok 6.53, warn 5.91; on its own wash, bad 6.04, ok 5.55, warn 5.14 (the review's 6.0, 5.6, 5.1). On the dark surface, ok 9.20, warn 8.98, bad 7.59, action 7.49. All pass 4.5:1. The control outline is 3.85:1 on the light surface (the review's 3.9) and 5.54:1 on the dark. [calc]
- **The tool's status tokens against each other:** 1.02 to 1.25:1 in both themes (question 1). None of the pairs has the 3:1 lightness difference that 1.4.1's note accepts as a second cue, so the glyph and the word are what make the status accessible, not a refinement. [calc]

### Inferences
- **Redundancy in order of strength for a small mark:** position (a fixed slot per kind of fact), then shape and fill (solid, outline, half), then a word, then hue. Shape names the state once you look at it; by Bertin it does not help you find it, so the urgent state also needs a fill or size nothing else has.
- **A colour-blind-safe categorical palette is the wrong tool for status.** Its colours carry no order, three of them are too light for thin marks on white, and status needs meaning and order. It suits chart series that have no status meaning.
- **Dark mode is a second design, not an inversion.** The ratios must be recomputed (the tool's dark tokens pass), status hues need lower chroma and higher lightness, and washes that are 1.1:1 in both themes need a border or glyph in both.
- **Checks.** (a) Every status: glyph and word. (b) Text 4.5:1, large text and meaningful graphics 3:1, state indicators 3:1, in both themes. (c) A greyscale render and a simulated deuteranopia render keep every state distinct. (d) Links in text are underlined. (e) Hover content is dismissible, hoverable and persistent. (f) Nothing moves for more than five seconds without a way to stop it.

### Gaps
- No WCAG text was confirmed by a search this session (both queries refused); the criteria are recalled and the two Understanding links come from the repository's earlier notes. The criteria numbers and ratios are stable, but quote the wording from the source.
- Okabe and Ito's page and the prevalence literature were not searched; Wilke's 8% and 0.5% is the one figure confirmed.
- The standing of the APCA contrast method and of WCAG 3 in November 2026 was not checked; WCAG 2's ratio is known to be least reliable on dark grounds and for mid-tones, which is where dark-mode status colours sit.
- No colour-vision simulation was run here; the claim that the palettes survive it rests on the repository's earlier test.

## 9. Emphasis without colour: size, weight, position, whitespace, enclosure, motion

### Takeaway
Position and size outrank colour both for carrying a magnitude and for being noticed; weight, enclosure and whitespace build hierarchy with no hue at all; motion is the strongest attention-getter and so the one to ration hardest. No source was found that fixes how many levels of emphasis a screen can carry; the measured limits nearby (three or four lightness steps, one class of pop-out target) argue for about three.

### Cited Findings

**Search-backed**
- Knaflic's tools for directing attention beside colour: size, typeface (bold), enclosure and position; bigger elements and the top left are noticed first. [S+, secondary] — [SHRM](https://shrm.org/topics-tools/news/technology/using-pictures-storytelling-to-present-business-data); [The Data School](https://www.thedataschool.co.uk/gabriela-scherbinek/context-and-focus-in-data-storytelling)
- ASM: salience is set by "movement, form and color". [S1] — [ASM, 2011](https://process.honeywell.com/content/dam/process/en/documents/document-lists/doc_asm-consortium/white-papers/February%2028%202011%20-%20Why%20Gray%20Backgrounds%20for%20DCS%20Operating%20Displays.pdf)
- Size, orientation and motion are, with colour, the attributes on essentially every list of what guides attention. [S+] — [Wolfe & Horowitz 2004](https://search.bwh.harvard.edu/new/pubs/WolfeHorowitzNRN04.pdf)
- A second sense can split what colour cannot: on the Airbus ECAM two alert levels share amber, and the more urgent one has a sound. [S+] — [ECAM, Wikipedia](https://en.wikipedia.org/wiki/Electronic_centralised_aircraft_monitor); [a pilot training page](https://v1prep.com/library/a320-ecam-and-warning-system.html)
- Tufte: separation can come from the space between marks as well as from the marks ("1 + 1 = 3"). [S+, secondary] — [MIT commentary](https://cms633.github.io/Fall-2018/commentary/edward-tufte-layering-and-separation.html)

**From this repository's earlier notes**
- Position and length are read more accurately than area or colour. [P] — [Heer & Bostock](https://homes.cs.washington.edu/~jheer/files/2010-MTurk-CHI.pdf)
- The review's type scale: seven sizes, three weights, bold rare, checked by the squint test. [P] — [NN/g, squint test](https://www.nngroup.com/videos/squint-test/)

**Background knowledge**
- Munzner's ranking of channels. For magnitude: position on a common scale, position on unaligned scales, length, tilt, area, depth, luminance, saturation, curvature, volume. For identity: spatial region, hue, motion, shape. [BK, high]
- Few's and Knaflic's list of preattentive attributes groups them as form (length, width, orientation, shape, size, enclosure), colour (hue, intensity), spatial position and motion. [BK, high]
- Gestalt grouping: proximity, similarity, common region (enclosure; Palmer 1992) and connectedness (Palmer and Rock 1994, who found connection a stronger grouping cue than proximity or similarity). [BK, high]
- Motion: Bartram, Ware and Calvert (2003, "Moticons") found small motions detected better than changes of colour or shape, most of all away from where the eye is looking; blinking was effective and the most irritating; slow, small, anchored motion distracted least. Abrupt onsets capture attention (Yantis and Jonides 1984). [BK, high for the direction, medium for detail]
- De-emphasis as the tool: Refactoring UI's "emphasize by de-emphasizing" (lower the contrast of the secondary text, do not enlarge the primary) and its advice to build hierarchy with weight and colour, not size alone. [BK, high; a practitioner book of 2018, not a study]

### Inferences
- **An emphasis ladder with no hue,** from quiet to loud: position in the reading order; whitespace around it; size; weight; enclosure (a border or a filled ground); motion. Each rung can be spent once per screen before it stops meaning anything. Motion is for a change the person must not miss while looking elsewhere, and should stop by itself.
- **About three levels.** Primary (what needs someone, or the verdict), secondary (what explains it), tertiary (reference). A fourth usually means two things are competing for primary. This is inference from the bin limits, not a sourced number.
- **Enclosure is expensive.** A card border, a section frame, a tinted wash and a badge outline are four enclosures; by Gestalt each asserts a group. If everything is boxed, boxes stop grouping and the space between them starts to (Tufte). Prefer whitespace and alignment for the normal grouping and keep a filled enclosure for the one thing that is different.
- **Connectedness is why edges matter.** Lines between cards are the strongest grouping cue on a canvas [BK], so an edge drawn at the same weight as everything else is either noise or the main message; on demand it can become the message (question 10).
- **Long sentences compete with marks.** A sentence is read, not seen; if the verdict is in a sentence it has no pre-attentive presence. Give the verdict a position and a size, and let the sentence explain.
- **Checks.** (a) Rungs in use per screen: list them; each has one meaning. (b) Bold runs per screen: few enough to count. (c) Nested enclosures: at most two deep. (d) Motion: none at rest; any animation ends within a few seconds and respects the reduced-motion setting.

### Gaps
- Nothing in this question beyond the first five lines was searched; the motion evidence and the channel ranking are recalled.
- No source found (or recalled) measures how many levels of visual hierarchy readers can use; "three" is a convention and an inference.
- No evidence in hand, for or against, on capitals, uppercase labels or long sentences as emphasis; the inference about sentences above is reasoning, not a finding.

## 10. Highlight and dim: focus plus context, linking and brushing, spotlighting, annotation

### Takeaway
(Background knowledge; no query on this question could be sent.) Relationships in a node-link picture are best shown on demand: point at a node and its upstream and downstream path keeps full contrast while everything else recedes, and the same selection lights the same thing in every linked view. The research supports the pattern (brushing since 1987, highlighting that lets people trace paths in graphs far larger than they can read statically) but offers no measured optimum for how far to dim; arithmetic gives a floor.

### Cited Findings

**Search-backed**
- Knaflic's caution: highlighting one point can make the other points harder to see. [S1, secondary: the extract attributes it to her without naming the page; sources as in question 2] — one of the reader-highlight pages returned: [Goodreads, *Storytelling with Data*](https://www.goodreads.com/notes/27156297-storytelling-with-data/44043771-zaina?page=3)
- Search is harder the less alike the non-targets are (question 1). [S+] — [Duncan & Humphreys 1989](https://www.taylorfrancis.com/chapters/edit/10.4324/9781315712819-3/visual-search-stimulus-similarity-1989-john-duncan-glyn-humphreys)

**From this repository's earlier notes**
- Readers preferred the most annotated line charts, and event marks on a time series are standard monitoring practice. [P] — [Stokes and others, "Striking a Balance"](https://vis.csail.mit.edu/pubs/vis-text-balance); [Grafana annotations](https://grafana.com/docs/grafana/v13.1/dashboards/build-dashboards/annotate-visualizations/)
- Lineage tools separate "will break" from "passes on" downstream. [P] — [dbt, column-level lineage](https://docs.getdbt.com/docs/collaborate/column-level-lineage)

**Background knowledge**
- **Focus plus context.** Furnas (1986), generalized fisheye views: show each item according to a degree of interest, its a priori importance minus its distance from the current focus. [BK, high]
- **Brushing and linking.** Becker and Cleveland (1987), "Brushing Scatterplots": selecting points in one view highlights the same cases in all the others. Baldonado, Woodruff and Kuchinsky (2000) give eight rules for multiple views, among them consistency (the same thing looks the same in each view) and attention management (make the view that needs attention evident). [BK, high]
- **Interaction taxonomies name the pattern.** Yi, Kang, Stasko and Jacko (2007) list seven kinds of interaction: select, explore, reconfigure, encode, abstract or elaborate, filter, connect. "Connect" is highlighting what is related to the selected item. Heer and Shneiderman (2012) describe brushing and linking as the standard way to coordinate views. [BK, high] — [Heer & Shneiderman, *ACM Queue*, 2012](https://queue.acm.org/detail.cfm?id=2146416)
- **Highlighting extends what a graph can show.** Ware and Bobrow (2004, 2005) found that highlighting a node's connected subgraph on demand, by motion or by a static change, let people trace paths with few errors in node-link diagrams far larger than could be read without it. [BK, medium; the sizes are not recalled reliably]
- **What makes edges hard to follow:** crossings most of all (Purchase 1997) and bends that break a path's continuity (Ware, Purchase, Colpoys and McGill 2002). For direction, tapered edges were read best and ordinary arrowheads worse (Holten and van Wijk, CHI 2009). [BK, high]
- **Ways to highlight,** from the surveys (Liang and Huang 2010; Robinson 2011; Hall and others 2016): change the target (colour, size, outline, motion), or change everything else (lower opacity, remove colour, blur, as in Kosara's "semantic depth of field", 2001). [BK, medium on attributions]
- **Animated change.** Heer and Robertson (2007): animated transitions between states of a chart were followed better than abrupt ones. [BK, high]
- **Annotation.** Kong and Agrawala (2012), "Graphical Overlays": reference lines, highlights, redundant labels, summary marks and callouts laid over a chart help reading. [BK, high]
- **Products.** Tableau's highlight actions colour the marks of interest and dim all others. Vega-Lite expresses the same as a conditional encoding: selected marks keep their colour, the rest go grey. Grafana dashboards have a shared crosshair and a shared tooltip across panels. dbt's lineage graph highlights a selected node's relationships and opens a side panel, and has "lenses" that recolour nodes by one attribute at a time (layer, materialisation, latest status). Airflow's graph view collapses and expands task groups. [BK, high for Tableau, Vega-Lite and Grafana; medium for dbt's and Airflow's details] — [Tableau](https://help.tableau.com/current/pro/desktop/en-us/actions_highlight.htm)

**Computed here**
- **How far dimming can go** (CSS opacity, blended in sRGB). For the tool's primary text on its surface to stay at 4.5:1 the floor is 0.59 opacity in the light theme and 0.50 in the dark; for 3:1, 0.46 and 0.36. At 0.2 to 0.3 opacity, primary text falls to 1.5 to 1.9:1 (light) and 1.8 to 2.5:1 (dark). In the light theme the floors for the action colour are 0.67 (4.5:1) and 0.52 (3:1), and for the "bad" status colour 0.75 and 0.56; in the dark theme both are 0.72 and 0.52. [calc]

### Inferences
- **Named patterns, with what is on screen:**

| Pattern | Trigger | What is on screen | Leaves |
|---|---|---|---|
| Path highlight | Pointer over, or keyboard focus on, a card | The card, all its ancestors and descendants and the edges among them keep full contrast, edges a step heavier; every other card and edge drops to one dim level; nothing moves or reflows | Pointer out, focus moves |
| Pin | Click or Enter | The same highlight persists; the card takes the selected style; an inspector opens beside the canvas; the address records it | Escape, or a click on the ground |
| Direction and depth | A control in the inspector or a modifier | Upstream only, downstream only, or one hop; the count of cards in each direction is said in words | Changing the control |
| Lens | A switch above the canvas | Cards are recoloured by one attribute at a time (today's status by default, where normal is neutral); the key names the attribute | Switching back |
| Linked highlight | Pointer over a day, a file or an issue in any view | The same day, file or issue takes the highlight in every other view on screen (a column across strips, a card on the canvas) | Pointer out |
| Spotlight from a list | Selecting an issue in a list | Only the cards the issue concerns keep full contrast; the rest dim | Clearing the selection |
| Callout | Always, sparingly | An event mark or a short label on a trend at the point it explains | With the data |

- **Dim, do not hide, and dim to one level.** Hiding the rest loses the context; several dim levels make the rest varied again, and by Duncan and Humphreys it is a uniform quiet ground that turns the selection into a pop-out target. A dim level near 0.5 opacity keeps labels at about 3:1 or better, so the context can still be read; below about 0.35 to 0.45 it is texture. Either is defensible: say which is intended, and never dim something that is itself waiting for a decision below 3:1. How far existing tools dim was not checked.
- **Hover highlights are a preview and never the only way** (question 11): touch has no hover, so the same highlight must come from selection.
- **Status survives the dim.** If dimming is done by opacity alone, a dimmed "needs a decision" card loses its 3:1. Keep status marks out of the dim, or dim by removing hue from non-status parts only.
- **A lens is how one canvas avoids carrying every meaning at once:** colour can mean status, or layer, or owner, but one at a time, and the default lens shows nothing on a normal day.

### Gaps
- Every research claim in this question is recalled; none was confirmed by a search. In particular the Ware and Bobrow graph sizes, the highlighting surveys and the products' exact behaviour should be checked.
- No study was found or recalled that measures the best dim level, or compares dimming with hiding, for path tracing.
- No evidence in hand on how highlight on hover performs for keyboard and screen-reader users in node-link pictures.

## 11. Details on demand: tooltips against pinning, inspectors, semantic zoom, groups, drill-down, "search, show context, expand on demand", small multiples and sparklines

### Takeaway
(Background knowledge and this repository's earlier notes; no query on this question could be sent.) Hover is for a short, non-essential preview and never the only route; a click pins it or opens an inspector beside the picture, not over it; zoom should change what is drawn, not only its size; a collapsed group must still show the worst state inside and how many; and for a graph too large to read whole, start from a search and expand, not from an overview. Each technique has a known cost, and "overview first" is a guideline that was never tested as such.

### Cited Findings

**From this repository's earlier notes**
- "Overview first, zoom and filter, then details on demand" (Shneiderman 1996); filtering means removing what is of no interest. [P] — [Shneiderman, "The Eyes Have It"](https://www.cs.umd.edu/users/ben/papers/Shneiderman1996eyes.pdf)
- Nothing vital in a tooltip (NN/g). Tooltips hold non-essential text only and do not exist on touch (Carbon, Primer); do not hide what most users need (GOV.UK). [P] — [NN/g, tooltip guidelines](https://www.nngroup.com/articles/tooltip-guidelines/); [Carbon tooltip](https://carbondesignsystem.com/components/tooltip/usage/); [GOV.UK details](https://design-system.service.gov.uk/components/details/)
- One record opens in a side panel that does not cover the list (NN/g); PatternFly's primary-detail has a selected state, a title naming the item, an empty state, and one pane on a phone; Sentry's inbox previews only what helps decide the next step, with a link for the rest. [P] — [NN/g, data tables](https://www.nngroup.com/articles/data-tables/); [PatternFly primary-detail](https://www.patternfly.org/patterns/primary-detail); [Sentry inbox](https://docs.sentry.io/product/issues/inbox/)
- Progressive disclosure: show the few most important things and defer the rest. Dashboards are read fast, with little interaction. [P] — [NN/g, progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/); [NN/g, dashboards](https://www.nngroup.com/articles/dashboards-preattentive/)
- Small multiples, one design on shared scales, answer "compared to what?" (Tufte). Sparklines are word-sized graphics. [P] — [small multiples](https://en.wikipedia.org/wiki/Small_multiple); [Tufte on sparklines](https://www.edwardtufte.com/notebook/sparkline-theory-and-practice-edward-tufte/)
- PatternFly's aggregate status card: a total, then the non-zero exception counts, each a link. Dagster rolls asset health up to healthy, warning, degraded or unknown, with the parts as text on demand. [P] — [PatternFly dashboard](https://www.patternfly.org/patterns/dashboard); [Dagster source](https://github.com/dagster-io/dagster/blob/master/js_modules/ui-core/src/assets/AssetHealthSummary.tsx)

**Search-backed (from other questions)**
- High Performance HMI embeds a trend beside each important value and draws the value against its normal range. [S+] — [PAS/ISA overview](https://www.isa.org/getmedia/06130a38-f7af-4b35-8c9c-2c34f25c1977/The-High-Performance-HMI-Overview-v2-01.pdf)
- ISA-101 defines a display hierarchy of Levels 1 to 4, Level 1 the widest overview. [S+ for the existence of the levels; what each holds is recalled, see question 3] — [Society of Operations Engineers](https://soe.org.uk/resources/control-room.html); [an exam study guide](https://open-exam-prep.com/study-guides/isa-cap/system-design-hmi-alarms-enterprise/hmi-design-isa101)
- NN/g: an indicator sits next to the element it concerns and appears only on a condition. [S1] — [NN/g](https://nngroup.com/articles/indicators-validations-notifications)

**Background knowledge**
- **Tooltips.** NN/g's guidelines (Joyce, January 2019): a tooltip is triggered by the user, is brief, never holds what is needed to complete the task, and works from the keyboard as well as the pointer. Carbon separates the tooltip (hover and focus, text only) from the toggletip (click, may hold links and buttons). WCAG 1.4.13 makes hover content dismissible, hoverable and persistent. NN/g's timing advice for content shown on hover (Harley, 2014): wait about half a second of hover before opening, show within a tenth of a second, keep for half a second after the pointer leaves. On a chart, by convention, the mark under the pointer answers at once. [BK, high for the first three, medium for the timings] — [Carbon toggletip](https://carbondesignsystem.com/components/toggletip/usage/); [Inclusive Components, tooltips and toggletips](https://inclusive-components.design/tooltips-toggletips/)
- **The mantra is a guideline.** Craft and Cairns (2005) reviewed how Shneiderman's mantra is cited and found it used as a justification far more than it had been validated. Keim's version for large data: analyse first, show the important, zoom and filter, details on demand. [BK, high]
- **Search, show context, expand on demand.** van Ham and Perer (*IEEE TVCG* 15(6), 2009): for a large graph an overview is often an unreadable tangle, so start from a node found by search, show the subgraph around it chosen by a degree-of-interest function (Furnas's idea carried to graphs), and let the user expand in the directions they choose, with marks showing where unexpanded neighbours lie. [BK, high]
- **Three ways to reconcile overview and detail, and their costs.** Cockburn, Karlson and Bederson (*ACM Computing Surveys*, 2008): overview plus detail separates the two in space (people like it; they must connect two views in their head); zooming separates them in time (they must remember where they were); focus plus context distorts (targeting and judging position suffer). No one wins everywhere. [BK, high]
- **Semantic zoom.** Perlin and Fox (1993, Pad): an object changes what it shows with scale, not only its size. [BK, high]
- **Aggregation.** Elmqvist and Fekete (*IEEE TVCG*, 2010) give rules for showing groups in place of their members: an entity budget (a cap on items drawn at once), a visual summary of what is inside, simplicity, aggregates that look different from items, fidelity, and interpretability. [BK, high]
- **Limits of node-link pictures.** Ghoniem, Fekete and Castagliola (2004): node-link diagrams read better than matrices only for small sparse graphs (about twenty nodes) on most tasks; path finding is where they stay ahead. [BK, high]
- **Interaction is not free.** Lam (2008) lists the costs of interaction, among them deciding what to do, the physical motion and re-reading a changed view. News graphics teams reported that only about 10 to 15% of readers click anything (Aisch, 2017; Tse, 2016). [BK, high for Lam, medium for the newsroom figures, which concern casual readers and not people at work]
- **Sparklines carry their own normal range.** Tufte's (2006) examples draw a grey band for the normal limits and mark the latest value. [BK, high]
- **Breadcrumbs** show where an item sits in the hierarchy, not the path taken (NN/g, 2018). Calendar interfaces fold overflow into a count ("+3 more") that opens the day. [BK, high]

### Inferences
- **A division of labour that can be checked:**

| Need | Mechanism | Rule |
|---|---|---|
| What is this? | Hover or focus tooltip | A name, one figure, one line; nothing that is needed to act; appears at once on a mark; obeys 1.4.13 |
| Tell me about it while I keep my place | Click to pin, inspector beside the picture | The picture stays visible and keeps its highlight; the address records the selection; on a phone the inspector is the whole screen with a way back |
| Let me act on it | Inspector, or a toggletip for one small action | Actions never live in a hover tooltip |
| Show me inside | Expand a group in place, or enter it with a breadcrumb | A collapsed group shows the worst status inside and a count; an expanded one keeps its frame |
| Show me more as I get closer | Semantic zoom | About three levels: far, a name and a status mark; middle, counts and the day's figure; near, a sparkline and the fields. An entity budget per level |
| I know what I want | Search, then context, then expand | The result opens with its neighbours highlighted, not the whole graph |
| How has it been? | Sparkline with its usual band, opening the full chart | The same scale across a column of them (small multiples) |

- **What must not be on demand.** Anything needed to answer the screen's question: which day waits, which file holds it, what to do. Detail on demand hides things, and many people do not go looking. The newsroom figures come from casual readers, so they overstate the problem for people at work; the direction is what carries over.
- **ISA-101's levels give the order of disclosure:** overview, working view, detail, diagnostics. Hashes, versions and provenance are diagnostics and belong behind the last disclosure.
- **Choosing between zoom and inspector** follows Cockburn's costs: an inspector beside the picture asks the reader to connect two places, so keep the selected node highlighted and name it in the inspector's title; zooming asks them to remember, so keep a breadcrumb or a small overview.
- **For a map or canvas of a few dozen nodes, an overview works; past that, do not rely on it.** Ghoniem's twenty nodes and the path-tracing results in question 10 suggest that a dense canvas should be entered through a search or a selection with highlight, and that groups should fold by default.

### Gaps
- No query on tooltips, hover cards, pinning, semantic zoom, drill-down, van Ham and Perer, or sparklines could be sent; all research claims here are recalled or come from the repository's earlier notes.
- Nothing in hand compares hover with click-to-pin in a controlled study, or measures tooltip delays for charts.
- No evidence in hand on details on demand in maps specifically (level of detail in cartography was not searched).
- The products' current behaviour (dbt, Dagster, Airflow, Grafana tooltips) was not checked for November 2026.

## 12. Which widely repeated rules are folklore, and what is the better-supported version

### Takeaway
Several of the rules most often repeated in this area are heuristics with thin or no evidence: five to seven colours, seven plus or minus two, 60-30-10, "overview first", "maximise data-ink", fixed lists of preattentive attributes, and "grey-scale HMI". Each has a better-supported version, usually narrower and conditional on what surrounds the mark.

### Cited Findings

| Rule as repeated | Standing | Better-supported version | Evidence |
|---|---|---|---|
| "Use no more than five to seven colours" | A guideline from anecdotal military practice, with no explanation | The number depends on colour distance, on whether a line in colour space separates the target, on colour names and on mark size; about seven isoluminant colours in Healey's tests [BK], twelve nameable at the outside [BK], only three or four steps of lightness or saturation | [S+] [Healey 1996](https://www.cs.ubc.ca/tr/1996/tr-96-10); [Munzner](https://www.cs.ubc.ca/~tmm/courses/547-17/slides/color.pdf) |
| "Seven plus or minus two" applied to menus, tabs or colours | Miller's 1956 figure concerns memory span and absolute judgement, not items in view; later work puts working memory nearer four chunks (Cowan 2001) | Things in view are limited by discriminability and search, not by memory span; things to be remembered (a legend learned once) by about four | [BK, high]; the repository's note pairs "Healey; Miller" as a rule of thumb [P] |
| "Preattentive attributes pop out" (a fixed list) | Partly true | Pop-out is graded: it depends on how unlike the background the target is and how uniform the background is; conjunctions fail; only colour, motion, orientation and size are beyond doubt as guides | [S+] [Healey](https://www.csc2.ncsu.edu/faculty/healey/PP/); [Duncan & Humphreys](https://www.taylorfrancis.com/chapters/edit/10.4324/9781315712819-3/visual-search-stimulus-similarity-1989-john-duncan-glyn-humphreys); [Wolfe & Horowitz](https://search.bwh.harvard.edu/new/pubs/WolfeHorowitzNRN04.pdf) |
| "60-30-10" | An interior-design proportion; no study known | An accent works while it is rare and the ground is quiet; measure the share of saturated pixels and the count of hues instead | [P] for the attribution; [BK, medium] for "no study known"; [S+] for rarity ([Few](https://www.perceptualedge.com/articles/dmreview/color.pdf), [PAS/ISA](https://www.isa.org/getmedia/06130a38-f7af-4b35-8c9c-2c34f25c1977/The-High-Performance-HMI-Overview-v2-01.pdf)) |
| "Declutter" and "maximise the data-ink ratio" | Removing clutter mostly raised how professional a chart looked; in other studies people preferred, and remembered better, charts with some embellishment (Inbar and others 2007; Bateman and others 2010) [BK] | Choose a focus: that is what raised clarity and decided what was remembered | [P] [Ajani and others](https://visualthinking.psych.northwestern.edu/projects/DeclutterFocus); [BK, high] for the other two |
| "High performance HMI means grey screens" | A misreading its own authors reject | Colour used deliberately: one saturated colour kept for alarms and paired with text; values against their normal range; trends; a display hierarchy | [S+] [Control Global](https://www.controlglobal.com/visualize/hmi/article/11380724/human-machine-interface-the-ultimate-hmi); [Control Engineering](https://www.controleng.com/creating-an-asm-compliant-hmi-goes-deeper-than-screen-color-selection/) |
| "High performance HMI is proven to work" | One simulator study with a small sample, quoted through slides with inconsistent details | The direction is credible and the sizes are large; treat 48% against 10% and 10.6 against 18.1 minutes as indicative | [S+] sources in question 3 |
| "85 to 99% of alarms are false" | The Joint Commission's range; one abstract says 85 to 95% | Most device alarms need no action; the exact share varies by unit and device | [S+] [PubMed](https://pubmed.ncbi.nlm.nih.gov/23776996/) |
| "Two to three pages a shift" (Google) | A paraphrase | "A maximum of two incidents per on-call shift", an incident being one problem whatever the number of alerts | [S+] [SRE Workbook](https://sre.google/workbook/on-call/) |
| "Add severity levels so people know what matters" | Not safe to assume | In one hospital setting severity labels were liked and raised override rates; the top level must be rare and actionable | [S1] [van der Sijs 2009](https://repub.eur.nl/pub/16936) |
| "Overview first, zoom and filter, details on demand" | A guideline that was not tested as such (Craft and Cairns 2005) | Works where an overview is readable; for large graphs start from search and expand (van Ham and Perer 2009) | [P] for the mantra; [BK, high] for the critique and the alternative |
| "Never use a rainbow" | Right for ordered values, overstated as a universal | Lightness must change in one direction; ramps that also change hue can beat single-hue ramps; colour bands help some judgements | [S+] for the first clause ([Munzner](https://www.cs.ubc.ca/~tmm/courses/547-17/slides/color.pdf), [Wilke](https://clauswilke.com/dataviz/color-pitfalls.html)); [BK, medium] for the rest |
| "Red is bad, green is good" | A convention, not universal: some East Asian markets draw rises in red; and it is the pair most often confused | Carry the meaning by shape and word first; Few, and a Grafana page, advise against red beside green | [S+] for the advice ([Few](https://perceptualedge.com/articles/visual_business_intelligence/rules_for_using_color.pdf); a Grafana [blog](https://grafana.com/blog/3-tips-to-improve-your-grafana-dashboard-design/) or [forum](https://community.grafana.com/t/how-do-i-design-and-set-up-dashboards-in-grafana/162161) page, the extract did not say which); [BK, high] for the markets |
| "Use a colour-blind-safe palette and you are accessible" | False as stated | Such palettes separate hues, not lightness: three Okabe-Ito colours fail 3:1 on white and one pair in 21 differs 3:1 in luminance; WCAG still asks for a second cue | [calc]; [BK, high] for WCAG |
| "Dark mode is easier on the eyes" | Mixed | Dark text on light gave better acuity and proofreading in controlled studies; offer dark as a choice and design it separately | [BK, high] |
| "Banner blindness is about advertisements" | Too narrow | People skip whatever looks like, or sits where, promotion usually is, including important notices | [S+] [NN/g 2018](https://www.nngroup.com/articles/banner-blindness-old-and-new-findings/) |
| "Three levels of hierarchy" | No source found either way | Consistent with three or four lightness bins and one pop-out class; a convention | inference |

### Inferences
- The common thread: the folklore states a number or an absolute; the evidence states a relation (target against background, signal against rate, focus against clutter). Guidance for a screen is therefore better written as a ratio or a test (share of saturated pixels, contrast ratio, items flagged per day, states distinct in greyscale) than as a count of colours.
- Two rules in this repository's own review deserve a second look on these grounds: the appeal to 60-30-10 as research (its budget of 85% neutral and 3% saturated stands on Few and the control-room work without it), and "five to seven categories (Healey; Miller)", where Miller does not apply and Healey himself calls the figure anecdotal.

### Gaps
- Six rows rest wholly or partly on recalled sources (Miller and Cowan, data-ink studies, Craft and Cairns, rainbow nuance, dark mode, 60-30-10); none could be searched.
- No search was made for evidence on levels of visual hierarchy, on badge counts, or on the origin of 60-30-10.
- Queries that were queued and refused, in case a later session can run them: security-operations alert fatigue surveys; the origin and evidence of 60-30-10; ColorBrewer's scheme types and class counts; viridis and the rainbow literature; OKLCH and Oklab for ramps; prevalence of colour-vision deficiency; the Okabe-Ito palette; WCAG Understanding 1.4.1; WCAG Understanding 1.4.11. Never sent: WCAG 1.4.3 and 1.4.13, dark-mode evidence, motion as emphasis, highlight and dim in node-link diagrams, linking and brushing, tooltips against pinning, semantic zoom, van Ham and Perer, sparklines and small multiples, selected against focused against hovered states.
