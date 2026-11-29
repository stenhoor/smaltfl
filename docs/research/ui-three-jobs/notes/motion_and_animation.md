# Motion and animation in user interfaces and data visualisation (as of November 2026)

> **Read this first: what these notes rest on.** Made on 2026-11-29. Twenty-five web searches ran, on the empirical
> studies (15) and on the design systems (10). Then the session's shared search budget ran out (200 searches a turn,
> shared by every researcher), so **five of the nine questions were never searched**: storytelling formats,
> node-and-edge diagrams, web-platform support, accessibility, and the practitioner writing behind the taxonomy and the
> anti-patterns. No page could be opened at any point (fetching is blocked), so every search-backed claim rests on the
> search tool's summary of the pages it found, not on a reading of the page. Nothing was tried in a browser.
>
> How far each section can be leaned on: sections 1 and 2 are search-backed; sections 3, 6 and 9 are search-backed in
> part; sections 4, 5, 7 and 8 rest on this repository's earlier notes, on local files and on recall, and say so.
>
> Every finding carries one of these marks:
>
> - **[S]** a search summary from this session (2026-11-29). **[S1]**: only one source behind it. **[S2]**: the summary
>   took it from a secondary account (a later paper, lecture slides, a blog), not from the source itself.
> - **[R]** taken from this repository's own earlier research notes, which cite their sources and say how far each was
>   read: `docs/research/temporal-ontology.md` (2026-11-18) and `docs/research/ux-deep-dive.md` (2026-11-21).
> - **[L]** read from a local file in this checkout on 2026-11-29 (TypeScript's DOM library, the app's style sheets,
>   an ADR).
> - **[BK]** background knowledge: the model's own recall, knowledge cutoff June 2026, **not verified in this
>   session**. These appear only under *Gaps*, as leads to check, each with where to check it. An address after
>   "check:" was not opened. What browsers shipped between June and November 2026 is unknown to these notes.
> - **[folklore]** a rule widely repeated for which no controlled evidence was retrieved.

## 1. Empirical evidence: when animation helps understanding and when it hurts

### Takeaway

Animation helps when the change is itself what has to be understood, when it is simple and slow enough to follow, when
each object keeps its identity, and when the viewer or a presenter controls where to look and when. It loses to static
views for analysis across many time steps. Of the craft rules, staging has modest support, slow-in/slow-out has the
best, and staggering was tested and does not help people track objects.

### Cited Findings

**The two principles (Tversky, Morrison and Betrancourt, 2002)**

- *International Journal of Human-Computer Studies* 57(4), 247–262. The **congruence principle**: a display should
  match the mental representation it is meant to build, so "animation should be natural for conveying concepts of
  change, just as space in graphics is natural for conveying actual space". [S] — [Tversky et al.,
  2002](https://hci.stanford.edu/courses/cs448b/papers/Tversky_AnimationFacilitate_IJHCS02.pdf); [ACM
  record](https://dl.acm.org/doi/10.1006/ijhc.2002.1017)
- The **apprehension principle**: a display's content and structure must be accurately perceived and understood; for
  animation, slow and clear enough for people to perceive what it shows. [S] — [Tversky et al.,
  2002](https://hci.stanford.edu/courses/cs448b/papers/Tversky_AnimationFacilitate_IJHCS02.pdf)
- The paper's verdict is sceptical. Research comparing animated with static graphics is "not encouraging", and a
  likely cause is that animations are "often too complex or too fast to be accurately perceived". Where animation
  looked better, the animated version usually carried more information or was interactive. It allows that animation
  may help in some cases, naming "real time reorientations in time and space". [S] — [Tversky et al.,
  2002](https://hci.stanford.edu/courses/cs448b/papers/Tversky_AnimationFacilitate_IJHCS02.pdf); [Semantic
  Scholar record](https://www.semanticscholar.org/paper/Animation:-can-it-facilitate-Tversky-Morrison/2786061c9d7e0e16621a66caf7fc305cf2c8f89a)

**Animated transitions between views of data (Heer and Robertson, 2007)**

- IEEE TVCG 13(6), 1240–1247 (InfoVis 2007). It compared animated with static transitions between statistical
  graphics on object tracking and value estimation, "finding significant advantages for animated transitions". [S2: as
  described by Kim and Heer's Gemini paper] — [Heer and Robertson,
  2007](https://idl.cs.washington.edu/files/2007-AnimatedTransitions-InfoVis.pdf); [Gemini,
  2020](https://arxiv.org/pdf/2009.01429)
- **Staging** splits a complex transition into simple sub-transitions so that several changes can each be seen.
  "Participants often preferred staged animations (which break animations into separate parts) over direct
  interpolation, although not always with significant task performance benefits". [S2] — [Gemini,
  2020](https://arxiv.org/pdf/2009.01429). A fragment of the paper's own conclusion says simple staging was
  beneficial but its advantages limited. [S1, a fragment] — [Heer and Robertson,
  2007](https://idl.cs.washington.edu/files/2007-AnimatedTransitions-InfoVis.pdf)
- Its worked example of staging: a scatterplot becomes a bar chart in two stages. First the points move to their
  x-positions and the x-axis updates, giving a dot plot; then the points grow into bars. [S] — [Heer and Robertson,
  2007](https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/InfoVis2007-DynaVis.pdf)
- Design principles the search confirmed. Under congruence: "Maintain valid data graphics during transitions" and
  avoid ambiguity. Under apprehension: "Group similar transitions", "Use simple transitions" (avoid complicated
  transforms with unpredictable results), "Use staging for complex transitions". [S] — [Heer and Robertson,
  2007](https://idl.cs.washington.edu/files/2007-AnimatedTransitions-InfoVis.pdf); [University of Washington CSE512
  lecture slides](https://courses.cs.washington.edu/courses/cse512/16sp/lectures/CSE512-Animation.pdf)
- Timing: the authors recommend transition times of around one second, citing earlier work by Robertson and
  colleagues. [S1] — [Heer and Robertson,
  2007](https://idl.cs.washington.edu/files/2007-AnimatedTransitions-InfoVis.pdf)
- Occlusion during a transition sometimes made objects harder to track. [S1] — [Heer and Robertson,
  2007](https://idl.cs.washington.edu/files/2007-AnimatedTransitions-InfoVis.pdf)

**Easing, tested (Dragicevic, Bezerianos, Javed, Elmqvist and Fekete, 2011)**

- An object-tracking study of pacing in animated transitions compared constant speed, slow-in/slow-out,
  fast-in/fast-out, and an adaptive scheme that slows the visually complex parts. "Slow-in/slow-out outperformed other
  techniques", with differences by the type of transition. [S] — [Temporal Distortion for Animated
  Transitions](https://cs.au.dk/~elm/pdf/timedistort.pdf); [HAL record](https://hal.archives-ouvertes.fr/inria-00556177v2)
- The authors' slides add: slow-in/slow-out "is better in all regards"; the adaptive scheme did best only when the
  complexity sat at the two ends, where it amounts to slow-in/slow-out; a gradual start and stop make motion
  predictable for the eye's smooth pursuit; "the folklore is confirmed, but not for the reason quoted by animators".
  [S2] — [authors' slides](https://www.slideshare.net/slideshow/temporal-distortion-for-animated-transitions-7932420/7932420)

**Staggering, tested (Chevalier, Dragicevic and Franconeri, 2014)**

- IEEE TVCG 20(12), 2241–2250. Staggering (a small delay between the start times of moving elements) was believed to
  reduce occlusion and make animation less overwhelming, with no evidence. Two staggering techniques were tested on
  tracking tasks, in conditions chosen to favour staggering: it "has a negligible, or even negative, impact on
  multiple object tracking performance". The authors put this down to losing the grouping that common motion gives,
  and to not knowing when a given object will start to move. Simulations confirmed that staggering can reduce crowding
  in some transitions of dot clouds, such as animated scatterplots. [S] — [HAL
  record](https://hal.inrae.fr/CRISTAL-MINT/hal-01054408v1);
  [paper](https://visualcognition.psych.northwestern.edu/publications/ChevalierDragicevicFranconeri2014.pdf)

**Animation against small multiples for trends over time**

- Robertson, Fernandez, Fisher, Lee and Stasko, IEEE TVCG 14(6), 2008: animation was compared with two static
  alternatives, the traces of all trends overlaid in one display and small multiples side by side. For analysis the
  static views were faster and small multiples more accurate ("Small Multiples was more accurate than Animation,
  p<.001"). [S] — [Robertson et al., 2008](https://faculty.cc.gatech.edu/~stasko/papers/infovis08-anim.pdf);
  [DOI](https://doi.org/10.1109/tvcg.2008.125)
- The same study, for presentation: animation "was the fastest technique", participants found it "enjoyable and
  exciting", and it led to many errors. Its explanation: in a presentation "the presenter knows what is about to
  happen and directs the observers' attention", while in exploration "there is no presenter telling the analyst where
  to look", and analysts replay the animation over and over. [S] — [Microsoft Research
  record](https://www.microsoft.com/en-us/research/publication/effectiveness-of-animation-in-trend-visualization/);
  [Robertson et al., 2008](https://faculty.cc.gatech.edu/~stasko/papers/infovis08-anim.pdf)
- A secondary account gives 83.1 seconds for animation against 45.7 for small multiples in the analysis tasks. [R, a
  summary of course slides] — [slides on the study](https://faculty.cc.gatech.edu/~stasko/7450/11s/Talks/animation.pdf)
- Brehmer, Lee, Isenberg and Choe (IEEE VIS 2019, TVCG 2020): 96 crowdworkers did nine trend-comparison tasks on their
  own phones with animated or small-multiple scatterplots. "Participants using a small multiples design consistently
  completed tasks in less time, albeit with slightly less confidence than those using an animated design." Accuracy
  depended on the task: reversals of direction and outliers in the direction of motion may show better in animation,
  long paths and angles better in small multiples. [S] — [Brehmer et al., 2020](https://arxiv.org/pdf/1907.03919)
- From the full text, as an earlier session of this repository read it: small multiples were faster in seven of the
  nine tasks, by up to 2.8 times; accuracy did not differ on five of the nine; the people given animation rated it
  easier to use; the authors limit the result to what they tested, sixteen small charts over 25 time steps. [R, full
  text] — [Brehmer et al., 2020](https://arxiv.org/pdf/1907.03919)

**Graphs that change (node-link diagrams)**

- Archambault, Purchase and Pinaud, IEEE TVCG 17(4), 539–552, 2011: "small multiples gave significantly faster
  performance than animation overall and for each of our five graph comprehension tasks". Small multiples made
  significantly more errors on one kind of question, which nodes or edges were added in the same time slice: "for
  these two tasks, animation is preferable if accuracy is more important than speed". Preserving the mental map (a
  stable layout) made little difference in that study. [S] — [PubMed record](https://pubmed.ncbi.nlm.nih.gov/20498503/);
  [Monash record](https://research.monash.edu/en/publications/animation-small-multiples-and-the-effect-of-mental-map-preservati/)
- A 2013 follow-up by the same group found the opposite on the mental map for orientation tasks: preserving it "is
  significantly faster and produces fewer errors". [S1] — [Mental Map Preservation Helps User Orientation in Dynamic
  Graphs](https://rd.springer.com/chapter/10.1007/978-3-642-36763-2_42)
- Where a layout is not stable and the nodes that matter cannot be highlighted, "animation can improve task
  performance when compared to the use of small multiples". [R, abstract] — [Archambault and Purchase,
  2016](https://cronfa.swansea.ac.uk/Record/cronfa20860)
- A 2022 study (68 students, graphs of 35 to 45 nodes, four time slices) found automatic animation the most accurate
  of four ways of showing time (68.6% correct, significant only over overlaid views at 62.1%) and side-by-side views
  the fastest (118 s against 128 s). The authors put it down to small graphs with few changes, and call animated
  node-link drawings "the least practical of the approaches, however, it also provides the best results". [R, full
  text] — [Filipov et al., 2022](https://arxiv.org/pdf/2208.13716)
- Showing the difference itself beats leaving the reader to compare. Difference maps "produced significantly fewer
  errors when determining the number of edges inserted or removed"; staged, highlighted transitions (GraphDiaries)
  outperformed existing ways of moving through time "in terms of both task time and errors for several of these
  tasks". [R, abstracts] — [difference maps](https://www.labri.fr/perso/bpinaud/diffmap);
  [GraphDiaries](https://ieeexplore.ieee.org/document/6658746)
- Letting the reader pick two moments and see them side by side was more correct and faster than both animation and
  small multiples for comparing a network at two moments (24 people; for two distant moments animation was 1.91 times
  slower, small multiples 2.07 times). [R, full text] — [Lee, Archambault and
  Nacenta](https://arxiv.org/html/2008.12747)
- The evidence base is narrow: of 152 experiments on node-link diagrams, three quarters used graphs of 100 nodes and
  200 edges or fewer, only 22 used dynamic graphs, and most used fewer than ten time slices. [R, full text] —
  [Yoghourdjian et al.](https://arxiv.org/html/1809.00270)

**Comparing exactly two states (Ondov, Jardine, Elmqvist and Franconeri, 2019)**

- IEEE TVCG 25(1), 861–871 (InfoVis 2018). Five layouts (small multiples side by side and stacked, overlaid,
  mirror-symmetric, and an animated transition) on two tasks, finding the biggest mover between two series and judging
  their overall correlation. Overlaid beat ordinary small multiples; the animated and mirror-symmetric layouts also
  improved performance. [S] — [Face to Face: Evaluating Visual Comparison](https://cs.au.dk/~elm/pdf/face2face.pdf)
- The authors' own account: for the biggest-mover task "animation won the day, enabling participants to perform the
  task better even than with superimposed displays (which were intended as a control!)"; for overall similarity the
  mirror-symmetric arrangement did best, ahead of overlaying and animating. [S] — [authors' lab
  post](https://hcil.umd.edu/?p=4454); [second post](https://www.hcil.umd.edu/?p=4517)

**Keeping one's place in a space (Bederson and Boltman, 1999)**

- University of Maryland technical report CS-TR-3964 (dated 1998-12-18), presented at IEEE InfoVis 1999. Animating the
  change of viewpoint improved people's ability to reconstruct the information space, with no penalty on task time;
  the authors recommend animated transitions where users navigate fixed spatial data. [S] — [technical
  report](https://www.cs.umd.edu/projects/hcil/jazz/learn/papers/CS-TR-3964.pdf); [repository
  record](https://drum.lib.umd.edu/handle/1903/984)

**Motion as an attention cue (Bartram, Ware and Calvert, 2003)**

- *International Journal of Human-Computer Studies*, 2003. Icons with simple motions ("moticons") are an effective way
  to code notifications in information-dense displays. The paper builds on earlier results that static targets were
  "virtually invisible" in the far visual field while moving targets were easily detected, and it warns from prior
  work that moving or jiggling elements can make a display disturbing and pull people off their task; it measures
  both detection and distraction while people do a primary task. [S1] — [Bartram et al.,
  2003](https://www.interruptions.net/literature/Bartram-IJHCS03.pdf)

**Change blindness**

- Nielsen Norman Group: change blindness "often occurs when a new element ... appears on the screen as a result of
  user action" while other areas of the screen change too; its advice includes "Consider animated transitions to avoid
  instantaneous changes that could be obscured by an interruption". [S] — [NN/g, Change
  Blindness](https://www.nngroup.com/articles/change-blindness/); [NN/g, Change Blindness
  definition](https://www.nngroup.com/articles/change-blindness-definition/)
- The same NN/g article's remedies include "Make one change at a time" and to "dim the areas of the screen that do not
  change". [R, read first-hand by the earlier session] — [NN/g, Change Blindness
  definition](https://www.nngroup.com/articles/change-blindness-definition/)
- The laboratory method behind it (the flicker paradigm) alternates an original and a changed image "with a brief
  blank display in between"; the blank is what hides the change. [S1] — [A Design Space of Vision Science Methods for
  Visualization Research, 2020](https://arxiv.org/pdf/2009.06855)
- A caution against assuming any transition helps: a thesis on change blindness in web applications found people did
  better when a page loaded normally or when elements changed instantly than with a half-second flicker between
  states. [S1] — [thesis](https://core.ac.uk/download/210609557.pdf)
- A message that pops up and fades is good practice only "as long as there's also a persistent indicator of the
  change". [S1] — [Interaction Design Foundation, Perceptual Issues in Dynamic
  Interfaces](https://ixdf.org/literature/article/perceptual-issues-in-dynamic-interfaces)

**Learning from animation: three meta-analyses after Tversky**

- Höffler and Leutner, *Learning and Instruction*, 2007: 26 studies, 76 pairwise comparisons, a mean weighted effect of
  d = 0.37 (95% CI 0.25–0.49) in favour of animation over static pictures. The effect was larger when the animation was
  representational (it showed the thing to be learned) than when it was decorational (d = 0.40), and larger for highly
  realistic, video-based animation (d = 0.76). [S] — [IPN
  record](https://www.leibniz-ipn.de/en/research/publications/instructional-animation-versus-static-pictures-a-meta-analysis);
  [paper](https://wikicap.ulb.be/images/e/ef/Hoffler_Leutner_2007.pdf)
- Berney and Bétrancourt, *Computers & Education* 101, 2016: 140 pairwise comparisons, a smaller overall effect of
  g = 0.226 in favour of animation. [S] — [University of Geneva record](https://archive-ouverte.unige.ch/unige:92234)
- Ploetzner, Berney and Bétrancourt, *Instructional Science*, 2021, re-analysed those data by whether the features of
  the change were what had to be learned: animation was significantly better when simple (g = 0.340) or complex
  (g = 0.647) features of the displayed change had to be learned. [S] — [Ploetzner et al.,
  2021](https://link.springer.com/article/10.1007/s11251-021-09541-w)

**Presentation against exploration (Fisher, 2010), and later tooling**

- Danyel Fisher's chapter "Animation for Visualization: Opportunities and Drawbacks" (*Beautiful Visualization*,
  O'Reilly, 2010, pp. 329–351) asks whether animation makes visualisations richer and more understandable or only
  confuses. A 2026 design-guidelines preprint cites it for the view that animation can depict change effectively and
  is in many cases less effective than, or no more effective than, static views. [S; the 2026 citation S1 and
  second-hand] — [Microsoft Research
  record](https://www.microsoft.com/en-us/research/publication/animation-for-visualization-opportunities-and-drawbacks/);
  [2026 preprint](https://openaccess.city.ac.uk/id/eprint/37310/1/jiang2026design.Preprint_Design_guidelines_for_animation.pdf)
- Gemini (Kim and Heer, 2020) is a grammar and recommender for animated transitions between charts, evaluated by a
  crowdsourced study in which 53 people ranked transitions for clarity; Gemini² (2021, 50 participants) adds
  keyframes, so that a transition is staged through an intermediate chart, and its recommendations were judged
  "similarly compelling". [S1] —
  [Gemini](https://arxiv.org/abs/2009.01429); [Gemini²](https://arxiv.org/abs/2108.04385v1)

### Inferences

- **The conditions under which animation helps, assembled from the findings above.** (1) The thing to grasp is a
  change, so showing change by change is congruent (Tversky; Ploetzner's g of 0.34 to 0.65 where the change is the
  content). (2) It can be apprehended: one kind of change at a time (Heer and Robertson's staging and grouping), about
  a second for a chart whose marks must be followed, eased at both ends (Dragicevic). (3) Objects keep their identity
  and stay visible (Heer and Robertson on valid graphics and occlusion). (4) The viewer sets the pace or can replay
  (Tversky's point that interactivity explains many apparent wins). (5) Attention is directed, by a presenter or by the
  design (Robertson, Fisher). (6) The comparison is between two states, for "what moved most" (Ondov) or "what was
  added in this step" (Archambault). (7) The reader is moving through a stable space and must keep their place
  (Bederson; the 2013 mental-map result).
- **Where it hurts.** As the only way to show many time steps for analysis (Robertson: nearly twice the time; Brehmer:
  up to 2.8 times on phones; Archambault: slower on all five tasks). When it is too fast or shows several kinds of
  change at once (Tversky). When a blank or flicker separates the two states (the flicker paradigm, the thesis). When
  the motion is decoration: the learning benefit in Höffler and Leutner is tied to representational animation.
- **The apparent conflicts resolve by task and by the number of states.** Two states and "which moved most":
  animation wins (Ondov). A handful of steps on a small graph: animation is accurate, slow and impractical (Filipov).
  Many steps: static rows win on time (Robertson, Brehmer, Archambault). So the defensible rule is to animate one step
  between two adjacent states and to draw a history as rows or small multiples, which is the conclusion this
  repository's earlier note reached for the ontology's history ("animate one step at most").
- **Staging and staggering are different things, and only one has support.** Staging orders *kinds* of change (axes,
  then marks); elements of one kind still move together. Staggering delays *individual elements* of the same kind; it
  breaks common motion and did not help tracking (Chevalier). A design-system stagger on a list entering the screen is
  a statement about order, not an aid to following objects.
- **Durations from the studies are longer than interface durations for a reason.** Heer and Robertson's "around one
  second" is for following data marks across a re-layout. It is not evidence for one-second panel or menu transitions,
  which section 2's sources put at 100 to 500 ms.

### Gaps

**Not verified in this session**

- No full text was opened. Missing in particular: Heer and Robertson's error rates and the durations of their
  conditions; which of Bartram's motions distract least; the transition time Bederson and Boltman tested; the exact
  task-level results of Robertson et al.'s trace condition.
- The search did **not** confirm "Minimize occlusion" as one of Heer and Robertson's principles; it found occlusion
  only as an observed problem. See the first [BK] item.
- A 2026 preprint, "Design guidelines for animation…" ([City St George's open
  access](https://openaccess.city.ac.uk/id/eprint/37310/1/jiang2026design.Preprint_Design_guidelines_for_animation.pdf)),
  and a 2019 retrospective ([FlowingData, "Animation in visualization, revisited a decade
  later"](https://flowingdata.com/2019/07/18/animation-in-visualization-revisited-a-decade-later)) appeared in results
  and were not read; both are the most likely places for a later critique of the 2008 study.

**Recalled from background knowledge [BK]: leads to check, not findings**

- [BK] Heer and Robertson's full list, as recalled: congruence ("Maintain valid data graphics during transitions",
  "Use consistent semantic-syntactic mappings", "Respect semantic correspondence", "Avoid ambiguity") and apprehension
  ("Group similar transitions", "Minimize occlusion", "Maximize predictability", "Use simple transitions", "Use staging
  for complex transitions", "Make transitions as long as needed, but no longer"); and a taxonomy of seven transition
  types (view transformation, substrate transformation, filtering, ordering, timestep, visualization change, data
  schema change). check: the paper at `idl.cs.washington.edu/files/2007-AnimatedTransitions-InfoVis.pdf`.
- [BK] Bartram et al.'s detailed result, as recalled: motion cues were detected better than colour or shape changes,
  most of all in the periphery; small motions anchored in place were effective and less distracting; travelling
  motions were the most distracting; blinking was effective and irritating. check: the paper (URL above).
- [BK] People can track only about four moving objects at once (Pylyshyn and Storm, 1988, *Spatial Vision*), which is
  the perceptual limit behind "few things move at a time". check: the paper.
- [BK] The flicker paradigm is Rensink, O'Regan and Clark, 1997, "To see or not to see", *Psychological Science*.
- [BK] Card, Robertson and Mackinlay (CHI 1991, "The information visualizer") give the time constants that the
  one-second rule descends from: about 0.1 s for perceptual fusion, about 1 s for an immediate response, about 10 s
  for a unit task; and the claim that animation "shifts some of the user's cognitive load to the human perceptual
  system". check: the paper.
- [BK] Learner-paced, segmented animation beats continuous playback (Mayer and Chandler, 2001, "When learning is just
  a click away", *Journal of Educational Psychology*; Hasler, Kersten and Sweller, 2007, *Applied Cognitive
  Psychology*). This is the direct evidence for "user-controlled pace"; it was not searched.
- [BK] Shanmugasundaram, Irani and Gutwin (Graphics Interface 2007), "Can smooth view transitions facilitate
  perceptual constancy in node-link diagrams?", reported that smooth transitions helped. Details not recalled.

## 2. Design-system motion guidance, with the numbers

### Takeaway

The systems agree on a scale: roughly 50 to 150 ms for feedback, 150 to 300 ms for small things entering or leaving,
300 to 500 ms for large surfaces, and little that is routine above 500 to 700 ms; decelerate into view, accelerate
out, and keep expressive curves for rare moments. The exact tokens differ, and three systems were changing theirs in
2025 and 2026 (Material's springs, Carbon's v12 proposal, Atlassian's new tokens), so a house scale is better
justified by the agreement than by copying any one system.

### Cited Findings

**The numbers the search confirmed**

| System | What the search confirmed | Mark and source |
|---|---|---|
| Material Design 3, tokens (living specification) | 16 duration tokens under `md.sys.motion.duration`, among them `short1` 50 ms, `medium2` 300 ms and `long2` 500 ms, the longest 1000 ms. Easing: emphasized-decelerate `cubic-bezier(0.05, 0.7, 0.1, 1.0)`, emphasized-accelerate `cubic-bezier(0.3, 0.0, 0.8, 0.15)`. The base "emphasized" curve has no CSS value on the official page, which says to use "standard" as the fallback | [S] — [M3, easing and duration tokens](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs) |
| Material Design 3, base emphasized curve | Third-party summaries give `cubic-bezier(0.2, 0, 0, 1)`; the official page does not | [S2] — third-party references: [one](https://github.com/aldefy/compose-skill/blob/master/skills/compose-expert/references/material3-motion.md), [another](https://www.designref.ai/design-systems/material-design/motion) |
| Material 3 Expressive (May 2025) | Introduced a spring-based motion system. A third-party guide describes six groups of tokens: *spatial* ones for position and layout and *effects* ones for what is not spatial, such as fades, with fast effects near 150 ms and slow ones near 500 ms. No official stiffness or damping values were found, and the third-party figures disagreed with one another | [S; the token structure S2, and the summary did not say which third-party page it drew on] — [Android Authority, 2025](https://www.androidauthority.com/google-material-3-expressive-features-changes-availability-supported-devices-3556392/); [a third-party Compose guide among the results](https://medium.com/@androidlab/material-3-expressive-ui-in-compose-the-ultimate-guide-51c703e8e88a) |
| Material, transition patterns (Material 2 site, Android and Flutter documentation, 2020 on) | Four patterns. **Container transform**: a visible connection between two elements, such as a card and its detail page. **Shared axis** (x, y or z): for elements with a spatial or navigational relationship. **Fade through**: for elements with no strong relationship; the outgoing fades out, then the incoming fades in while scaling from 92% to 100%. **Fade**: "a smooth sequence between elements that fully overlap each other". The Android documentation also calls the last three "forward and backward", "top level" and "enter and exit" | [S] — [Material Components for Android, Motion](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md); [Material 2, the motion system](https://material.io/design/motion/the-motion-system.html); [Flutter codelab](https://codelabs.developers.google.com/codelabs/material-motion-flutter) |
| IBM Carbon, v10 scale (also `@carbon/motion` today) | `fast-01` 70 ms, `fast-02` 110 ms, `moderate-01` 150 ms, `moderate-02` 240 ms, `slow-01` 400 ms, `slow-02` 700 ms, tied to uses such as button and toggle micro-interactions (fastest), toasts and system communication (middle), background dimming (slowest). Easing comes as standard, entrance and exit curves, each in a **productive** and an **expressive** mode | [S] — [Carbon v10, motion](https://v10.carbondesignsystem.com/guidelines/motion/overview/); [Carbon, motion](https://carbondesignsystem.com/elements/motion/overview/); [`@carbon/motion`](https://github.com/carbon-design-system/carbon/tree/main/packages/motion) |
| IBM Carbon, productive standard curve | `cubic-bezier(0.2, 0, 0.38, 0.9)`, from a third-party document; the official values were not in the summaries | [S2] — [a third-party Carbon reference](https://lobehub.com/skills/fefogarcia-approved-skills-carbon-design-system) |
| IBM Carbon, v12 proposal | A pull request moves `fast-01` 70→80 ms, `fast-02` 110→120, `moderate-01` 150→160, `moderate-02` 240→220, `slow-02` 700→520 (`slow-01` stays 400) and adds `fast-00` 40 ms, `moderate-03` 300 ms, `slow-03` 660 ms. Whether it merged was not confirmed | [S1] — [carbon pull request 24032](https://github.com/carbon-design-system/carbon/pull/24032); [issue 24012](https://github.com/carbon-design-system/carbon/issues/24012) |
| Microsoft Fluent (Windows) | `ControlFastAnimationDuration` 167 ms, `ControlNormalAnimationDuration` 250 ms; the "Fast Out, Slow In" curve `cubic-bezier(0, 0, 0, 1)` for things entering. The Fluent 2 motion page exists; its token values were not in the summaries | [S] — [Windows, timing and easing](https://learn.microsoft.com/en-us/windows/apps/design/motion/timing-and-easing); [Fluent 2, motion](https://fluent2.microsoft.design/motion) |
| Atlassian | 150 to 400 ms for elements entering, leaving or moving; modal entrance 250 ms; dropdown entrance 150 ms; a list item's hover 50 ms. In use: 100 ms for subtle pressed states and quick exits, 150 ms for small entrances, 200 ms for medium exits such as a modal's or a flag's. Easing tokens are named by direction and strength (`motion.easing.out.bold`, `motion.easing.in.practical`, `motion.easing.inout.bold`); semantic tokens bundle duration, easing and properties (`motion.popup.enter`) | [S] — [Atlassian, motion](https://atlassian.design/foundations/motion); [applying motion](https://atlassian.design/foundations/motion/applying-motion) |
| Atlassian, status | The new duration and easing tokens are marked experimental in `@atlaskit/tokens` 13.0.x (eight duration steps, instant to xxlong); the older motion variables "will soon be deprecated"; the motion primitive is in early access | [S] — [tokens changelog](https://cdn.jsdelivr.net/npm/@atlaskit/tokens@13.0.4/CHANGELOG.md); [legacy variables](https://atlassian.design/components/motion/variables); [motion primitive](https://atlassian.design/components/motion/motion-primitive) |
| Shopify Polaris | Duration tokens from 0 to 5000 ms, including 100, 150 and 200 ms; the default easing `cubic-bezier(0.25, 0.1, 0.25, 1)`, "a good default for any user interaction"; tokens are used as `--p-motion-duration-500`, `--p-motion-ease` | [S] — [Polaris, motion tokens](https://polaris-react.shopify.com/tokens/motion); [Polaris stylelint rule](https://polaris.shopify.com/tools/stylelint-polaris/rules/motion-global-disallowed-list) |
| Nielsen Norman Group | Most interface animation between 100 and 500 ms, by complexity and distance travelled; about 100 ms for simple feedback such as a checkbox or toggle; linear motion reads as more awkward than eased motion | [S] — [NN/g, Executing UX Animations: Duration and Motion Characteristics](https://www.nngroup.com/articles/animation-duration/) |
| Nielsen Norman Group, as retold | Ease-out for things entering, ease-in for things leaving; 200 to 300 ms for a modal. The summary could not confirm either against NN/g's own page | [S2; the summary did not say which secondary page] — candidates among the results: [one](https://trevorcalabro.substack.com/p/most-ui-animations-shouldnt-exist), [another](https://uxdesign.cc/transition-animations-a-practical-guide-5dba4d42f659) |
| Apple Human Interface Guidelines | No durations or curves in the summaries; guidance only (below) | [S] — [Apple HIG, Motion](https://developer.apple.com/design/human-interface-guidelines/motion) |

**The guidance the search confirmed**

- Apple: "Add motion purposefully, supporting the experience without overshadowing it. Don't add motion for the sake of
  adding motion. Gratuitous or excessive animation can distract people and may make them feel disconnected or
  physically uncomfortable." [S] — [Apple HIG, Motion](https://developer.apple.com/design/human-interface-guidelines/motion)
- Apple: "Make motion optional. Not everyone can or wants to experience the motion in your app or game, so it's
  essential to avoid using it as the only way to communicate important information." A mirrored copy adds "Let people
  cancel motion". [S; the last S2] — [Apple HIG, Motion](https://developer.apple.com/design/human-interface-guidelines/motion)
- Apple, on frequency: "avoid adding motion to interactions that occur frequently. The system already provides subtle
  animations for interactions with standard interface elements"; for custom elements, avoid making people wait through
  unnecessary motion each time they interact. [S] — [Apple HIG, Motion](https://developer.apple.com/design/human-interface-guidelines/motion)
- Apple, on the periphery: "People can be particularly sensitive to motion that occurs in their peripheral vision: in
  addition to being distracting, such motion can even cause discomfort." [S] — [Apple HIG,
  Motion](https://developer.apple.com/design/human-interface-guidelines/motion)
- Material: standard easing with a short duration feels direct and functional, longer durations with emphasized easing
  look more stylised; transitions should be neither jarringly fast nor so slow that people feel they are waiting.
  [S1] — [Material 2, customization](https://material.io/design/motion/customization.html); [Material 2,
  easing](https://m2.material.io/go/design-easing)
- NN/g's summary line: "Animation in UX must be unobtrusive, brief, and subtle. Use it for feedback, state-change and
  navigation metaphors, and to enhance signifiers." (2020) [S] — [NN/g, The Role of Animation and Motion in
  UX](https://www.nngroup.com/articles/animation-purpose-ux/)

### Inferences

- **A house scale the retrieved numbers support.** Four steps cover every use the systems name:

  | Step | Use | Retrieved anchors |
  |---|---|---|
  | about 100 ms | feedback: press, toggle, check, hover | NN/g about 100; Carbon 70 and 110; Atlassian 50 and 100; Material `short1` 50 |
  | about 150 ms | small things entering or leaving: menu, tooltip, chip, a tab's content | Atlassian 150; Carbon 150; Windows 167 |
  | about 250 ms | a panel, sheet or dialog entering; a card growing; a toast | Atlassian 250 in and 200 out; Carbon 240 (220 proposed); Windows 250; Material 300; NN/g 200 to 300 (retold) |
  | about 400 ms | a whole view changing; a large expansion | Carbon 400; Atlassian's ceiling 400; Material 500; NN/g's ceiling 500 |

  Above that, only two cases have a source: dimming a background (Carbon 700, 520 proposed) and a data graphic whose
  marks must be followed (about 1 s, Heer and Robertson).
- **Exits are shorter than entrances** in every pair retrieved (Atlassian's modal 250 in, 200 out; Material's
  accelerate curve for exits), so a single duration for both directions is the less supported choice.
- **Three curves are enough**: a decelerating curve for entering (Material's emphasized-decelerate, Windows'
  `cubic-bezier(0, 0, 0, 1)`), an accelerating one for leaving (Material's emphasized-accelerate), and a symmetric
  ease for movement that begins and ends on screen, which is the one curve with controlled evidence behind it
  (slow-in/slow-out, section 1). Linear is for constant motion only; NN/g calls linear movement awkward.
- **Carbon's two modes are the useful idea for a tool used daily**: everything is "productive" by default, and
  "expressive" motion is spent on the few moments that matter. Only the existence of the two modes was confirmed by
  search; their definitions are under *Gaps*.
- **Stagger has no retrieved number.** No design system's stagger interval came back from the searches, and the one
  controlled study (section 1) found staggering does not help tracking. If a list enters in sequence, treat the
  interval as taste.
- **The app has no scale today.** [L] `src/app/page.html` has 13 `transition` or `animation` declarations using eight
  time values (transitions of 120 to 350 ms, a 0.6 s fade after a 12 s delay, a 2.4 s flash, a 1.4 s skeleton
  shimmer) and three named easings. `src/app/datamodel/explorer.css` (the Data model map, ported from a prototype)
  has 62 declarations, 28 `@keyframes`, 24 distinct time values from 140 to 1600 ms and 10 distinct easings, among
  them `cubic-bezier(.2, 0, 0, 1)`, `cubic-bezier(.4, 0, .2, 1)` and two overshooting curves. Each file has one
  endless loop (the skeleton's shimmer; a "thinking" pulse in the map). ADR 0028 already holds font sizes, weights
  and colours to a scale by test (`test/style-system.test.ts`); durations and easings could be held the same way.

### Gaps

**Not verified in this session**

- Material 3's full token table, Carbon's and Fluent 2's official curve values, Polaris's prose on which duration to
  use where, and every system's stagger guidance were not in the summaries.
- Whether Carbon's v12 motion tokens merged, and what Atlassian's eight duration steps are in milliseconds.
- No dated statement of when each living specification last changed.

**Recalled from background knowledge [BK]: leads to check, not findings**

| System | Recalled values | Confidence | check: |
|---|---|---|---|
| Material 3 durations | `short1`–`4`: 50, 100, 150, 200 ms; `medium1`–`4`: 250, 300, 350, 400; `long1`–`4`: 450, 500, 550, 600; `extra-long1`–`4`: 700, 800, 900, 1000. Consistent with the three values and the 16 steps the search confirmed | high | `m3.material.io/styles/motion/easing-and-duration/tokens-specs` |
| Material 3 standard easing | standard `cubic-bezier(0.2, 0, 0, 1)`; standard-decelerate `cubic-bezier(0, 0, 0, 1)`; standard-accelerate `cubic-bezier(0.3, 0, 1, 1)` | high | same page |
| Material 3 pairings | emphasized 500 ms (begins and ends on screen); emphasized-decelerate 400 ms (enters); emphasized-accelerate 200 ms (exits); standard 300 ms; standard-decelerate 250 ms; standard-accelerate 200 ms | medium-high | `m3.material.io/styles/motion/easing-and-duration/applying-easing-and-duration` |
| Material 3 Expressive springs | standard scheme, spatial: fast stiffness 1400, default 700, slow 300, all damping 0.9; effects: fast 3800, default 1600, slow 800, all damping 1.0. Expressive scheme, spatial: fast 800 at damping 0.6, default 380 at 0.8, slow 200 at 0.8; effects as the standard scheme | medium | `m3.material.io/styles/motion/overview/specs`; the Compose `material3` motion tokens |
| Material 1 and 2 | Mobile transitions about 300 ms; large or full-screen 375 ms; entering 225 ms; leaving 195 ms; over 400 ms "may feel too slow"; desktop 150 to 200 ms; tablets about 30% longer, wearables about 30% shorter. Curves: standard `cubic-bezier(0.4, 0, 0.2, 1)`, deceleration `(0, 0, 0.2, 1)`, acceleration `(0.4, 0, 1, 1)`, sharp `(0.4, 0, 0.6, 1)` | high | `m1.material.io/motion/duration-easing.html` (in a result list, not summarised); `m2.material.io/design/motion/speed.html` |
| Material 2 pattern timings | container transform 300 ms; shared axis 300 ms; fade through 300 ms (90 out, 210 in); fade 150 ms in, 75 ms out | medium-high | `m2.material.io/design/motion/the-motion-system.html` |
| Material 1 stagger | list items offset by no more than 20 ms each | medium | `m1.material.io/motion/choreography.html` |
| Carbon easing | productive: standard `cubic-bezier(0.2, 0, 0.38, 0.9)`, entrance `(0, 0, 0.38, 0.9)`, exit `(0.2, 0, 1, 0.9)`; expressive: standard `(0.4, 0.14, 0.3, 1)`, entrance `(0, 0, 0.3, 1)`, exit `(0.4, 0.14, 1, 1)` | high | `carbondesignsystem.com/elements/motion/overview/`; the `@carbon/motion` source |
| Carbon modes | Productive: subtle and efficient, for task work, named for "button states, dropdowns, revealing additional information, or rendering data tables and visualizations". Expressive: "for occasional, important moments", such as opening a new page, the primary action, system alerts | medium-high (wording approximate) | same page |
| Carbon uses by token | `fast-02` fades; `moderate-01` small expansion and short movement; `moderate-02` expansion; `slow-01` large expansion and important notifications | medium-high | Carbon v10 motion page |
| Fluent 2 (web) | `durationUltraFast` 50 ms, `Faster` 100, `Fast` 150, `Normal` 200, `Gentle` 250, `Slow` 300, `Slower` 400, `UltraSlow` 500. Curves: `curveDecelerateMid` `cubic-bezier(0, 0, 0, 1)`, `curveDecelerateMax` `(0.1, 0.9, 0.2, 1)`, `curveAccelerateMid` `(1, 0, 1, 1)`, `curveEasyEase` `(0.33, 0, 0.67, 1)`, `curveLinear` | high | the `@fluentui/tokens` source; `fluent2.microsoft.design/motion` |
| Windows | Also `ControlFasterAnimationDuration` 83 ms; guidance of 150 ms to exit, 300 ms to enter, up to 500 ms to move across the screen; "Slow Out, Fast In" `cubic-bezier(1, 0, 1, 1)` for exits | medium-high | `learn.microsoft.com/en-us/windows/apps/design/motion/timing-and-easing` |
| Atlassian, legacy | `@atlaskit/motion` durations small 100 ms, medium 350 ms, large 700 ms | medium | `atlassian.design/components/motion/variables` |
| Polaris | duration tokens 0, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500, 5000 ms | medium | `polaris-react.shopify.com/tokens/motion` |
| Apple | Gives principles, not a token scale. With Reduce Motion on, iOS offers "Prefer Cross-Fade Transitions" (since iOS 13), replacing slides with fades | high | Apple's accessibility documentation; WWDC 2018 session 803, "Designing Fluid Interfaces" (in a result list) |

- [folklore] "Stagger list items by 20 to 50 ms each" has no source here beyond Material 1's recalled 20 ms ceiling.
- [folklore] The "Doherty threshold" of 400 ms (cited in this repository's `ux-deep-dive.md` from Laws of UX) is a
  finding about system response time and productivity (IBM, 1982), not a budget for the length of an animation.

## 3. A taxonomy of functional purposes, and which suit a tool used every day

### Takeaway

Seven purposes are worth telling apart: feedback, state change, orientation between views, guiding attention, cause
and effect, teaching, and perceived performance. A professional tool opened daily wants the first two always and
briefly, the next two rarely and on the element concerned, the two explanatory ones on demand, and real progress
wherever a wait passes a second; the primary source for "frequent actions get little or no motion" is Apple's own
guideline.

### Cited Findings

- NN/g names the purposes it endorses: feedback (a short animation so people notice the system registered their
  action), state change (signalling a move into another state or mode), navigation or spatial metaphors (where things
  are), and strengthening signifiers (how an element can be used). It holds that motion is most often appropriate "as
  subtle feedback for microinteractions", not for delight, and that it helps "if used with restraint". (2020) [S] —
  [NN/g, The Role of Animation and Motion in UX](https://www.nngroup.com/articles/animation-purpose-ux/)
- Attention is the benefit and the cost: peripheral vision detects motion, so people are "sensitive and prone to
  distraction by any motion, meaningful or not". [S] — [NN/g, The Role of Animation and Motion in
  UX](https://www.nngroup.com/articles/animation-purpose-ux/)
- A secondary summary of NN/g: excessive motion distracts, delays people getting to the content, and can be mistaken
  for advertising. [S2] — [a summary of NN/g's guidance](https://blennd.com/motion-design-ux-best-practices/)
- The frequency argument, from a primary source: "avoid adding motion to interactions that occur frequently"; do not
  make people wait through unnecessary motion each time they use a custom element. [S] — [Apple HIG,
  Motion](https://developer.apple.com/design/human-interface-guidelines/motion)
- Orientation: animating a change of view helped people reconstruct the space at no cost in task time. [S] — [Bederson
  and Boltman, 1999](https://www.cs.umd.edu/projects/hcil/jazz/learn/papers/CS-TR-3964.pdf)
- Continuity between two screens has a named pattern for each relationship: container transform (this became that),
  shared axis (next, previous, in, out), fade through (unrelated). [S] — [Material Components for Android,
  Motion](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md)
- Guiding attention: simple motion on an icon is an effective notification, and motion can also disturb. [S1] —
  [Bartram et al., 2003](https://www.interruptions.net/literature/Bartram-IJHCS03.pdf)
- State change: an instantaneous change away from where the person is looking is often missed; make one change at a
  time and dim what does not change. [S][R] — [NN/g, Change Blindness
  definition](https://www.nngroup.com/articles/change-blindness-definition/)
- Teaching: animation's measured benefit for learning is small overall (d = 0.37; g = 0.226), larger when the animation
  represents the thing to learn than when it decorates, and larger when the change itself is what must be learned
  (g = 0.34 to 0.65). [S] — [Höffler and Leutner,
  2007](https://www.leibniz-ipn.de/en/research/publications/instructional-animation-versus-static-pictures-a-meta-analysis);
  [Ploetzner et al., 2021](https://link.springer.com/article/10.1007/s11251-021-09541-w)
- Perceived performance: the response-time limits are 0.1 s (feels instant), 1 s (flow is kept), 10 s (attention is
  kept); show an indicator past 1 s and real progress past 10 s. [R, a search summary by the earlier session] — [NN/g,
  response time limits](https://www.nngroup.com/videos/3-response-time-limits-interaction-design/)
- This tool, measured on 2026-11-21: a day switch took 11.7 s behind "a static grey status line and 'running…' on
  input cards; no steps, percent or time", scored as the review's first finding ("Every day switch is a 10–12 s wait
  with nothing that moves"). [R] — `docs/research/ux-deep-dive.md`
- This tool, today: outside the Data model map the page's motion is a 0.15 s change of opacity and width on a canvas
  edge, a 0.25 s colour transition on a card's box, chevrons and a switch that move in 0.12 to 0.15 s, a skeleton
  shimmer, a hint that fades after 12 s, a 2.4 s flash on the element a link has just taken the reader to, and one
  playable explanation, the isolation forest on a Models tab ("Play to watch the forest pick out the odd ones"), with
  its status in an `aria-live` region and its waits set to zero under reduced motion. [L] — `src/app/page.html`
  (lines 171, 214, 422, 999, 1482, 1704, 2149); `src/app/main.ts` (lines 5286–5294, 8510)

### Inferences

- **Which purposes suit a professional tool used daily.**

  | Purpose | What the retrieved evidence supports | In a tool opened every day |
  |---|---|---|
  | Feedback (pressed, toggled, saved) | NN/g's first use; about 100 ms | Always, about 100 ms, never longer |
  | State change (a card pauses, a day is published) | Change blindness: instant changes away from the gaze are missed; one change at a time | Yes, on the element that changed, 150 to 250 ms, with a mark that stays |
  | Orientation and continuity (month to day, into a flow and out, card to panel) | Bederson; Material's patterns | Yes for moves up and down a hierarchy, at most about 250 ms; none on a repeat by keyboard |
  | Guiding attention (something waits for a decision) | Bartram; NN/g and Apple on the periphery | Rarely: once, on the thing itself, never a loop |
  | Cause and effect (a stopped file, what waits because of it) | Congruence; staging; "what was added in this step" | On demand, as a replay the reader steps through, not on every visit |
  | Teaching (what a check or a model does) | The meta-analyses; Tversky on interactivity | On demand, paced by the reader; the isolation forest already works this way |
  | Perceived performance (progress, skeletons) | NN/g's limits; the measured 11.7 s wait | Wherever a wait passes 1 s; determinate progress past 10 s |
  | Decoration and delight | NN/g: not for delight; the decorational effect in learning is the weak one; Apple: gratuitous motion distracts | No |

- **The frequency argument in numbers.** A 300 ms transition on an action done 200 times a day is a minute a day of
  watching it; the first viewing explains something and the two-hundredth explains nothing. That arithmetic is this
  note's, the principle Apple's.
- **The largest gain is not a transition at all.** The earlier review's top finding is a ten-second wait with nothing
  moving. Real progress there (which step is running, how far along) is motion that reports system status, the one
  purpose every source endorses; ADR 0028's amendment 1 already plans to show a recorded day at once and verify behind
  it.

### Gaps

**Not verified in this session**

- The practitioner writing the brief names (Emil Kowalski, Rauno Freiberg, Josh Comeau) was not searched. Evidence on
  skeleton screens and optimistic updates was not searched.

**Recalled from background knowledge [BK]: leads to check, not findings**

- [BK] Baecker and Small, "Animation at the Interface" (1990, in *The Art of Human-Computer Interface Design*), the
  first taxonomy: eight uses, each a question animation answers: identification (what is this?), transition (where
  have I come from and gone to?), choice (what can I do now?), demonstration (what can I do with this?), explanation
  (how do I do this?), feedback (what is happening?), history (what have I done?), guidance (what should I do now?).
- [BK] Chevalier, Riche, Plaisant, Chalbi and Hurter, "Animations 25 Years Later: New Roles and Opportunities" (AVI
  2016): 23 roles in five groups, recalled as keeping in context, teaching aid, user experience, data encoding, and
  visual discourse. check: the paper.
- [BK] Rachel Nabors, *Animation at Work* (A Book Apart, 2017): five kinds by purpose (transitions, supplements,
  feedback, demonstrations, decorations), with decorations the first to cut.
- [BK] Emil Kowalski: ask how often the person will see the animation; actions done by keyboard or hundreds of times a
  day should not animate (a launcher that opens instantly is his example); keep interface animation under about
  300 ms; ease-out for entering and leaving, ease-in-out for movement on screen, linear only for constant motion, and
  avoid ease-in; scale from about 0.9, never from 0. check: `emilkowal.ski/ui/you-dont-need-animations`,
  `emilkowal.ski/ui/7-practical-animation-tips`, `emilkowal.ski/ui/great-animations`.
- [BK] Rauno Freiberg, "Invisible Details of Interaction Design" (2023): frequency and novelty; a context menu on
  macOS appears without animation because it is used constantly. His Web Interface Guidelines, later adopted by
  Vercel: "Animation duration should not be more than 200ms for interactions to feel immediate"; "Actions that are
  frequent and low in novelty should avoid extraneous animations" (opening a right-click menu, adding or deleting list
  items, hovering trivial buttons); "Looping animations should pause when not visible on the screen"; animation
  values proportional to the trigger (a dialog scales from about 0.8, a pressed button to about 0.96). check:
  `rauno.me/craft/interaction-design`; `interfaces.rauno.me`; `vercel.com/design/guidelines`.
- [BK] Josh Comeau: "An Interactive Guide to CSS Transitions" (2021) and his `prefers-reduced-motion` article, which
  recommends writing motion inside `@media (prefers-reduced-motion: no-preference)` so that no motion is the default.
  check: `joshwcomeau.com/animation/css-transitions/`.
- [BK] Skeleton screens: the evidence is mixed. Small studies found a skeleton felt faster than a spinner (Mejtoft,
  Långström and Söderström, ECCE 2018); an agency test found the opposite (Viget, "A Bone to Pick with Skeleton
  Screens", 2017). NN/g's "Skeleton Screens 101" (2023) recalls as: nothing under about 1 s, a skeleton for whole-page
  loads of a few seconds, a progress bar past 10 s. [folklore] that skeletons always feel faster.
- [BK] A progress bar's own animation changes how long a wait feels: backwards-moving ribbing made the same wait feel
  about 11% shorter (Harrison, Yeo and Hudson, CHI 2010, "Faster Progress Bars").
- [BK] NN/g's duration article also says animations on frequently repeated actions should be shorter. Not in the
  summary retrieved.

## 4. Storytelling formats that use motion well

### Takeaway

This question was not searched. What was retrieved for other questions points one way: motion tells a story well when
an author directs attention through a few staged steps and the reader controls the pace, and annotated still pictures
do most of the work. The classic framework (Segel and Heer's genres and the "martini glass") and the comparison of
scrollytelling with steppers rest on background knowledge and are listed under *Gaps*.

### Cited Findings

- Animation performed best as presentation: with a presenter who "knows what is about to happen and directs the
  observers' attention" it was the fastest condition and the one people enjoyed, and it produced many errors. [S] —
  [Robertson et al., 2008](https://faculty.cc.gatech.edu/~stasko/papers/infovis08-anim.pdf)
- A sequence of simple steps is preferred to one complex change, with limited measured benefit. [S2] — [Heer and
  Robertson, 2007, as described in Gemini](https://arxiv.org/pdf/2009.01429)
- Interactivity, not animation, explains many of animation's apparent wins. [S] — [Tversky et al.,
  2002](https://hci.stanford.edu/courses/cs448b/papers/Tversky_AnimationFacilitate_IJHCS02.pdf)
- "Make one change at a time" and "dim the areas of the screen that do not change". [R] — [NN/g, Change Blindness
  definition](https://www.nngroup.com/articles/change-blindness-definition/)
- Annotation carries a story on a still chart: in a study of 302 people "heavily annotated charts were not penalized.
  In fact, participants preferred the charts with the largest number of textual annotations"; a note giving outside
  context made readers 6.1 times as likely to take that context away as a note describing the axes, and was matched
  1.9 times as often when placed at the point as in the title. Its guideline: "Any external information or context
  should be positioned by a relevant point". The study tested single line charts. [R, full text] — [Stokes et al.,
  2022](https://arxiv.org/html/2208.01780)
- A chart recommender can order a transition through an intermediate keyframe, and its ranking of such sequences
  picked out the staged animations that people preferred. [S1] — [Gemini²](https://arxiv.org/abs/2108.04385v1)
- People act before they read; help belongs in context. [R, a search summary by the earlier session] —
  `docs/research/ux-deep-dive.md`, citing NN/g
- This tool already has two story forms without motion: a list of scenes whose "looks" open a day, a version, a card
  and a tab; and the day's story told in sentences. [L] — `CLAUDE.md` (ADR 0023, `src/core/scenes.ts`, `storyOfDay`)
- It also has one story form with motion, in the Data model map's decision view ("deciding in pictures: the day as it
  stands, then each choice acting out what readers would see"): each choice is a tile with a small picture in which
  copied bars fly in 90 ms apart, a tick pops, an eye moves. Each plays once over 0.7 to 1.6 s, can be replayed, and
  is switched off under reduced motion. [L] — `src/app/datamodel/explorer.css` (lines 470, 530–547, 632);
  `src/app/datamodel/explorer.js` (line 1479)

### Inferences

- **What makes a step-by-step explanation work, from the cited findings.** One change a step (staging; "make one
  change at a time"). The reader moves it: next, back, replay (Tversky). The overview stays on screen and what is not
  changing is dimmed (NN/g). The sentence stays, placed at the thing it is about (Stokes). No more steps than the
  story has: the day's story as the brief tells it has five (a file arrives, a check stops it, what was built from it
  waits, someone decides, the day is published).
- **A stepper over the existing canvas fits the evidence better than a film of the day.** A film is the presentation
  case with no presenter; a stepper is the presenter's pointing made explicit. Durations per step from section 2:
  about 250 to 400 ms where only state changes, up to about 1 s where the eye must follow something along a path.
- **The scenes list is already the stem of a martini glass** (an authored path that opens into free exploration);
  motion can only add continuity between its steps, not replace its sentences.

### Gaps

**Not verified in this session**

- None of the storytelling literature was searched: Segel and Heer; studies comparing scrollytelling with steppers;
  guided tours; animated annotation; data videos; The Pudding's process essays.

**Recalled from background knowledge [BK]: leads to check, not findings**

- [BK] Segel and Heer, "Narrative Visualization: Telling Stories with Data" (IEEE TVCG 16(6), 2010), from 58 examples:
  seven genres (magazine style, annotated chart, partitioned poster, flow chart, comic strip, slide show,
  film/video/animation); a spectrum from author-driven (linear, heavy messaging, no interaction) to reader-driven;
  three hybrid structures: the **martini glass** (an author-driven stem that opens into free exploration), the
  **interactive slideshow** (author-driven steps, each open to interaction before moving on) and the **drill-down
  story** (a theme with reader-chosen detail). Its visual tactics include transition guidance: animated transitions,
  object continuity, a consistent visual platform, and progress indicators. check: `vis.stanford.edu/papers/narrative`.
- [BK] Scrollytelling against steppers: McKenna, Henry Riche, Lee, Boy and Meyer, "Visual Narrative Flow" (EuroVis
  2017, *Computer Graphics Forum* 36(3)), name seven "flow factors" (navigation input, level of control, navigation
  progress, story layout, role of visualisation, story progression, navigation feedback) and ran a crowdsourced
  comparison: scrolling combined with animated transitions made stories with visual content more engaging, with no
  such effect for text-heavy stories. Recalled; verify before quoting.
- [BK] An introductory narrative did not make people explore more afterwards in three field experiments (Boy,
  Detienne and Fekete, CHI 2015, "Storytelling in Information Visualizations: Does it Engage Users to Explore Data?"),
  a caution about the martini glass's open bowl.
- [BK] Sequence: readers prefer orders that change one thing between consecutive views and keep parallel structure
  (Hullman, Drucker, Henry Riche, Lee, Fisher and Adar, IEEE TVCG 2013, "A Deeper Understanding of Sequence in
  Narrative Visualization"); GraphScape (Kim, Wongsuphasawat, Hullman and Heer, CHI 2017) turns that into a cost of
  moving between two charts.
- [BK] Practice in newsrooms: "If you make the reader click or do anything other than scroll, something spectacular
  has to happen" (Archie Tse, The New York Times, Malofiej 2016); a later figure that about 10 to 15% of readers
  clicked a button on one piece (Gregor Aisch, 2017) is a single case and [folklore] as a general rate. Mike Bostock's
  "How to Scroll" (2014) and The Pudding's "Responsive scrollytelling best practices" (Russell Goldenberg, 2017):
  never hijack the scrollbar; tie the picture's state to the scroll position so that scrolling back reverses it; on
  small screens prefer a stack of still graphics to a pinned animated one. check: `bost.ocks.org/mike/scroll/`;
  `pudding.cool/process/responsive-scrollytelling/`.
- [BK] Data videos: Amini, Henry Riche, Lee, Hurter and Irani, "Understanding Data Videos" (CHI 2015), analysed 50
  videos with a four-part structure (establisher, initial, peak, release); a 2018 follow-up ("Hooked on Data Videos",
  AVI 2018) found animation and pictographs raised engagement. Shi, Lan, Li, Li and Cao (CHI 2021) catalogued
  animation techniques in data videos.
- [BK] Mayer's segmenting principle (learner-paced segments) and signalling principle (cue what matters) are the
  learning-science form of "user-controlled pace" and "dim the rest". check: Mayer and Chandler, 2001.
- [BK] Tutorials shown before use are skipped and do not improve task performance; help in context does (NN/g, 2020,
  on onboarding tutorials). Relevant to any tour that plays on first load.
- Not recalled with confidence, to search: a controlled comparison of stepper, scroller and slideshow layouts (Zhi,
  Ottley and Metoyer, EuroVis 2019, "Linking and Layout"); studies of animated annotation; a 2023 study of
  scrollytelling's effect on reading long-form journalism.

## 5. Showing flow and progress on node-and-edge diagrams

### Takeaway

This question was not searched. The evidence retrieved elsewhere says motion on a diagram must be scarce to mean
anything, that a looping movement at the edge of vision distracts, and that one staged, highlighted step is where
animation beats still pictures of a changing graph. What products do and what dashed-edge animation costs rest on
background knowledge under *Gaps*.

### Cited Findings

- Motion is detected in the periphery where a static change is not, and it can pull people off their task. [S1] —
  [Bartram et al., 2003](https://www.interruptions.net/literature/Bartram-IJHCS03.pdf)
- People are "prone to distraction by any motion, meaningful or not"; motion in peripheral vision is distracting and
  "can even cause discomfort". [S] — [NN/g](https://www.nngroup.com/articles/animation-purpose-ux/); [Apple HIG,
  Motion](https://developer.apple.com/design/human-interface-guidelines/motion)
- On a changing graph, animation was more accurate than small multiples only for saying which nodes or edges were
  added in the same step. [S] — [Archambault et al., 2011](https://pubmed.ncbi.nlm.nih.gov/20498503/)
- Staged, highlighted transitions between two adjacent states of a graph outperformed other ways of moving through
  time on several tasks. [R, abstract] — [GraphDiaries](https://ieeexplore.ieee.org/document/6658746)
- Elements that start together are seen as a group; delaying them one by one loses that grouping and makes each start
  unpredictable. [S] — [Chevalier et al., 2014](https://hal.inrae.fr/CRISTAL-MINT/hal-01054408v1)
- A stable layout helps people keep their bearings in a changing graph (the 2013 result; the 2011 study found little
  effect). [S1] — [Archambault and Purchase, 2013](https://rd.springer.com/chapter/10.1007/978-3-642-36763-2_42)
- This tool's map already draws a link once, not in a loop: `stroke-dasharray: 1; stroke-dashoffset: 1; animation:
  draw .55s cubic-bezier(.3, .7, .2, 1) forwards` (0.46 s for a highlighted link). Its opening is the app's one piece
  of choreography: nodes rise in over 0.5 s, each with its own delay, links start to draw at 0.38 s and labels enter
  at 0.6 s. The node entrance and the highlighted link's draw are switched off under `prefers-reduced-motion: reduce`.
  On the pipeline canvas an edge changes opacity and width over 0.15 s, and a card's box changes colour over 0.25 s
  (the latter only under `prefers-reduced-motion: no-preference`). [L] — `src/app/datamodel/explorer.css` (lines
  60–61, 167, 627–634); `src/app/page.html` (lines 214, 1482)

### Inferences

- **Put "running" on the node, not on every edge.** One indicator on the card at work (a ring or a bar that fills as
  steps finish) is a single moving thing where the person is looking. Moving dashes on every edge of a running
  pipeline are many moving things in the periphery, for the whole of a ten-second run.
- **Use edge motion to explain one path, once.** Drawing the path from a stopped file to what waits because of it, one
  hop after another and then still, is the "what was added in this step" case. The map's one-shot draw is the right
  primitive; a perpetual marching-ants loop is not.
- **Sequence by cause.** In a replay of the day, each hop should begin as the one before it arrives, so the second
  reads as caused by the first; elements that change for the same reason should change together (common motion), not
  in a stagger.
- **Keep the layout still.** Cards should not move during a replay; state changes in place. This is what "preserve
  the mental map" asks.
- **A loop needs an off switch.** A looping animation that starts by itself, runs beside other content and lasts more
  than five seconds falls under WCAG 2.2.2 (section 8); a run here takes ten to twelve.
- **Under reduced motion** a travelling highlight becomes a still one with the order numbered on the path.

### Gaps

**Not verified in this session**

- Nothing about GitHub Actions' workflow graph, n8n, CI pipeline views, orchestrator run views or React Flow was
  searched, and no measurement of the cost of animating dashes on many paths was retrieved.

**Recalled from background knowledge [BK]: leads to check, not findings**

- [BK] React Flow (xyflow): an edge with `animated: true` gets the class `animated`, and the library's style sheet
  gives it `stroke-dasharray: 5; animation: dashdraw 0.5s linear infinite` with `@keyframes dashdraw { from {
  stroke-dashoffset: 10; } }`. Its documentation on animating edges warns that this animation performs poorly with
  many edges, since dash properties repaint the path on every frame, and shows two alternatives: a shape moved along
  the edge with SVG `<animateMotion>`, and an element moved with the Web Animations API along a CSS `offset-path`.
  Confidence: high on the CSS, medium-high on the warning's wording. check:
  `reactflow.dev/examples/edges/animating-edges`; the `@xyflow/react` style sheet.
- [BK] What shipped products do, from memory of their screens (verify by looking). Most pipeline views animate the
  node's status mark and leave edges still: GitHub Actions' workflow graph (a spinning ring on a job in progress,
  static connectors; the graph shipped in December 2020), GitLab's pipeline graph, Jenkins Blue Ocean (a ring on the
  running stage), Argo Workflows, Airflow's grid and graph (a colour by state, refreshed), Dagster and Prefect run
  views (bars that grow in a timeline). Automation editors animate more: n8n marks the running node with a spinner and
  turns finished connections green with an item count; ComfyUI outlines the node at work and fills a bar on it.
- [BK] Where edges do carry moving marks, the motion encodes data: Kiali's service graph has an optional traffic
  animation (dots along an edge, their density for request rate, their speed for response time, a different shape for
  errors); Netflix's Vizceral (2016) draws traffic as particles so an incident can be seen at a glance; LabVIEW's
  "highlight execution" moves bubbles along wires and slows the program so it can be watched, as a debugging aid.
  check: `kiali.io/docs/features/topology/`; `github.com/Netflix/vizceral`.
- [BK] Research on moving marks on edges: Holten and van Wijk (CHI 2009) found tapered edges the best static cue for
  direction; Holten, Isenberg, van Wijk and Fekete (PacificVis 2011) added animated patterns and found them among the
  best for reading direction; Romat, Appert, Bach, Henry Riche and Pietriga (CHI 2018), "Animated Edge Textures in
  Node-Link Diagrams", map the design space (particle speed, pattern frequency, shape) and measured how many levels of
  speed and frequency people can tell apart; Ware and Bobrow (2004, 2005) found that moving a subgraph makes it stand
  out as well as, or better than, static highlighting. Results recalled in outline only.
- [BK] Perceived causality: an effect that starts as the cause arrives is seen as caused; a pause of the order of 100
  to 200 ms breaks the impression (Michotte's launching effect). Ware, Neufeld and Bartram (InfoVis 1999,
  "Visualizing Causal Relations") applied it to node-link diagrams. Numbers approximate; verify.
- [BK] Cost: `stroke-dashoffset` and `stroke-dasharray` are paint properties, so each animated path is re-rasterised
  every frame on the main thread, and cost grows with the number and length of paths; `transform` and `opacity` can
  run on the compositor. SMIL (`<animateMotion>`) works in every current engine and also runs on the main thread, and
  does not honour `prefers-reduced-motion` by itself. For hundreds of particles, one canvas over the diagram is the
  usual answer. No threshold ("how many edges") is known to these notes: measure.
- [BK] Readability: dashes moving too fast for the frame rate appear to stand still or run backwards (temporal
  aliasing), so direction must be carried by a slow pattern or an arrowhead as well.

## 6. Showing change over time

### Takeaway

For analysis over many steps, static rows and small multiples beat playback; animation earns its place between
exactly two states, for one step at a time, and for presentation. Letting the reader choose two moments and showing
the difference beats both. A bare slider is the weakest control: what ships pairs it with steppers and draws the
events on its track.

### Cited Findings

- Static views were faster than animation for analysing trends, and small multiples more accurate. [S] — [Robertson
  et al., 2008](https://faculty.cc.gatech.edu/~stasko/papers/infovis08-anim.pdf)
- On phones, small multiples were faster in seven of nine tasks, by up to 2.8 times, though people found animation
  easier and were more confident with it. [S][R, full text] — [Brehmer et al., 2020](https://arxiv.org/pdf/1907.03919)
- On graphs, small multiples were faster on every task; animation was more accurate for what was added in one step.
  [S] — [Archambault et al., 2011](https://pubmed.ncbi.nlm.nih.gov/20498503/)
- Between two states, an animated transition was the best layout for finding the biggest mover, ahead even of
  overlaying the two; a mirror-symmetric pair was best for judging overall similarity. [S] — [Ondov et al.,
  2019](https://cs.au.dk/~elm/pdf/face2face.pdf); [authors' post](https://hcil.umd.edu/?p=4454)
- Choosing two moments oneself and seeing them side by side was more correct and faster than animation and than small
  multiples. [R, full text] — [Lee, Archambault and Nacenta](https://arxiv.org/html/2008.12747)
- Drawing the difference cuts errors (difference maps); staged, highlighted transitions between adjacent states beat
  other ways of stepping through time on several tasks. [R, abstracts] — [difference
  maps](https://www.labri.fr/perso/bpinaud/diffmap); [GraphDiaries](https://ieeexplore.ieee.org/document/6658746)
- Morphing one chart into another: keep the graphic valid throughout, group like changes, stage complex ones (axes
  and positions first, then shapes), about a second. [S] — [Heer and Robertson,
  2007](https://idl.cs.washington.edu/files/2007-AnimatedTransitions-InfoVis.pdf)
- Pace a morph slow-in/slow-out; do not stagger the marks to help people follow them. [S] — [Dragicevic et al.,
  2011](https://cs.au.dk/~elm/pdf/timedistort.pdf); [Chevalier et al.,
  2014](https://hal.inrae.fr/CRISTAL-MINT/hal-01054408v1)
- Sliders: design-system guidance is to use one only "When the range is more important than precision", always allow
  typing, and test with touch assistive technology, which may not be able to operate one. [R] — [USWDS, range
  slider](https://designsystem.digital.gov/components/range-slider/); [W3C, slider
  pattern](https://www.w3.org/WAI/ARIA/apg/patterns/slider/)
- History sliders that ship draw something on the track and pair the handle with steppers: Wikipedia's RevisionSlider
  draws a bar a revision, as tall as its change, with two knobs for the pair compared; kepler.gl draws a histogram of
  events under its playback window. [R, seen live or read as source] —
  [RevisionSlider](https://github.com/wikimedia/mediawiki-extensions-RevisionSlider/blob/master/i18n/en.json);
  [kepler.gl, playback](https://github.com/keplergl/kepler.gl/blob/master/docs/user-guides/h-playback.md)
- A diff that works marks each change three ways at once (a sign, a border colour, highlighted words) and puts the
  reason before the change. [R, seen live] — [a Wikipedia
  diff](https://en.wikipedia.org/w/index.php?title=Gantt_chart&diff=1379039146&oldid=1378929139)
- Events on a time series have a settled still grammar: a marker and a line for a moment, a band for a period, the
  text on demand, a list beside the chart. [R] — [Grafana,
  annotations](https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/annotate-visualizations/)

### Inferences

- **Keep the month as rows of days.** The calendar and the rows of days are small multiples, the form the studies
  favour for reading many time steps. "Play the month" would be the animation condition of those studies: slower to
  analyse, pleasant to watch, and so at most a thing for a demonstration.
- **Animate between two days, when asked.** Flipping between a day and the day before (or between two versions of a
  day) with the marks moving is the two-state case where animation was best at showing what moved most. It should be
  triggered by the reader, replayable, about a second or less, eased at both ends, with every mark keeping its
  identity. A still difference view remains the default, since drawing the difference cuts errors.
- **A scrubber, if there is one, is a stepper with a track that shows the outcomes**, not a bare slider; a typed date
  and previous/next must do everything it does.
- **Replaying a sequence of events** (a day's arrivals, holds, decisions, releases) is a staged transition between
  adjacent states, the form GraphDiaries supports: one event a step, the changed element highlighted, the rest dimmed.
- **Motion does not replace the diff's marks.** A change shown only by a fade is lost to anyone who looked away, has
  reduced motion on, or opens the page later; the three-way marking stays, and any highlight that fades is extra.

### Gaps

**Not verified in this session**

- Timeline scrubbers and playback controls as such (step, speed, loop) were not searched; nor were chart-morphing
  libraries or the phrase "object constancy".

**Recalled from background knowledge [BK]: leads to check, not findings**

- [BK] "Object constancy" as a rule of practice is Mike Bostock's (2012): bind each mark to its datum by a key so that
  a mark stands for the same thing before and after, or the motion misleads; enter, update and exit as three stages.
  D3's default transition is 250 ms with cubic in-out easing. check: `bost.ocks.org/mike/constancy/`; the
  `d3-transition` documentation.
- [BK] Gleicher, Albers, Walker, Jusufi, Hansen and Roberts, "Visual comparison for information visualization"
  (*Information Visualization* 10(4), 2011): three ways to compare, juxtaposition (side by side), superposition
  (overlay) and explicit encoding (draw the difference). Animation is a fourth that uses memory in place of space.
- [BK] DimpVis (Kondo and Collins, IEEE TVCG 2014): dragging a mark along its own path through time, in place of a
  separate slider. Results not recalled with confidence.
- [BK] DiffAni (Rufiange and McGuffin, IEEE TVCG 2013) mixes difference maps, animation and small multiples in one
  timeline of a dynamic graph.
- [BK] The "yellow fade technique" (37signals, 2004): flash the background of what just changed and fade it over a
  second or two. The app's `bq-flash` and the map's `flash` keyframes are of this kind [L].
- [BK] Animated Vega-Lite (Zong, Pollock, Wootton and Satyanarayan, IEEE TVCG 2022) treats time as an encoding
  channel with playback controls; whether Vega-Lite 6 ships it by default was not checked.
- [folklore] "Bar chart races" engage and are poor for analysis: consistent with the studies above, with no study of
  the form itself known to these notes.

## 7. Web-platform techniques and their support in late 2026

### Takeaway

This question was not searched, and browser support after June 2026 is unknown to these notes. Local evidence (the
DOM library of TypeScript 6.0.3, which this repository pins) declares same-document and cross-document view
transitions, scroll-driven animations, `@starting-style`, `transition-behavior`, motion path and the Web Animations
API, and does not declare `interpolate-size`, element-scoped view transitions or the Long Animation Frames API. If
that library's rule for inclusion is what these notes recall (shipped in two engines), this matches the recalled
support table under *Gaps*. Which engines, and since when, is background knowledge, to be verified before any plan
depends on it.

### Cited Findings

All of these are [L], read from `node_modules/typescript/lib/lib.dom.d.ts` (TypeScript 6.0.3) on 2026-11-29. They show
what the library declares, not which browser supports it.

- **View transitions, declared**: `Document.startViewTransition(callbackOptions?)` returning a `ViewTransition` with
  `ready`, `finished`, `updateCallbackDone`, `types` and `skipTransition()`; `StartViewTransitionOptions { types,
  update }`; `ViewTransitionTypeSet`; `Document.activeViewTransition`; the CSS properties `viewTransitionName` and
  `viewTransitionClass`. For cross-document transitions: `CSSViewTransitionRule` (the `@view-transition` rule),
  `PageSwapEvent`, `PageRevealEvent`, `NavigationActivation`. [L] — `lib.dom.d.ts` (lines 2742, 10123, 12566, 13182,
  26868, 26887, 38138, 38181)
- **View transitions, not declared**: `startViewTransition` exists only on `Document`, not on `Element` (no scoped
  transitions), and there is no `viewTransitionGroup` property. [L] — `lib.dom.d.ts` (searched)
- **Scroll-driven animations, declared**: `ScrollTimeline`, `ViewTimeline`, and the CSS properties
  `animationTimeline`, `animationRange` (with start and end), `scrollTimeline` (name, axis), `viewTimeline` (name,
  inset), `timelineScope`. Not declared: `animationTrigger` or `timelineTrigger`. [L] — `lib.dom.d.ts` (lines 6713–6731,
  8833–8845, 9145, 9253–9271, 34802, 38107)
- **Entry and exit transitions, declared**: `CSSStartingStyleRule` (the `@starting-style` rule) and
  `transitionBehavior`. Not declared: an `overlay` property. [L] — `lib.dom.d.ts` (lines 6527, 9193)
- **Animating to `auto`, not declared**: there is no `interpolateSize` property. [L] — `lib.dom.d.ts` (searched)
- **Motion path, declared**: `offset`, `offsetPath`, `offsetDistance`, `offsetRotate`, `offsetAnchor`,
  `offsetPosition`; and the individual transform properties `translate`, `rotate`, `scale`. [L] — `lib.dom.d.ts`
  (lines 8266–8296, 8635, 8671, 9223)
- **Web Animations API, declared**: `Element.getAnimations()`, `Document.getAnimations()`, `Animation.persist()`,
  `commitStyles()`, `replaceState`, `overallProgress`, `KeyframeEffect`, `AnimationTimeline`, `DocumentTimeline`,
  `animationComposition`; registered custom properties (`CSSPropertyRule`, `CSS.registerProperty()`). [L] —
  `lib.dom.d.ts` (lines 3558–3680, 6243, 6665, 13264, 42451)
- **SVG, declared**: the SMIL elements (`SVGAnimateElement`, `SVGAnimateMotionElement`, `SVGAnimateTransformElement`,
  `SVGSetElement`); `SVGSVGElement.pauseAnimations()`, `unpauseAnimations()`, `setCurrentTime()`; the CSS properties
  `d`, `cx`, `x`, `strokeDasharray`, `strokeDashoffset`. [L] — `lib.dom.d.ts` (lines 7478, 7490, 8911, 8917,
  30899–30933, 33854–33868, 33912)
- **Measuring responsiveness, declared**: `PerformanceEventTiming` with `interactionId` and `processingStart` (what
  Interaction to Next Paint is computed from); `Scheduler`; `Node.moveBefore()`. Not declared:
  `PerformanceLongAnimationFrameTiming`. [L] — `lib.dom.d.ts` (lines 27072, 27599–27623, 34639)
- **What this tool uses today**: nowhere under `src/app` is there `startViewTransition`, `view-transition-name`,
  `animation-timeline`, `@starting-style`, `offset-path`, `element.animate()`, `getAnimations()` or a SMIL element.
  There are CSS transitions and keyframes, `requestAnimationFrame` in 28 places, a `will-change: transform` on the
  map's nodes, one transition of a layout property (`left`, on a 13 px switch knob), and `prefers-reduced-motion` in
  12 media queries and 10 script checks. [L] — `src/app/page.html` (line 1704 for the knob);
  `src/app/datamodel/explorer.css`; `src/app/datamodel/explorer.js`; `src/app/main.ts`
- **The browser regression waits on what the page starts**: its tracker counts timers of 400 ms or less and animation
  frames until each ends; a frame requested from inside a frame more than three times in a row is treated as a loop
  and not counted; the page is "at rest" when the app is not at work, nothing started is unfinished and the page has
  not changed for 40 ms. [L] — `docs/adr/0025-the-browser-regression-in-minutes.md` (section 1)

### Inferences

- **How to read the library evidence.** TypeScript generates its DOM library from the web specifications, filtered by
  MDN's compatibility data, and its generator's stated rule is that an API appears once two browser engines ship it
  ([BK]: the TypeScript-DOM-lib-generator README, not opened). Read that way, "declared" above means "in at least two
  engines when 6.0.3's library was generated", and "not declared" means one engine or none. It cannot say which
  engines, or since when. It agrees with the recalled picture below at every point where the two meet: cross-document
  view transitions and scroll-driven animations in two engines; `interpolate-size`, `overlay`, scoped view transitions
  and Long Animation Frames in one.
- **What a plain DOM and SVG app can rest on, if the table under *Gaps* verifies.** CSS transitions and keyframes on
  `transform` and `opacity`; the Web Animations API for anything sequenced, paused, reversed or scrubbed (an
  `Animation` can be paused, its `currentTime` set, its `finished` awaited); `@starting-style` for things entering;
  motion path for a mark travelling along an edge; same-document view transitions for a change of view, behind a
  feature test (`if (document.startViewTransition)`) with an instant swap as the fallback. Treat as enhancement only:
  `interpolate-size`, scoped view transitions, cross-document transitions (the app is one document), scroll-driven
  animations (the app is not a scrolling article).
- **View transitions fit view changes, not the canvas.** A view transition snapshots the old state and cross-fades or
  morphs named elements; while it runs the page under it does not respond, and only one runs at a time per document
  ([BK]). That suits month to day, or entering a flow. Changes inside the SVG canvas (a card's state, a path lighting
  up) are better as CSS or Web Animations on the elements themselves.
- **Interaction to Next Paint is a limit on the first frame, not on the animation.** The measure runs from the input
  to the next paint; an animation that starts within that frame costs it nothing, and heavy work before the first
  frame does. With the engine in a worker, the rule for this tool is: paint the feedback first, then start the run.
- **Motion and the regression.** A scripted animation driven by short timers or animation frames keeps the tour
  waiting until it ends, or is ignored as a loop; a CSS animation changes no DOM and may be mid-flight when a stop
  reads a position. Two ways to keep "no stop waits a fixed time" true: run the regression with reduced motion
  emulated (and make reduced motion a first-class, tested state), or have the page count `document.getAnimations()`
  among what it has started and not finished.

### Gaps

**Not verified in this session**

- No support table (MDN, caniuse, Baseline) was retrieved, and none could be read locally. An attempt to read MDN's
  compatibility data from the package registry was refused by the session's permission system, so nothing was
  downloaded.
- Everything shipped after June 2026 is unknown here, including whether Firefox now ships scroll-driven animations and
  cross-document view transitions, whether Safari ships `interpolate-size`, and whether scoped view transitions
  shipped anywhere.

**Recalled from background knowledge [BK]: leads to check, not findings**

| Technique | Recalled support (engine, first version, date) | Confidence | check: |
|---|---|---|---|
| View Transitions, same document (`document.startViewTransition`, `view-transition-name`, the `::view-transition-*` pseudo-elements) | Chrome and Edge 111 (March 2023); Safari 18.0 (September 2024); Firefox 144 (October 2025). All three engines, so Baseline "newly available" from October 2025 | high for Chrome and Safari; medium-high for Firefox | MDN, View Transition API; `webstatus.dev` |
| `view-transition-class`; transition types (`types`, `:active-view-transition-type()`) | Chrome 125 (May 2024); Safari 18.2 (December 2024); Firefox 144 for the class, types later or pending | medium | MDN |
| `view-transition-name: match-element` | Chrome 137 (2025); Safari 18.4 (2025) | medium | MDN |
| View Transitions, cross-document (`@view-transition { navigation: auto }`, `pageswap`, `pagereveal`) | Chrome and Edge 126 (June 2024); Safari 18.2 (December 2024); Firefox not shipped as of June 2026; named an Interop 2026 focus area | medium-high; Firefox and Interop medium | MDN; the Interop 2026 dashboard |
| Scoped view transitions (`element.startViewTransition`) | Chrome only, behind a flag from about version 140 (2025); shipping status unknown | low | `developer.chrome.com` |
| Scroll-driven animations (`animation-timeline: scroll()` and `view()`, `animation-range`, `ScrollTimeline`, `ViewTimeline`) | Chrome and Edge 115 (July 2023); Safari 26.0 (September 2025); Firefox behind a preference as of June 2026; named an Interop 2026 focus area | high for Chrome and Safari; medium for Firefox | MDN; caniuse |
| Web Animations API (`element.animate`, `Animation`) | Chrome 36 (2014), Firefox 48 (2016), Safari 13.1 (March 2020); `getAnimations()`, `finished`, `persist()`, `commitStyles()` and composite modes in all three by 2020 | high | MDN |
| `@starting-style` and `transition-behavior: allow-discrete` | Chrome and Edge 117 (September 2023); Safari 17.5 and 17.4 (2024); Firefox 129 (August 2024). Baseline "newly available" August 2024, so "widely available" about February 2027. Firefox had a limitation on transitioning from `display: none`; `overlay` (keeping a dialog or popover in the top layer while it leaves) is Chromium only | high; the Firefox limitation medium | MDN |
| `interpolate-size: allow-keywords` and `calc-size()` | Chrome and Edge 129 (September 2024) only, as of June 2026 | high as of June 2026 | MDN; caniuse |
| Fallbacks for animating height to `auto` | `grid-template-rows: 0fr` to `1fr` (every engine); `::details-content` (Chrome 131, Safari 18.4, Firefox 143) | medium | MDN |
| CSS motion path (`offset-path: path()`, `offset-distance`, `offset-rotate`) | Chrome 55 (2016), Firefox 72 (2020), Safari 16.0 (2022); shapes, `ray()` and `offset-position` in Chrome 116, Firefox 122, Safari 17 | medium-high | MDN |
| `linear()` easing (springs and bounces as a CSS easing) | Chrome 113, Firefox 112, Safari 17.2; Baseline December 2023 | high | MDN |
| `@property` (typed custom properties, so a number or an angle can be animated) | Chrome 85, Safari 16.4, Firefox 128; Baseline July 2024 | high | MDN |
| Individual transform properties (`translate`, `rotate`, `scale`) | Chrome 104, Firefox 72, Safari 14.1; Baseline 2022 | high | MDN |
| `sibling-index()` (a stagger delay in CSS without a custom property per item) | Chrome 138 (2025); others unknown | low-medium | MDN |
| SVG: SMIL (`<animate>`, `<animateTransform>`, `<animateMotion>`, `<set>`) | Every current engine. Chrome announced an intent to deprecate in 2015 and suspended it in 2016 | high | MDN, SVG animation with SMIL |
| SVG: CSS on SVG elements | `transform` (with `transform-box: fill-box`), `opacity`, `fill`, `stroke`, `stroke-dashoffset` everywhere; geometry as CSS properties (`cx`, `r`, `x`, `d: path()`) uneven across engines | medium | MDN; test in Safari |
| `prefers-reduced-motion` | Safari 10.1 (2017), Firefox 63 (2018), Chrome 74 (2019), Edge 79 (2020) | high | MDN |
| Interaction to Next Paint | A Core Web Vital since 12 March 2024. At the 75th percentile: good at 200 ms or less, poor above 500 ms. The Event Timing fields it needs: Chrome 96; Firefox and Safari added them in late 2025 | high for the thresholds; medium for Firefox and Safari | `web.dev/articles/inp` |
| Long Animation Frames API | Chrome 123 (March 2024) only | high | `developer.chrome.com` |
| `Node.moveBefore()` (move an element without restarting its animations) | Chrome 133 (February 2025); Firefox 144 | medium | MDN |

- [BK] **The compositor rule.** Animations of `transform` and `opacity` (and, in Chromium, `filter`) can run on the
  compositor thread and stay smooth while script is busy. `color`, `background-color`, `box-shadow`, `fill`, `stroke`
  and `stroke-dashoffset` repaint every frame. `width`, `height`, `top`, `left`, `margin`, `padding`, `font-size`,
  grid tracks and SVG geometry (`x`, `y`, `r`, `d`) re-run layout every frame. `will-change: transform` promotes a
  layer at a cost in memory. check: `web.dev/articles/animations-guide`; `web.dev/articles/animations-overview`;
  Lighthouse's "Avoid non-composited animations".
- [BK] **Inner SVG elements are the uncertain case.** Whether a transform on a `<g>` inside an `<svg>` is composited
  differs by engine (Chromium has composited them since about 2021; WebKit's SVG painting has long been on the main
  thread). An HTML element laid over the SVG is the dependable way to get a compositor animation. Whether
  `view-transition-name` works on inner SVG elements was not known. Test both in Safari.
- [BK] **Frame budgets.** 16.7 ms a frame at 60 Hz, 8.3 ms at 120 Hz. The RAIL model: respond to input within 100 ms,
  produce an animation frame in about 10 ms of script, work in idle chunks of 50 ms. check: `web.dev/articles/rail`.
- [BK] **FLIP** (Paul Lewis, 2015): First (measure where it is), Last (apply the change, measure where it ends),
  Invert (transform it back to where it was), Play (animate the transform to nothing). All the measuring is done
  before the first frame, and only `transform` and `opacity` animate. The View Transitions API is this done by the
  browser on snapshots. check: `aerotwist.com/blog/flip-your-animations/`.
- [BK] **View transition defaults and limits.** The default is a cross-fade of the whole page over 250 ms; named
  elements animate in position and size; the page beneath does not take input while it runs; starting a second
  transition on the document skips the first; reduced motion is not applied automatically and has to be written.
  check: `developer.chrome.com/docs/web-platform/view-transitions`.

## 8. Accessibility

### Takeaway

The retrieved guidance says motion must be optional, must never be the only carrier of information, and is most
troublesome at the edge of vision. The three WCAG criteria the brief names were not searched; their wording below is
recalled, and it gives three checkable rules: anything that starts by itself and moves for more than five seconds
needs a way to stop it, nothing flashes more than three times a second, and movement triggered by interaction can be
switched off, with a fade or an instant change (which WCAG does not count as motion) in its place.

### Cited Findings

- "Make motion optional. Not everyone can or wants to experience the motion in your app or game, so it's essential to
  avoid using it as the only way to communicate important information." [S] — [Apple HIG,
  Motion](https://developer.apple.com/design/human-interface-guidelines/motion)
- Gratuitous or excessive animation "may make them feel disconnected or physically uncomfortable"; peripheral motion
  "can even cause discomfort". [S] — [Apple HIG,
  Motion](https://developer.apple.com/design/human-interface-guidelines/motion)
- Peripheral vision detects motion, so any motion distracts, "meaningful or not". [S] — [NN/g, The Role of Animation
  and Motion in UX](https://www.nngroup.com/articles/animation-purpose-ux/)
- A change announced only by something that appears and fades needs "a persistent indicator of the change". [S1] —
  [Interaction Design Foundation](https://ixdf.org/literature/article/perceptual-issues-in-dynamic-interfaces)
- This repository's earlier review took WCAG 2.2 AA as the bar, with reduced motion among its requirements, and found
  the app's keyboard and screen-reader foundations sound (five axe-core issues on seven views, none about motion).
  [R] — `docs/research/ux-deep-dive.md`, citing [What's new in WCAG
  2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/) and [web.dev, motion and
  accessibility](https://web.dev/learn/accessibility/motion)
- The app already honours the setting where it moves: 12 `prefers-reduced-motion` media queries (one written the other
  way round, granting a transition only under `no-preference`), script checks before smooth scrolling and before
  replaying an animation, a flash that becomes a static outline, and waits set to zero in the isolation-forest
  playback, whose status is an `aria-live` region. [L] — `src/app/page.html` (lines 176, 425, 969, 1128, 1482, 2151);
  `src/app/datamodel/explorer.css` (lines 435, 454, 467, 631, 693, 1501); `src/app/datamodel/explorer.js`;
  `src/app/main.ts` (lines 5286–5294, 18358)

### Inferences

- **What the reduced version should be.** Not "nothing happens", which can hide a change of state, but the same
  change without travel: a slide, zoom or path-draw becomes a short fade or an instant change; colour and opacity
  changes stay; loops stop; a replay becomes a stepper of still frames; smooth scrolling becomes a jump. The app's
  flash-to-outline rule is the pattern to copy.
- **Three rules that can be tested.** (1) No animation that starts without the person asking runs beyond five seconds
  beside other content unless there is a control to pause, stop or hide it; a progress indicator for a ten-second run
  is covered only if it is the indicator of that run and not decoration around it. (2) Nothing pulses or flashes more
  than three times a second; a pulse of once a second or slower is safe on frequency. (3) Every movement triggered by
  interaction has a path with `prefers-reduced-motion: reduce` that conveys the same thing.
- **Never motion alone**, as ADR 0028 already says of colour: each animated change of state also changes a word, a
  glyph or a mark that stays, and is announced where it matters (the app's `aria-live` status on the playback is the
  precedent).
- **An in-app switch is worth having as well as the system setting.** WCAG 2.2.2 asks for a mechanism on the page, and
  many people do not know their system has the setting; the app already keeps one presentation choice in the browser
  with a query-string form (*Plain words*, `?plain`), which is a pattern a "still" mode could follow.

### Gaps

**Not verified in this session**

- WCAG 2.2 and its Understanding documents were not searched or opened. Nothing on vestibular disorders, or on
  attention and distraction as an accessibility matter, was retrieved beyond the Apple and NN/g lines above.

**Recalled from background knowledge [BK]: leads to check, not findings**

- [BK] **SC 2.2.2 Pause, Stop, Hide (Level A)**, as recalled: "For any moving, blinking or scrolling information that
  (1) starts automatically, (2) lasts more than five seconds, and (3) is presented in parallel with other content,
  there is a mechanism for the user to pause, stop, or hide it unless the movement, blinking, or scrolling is part of
  an activity where it is essential." A second clause covers auto-updating information (pause, stop, hide, or control
  the frequency). A note allows an animation during loading when no one can interact meanwhile and its absence would
  suggest the content had frozen. check: `w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html`.
- [BK] **SC 2.3.1 Three Flashes or Below Threshold (Level A)**, as recalled: "Web pages do not contain anything that
  flashes more than three times in any one second period, or the flash is below the general flash and red flash
  thresholds." The thresholds concern large, bright or saturated-red flashes (a pair of opposing luminance changes of
  10% or more over more than about a quarter of a 10-degree field of view). check:
  `w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html`.
- [BK] **SC 2.3.3 Animation from Interactions (Level AAA)**, as recalled: "Motion animation triggered by interaction
  can be disabled, unless the animation is essential to the functionality or the information being conveyed." Its
  definition of motion animation is the addition of steps between conditions to create the illusion of movement or a
  smooth transition, and it says "Motion animation does not include changes of color, blurring, or opacity". That
  definition is why a cross-fade is an acceptable reduced version. Technique C39 is the `prefers-reduced-motion`
  query. check: `w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html`; `w3.org/WAI/WCAG22/Techniques/css/C39`.
- [BK] **Vestibular disorders.** Movement across a large part of the screen, parallax, zooming and spinning can bring
  on dizziness, nausea and headache in people with vestibular disorders. A much-quoted figure is that about 35% of
  adults in the United States aged 40 and over have had some vestibular dysfunction (Agrawal et al., 2009, from
  2001–2004 survey data). Val Head's "Designing Safer Web Animation for Motion Sensitivity" (A List Apart, 2015) names
  the triggers: the relative size of the movement, mismatched directions and speeds, and the distance covered. check:
  `alistapart.com/article/designing-safer-web-animation-for-motion-sensitivity/`; `web.dev/articles/prefers-reduced-motion`.
- [BK] **Reduce, don't remove.** `prefers-reduced-motion: reduce` follows the system setting (Reduce motion on macOS
  and iOS, animation effects off on Windows, Remove animations on Android). Guidance from web.dev and from Apple's own
  behaviour (cross-fades in place of slides when Reduce Motion is on) is to keep fades and colour changes and drop
  travel. SMIL, canvas and scripted animation do not follow the query unless written to.
- [BK] **Status without motion.** SC 4.1.3 Status Messages (Level AA) asks that a change of status be announced to
  assistive technology without moving focus (`role="status"`, `aria-live`), which is the non-visual twin of an
  animated state change.
- [BK] **Attention.** W3C's guidance for cognitive accessibility ("Making Content Usable for People with Cognitive and
  Learning Disabilities", 2021) asks to limit interruptions and to let people remove distractions. Not checked.

## 9. Anti-patterns

### Takeaway

The failures the sources name are few and consistent: motion that carries no information, motion on what is done
often, motion that is too long or does several things at once, motion that loops at the edge of vision, and motion
used as the only way to show time or to say that something changed. Each can be stated as a check.

### Cited Findings

- **Decoration.** "Don't add motion for the sake of adding motion. Gratuitous or excessive animation can distract
  people." [S] — [Apple HIG, Motion](https://developer.apple.com/design/human-interface-guidelines/motion). Motion is
  for feedback, "not for delight". [S] — [NN/g](https://www.nngroup.com/articles/animation-purpose-ux/). In learning,
  the benefit belongs to animation that represents the content, not to animation that decorates. [S] — [Höffler and
  Leutner, 2007](https://www.leibniz-ipn.de/en/research/publications/instructional-animation-versus-static-pictures-a-meta-analysis)
- **Motion on frequent actions.** "Avoid adding motion to interactions that occur frequently"; do not make people wait
  through it each time. [S] — [Apple HIG, Motion](https://developer.apple.com/design/human-interface-guidelines/motion)
- **Too long.** Interface animation belongs between 100 and 500 ms. [S] — [NN/g, animation
  duration](https://www.nngroup.com/articles/animation-duration/). Atlassian's range ends at 400 ms. [S] — [Atlassian,
  motion](https://atlassian.design/foundations/motion). Transitions should not be so slow that people feel they are
  waiting. [S1] — [Material 2, easing](https://m2.material.io/go/design-easing). Excess motion "delays" people getting
  to the content and can be mistaken for advertising. [S2] — [a summary of NN/g's
  guidance](https://blennd.com/motion-design-ux-best-practices/)
- **Too fast or too complex to perceive.** Animations are "often too complex or too fast to be accurately perceived".
  [S] — [Tversky et al., 2002](https://hci.stanford.edu/courses/cs448b/papers/Tversky_AnimationFacilitate_IJHCS02.pdf).
  Complicated transforms with unpredictable results should be avoided; split them into stages. [S] — [Heer and
  Robertson, 2007](https://idl.cs.washington.edu/files/2007-AnimatedTransitions-InfoVis.pdf)
- **Everything at once.** Change blindness strikes when one thing appears while other areas change; "Make one change
  at a time". [S][R] — [NN/g, Change Blindness
  definition](https://www.nngroup.com/articles/change-blindness-definition/)
- **Staggering what must be followed.** It has "a negligible, or even negative, impact" on tracking. [S] — [Chevalier
  et al., 2014](https://hal.inrae.fr/CRISTAL-MINT/hal-01054408v1)
- **Motion in the periphery.** It distracts and can cause discomfort. [S] — [Apple HIG,
  Motion](https://developer.apple.com/design/human-interface-guidelines/motion);
  [NN/g](https://www.nngroup.com/articles/animation-purpose-ux/); [S1] [Bartram et al.,
  2003](https://www.interruptions.net/literature/Bartram-IJHCS03.pdf)
- **Motion as the only carrier.** "Avoid using it as the only way to communicate important information." [S] — [Apple
  HIG, Motion](https://developer.apple.com/design/human-interface-guidelines/motion). A message that fades needs a
  persistent indicator. [S1] — [Interaction Design
  Foundation](https://ixdf.org/literature/article/perceptual-issues-in-dynamic-interfaces)
- **A blank or flicker between two states.** It hides the change it was meant to show. [S1] — [vision science
  methods survey](https://arxiv.org/pdf/2009.06855); [thesis](https://core.ac.uk/download/210609557.pdf)
- **Playback as the tool for analysis.** Slower than static views over many steps, with more errors in presentation.
  [S] — [Robertson et al., 2008](https://faculty.cc.gatech.edu/~stasko/papers/infovis08-anim.pdf); [Brehmer et al.,
  2020](https://arxiv.org/pdf/1907.03919); [Archambault et al., 2011](https://pubmed.ncbi.nlm.nih.gov/20498503/)
- **Linear movement.** It reads as awkward beside eased movement. [S] — [NN/g, animation
  duration](https://www.nngroup.com/articles/animation-duration/)
- **A bare slider for time.** Use one only where the range matters more than precision, and never as the only way.
  [R] — [USWDS, range slider](https://designsystem.digital.gov/components/range-slider/)

### Inferences

- **A checklist that can be held by review or by test.**
  1. Every animation names its purpose from section 3's list; "decoration" is not on it.
  2. Nothing on an action done many times a session (opening a day, switching a tab, opening a card's panel, moving by
     keyboard, the search palette) exceeds about 150 ms, and none of it delays the content.
  3. Nothing in the interface's chrome exceeds about 400 to 500 ms; only a data graphic whose marks must be followed
     may take up to about 1 s, and it can be skipped.
  4. One kind of change at a time; what does not change is still or dimmed.
  5. Things that change for one reason move together; no stagger on what the eye must follow.
  6. Nothing loops outside the element that is at work, and nothing loops once the work is done.
  7. Nothing that starts by itself moves for more than 5 s without a control to stop it; nothing flashes more than 3
     times a second ([BK], section 8).
  8. Every animated change of state leaves a mark that stays, and a word.
  9. No blank frame between the before and the after.
  10. Durations and easings come from a short scale (four durations and three curves cover section 2's uses), held by
      a test as sizes and colours are.
  11. Only `transform` and `opacity` animate on anything large or numerous ([BK], section 7); dash animation is for a
      few short paths, once.
  12. Every movement has a reduced-motion form that says the same thing, and that form is what the browser regression
      exercises.
- **Where motion would explain, and where it would only decorate, in this tool.** Explains: real progress during a
  ten-second run; a card's change of state in place; the path from a stopped file to what waits because of it, drawn
  once on request; a stepped replay of the day's five events; a flip between two days or two versions; a short
  continuity transition from a month's cell to its day and back. Decorates: dashes running along every edge;
  entrances for cards, rows and calendar cells each time a view opens; staggered lists; a month that plays itself;
  anything that greets the reader on load.
- **Two things the app already has are the cases to judge first** ([L], sections 4 and 5). The Data model map's
  opening choreography (nodes in with a delay each, then links, then labels) is an entrance: whether it replays on
  every visit was not checked, and item 2 of the checklist applies if it does. The decision view's pictures, which
  act out each choice once and on request, are the on-demand explanation the evidence supports; their bars arrive 90
  ms apart, which is a stagger used for order, not for tracking.

### Gaps

**Not verified in this session**

- "Motion that blocks input" has no retrieved source; it follows from the frequency and duration findings and from
  the recalled behaviour of view transitions.
- No source was retrieved for a number of "how many things may move at once"; the recalled limit of about four
  tracked objects (section 1) is the nearest.

**Recalled from background knowledge [BK]: leads to check, not findings**

- [BK] Interruptibility: an animation should be able to reverse or retarget from where it is when the person acts
  again; CSS transitions do this by default, keyframe animations do not. A long transition that cannot be interrupted
  is the commonest form of "blocks input". Named in Apple's WWDC 2018 session "Designing Fluid Interfaces" and in the
  practitioner guidelines of section 3.
- [BK] `transition: all` animates properties nobody meant to animate, and a theme switch should not trigger
  transitions (both from Rauno Freiberg's guidelines).
- [BK] Hover animations on touch screens, where hover sticks: gate them with `@media (hover: hover) and (pointer:
  fine)` (Emil Kowalski).
- [folklore] "The twelve principles of animation" (Disney's, by way of Chang and Ungar, UIST 1993) are often applied
  to interfaces wholesale; the one with controlled evidence here is slow-in/slow-out, and the experiment credits
  predictability for the eye, not charm. Squash, stretch, anticipation and overshoot have no retrieved evidence for a
  working tool.
