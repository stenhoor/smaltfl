# Communicating data pipeline and data product status to leadership: research notes (2026-11-29)

How these notes were gathered, and their limits:

- **Search results only.** Page fetching is blocked in this environment, so every finding below is the search tool's summary of result pages, not a page that was opened. Words in quotation marks are as the search summary gave them and may be paraphrases: check the page before quoting it.
- **32 searches ran; 10 more were refused.** The session's shared web-search budget ran out before the last batch. Not searched at all: Tableau Pulse, Power BI smart narratives, AI incident summaries, evidence on trust in machine-written summaries, the wording of uncertainty, explaining lineage, schema drift and medallion layers to non-technical readers, Google's postmortem template, Amazon's weekly business review, data-incident postmortems. Key questions 8, 9 and 11 are therefore thin. Each says so under Gaps, gives what I know from background knowledge marked as such, and lists the queries to run when the budget allows.
- **Marks on each claim.** *(one result)*: it rests on a single search result page. *(several results)*: two or more result pages agree. *(earlier notes)*: carried from this repository's earlier research (`docs/research/ui-month-overview.md`, 2026-11-16, and `docs/research/ui-news-models-remedies.md`, 2026-11-11), which read the source as a search extract; not searched again here. *(background)*: my own background knowledge, not returned by any search in this session; such claims appear only under Gaps and must be verified before anything is built on them.
- **Where the search summary did not say which result page a sentence came from**, the most likely page is cited and the claim says so.
- **Dates** are given where the search result showed one or the citation carries one; "undated" means the result showed none. Product documentation pages are the current versions as of November 2026.

## 1. Communication frameworks and their evidence or pedigree: BLUF, Minto's Pyramid Principle and SCQA, SBAR, executive summaries, "answer first"; how long a status update should be; what leaders say they want

### Takeaway
Every named framework gives the same instruction: the answer or the ask first, the support after it, detail only on request. Their authority is institutional (a US Army regulation, McKinsey practice, a Navy briefing habit taken into hospitals), not experimental: SBAR is the only one with a systematic review, and that found moderate evidence at best. No search result gave an evidence-based length for a status update, and no survey of what leaders want from data status reports was found.

### Cited Findings

**BLUF (bottom line up front)**

- US Army Regulation 25-50 sets it as a writing standard: "Army writing will be concise, organized, and to the point. Two essential requirements include putting the main point at the beginning of the correspondence (bottom line up front) and using the active voice." — [AR 25-50, copy dated 17 May 2013](https://corpslakes.erdc.dren.mil/employees/pdfs/AR25-50.pdf) *(several results)*
- The phrase is traced to AR 25-50's section on the Army writing style (chapter 1, section IV, "Standards for Army writing", paragraph b, per one commentary). Wikipedia cites a 2020 Army Publishing Directorate edition, so the paragraph number may have moved. — [Wikipedia, BLUF (communication)](https://en.wikipedia.org/wiki/BLUF_(communication)); [Ström-Awn, undated](https://mattstromawn.com/writing/bluf/) *(one result for the paragraph's location)*
- The regulation's reason, quoted second-hand: the greatest weakness in ineffective writing is that it "doesn't quickly transmit a focused message". — [Wikipedia, BLUF (communication)](https://en.wikipedia.org/wiki/BLUF_(communication)) *(one result, second-hand; the summary did not say which page quotes it)*
- Guides to the Army memo put "your recommendation, conclusion, or request" in the first or second paragraph. — [BulletForge, undated](https://bulletforge.co/academy/memos-that-hold-up/); [FedLaws, undated](https://fedlaws.org/how-to-write-an-army-memo-ar-25-50-format-headings-and-signature/) *(one result; practitioner guides, and the summary did not say which of them)*

**Minto's Pyramid Principle and SCQA**

- The structure is top-down: the "governing thought" at the apex is a direct answer to the reader's question, stated up front, and everything beneath supports it. — [ThinkInsights, undated](https://thinkinsights.net/strategy/pyramid-principle); [MyFramework, undated](https://www.myframework.net/pyramid-principle) *(several results, all secondary)*
- SCQA (situation, complication, question, answer) is the introduction that sets up the answer. Minto's own materials call it SCQ, the answer being the top of the pyramid: the "A" is a common addition, not her label. — [RoadToOffer, 2026](https://www.roadtooffer.com/blog/scqa-framework) *(one result, secondary)*
- Grouping: the supporting groups should not overlap and should leave no obvious gap (the MECE test); ideas in one group must be "logically the same, and in logical order"; a group argues deductively (premise, premise, conclusion) or inductively. — [The Strategy Toolkit, undated](https://thebastrategytoolkit.com/frameworks/pyramid-principle/); [StrategyCase, 2026](https://strategycase.com/the-pyramid-principle-case-interview/) *(several results, secondary)*
- The "rule of three" is a convention, not a rule: one source says two to four grouped arguments beneath the answer, another three or four. — [The Strategy Toolkit, undated](https://thebastrategytoolkit.com/frameworks/pyramid-principle/); [RoadToOffer, 2026](https://www.roadtooffer.com/blog/pyramid-principle) *(several results; folklore as a fixed number)*
- A criticism: the cognitive claims behind the method are "asserted rather than tested", with little direct evidence that pyramid-structured documents do better than others. — [DeepRead book summary, undated](https://deepread.com/the-pyramid-principle/) *(one result; the summary did not say which page)*
- None of the results was Minto's book itself (*The Pyramid Principle*), which is the primary source. — [Wikipedia, Barbara Minto](https://en.wikipedia.org/wiki/Barbara_Minto)

**SBAR (situation, background, assessment, recommendation)**

- IHI credits Michael Leonard, MD, then Physician Leader for Patient Safety, with Doug Bonacum and Suzanne Graham at Kaiser Permanente of Colorado. — [IHI, SBAR Tool, undated](https://www.ihi.org/library/tools/sbar-tool-situation-background-assessment-recommendation) *(several results agree on the three names)*
- It came from the US Navy: "first used in the Navy" and later at Kaiser Permanente in Colorado (Boston Globe, 17 Feb 2009). Bonacum had about eight years in the submarine force and modelled the protocol on briefings in which a junior states an assessment and a recommendation and the senior accepts or changes it. — [Boston Globe, 2009](https://archive.boston.com/jobs/healthcare/oncall/articles/2009/02/17/perspective/?page=full); [Proto Magazine, undated](https://protomag.com/policy/borrowing-from-the-best/); [Clinical Sim glossary, undated](https://clinicalsim.ai/glossary/sbar) *(several results)*
- Its date is unsettled: one source says Leonard and colleagues introduced it at Kaiser in 2002; a guide cites Leonard, Graham and Bonacum in *Quality and Safety in Health Care* 2004;13(Suppl 1):i85–i90. A military origin in "the 1940s" appears only in weaker pages. — [CASRAI guide, undated](https://casrai.org/guides/sbar-communication-tool); [ThinkInsights, undated](https://thinkinsights.net/consulting/sbar-model) *(sources conflict)*
- It spread once IHI published it as a tool, and AHRQ took it into TeamSTEPPS. — [EBSCO research starter, undated](https://www.ebsco.com/research-starters/health-and-medicine/situation-background-assessment-recommendation-sbar/) *(one result; the summary did not say which page)*
- The evidence: Müller et al., BMJ Open 2018;8:e022202, a systematic review, found "moderate evidence for improved patient safety through SBAR implementation, especially when used to structure communication over the phone", and "a lack of high-quality research on this widely used communication tool". — [Müller et al., 2018](https://boris-portal.unibe.ch/entities/publication/2fee0a6f-849b-4b4c-9382-bd13c07593c6) *(several result pages of the one paper)*
- A secondary account of the same review: 8 of 26 outcomes improved significantly, and only one randomised trial gave strong evidence. — [PRIME PubMed record](https://www.unboundmedicine.com/medline/citation/30139905/Impact_of_the_communication_and_patient_hand_off_tool_SBAR_on_patient_safety:_a_systematic_review_) *(one result, secondary: check the paper)*
- A later AHRQ review rates it lower: two systematic reviews and two new studies, one a randomised trial, "provided low-certainty evidence for SBAR improving clinical outcomes". — [AHRQ, Making Healthcare Safer IV, NCBI Bookshelf NBK613742, undated in the result](https://www.ncbi.nlm.nih.gov/books/NBK613742/) *(one result)*

**Presenting to executives, "answer first"**

- Duarte: prepare as if the slot had been cut to five minutes; open with the findings, conclusions, recommendations and call to action; say up front how the time will be spent; keep the detail in an appendix opened only when asked. — [Duarte, undated](https://www.duarte.com/blog/how-to-effectively-present-to-senior-executives/) *(one result; the most authoritative page in that search)*
- Harvard Business Review's advice (Grant Harris, from briefing US presidents and senior government leaders) is reported second-hand as "lead with the recommendation". The article itself was not among the results. — [Confidence Playbook, undated](https://www.confidenceplaybook.org/blog/how-to-present-to-c-suite-executives-8-key-rules) *(one result, second-hand; the summary did not say which blog)*
- Practitioner advice in the same results: state the recommendation in the first 30 seconds; conclusion first, supporting logic second, detailed data third; anticipate objections; close on a specific next step, not a recap. — [Deckary, undated](https://deckary.com/blog/how-to-present-to-executives); [Benjamin Ball, undated](https://benjaminball.com/blog/presenting-to-executives-expert-advice/) *(several results, opinion; the summary did not map each point to a page)*
- A figure repeated on blogs, "70% of executive presentations are a waste of time", attributed to HBR, could not be verified in the results. Treat it as folklore. — [one of the practitioner blogs in the results, perhaps Moxie Institute, undated](https://www.moxieinstitute.com/10-tips-for-impressive-presentations-to-senior-leadership-and-executives/) *(one result; the summary did not say which blog; unverified, do not cite)*
- Google's incident guidance asks that updates be "consistent and with an appropriate level of detail for the reader", and ties that to trust. — [Google SRE, Incident Management Guide, undated](https://sre.google/resources/practices-and-processes/incident-management-guide/) *(one result)*

**What leaders do with what they are given**

- HIMSS Analytics survey of 110 senior healthcare leaders (2019, sponsored by a BI vendor): about two-thirds of organisations have an executive dashboard, only about a third of those use it daily, and 23.9% use data at executive level daily; 58.6% use the dashboard only for departmental or single-hospital decisions. — [Healthcare IT News, 2019](https://healthcareitnews.com/node/543016); [Dimensional Insight, 4 Mar 2019](https://www.dimins.com/blog/2019/03/04/survey-use-executive-dashboard/) *(several results, one survey with a commercial sponsor)*
- A survey of IT executives: 42% of executives regularly use what their BI systems offer. — [eWeek, undated](https://www.eweek.com/de/enterprise-apps/are-your-bi-systems-making-you-smarter/) *(one result)*
- A BI vendor says analytics adoption has "stagnated at around 30%"; promotional and unsourced. — [ThoughtSpot, undated](https://www.thoughtspot.com/blog/day-dashboard-died) *(one result; vendor claim)*

### Inferences
- The frameworks differ in where the recommendation sits. BLUF and Minto put it first; SBAR puts it last. For a leader's glance, open with one answer line (the verdict and the ask) and give the SBAR parts as its support. A check anyone can run: does the first sentence, read alone, say whether the data can be trusted today and whether the reader has to do anything?
- A checkable shape for a written update, assembled from the sources: the bottom line in the first sentence; the recommendation, conclusion or request no later than the second paragraph; two to four supporting points that don't overlap; detail behind a link or in an appendix.
- A checkable shape for answering "what about X?" in a meeting or a chat: the answer in the first sentence; the one or two facts it rests on; what it means for the person asking; what happens next and when. Detail is offered, not delivered.
- Duarte's five-minute rule argues for a share-out that survives being cut short: one screen whose top line is the whole message.
- SBAR's pedigree supports a fixed order for handing over a problem. It does not support a claim that the order is proven to improve outcomes: "widely used, moderately supported" is the honest wording.
- Low daily use of executive dashboards (a quarter of organisations, in one sponsored survey) suggests a leader is reached more reliably by an update sent to them than by a screen they have to open. This is an inference from old and narrow survey data.

### Gaps
- **Length.** No result gave an evidence-based word count or reading time for a status update or an executive summary. The rules in circulation ("one page", "five to ten per cent of the document") are conventions and were not searched.
- **What leaders say they want from data status reports**: no survey found.
- **HBR's own text** was not retrieved. *(background)*: Kabir Sehgal, "How to Write Email with Military Precision", HBR, November 2016, describes BLUF, subject-line keywords in capitals (ACTION, SIGN, INFO, DECISION, REQUEST, COORD) and short messages. Verify before citing.
- **AR 25-50's standard** that writing be "understood in a single rapid reading" *(background; the same section as the BLUF sentence, not in the search summary)*.
- **Minto's own rules** *(background)*: ideas at any level summarise the ideas grouped below them; ideas in a group are of the same kind; they are in a logical order; and each statement raises a question in the reader's mind that the level below answers. She developed the method at McKinsey in the 1960s and 1970s. Verify in the book.
- **Amazon's narrative memo** *(background)*: senior meetings replaced slides with a written narrative of up to six pages, read in silence at the start of the meeting (Bryar and Carr, *Working Backwards*, 2021). Not searched.
- **Reading on screens** *(background for the numbers; earlier notes cite [NN/g, inverted pyramid](https://www.nngroup.com/articles/inverted-pyramid/))*: NN/g's studies report that most people scan (79% in the 1997 study) and read about a fifth of a page's words on an average visit (2008). GOV.UK's content guidance treats sentences over 25 words as hard to read. Verify before citing.
- Queries to run: `HBR "How to Write Email with Military Precision"`, `Grant Harris HBR brief senior leaders`, `executive summary length guidance`, `NN/g how little do users read`.

## 2. The questions a leader asks about data, and how the best tools answer each on screen: can I trust it today, what is affected and who, why did it happen, what are we doing and when is it fixed, is it getting better over time

### Takeaway
Tools answer the five questions with five recurring parts: one current status in a small fixed vocabulary; a list of named components (or data products), each with its state; an incident entry whose updates move through fixed phases; a strip of days per component with a percentage; and a trust mark shown where the data is read (a badge or tile on the dashboard itself).

### Cited Findings

**Can I trust it today?**

- Statuspage gives every component one of five statuses (Operational, Degraded Performance, Partial Outage, Major Outage, Under Maintenance); component statuses feed the page's top-level status and an incident's impact. — [Atlassian, Show service status with components](https://support.atlassian.com/statuspage/docs/show-service-status-with-components/); [Atlassian, Top-level status and incident impact calculations](https://support.atlassian.com/statuspage/docs/top-level-status-and-incident-impact-calculations/) *(several results, vendor documentation)*
- dbt's data health tile puts the answer inside the dashboard a leader already reads: an embedded tile (an iFrame or URL, shown in the docs for Omni, Power BI, Tableau and Sigma) saying failure, pass or stale. Freshness fails when upstream sources are stale; quality fails when dbt tests fail. — [dbt docs, Data health tile](https://docs.getdbt.com/docs/explore/data-tile) *(several result pages of the same documentation)*
- dbt's catalog gives models, sources and exposures one of four health signals: Healthy, Caution, Degraded, Unknown. — [dbt docs, Data health signals](https://docs.getdbt.com/docs/explore/data-health-signals) *(one result)*
- Tableau shows a green badge or check mark on a certified data source, with the certifier's note on click or hover, and ranks certified sources higher in search. — [Tableau help, Use Certification to Help Users Find Trusted Data](https://help.tableau.com/current/online/en-us/datasource_certified.htm) *(several result pages of the same documentation)*
- Tableau's data quality warnings are the opposite mark: Warning, Deprecated, Stale data, Under maintenance, plus custom labels since Tableau Cloud June 2023. High-visibility warnings are yellow or orange and notify anyone who opens a view that depends on the source; standard ones are blue. A warning can be set automatically when an extract refresh or flow run fails and removed after a later success. — [Tableau help, Set a Data Quality Warning](https://help.tableau.com/current/online/en-us/dm_dqw.htm); [Tableau blog, 14 Apr 2021](https://www.tableau.com/blog/new-tableau-catalog-improved-search-and-monitoring-data-quality-warnings) *(several results)*
- Databricks shows health indicators on schema and table overview pages once data quality monitoring is on (it checks freshness and completeness), and certified or deprecated system tags beside object names. — [Databricks docs, anomaly detection](https://docs.databricks.com/aws/en/data-governance/unity-catalog/data-quality-monitoring/anomaly-detection/); [Databricks docs, Flag data as certified or deprecated](https://docs.databricks.com/aws/en/data-governance/unity-catalog/certify-deprecate-data) *(several results; one copy marks certification as Beta)*
- Microsoft Fabric and Power BI have three endorsement badges: Promoted (the creator thinks it ready to share), Certified (only people an administrator names can certify) and Master data (the organisation's single source of truth for, say, product codes). — [Microsoft Learn, Endorsement overview](https://learn.microsoft.com/en-us/fabric/governance/endorsement-overview) *(several result pages of the same documentation)*

**What is affected, and who?**

- Statuspage's definitions separate degrees of harm by what a customer experiences: degraded performance is "working but is slow or otherwise impacted in a minor way"; a partial outage means the component "might be broken for that subset of customers but is working for the rest". — [Atlassian, Show service status with components](https://support.atlassian.com/statuspage/docs/show-service-status-with-components/) *(one result)*
- Google's guide lists what stakeholders should learn: "what's affected, how bad it is, what workarounds may be possible, and when the incident may be mitigated and resolved". — [Google SRE, Incident Management Guide, undated](https://sre.google/resources/practices-and-processes/incident-management-guide/) *(one result)*
- PagerDuty: state the scope in terms customers understand, for example "Users may experience errors when uploading files." — [PagerDuty, status page best practices, undated](https://www.pagerduty.com/resources/outages/learn/status-page-best-practices/) *(one result)*
- A Tableau warning shows on the asset and on every downstream asset that uses it. — [Tableau help, Set a Data Quality Warning](https://help.tableau.com/current/online/en-us/dm_dqw.htm) *(one result)*
- Databricks draws the health indicators on the nodes of the lineage graph, upstream and downstream, and ranks issues by lineage and certified tags so that "high-impact datasets are addressed first". — [Databricks docs, anomaly detection](https://docs.databricks.com/aws/en/data-governance/unity-catalog/data-quality-monitoring/anomaly-detection/); [Databricks blog, 4 Feb 2026](https://www.databricks.com/en/blog/data-quality-monitoring-scale-agentic-ai) *(several results, vendor)*
- Monte Carlo weights tables by an importance score from how often queries and BI dashboards refer to them, and lets a team define a data product and follow the health of the tables under it. — [Monte Carlo, Table Health Dashboard, 2023](https://montecarlodata.com/blog-introducing-table-health-dashboard-a-better-way-to-track-data-quality-coverage-at-scale); [Help Net Security, 1 Aug 2023](https://www.helpnetsecurity.com/2023/08/01/monte-carlo-data-product-dashboard) *(several results, vendor)*
- PagerDuty answers "who" with subscription: stakeholders subscribe to an incident or to a business service and receive each status update. — [PagerDuty docs, Communicate with Stakeholders](https://support.pagerduty.com/docs/communicate-with-stakeholders) *(one result)*

**Why did it happen?**

- A Statuspage incident has a phase for it: Investigating, then Identified, then Monitoring, then Resolved; one Atlassian status API also lists Postmortem. — [Atlassian, incident communication tutorial](https://www.atlassian.com/incident-management/tutorials/incident-communication); [Atlassian Support status API](https://support.status.atlassian.com/api) *(several results; the summary did not say which Atlassian page states "4 different statuses")*
- Databricks says its monitoring "traces issues directly to upstream" jobs and pipelines. — [Databricks blog, 4 Feb 2026](https://www.databricks.com/en/blog/data-quality-monitoring-scale-agentic-ai) *(one result, vendor)*
- Lineage is described as answering "which dashboards or machine learning models will break" and where a failure started. — [Databricks glossary, data observability](https://www.databricks.com/glossary/data-observability) *(one result)*
- A score's change explained by its few biggest movers: Tableau Pulse draws an expected range with top drivers and detractors; FICO gives the top four or five reasons, ranked. — [Tableau help, Pulse insight types](https://help.tableau.com/current/online/en-us/pulse_insights_platform_insight_types.htm); [myFICO, reason codes](https://www.myfico.com/credit-education/blog/reason-codes) *(earlier notes)*

**What are we doing, and when is it fixed?**

- The incident is where the answer is kept: component statuses are usually changed by creating an incident and setting the affected components' statuses in it, and the incident then moves through the phases above. — [Atlassian, Show service status with components](https://support.atlassian.com/statuspage/docs/show-service-status-with-components/) *(one result)*
- Data observability tools put a person's handling on the alert as a status: Monte Carlo's are none, acknowledged, work in progress, fixed, expected, no action needed. — [Monte Carlo docs, incident statuses](https://docs.getmontecarlo.com/docs/incident-statuses) *(earlier notes)*

(How often to update, and the "next update" line, are under key question 4.)

**Is it getting better?**

- Statuspage draws 90 daily bars per component with an uptime percentage, each bar coloured by the minutes the component spent in major or partial outage. — [Atlassian, Display historical uptime of components](https://support.atlassian.com/statuspage/docs/display-historical-uptime-of-components) *(several results)*
- Monte Carlo's Data Reliability Dashboard (October 2022) shows reliability measures over time for stakeholders, including time to response and time to resolution for critical incidents, broken out by domain. — [Monte Carlo, announcement, 2022](https://www.montecarlodata.com/announcing-monte-carlos-data-reliability-dashboard-a-better-way-understand-the-health-of-your-data/); [G2 listing](https://www.g2.com/products/monte-carlo) *(several results, vendor)*
- Monte Carlo computes a data quality score for any set of tags as passing against failing rules, with its trend. — [Monte Carlo, Measure data quality, undated](https://www.montecarlodata.com/product/measure-data-quality/) *(one result, vendor)*
- NHS England summarises each metric's chart with two icons: one for the kind of variation (improving, worsening, no significant change) and one for whether the process can be expected to meet its target. — [NHS England, Making Data Count, 2019](https://www.england.nhs.uk/wp-content/uploads/2019/12/making-data-count-strengthening-your-decisions.pdf) *(several results)*
- Datadog's SLO widget sets up to three windows side by side (month to date, previous month). — [Datadog docs, SLO widget](https://docs.datadoghq.com/dashboards/widgets/slo/) *(earlier notes)*

### Inferences
- The five questions map onto the anatomy of a status page, which leaders already know from every outage they have read about:

  | A leader's question | What answers it on screen | Convention behind it |
  |---|---|---|
  | Can I trust it today? | One sentence at the top; each data product with one state as a word and a mark | Statuspage's top-level status and five component statuses; dbt's tile; Tableau's badge |
  | What is affected, and who? | The products not normal, each saying what its readers see now | Statuspage's definitions by experience; Google's "what's affected, how bad"; Tableau's warning on downstream assets |
  | Why? | One sentence of cause, marked as known or still being looked into | The Investigating and Identified phases |
  | What are we doing, when is it fixed? | The latest update first, with its time, the decision or the next step, and when the next update comes | Incident updates through fixed phases; Monte Carlo's handling statuses |
  | Is it getting better? | A strip of days per product with a count or a percentage, and a trend judged by a rule | 90 daily bars; the two NHS icons |

- A daily pipeline with gates has one state a status page has no word for: paused for a person's decision. The nearest words are an incident that is "Investigating" or "Identified" and a component "Under maintenance". Whatever word is used, the convention to copy is Statuspage's: define the state by what the reader experiences ("readers still see Monday's figures"), not by what the pipeline is doing.
- The trust mark is most useful where the data is consumed. dbt's tile and Tableau's badge and warning all sit on the dashboard, not in the pipeline tool. A leader-facing answer to "can I trust it today?" should be something that can be placed beside the numbers it vouches for.
- The outcome of the checks and what people then did are kept as separate facts in these tools (a warning set automatically, a status a person sets on the alert). A leader's view should show both, in that order: what was found, then what was decided and by whom.

### Gaps
- No source ranks which of the five questions leaders ask most, and no usability study comparing these on-screen answers was found.
- Atlan, Soda and Bigeye were not searched (budget). The earlier notes record that two of Soda's own pages define its health score in opposite directions ([Soda docs](https://docs.soda.io/manage-issues/organization-dashboard), *earlier notes*).
- Whether a monitoring vendor shows leaders one composite score per data product could not be confirmed: the Monte Carlo results describe dashboards and a rules-passing score, not a single "health score".

## 3. Data reliability measures: service-level indicators, objectives and agreements for data; "data downtime" and time to detection and resolution; the pillars of data observability; data quality dimensions (DAMA); data product scorecards and trust or health scores, with their pitfalls

### Takeaway
There are three families: service levels (an indicator, an objective, an agreement, and the error budget between the objective and 100%), incident arithmetic (data downtime = incidents × (time to detect + time to resolve)), and quality dimensions (DAMA UK's six; observability's five pillars). Only DAMA UK's 2013 paper is a professional body's own text; the rest are vendor or practitioner framings that are widely repeated. Composite health or trust scores are common, and every source on their pitfalls says the same thing: show the parts beside the number.

### Cited Findings

**Service levels for data**

- The indicator (SLI) is the measurement; the objective (SLO) is the internal target the team manages to; the agreement (SLA) is the external promise with consequences such as penalties or credits. — [From Data to AI, undated](https://fromdata2ai.substack.com/p/data-quality-slas-what-should-you); [Inferensys glossary, undated](https://inferensys.com/glossary/data-observability-and-quality-posture/data-reliability-engineering/data-slo) *(several results, practitioner write-ups)*
- Common indicators: freshness as the time since the last update; completeness as the share of expected rows received, or the share of non-null values in a critical column. — [Inferensys glossary, data SLI, undated](https://inferensys.com/glossary/data-observability-and-quality-posture/data-quality-metrics/data-service-level-indicator-data-sli) *(several results, practitioner)*
- Example targets: freshness "p95 ingest lag ≤ 30 minutes 99% of the time per 30-day window"; completeness "≥ 99.5% per day, 99% of the time over 30 days". — [beefed.ai, undated](https://beefed.ai/en/design-data-products-with-slas) *(one result; illustrative, not a benchmark)*
- The error budget is 1 − SLO: a 99.5% objective over 90 days leaves about 0.45 days. Sources differ on what to do when it is spent: freeze changes and fix reliability, or schedule engineering work. — [datafield.dev, chapter 26, undated](https://datafield.dev/data-engineering/part-05/chapter-26/); [SLO-driven data quality, undated](https://data-engineering-weekly.contentwave.net/article/slo-driven-data-quality-implement-freshness-accuracy-slis) *(several results, practitioner)*

**Data downtime, time to detection, time to resolution**

- Monte Carlo's formula: data downtime = number of incidents × (average time to detection + average time to resolution). — [Monte Carlo, 12 data quality metrics, undated](https://montecarlo.ai/blog-data-quality-metrics); [Monte Carlo, the cost of poor data quality, undated](https://montecarlo.ai/blog-the-cost-of-poor-data-quality) *(several results, one vendor)*
- Downtime is defined as periods when data is "missing, inaccurate, or otherwise erroneous" (Barr Moses of Monte Carlo). — [Data Engineering Podcast, undated](https://www.dataengineeringpodcast.com/episodepage/better-data-quality-through-observability-with-monte-carlo) *(one result)*
- Detection time (how long monitoring takes to find a problem) is distinct from response time (how long people take to act on it); time to resolution is the average from detection until the issue is marked resolved. — [Monte Carlo, 12 data quality metrics, undated](https://montecarlo.ai/blog-data-quality-metrics) *(one result)*
- Other vendors repeat the formula; one counts resolution only when "the data is correct and downstream systems are updated". — [AnomalyArmor, undated](https://blog.anomalyarmor.ai/what-is-data-downtime-and-how-do-you-measure-it/); [DQLabs, undated](https://www.dqlabs.ai/blog/what-is-data-downtime-and-how-to-navigate-it-with-data-observability/) *(several results, vendors)*

**The five pillars of data observability**

- Freshness, distribution, volume, schema, lineage: the same five in Databricks, Splunk, Dynatrace, Actian and TechTarget, with slightly different definitions. — [TechTarget, undated](https://www.techtarget.com/data-technologies/tip/The-5-pillars-of-data-observability); [Databricks glossary](https://www.databricks.com/glossary/data-observability); [Splunk, undated](https://www.splunk.com/en_us/blog/learn/data-observability.html); [Dynatrace docs](https://docs.dynatrace.com/docs/observe/data-observability) *(several results)*
- In plain terms: freshness, whether data arrives within the expected window (Splunk's example: new sales records landed by the expected morning time); volume, where unexpected rises or falls are "usually good indicators of undetected issues"; schema, fields added or removed; distribution, values spread differently from usual; lineage, how data moves through the system. — [Splunk, undated](https://www.splunk.com/en_us/blog/learn/data-observability.html); [Dynatrace docs](https://docs.dynatrace.com/docs/observe/data-observability) *(several results)*

**DAMA's data quality dimensions**

- The six-word list (completeness, uniqueness, timeliness, validity, accuracy, consistency) comes from a DAMA UK working group paper of 2013, "The Six Primary Dimensions for Data Quality Assessment". — [copy of the 2013 paper](https://www.sbctc.edu/resources/documents/colleges-staff/commissions-councils/dgc/dama-data-quality.pdf); [DQ Global copy](https://dqglobal.com/wp-content/uploads/2020/11/THE-SIX-PRIMARY-DIMENSIONS-FOR-DATA-QUALITY-ASSESSMENT.pdf) *(several results)*
- The UK Government Data Quality Framework (2020) defines quality as fitness for purpose and adopts the six as DAMA UK defined them. — [Data Workers, undated](https://dataworkers.io/resources/data-quality-dimensions/) *(one result, secondary; the summary did not say which page)*
- The paper frames each dimension as a question: completeness, are all data sets and items recorded; consistency, can the data be matched across data stores; uniqueness, is there a single view of the data set; validity, does the data match the rules; accuracy, does it reflect the real-world data set. — [copy of the 2013 paper](https://www.sbctc.edu/resources/documents/colleges-staff/commissions-councils/dgc/dama-data-quality.pdf) *(one result; the excerpt left timeliness undefined)*
- The dimensions are not independent: consistency can hold without validity or accuracy, and "validity can be checked automatically; accuracy cannot". — [copy of the 2013 paper](https://www.sbctc.edu/resources/documents/colleges-staff/commissions-councils/dgc/dama-data-quality.pdf); [Data Workers, undated](https://dataworkers.io/resources/data-quality-dimensions/) *(one result each)*
- That the DAMA-DMBOK itself lists the same six is asserted by one secondary page and was not confirmed against the book. — [Data Workers, undated](https://dataworkers.io/resources/data-quality-dimensions/) *(one result; unconfirmed)*

**Scorecards and scores in products**

- Monte Carlo: a Data Reliability Dashboard of reliability measures and incident response times (October 2022); a Table Health Dashboard across freshness, volume, schema and SQL rules, weighted by table importance (2023); a Data Product Dashboard made to "share high-level stats about data product reliability with downstream stakeholders, executives" (1 August 2023); and a score per tag from passing against failing rules, with a trend. — [Monte Carlo, announcement, 2022](https://www.montecarlodata.com/announcing-monte-carlos-data-reliability-dashboard-a-better-way-understand-the-health-of-your-data/); [Datanami, 1 Aug 2023](https://www.datanami.com/2023/08/01/track-data-product-health-and-reliability-with-monte-carlos-latest-dashboard/); [Monte Carlo, Measure data quality](https://www.montecarlodata.com/product/measure-data-quality/) *(several results, vendor)*
- dbt and Databricks give a state, not a number: Healthy, Caution, Degraded, Unknown (dbt); a health indicator from freshness and completeness (Databricks). — [dbt docs, Data health signals](https://docs.getdbt.com/docs/explore/data-health-signals); [Databricks docs, anomaly detection](https://docs.databricks.com/aws/en/data-governance/unity-catalog/data-quality-monitoring/anomaly-detection/) *(one result each)*

**Pitfalls of a composite score**

- Averaging hides the failing part: a 95% composite can sit over a 40% validity score, meaning 60% of rows fail a business rule. "Always publish per-dimension scores alongside the composite." — [Build with AI Today, data quality scorecards, undated](https://buildwithaitoday.com/track/data-eng/learn/de-data_quality_scorecards) *(one result; a course page, and the summary did not say which page)*
- A single number hides which signal carries it: "A high score can be carried by four healthy signals while the fifth, the load-bearing one, is silently failing." The same source recommends checking predicted scores against what then happened. — [The Truth Layer, undated](https://thetruthlayer.substack.com/p/the-calibration-gap-why-your-trust) *(one result, blog)*
- Gaming: "Once a leadership team falls in love with the number, the incentive to inflate it through generous weights or selective inclusion grows quickly." — [Anglera, undated](https://www.anglera.com/blog/product-data-scorecard-dashboard) *(one result, vendor blog)*
- The weights are an editorial choice. A test: shift every weight by ±50%, recompute and re-rank; if the order holds, the composite says something. — [DEV Community, undated](https://dev.to/ofri-peretz/composite-scores-and-weighting-your-overall-score-is-an-editorial-570g) *(one result, blog)*
- Show a dimension that was not measured as a visible gap, never as a neutral midpoint; and withhold a score when confidence in it is too low to be useful. — [Systems Hardening, undated](https://www.systemshardening.com/articles/cross-cutting/oss-project-ai-trust-framework/); [Omnio, undated](https://getomn.io/blog/posts/composite-scores-confidence-guide/) *(one result each; from other fields, open-source trust scoring and wearables; the summary did not say which page makes the first point)*
- A scorecard can pass while the data fails its use: it ignored a high-impact field, used loose thresholds or measured at the wrong grain. — [PlotStudio, undated](https://www.plotstudio.ai/articles/data-quality-scorecard) *(one result, blog; the summary did not say which page)*
- How score products explain themselves: Microsoft Secure Score shows the points achieved of the total and says on the page that the percentage can fall with nothing changed, because a new recommendation raises the total; AWS Security Hub leaves out controls with no data and stamps when the score was computed; Lighthouse publishes its weights. — [Microsoft Learn, Secure Score](https://learn.microsoft.com/defender-xdr/microsoft-secure-score); [AWS docs, security scores](https://docs.aws.amazon.com/securityhub/latest/userguide/standards-security-score.html); [Chrome for Developers, Lighthouse scoring](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring) *(earlier notes)*

### Inferences
- A leader needs three or four counted facts, each said in words a person can check, more than a score. A daily pipeline that records each day's outcome already has them: days published as usual out of days in the period (the counterpart of uptime); days paused for a decision, and how each was decided; the time from a pause to its decision (the counterpart of time to resolution); days corrected after they were published.
- With a gate that holds a day before it is published, time to detection is near zero by construction. The measure that carries the same meaning for a leader is escapes: problems found after publication, by a reader or by a later correction. Fewer escapes is "getting better" in a form nobody can argue with.
- State a service level as a sentence, never as an acronym: "published by 08:00 on 99 of every 100 days; this quarter, 61 of 62".
- If a single score is shown at all, the sources agree on its conditions: the parts beside it, what moved it, what was not measured shown as a gap, and the time it was computed.
- The pass-against-fail share of rules (Monte Carlo's score) is easy to explain and easy to inflate by adding easy rules. That is the gaming risk the composite-score sources describe, applied to checks.
- "Data downtime" and "the five pillars" are useful shared words with data engineers. For leaders they are jargon: the plain definitions above are what should reach the screen.

### Gaps
- The origin of the five pillars and of "data downtime" *(background)*: both were coined and promoted by Monte Carlo (Barr Moses, 2019 to 2020). The search summaries did not credit anyone. They are a vendor's framing that other vendors adopted, not a standard.
- DMBOK's own list *(background)*: DAMA-DMBOK2 (2017), chapter 13, surveys several dimension frameworks and its own table is longer than six (as I recall it adds integrity and reasonability). Verify in the book before writing "the DAMA dimensions are six".
- DAMA UK's wording for timeliness *(background)*: "the degree to which data represent reality from the required point in time". Verify.
- Gaming as a general law *(background)*: Goodhart's law, in Strathern's 1997 wording "when a measure becomes a target, it ceases to be a good measure", and Campbell's law (1979). Not searched; no study of gaming specific to data quality scores was found.
- No benchmark values for time to detection or resolution were retrieved (a Monte Carlo report on 11 million tables appeared in the results by title only).
- Bigeye's, Soda's and Atlan's scorecards and trust scores were not searched.

## 4. Status-page and incident-communication conventions (Atlassian Statuspage, incident.io, PagerDuty, Google SRE): components with states, 90-day uptime bars, incident updates with timestamps, the standard incident phases, plain-language templates, and what makes them trusted

### Takeaway
The conventions are stable and countable: five component states, four incident phases, 90 daily bars per component, updates at a stated rhythm that each say when the next one comes, written in the reader's terms and a deliberately plain tone. What the sources say makes a page trusted is predictability and candour: an early first post, no silence, a history that shows the bad days, and no invented history.

### Cited Findings

**Components and their states**

- Five component statuses: Operational, Degraded Performance, Partial Outage, Major Outage, Under Maintenance. — [Atlassian, Show service status with components](https://support.atlassian.com/statuspage/docs/show-service-status-with-components/) *(several results)*
- The usual way a component's status changes is by creating an incident and setting the affected components' statuses in it; the statuses then roll up, for example any component in Partial Outage makes the incident's impact read Minor. — [Atlassian, Top-level status and incident impact calculations](https://support.atlassian.com/statuspage/docs/top-level-status-and-incident-impact-calculations/) *(one result)*

**Incident phases**

- Four incident statuses: Investigating, Identified, Monitoring, Resolved. One Atlassian status API also lists Postmortem. — [Atlassian, incident communication tutorial](https://www.atlassian.com/incident-management/tutorials/incident-communication); [Atlassian Support status API](https://support.status.atlassian.com/api) *(several results)*
- incident.io treats the status page as an extension of the incident channel: declaring an incident in chat posts an "Investigating" update automatically. — [incident.io, incident communication best practices, undated](https://incident.io/blog/incident-communication-best-practices) *(one result, vendor)*

**The 90-day strip**

- Statuspage's Uptime Showcase adds a 90-day display to the page and a full history at `/uptime`. Bar colours and percentages come from the minutes a component spent in major or partial outage; hovering a bar links the related incident or maintenance; a collapsed group shows a rolled-up average bar for each day. — [Atlassian, Display historical uptime of components](https://support.atlassian.com/statuspage/docs/display-historical-uptime-of-components) *(several results)*
- The window is fixed on Statuspage: it cannot be shortened to 30 days. — [Atlassian Community answer](https://community.atlassian.com/t5/Statuspage-questions/Can-I-customize-the-display-historical-uptime-of-components-to/qaq-p/2120477) *(one result)*
- Variants: Status.io shows the worst status of each day and uptime as the share of time operational over 90 days; StatusGator offers 30, 60 or 90 days; OpenObserve shows 90 days of daily grades (OK, minor, major, severe, maintenance, no data) and caps the figure at the day tracking began, so a new page does not show an invented 90-day number; Site24x7 scales the window by device: 90 days on a desktop, 60 on a tablet, 30 on a phone. — [Status.io](https://kb.status.io/design/status-charts/); [StatusGator](https://statusgator.com/blog/more-control-over-your-status-page-display/); [OpenObserve docs](https://openobserve.ai/docs/user-guide/data-exploration/synthetics/status-pages/); [Site24x7 help](https://www.site24x7.com/help/statuspage/status-page-sections.html) *(one result each)*
- incident.io draws empty bars for days with no data. — [incident.io docs, uptime backfill](https://docs.incident.io/status-pages/uptime-backfill) *(earlier notes)*

**Who writes, and how often**

- Google's SRE book makes Communications a role of its own, "the public face" of the response, issuing periodic updates to the response team and stakeholders, usually by email. Google's guide names three roles: Incident Commander, Communications Lead, Operations Lead. — [Google SRE book, Managing Incidents, 2016](https://sre.google/sre-book/managing-incidents/); [Google SRE, Incident Management Guide, undated](https://sre.google/resources/practices-and-processes/incident-management-guide/) *(several results)*
- The SRE Workbook: keep your audience informed throughout the incident with regular status updates. — [Google SRE Workbook, Incident Response, 2018](https://sre.google/workbook/incident-response/) *(one result)*
- Google's example incident document is to be updated "at least every four hours and at handoff of Comms Lead role". It is an example, not a rule. — [Google SRE book, example incident state document, 2016](https://sre.google/sre-book/incident-document/) *(one result)*
- PagerDuty: for a major outage, an update every 30 minutes is a good baseline, and never go silent, even if the update only says work continues. — [PagerDuty, status page best practices, undated](https://www.pagerduty.com/resources/outages/learn/status-page-best-practices/) *(one result)*
- incident.io reminds the incident commander every 30 minutes on its most severe incidents; that reminder is internal. — [incident.io, incident communication best practices, undated](https://incident.io/blog/incident-communication-best-practices) *(one result)*
- A vendor benchmark: the median team posts its first status-page update 9 minutes after declaring an incident. — [Rootly, undated](https://rootly.com/blog/your-customers-will-notice-before-your-status-page-does) *(one result; vendor's own data)*
- Pick a cadence and keep it even when there is nothing new; name the time of the next update, "or sooner if status changes". — [DEV Community, status page best practices in 2026](https://dev.to/jensonhirst/status-page-best-practices-in-2026-5885); [Pagerly, 20 Oct 2026](https://www.pagerly.io/blog/status-page-update-templates-incidents-2026-10-20) *(several results; vendor guides, and the summary's attribution of the first to a vendor named Sentivel could not be matched to a URL with certainty)*
- The 30-minute figure is a common baseline, not a universal rule, and no source gave incident.io's own customer-facing default. — [PagerDuty, status page best practices, undated](https://www.pagerduty.com/resources/outages/learn/status-page-best-practices/) *(the search summary's own caution)*

**What an update says, and its tone**

- A good update has four parts: an acknowledgement, the impact, the next steps, and when the next update will come. — [DEV Community, incident communication best practices in 2026](https://dev.to/jensonhirst/incident-communication-best-practices-in-2026-ipl) *(one result, vendor guide; attribution as above)*
- Google's four things a stakeholder should learn: what is affected, how bad it is, what workarounds there are, when it may be mitigated and resolved. — [Google SRE, Incident Management Guide, undated](https://sre.google/resources/practices-and-processes/incident-management-guide/) *(one result)*
- Scope in the reader's terms: "Users may experience errors when uploading files." — [PagerDuty, status page best practices, undated](https://www.pagerduty.com/resources/outages/learn/status-page-best-practices/) *(one result)*
- Tone: status pages should be "plain, specific, slightly boring", with no marketing voice. — [OpenStatus, incident communication guide, undated](https://www.openstatus.dev/guides/incident-communication) *(one result)*
- PagerDuty's status update templates standardise the wording; the same text goes out as push, email and SMS; managers write the templates and any responder can use one. — [PagerDuty docs, Status Update Templates](https://support.pagerduty.com/docs/status-update-templates) *(one result)*
- PagerDuty's own title for the feature's purpose: "Say goodbye to the executive swoop and poop with status update notification templates". — [PagerDuty blog, via Plushcap](https://www.plushcap.com/content/pagerduty/blog/pagerduty-say-goodbye-to-the-executive-swoop-and-poop-with-status-update-notification-templates) *(one result; a title only)*
- PagerDuty's order of work: subscribe stakeholders after impact and scope are identified, then post updates on the incident. — [PagerDuty ops guide, undated](https://www.pagerduty.com/ops-guides/using-pd/cio-major-incident-team/) *(one result)*

**What makes them trusted**

- Google ties trust to updates that are consistent and pitched at the reader's level of detail. — [Google SRE, Incident Management Guide, undated](https://sre.google/resources/practices-and-processes/incident-management-guide/) *(one result)*
- The vendor guides agree on three habits: post early, keep a predictable rhythm even with no news, write in concrete terms the customer recognises. — [PagerDuty, undated](https://www.pagerduty.com/resources/outages/learn/status-page-best-practices/); [Rootly, undated](https://rootly.com/blog/your-customers-will-notice-before-your-status-page-does); [OpenStatus, undated](https://www.openstatus.dev/guides/incident-communication) *(several results, vendor guidance, not research)*

### Inferences
- A template for one update, assembled from the cited parts (four from the vendor guide, four from Google, PagerDuty's scope rule):

  ```
  [State word]: [what is affected, in the reader's terms]. [Time of this update]
  What readers see now: ...
  What we know, and what we don't yet know: ...
  What we are doing: ...
  Next update: [time], or sooner if this changes.
  ```

- The counterpart for a daily pipeline: the "cadence" is the day's own events (the files arrived; the day was paused; it was decided; it was corrected), and the "next update" line becomes "a decision is expected by 14:00" or "the sender has been asked for the file again". An update with no next step and no time is the daily equivalent of going silent.
- The first line has to survive being a push notification or a text message, because that is how PagerDuty's stakeholders receive it. Write the state word and what is affected into the first dozen words.
- Trust features worth copying, each a fact a reader can check: every update carries its time; the history shows the bad days; a day with no data is drawn empty, not green; a new product shows only the days it has, not a padded 90.
- Site24x7's device rule (90, 60, 30 days) is a ready answer to a strip of days on a phone: show fewer days, not thinner bars.
- A separate person or role writes the updates in every one of these sources. In a small data team the tool can play the communications lead: draft the update from what it already recorded, for the engineer to check and send.

### Gaps
- Google's SRE pages returned no explicit guidance on public status pages; one third-party playbook assigns them to the communications lead.
- Atlassian's own incident-communication templates and its "incident communication tips" page appeared in the results by title only; their wording was not retrieved.
- Statuspage's impact levels *(background)*: none, minor, major, critical, plus maintenance; scheduled maintenance has its own phases (scheduled, in progress, verifying, completed). Verify.
- PagerDuty's response roles *(background)*: its public incident response documentation names an incident commander, deputy, scribe, customer liaison and internal liaison. The search did not return it.
- Timestamps *(background)*: every update posted on a status page is shown with the time it was posted. This is universal in practice, and no search summary states it, so "time-stamped updates" above is unsourced.
- No research (as opposed to vendor guidance) on what makes a status page trusted was found.

## 5. Red-amber-green reporting: conventions, known failure modes ("watermelon" status, green by default), and better alternatives (trend plus threshold, exception reporting, confidence)

### Takeaway
Red-amber-green is near-universal in status reports and has no standard thresholds: in most reports the colour is a person's judgement. Its named failure, the "watermelon" (green outside, red inside), is practitioner lore, well described and not researched. The best-documented alternative found is NHS England's: two icons per measure, one for the trend judged by a statistical rule and one for whether the target can be expected to be met.

### Cited Findings

**The convention and the watermelon**

- A watermelon project is one "whose reported status is Green while the real state of the work is Amber or Red". The mechanism "almost always runs through RAG status, the Red/Amber/Green traffic-light convention used in nearly every project status report and governance pack". — [RoadmapOne, undated](https://roadmap.one/blog/posts/blog53-watermelon-project/); [Tarivra, undated](https://www.tarivra.com/guides/watermelon-projects) *(several results, consultancy and vendor blogs)*
- Why it happens: in most reports "Green, Amber or Red is a judgment made by a person, not a measurement"; "being Red got punished, so people learned to report Green"; and green persists because teams expect to catch up later. — [Cultivated Notes, undated](https://www.cultivatednotes.com/watermelon-reporting/); [Pragmatic Coders, undated](https://www.pragmaticcoders.com/blog/everything-is-under-control-how-to-recognize-the-watermelon-effect-before-your-it-project-sinks) *(several results; the summary did not map each quotation to a page)*
- Warning sign: a status that stays green for weeks as the deadline nears. Remedies: check the evidence behind each green; read the last four status reports, and if every area was green and the project is now late, the reporting was the problem. — [Panorama Consulting, undated](https://www.panorama-consulting.com/system-integrator-status-report-erp-watermelon-projects/); [Safran, undated](https://www.safran.com/blog/is-your-project-status-green) *(several results, practitioner)*

**Trend plus threshold: NHS England's Making Data Count**

- NHS England developed icons to summarise each chart: a variation icon for the kind of variation the measure shows and an assurance icon for whether the system "is capable of achieving a standard or target". — [NHS England, Making Data Count: Strengthening your decisions, 2019](https://www.england.nhs.uk/wp-content/uploads/2019/12/making-data-count-strengthening-your-decisions.pdf) *(several results)*
- Colour: orange for performance that is deteriorating or consistently missing its target, blue for improving or consistently meeting it. — [West Suffolk NHS trust board pack, 31 July 2026](https://www.wsh.nhs.uk/asset-library/trust-board-meeting-pack-31-july-20261.pdf); [NHS England, Making Data Count, 2019](https://www.england.nhs.uk/wp-content/uploads/2019/12/making-data-count-strengthening-your-decisions.pdf) *(several results agree on orange and blue; the summary did not say which page gives this wording)*
- Grey comes first: a measure is grey for no significant change, and only then blue or orange. — [NHS England, Making Data Count, 2019](https://www.england.nhs.uk/wp-content/uploads/2019/12/making-data-count-strengthening-your-decisions.pdf) *(earlier notes)*
- The reason given to a board: a statistical process control chart helps "distinguish between signals (which should be reacted to) and noise (which should not as it is occurring randomly)". — [West Suffolk NHS trust board pack, 31 July 2026](https://www.wsh.nhs.uk/asset-library/trust-board-meeting-pack-31-july-20261.pdf) *(one result)*
- NHS England publishes a tool that gives "a summary icon dashboard" of variation and assurance for every metric; a UCL study reports that the programme spread the method across NHS trusts; a practitioner account says the icons "began to shift how we talked about data". — [NHS England, SPC multiple chart tool](https://www.england.nhs.uk/statistical-process-control-multiple-chart-tool/); [UCL Discovery, Potts et al., undated](https://discovery.ucl.ac.uk/id/eprint/10221289/3/Potts_Kroll%20Potts%20RPS.pdf); [North London NHS quality improvement, undated](https://qualityimprovement.northlondonmentalhealth.nhs.uk/news/application-statistical-process-control-charts-rules-art-or-science-conversation-nhs-england) *(one result each)*
- The rule behind the icons: Wheeler's process behaviour (XmR) chart sets limits at the mean ± 2.66 × the average move from one point to the next; a signal is a point outside them or a long run on one side of the mean; two points are never a trend, and red or green against a target misleads. — [SPC for Excel](https://www.spcforexcel.com/Downloads/pdf/Ten_Things_to_Know_When_Using_the_Individuals_Control_Chart.pdf); [Lean Blog, 2021](https://www.leanblog.org/2021/05/process-behavior-charts-vs-red-green-metrics/); [Commoncog](https://commoncog.com/process-behaviour-charts-more-than-you-need/) *(earlier notes)*

**Exception reporting and confidence**

- Management by exception: raise only what departs from the usual. — [AccountingTools](https://www.accountingtools.com/articles/what-is-management-by-exception.html) *(earlier notes)*
- Needs-attention lists show only what is wrong, the worst first, and leave healthy rows out: Datadog's triggered monitors, Sentry's "For Review". — [Datadog docs](https://docs.datadoghq.com/monitors/manage/); [Sentry docs](https://docs.sentry.io/product/issues/states-triage/) *(earlier notes)*
- Withhold or qualify a figure whose confidence is low; show what was not measured as a gap. — [Omnio, undated](https://getomn.io/blog/posts/composite-scores-confidence-guide/); [Systems Hardening, undated](https://www.systemshardening.com/articles/cross-cutting/oss-project-ai-trust-framework/) *(one result each, from other fields)*
- The data tools add states that red-amber-green lacks: Unknown (dbt), stale (dbt's tile), no data (OpenObserve), under maintenance (Statuspage, Tableau). — [dbt docs, Data health signals](https://docs.getdbt.com/docs/explore/data-health-signals); [dbt docs, Data health tile](https://docs.getdbt.com/docs/explore/data-tile); [OpenObserve docs](https://openobserve.ai/docs/user-guide/data-exploration/synthetics/status-pages/) *(one result each)*

### Inferences
- Red-amber-green answers one question (which side of a line is this, now?) and leaves out the two a leader asks next: is the change real, and is it getting better? The NHS pair answers both with two small marks, and a grey "no significant change" as the commonest outcome.
- Green by default has three guards, each checkable on a screen: a state is computed from what was measured and never typed by a person; every state carries its evidence and its time ("14 of 14 checks passed, 06:12"); and "not measured" is a state of its own, never drawn as green.
- A person's decision is a separate fact from the measured state. A day that was paused and then published as it was is not green: it is "decided: published as is, by whom, why". Keeping the two apart is the structural defence against a watermelon, because the colour can no longer be argued into green.
- Exception reporting suits a leader: say "58 of 62 days were normal" in one line and list only the four that were not, the worst first.
- The NHS colours avoid red and green altogether (orange and blue). That choice also holds for colour-blind readers, though the search results do not say that was the reason.

### Gaps
- No peer-reviewed research on watermelon reporting or on how accurate red-amber-green reporting is was found; every source is a consultancy or vendor page.
- No canonical thresholds for red, amber and green were found. Any specific rule (a slip of some per cent is amber) is an organisation's own.
- That Making Data Count was written against red-amber-green reports and two-point comparisons *(background)*: its guides argue this directly, as I recall, but none of the results says so. Verify in the 2019 guide.
- UK government project reporting *(background)*: the Infrastructure and Projects Authority's delivery confidence assessment used a five-point scale (green, amber/green, amber, amber/red, red) and moved to three points in its 2021–22 annual report. Not searched; verify.
- Whether the Making Data Count approach improves decisions: a trial protocol exists (NCT04977414, 2022, title only in the results); its findings were not retrieved.
- Queries to run: `"Making Data Count" RAG "two-point comparisons"`, `IPA delivery confidence assessment three-point RAG`, `status report optimism bias study project reporting accuracy`.

## 6. Executive dashboard design: Stephen Few's definition and rules, bullet graphs, sparklines, big number with delta and context, small multiples, annotations; common mistakes; mobile and email consumption

### Takeaway
Few's definition is the rule most often cited: the most important information for an objective, on a single screen, monitored at a glance. The single-screen part is contested on phones. The components with a written specification are the bullet graph (Few) and the sparkline (Tufte); the "big number with a delta" is practitioner convention with no standard. Research on charts with text finds that readers prefer more annotation and remember the words.

### Cited Findings

**Few's definition**

- "A dashboard is a visual display of the most important information needed to achieve one or more objectives", "consolidated and arranged on a single screen so the information can be monitored at a glance". First in "Dashboard Confusion", *Intelligent Enterprise*, 20 March 2004, and then in *Information Dashboard Design* (O'Reilly, 2006). — [Few, Dashboard Confusion, 2004](https://www.perceptualedge.com/articles/ie/dashboard_confusion.pdf); [Few, Perceptual Edge blog](https://www.perceptualedge.com/blog/?p=672) *(several results)*
- Few on the word's misuse: it is applied to "almost any type of screen-based display that combines more than a single chart". — [Few, Perceptual Edge blog](https://www.perceptualedge.com/blog/?p=672) *(one result)*
- The single-screen rule is called "debatable in today's mobile-first world, where the screen sizes vary"; *The Big Book of Dashboards* uses a looser definition, "a visual display of data used to monitor conditions and/or facilitate understanding". — [Data Rocks, undated](https://www.datarocks.co.nz/blog/data-viz-bookshelf_information-dashboard-design-stephen-few); [Tableau Fit, undated](https://www.tableaufit.com/what-is-a-dashboard-tableau/) *(one result each)*
- Few's list of dashboard mistakes includes thin context, too much detail, needless variety, weak highlighting, clutter and misused colour. — [UXmatters review, April 2007](https://www.uxmatters.com/mt/archives/2007/04/book-review-information-dashboard-design.php) *(earlier notes; the search in this session did not return the list)*

**NN/g**

- Dashboards are single-page collections of visualisations for at-a-glance information that can be acted on quickly: "Their goal is not exploration". Operational and analytical dashboards both need a single-screen view that communicates quickly. — [NN/g, Dashboards: Making Charts and Graphs Easier to Understand, c. 2017](https://www.nngroup.com/articles/dashboards-preattentive/) *(one result; the primary page)*
- Position and length are the attributes read most naturally as quantity; area, angle and colour are read more slowly. — [NN/g, same article](https://www.nngroup.com/articles/dashboards-preattentive/) *(one result for the first half; the second half is from blogs paraphrasing it)*

**Bullet graph (Few; specification last revised 10 October 2013)**

- Made to replace gauges and meters: linear, smaller and easier to read than a dial. Its parts: a text label; a quantitative scale on one linear axis; the featured measure; one or two comparative measures (optional); and "from two to five ranges along the quantitative scale to declare the featured measure's qualitative state (optional)". — [Bullet Graph Design Specification, mirror](https://www.telerik.com/docs/default-source/blogs-docs/bullet_graph_design_spec-pdf) *(several results)*
- The ranges (poor, satisfactory, good) are intensities of one hue, which works for colour-blind readers and keeps colour for what matters. The scale starts at zero unless the featured measure is drawn as a symbol such as a dot. — [Wikipedia, Bullet graph](https://www.wikipedia.org/wiki/Bullet_graph); [BetterEvaluation, undated](https://www.betterevaluation.org/methods-approaches/methods/bullet-graph) *(several results)*

**Sparklines and small multiples (Tufte, *Beautiful Evidence*, 2006)**

- A sparkline is "a small, intense, simple, word-sized graphic with typographic resolution"; "data-intense, design-simple, word-sized graphics" set among words and numbers. — [Tufte, Sparkline theory and practice](https://www.edwardtufte.com/notebook/sparkline-theory-and-practice-edward-tufte/); [Wikipedia, Sparkline](https://en.wikipedia.org/wiki/Sparkline) *(several results)*
- Several sparklines can be grouped as a small multiple: thumbnail-sized graphics on one page showing aspects of one phenomenon. — [Wikipedia, Sparkline](https://en.wikipedia.org/wiki/Sparkline) *(one result)*
- Tufte's sparklines show a normal range as a grey band, with readings outside it standing out. — [Tufte, Sparkline theory and practice](https://www.edwardtufte.com/notebook/sparkline-theory-and-practice-edward-tufte/) *(earlier notes)*

**The big number with a delta (practitioner convention)**

- A bare number is "close to trivia": the value is in a comparison, a direction and a delta, and a colour that says whether the move is good. Up is not always good. — [SaaS UI, KPI card patterns, undated](https://www.saasui.design/blog/saas-metric-kpi-card-ux-patterns) *(one result, design blog)*
- Label the comparison on the card ("vs last month", "vs same week last year"), and beware a delta that quietly ignores the dashboard's date range. A target as the baseline turns a number into a verdict. — [SaaS UI, undated](https://www.saasui.design/blog/saas-metric-kpi-card-ux-patterns); [Tabular Editor, undated](https://tabulareditor.com/blog/kpi-card-best-practices-dashboard-design) *(one result each)*
- A tile's parts: label, number, delta, sparkline, optional progress. The sparkline shows the path, which a delta cannot, and must not crowd the number. — [Varsity Tutors, Tableau KPI tiles, undated](https://internal.varsitytutors.com/practice/subjects/tableau/lessons/kpi-tiles); [Cluvio docs](https://docs.cluvio.com/chart-types/sparkline-metric-chart) *(one result each)*
- One or two numbers read better as large text than as a chart (Knaflic). — [Storytelling with Data, 20 May 2021](https://www.storytellingwithdata.com/blog/2021/5/20/storytelling-with-simple-text) *(earlier notes)*
- The search found no formal research or standard for the KPI card: the guidance is converging vendor and tutorial advice. — [SaaS UI, undated](https://www.saasui.design/blog/saas-metric-kpi-card-ux-patterns) *(the search summary's own caution)*

**Annotations and text on charts**

- In a study with 302 participants ranking charts with different amounts of text, readers "preferentially rated charts with more textual annotations over those with less or no text". — [Striking a Balance: Reader Takeaways and Preferences when Integrating Text and Charts, IEEE TVCG 2022](https://vis.csail.mit.edu/pubs/vis-text-balance.pdf) *(several result pages of the one paper)*
- Placement matters by kind of statement: annotations at the first semantic level were matched to readers' takeaways most often when placed at the axis and less often in the title; "titles enhance L3 takeaways, while proximity benefits L1 and L2". — [same paper, Berkeley copy](https://people.ischool.berkeley.edu/~hearst/papers/tvcg2022.pdf) *(one result; the summary does not define the levels. From background knowledge: level 1 is what the chart encodes, level 2 statistics such as extremes and comparisons, level 3 trends and patterns, level 4 outside context)*
- Titles shape memory: readers were more likely to recall a title's slanted framing than what the chart showed (Kong and colleagues). — [Kim, Setlur and Agrawala, arXiv 2101.08235, 2021](https://arxiv.org/html/2101.08235) *(one result, as cited by a later paper)*
- Eye-tracking: participants fixated on, and were more likely to recall, the text in and around a visualisation (titles, labels, paragraphs) (Borkin et al.). — [same citing paper](https://arxiv.org/html/2101.08235) *(one result, second-hand)*
- The effect is not uniform across languages: detailed annotation improved comprehension in English and gave mixed results in Tamil and Arabic on dense charts. — [ACM CHI 2025, doi 10.1145/3706598.3713380](https://dl.acm.org/doi/10.1145/3706598.3713380) *(one result)*
- Decluttering a chart raised only how professional it looked; adding a focus raised clarity and decided what readers remembered. — [Northwestern Visual Thinking Lab, Declutter and Focus](https://visualthinking.psych.northwestern.edu/projects/DeclutterFocus) *(earlier notes)*

**Mobile and email**

- One status-page product scales its history by device: 90 days on a desktop, 60 on a tablet, 30 on a phone. — [Site24x7 help](https://www.site24x7.com/help/statuspage/status-page-sections.html) *(one result)*
- PagerDuty sends the same status-update text as push, email and SMS. — [PagerDuty docs, Status Update Templates](https://support.pagerduty.com/docs/status-update-templates) *(one result)*
- A vendor deck says mobile BI use "lags far behind both demand and potential utility", with no figure. — [Domo slides, undated](https://de.slideshare.net/domo/the-csuites-biggest-gripes-with-data-and-how-to-fix-them) *(one result; qualitative, vendor)*

### Inferences
- A leader's glance screen, as rules that can be checked against a screenshot:
  1. The verdict is readable without scrolling at every size. On a phone the "single screen" is the first screen: the verdict and what is not normal fit above the fold, and everything else is below or a tap away.
  2. The verdict is words and at most two large numbers. Quantities compared with each other use position or length, not area or colour.
  3. Every number has a named comparison ("against the 28 days before"), a delta, and a colour that means good or bad, never up or down.
  4. Against a target, a bullet graph (two to five ranges in one hue), never a dial.
  5. Many products over many days are small multiples: one row each, one design, a shared scale, a word-sized strip.
  6. The takeaway is written on the chart where it applies, and the title states only what the chart shows, since readers remember the title more than the chart.
  7. Nothing needed for the verdict is in a hover.
- The study of text and charts cuts against stripping a status screen to marks alone. "Text-heavy" is a problem of order and hierarchy (the words that matter are not first, and there are too many of equal weight), not of having words.
- For email and chat, a sparkline or a strip of days survives as an image or as a row of characters; a dashboard does not. The one-line verdict plus a strip is the largest unit that travels everywhere.

### Gaps
- Few's "thirteen common mistakes" were not returned by the search. *(background)*, from *Information Dashboard Design* (2006), chapter 3: exceeding the boundaries of a single screen; supplying inadequate context for the data; displaying excessive detail or precision; choosing a deficient measure; choosing inappropriate display media; introducing meaningless variety; using poorly designed display media; encoding quantitative data inaccurately; arranging the data poorly; highlighting important data ineffectively or not at all; cluttering the display with useless decoration; misusing or overusing colour; designing an unattractive visual display. Verify against the book.
- "Striking a Balance" is attributed to "Kong et al." in the search summary. *(background)*: its authors are Stokes, Setlur, Cogley, Satyanarayan and Hearst (IEEE VIS 2022); Kong, Liu and Karahalios wrote the separate title-slant studies (CHI 2018 and 2019); Borkin et al.'s eye-tracking paper is "Beyond Memorability" (2016); arXiv 2101.08235 is by Kim, Setlur and Agrawala (CHI 2021). The search summary named none of these authors: check the author lists before citing.
- No data was found on how executives actually consume status (the share on a phone, in email, in chat), and no evidence-based number for how many measures an executive screen should carry. "Five to seven" is a rule of thumb from working-memory folklore, not a finding about dashboards.
- NN/g on executive readers specifically: nothing found.

## 7. Data storytelling: Knaflic, Duarte's DataStory, Zelazny's action titles, annotation and callouts, the narrative arc for an incident (what happened, impact, cause, fix, prevention)

### Takeaway
The three authors agree on one move before any chart is drawn: decide the message as a single sentence that takes a position, and put it where the reader meets it first. Knaflic gives six lessons, Duarte a three-act executive summary ending in a one-sentence point of view, Zelazny "determine your message" as step one. None of the results is an experiment; the experimental support is the chart-and-text research under key question 6.

### Cited Findings

**Knaflic, *Storytelling with Data* (Wiley, 2015)**

- Six lessons, in the book's order: understand the context; choose an appropriate visual display; eliminate clutter; focus attention where you want it; think like a designer; tell a story. — [O'Reilly listing of the book](https://oreilly.com/library/view/storytelling-with-data/9781119002253); [Goodreads reading notes](https://www.goodreads.com/notes/27156297-storytelling-with-data/1987374-bryan-tanner) *(several results)*
- The author's background: analytical roles in banking, private equity and at Google. — [O'Reilly listing](https://oreilly.com/library/view/storytelling-with-data/9781119002253) *(one result)*

**Duarte, *DataStory* (2019)**

- An executive summary as a three-act DataStory: act 1 names the problem or opportunity in the data; act 2, the "messy middle", is the data points that need to change; act 3 is the DataPOV, how the story should end. — [ISE Magazine, August 2020](https://www.isemag.com/2020/08/telecom-structuring-an-executive-summary-as-a-datastory/); [Shortform summary](https://www.shortform.com/summary/datastory-summary-nancy-duarte) *(several results, secondary)*
- The DataPOV "must be a complete sentence that includes a unique point of view and clearly articulates what is at stake". — [Shortform summary](https://www.shortform.com/summary/datastory-summary-nancy-duarte) *(one result, secondary)*
- The recommendation unfolds as a tree of actions and sub-actions giving the what, the why and the how. — [YourStory, December 2019](https://yourstory.com/2019/12/data-storytelling-nancy-duarte) *(one result, secondary)*
- No template from the book itself or from Duarte's own site was returned; the site describes the method only in general terms. — [Duarte, DataStory](https://www.duarte.com/resources/books/datastory/) *(one result)*

**Zelazny, *Say It With Charts* (4th edition 2001; *Complete Toolkit* 2006)**

- Section I, "Choosing Charts", begins with "Determine Your Message", then "Identify the Comparison", then the chart form. — [O'Reilly, Say It With Charts Complete Toolkit, chapter 1](https://www.oreilly.com/library/view/the-say-it/9780071474702/ch01.html); [McGraw Hill listing](https://www.mhprofessional.com/9780071369978-usa-say-it-with-charts-the-executives-guide-to-visual-communication-group) *(several results)*
- The search returned nothing that uses the words "action title" or "message title" for Zelazny. That a chart's title should state its point is an inference from "determine your message", not a quotation. — [same O'Reilly page](https://www.oreilly.com/library/view/the-say-it/9780071474702/ch01.html) *(the search summary's own caution)*

**The narrative arc for an incident**

- Google's four things a stakeholder should learn (what is affected, how bad, workarounds, when mitigated and resolved) are the live form of the arc. — [Google SRE, Incident Management Guide, undated](https://sre.google/resources/practices-and-processes/incident-management-guide/) *(one result)*
- Statuspage's phases order the same story in time: Investigating (what happened), Identified (cause), Monitoring (fix applied), Resolved, and on some pages Postmortem. — [Atlassian, incident communication tutorial](https://www.atlassian.com/incident-management/tutorials/incident-communication); [Atlassian Support status API](https://support.status.atlassian.com/api) *(several results)*
- Incident pages in data observability tools share one order: what (the metric with its expected band and the point outside it), impact (the datasets and days downstream), likely cause (facts, then theories), the decision needed. — [this repository's ADR 0012, survey of Bigeye, Monte Carlo, Metaplane, Soda and Elementary, 9 Nov 2026](../../docs/adr/0012-visual-first-in-two-minutes.md) *(earlier notes; the ADR names the vendors and gives no URLs)*

### Inferences
- The three books and the three reporting frameworks line up, which makes one arc safe to standardise:

  | Beat | SBAR | DataStory | Status page |
  |---|---|---|---|
  | What happened | Situation | Act 1 | Investigating |
  | Impact, and what is usual | Background | Act 2 | the affected components |
  | Cause | Assessment | Act 2 | Identified |
  | Fix and the ask | Recommendation | Act 3, the DataPOV | Monitoring, Resolved |
  | Prevention | (none) | (none) | Postmortem |

  Prevention is the beat the live formats leave out. It belongs to the review afterwards (key question 11).
- A title test for every chart shown to a leader: can the title be read as a sentence with a verb that states the point ("Backups fell by a third on Monday"), and does the chart show exactly that? The title-slant research is the reason for the second half.
- Duarte's DataPOV and the "bottom line" of key question 1 are the same sentence: a position, what is at stake, and the action. A status brief can be checked for all three.
- Knaflic's fourth lesson with the declutter study gives the cheapest improvement to a text-heavy screen: one thing in the status colour, everything else muted, before any text is cut.

### Gaps
- Knaflic's "Big Idea" and "three-minute story" *(background)*: chapter 1 asks for a three-minute version of the story and a Big Idea in one sentence that states your point of view, says what is at stake and is a complete sentence, credited to Duarte's *Resonate* (2010). Not returned by the search; verify.
- Zelazny *(background)*: he asks for a "message title" that states the chart's point in place of a topic title, and names five kinds of comparison (component, item, time series, frequency distribution, correlation). "Action title" is consulting usage for the same thing. Verify in the book.
- No evidence was found that a three-act or any other narrative structure improves executives' comprehension or decisions; the support is authority and practice.
- McKinsey and HBR pieces on data storytelling for executives were not searched.

## 8. Explaining technical data-engineering ideas (lineage, schema drift, late or missing data, backfills, data contracts, medallion layers) to non-technical readers: analogies, layered explanations, glossaries, what to leave out

### Takeaway
This question was not searched: the budget ran out before its queries ran. What the other searches show is one transferable pattern: the vocabularies leaders already read define each state by what the reader experiences, not by its mechanism. No source on analogies, layered explanation or glossaries for these terms was retrieved.

### Cited Findings
- Statuspage defines its states by experience, not cause: degraded performance is "working but is slow or otherwise impacted in a minor way"; a partial outage "might be broken for that subset of customers but is working for the rest". — [Atlassian, Show service status with components](https://support.atlassian.com/statuspage/docs/show-service-status-with-components/) *(one result)*
- PagerDuty's rule and example: scope in terms customers understand, "Users may experience errors when uploading files." — [PagerDuty, status page best practices, undated](https://www.pagerduty.com/resources/outages/learn/status-page-best-practices/) *(one result)*
- Tableau's warnings are plain words a reader needs no training for: Stale data, Under maintenance, Deprecated, Warning. — [Tableau help, Set a Data Quality Warning](https://help.tableau.com/current/online/en-us/dm_dqw.htm) *(one result)*
- DAMA UK's paper explains each quality dimension as a question a layperson can answer: are all the items recorded; can the data be matched across stores; does it match the rules; does it reflect the real world. — [copy of the 2013 paper](https://www.sbctc.edu/resources/documents/colleges-staff/commissions-councils/dgc/dama-data-quality.pdf) *(one result)*
- Freshness explained by an example, not a definition: a check confirms that new sales records landed by the expected morning time. — [Splunk, undated](https://www.splunk.com/en_us/blog/learn/data-observability.html) *(one result)*
- Lineage explained by its use: "which dashboards or machine learning models will break" and where a failure began. — [Databricks glossary, data observability](https://www.databricks.com/glossary/data-observability) *(one result)*
- Tone: "plain, specific, slightly boring". Level: "an appropriate level of detail for the reader". — [OpenStatus, undated](https://www.openstatus.dev/guides/incident-communication); [Google SRE, Incident Management Guide, undated](https://sre.google/resources/practices-and-processes/incident-management-guide/) *(one result each)*

### Inferences
- Say the consequence, keep the mechanism's name for a glossary. Proposed wordings on that pattern (mine, not from a source, and untested):
  - Late data: "Tuesday's file has not arrived. The figures run to Monday."
  - Missing data: "Tuesday's file came with a third of its usual rows."
  - Schema drift: "The file's columns changed: `AppID` where `app_id` was. Nothing was read from it until someone confirms they are the same."
  - Backfill or restatement: "Tuesday's figures were corrected on Thursday. The figures as first published are kept."
  - Lineage: "what this report is built from, and what is built from it."
  - Data contract: "what the sender has promised about this table: its columns, when it arrives, who to ask."
  - Medallion layers: "as received, then cleaned and joined, then ready to read."
- Three layers, each complete on its own: one line (the consequence); one short paragraph (what happened and what was done); the technical term with its definition, a tap away. This is the appendix rule of key question 1 applied to vocabulary.
- What to leave out of the first layer: tool names, layer names, check names, hashes, row counts without a comparison. What to keep: the day, the thing a reader knows by name (the report, the product), a number with its usual value, and who decided.
- A glossary earns its place only as the third layer. A leader should never need it to read the first line.

### Gaps
- Everything specific to this question is unsearched: analogies for lineage, schema drift, late data, backfills, contracts and layers; evidence on whether analogies help or mislead; glossary design; what readers of data reports misunderstand.
- Medallion architecture *(background)*: Databricks' glossary defines it as a design pattern that organises data in a lakehouse so that its structure and quality improve step by step through bronze, silver and gold tables, also called "multi-hop". Verify the wording.
- Plain language and experts *(background)*: NN/g's "Plain Language Is for Everyone, Even Experts" (2017) reports that specialists also prefer plain, scannable text; GOV.UK's writing guidance cites research in which 80% of people preferred sentences in clear English, the more so the more specialist their knowledge. The US Federal Plain Language Guidelines (2011) ask for common words, short sentences and a definition for any term that cannot be avoided. Verify each before citing.
- Data contracts *(background)*: the Open Data Contract Standard (Bitol, under the Linux Foundation) is the open specification; Andrew Jones's *Driving Data Quality with Data Contracts* (2023) is the book most cited. Not searched.
- Queries to run: `explain data lineage non-technical stakeholders`, `medallion architecture bronze silver gold glossary`, `NN/g plain language experts`, `analogies technical communication evidence misconceptions`, `data contract explained business`.

## 9. Machine-written summaries and digests: Tableau Pulse, Power BI smart narratives, metric digests, AI incident summaries in observability tools; evidence on trust and usefulness; guidance on wording uncertainty

### Takeaway
This question was not searched: the budget ran out before its queries ran. The little that the other searches and this repository's earlier notes hold points one way: the summaries that are trusted are written from measured facts with the evidence beside them, and a person sends them. Nothing here is evidence on whether readers trust or act on machine-written data summaries.

### Cited Findings
- PagerDuty describes AI-drafted status updates for internal and external audiences from one captured context; this is product marketing. — [PagerDuty, stakeholder communication, undated](https://www.pagerduty.com/platform/incident-management/stakeholder-communication/) *(one result; vendor marketing, and the summary did not say which PagerDuty page)*
- PagerDuty's templated updates are previewed and edited by a person before they are sent: select the template, preview, edit, send. — [PagerDuty docs, Status Update Templates](https://support.pagerduty.com/docs/status-update-templates) *(one result)*
- Tableau Pulse explains a metric's change with an expected-range band and its top drivers and detractors. — [Tableau help, Pulse insight types](https://help.tableau.com/current/online/en-us/pulse_insights_platform_insight_types.htm) *(earlier notes)*
- Power BI's Analyze explains a point against the one before it as a waterfall. — [Microsoft Learn, Analyze](https://learn.microsoft.com/power-bi/consumer/end-user-analyze-visuals) *(earlier notes)*
- Bitsight's daily report says in words that a rating rose, fell or held steady, and splits a change by risk vector. — [Bitsight help, Daily Ratings Change Report](https://help.bitsighttech.com/hc/en-us/articles/36078394828311-Daily-Ratings-Change-Report) *(earlier notes)*
- A tool that automates a warning also automates its removal: Tableau sets a data quality warning when a refresh fails and clears it after a later success. — [Tableau help, Set a Data Quality Warning](https://help.tableau.com/current/online/en-us/dm_dqw.htm) *(one result)*
- Uncertainty reads better as counts of outcomes ("1 in 10") than as a percentage, and trust is calibrated by saying how well a model does, not only what it found. — [this repository's notes of 11 Nov 2026](../../docs/research/ui-news-models-remedies.md), citing Kay et al. (CHI 2016), Google's PAIR guidebook and Microsoft's HAX guidelines *(earlier notes; those notes name the sources and give no URLs for them)*

### Inferences
- A summary written by rule from recorded facts (the day's state, the counts, the decision and who made it) can be checked sentence by sentence against the record. That is a different thing from a model's free summary, and the screen should let a reader see which one they are reading.
- The sequence the incident tools use is draft, preview, edit, send. A machine-written leadership update should not skip the person: the engineer's name on it is part of why it is believed.
- A missing fact is left out, never written around. This repository already holds its brief to that; it is the right rule for any digest.
- For uncertainty, two wordings to prefer, both checkable: counts over percentages ("on 3 of the last 90 days"), and known against unknown said separately ("we know the file is short; we don't yet know why").

### Gaps
- **Not searched**: Tableau Pulse's summaries and digests; Power BI's smart narrative and its Copilot successor; AI incident summaries in Datadog, incident.io, PagerDuty or the data observability tools; any study of trust in, or usefulness of, machine-written data summaries.
- Tableau Pulse *(background)*: generally available since February 2024; a reader follows metrics and receives a digest by email or Slack; the insights are found by statistical rules and then summarised in language by a generative model. Verify against current documentation.
- Power BI *(background)*: the smart narrative visual writes text with live values from the visuals on a page (preview in 2020); Microsoft has since added a Copilot narrative visual. Verify the current state.
- Accuracy of AI summaries *(background, and indirect: consumer assistants answering news questions, not data tools)*: a BBC study of February 2025 found significant issues in 51% of AI answers about the news, with factual errors in 19% of answers that cited BBC content; an EBU and BBC study of October 2025 across 22 broadcasters found at least one significant issue in 45% of answers, with sourcing problems in 31%. Verify the figures before citing.
- Auto-generated insights read as causal *(background, from memory)*: Law and colleagues (CHI 2021, "Causal Perception in Question-Answering Systems") found that readers drew causal conclusions from automatically generated correlational statements, and that a warning reduced it. This bears on the phrase "top drivers". Verify the paper.
- Wording uncertainty *(background)*: the IPCC's calibrated terms give each phrase a range (virtually certain 99–100%, very likely 90–100%, likely 66–100%, about as likely as not 33–66%, unlikely 0–33%, very unlikely 0–10%); Budescu and colleagues (2009, 2014) found readers interpret the words alone as closer to 50% than intended and recommended printing the numbers beside the words; Sherman Kent's "Words of Estimative Probability" (1964) and the US intelligence community's ICD 203 scale (almost no chance 1–5% up to almost certain 95–99%) are the intelligence precedents. Crisis-communication guidance (the CDC's CERC) asks for what is known, what is not known, and what is being done to find out. Verify each.
- Queries to run: `Tableau Pulse insight summary digest documentation`, `Power BI smart narrative Copilot narrative visual`, `AI incident summary accuracy evaluation`, `natural language generation dashboards trust study`, `verbal probability expressions IPCC Budescu`, `ICD 203 estimative language`.

## 10. Share-out formats: one-page summaries, weekly digests by email or chat, shareable links and images, PDF or print, presenting from the tool itself; certification or trust badges on datasets; service-level reporting for data products

### Takeaway
The share-out formats with documentation behind them are the ones that carry trust to where the data is read: an embedded health tile (dbt), a certification badge and a warning (Tableau), endorsement badges (Fabric), certified and deprecated tags (Databricks), and status updates pushed to subscribers by email, text and push (PagerDuty). Each badge names who may grant it. One-pagers, weekly digests, PDF and presenting from the tool were not searched.

### Cited Findings

**Trust marks on the data itself**

- dbt's data health tile is embedded by iFrame or URL in the dashboard (examples for Omni, Power BI, Tableau, Sigma), tied to an exposure of type `dashboard`, needs an Enterprise-tier plan and a metadata-only token, and shows failure, pass or stale. It replaces older job-based tiles. — [dbt docs, Data health tile](https://docs.getdbt.com/docs/explore/data-tile) *(several result pages of the same documentation; some carry a beta or preview label)*
- Tableau certification: a green badge or check mark, the certifier's notes on click or hover, a higher search rank; certifying "requires being a Server or Site Administrator". — [Tableau help, certification](https://help.tableau.com/current/online/en-us/datasource_certified.htm) *(several result pages)*
- Tableau data quality warnings: four built-in kinds, two levels of visibility, shown on downstream assets, a notification on opening an affected view, and automatic warnings on a failed refresh. — [Tableau help, Set a Data Quality Warning](https://help.tableau.com/current/online/en-us/dm_dqw.htm) *(several result pages)*
- Fabric and Power BI: Promoted (anyone with write access to the item), Certified and Master data (only people the administrator names; greyed out for everyone else). Dashboards themselves cannot be endorsed. — [Microsoft Learn, Endorsement overview](https://learn.microsoft.com/en-us/fabric/governance/endorsement-overview) *(several result pages)*
- Databricks: a certified or deprecated system tag beside the object's name wherever it is listed, set by people with the permission or by an automation that tags every table meeting conditions. — [Databricks docs, certify and deprecate](https://docs.databricks.com/aws/en/data-governance/unity-catalog/certify-deprecate-data) *(several result pages; tag naming differs between versions)*
- Monte Carlo writes about a data certification programme as the alternative to asking the data engineer what can be trusted. — [Monte Carlo, Stop treating your data engineer like a data catalog, undated](https://www.montecarlodata.com/blog-stop-treating-your-data-engineer-like-a-data-catalog-and-how-to-build-a-data-certification-program/) *(one result; title only)*

**Service-level reporting for data products**

- Monte Carlo's Data Product Dashboard (1 August 2023) exists "to share high-level stats about data product reliability with downstream stakeholders, executives"; its Data Reliability Dashboard (October 2022) is described as aligning data teams and business stakeholders, with measures by domain. — [Help Net Security, 1 Aug 2023](https://www.helpnetsecurity.com/2023/08/01/monte-carlo-data-product-dashboard); [Monte Carlo, announcement, 2022](https://www.montecarlodata.com/announcing-monte-carlos-data-reliability-dashboard-a-better-way-understand-the-health-of-your-data/) *(several results, vendor)*
- Statuspage publishes the service-level record as the page itself: 90 days on the front and the full history at `/uptime`. — [Atlassian, Display historical uptime of components](https://support.atlassian.com/statuspage/docs/display-historical-uptime-of-components) *(several results)*

**Pushed updates**

- PagerDuty: stakeholders subscribe to an incident or a business service; one templated text goes out as push, email and SMS. — [PagerDuty docs, Communicate with Stakeholders](https://support.pagerduty.com/docs/communicate-with-stakeholders); [PagerDuty docs, Status Update Templates](https://support.pagerduty.com/docs/status-update-templates) *(one result each)*
- Google's communications role sends its periodic updates "usually via email". — [Google SRE book, Managing Incidents, 2016](https://sre.google/sre-book/managing-incidents/) *(one result)*
- Statuspage has a status embed widget for other sites. — [Atlassian Community question](https://community.atlassian.com/forums/Statuspage-questions/Looking-for-documentation-on-Status-Embed-Widget-Incident-Status/qaq-p/2556764) *(one result; title only)*

### Inferences
- A badge is believed for three reasons that the documentation makes explicit, and each is a design requirement: who may grant it is restricted and named; the reason is one tap away (Tableau's note); and it can be withdrawn or contradicted automatically (a warning when a refresh fails).
- The useful unit to share is small and self-contained: a state word, the product's name, the time, one sentence, and a link back. dbt's tile, a Statuspage embed and a PagerDuty text are all that unit at different sizes.
- For a daily pipeline that already signs and records each day, the equivalent of certification is a mark that a product's latest day passed its gates or was decided and published, with who decided. It should be embeddable beside the numbers and should change to a warning by itself when a later day is paused.
- A weekly or monthly digest is exception reporting in the form of key question 5: one line of counts, then only the days that were not normal, each with its decision; the strip of days as an image.
- Formats ranked by how far they travel unchanged: plain text (chat, email, text message); an image of one screen; a link to the live day; a page that prints. A share-out should be designed as text first, since every other format can hold it.

### Gaps
- **Not searched**: one-page summaries; weekly digests by email or chat (what is on them, how long, open rates); PDF and print conventions; presenting live from a tool; shareable images.
- dbt's naming *(background)*: the health signals were introduced as "trust signals" and renamed "data health signals". The results show only the current name.
- Atlan's, Collibra's and Alation's certification and trust badges were not searched.
- Statuspage's subscriber channels *(background)*: email, SMS, webhook, Slack and RSS or Atom. Verify.
- Subscriptions in BI tools *(background)*: Tableau, Power BI and Looker send a scheduled snapshot of a view by email as an image or PDF; Tableau Pulse sends digests of followed metrics by email and Slack. Not searched.
- No evidence was found on which share-out format leaders actually read.
- Queries to run: `one-page status report template executive what to include`, `weekly data quality digest email Slack`, `Atlan trust signals certified badge`, `Tableau Pulse digest email Slack`.

## 11. Post-incident reviews and operational reviews for data (blameless postmortems, weekly ops reviews): what format leaders actually read

### Takeaway
This question was not searched: the budget ran out before its queries ran. The only search-backed facts are that Google keeps a live incident document updated on a stated rhythm and that one Atlassian status page lists Postmortem as an incident's last status, so the review is published in the same thread as the updates. Everything else here is background knowledge to verify, and no evidence was found on which review format leaders read.

### Cited Findings
- Google's example incident state document is a live record kept during the incident, updated "at least every four hours and at handoff of Comms Lead role"; the communications role may keep it current. — [Google SRE book, example incident state document, 2016](https://sre.google/sre-book/incident-document/); [Google SRE book, Managing Incidents, 2016](https://sre.google/sre-book/managing-incidents/) *(one result each)*
- One Atlassian status page API lists Postmortem among the incident statuses, after Resolved. — [Atlassian Support status API](https://support.status.atlassian.com/api) *(one result)*
- A check for dishonest reporting that an operational review can run: read the last four status reports against what then happened. — [Panorama Consulting, undated](https://www.panorama-consulting.com/system-integrator-status-report-erp-watermelon-projects/) *(one result; the summary did not say which page)*
- Monte Carlo's reliability dashboard gives a review its measures: incidents, time to response and time to resolution, by domain. — [Monte Carlo, announcement, 2022](https://www.montecarlodata.com/announcing-monte-carlos-data-reliability-dashboard-a-better-way-understand-the-health-of-your-data/) *(one result, vendor)*
- A board pack in current use presents its measures as process-control charts with the two icons of key question 5. — [West Suffolk NHS trust board pack, 31 July 2026](https://www.wsh.nhs.uk/asset-library/trust-board-meeting-pack-31-july-20261.pdf) *(one result)*

### Inferences
- The review a leader reads is the last update in the thread they were already following, not a separate document: the same order (what happened, impact, cause, fix), now with what will prevent it, and the same plain tone.
- A pipeline that keeps every day's state, decision and correction can write most of a review itself: the timeline, the impact (which products, which days, what readers saw), who decided what and when. The cause beyond the recorded facts and the prevention are the parts a person has to write.
- A weekly or monthly operational review for data is the month's record read as exceptions: counts in one line; each day that was not normal with its decision; the trend judged by a rule; and one or two things to change. This is an inference from key questions 3 and 5, not a sourced format.

### Gaps
- **Not searched**: Google's postmortem chapter and template; Atlassian's and PagerDuty's postmortem guides; Amazon's weekly business review and correction-of-error format; data-team incident reviews (Monte Carlo, dbt, Bigeye); any evidence on what leaders read.
- Google's postmortem *(background)*: the SRE book (2016), chapter 15, "Postmortem Culture: Learning from Failure", and its example postmortem use the sections summary, impact, root causes, trigger, resolution, detection, action items (each with an owner), lessons learned (what went well, what went wrong, where we got lucky) and a timeline; "blameless" means the review looks at causes in systems and process and not at who erred. Verify the section names.
- Amazon's weekly business review *(background)*: Bryar and Carr, *Working Backwards* (2021), chapter 6, describe a deck that is mostly charts and tables with little prose; each chart sets the trailing six weeks beside the trailing twelve months against the prior year; input measures are watched ahead of output measures; owners speak only to the variances, and expected ones are passed over quickly; anecdotes and exceptions sit beside the numbers. Verify.
- Incident review formats *(background)*: PagerDuty and Atlassian publish postmortem templates of much the same sections as Google's; Amazon's correction-of-error document uses the "five whys". Not searched.
- Queries to run: `Google SRE postmortem culture example postmortem sections`, `Amazon weekly business review Working Backwards format`, `data incident postmortem template data team`, `postmortem executive summary what leaders read`, `blameless postmortem evidence`.
