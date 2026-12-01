# Pipeline diagnosis tools: what is on screen from "something is wrong" to cause, impact and a recorded decision

Research notes, 2026-11-29. How to read them:

- **Method.** Web search only: page fetching is blocked in this environment, so every finding is a search result's
  extract or the search tool's summary of the result pages, never a page read in full. No screenshot could be seen, so
  colours, positions and exact labels are reported only where a text source states them. No query named or described
  the private product.
- **The search budget ran out.** The budget is shared by every researcher in the run and was used up after 44 of my
  searches. Two planned searches returned nothing for that reason (Google SRE alerting; critiques of calendar heatmaps)
  and no follow-up search could be made. Each section's Gaps lists the queries that were not run.
- **Tags.** *one source*: the claim rests on a single result page. *vendor*: the vendor's own description, not
  independently checked. *third party*: a review, a blog or a customer's page. *earlier notes*: taken from this
  repository's earlier research files (`docs/research/…`, November 2026) with the URL those notes recorded; that work
  was also read as search extracts or from public repositories and was **not re-verified today**. *background*: my own
  knowledge up to mid-2026, from no search; such items appear only under Gaps, as leads to check.
- **Dates.** A date is given where the result carried one. A source with no date is a live documentation or product
  page as indexed on 2026-11-29. *Possibly stale* marks a UI description from before 2024.
- **Quotations** reproduce wording as the search tool's extract gave it. They were not checked against the page.
- **URLs not pinned.** Where the search tool summarised several result pages without saying which page said what, the
  candidates are all listed and the claim is marked *URL not pinned*.

## 1. Tool by tool: what the landing view shows, and how a problem is triaged and investigated

### Takeaway

The same skeleton recurs across orchestrators, observability tools and catalogs: a landing view that rolls each asset
up to one of three or four health states and puts what is wrong first; a problem page or drawer that sets the evidence
beside lineage in both directions; and a short list of statuses a person sets. Tools differ in where they start (runs
for orchestrators, alerts for observability tools, assets for catalogs). Since 2025 several observability vendors
describe an AI agent on the alert that proposes a cause; Monte Carlo's is the only one whose output is documented in
detail (a cause, its evidence, a checklist to verify it).

### Cited Findings

#### Renames and acquisitions that affect the list (as of November 2026)

- **Metaplane is Datadog's.** Datadog announced the acquisition on 2025-04-23; the product was first sold as
  "Metaplane by Datadog"; the team was to rewrite it on Datadog's platform, after which customers must move to Datadog;
  a later article says it is marketed as "Data Observability". —
  [Datadog blog](https://www.datadoghq.com/blog/datadog-acquires-metaplane/);
  [TechTarget](https://www.techtarget.com/it-infrastructure/news/366622986/Datadog-sees-data-observability-join-DevOps-adds-Metaplane);
  [Metaplane FAQ](https://www.metaplane.dev/blog/metaplane-by-datadog-faq);
  [Cloudspress](https://www.cloudspress.com/datadog-acquires-metaplane-to-bring-data-observability-into-its-ai-reliability-push/)
- **dbt Labs merged with Fivetran.** Announced 2025-10-13, closed 2026-06-01; the company first operates as
  "Fivetran + dbt Labs". —
  [BigDATAwire](https://www.hpcwire.com/bigdatawire/this-just-in/fivetran-dbt-labs-complete-merger-to-create-the-data-infrastructure-for-trusted-ai-agents/);
  [citybiz](https://www.citybiz.co/article/853532/fivetran-and-dbt-labs-complete-merger-to-build-ai-data-infrastructure-platform/)
- **dbt Explorer is now "Catalog"** in dbt's documentation (the Explorer page is titled "Discover data with Catalog");
  older blog posts still say Explorer. The date of the rename was not in any result. —
  [dbt docs](https://docs.getdbt.com/docs/explore/explore-projects) *(one source)*
- **Google Dataplex is now Knowledge Catalog.** "As of April 10, 2026, Dataplex Universal Catalog is now called
  Knowledge Catalog"; API, CLI and IAM names are unchanged. —
  [Google Cloud FAQ](https://docs.cloud.google.com/knowledge-catalog/docs/faq);
  [product page](https://cloud.google.com/products/knowledge-catalog)
- **Monte Carlo repositioned.** Its newer pages are at montecarlo.ai (older ones remain at montecarlodata.com); a post
  by its chief executive (about May 2026, by the result's age) presents it as an "agent trust platform" for monitoring
  and troubleshooting AI agents and the data behind them. Its docs call incidents "alerts" (the page at `/docs/interacting-with-incidents` is titled "Interacting
  with Alerts"). — [Monte Carlo blog](https://montecarlo.ai/blog-new-era-monte-carlo);
  [Monte Carlo docs](https://docs.getmontecarlo.com/docs/interacting-with-incidents)
- **Databricks names.** Pipeline docs sit under `ldp` (Lakeflow Declarative Pipelines; an older page under `dlt` has
  the same title), jobs are "Lakeflow Jobs", and what was Lakehouse Monitoring is "Data quality monitoring" (its product
  page URL still says `lakehouse-monitoring`). — [pipelines](https://docs.databricks.com/aws/en/ldp/monitoring-ui);
  [older URL](https://docs.databricks.com/gcp/en/dlt/monitoring-ui);
  [product page](https://www.databricks.com/product/machine-learning/lakehouse-monitoring)
- **Acceldata** launched "Agentic Data Management" on 2025-02-27 (generally available 2025-08-27) and now markets an
  "Autonomous Data & AI platform". —
  [launch](https://www.acceldata.io/newsroom/acceldata-launches-industrys-first-agentic-data-management-platform);
  [GA](https://acceldata.io/newsroom/acceldata-announces-general-availability-of-agentic-data-management-adm)
- **Datafold** has closed its Classic app (custom SQL monitors) to new organisations; the current app is data diffs,
  data diff monitors and migrations. — a Datafold-hosted page among
  [these docs](https://docs.datafold.com/data-monitoring/monitors/data-diff-monitors) (the search summary did not pin
  the exact URL) *(one source)*
- **Others.** One market guide lists Bigeye, Anomalo, Sifflet, Acceldata, Soda and Datafold as independent in July
  2026; a vendor database of the same period lists Bigeye as "Acquired" with no buyer named. The two conflict, and
  neither is a primary source. One article says Synq was acquired by Coalesce. —
  [market guide](https://dataobservability.ai/data-observability-market);
  [vendor database](https://funded4trading.com/artificial-intelligence/the-2026-data-observability-vendor-database-20-platforms-by-founding-year-funding-host/);
  [DataKitchen](https://datakitchen.io/blog/1-billion-ivc-investment-this-is-not-going-to-end-well/) *(third party)*
- **Versions seen.** Airflow's stable docs are for 3.4.0; OpenMetadata has docs for v1.12 and v2.0; Great Expectations
  results were mostly its 0.18 docs *(possibly stale)*. — [Airflow](https://airflow.apache.org/docs/apache-airflow/stable/ui.html);
  [OpenMetadata](https://docs.open-metadata.org/v2.0.x/how-to-guides/data-quality-observability/incident-manager/workflow);
  [GX](https://docs.greatexpectations.io/docs/0.18/cloud/)

#### Dagster and Dagster+

- **One health status per asset.** It combines the most recent materialization, freshness and asset checks; "the most
  elevated status" among the parts wins. Levels: Unknown, Healthy, Warning, Degraded. It is shown on the home page,
  across the asset catalog and in the asset lineage view, and assets can be grouped and filtered by it. —
  [Dagster docs: Asset health status](https://docs.dagster.io/guides/observe/asset-health-status);
  [Asset health reporting (labs)](https://docs.dagster.io/guides/labs/observability-update/asset-health) *(vendor docs)*
- **A stated limit.** Health counts materializations only for now; asset observations are to follow "soon" (the docs
  may lag the product). — [same](https://docs.dagster.io/guides/observe/asset-health-status) *(one source)*
- **States were refined after launch.** The changelog adds a red "failed partitions" state on the asset graph,
  separate loading, unknown and no-data states, and Warning instead of Degraded for an asset whose failed partitions
  are all waiting for an automatic retry. — [Dagster changelog](https://docs.dagster.io/about/changelog)
  *(one source; entries undated in the result)*
- **Alerts on a change of state, not on events.** An asset-health alert notifies once when the status changes, not
  each time an event occurs; external assets do not trigger it. —
  [Dagster docs: Alert policy types](https://dagster.io/docs/guides/observe/alerts/alert-policy-types) *(one source)*
- **The redesigned Dagster+ UI** (launch post about September 2025, by the result's age): a new home page, health and
  freshness monitoring, dashboards made from asset selections, and Insights with cost. The catalog searches by asset
  key, compute kind, group, code location, tags and owners and opens the global asset lineage. —
  [Dagster blog](https://dagster.io/blog/introducing-the-new-dagster-plus-ui);
  [asset catalog docs source](https://github.com/dagster-io/dagster/blob/master/docs/docs/guides/observe/asset-catalog/index.md)
  *(vendor)*
- **Lineage "facets"** choose which metadata each node shows (ownership, health, freshness, automation; later
  partitions). Insights reports success rate, freshness hit rate and **time to resolution** for any selection of
  assets. — [Dagster Summer Update](https://dagster.io/summer-update);
  [changelog](https://docs.dagster.io/about/changelog) *(vendor; undated in the result, probably summer 2025)*
- **Open-source UI.** The Overview page is "a high-level look at the activity in your Dagster deployment, across all
  code locations"; a job's page has its schedule or sensor, latest run and history. —
  [Dagster docs: webserver and UI](https://docs.dagster.io/concepts/webserver/ui) *(one source)*
- **Roll-up detail** *(earlier notes)*. The health popover writes fractions ("n/total checks failed") that link to the
  list already filtered; status filters carry counts; a collapsed group is "a single node showing rolled-up status
  counts for everything inside, including any nested groups"; the partition bar merges equal neighbours and splits
  them only when each gets 8 px. —
  [AssetHealthSummary source](https://github.com/dagster-io/dagster/blob/master/js_modules/ui-core/src/assets/AssetHealthSummary.tsx);
  [Groups docs source](https://github.com/dagster-io/dagster/blob/master/docs/docs/guides/build/assets/metadata-and-tags/groups.md);
  [PartitionStatus source](https://github.com/dagster-io/dagster/blob/master/js_modules/ui-core/src/partitions/PartitionStatus.tsx)
  (via `docs/research/flows-in-flows.md`, `ui-month-overview.md`)

#### Apache Airflow 3

- **Home page** is the default landing page: system health, Dag and task statistics and asset events, "useful for
  quickly assessing the health of your environment and identifying recent issues or asset-triggered events". —
  [Airflow docs: UI Overview (stable, 3.4.0)](https://airflow.apache.org/docs/apache-airflow/stable/ui.html)
  *(official docs)*
- A write-up says the home page links straight to Failed, Running and Active Dags and counts runs and task instances
  over a chosen interval. — [KC's notes](https://kcl10.com/blog/whats-new-in-apache-airflow-3/)
  *(one source; third party; undated)*
- **Dag list.** Each row has a bar chart of recent runs; a write-up adds that colour is success or failure and bar
  length is duration. — [Airflow docs](https://airflow.apache.org/docs/apache-airflow/stable/ui.html);
  [KC's notes](https://kcl10.com/blog/whats-new-in-apache-airflow-3/)
- **Dag details.** "A visual timeline of recent Dag runs and a log preview for failures". The grid is "the primary
  interface for inspecting Dag runs and task states" and includes "a mini Gantt-style timeline" of a task's duration. —
  [Airflow docs 3.3.1](https://airflow.apache.org/docs/apache-airflow/3.3.1/ui.html);
  [stable](https://airflow.apache.org/docs/apache-airflow/stable/ui.html)
- **Layout.** Grid and graph share one left panel and the reader picks one; the graph can overlay assets where tasks
  produce or consume them. The blogs disagree with the docs on how many views exist. —
  [Zhao](https://chengzhizhao.com/unboxing-apache-airflow-3-0-whats-new-whats-gone-and-why-it-matters/);
  [KC's notes](https://kcl10.com/blog/whats-new-in-apache-airflow-3/) *(third party)*
- **Assets.** An asset list grouped by name, with the Dags that consume each asset and the tasks that produce it; an
  asset graph with upstream producers and downstream consumers; recent asset events and the Dag runs they started; an
  event can be made by hand. — [Airflow docs](https://airflow.apache.org/docs/apache-airflow/stable/ui.html)
- **States and groups** *(earlier notes)*. Fourteen task states, each a colour and an icon; waiting for a person is a
  state of its own; a person's note is a corner mark on the cell; a collapsed task group takes the first state present
  in a fixed priority list, keeps a count of children per state and is drawn as two stacked cards (the worst state in
  front, the next behind); cells are a fixed 18 px behind a sticky label column. —
  [GridTI.tsx](https://github.com/apache/airflow/blob/main/airflow-core/src/airflow/ui/src/layouts/Details/Grid/GridTI.tsx);
  [grid service](https://github.com/apache/airflow/blob/main/airflow-core/src/airflow/api_fastapi/core_api/services/ui/grid.py);
  [grid constants](https://github.com/apache/airflow/blob/main/airflow-core/src/airflow/ui/src/layouts/Details/Grid/constants.ts)
  (via `flows-in-flows.md`, `ui-month-overview.md`)
- **Calendar** *(earlier notes)*. Airflow 2's calendar of a Dag's successes and failures was dropped in 3.0, users
  missed it, and 3.1 rebuilt it with filters. — [Airflow 3.1 blog](https://airflow.apache.org/blog/airflow-3.1.0/)
  (via `ui-month-overview.md`)

Complaints about the grid are in sections 5 and 11.

#### Prefect

- **Automations.** A trigger is a change in a flow run's state, or the absence of an expected event; templates cover
  common cases; in Prefect Cloud a notification can carry an AI-written one-line summary of the run's logs. —
  [Prefect docs: Automations](https://docs.prefect.io/v3/concepts/automations) *(one source)*
- **Incidents** (Prefect Cloud; beta in January 2024). Declared on the Incidents page or from a failed flow run, a
  work pool or a block through "Declare an incident", which links that resource. Severity is set at declaration and
  can change. The page shows active incidents with status, severity and impact. Automations can react to incident
  events (declared, resolved, severity updated), for instance by pausing work pools or notifying. —
  [Prefect docs: Incidents](https://docs.prefect.io/v3/automate/incidents);
  [changelog](https://www.prefect.io/changelog/incidents-now-available)
- **Flow-run graph.** Prefect's introduction says dependency graphs appear with no extra work; a community bot's
  answer says the graph is on the flow run's page and a node opens its state history, logs and retries. —
  [community answer](https://linen.prefect.io/t/30392316/ulva73b9p-when-i-run-a-flow-and-go-into-the-ui-with-the-brow)
  *(one source; low reliability: an automated forum reply)*

#### dbt platform (Catalog, formerly Explorer)

- **Data health signals.** Healthy, Caution, Degraded or Unknown, computed from test success, missing descriptions,
  missing tests and no build within 30 days; for a source the signal also carries freshness. Shown in the Health column
  of resource tables, on each resource's page and on nodes of the lineage graph, for models, sources and exposures. —
  [dbt docs: Data health signals](https://docs.getdbt.com/docs/explore/data-health-signals) *(vendor docs)*
- **Data health tiles.** An embeddable tile puts upstream health on a downstream dashboard; generally available in
  2024; Enterprise plans. — [2024 release notes](https://docs.getdbt.com/docs/dbt-versions/2024-release-notes);
  [dbt blog, November 2024](https://www.getdbt.com/blog/whats-new-in-dbt-cloud-november-2024)
- **Lineage and use.** Lineage and health signals are on every plan; column-level lineage is Enterprise only;
  exposures are drawn downstream; model query history (how often a model is queried) is offered as a further trust
  signal. — [dbt docs: Catalog](https://docs.getdbt.com/docs/explore/explore-projects);
  [downstream exposures](https://docs.getdbt.com/docs/explore/view-downstream-exposures);
  [dbt blog](https://www.getdbt.com/blog/dbt-explorer-collaboration-trust)
- *(earlier notes)* A model with no tests is Caution, so "no evidence" is not drawn as healthy; dbt tests are errors by
  default and "block downstream resources from running". —
  [health signals source](https://github.com/dbt-labs/docs.getdbt.com/blob/current/website/docs/docs/explore/data-health-signals.md);
  [build](https://github.com/dbt-labs/docs.getdbt.com/blob/current/website/docs/reference/commands/build.md)
  (via `flows-in-flows.md`)

#### Databricks (Lakeflow Jobs, pipelines, data quality monitoring)

- **Jobs: the matrix view** is a history of runs with each task's outcome per run; a task is unsuccessful "because it
  failed or because a dependent task failed". Multi-task jobs also have graph, timeline and list views; the timeline is
  for long tasks, dependencies and overlap. — [Databricks docs: monitor jobs](https://docs.databricks.com/aws/en/jobs/monitor)
- **Jobs: repair.** "Repair run" re-runs only the unsuccessful tasks and their dependents; the dialog lists them and
  takes parameter overrides; afterwards the matrix has **a new column for the repaired run**, and the duration shown
  covers every attempt. A run's success is decided by its leaf tasks. A "Diagnose Error" button (Databricks Assistant)
  on failed jobs is in Public Preview. The UI keeps runs for 60 days, system tables for 365. —
  [repair job failures](https://docs.databricks.com/aws/en/jobs/repair-job-failures);
  [system tables](https://learn.microsoft.com/en-us/azure/databricks/admin/system-tables/jobs)
- **Pipelines: the monitoring page** shows the pipeline graph colour-coded by status, per-table row counts and data
  quality metrics, update history and streaming backlog for the selected update. A failed update's errors appear in a
  bottom pane with "View logs"; the newer editor has an "Issues and Insights" panel with "View logs" and "Open in logs"
  beside each error. The event log is no longer shown by default on every update. —
  [monitoring UI](https://docs.databricks.com/aws/en/ldp/monitoring-ui);
  [Azure version](https://learn.microsoft.com/en-us/azure/databricks/ldp/monitoring-ui)
- **Pipelines: expectations.** Selecting a dataset with expectations opens a Data quality tab in the right sidebar
  with metrics for the warn and drop actions; fail records none, because the update stops at the first invalid record.
  A prebuilt dashboard charts "rows failed and maximum failure percentage over time". —
  [expectations](https://docs.databricks.com/aws/en/ldp/expectations);
  [monitor and query events](https://docs.databricks.com/aws/en/ldp/monitor-and-query-events)
- **Data quality monitoring.** Anomaly detection is switched on per schema; a background job learns each table's
  history. Freshness: a per-table model predicts the next commit and an unusually late one marks the table stale.
  Completeness: the rows expected in the last 24 hours, as a predicted range. Results go to a system table and to
  Catalog Explorer; "intelligent scanning" checks important tables and skips low-impact ones. —
  [anomaly detection](https://docs.databricks.com/aws/en/data-governance/unity-catalog/data-quality-monitoring/anomaly-detection);
  [overview](https://docs.databricks.com/aws/en/data-governance/unity-catalog/data-quality-monitoring/)
- **Limits and status.** Completeness does not count the share of nulls, zeros or NaN (Databricks' documentation as
  quoted by a third-party page); a third party says views and foreign tables are not covered. A third-party tracker
  gives Public Preview on 2026-02-02 and general availability on 2026-10-29, with percent null, completeness slicing
  and a "recently resolved incidents" view still in Beta. —
  [Decube](https://www.decube.io/post/what-unity-catalog-covers-and-what-it-does-not);
  [DataExpert](https://www.dataexpert.io/blog/databricks-anomaly-detection-data-pipelines);
  [brickster.ai](https://www.brickster.ai/roadmap/data-quality-monitoring-anomaly-detection)
  *(third party; URL not pinned for the first two claims; the dates are unverified against Databricks' release notes)*

#### Monte Carlo

- **Alerts feed.** A list of past and ongoing alerts, each row a summary. Filters on the left: status, alert type,
  severity, priority, owner, table, schema, database, asset tag, linked issues. Each alert has a preview drawer. —
  [Monte Carlo docs: Alerts](https://docs.getmontecarlo.com/docs/incidents);
  [Interacting with Alerts](https://docs.getmontecarlo.com/docs/interacting-with-incidents)
- **On the alert.** Flags mark an alert that has "correlation" or "query" insights (automatic findings towards the
  cause). A Troubleshoot button starts the Troubleshooting agent, which checks data changes, system failures (Airflow,
  dbt) and code changes and walks lineage. "Metric investigation", on metric-monitor alerts, segments rows by field
  and compares time periods. — [Troubleshooting agent](https://docs.getmontecarlo.com/docs/troubleshooting-agent);
  [Metric investigation](https://docs.getmontecarlo.com/docs/metric-investigation);
  [Alerts](https://docs.getmontecarlo.com/docs/incidents)
- **Triage agent.** Assesses an alert from the anomaly data, failed or futile queries, downstream impact through
  lineage, 60 days of alert history, the business criticality of affected assets and recent query changes. —
  [Triage agent](https://docs.getmontecarlo.com/docs/triage-agent) *(one source)*
- **What the agents return.** A root cause, the evidence and a verification checklist; a later Remediation agent adds
  a class of cause, a proposal and a recommended action. A Monte Carlo post reports a case where the agent's hypothesis
  was wrong, and calls it a productive wrong: "it told us which model to read and which logic to scrutinize". The
  speed figures ("80%+ faster") are the vendor's. —
  [agent page](https://montecarlo.ai/platform/troubleshooting-agent);
  [remediation post](https://montecarlo.ai/blog-remediation-agent-ensures-every-analysis-ends-in-a-plan);
  [revenue-bug post](https://montecarlo.ai/blog-how-tsa-caught-16k-a-day-bug) *(vendor)*
- **Statuses.** No status (the default), Acknowledged, Investigating, Fixed (flagged and resolved), Expected (a change
  made in anticipation of it), No action needed, False positive. An alert can be marked as an incident with a severity
  SEV-1 to SEV-4. Integrations treat Fixed, Expected, No action needed and False positive as resolved. —
  [Table health docs](https://docs.getmontecarlo.com/docs/using-the-table-health-dashboard);
  [GitLab handbook](https://handbook.gitlab.com/handbook/enterprise-data/platform/monte-carlo/);
  [Flashduty](https://docs.flashduty.com/en/on-call/integration/alert-integration/alert-sources/monte-carlo);
  [Euno](https://docs.euno.ai/sources/data-observability/monte-carlo/monte-carlo-integration-discovered-resources);
  [PagerDuty integration](https://docs.getmontecarlo.com/docs/pagerduty)
- **The statuses do not train the detector.** A customer's guide says that Expected, No action needed and False
  positive give no feedback to the models that set thresholds. —
  [GitLab handbook](https://handbook.gitlab.com/handbook/enterprise-data/platform/monte-carlo/)
  *(one source; third party; undated; the vendor's own docs were not found saying either way)*
- **Routing and grouping.** Routing by domain, related alerts grouped by lineage into one, cause context attached to
  the notification. — [Monte Carlo platform page](https://www.montecarlodata.com/platform/data-lineage-impact/)
  *(vendor marketing)*
- **Label conflict.** Earlier notes recorded the set "none, acknowledged, work in progress, fixed, expected, no action
  needed"; today's results say "Investigating" and add "False positive". —
  [incident statuses](https://docs.getmontecarlo.com/docs/incident-statuses) (via `ui-month-overview.md`)

#### Bigeye

- **Issue statuses.** A new issue starts in Triage; Acknowledged says someone is investigating and mutes the issue for
  24 hours; Monitoring; Closed when the metric recovers. —
  [Change the Issue Status](https://docs.bigeye.com/docs/change-the-issue-status);
  [View Issues](https://docs.bigeye.com/docs/view-issues); [PagerDuty](https://docs.bigeye.com/docs/pagerduty)
- **Feedback that changes the threshold.** For an autothreshold, labelling an issue Anomalous keeps the threshold, so a
  similar value raises a new issue; labelling it Normal changes the threshold, and "you see fewer issues based on such
  anomalies in the future". The result did not say at which step the label is asked for. —
  [Change the Issue Status](https://docs.bigeye.com/docs/change-the-issue-status) *(one source)*
- **Lineage for grouping.** Bigeye "automatically traces your lineage graph" for issues downstream of a given issue
  and suggests them; related issues are merged into an incident, and the incident's status and assignee pass to every
  issue in it. — [Declaring an Incident](https://docs.bigeye.com/docs/incidents) *(one source)*
- **bigAI.** A third-party page says it writes plain-language descriptions of incidents and suggests resolutions, in
  private preview. — [Tools for Data](https://toolsfordata.com/tools/bigeye/) *(one source; third party)*

#### Soda

- **Anomaly dashboard.** A dataset's Anomalies tab shows the results of several automated anomaly checks as Dataset
  Metric tiles and Column Metrics; a tile or a column's name opens that check's Check History. A new check returns NOT
  EVALUATED until it has at least four measurements. —
  [Activate anomaly dashboards](https://docs.soda.io/soda-documentation/soda-v3/collaborate/anomaly-dashboard);
  [anomaly detection checks](https://docs.soda.io/soda-cl/anomaly-detection.html) *(v3 docs; some pages marked deprecated)*
- **Feedback on the chart.** Individual points on the check history graph can be marked, which "refines the
  algorithm's pattern recognition"; resetting the history recalibrates what counts as anomalous. —
  [same](https://docs.soda.io/soda-documentation/soda-v3/collaborate/anomaly-dashboard)
- **Incidents.** Opened from a failed or warning check result to track investigation and resolution; filtered by lead,
  status, reporter and severity. — [Incidents](https://docs.soda.io/manage-issues/incidents);
  [v3](https://docs.soda.io/soda-documentation/soda-v3/collaborate/incidents)
- *(earlier notes)* Two of Soda's own pages define its health score in opposite directions. —
  [organization dashboard](https://docs.soda.io/manage-issues/organization-dashboard) (via `ui-month-overview.md`)

#### Anomalo

The search summary did not tie each sentence to one URL; the result set was vendor pages
([data validation](https://www.anomalo.com/data-validation-tools/),
[data observability](https://www.anomalo.com/data-observability-tools/),
[Airbnb post](https://www.anomalo.com/blog/airbnb-quality-data-for-all/?gi=bfb7d9a6a840),
[Databricks post](https://anomalo.com/post/detecting-stale-missing-corrupted-and-anomalous-data-with-anomalo)) and
reviews ([Panoply](https://panoply.io/tools/anomalo/), [Tools for Data](https://toolsfordata.com/tools/anomalo/)).
All *vendor* or *third party*, none documentation.

- **Table page.** Each monitored table has a home page where checks are added and results read; a failing check is
  highlighted; "every table has a dashboard showing the latest status for all of the configured validation rules". An
  executive dashboard tracks quality across the warehouse. —
  [Databricks post](https://anomalo.com/post/detecting-stale-missing-corrupted-and-anomalous-data-with-anomalo);
  [data validation](https://www.anomalo.com/data-validation-tools/);
  [data observability](https://www.anomalo.com/data-observability-tools/) *(vendor; URL not pinned)*
- **Scope of a failure.** When a rule fails the UI shows how many records are affected, and a sample of "good" and
  "bad" rows can be downloaded. — [data validation](https://www.anomalo.com/data-validation-tools/);
  [unsupervised monitoring post](https://anomalo.com/post/unsupervised-data-monitoring) *(vendor; URL not pinned)*
- **Root cause.** For a failing check it runs "automated statistical analyses to identify if the issue is more common
  in any subset of the table", with a Root Cause Explanation section saying where the issue is concentrated; the
  summary visualization "changes to provide the most useful context depending on the check". A review describes the
  method as scoring every segment of every column, clustering segments that move together and labelling each
  unrelated, directional, insufficient or probable. —
  [Airbnb post](https://www.anomalo.com/blog/airbnb-quality-data-for-all/?gi=bfb7d9a6a840);
  [Databricks post](https://anomalo.com/post/detecting-stale-missing-corrupted-and-anomalous-data-with-anomalo);
  [Panoply](https://panoply.io/tools/anomalo/); [Tools for Data](https://toolsfordata.com/tools/anomalo/)
  *(vendor and third party; URL not pinned)*
- *(earlier notes)* The concentration is written as a contrast: "100% of anomalous rows are in NY vs 29.8% of
  population", with a WHERE clause that pulls those rows. —
  [Anomalo blog](https://anomalo.com/blog/root-causing-data-failures) (via `ui-check-visuals.md`)

#### Metaplane (Datadog)

- Before the acquisition: machine-learning monitors and column-level lineage "to prevent, detect and resolve data
  quality issues". After it: the stated aim is to tie data quality to upstream sources through Datadog's Data Streams
  Monitoring, Data Jobs Monitoring and APM. No description of the 2026 UI was found. —
  [Datadog press release](https://finance.yahoo.com/news/datadog-brings-observability-data-teams-120000765.html);
  [Metaplane FAQ](https://www.metaplane.dev/blog/metaplane-by-datadog-faq) *(vendor)*

#### Datafold

- **Diff results.** Tabs: Overview (rows that differ, keys present on one side only, schema differences), Schemas,
  Primary keys (missing and duplicate keys), Column profiles (each column's distribution in both tables side by side)
  and Values (both values for every key, highlighted where they diverge). A diff needs a key of one or more columns;
  the key need not be declared in the database. —
  [diff results](https://github.com/datafold/documentation/blob/main/introduction/data-diff/diff-results.md);
  [how Datafold diffs data](https://docs.datafold.com/data-diff/how-datafold-diffs-data);
  [what is a data diff](https://docs.datafold.com/data-diff/what-is-data-diff)
  *(some pages about 1,000 days old, so early 2024)*
- **In CI.** Reviews say a diff runs on every pull request so reviewers see the effect of a code change on data and BI
  assets. — [Tools for Data](https://toolsfordata.com/tools/datafold/); [Hokai](https://hokai.io/hub/tools/datafold)
  *(third party)*

Its column-level lineage design is in section 9.

#### Elementary

- **Two tiers.** The open-source report covers one dbt project: test results, table-level lineage, test coverage,
  basic alerts. Cloud adds learned anomaly detection, column-level lineage up to BI tools and incident management. —
  [OSS vs Cloud](https://docs.elementary-data.com/cloud/cloud-vs-oss)
- **Incidents.** An Incidents page of open incidents; each has a **detail drawer** with a lineage tab (upstream and
  downstream assets), a list of monitor cards and a chronological event history. Monitors can be detached into separate
  incidents; incidents can be merged; resolving one can close its linked ticket. —
  [Incident Management](https://docs.elementary-data.com/cloud/features/alerts-and-incidents/incident-management)
  *(one source; vendor docs)*

#### Sifflet

- **Incident as the one place.** "Lineage for root cause analysis, anomaly details, and downstream impact reports are
  brought together in one place"; the documented walk starts from a failed monitor and goes to the Lineage tab. Field-
  level lineage traces a problem to a column. A data product has its own Incidents tab. —
  [How to use incidents](https://docs.siffletdata.com/docs/how-to-utilise-an-incident);
  [lineage](https://siffletdata.com/product/data-lineage);
  [data product incidents](https://www.siffletdata.com/blog/data-product-incident-visibility-sifflet)
- **Agents.** Sage "connects lineage, logs, queries and change history" to name a likely cause; Forge suggests next
  steps and routes the incident to an owner. — [agents page](https://www.siffletdata.com/product-agents) *(vendor marketing)*

#### Acceldata

- Only positioning was found: agents that "detect, analyze, and resolve" issues; actions such as Slack alerts,
  stopping pipelines, opening Jira or ServiceNow tickets and tagging incidents. Nothing independent on its screens. —
  [resolve](https://acceldata.io/agentic-data-management/capabilities/resolve);
  [TechTarget](https://www.techtarget.com/data-technologies/news/366623394/Acceldata-launches-agentic-AI-powered-anomaly-detection)

#### Great Expectations (GX Cloud, Data Docs)

- **Validation timeline.** A run is a circle on a timeline; hovering one shows that run's details, including observed
  values. Historical results come with trend charts, and a change to an expectation is marked in them. —
  [Manage Validations (0.18)](https://docs.greatexpectations.io/docs/0.18/cloud/validations/manage_validations/);
  [Why GX Cloud (0.18)](https://docs.greatexpectations.io/docs/0.18/cloud/why_gx_cloud/) *(possibly stale: 0.18 docs)*
- **Observed values.** A result shows the observed value beside the expectation; value-set expectations mark each
  observed value as expected or unexpected. A GX post describes result formats that return observed values for
  aggregates and samples of unexpected values for sets. — [GX changelog](https://docs.greatexpectations.io/docs/core/changelog/);
  [GX blog](https://greatexpectations.io/blog/from-detection-to-diagnosis-root-cause-analysis-for-expectation-failures-in-gx-cloud/)
  *(undated in the result)*

#### Atlan

- **Impact from the graph.** The lineage graph's top-right menu opens an impact report with a Downstream view; the
  impacted-assets list carries asset metadata, BI source URLs and Atlan URLs. A column's sidebar has a Lineage tab with
  "View impact" and a depth setting. Reports download as CSV; graphs export as images. Lineage also covers "partial
  assets" (referenced in pipelines, not yet catalogued). —
  [demo](https://atlan.com/demos/impact-analysis-through-the-ui/);
  [export lineage](https://docs.atlan.com/product/capabilities/lineage/how-tos/download-and-export-lineage);
  [view lineage](https://docs.atlan.com/product/capabilities/lineage/how-tos/view-lineage);
  [partial assets](https://docs.atlan.com/product/capabilities/lineage/concepts/what-are-partial-assets)
- Atlan says it puts the "full blast radius" of a schema change in the GitHub or GitLab pull request. —
  [Atlan](https://atlan.com/column-level-lineage/) *(vendor marketing)*

#### DataHub

- Assertion results and open incidents sit on lineage nodes; a failed dashboard's view surfaces upstream tables with
  assertion failures or active incidents. A Data Health Dashboard filters by status, time range and ownership;
  incidents are tracked to resolution. A refreshed lineage graph was in private beta in Cloud v0.3.12 (about ten months
  old by the result's age; the beta may have ended). —
  [lineage](https://datahub.com/products/data-lineage/);
  [AI-ready lineage](https://datahub.com/blog/ai-ready-data-lineage/);
  [observability](https://datahub.com/products/data-observability/);
  [v0.3.12](https://datahub.com/blog/datahub-cloud-v0-3-12/) *(vendor)*
- *(earlier notes)* DataHub leaves tables with no assertion runs out of its health list. —
  [Data Health Dashboard](https://github.com/datahub-project/datahub/blob/master/docs/managed-datahub/observe/data-health-dashboard.md)
  (via `flows-in-flows.md`)

#### OpenMetadata

- **Incident Manager.** A failing test opens an incident. With an owner on the test case it is assigned
  automatically and shows Assigned; without one it shows New. Statuses: New, Ack, Assigned, Resolved. The flow is
  acknowledge, assign, update, and log the root cause. Each transition appends to a status history. In v2.0 the status
  menu was cut to the transitions the workflow allows (an Assigned incident can only be reassigned or resolved). A
  change set for the 2.0 line is titled "Grouped incidents" (undated in the result). —
  [Incident Manager (v1.12)](https://docs.open-metadata.org/v1.12.x/how-to-guides/data-quality-observability/incident-manager);
  [workflow (v2.0)](https://docs.open-metadata.org/v2.0.x/how-to-guides/data-quality-observability/incident-manager/workflow);
  [PR 36538](https://github.com/open-metadata/OpenMetadata/pull/36538);
  [PR 36397](https://github.com/open-metadata/OpenMetadata/pull/36397)

#### Collibra

- **Two lineages.** Technical lineage maps objects in source systems; business lineage shows the Collibra assets that
  stand for them. Technical lineage is a tab on an eligible asset's page, described as an interactive map from source
  to report with filtering and a zoom-out to a summary. A Collibra post says a failed check can be traced upstream "to
  the exact table and column". No observability screen of its own was found. —
  [Collibra docs](https://productresources.collibra.com/docs/collibra/latest/Content/CollibraDataLineage/co_collibra-data-lineage.htm);
  [factsheet](https://www.collibra.com/wp-content/uploads/Collibra-Lineage-Factsheet.pdf);
  [blog](https://www.collibra.com/blog/what-is-data-lineage) *(vendor)*

#### Palantir Foundry

- **Data Health.** The application filters or sorts datasets by status or name. A dataset's Health tab (in Dataset
  Preview) lists its checks, the monitoring rules grouped by monitoring view, and related schedule builds; "selecting
  any row reveals historical reports". A monitoring view is a collection of rules and checks that people subscribe to.
  — [Data Health](https://www.palantir.com/docs/foundry/observability/data-health);
  [Health checks](https://www.palantir.com/docs/foundry/health-checks/overview);
  [Dataset Preview](https://www.palantir.com/docs/foundry/dataset-preview/overview);
  [Monitoring views](https://www.palantir.com/docs/foundry/monitoring-views/overview)
- **Issues open and close themselves.** "Data Health will file an issue upon check failure" and can close it when the
  check recovers; watchers of a failed check are notified in the platform. —
  [Notifications and issues](https://www.palantir.com/docs/foundry/health-checks/notifications)
- **Data Lineage colouring modes.** The node colour options include Build status, Out-of-date, Data Health, Issues,
  Project and Resource type. Out-of-date separates stale against a direct parent from stale against a further
  ancestor, and stale data from stale logic. The FAQ's advice for a stale dataset is to colour by Build status and
  check each upstream resource, starting with whether a build is failing. A build timeline page exists. The legend's
  colours are in screenshots that could not be read. —
  [Node coloring](https://www.palantir.com/docs/foundry/data-lineage/node-coloring);
  [FAQ](https://www.palantir.com/docs/foundry/data-lineage/faq);
  [out-of-date datasets](https://www.palantir.com/docs/foundry/data-lineage/stale-datasets);
  [build timeline](https://www.palantir.com/docs/foundry/data-lineage/build-timeline)
- **March 2026.** Health checks also cover virtual and Iceberg tables, in the same Health tab. —
  [announcements](https://www.palantir.com/docs/foundry/announcements/2026-03)
- *(earlier notes)* A group's colour is "the most severe health check status of the group". The legend keeps "All
  monitors healthy", "No monitors configured" and "Not applicable" apart. A dataset whose upstream failed registers a
  cancelled build, not a failed one. A snoozed check is an overlay with who, when and why. The Health tab shows about
  ten past results per check (seen in a screenshot). Check groups are in sunset. —
  [Node coloring](https://www.palantir.com/docs/foundry/data-lineage/node-coloring);
  [Monitoring views](https://www.palantir.com/docs/foundry/monitoring-views/overview);
  [check types](https://www.palantir.com/docs/foundry/health-checks/check-types);
  [check groups](https://www.palantir.com/docs/foundry/monitoring-views/check-groups) (via `flows-in-flows.md`)

#### Snowflake Snowsight

- **Data Quality tab** (preview announced 2025-09-09): on a table or view, Data Quality then Monitoring. The number of
  failed checks across the object's data metric functions is at the top; below are results, run schedules and trends.
  A check is a metric function plus an expectation, and a breach is an "expectation violation". Anomaly detection flags
  a metric outside a predicted range, for volume and freshness. The tab also profiles the object (row counts, nulls,
  value distributions). — [Monitoring data quality checks in Snowsight](https://docs.snowflake.com/en/user-guide/data-quality-ui-monitor);
  [introduction](https://docs.snowflake.com/en/user-guide/data-quality-intro);
  [release note](https://docs.snowflake.com/en/release-notes/2025/other/2025-09-11-dq-ui)

#### Google Knowledge Catalog (formerly Dataplex)

- Data quality scan results can be published as catalog metadata (before, only in the console); the Lineage explorer
  panel filters and highlights lineage views (generally available). A third party says results also go to a BigQuery
  table, Cloud Logging and email, and that lineage is kept 30 days. —
  [release notes](https://docs.cloud.google.com/dataplex/docs/release-notes);
  [Belgavi lab](https://aicassindra.com/blogs/gcp/dataplex.html);
  [Data Stack Index](https://datastackindex.com/data-observability/tools/google-knowledge-catalog/)

### Inferences

- **Where each tool starts decides what its first screen can say.** Read across the findings above:

  | Tool | Starts from | What is listed first | Path to the cause | What is recorded |
  |---|---|---|---|---|
  | Dagster+ | assets | one health status on home, catalog and lineage; filter and group by it | the part of the roll-up that failed; lineage with chosen facets | one alert per change of status; time to resolution |
  | Airflow 3 | Dags and runs | health and counts; a run bar chart on each Dag row | grid cell, then task, then log; a log preview for failures | task states and notes |
  | Prefect | flow runs | not verified | graph node, then state history and logs | an incident with severity |
  | dbt | resources | Health column; signals on lineage nodes | lineage upstream; column lineage on Enterprise | nothing set by a person was found |
  | Databricks | job runs, pipeline updates, tables | the run matrix; a coloured pipeline graph | failed task and its error; expectations tab; logs on demand | a repair as a new column |
  | Monte Carlo | alerts | a feed with filters and a preview drawer | insight flags, segment investigation, an agent, lineage | status, severity, owner |
  | Bigeye | issues | issues by status | related issues along lineage, merged into an incident | status, plus feedback that moves the threshold |
  | Soda | checks | anomaly tiles per dataset; incidents | the check's history | incident; feedback on a point |
  | Anomalo | tables | each check's latest status | where bad rows concentrate; good and bad samples | not found |
  | Elementary | incidents | open incidents | a drawer: lineage, monitor cards, history | event history; linked ticket |
  | Foundry | datasets | datasets by health status | lineage recoloured by build status, staleness or health | an issue filed and closed by the check |
  | OpenMetadata | test failures | incidents, assigned to the owner | not found | status history and a written root cause |

- **Orchestrators answer "which step failed", observability tools answer "what in the data changed", catalogs answer
  "what does it touch".** No tool read covers all three on one screen; the observability vendors come closest by
  embedding lineage and orchestrator failures in the alert page.
- **The 2025 to 2026 shift is from showing evidence to proposing a cause.** Monte Carlo, Sifflet, Bigeye, Anomalo,
  Acceldata and Databricks all describe an assistant on the failure itself. Only Monte Carlo's output is described in
  enough detail to copy: cause, evidence, a checklist to verify, then a proposed action.

### Gaps

- **No screenshots were read**, so layout claims rest on prose. The docs pages cited would need opening in a browser
  to confirm positions, colours and labels.
- **Not found by search:** Dagster's run timeline and run page; Prefect's dashboard and the flow-run graph in its own
  docs; dbt's lineage lenses; the 2026 screens of Datadog's Data Observability; Acceldata's and Collibra's
  observability screens; lineage and task-graph views in Snowsight; how anomalies appear in Knowledge Catalog; a
  DataHub page describing an "Impact Analysis" tab; how OpenMetadata uses lineage in root cause.
- **Searches not run (budget):** "Dagster run timeline Gantt run page", "dbt Catalog lineage lenses", "Prefect
  dashboard flow runs", "Datadog Data Observability monitors UI 2026", "Snowsight task graph run history", "Databricks
  data quality monitoring root cause downstream impact", "DataHub incident stages", "Soda incident statuses",
  "OpenLineage Marquez UI".
- **Unverified background, as leads only** *(background)*:
  - Dagster's Overview has a timeline tab with one row per job and a bar per run coloured by run status; a run's page
    is a Gantt chart of steps over a structured event log, with re-execution from the failed step.
  - Airflow 3.0 was released in April 2025; 3.1 added human-in-the-loop tasks with a list of required actions.
  - Prefect's flow-run graph lays task runs on a time axis as bars whose length is their duration, coloured by state.
  - dbt's lineage has "lenses" that recolour nodes by latest run status, latest test status, materialization or layer.
  - Monte Carlo draws a monitor's history with the expected range as a shaded band and breached points marked; an
    alert's page lists affected downstream reports.
  - Soda's incident statuses are Reported, Investigating, Fixing, Resolved.
  - DataHub incidents carry a stage (triage, investigation, work in progress, fixed, no action required); the company
    was formerly Acryl Data.
  - OpenMetadata asks for a failure reason and a comment when an incident is resolved.
  - Databricks' anomaly detection lists, for an unhealthy table, its downstream impact and a likely upstream job.

## 2. Triage: the list of problems, severity, grouping, queues, ownership, default sort and filters

### Takeaway

The list is a filterable feed of alerts or incidents, with status, severity and owner as the main filters, a preview
that opens without leaving the list, and related alerts grouped along lineage or by hand. The defences against noise
are one notification per change of state, automatic assignment to an owner, and since 2025 an agent that assesses each
alert before a person does. No source documented a default sort order.

### Cited Findings

**The list**

- Monte Carlo's feed: each row a summary; filters for status, alert type, severity, priority, owner, table, schema,
  database, asset tag and linked issues; a preview drawer per alert. —
  [Monte Carlo docs](https://docs.getmontecarlo.com/docs/incidents)
- Elementary: an Incidents page of open incidents that a team works on together. —
  [Elementary docs](https://docs.elementary-data.com/cloud/features/alerts-and-incidents/incident-management)
- Soda: incidents filtered by lead, status, reporter and severity. — [Soda docs](https://docs.soda.io/manage-issues/incidents)
- DataHub: a Data Health Dashboard filtered by status, time range and ownership. —
  [DataHub](https://datahub.com/products/data-observability/) *(vendor)*
- Foundry: datasets filtered or sorted by health status or name. —
  [Palantir docs](https://www.palantir.com/docs/foundry/observability/data-health)
- Dagster+: the catalog filtered and grouped by health status. —
  [Dagster docs](https://docs.dagster.io/guides/observe/asset-health-status)

**Needs-attention queues**

- Buildkite's build sidebar lists steps grouped by state with **blocked and failed steps at the top**, and at first
  hides passed jobs; its docs recommend collapsing Waiting and Passed on large builds. —
  [Buildkite changelog 266](https://buildkite.com/resources/changelog/266-introducing-the-new-build-page-engineered-for-scale-and-flexibility/);
  [changelog 271](https://buildkite.com/resources/changelog/271-responding-to-feedback-for-the-new-build-page/);
  [build page docs](https://buildkite.com/docs/pipelines/build-page) *(2025)*
- *(earlier notes)* Datadog's Triggered Monitors page lists only alerting, warning and no-data monitors; Sentry's "For
  Review" holds new and regressed issues nobody has looked at; healthy rows are absent, not dimmed. GitHub's triage
  guide orders an inbox by "who am I blocking?". Cachet pins ongoing incidents above its dated timeline. —
  [Datadog](https://docs.datadoghq.com/monitors/manage/);
  [Sentry](https://docs.sentry.io/product/issues/states-triage/);
  [GitHub](https://docs.github.com/en/subscriptions-and-notifications/tutorials/customizing-a-workflow-for-triaging-your-notifications);
  [Cachet](https://github.com/cachethq/docs/blob/3.x/v3.x/guide/incidents.mdx) (via `ui-month-overview.md`)

**Severity and priority**

- Monte Carlo: severity exists once an alert is marked as an incident, SEV-1 to SEV-4; "priority" is a separate
  filter. — [Flashduty](https://docs.flashduty.com/en/on-call/integration/alert-integration/alert-sources/monte-carlo);
  [Euno](https://docs.euno.ai/sources/data-observability/monte-carlo/monte-carlo-integration-discovered-resources);
  [Monte Carlo docs](https://docs.getmontecarlo.com/docs/incidents)
- Prefect: severity is set when an incident is declared and updated as it develops. —
  [Prefect docs](https://docs.prefect.io/v3/automate/incidents)
- *(earlier notes)* PatternFly: status and severity are separate and not interchangeable; a severity scale has three
  to six levels. — [PatternFly](https://github.com/patternfly/patternfly-org/blob/main/packages/documentation-site/patternfly-docs/content/patterns/status-and-severity/status-and-severity.md)
  (via `ui-month-overview.md`)

**Grouping and de-duplication**

- By lineage, automatically: Bigeye suggests the issues downstream of an issue and merges them into an incident whose
  status and assignee pass to all of them; Monte Carlo describes "automated lineage grouping to collapse related
  incidents into one". — [Bigeye docs](https://docs.bigeye.com/docs/incidents);
  [Monte Carlo](https://www.montecarlodata.com/platform/data-lineage-impact/) *(the second is vendor marketing)*
- By hand: Elementary merges incidents and detaches monitors from one. —
  [Elementary docs](https://docs.elementary-data.com/cloud/features/alerts-and-incidents/incident-management)
- By state: Dagster's health alert fires once per change of status, not per event. —
  [Dagster docs](https://dagster.io/docs/guides/observe/alerts/alert-policy-types)
- By time: acknowledging a Bigeye issue mutes it for 24 hours. —
  [Bigeye docs](https://docs.bigeye.com/docs/change-the-issue-status)
- OpenMetadata has "grouped incidents" in its 2.0 line (known only from a change set's title). —
  [PR 36397](https://github.com/open-metadata/OpenMetadata/pull/36397) *(one source; undated in the result)*

**Ownership and assignment**

- OpenMetadata assigns a new incident to the test case's owner, and shows New only when there is none. —
  [OpenMetadata docs](https://docs.open-metadata.org/v1.12.x/how-to-guides/data-quality-observability/incident-manager)
- Foundry notifies the watchers of a failed check; people subscribe to monitoring views or single checks. —
  [Palantir docs](https://www.palantir.com/docs/foundry/health-checks/notifications)
- Monte Carlo routes by domain and filters by owner; its own guidance says "too many alerts without clear ownership"
  leads to alert fatigue. — [alert strategy](https://docs.getmontecarlo.com/docs/creating-an-alert-strategy-that-guarantees-action)
- Sifflet's Forge is described as routing incidents to the right owner. —
  [Sifflet](https://www.siffletdata.com/product-agents) *(vendor marketing)*

**Pre-assessment**

- Monte Carlo's Triage agent assesses each alert from anomaly data, failed queries, downstream impact, 60 days of
  alert history, business criticality and recent query changes. —
  [Triage agent](https://docs.getmontecarlo.com/docs/triage-agent) *(one source)*
- Databricks' "intelligent scanning" checks the most important tables and skips low-impact ones. —
  [Databricks docs](https://docs.databricks.com/aws/en/data-governance/unity-catalog/data-quality-monitoring/anomaly-detection)

**How much is too much**

- Monte Carlo's own report: when a channel gets more than 50 alerts a week, the rate of updates and responses falls
  by 15%. — [State of Data Quality](https://info.montecarlodata.com/hubfs/Assets%20-%20Guides,%20Ebooks,%20Reports/The%20State%20of%20Data%20Quality%20%20Key%20Insights%20from%2011%20Million+%20Tables.pdf)
  *(one source; vendor-authored; undated in the result)*
- *(earlier notes)* Clinical decision-support alerts are overridden 46 to 96% of the time; in one study acceptance of
  reminders fell 30% for each extra reminder. — [JMIR Med Inform 2020](https://medinform.jmir.org/2020/7/e15653);
  [study](https://pmc.ncbi.nlm.nih.gov/articles/PMC5387195) (via `ui-news-models-remedies.md`, `ui-month-overview.md`)

### Inferences

- **Importance is computed from what is downstream, not from the size of the anomaly.** Monte Carlo's triage inputs
  (business criticality, downstream impact, alert history) and Databricks' scanning both rank by who reads the table.
  A queue sorted by "what readers are waiting on" has precedent; a queue sorted by anomaly score was not found.
- **One cause, one row.** Every grouping device found (lineage merge, alert once per state, 24-hour mute) exists to
  stop one upstream fault from appearing as many rows. For a tool where one bad file holds several outputs, the unit of
  the list should be the cause, with the held outputs counted inside it.
- **"Waiting on a person" belongs above "failed".** Buildkite puts blocked steps with failed ones at the top; the
  earlier notes record that Airflow gives waiting-for-a-person its own state. A paused day is nearer to a blocked step
  than to a failed run.

### Gaps

- **Default sort order** of any tool's list: not documented in any result.
- **Queues per person** ("assigned to me"): not found beyond owner filters.
- **Searches not run (budget):** "Sentry issue stream default sort", "PagerDuty incident list grouping", "Monte Carlo
  alerts default view", "Datadog monitor triage".
- *(background)* Sentry's issue list defaults to unresolved issues sorted by last seen, with tabs such as For Review.

## 3. From symptom to cause, and showing the blast radius

### Takeaway

Tools get from symptom to cause in four ways, usually combined: recolour the graph by state and walk upstream to the
first failing node; split the bad rows by segment against the good ones; lay changes (queries, code, deployments) on
the anomaly's time axis; and, since 2025, an agent that tests hypotheses across all three and returns causes with
evidence. Blast radius is the same lineage walked downstream, counted, named down to dashboards and exportable.

### Cited Findings

**Walking the graph upstream**

- Foundry's documented method for a stale dataset: set the node colour to Build status and check each upstream
  resource, first for a failing build. Its Out-of-date colouring separates stale-against-parent from
  stale-against-ancestor and stale data from stale logic. — [Palantir FAQ](https://www.palantir.com/docs/foundry/data-lineage/faq);
  [out-of-date datasets](https://www.palantir.com/docs/foundry/data-lineage/stale-datasets)
- Databricks colour-codes the pipeline graph by status; in a job, a task is marked unsuccessful either "because it
  failed or because a dependent task failed". — [pipelines](https://docs.databricks.com/aws/en/ldp/monitoring-ui);
  [jobs](https://docs.databricks.com/aws/en/jobs/monitor)
- DataHub: a failed dashboard's view surfaces the upstream tables with failing assertions or open incidents. —
  [DataHub](https://datahub.com/products/data-lineage/) *(vendor)*
- dbt: health signals sit on lineage nodes, so a degraded parent is visible on the graph. —
  [dbt docs](https://docs.getdbt.com/docs/explore/data-health-signals)
- Elementary and Sifflet put a lineage tab inside the incident. —
  [Elementary](https://docs.elementary-data.com/cloud/features/alerts-and-incidents/incident-management);
  [Sifflet](https://docs.siffletdata.com/docs/how-to-utilise-an-incident)
- *(earlier notes)* Foundry tells a dataset whose own job failed from one that never ran because something upstream
  failed (a cancelled build). KNIME's workflow monitor "will automatically navigate to the level where the node that is
  causing the issue is present"; ComfyUI lifts an inner error to the outermost node that exposes it and keeps where it
  came from. — [check types](https://www.palantir.com/docs/foundry/health-checks/check-types);
  [KNIME](https://docs.knime.com/ap/latest/analytics_platform_user_guide/);
  [ComfyUI source](https://github.com/Comfy-Org/ComfyUI_frontend/blob/main/src/core/graph/subgraph/liftNodeErrorsToBoundary.ts)
  (via `flows-in-flows.md`)

**Marking the first failure**

- Buildkite: on a large pipeline the canvas focuses on the first failure (or the first step if all pass); "Jump to
  failure" sits in the sidebar and on the `f` key and cycles through failures. —
  [changelog 266](https://buildkite.com/resources/changelog/266-introducing-the-new-build-page-engineered-for-scale-and-flexibility/);
  [changelog 290](https://buildkite.com/resources/changelog/290-the-next-phase-of-the-build-page-experience/);
  [docs](https://buildkite.com/docs/pipelines/build-page) *(2025)*
- GitHub Actions: in a job's log "any failed steps are automatically expanded to display the results"; an older doc
  adds that a line number is highlighted. —
  [GitHub Enterprise Server 3.18 docs](https://docs.github.com/en/enterprise-server@3.18/actions/how-tos/monitor-workflows/use-workflow-run-logs);
  [3.5 docs](https://docs.github.com/ja/enterprise-server@3.5/actions/monitoring-and-troubleshooting-workflows/using-workflow-run-logs)
  *(Enterprise Server docs; github.com's current page was not found; the 3.5 page is possibly stale)*
- Airflow's Dag details page shows a log preview for failures. —
  [Airflow docs](https://airflow.apache.org/docs/apache-airflow/stable/ui.html)

**Splitting the rows**

- Anomalo tests whether the issue "is more common in any subset of the table" and says where it is concentrated, with
  samples of good and bad rows. — [Anomalo](https://www.anomalo.com/data-validation-tools/) *(vendor; URL not pinned)*
- Monte Carlo's metric investigation segments rows by field to surface correlations and compares time periods. —
  [Monte Carlo docs](https://docs.getmontecarlo.com/docs/metric-investigation)
- Honeycomb BubbleUp: draw a box on a heatmap; every field then gets a small bar chart comparing the selection (yellow)
  with everything else, the baseline (blue); charts are sorted by how different the two are; up to 75 values a chart;
  hovering a bar gives its share in each. Honeycomb notes that statistical difference is not always causal relevance,
  and that the method works best when the selection contrasts with the baseline. —
  [Honeycomb docs](https://docs.honeycomb.io/investigate/analyze/identify-outliers/);
  [Honeycomb blog](https://www.honeycomb.io/blog/introducing-ai-bubbleup)

**Correlating with changes over time**

- Monte Carlo flags alerts with "query" insights and its agents read recent query changes and code changes; Sifflet's
  Sage reads "lineage, logs, queries and change history". —
  [Monte Carlo docs](https://docs.getmontecarlo.com/docs/incidents);
  [Sifflet](https://www.siffletdata.com/product-agents) *(the second is vendor marketing)*
- Great Expectations marks a change to an expectation in its history charts. —
  [GX docs 0.18](https://docs.greatexpectations.io/docs/0.18/cloud/why_gx_cloud/) *(possibly stale)*
- Grafana's central alert history pairs an events chart with an events table; a row expands to the number of
  transitions, a state graph and the value at the transition. —
  [Grafana docs](https://grafana.com/docs/grafana/latest/alerting/monitor-status/view-alert-state-history/);
  [Grafana blog, 2024-09-09](https://grafana.com/blog/2024/09/09/better-root-cause-analysis-mastering-alert-insights-with-the-new-central-history-timeline)
- *(earlier notes)* Datadog's Change Overlays lay deployments, feature-flag and configuration changes over any time
  series, with an option to show only the faulty ones; Grafana draws an event as a marker with a vertical line and a
  period as a shaded band. In a study of 302 people, readers preferred the most annotated charts, and a note placed at
  the point was matched 1.9 times as often as one in the title. —
  [Datadog](https://github.com/DataDog/documentation/blob/master/hugo/content/en/dashboards/change_overlays/_index.md);
  [Grafana](https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/annotate-visualizations/);
  [Stokes et al. 2022](https://arxiv.org/html/2208.01780) (via `temporal-ontology.md`)

**Comparison with the last good state**

- Datafold compares two versions of a table by key: counts of rows that differ and keys on one side only, then both
  values for each key with the differing ones highlighted. —
  [Datafold docs](https://github.com/datafold/documentation/blob/main/introduction/data-diff/diff-results.md)
- Databricks' repair adds a column beside the failed run in the matrix, so the two attempts sit side by side. —
  [Databricks docs](https://docs.databricks.com/aws/en/jobs/repair-job-failures)

**Automated cause suggestions**

- Monte Carlo's Troubleshooting agent tests "hundreds of hypotheses" over data, system and code changes and returns a
  cause, evidence and a verification checklist. — [docs](https://docs.getmontecarlo.com/docs/troubleshooting-agent);
  [vendor page](https://montecarlo.ai/platform/troubleshooting-agent) *(vendor)*
- Datadog Watchdog RCA states a cause in three parts: **root cause** (a state change), **critical failure** (where
  and how it first degrades the application) and **impact** (services indirectly affected, expected to recover once
  the critical failure is fixed). It supports four types of root cause, needs APM, and never names degraded
  performance itself as the cause. — [Datadog docs](https://docs.datadoghq.com/watchdog/rca/);
  [Datadog blog](https://www.datadoghq.com/blog/datadog-watchdog-automated-root-cause-analysis/)
- Databricks' "Diagnose Error" on a failed job (preview). —
  [Databricks docs](https://docs.databricks.com/aws/en/jobs/repair-job-failures)

**Blast radius**

- Atlan: an impact report from the graph's menu, Downstream view, listing impacted assets with BI source URLs;
  per-column "View impact" with a depth setting; CSV download. —
  [Atlan demo](https://atlan.com/demos/impact-analysis-through-the-ui/);
  [Atlan docs](https://docs.atlan.com/product/capabilities/lineage/how-tos/download-and-export-lineage)
- Monte Carlo weighs downstream impact and business criticality in triage; Sifflet's incident holds "downstream
  impact reports"; Bigeye lists issues downstream of an issue. —
  [Monte Carlo](https://docs.getmontecarlo.com/docs/triage-agent);
  [Sifflet](https://docs.siffletdata.com/docs/how-to-utilise-an-incident);
  [Bigeye](https://docs.bigeye.com/docs/incidents)
- dbt carries health to the consumer: exposures on the lineage and a health tile embedded in the dashboard itself. —
  [dbt docs](https://docs.getdbt.com/docs/explore/view-downstream-exposures);
  [dbt blog](https://www.getdbt.com/blog/dbt-explorer-collaboration-trust)
- Airflow's asset graph shows downstream consumers and the Dag runs an asset event started. —
  [Airflow docs](https://airflow.apache.org/docs/apache-airflow/stable/ui.html)
- Watchdog's Impact section says the listed degradations should recover once the critical failure is fixed. —
  [Datadog docs](https://docs.datadoghq.com/watchdog/rca/)

### Inferences

- **Watchdog's three parts map onto a paused day.** Root cause (which file or rule changed), critical failure (the
  first step where it shows), impact (the outputs held, which recover once the cause is decided). Stating which of the
  held outputs merely follow, and that they clear together, is the part most tools leave to the reader.
- **Recolouring one graph beats several graphs.** Foundry answers different questions (is it failing, is it stale, is
  it unhealthy, does it have issues) on the same layout by changing what colour means. Dagster's facets do the same
  for labels.
- **The contrast is the explanation.** Honeycomb, Anomalo and Monte Carlo all explain by "this share in the bad rows
  against that share in the rest". A sentence of that form with one paired bar is the smallest complete cause
  statement found.
- **Lineage says where, not why.** The agents add the why by reading queries, code and run failures; without those
  inputs a lineage walk ends at the first unhealthy node.

### Gaps

- **Column-level lineage on screen**: only its existence and plan limits were found (dbt, Atlan, Sifflet), not how a
  column path is drawn. See section 9 for Datafold's design account.
- **Schema-change correlation** drawn on a timeline in a data tool: not found.
- **Searches not run (budget):** "Monte Carlo impact radius downstream reports", "dbt column-level lineage column
  evolution lens", "Datadog change tracking monitor status page", "Sentry suspect commits".
- *(background)* Sentry names "suspect commits" and the release in which an issue was first seen on the issue page;
  dbt's column lineage distinguishes a column passed through or renamed from one transformed.

## 4. Anomaly evidence: expected range, distribution shifts, freshness, volume and schema changes

### Takeaway

The shared idiom is today's value against a learned range, with breaches marked and feedback given on the point
itself. Distribution and segment evidence is drawn as paired bars (selection against baseline, one table against the
other) ordered by how much they differ; row evidence is good and bad samples, or a keyed side-by-side diff with the
differing cells highlighted. Few sources say what makes these readable; the ones that do stress direct labels, a quiet
history and a stated baseline.

### Cited Findings

**Expected range against actual**

- Databricks: completeness is the rows expected in the last 24 hours as a predicted range; freshness is a predicted
  time of the next commit. Snowflake: an anomaly is a metric outside a predicted range, for volume and freshness. —
  [Databricks docs](https://docs.databricks.com/aws/en/data-governance/unity-catalog/data-quality-monitoring/anomaly-detection);
  [Snowflake docs](https://docs.snowflake.com/en/user-guide/data-quality-intro)
- Soda: a check's history graph on which single points take feedback; no verdict before four measurements (NOT
  EVALUATED). — [Soda docs](https://docs.soda.io/soda-documentation/soda-v3/collaborate/anomaly-dashboard)
- Bigeye: labelling an issue Normal moves the autothreshold; labelling it Anomalous keeps it. —
  [Bigeye docs](https://docs.bigeye.com/docs/change-the-issue-status)
- *(earlier notes)* The learned band behind a series is the idiom every tool shares. Soda: an expected band, points
  outside flagged, missing scans shown as missing, the learned range kept apart from a hard valid range. Elementary:
  training and detection sets, mean ± 3 SD, Mondays learned from Mondays, incidents excluded from training. Bigeye:
  incidents kept out of training. Monte Carlo: volume and freshness learned within a couple of weeks, and each value's
  share of rows tracked. Tableau Pulse draws an expected-range band with top drivers and detractors. —
  [Soda](https://docs.soda.io/data-observability/metric-monitor-page);
  [Elementary](https://docs.elementary-data.com/data-tests/how-anomaly-detection-works);
  [Bigeye](https://docs.bigeye.com/docs/autothresholds);
  [Monte Carlo](https://docs.getmontecarlo.com/docs/pipeline-observability);
  [Tableau Pulse](https://help.tableau.com/current/online/en-us/pulse_insights_platform_insight_types.htm)
  (via `ui-check-visuals.md`, `ui-month-overview.md`; the first four URLs are recorded there without a scheme)

**Rule results**

- Great Expectations: the observed value beside the expectation; in a value set, each observed value marked expected
  or unexpected; a timeline of runs as circles. —
  [GX changelog](https://docs.greatexpectations.io/docs/core/changelog/);
  [GX docs 0.18](https://docs.greatexpectations.io/docs/0.18/cloud/validations/manage_validations/)
- Databricks expectations: metrics per expectation for warn and drop; a dashboard of "rows failed and maximum failure
  percentage over time". — [Databricks docs](https://docs.databricks.com/aws/en/ldp/expectations)
- Snowsight: the count of failed checks at the top of the monitoring page, then results and trends. —
  [Snowflake docs](https://docs.snowflake.com/en/user-guide/data-quality-ui-monitor)
- Anomalo: how many records a failed rule affects. — [Anomalo](https://www.anomalo.com/data-validation-tools/) *(vendor)*

**Distribution shifts and segments**

- Datafold: each column's distribution for both tables side by side. —
  [Datafold docs](https://github.com/datafold/documentation/blob/main/introduction/data-diff/diff-results.md)
- Honeycomb: a small bar chart per field, selection in yellow against baseline in blue, ordered by difference. —
  [Honeycomb docs](https://docs.honeycomb.io/investigate/analyze/identify-outliers/)
- Sentry: distributions of tag and feature-flag values for an issue, in a drawer; the tag cloud was replaced by a
  table filtered by category. —
  [Sentry changelog](https://sentry.io/changelog/improved-tags-and-contexts-on-issues/);
  [new issue details](https://sentry.io/changelog/new-issue-details-ui-now-available/)
- Snowsight profiles a table: row counts, nulls, value distributions. —
  [Snowflake docs](https://docs.snowflake.com/en/user-guide/data-quality-ui-monitor)

**Row-level evidence**

- Datafold's Values tab: both values for every key, highlighted where they diverge; the Primary keys tab: keys on one
  side only, and duplicates. — [Datafold docs](https://github.com/datafold/documentation/blob/main/introduction/data-diff/diff-results.md)
- Anomalo: a downloadable sample of good and bad rows with each finding. —
  [Anomalo](https://anomalo.com/post/unsupervised-data-monitoring) *(vendor; URL not pinned)*

**Schema changes**

- Datafold's overview counts schema differences and has a Schemas tab. —
  [Datafold docs](https://docs.datafold.com/data-diff/what-is-data-diff)
- A G2 reviewer of Monte Carlo complains of Slack notifications "for minor schema changes". —
  [G2](https://www.g2.com/products/monte-carlo/reviews?qs=pros-and-cons)

**What makes evidence readable** *(earlier notes; design literature, not tools)*

- A bare number needs a baseline and a direction. Two-point comparisons mislead; a process behaviour chart signals
  only a point outside its limits or a long run on one side. The NHS colours a metric grey for no significant change
  and only then blue or orange. A band is read as a fixed value unless said otherwise; frequencies ("77 in 100") read
  better than percentages. Leave gaps where nothing was measured. —
  [KPI cards](https://tabulareditor.com/blog/kpi-card-best-practices-dashboard-design);
  [process behaviour charts](https://www.leanblog.org/2021/05/process-behavior-charts-vs-red-green-metrics/);
  [NHS](https://www.england.nhs.uk/wp-content/uploads/2019/12/making-data-count-strengthening-your-decisions.pdf);
  [Datawrapper](https://www.datawrapper.de/academy/missing-data-in-line-charts)
  (via `ui-month-overview.md`, `ui-check-visuals.md`)

### Inferences

- **The picture and the feedback share a place.** In Soda and Bigeye the reader says "this is normal" on the point or
  the issue that shows the breach. Evidence and decision are one gesture apart.
- **"Not enough history" is a state.** Soda's NOT EVALUATED and Dagster's separate unknown and no-data states both
  refuse to draw an unjudged value as fine.
- **A paired bar ordered by difference is the one distribution view that explains.** Histograms side by side
  (Datafold) show that two things differ; the ordered contrast (Honeycomb) says which field to read first.
- **Rule checks need only a line.** Status, the expectation in words, the observed value, the count affected. Charts
  are for learned checks.

### Gaps

- **No band chart was seen.** Whether history is muted, how a breach is marked and where labels sit are known only
  from the earlier notes' prose. Monte Carlo's, Bigeye's and Anomalo's chart designs were not found in text.
- **Freshness delay drawn on screen** (for instance expected arrival against actual on a time axis): not found.
- **Recorded in earlier notes with no URL**, so not usable as cited findings: drift reports lead with the share of
  columns that drifted, then each column's reference and current distributions (Evidently, whylogs); column profiles
  put alerts above statistics and show a valid, error and empty bar per column (ydata-profiling, Power BI); Metaplane
  had one-sided monitors (`docs/research/ui-check-visuals.md`).
- **Searches not run (budget):** "anomaly detection chart expected range band design", "freshness monitor chart
  expected update late", "Elementary anomaly chart training period", "schema change diff UI data observability".
- *(background)* Elementary's test chart shades the expected range and draws training-period points in grey; Monte
  Carlo's freshness chart marks gaps between updates against a learned threshold.

## 5. Calendars, heatmaps and grids of runs over time

### Takeaway

A grid of things by runs or days is the orchestrators' main history view and is how a reader finds when something
began to fail. It breaks on width, clipped labels and competition with the graph for space. Calendars find a date and
show a weekly rhythm but overwhelm when many days are marked. The compact form that lasts is a strip of days per row
with a number at its end. Most of this section rests on earlier notes, because today's search on heatmap critiques did
not run.

### Cited Findings

**Grids**

- Airflow: the grid is "the primary interface for inspecting Dag runs and task states", with a small Gantt-style
  timeline of a task's duration; the Dag list puts a bar chart of recent runs on each row; the Dag page has a timeline
  of recent runs. — [Airflow docs](https://airflow.apache.org/docs/apache-airflow/stable/ui.html)
- Databricks: the matrix view is tasks by runs; a repair adds a column; multi-task jobs also get graph, timeline and
  list views. — [Databricks docs](https://docs.databricks.com/aws/en/jobs/monitor);
  [repair](https://docs.databricks.com/aws/en/jobs/repair-job-failures)
- Great Expectations: validation runs as circles on a timeline, details on hover. —
  [GX docs 0.18](https://docs.greatexpectations.io/docs/0.18/cloud/validations/manage_validations/) *(possibly stale)*
- *(earlier notes)* Grafana's status history gives each series a row of boxes; its state timeline merges equal
  neighbours into bands. TestGrid rates each tab passing, flaky or failing and heads a group "11 / 18 Passing". —
  [Grafana](https://grafana.com/docs/grafana/v12.4/panels-visualizations/visualizations/status-history/);
  [TestGrid](https://testgrid.kubernetes.io/kops) (via `ui-month-overview.md`)

**What goes wrong with grids**

- Grid and graph share one panel in Airflow 3: "you pick one, and the other disappears", which makes it hard to move
  between run history, dependencies and logs; the request is to keep the grid visible or let users choose a layout. —
  [Airflow issue 67472](https://github.com/apache/airflow/issues/67472)
  *(one source; undated in the result; its number places it after the 3.1.8 report below)*
- With more runs loaded, "the text gets aggressively cutoff"; first load is slow; task order is wrong. —
  [Airflow issue 56250](https://github.com/apache/airflow/issues/56250) *(one source; Airflow 3.1.0)*
- The grid selects one run or one task instance, but not a task's whole row across runs; the task duration view "can
  be hard to read". — [Airflow issue 30328](https://github.com/apache/airflow/issues/30328) *(2023; possibly stale)*
- Rendering failures: a crash on any task in a non-terminal state (3.1.8); tasks not shown (3.0.2, since fixed). —
  [issue 63954](https://github.com/apache/airflow/issues/63954);
  [issue 51955](https://github.com/apache/airflow/issues/51955)
- *(earlier notes)* Slow on large Dags; the grid and the graph hiding each other. —
  [Airflow issue 23772](https://github.com/apache/airflow/issues/23772) (via `ui-month-overview.md`)

**Strips of days** *(earlier notes)*

- Statuspage draws 90 daily bars per component with its uptime beneath; a day is coloured by minutes of outage, with a
  deliberate jump at the first minute; hovering links to the incident; days with no data are grey. Better Stack offers
  7 to 365 days. Datadog's SLO panel pairs status bars with the error budget left. —
  [Statuspage](https://support.atlassian.com/statuspage/docs/display-historical-uptime-of-components);
  [Better Stack](https://betterstack.com/docs/uptime/working-with-status-pages/widget-types/);
  [Datadog](https://docs.datadoghq.com/service_management/service_level_objectives/) (via `ui-month-overview.md`)
- It fails when two minutes of trouble paint a whole day red, when a day without data is drawn green, or when red
  against green is the only signal; incident.io draws empty bars for days with no data. —
  [a critique](https://github.com/OneUptime/oneuptime/pull/4712);
  [incident.io](https://docs.incident.io/status-pages/uptime-backfill) (via `ui-month-overview.md`)
- On narrow screens: draw only the most recent periods that fit (Uptime Kuma), merge equal neighbours (Dagster), keep
  fixed cells scrolling behind a sticky label column (Airflow), page the rows (Grafana). —
  [Uptime Kuma](https://github.com/louislam/uptime-kuma/blob/master/src/components/HeartbeatBar.vue);
  [Grafana state timeline](https://github.com/grafana/grafana/blob/main/docs/sources/visualizations/panels-visualizations/visualizations/state-timeline/index.md)
  (via `flows-in-flows.md`)

**Calendars** *(earlier notes)*

- Airflow dropped its calendar in 3.0, users missed it, and 3.1 rebuilt it with filters. Statuspage shows three months
  at a time, each with its percentage. Hyperping circles incident days. —
  [Airflow 3.1](https://airflow.apache.org/blog/airflow-3.1.0/);
  [Hyperping](https://hyperping.com/docs/status-page/incident-calendar) (via `ui-month-overview.md`)
- incident.io calls its own calendar "overwhelming, with numerous red circles" and offers a list instead. —
  [incident.io changelog](https://incident.io/changelog/status-page-list-view) (via `ui-month-overview.md`)
- Days coloured on a calendar make holidays and odd days stand out (van Wijk and van Selow, 1999); the form finds a
  date and shows a weekly rhythm at the cost of precision, and colour is the least accurate channel for a magnitude. —
  [van Wijk and van Selow](https://research.tue.nl/en/publications/cluster-and-calendar-based-visualization-of-time-series-data/);
  [FT visual vocabulary](https://github.com/Financial-Times/chart-doctor/blob/main/visual-vocabulary/README.md)
  (via `ui-month-overview.md`)
- GitHub's contribution graph: a year of day squares under a total; a square opens its day. —
  [GitHub docs](https://docs.github.com/en/account-and-profile/how-tos/contribution-settings/viewing-contributions-on-your-profile)
  (via `ui-month-overview.md`)

### Inferences

- **A grid earns its space when a column is a version.** Databricks adds a column for a repair; Airflow's columns are
  runs. For a day with several versions, attempts side by side in one row is an established reading.
- **Rows need a selection of their own.** The missing "select a task across runs" in Airflow is the same need as
  "show me this file across the month".
- **A calendar is for picking a day, a strip is for comparing things, a list is for what is wrong.** incident.io's
  retreat from calendar to list is the clearest evidence that a calendar should not be the only view of problems.
- **Colour by state, not by amount.** Every status grid found uses categorical state colours; magnitude heatmaps were
  only found in profiling and tracing tools (Honeycomb), where the reader then selects a region.

### Gaps

- **Critiques of contribution-style heatmaps** (colour intensity hard to compare, accessibility): the search did not
  run. Nothing here speaks to them beyond the FT's and van Wijk's general limits.
- **Dagster's partition and backfill views**, Prefect's run history chart, Snowsight's task run history: not found.
- **Searches not run (budget):** "calendar heatmap usability critique", "Airflow calendar view 3.1 design", "Dagster
  partition status bar", "status page uptime bars design critique".
- *(background)* Collibra's data quality product has a "pulse" heat map of jobs by day; Airflow 2 coloured calendar
  cells by the day's run states. Both unverified and possibly stale.

## 6. State encoding: how many states, which colours, icons and shapes, and how normal is kept quiet

### Takeaway

Health roll-ups have settled on three levels plus unknown; run states are far more numerous (Airflow has fourteen);
and what a person decided is kept as a separate list from what the checks found. The better-documented encodings pair
colour with a shape or icon and a word, keep "no data" and "unknown" apart from healthy, roll up by worst-of with
counts, and hide or grey what passed. Exact colours were rarely stated in text.

### Cited Findings

**How many states**

- Dagster+: Unknown, Healthy, Warning, Degraded; the worst part wins; later refinements for failed partitions (red),
  for loading, unknown and no-data, and for failures waiting on a retry (Warning). —
  [Dagster docs](https://docs.dagster.io/guides/observe/asset-health-status);
  [changelog](https://docs.dagster.io/about/changelog)
- dbt: Healthy, Caution, Degraded, Unknown. — [dbt docs](https://docs.getdbt.com/docs/explore/data-health-signals)
- Soda: pass, warn, fail, and NOT EVALUATED for a check without enough history. —
  [Soda docs](https://docs.soda.io/soda-cl/anomaly-detection.html)
- Workflow statuses: Bigeye four (Triage, Acknowledged, Monitoring, Closed); OpenMetadata four (New, Ack, Assigned,
  Resolved); Monte Carlo about seven. — [Bigeye](https://docs.bigeye.com/docs/change-the-issue-status);
  [OpenMetadata](https://docs.open-metadata.org/v1.12.x/how-to-guides/data-quality-observability/incident-manager);
  [Monte Carlo](https://docs.getmontecarlo.com/docs/using-the-table-health-dashboard)
- Grafana names Normal, Pending and Alerting among its alert states; an alert passes through Pending, so it needs at
  least two evaluations to fire. —
  [Grafana docs: view alert state](https://grafana.com/docs/grafana/latest/alerting/monitor-status/view-alert-state/);
  [view state and health](https://grafana.com/docs/grafana/next/alerting/manage-notifications/view-state-health)
  *(URL not pinned between the two)*
- *(earlier notes)* Airflow: fourteen task states, each a colour and an icon. GitHub: a check has a status (queued, in
  progress, waiting) and, once complete, a separate conclusion (success, failure, neutral, skipped). GitLab: a
  blocking manual job makes the pipeline "blocked"; an allowed failure shows a warning while the pipeline passes.
  Grafana: a rule's state and its health are separate lists. —
  [Airflow](https://github.com/apache/airflow/blob/main/airflow-core/src/airflow/ui/src/layouts/Details/Grid/GridTI.tsx);
  [GitHub](https://github.com/github/docs/blob/main/content/pull-requests/reference/status-checks.md);
  [GitLab](https://github.com/gitlabhq/gitlabhq/blob/master/doc/ci/jobs/job_control.md);
  [Grafana](https://github.com/grafana/grafana/blob/main/docs/sources/alerting/fundamentals/alert-rule-evaluation/alert-rule-state-and-health.md)
  (via `ui-month-overview.md`)

**Colour, shape, icon**

- Buildkite: failed steps get "a slight red background"; the header redesign gave failed its own shape so status is
  visible without relying on colour. — [changelog 271](https://buildkite.com/resources/changelog/271-responding-to-feedback-for-the-new-build-page/);
  [header redesign](https://buildkite.com/blog/build-header-redesign)
- Grafana: a heart icon by the panel title, red for Alerting and green for Normal; coloured annotations mark state
  changes on the series. — [Grafana docs](https://grafana.com/docs/grafana/latest/alerting/monitor-status/view-alert-state/)
- Honeycomb: selection yellow, baseline blue. — [Honeycomb docs](https://docs.honeycomb.io/investigate/analyze/identify-outliers/)
- Foundry: colour is a mode the reader chooses (build status, out-of-date, health, issues, project, type). —
  [Palantir docs](https://www.palantir.com/docs/foundry/data-lineage/node-coloring)
- *(earlier notes)* Carbon: shape, colour and a label together; more than five or six indicators "can overwhelm";
  where no action is needed it may show none. GOV.UK: start with the fewest statuses; "Completed" is plain black text
  so that what needs action stands out. Astro: six statuses, each its own shape and colour. NN/g, 96 participants:
  marks differing in both colour and icon were found fastest; text alone "was 57% slower". WCAG 1.4.1: colour cannot be
  the only cue. — [Carbon](https://github.com/carbon-design-system/carbon-website/blob/main/src/pages/patterns/status-indicator-pattern/index.mdx);
  [GOV.UK](https://github.com/alphagov/govuk-design-system/blob/main/src/components/tag/index.md);
  [Astro](https://github.com/RocketCommunicationsInc/astro/tree/main/packages/web-components/src/components/rux-status);
  [NN/g](https://www.nngroup.com/articles/visual-indicators-differentiators/);
  [WCAG](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (via `ui-month-overview.md`, `flows-in-flows.md`)

**Rolling up**

- Databricks: a run's result comes from its leaf tasks; a task "unsuccessful" covers both failed and upstream-failed. —
  [Databricks docs](https://docs.databricks.com/aws/en/jobs/monitor)
- Bigeye: an incident's status and assignee pass down to its issues. —
  [Bigeye docs](https://docs.bigeye.com/docs/incidents)
- *(earlier notes)* Worst-of with counts is the roll-up that survives scrutiny (Dagster, Airflow 3, Dataiku);
  averages lose which child failed (Purview, Statuspage's group bar). Airflow draws a collapsed group as the worst
  state in front and the next behind. A draft standard (Bitol OORS) orders error, fail, warn, pass, skip, unknown and
  insists that "an `error` is the absence of a verdict and must not be counted as a failure". —
  [Dataiku](https://doc.dataiku.com/dss/latest/metrics-check-data-quality/data-quality-rules.html);
  [Purview](https://learn.microsoft.com/en-us/purview/unified-catalog-data-quality-scores);
  [OORS](https://github.com/bitol-io/open-observability-results-standard/blob/main/docs/results.md)
  (via `flows-in-flows.md`)

**"No evidence" and other states that get merged** *(earlier notes)*

- Dagster ranks Unknown below Healthy; dbt marks a model with no tests Caution; DataHub leaves tables with no
  assertion runs out of its list; Soda's API returns pass for a dataset with no checks (read once, not re-checked).
  Foundry's legend keeps "All monitors healthy", "No monitors configured" and "Not applicable" apart. —
  [dbt](https://github.com/dbt-labs/docs.getdbt.com/blob/current/website/docs/docs/explore/data-health-signals.md);
  [Foundry](https://www.palantir.com/docs/foundry/monitoring-views/overview) (via `flows-in-flows.md`)
- No product read has a state for a day's output that was computed, kept and held for a decision; OpenLineage's six
  run states have none for built and withheld. —
  [OpenLineage](https://github.com/OpenLineage/OpenLineage/blob/main/spec/OpenLineage.json) (via `flows-in-flows.md`)

**Keeping normal quiet**

- Buildkite's sidebar hides passed jobs at first and keeps collapsed states between builds. —
  [changelog 271](https://buildkite.com/resources/changelog/271-responding-to-feedback-for-the-new-build-page/)
- Dagster alerts once per change of status. — [Dagster docs](https://dagster.io/docs/guides/observe/alerts/alert-policy-types)
- Databricks no longer shows the event log by default. —
  [Azure Databricks docs](https://learn.microsoft.com/en-us/azure/databricks/ldp/monitoring-ui)

### Inferences

- **Three axes, kept apart:** what the checks found (healthy, warning, degraded, unknown), where the work stands
  (running, waiting, done) and what a person decided (acknowledged, expected, fixed). A single mark that carries both
  a finding and a decision has no precedent in what was read; GitHub's status and conclusion and Grafana's state and
  health are the cleanest separations.
- **Four is the common ceiling for health.** Tools that needed more added them as refinements of one level (Dagster's
  failed partitions), not as new top-level states.
- **"Held for a decision" needs its own mark, and the closest precedents are CI's "blocked" and Airflow's waiting on a
  person,** not any data tool's health state.

### Gaps

- **Exact colours** for Dagster, dbt, Databricks, Monte Carlo and Foundry states: in screenshots, not text.
- **Searches not run (budget):** "Airflow 3 task state colors", "Dagster asset health colors icons", "Prefect state
  colors crashed late", "data observability status icon accessibility".
- *(background)* Airflow 2's state colours (success green, failed red, upstream-failed orange, skipped pink, queued
  grey, up-for-retry gold) were user-configurable; Prefect separates Crashed (infrastructure) from Failed (code) and
  marks a run Late; Dagster's health uses green, yellow, red and grey.

## 7. Disclosure of detail: drawers, tabs, full pages, deep links, logs and SQL on demand

### Takeaway

A list with a preview drawer, then a full page with collapsible sections, is the dominant pattern. Logs, SQL and event
logs are one click away and no longer shown by default. The failing part is opened for the reader. The stated design
principle, where one is stated, is information hierarchy with progressive disclosure.

### Cited Findings

- **Sentry rebuilt its issue page on "a strong information hierarchy and progressive disclosure"** (available to all
  users on 2025-02-06): sections collapse; tags, breadcrumbs and activity expand into drawers; "Event Highlights" puts
  the most important tags and context values at the top; the tag cloud became a filterable table. —
  [new issue details](https://sentry.io/changelog/new-issue-details-ui-now-available/);
  [tags and contexts](https://sentry.io/changelog/improved-tags-and-contexts-on-issues/)
- **Preview drawers on a list.** Monte Carlo: a drawer per alert in the feed. Elementary: an incident's detail drawer
  with a lineage tab, monitor cards and event history. —
  [Monte Carlo docs](https://docs.getmontecarlo.com/docs/incidents);
  [Elementary docs](https://docs.elementary-data.com/cloud/features/alerts-and-incidents/incident-management)
- **Panes around a graph.** Databricks: the graph in the middle, a right sidebar per dataset (with a Data quality
  tab), a bottom pane for errors, and "View logs" or "Open in logs" for the event log. Airflow: grid or graph in a
  left panel (a third party's description). Buildkite: a sidebar of steps, a canvas, and a table view with queue and
  agent for every job. — [Databricks docs](https://docs.databricks.com/aws/en/ldp/monitoring-ui);
  [Zhao on Airflow 3](https://chengzhizhao.com/unboxing-apache-airflow-3-0-whats-new-whats-gone-and-why-it-matters/);
  [Buildkite changelog 266](https://buildkite.com/resources/changelog/266-introducing-the-new-build-page-engineered-for-scale-and-flexibility/)
- **Open the failure for the reader.** GitHub Actions expands failed steps; Buildkite focuses the canvas on the first
  failure; Airflow previews the failure's log on the Dag page. —
  [GitHub docs](https://docs.github.com/en/enterprise-server@3.18/actions/how-tos/monitor-workflows/use-workflow-run-logs);
  [Buildkite](https://buildkite.com/resources/changelog/266-introducing-the-new-build-page-engineered-for-scale-and-flexibility/);
  [Airflow docs](https://airflow.apache.org/docs/apache-airflow/stable/ui.html)
- **Rows that expand in place.** Grafana: an event row opens to transitions, a state graph and the value. Foundry:
  selecting a check's row reveals its historical reports. —
  [Grafana docs](https://grafana.com/docs/grafana/latest/alerting/monitor-status/view-alert-state-history/);
  [Palantir docs](https://www.palantir.com/docs/foundry/dataset-preview/overview)
- **Summaries written by the run.** GitHub Actions shows annotations at the top of a run, and a job can write its own
  summary to the run page. — [course page](https://flaviocopes.com/courses/github-actions-cicd/make-failures-actionable/)
  *(one source; third party)*
- **Hover as the only way in** (a weakness): Great Expectations' run details and Honeycomb's exact shares are on
  hover. — [GX docs 0.18](https://docs.greatexpectations.io/docs/0.18/cloud/validations/manage_validations/);
  [Honeycomb docs](https://docs.honeycomb.io/investigate/analyze/identify-outliers/)
- **State kept across visits.** Buildkite keeps collapsed states between builds; an OpenMetadata fix put the incident
  list's sort in the URL (known only from a change set's title). —
  [Buildkite](https://buildkite.com/resources/changelog/271-responding-to-feedback-for-the-new-build-page/);
  [OpenMetadata PR 36397](https://github.com/open-metadata/OpenMetadata/pull/36397)
- *(earlier notes)* Sentry's inbox: the list on the left, a preview on the right holding only what helps decide the
  next step, and "Open issue" for the rest. NN/g: one record opens in a side panel that does not cover the list;
  nothing vital in a tooltip, and tooltips do not exist on touch. Deep nesting stays recoverable where each level has
  an address. — [Sentry](https://docs.sentry.io/product/issues/inbox/);
  [NN/g tables](https://www.nngroup.com/articles/data-tables/);
  [NN/g tooltips](https://www.nngroup.com/articles/tooltip-guidelines/) (via `ui-month-overview.md`)

### Inferences

- **Three depths recur:** a row (what and how bad), a drawer (enough to decide the next step), a page (everything,
  sectioned). Tools that skip the drawer make every look a navigation.
- **The default view is the failure, not the whole.** Expanding the failed step, focusing the first failure and
  hiding passed jobs all remove the reader's first three clicks.
- **Raw detail has moved behind a button.** Databricks no longer shows the event log by default (the date of the
  change was not found) and Sentry moved tags and breadcrumbs into drawers in 2025.

### Gaps

- **Deep links and breadcrumbs** in the data tools: nothing found beyond a sort kept in a URL.
- **SQL on demand** (the query behind a check or an anomaly): not found in text, though Anomalo's WHERE clause for bad
  rows is in the earlier notes.
- **Searches not run (budget):** "Monte Carlo alert page tabs", "Dagster asset details page tabs", "data observability
  incident page deep link share".
- *(background)* Dagster's asset page has tabs (overview, partitions, events, checks, lineage, automation); Airflow
  3's Dag page has tabs for overview, runs, tasks, events, code and details.

## 8. Recording outcomes: statuses, acknowledgement, comments, post-incident notes, and feeding the detector

### Takeaway

Outcomes are a short status vocabulary that tells "real and fixed" from "expected" and "no action needed", plus an
owner, a severity and a timeline. Tools split on whether the outcome changes future alerting: Bigeye's and Soda's
docs say the verdict trains the threshold and what each choice does; Monte Carlo's statuses, by one customer's
account, do not.

### Cited Findings

**Vocabularies**

- Monte Carlo: No status, Acknowledged, Investigating, Fixed, Expected, No action needed, False positive; four of them
  count as resolved downstream. — [table health docs](https://docs.getmontecarlo.com/docs/using-the-table-health-dashboard);
  [Flashduty](https://docs.flashduty.com/en/on-call/integration/alert-integration/alert-sources/monte-carlo)
- Bigeye: Triage, Acknowledged, Monitoring, Closed; an issue on an autothreshold is also labelled Anomalous or Normal. —
  [Bigeye docs](https://docs.bigeye.com/docs/change-the-issue-status)
- OpenMetadata: New, Ack, Assigned, Resolved; the cause is written down; the menu offers only allowed transitions. —
  [OpenMetadata docs](https://docs.open-metadata.org/v2.0.x/how-to-guides/data-quality-observability/incident-manager/workflow);
  [PR 36538](https://github.com/open-metadata/OpenMetadata/pull/36538)
- Datadog Watchdog and Monte Carlo's agents write the cause in a fixed shape (root cause, critical failure, impact;
  cause, evidence, checklist, action). — [Datadog docs](https://docs.datadoghq.com/watchdog/rca/);
  [Monte Carlo](https://montecarlo.ai/blog-remediation-agent-ensures-every-analysis-ends-in-a-plan)
- *(earlier notes)* Elementary groups incidents as open, acknowledged and resolved. —
  [Elementary docs](https://docs.elementary-data.com/cloud/features/alerts-and-incidents/incident-management)
  (via `ui-month-overview.md`)

**Does the outcome teach the detector?**

- Bigeye: Normal changes the autothreshold ("you see fewer issues based on such anomalies in the future"); Anomalous
  keeps it. — [Bigeye docs](https://docs.bigeye.com/docs/change-the-issue-status)
- Soda: feedback on a point refines the model; a reset recalibrates it. —
  [Soda docs](https://docs.soda.io/soda-documentation/soda-v3/collaborate/anomaly-dashboard)
- Monte Carlo: Expected, No action needed and False positive give no feedback to the models that set thresholds. —
  [GitLab handbook](https://handbook.gitlab.com/handbook/enterprise-data/platform/monte-carlo/)
  *(one source; a customer's guide)*
- *(earlier notes)* Elementary excludes incidents from training and takes "expected outlier" feedback; Bigeye keeps
  incidents out of training. —
  [Elementary](https://docs.elementary-data.com/data-tests/how-anomaly-detection-works);
  [Bigeye](https://docs.bigeye.com/docs/autothresholds) (via `ui-check-visuals.md`)

**Timeline and history**

- Elementary: a chronological event history in the incident drawer. OpenMetadata: each transition appended to a status
  history. Grafana: a central history of state changes. —
  [Elementary](https://docs.elementary-data.com/cloud/features/alerts-and-incidents/incident-management);
  [OpenMetadata](https://docs.open-metadata.org/v2.0.x/how-to-guides/data-quality-observability/incident-manager/workflow);
  [Grafana](https://grafana.com/docs/grafana/latest/alerting/monitor-status/view-alert-state-history/)
- Databricks: a repair is kept as a new column, with the total duration across attempts. —
  [Databricks docs](https://docs.databricks.com/aws/en/jobs/repair-job-failures)
- Dagster reports time to resolution for a selection of assets. — [Dagster](https://dagster.io/summer-update) *(vendor)*
- *(earlier notes)* A timeline is typed entries with who and when, the oldest first (Datadog). An incident says: a
  summary, the impact with its times, the root cause, how it was detected, its status (Datadog); an overview sentence,
  the resolution, exact numbers, a timeline, actions (PagerDuty). Foundry draws a snoozed check as an overlay with who
  snoozed it, when and why. —
  [Datadog timeline](https://docs.datadoghq.com/incident_response/incident_management/investigate/timeline/);
  [Datadog describe](https://docs.datadoghq.com/incident_response/incident_management/investigate/describe/);
  [PagerDuty](https://response.pagerduty.com/after/post_mortem_template/);
  [Foundry](https://www.palantir.com/docs/foundry/health-checks/check-types)
  (via `ui-month-overview.md`, `flows-in-flows.md`)

**Closing automatically, and elsewhere**

- Foundry files an issue on a check's failure and can close it when the check recovers; Bigeye closes an issue when
  the metric recovers. — [Palantir](https://www.palantir.com/docs/foundry/health-checks/notifications);
  [Bigeye](https://docs.bigeye.com/docs/change-the-issue-status)
- Elementary can close the linked ticket on resolve; Monte Carlo syncs status with PagerDuty, where a resolved
  incident cannot go back to Acknowledged. —
  [Elementary](https://docs.elementary-data.com/cloud/features/alerts-and-incidents/incident-management);
  [Monte Carlo](https://docs.getmontecarlo.com/docs/pagerduty)
- Prefect: declaring an incident can itself run actions (pause work pools, notify). —
  [Prefect docs](https://docs.prefect.io/v3/automate/incidents)

### Inferences

- **"Expected" is the status that matters most for a tool that learns.** It is the only one that says the data is
  right and the model was wrong. Bigeye attaches a consequence to it; Monte Carlo records it without one. A reader
  needs to be told which of the two they are choosing.
- **A decision that publishes data is absent from every vocabulary found.** The statuses describe the alert, never
  what readers received. "Published as is", "filled from another day" and "waiting for a corrected file" are outcomes
  about the data and have no counterpart; the nearest are a repair run and a re-run.
- **Allowed transitions only.** OpenMetadata's fix (a menu that offered moves the workflow rejected) is a small proof
  that a status control should show only what can be done from here.

### Gaps

- **Comments, annotations and post-incident notes** inside the data tools: not found in text.
- **Whether Monte Carlo's statuses train its models** rests on one customer page; the vendor's docs were not found
  saying either way.
- **Recorded in earlier notes with no URL**, so not usable as cited findings: Metaplane let a reader say which kind of
  normal a value was; Soda's "mark as expected" is kept as an audit trail; Monte Carlo's circuit breakers and the
  write, audit, publish pattern as the model for a held day (`docs/research/ui-news-models-remedies.md`).
- **Searches not run (budget):** "Monte Carlo alert status feedback anomaly model", "Metaplane mark as normal",
  "Anomalo triage acknowledge resolve", "data incident postmortem template".
- *(background)* Soda's incident statuses (Reported, Investigating, Fixing, Resolved); DataHub's incident stages;
  Sentry's Resolved and Archived with "until escalating".

## 9. Lineage graph UX at scale

### Takeaway

The few sources that discuss it agree that a whole lineage graph should not be drawn: show one asset with its
neighbours, grow by click and by depth, collapse groups to one node that keeps counts, keep column-level lineage one
click away, and let the reader change what nodes show for the question in hand. The complaint that lineage is
unreadable is specific where it was found: a tool that draws everything it captured, with no way to hide it.

### Cited Findings

- **A design account from Datafold's column-level lineage.** Column-level lineage is "dense by nature"; an
  engineer-built prototype that showed every column was hard to use for its main question; the design made the column
  view "one click away, never on by default" and chose to "never render the hairball", using a maximum depth and
  click-to-expand. — [Bodrova: Datafold case study](https://anastasiabodrova.com/case-datafold.html)
  *(one source; a designer's portfolio; undated)*
- **A complaint from Microsoft Purview users.** A question asks how to hide intermediate tables and views and turn
  off column-level lineage; the answer: "there isn't a UI switch in Purview Studio today to hide column-level
  relationships; everything captured by scans shows up". —
  [Microsoft Q&A](https://learn.microsoft.com/en-us/answers/questions/5845759/request-for-guidance-simplifying-data-lineage-visu)
  *(one source)*
- **General graph guidance.** Hairballs come from showing too much at once; the remedy is filtering. Past about a
  hundred nodes a network is hard to read without interactive zoom. One paper calls the hairball "cluttering and
  over-plotting to an extreme that renders it unusable", with remedies from filtering and clustering to faster
  rendering. — [Cambridge Intelligence](https://cambridge-intelligence.com/how-to-fix-hairballs/);
  [Domo](https://www.domo.com/learn/charts/network-diagrams);
  [Grooming the hairball](https://www.researchgate.net/publication/281050201_Grooming_the_hairball_-_how_to_tidy_up_network_visualizations)
  *(vendor guidance and one paper; the paper is possibly stale)*
- **Depth and expansion in catalogs.** Atlan has a depth setting up to a maximum for column-level lineage and exports
  the graph. Collibra offers a zoom-out to a summary lineage with filtering. Knowledge Catalog's Lineage explorer
  filters and highlights. DataHub shipped a refreshed lineage graph in private beta. —
  [Atlan](https://docs.atlan.com/product/capabilities/lineage/how-tos/download-and-export-lineage);
  [Collibra](https://www.collibra.com/wp-content/uploads/Collibra-Lineage-Factsheet.pdf);
  [Google](https://docs.cloud.google.com/dataplex/docs/release-notes);
  [DataHub](https://datahub.com/blog/datahub-cloud-v0-3-12/)
- **Changing what a node says.** Dagster's facets pick the metadata shown on nodes; Foundry's colour modes pick what
  colour means. — [Dagster](https://dagster.io/summer-update);
  [Palantir](https://www.palantir.com/docs/foundry/data-lineage/node-coloring)
- **Search before graph.** Dagster's catalog searches by key, kind, group, location, tags and owners and builds
  dashboards from a selection of assets. —
  [Dagster docs source](https://github.com/dagster-io/dagster/blob/master/docs/docs/guides/observe/asset-catalog/index.md)
- **Two views that compete.** Airflow's grid and graph share a panel and hide each other. —
  [Airflow issue 67472](https://github.com/apache/airflow/issues/67472)
- *(earlier notes)* Dagster collapses a group into one node with rolled-up status counts; Foundry colours a group by
  its most severe check. Navigation has converged on double-click to enter, a breadcrumb to leave, browser-style
  history and a tree or minimap; tools either replace the canvas on entering a unit or expand it in place, and every
  tool that expands in place is a viewer or lays the graph out itself. Experiments on whether nesting helps readers
  disagree (on business process models, read as a summary). Nothing was found to borrow for phones: NiFi's interface
  "is not currently supported in mobile browsers". —
  [Dagster groups](https://github.com/dagster-io/dagster/blob/master/docs/docs/guides/build/assets/metadata-and-tags/groups.md);
  [Foundry](https://www.palantir.com/docs/foundry/data-lineage/node-coloring);
  [Turetken et al.](https://aisel.aisnet.org/bise/vol62/iss2/4);
  [NiFi](https://github.com/apache/nifi/blob/main/nifi-docs/src/main/asciidoc/user-guide.adoc) (via `flows-in-flows.md`)

### Inferences

- **Start from the node in question.** For diagnosis the reader arrives with one asset; the useful default is that
  asset, its unhealthy ancestors and its affected descendants, with healthy branches folded into counts. No tool was
  found that states this default in text, though Buildkite's "focus on the first failure" is the CI equivalent.
- **Lineage for diagnosis is often a list.** Atlan's impact report, Bigeye's related issues and Monte Carlo's
  downstream assessment are all lists derived from the graph. The graph gives orientation; the list answers "what is
  affected".
- **One layout, many questions.** Facets and colour modes avoid a second graph. A mode that marks "holds", "follows a
  hold" and "unaffected" would be the same idea applied to a paused day.

### Gaps

- **Academic work on lineage and provenance visualisation** was not searched (budget). Only one general network paper
  appeared.
- **Minimaps, focus mode and search inside the graph** in Dagster, dbt, Atlan or DataHub: not found in text.
- **Reddit threads on unreadable lineage**: none surfaced.
- **Searches not run (budget):** "provenance visualization user study lineage graph", "dbt Catalog lineage focus
  selector", "DataHub lineage v3 expand collapse", "OpenLineage Marquez graph collapse", "Dagster asset graph large
  performance".
- *(background)* dbt's lineage uses selector syntax (for example `+model+`) to bound the graph; Dagster's asset graph
  takes a similar selection and draws groups as collapsible boxes.

## 10. Analogies from general observability and CI tools

### Takeaway

These tools lead from alert to cause in four moves that data tools only partly copy: an issue page ordered by
importance with progressive disclosure (Sentry); the bad selection compared with the baseline across every dimension
(Honeycomb); a cause stated in three parts (Datadog Watchdog); and the reader taken straight to the first failure
(Buildkite, GitHub Actions). The Google SRE search did not run, so alerting principles come from earlier notes.

### Cited Findings

- **Sentry.** The rebuilt issue page (all users from 2025-02-06) was designed on information hierarchy and
  progressive disclosure: collapsible sections, drawers for tags, breadcrumbs and activity, Event Highlights at the
  top, feature-flag distributions from the tag drawer. It was opt-in through 2024 behind a flask icon. —
  [new issue details](https://sentry.io/changelog/new-issue-details-ui-now-available/);
  [tags and contexts](https://sentry.io/changelog/improved-tags-and-contexts-on-issues/);
  [Sentry blog](https://sentry-blog.sentry.dev/breakpoint-recap-uptime-monitoring-robots-and-feature-flags-galore/)
- **Honeycomb BubbleUp.** Select the odd region on a heatmap; get a chart per field comparing selection with
  baseline, ordered by difference; an AI summary of the strongest correlations is optional. Its limits are stated:
  difference is not cause, and a selection inside the main cluster explains little. —
  [Honeycomb docs](https://docs.honeycomb.io/investigate/analyze/identify-outliers/);
  [Honeycomb blog](https://www.honeycomb.io/blog/introducing-ai-bubbleup)
- **Datadog Watchdog RCA.** Root cause, critical failure, impact. Reviewers say it "handles a small set of known
  failure modes" and that it tends to report that anomalies coincided, not that one caused the other. —
  [Datadog docs](https://docs.datadoghq.com/watchdog/rca/); one of these reviews, not pinned by the search summary:
  [incident.io](https://incident.io/blog/best-root-cause-analysis-tools),
  [OpenObserve](https://openobserve.ai/blog/root-cause-analysis-software/),
  [NeuBird](https://neubird.ai/blog/root-cause-analysis-tools) *(third party; some are competitors)*
- **Buildkite** (new build page standard from 2025-04-24). A sidebar of steps grouped by state, blocked and failed
  first; "Jump to failure" in the sidebar and on `f`; the canvas focused on the first failure; a table view; after
  feedback, a slight red background on failed steps, passed jobs hidden at first, collapsed states remembered. An
  earlier Issues tab listed failed jobs and annotations first. —
  [changelog 266](https://buildkite.com/resources/changelog/266-introducing-the-new-build-page-engineered-for-scale-and-flexibility/);
  [changelog 271](https://buildkite.com/resources/changelog/271-responding-to-feedback-for-the-new-build-page/);
  [changelog 290](https://buildkite.com/resources/changelog/290-the-next-phase-of-the-build-page-experience/);
  [Issues tab](https://buildkite.com/resources/changelog/166-introducing-the-build-issues-tab/);
  [docs](https://buildkite.com/docs/pipelines/build-page)
- **GitHub Actions.** From the run summary a job opens from the list or the graph; failed steps are expanded;
  annotations summarise errors at the top; a job can write its own summary; the CLI can print only failed steps'
  logs. — [GitHub Enterprise Server docs](https://docs.github.com/en/enterprise-server@3.18/actions/how-tos/monitor-workflows/use-workflow-run-logs);
  [course page](https://flaviocopes.com/courses/github-actions-cicd/make-failures-actionable/)
- **Grafana.** A central History page of state changes for all rules: filters, an events chart, an events table;
  expanding a row shows transitions, a state graph and the value at the transition; hovering a time on a rule's
  timeline shows every change at that moment. —
  [Grafana docs](https://grafana.com/docs/grafana/latest/alerting/monitor-status/view-alert-state-history/);
  [Grafana blog, 2024-09-09](https://grafana.com/blog/2024/09/09/better-root-cause-analysis-mastering-alert-insights-with-the-new-central-history-timeline)
- **Alerting principles** *(earlier notes)*. Alert only on what is urgent, important, actionable and real; alert on
  symptoms and put causes inside the alert (Ewaschuk, "My Philosophy on Alerting"; Prometheus' alerting practices).
  Actionable alerts carry context (incident.io). — [Prometheus](https://prometheus.io/docs/practices/alerting);
  [incident.io](https://incident.io/blog/sre-alerting-best-practices)
  (via `ui-news-models-remedies.md`, `ux-deep-dive.md`)

### Inferences

- **CI tools have solved "take me to the failure"; data tools mostly have not.** Nothing in the data tools read
  matches a key that jumps to the first failing node. The nearest are the Airflow log preview and Databricks' error
  pane.
- **The CI reader's question is "which step", the data reader's is "which rows and since when".** BubbleUp's
  selection against baseline is the general tool for the second question, and Monte Carlo's metric investigation and
  Anomalo's segment analysis are its data versions.
- **A redesign announced as hierarchy plus disclosure** (Sentry) kept every fact and changed only the order and the
  default open state. That is the scale of change a sentence-heavy screen needs: the same facts, ranked.
- **Published limits build trust.** Honeycomb, Datadog and Monte Carlo each say where their automatic analysis fails.

### Gaps

- **Google SRE material** (the SRE book's monitoring chapter, incident response): the search did not run.
- **Sentry's event graph, suspect commits and first-seen fields; Datadog's monitor status page and incident timeline**:
  not in the results returned.
- **github.com's current Actions docs**: only Enterprise Server pages surfaced.
- **Searches not run (budget):** "Google SRE monitoring distributed systems symptoms causes pages actionable",
  "Datadog monitor status page redesign", "Sentry issue details suspect commits first seen", "PagerDuty incident
  timeline design".
- *(background)* The SRE book's four golden signals and its rule that a page must be urgent and actionable; Sentry's
  issue page shows first seen, last seen, the release and suspect commits.

## 11. What users complain about, and which patterns recur across the best-regarded tools

### Takeaway

The complaints are about noise (thresholds that need tuning, too many notifications with no owner), about graphs and
grids that do not scale, and about automatic cause-finding that covers few cases or reports coincidence as cause. The
patterns that recur in the better-regarded tools are quiet defaults, a problems-first list, one page that joins
evidence, cause and impact, and a small explicit vocabulary for what was decided.

### Cited Findings

**Noise and alert fatigue**

- G2 reviewers of Monte Carlo: without finely tuned thresholds "they get too many Slack notifications for minor schema
  changes or expected data volume fluctuations"; one custom SQL monitor "triggered 36 incidents in 30 days", and the
  team keeps adjusting thresholds by hand. — [G2](https://www.g2.com/products/monte-carlo/reviews?qs=pros-and-cons)
  *(reviews page dated November 2026)*
- PeerSpot's summary: "initial alert fatigue due to poor threshold tuning". AWS Marketplace reviewers: it "can be too
  noisy". Reviewers add that excluding datasets from monitoring helped. —
  [PeerSpot](https://www.peerspot.com/products/monte-carlo-reviews);
  [AWS Marketplace](https://aws.amazon.com/marketplace/reviews/reviews-list/prodview-hikicsfohm3gg?page=16)
- Other reviews agree that default monitors need tuning, especially where there are many pipelines. — one or more of
  these, URL not pinned:
  [a 2026 review](https://data-engineering-weekly.contentwave.net/article/monte-carlo-data-observability-a-2026-review-for-data-engineers);
  [aicoolies](https://aicoolies.com/reviews/monte-carlo-review);
  [Sifflet's review](https://www.siffletdata.com/blog/monte-carlo-data-review);
  [Decube](https://www.decube.io/post/monte-carlo-alternatives)
  *(third party; the last two are competitors with an interest in the criticism)*
- The vendor agrees: "too many alerts without clear ownership" leads to fatigue, and above 50 alerts a week per
  channel responses fall by 15%. —
  [Monte Carlo docs](https://docs.getmontecarlo.com/docs/creating-an-alert-strategy-that-guarantees-action);
  [State of Data Quality](https://info.montecarlodata.com/hubfs/Assets%20-%20Guides,%20Ebooks,%20Reports/The%20State%20of%20Data%20Quality%20%20Key%20Insights%20from%2011%20Million+%20Tables.pdf)

**Views that do not scale**

- Airflow 3: grid and graph hide each other; labels clipped as runs load; slow first load; crashes on some states. —
  [issue 67472](https://github.com/apache/airflow/issues/67472);
  [issue 56250](https://github.com/apache/airflow/issues/56250);
  [issue 63954](https://github.com/apache/airflow/issues/63954)
- An Airflow 2 user on the then-new graph view: "not really user friendly". —
  [discussion 35407](https://github.com/apache/airflow/discussions/35407) *(2023; possibly stale)*
- Purview: no way to hide column-level lineage or intermediate objects. —
  [Microsoft Q&A](https://learn.microsoft.com/en-us/answers/questions/5845759/request-for-guidance-simplifying-data-lineage-visu)
- Datafold's designer on showing every column: hard to use for its main question. —
  [case study](https://anastasiabodrova.com/case-datafold.html)
- *(earlier notes)* incident.io on its own calendar: "overwhelming, with numerous red circles". —
  [incident.io](https://incident.io/changelog/status-page-list-view) (via `ui-month-overview.md`)

**Automatic cause-finding**

- Watchdog RCA: a small set of known failure modes; correlation presented where causation is wanted. — third-party
  reviews ([incident.io](https://incident.io/blog/best-root-cause-analysis-tools);
  [OpenObserve](https://openobserve.ai/blog/root-cause-analysis-software/)) *(third party; competitors)*
- Monte Carlo's own account of a wrong hypothesis that still pointed at the right model. —
  [Monte Carlo blog](https://montecarlo.ai/blog-how-tsa-caught-16k-a-day-bug) *(vendor)*
- Honeycomb: "statistical difference and causal relevance aren't always the same thing". —
  [Honeycomb blog](https://www.honeycomb.io/blog/introducing-ai-bubbleup)

**Feedback that goes nowhere, numbers that are unclear**

- Monte Carlo's statuses not training its thresholds. —
  [GitLab handbook](https://handbook.gitlab.com/handbook/enterprise-data/platform/monte-carlo/) *(one source)*
- Databricks' completeness check not counting nulls and zeros (its documentation as quoted by a third party);
  Dagster's health ignoring observations for now. —
  [Decube](https://www.decube.io/post/what-unity-catalog-covers-and-what-it-does-not) *(URL not pinned)*;
  [Dagster docs](https://docs.dagster.io/guides/observe/asset-health-status)
- *(earlier notes)* Soda's health score defined two ways; Purview's averages diluting a failed rule (its own example
  scores 93 for 10,000 rows with 3,000 nulls and 500 duplicates). —
  [Soda](https://docs.soda.io/manage-issues/organization-dashboard);
  [Purview](https://learn.microsoft.com/en-us/purview/unified-catalog-data-quality-scores)
  (via `ui-month-overview.md`, `flows-in-flows.md`)

### Inferences

**Patterns that recur, each with where it was found**

1. **One status per thing, the worst of its parts, with the parts a click away.** Dagster+, dbt, Foundry groups,
   Airflow groups.
2. **Problems first, normal absent.** Buildkite's sidebar, Datadog's triggered monitors, Sentry's For Review, Monte
   Carlo's feed filtered by status.
3. **One cause, one row.** Lineage grouping (Bigeye, Monte Carlo), merge and detach (Elementary), one alert per change
   of state (Dagster).
4. **A fixed anatomy for the problem.** What and since when; the evidence against its usual range; candidate causes
   with their evidence; what is affected downstream; status and owner. Monte Carlo's alert page, Elementary's drawer,
   Sifflet's incident and Watchdog's three parts all fit it.
5. **Lineage twice.** Upstream for the cause, downstream for the impact, on the problem's own page and not in a
   separate application.
6. **Take the reader to the failure.** Buildkite's focus and `f`, GitHub's expanded step, Airflow's log preview.
7. **Evidence as a contrast.** Today against a learned range; the bad rows against the rest; one version against
   another by key.
8. **A small decision vocabulary that separates "expected" from "fixed" from "no action needed",** with the effect on
   future alerting said where it exists.
9. **Raw detail on demand.** Logs, event logs and SQL behind one button; sections that collapse; drawers.
10. **Limits said aloud.** Unknown and no-data as states; "not evaluated" until there is history; published caveats on
    automatic analysis.

**What the tools read do not offer** (and so cannot be borrowed)

- A first-class state for data that was built and is held until a person decides. The nearest things are a blocked
  step in CI, Airflow's waiting on a person, a failed expectation that stops a pipeline, and a repair run.
- A record of what readers received as the outcome of an incident. Statuses describe the alert, not the data.
- A cause-and-impact view that works on a phone. Every graph read assumes hover, a wide window or both.

**Reading the complaints**

- Noise is a configuration burden moved onto users. The tools respond with ranking by importance, grouping and
  agents, not with fewer checks. A tool that pauses on a finding pays more for each false alarm than one that only
  notifies, so the ordering and grouping of what holds matters more than in any tool read.
- Scale complaints are about defaults, not capability: everything shown at once, with no way to hide it.

### Gaps

- **No Reddit r/dataengineering thread surfaced** in any search, and Gartner Peer Insights was not searched. The
  complaint evidence is G2, PeerSpot, AWS Marketplace, GitHub issues, one Microsoft Q&A and competitor blogs, almost
  all about Monte Carlo and Airflow.
- **Complaints about Dagster, dbt, Databricks, Bigeye, Soda, Anomalo or Atlan**: none found.
- **"Too many clicks" and "unclear ownership"** as user complaints: only the vendor's own guidance mentions
  ownership; no user review was found on click counts.
- **Which tools are "best regarded"** is not established by any ranking read here; the patterns are those that recur
  across the tools with the most detailed documentation.
- **Searches not run (budget):** "reddit dataengineering data observability worth it alert fatigue", "Gartner Peer
  Insights data observability dislikes", "Dagster UI complaints", "dbt Explorer lineage complaints", "Databricks
  pipeline UI event log complaints".
