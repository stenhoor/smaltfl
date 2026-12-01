# Pipeline authoring tools: what is on screen when a data engineer creates a new pipeline (as of 29 November 2026)

Read this first (method and limits; not a findings section).

- **How the evidence was gathered.** WebSearch only, on 2026-11-29; no page was fetched (network policy). 35 searches were issued and 29 returned results. The last 6 were refused because the turn's web-search budget (200 calls, shared by every agent working in it) was used up. The refused searches were on Dataiku's flow, Fivetran's setup form, Tableau Prep's step colours and changes pane, Foundry's graph colours and folders, Dagster's asset node, and Glue Studio's script conversion. Never reached at all: React Flow / xyflow, the academic literature, review sites and forums (G2, Gartner Peer Insights, Reddit), a cross-tool search on AI assistants, zoom and level of detail. Those questions are answered below only as far as other evidence goes, and their Gaps say so.
- **What a "search result" is here.** The search tool returns links and a generated summary with quotations; the pages themselves were not seen. Every claim tagged S is "as quoted or summarised by the search tool from the page at that address". Where one search returned several pages of one site, the page a claim is pinned to is the best match by title and may be a sibling page.
- **Evidence tags.**
  - **[S1]** one search result of this session. **[S2+]** two or more results, which agree or each give part of the claim. Most S claims are S1: read every S claim as resting on one result unless it says S2+.
  - **[S-title]** only the title or address of a result is the evidence: the page exists, its content was not summarised.
  - **[R]** carried over from this repository's earlier research notes, which read the vendors' own pages directly on 16 and 17 November 2026 (`docs/research/flows-in-flows.md`) or as search extracts on 16 November 2026 (`docs/research/ui-month-overview.md`, where every source is marked "extract") and 21 November 2026 (`docs/research/ux-deep-dive.md`). Not re-verified today; the address is the one those notes give.
  - **[B]** the researcher's background knowledge (training data to mid-2026), no search result. B items appear only under Gaps, as leads to verify, each with a confidence, never as findings.
- **Dates.** A source with no date beside it is a living documentation page or an undated page: the search result showed no date, and it is "as indexed on 2026-11-29". Descriptions known to be older than 2024 are marked **possibly stale**.
- **Words.** Node, tile, operator, step, tool, block, component and activity are the vendors' own words for the box on the canvas, kept as each vendor uses them.

## 1. Tool by tool: what the authoring screen looks like, and how a new pipeline starts

### Takeaway

Where evidence was retrieved, a new pipeline starts in one of four ways: from a source (Tableau Prep, Airbyte, Lakeflow Designer's Catalog pane, Foundry's dataset node), from a start page of cards that offers blank canvas, sample data, templates and an assistant side by side (Microsoft Fabric), from a prompt (Lakeflow Designer's Genie Code, Matillion's Maia, Prophecy v4, KNIME's K-AI, BigQuery data canvas), or from a code scaffold (Dagster, Prefect, Airflow, the Lakeflow Pipelines Editor). The visual tools share one screen: things to add at the left or in a toolbar, the graph in the middle, the selected step's settings in a side panel and its data in a pane below.

### Cited Findings

#### Renames, acquisitions and status changes that affect the list

- **dbt Canvas is no longer sold to new accounts.** A dbt documentation page says "Starting November 12, 2026, Canvas is no longer being sold or enabled for new dbt platform accounts and this documentation is archived". A trade article of 2026-11-19 says the same, says SQL is now the only way in for new buyers, and calls the product "dbt (from Fivetran)". [S2+] — [dbt docs: Navigate the interface (archived)](https://docs.getdbt.com/docs/cloud/visual-editor-interface); [resident.com, 2026-11-19](https://resident.com/technology-and-digital-resources/2026/11/19/alteryx-large-data-set-alternatives-9-tools-for-workflows-that-outgrew-the-laptop)
- A second search limited to docs.getdbt.com, getdbt.com and fivetran.com found no announcement of it, and found a November 2026 release note that still changes a setting for "Canvas runs": existing accounts appear to keep Canvas. No vendor announcement was retrieved, so the reason is unknown. [S1] — [dbt release notes](https://docs.getdbt.com/docs/dbt-versions/release-notes)
- dbt's names changed (in 2025, by the researcher's recollection; the results showed no date): the documentation addresses moved from `docs/cloud/visual-editor-interface` to `docs/platform/canvas-interface` ("Visual Editor" became "Canvas", "dbt Cloud" became "dbt platform"), and dbt published "New era, new engine, and new names". [S-title] — [dbt docs: canvas interface](https://docs.getdbt.com/docs/platform/canvas-interface); [dbt blog: updated names](https://www.getdbt.com/blog/updated-names-for-dbt-platform-and-features)
- **Databricks.** The declarative engine is written "Lakeflow Spark Declarative Pipelines" in current pages (documentation path `/ldp/`, older path `/dlt/`; product page "Apache Spark Declarative Pipelines"); the "Lakeflow Pipelines Editor" page still has the address `multi-file-editor`; the assistant in both editors is "Genie" / "Genie Code"; Lakeflow Designer is in Public Preview and its files are called "visual data prep" files (some pages call the product "Visual Data Prep"). [S2+] — [Databricks docs: Lakeflow Pipelines Editor](https://docs.databricks.com/aws/en/ldp/multi-file-editor); [Databricks: Spark Declarative Pipelines](https://www.databricks.com/product/data-engineering/spark-declarative-pipelines); [Databricks blog: Public Preview of Lakeflow Designer](https://www.databricks.com/blog/announcing-public-preview-lakeflow-designer); [Databricks docs: What is Lakeflow Designer?](https://docs.databricks.com/aws/en/designer/what-is-lakeflow-designer)
- **Matillion.** Its documentation is now "Maia Documentation" at docs.maia.ai, and one third-party guide says the platform is now called Maia Foundation, formerly the Data Productivity Cloud. [S1 for the name; S-title for the docs] — [Orchestra: Matillion Maia guide](https://www.getorchestra.io/knowledge-hub/glossary/matillion-maia); [Maia docs: 2026 changelog](https://docs.maia.ai/docs/changelog/2026-changelog)
- **Alteryx.** "Modern View" is the default canvas for new installs since Designer 2026.4 (12 November 2026); it can use macros but cannot author them. Designer 2026.3 (14 October 2026) added Alteryx One macros with versions. The browser-based Designer Cloud has its own tool list. [R] — [Alteryx: Designer 2026.4 release notes](https://help.alteryx.com/release-notes/en/designer-release-notes/designer-2026-4-release-notes.html); [Alteryx: Modern View feature availability](https://help.alteryx.com/designer/current/en/get-started/designer-user-interface/designer-modern-view/modern-view---classic-view-feature-availability.html); [Alteryx: Designer Cloud tools](https://help.alteryx.com/designer-cloud/en/standard-mode-tools.html)
- **Palantir Foundry.** Pipeline Builder subgraphs became generally available "across all enrollments starting October 27" 2026. [R] — [Foundry announcements, October 2026](https://www.palantir.com/docs/foundry/announcements/2026-10)
- **Airflow.** The stable documentation is version 3.4.0; 3.x pages write "Dag" and "assets". [S-title] — [Airflow 3.4.0: UI overview](https://airflow.apache.org/docs/apache-airflow/stable/ui.html)
- **Kestra** has shipped 1.0 ("Declarative Orchestration with AI Agents and Copilot") and 2.0 ("A New Engine, Workers Anywhere, and Flows as Agent Tools"). [S-title] — [Kestra 1.0](https://kestra.io/blogs/release-1-0); [Kestra 2.0](https://kestra.io/blogs/release-2-0)
- **Prophecy** launched v4 on 2026-02-24 as "AI Agents for Visual Data Prep & Analysis", running on Databricks, Snowflake and BigQuery. [S1, vendor press release] — [PR Newswire, 2026-02-24](https://www.prnewswire.com/news-releases/prophecy-launches-v4-ai-agents-for-visual-data-prep--analysis-302695972.html)
- **Observable** opened Canvases in early access in April 2025 and published a release note titled "deprecating Observable Cloud" on 2025-04-15. **Deepnote**'s pages carry the banner "Deepnote is now open-source!". [S1; S-title] — [Observable: introducing Canvases](https://observablehq.com/blog/introducing-canvases-early-access); [Observable release note, 2025-04-15](https://observablehq.com/release-notes/2025-04-15-deprecating-observable-cloud.); [Deepnote](https://deepnote.com/blog/observable-vs-deepnote)
- **Snowflake Openflow** brings the open-source Apache NiFi into Snowflake for data integration (one result says so; which of the two pages below is uncertain). [S1] — [Snowflake press release: Openflow](https://www.snowflake.com/en/news/press-releases/snowflake-openflow-unlocks-full-data-interoperability-accelerating-data-movement-for-ai-innovation/); [Medium: Snowflake features for 2026](https://medium.com/@tom.bailey.courses/the-5-snowflake-features-that-will-define-2026-a1b720111a0b)
- **Google.** The data canvas documentation now says the canvas "works with Knowledge Catalog metadata" (the catalogue's name as the page writes it today). [S1] — [Google Cloud docs: BigQuery data canvas](https://docs.cloud.google.com/bigquery/docs/data-canvas)

#### How a new pipeline starts, in one table

| Tool | The first act | What it gives | Evidence |
|---|---|---|---|
| Foundry Pipeline Builder | Landing page, new pipeline, pick batch (or streaming); then work from a dataset node | A graph with a dataset node to transform | [S2+] [tutorial](https://www.palantir.com/docs/foundry/building-pipelines/create-batch-pipeline-pb) |
| Foundry Ontology Manager | A dialog in steps: backing datasource, properties, save location | A staged object type, saved separately | [S1] [create an object type](https://www.palantir.com/docs/foundry/object-link-types/create-object-type/) |
| Lakeflow Designer | Drag a table from the Catalog pane, or type a request to Genie Code | Operators on a left-to-right canvas, previewed | [S2+] [interface](https://docs.databricks.com/gcp/en/designer/interface); [community guide](https://community.databricks.com/t5/community-articles/lakeflow-designer-your-first-visual-data-prep-with-code/td-p/176970) |
| Lakeflow Pipelines Editor | Code files in a folder structure, which Genie can set up | A code editor with the inferred graph docked below | [S1] [editor docs](https://docs.databricks.com/aws/en/ldp/multi-file-editor) |
| dbt Canvas | "+Add", then "Create new model"; drag an operator | A tile to configure; sources must exist already | [S1] [quickstart](https://docs.getdbt.com/guides/canvas) |
| Fabric Data Factory pipeline | A landing page of cards | Blank canvas, Copy data assistant, sample data, templates, Copilot | [S2+] [landing page](https://learn.microsoft.com/en-ca/fabric/data-factory/pipeline-landing-page) |
| Tableau Prep Builder | Connect to data on the Start page; drag a table to the Flow pane | An Input step, made for you | [S2+] [get started](https://help.tableau.com/current/prep/en-us/prep_get_started.htm) |
| Airbyte | Add a source, add a destination, add a connection | A schema table of streams to choose | [S1] [set up a connection](https://docs.airbyte.com/platform/using-airbyte/getting-started/set-up-a-connection) |
| Kestra | YAML in the editor, or a blueprint | A flow shown as code, form and topology | [S1] [flows in the UI](https://kestra.io/docs/ui/flows); [blueprints](https://kestra.io/docs/concepts/blueprints) |
| KNIME | The quick nodes adding panel, or "Build with K-AI" | Nodes added and connected | [S1] [user guide](https://docs.knime.com/ap/latest/analytics_platform_user_guide/) |
| Matillion (Maia) | The Designer canvas, or the Maia agent | Components placed on the canvas | [S1] [matillion.com](https://www.matillion.com/) |
| Prophecy v4 | A request to an agent | A generated workflow lifted into visual components | [S1, vendor] [press release](https://www.prnewswire.com/news-releases/prophecy-launches-v4-ai-agents-for-visual-data-prep--analysis-302695972.html) |
| BigQuery data canvas | A natural-language prompt or a search node | Nodes for tables, SQL and charts | [S1] [docs](https://docs.cloud.google.com/bigquery/docs/data-canvas) |
| Dagster | `uvx create-dagster`, then `dg scaffold defs …` | Files; the graph appears in the UI after `dg dev` | [S2+, community sources] [guide](https://pynions.com/dagster) |
| Prefect | A Python script run with `uv` | A run whose graph the UI draws | [S1] [quickstart](https://docs.prefect.io/v3/get-started/quickstart) |
| Airflow 3 | A Python file | A Dag the UI shows as grid and graph | [S2+] [UI overview](https://airflow.apache.org/docs/apache-airflow/stable/ui.html) |

No start was retrieved for Alteryx Designer, AWS Glue Studio, Dataflow Gen2, Snowflake, Coalesce, Hex, Deepnote, Observable, Mage, Fivetran or Dataiku (see Gaps).

#### Palantir Foundry: Pipeline Builder

- A pipeline is created from the Pipeline Builder landing page by choosing batch; for batch the compute option "Faster" is selected by default and can be switched to "Standard". [S2+] — [Foundry: Create a dataset batch pipeline with Pipeline Builder](https://www.palantir.com/docs/foundry/building-pipelines/create-batch-pipeline-pb); [Foundry: Faster pipelines](https://www.palantir.com/docs/foundry/building-pipelines/create-faster-pipeline-pb)
- The tutorial works data first: a dataset node is opened on the graph, "Transform" is chosen, a transform is picked (its example is a cast) and applied. An output is then added from the transform node where the work ends. [S1 each] — [Foundry: batch pipeline tutorial](https://www.palantir.com/docs/foundry/building-pipelines/create-batch-pipeline-pb); [Foundry: media set batch pipeline](https://www.palantir.com/docs/foundry/building-pipelines/create-batch-pipeline-pb-media-set)
- The screen is a graph with a toolbar and a preview panel under it; an icon at the bottom right of the graph expands the panel. A text node can be put on the graph from the toolbar ("Add new text node") to document it. [S1 each] — [Foundry: Preview pipeline](https://www.palantir.com/docs/foundry/pipeline-builder/outputs-preview-pipeline); [Foundry: Tips and tricks](https://www.palantir.com/docs/foundry/pipeline-builder/tips-and-tricks)
- A transform node can be marked a checkpoint, so that logic shared by several outputs is computed once. [S1] — [Foundry: Checkpoints](https://www.palantir.com/docs/foundry/pipeline-builder/management-checkpoints)
- The documentation has pages for navigation, AIP features, an LLM node, a trained-model node, an Ontology output, data expectations and health checks, and streaming pipelines. Their content was not retrieved. [S-title] — [Navigation](https://www.palantir.com/docs/foundry/pipeline-builder/navigation); [AIP features](https://www.palantir.com/docs/foundry/pipeline-builder/pipeline-builder-aip); [Use LLM node](https://www.palantir.com/docs/foundry/pipeline-builder/pipeline-builder-llm); [Add an Ontology output](https://www.palantir.com/docs/foundry/pipeline-builder/outputs-add-ontology-output); [Configure data health checks](https://www.palantir.com/docs/foundry/pipeline-builder/dataexpectations-configure-health-check); [Create a streaming pipeline](https://www.palantir.com/docs/foundry/building-pipelines/create-stream-pipeline-pb)
- Palantir's own comparison gives Pipeline Builder's reusability as "Copy and paste complete pipelines or pipeline stages"; the subgraph (a definition with instances, each binding named inputs) lives inside one pipeline. [R] — [Foundry: Pipeline Builder and Code Repositories](https://www.palantir.com/docs/foundry/building-pipelines/considerations-pb-cr); [Foundry: Subgraphs](https://www.palantir.com/docs/foundry/pipeline-builder/subgraphs)

#### Palantir Foundry: Ontology Manager

- An object type is created in a dialog of steps (the search tool's own caveat: the step count and labels differ between Palantir's pages and versions). First a backing datasource: an existing Foundry dataset, or none (an object type whose properties are all filled by actions needs no dataset). One datasource can back only one object type. [S1] — [Foundry: Create an object type](https://www.palantir.com/docs/foundry/object-link-types/create-object-type/)
- The dialog maps every column of the backing datasource to a property; the ones not wanted are discarded in its Properties step. [S1] — [Foundry: Create an object type](https://www.palantir.com/docs/foundry/object-link-types/create-object-type/)
- The last step picks the project to save into. "Create" only stages the change and does not save it; "Save" at the upper right of Ontology Manager applies it to the Ontology. [S1] — [Foundry: Create an object type](https://www.palantir.com/docs/foundry/object-link-types/create-object-type/index.html)
- A property can exist before its data: edit-only properties are not tied to a backing column, which "allows you to easily create new properties before the backing column exists". [S1] — [Foundry: Edit-only properties](https://palantir.com/docs/foundry/object-link-types/edit-only-properties/)

#### Databricks: Lakeflow Designer

- The unit of work is a "visual data prep" file: "a sequence of operators (such as filter, join, and transform) arranged as a graph to produce a result". "Data flows from left to right". [S1] — [Databricks docs: What is Lakeflow Designer?](https://docs.databricks.com/aws/en/designer/what-is-lakeflow-designer)
- The editor has five areas: a header and toolbar ("Pick compute, schedule the visual data prep, set preview limits, and zoom and auto-layout the canvas"), the canvas ("Add operators and connect them to build a visual workflow"), a Genie Code prompt, an output pane and a data profile. [S1] — [Databricks docs: The Lakeflow Designer interface](https://docs.databricks.com/gcp/en/designer/interface)
- A source is added by dragging a table from the Catalog pane; operators are joined by dragging from an output port to an input port. [S1, community article] — [Databricks Community: your first visual data prep](https://community.databricks.com/t5/community-articles/lakeflow-designer-your-first-visual-data-prep-with-code/td-p/176970)
- From a prompt: "Type a request in natural language, and Genie Code adds or changes operators on the canvas". The documentation puts the prompt floating above the canvas; a third-party write-up puts an input bar at the bottom of the canvas (the two disagree; the documentation is the better source). [S2+] — [Databricks docs: interface](https://docs.databricks.com/gcp/en/designer/interface); [Diggibyte](https://diggibyte.com/lakeflow-designer/)
- A practitioner's account is titled "I Built a Full Data Pipeline With One Prompt"; it says the prompt bar takes attached files and references to existing tables and notebooks, and keeps a prompt history in a side pane. [S1, third party] — [Medium: Lakeflow Designer with one prompt](https://medium.com/@sudarshan-koirala/lakeflow-designer-i-built-a-full-data-pipeline-with-one-prompt-58451786e6eb)
- Custom operators are documented. [S-title] — [Azure Databricks: Custom operators in Lakeflow Designer](https://learn.microsoft.com/en-us/azure/databricks/designer/user-operators)

#### Databricks: Lakeflow Pipelines Editor

- It is a code editor for declarative pipelines, announced as a "New IDE for Data Engineering". The graph is derived, not drawn: "Pipelines automatically infer dependencies between datasets and arrange them in a directed acyclic graph (DAG). The graph determines evaluation order." [S2+] — [Databricks blog: New IDE for Data Engineering](https://www.databricks.com/blog/new-way-build-pipelines-databricks-introducing-ide-data-engineering); [Databricks docs: What are pipelines?](https://docs.databricks.com/aws/en/ldp/concepts/pipelines)
- On screen: "A pipeline assets browser for organizing files and folders"; the code with "autocomplete, in-line errors and diagnostics"; the pipeline graph; "Execution insights and an issues pane showing results from the latest run". [S2+] — [Databricks docs: Lakeflow Pipelines Editor](https://docs.databricks.com/aws/en/ldp/multi-file-editor); [Databricks: Spark Declarative Pipelines](https://www.databricks.com/product/data-engineering/spark-declarative-pipelines)
- The graph now sits under the code: "By default you will now find it in the bottom panel with the option to open it up in a dedicated tab." [S1] — [Databricks Community: What's new in the Lakeflow Pipelines Editor](https://community.databricks.com/t5/technical-blog/what-s-new-in-the-lakeflow-pipelines-editor/ba-p/156555)
- "Clicking a node shows the data preview and table definition." [S1] — [Databricks docs: Lakeflow Pipelines Editor](https://docs.databricks.com/aws/en/ldp/multi-file-editor)
- Parts can be run alone: "Selective execution to refresh individual files or tables without running the full pipeline" (from the editor's page or its launch post; which is uncertain), and a highlighted block of SQL can be run "to preview the result — no materialization needed". [S1 each] — [Databricks docs: Lakeflow Pipelines Editor](https://docs.databricks.com/aws/en/ldp/multi-file-editor); [Databricks blog: New IDE for Data Engineering](https://www.databricks.com/blog/new-way-build-pipelines-databricks-introducing-ide-data-engineering); [Databricks Community: What's new](https://community.databricks.com/t5/technical-blog/what-s-new-in-the-lakeflow-pipelines-editor/ba-p/156555)
- The assistant can lay out a new pipeline: "Genie sets it up for you, including an opinionated folder structure and data quality checks in the silver layer." Which of this search's pages says it is uncertain (the community post or the product page). [S1] — [Databricks Community: What's new](https://community.databricks.com/t5/technical-blog/what-s-new-in-the-lakeflow-pipelines-editor/ba-p/156555); [Databricks: Spark Declarative Pipelines](https://www.databricks.com/product/data-engineering/spark-declarative-pipelines)

#### dbt Canvas (dbt's visual editor)

- A model starts from "+Add" in the top navigation bar, then "Create new model". "The Operators toolbar (Input, Transform, and Output) contains the building blocks". Dragging an operator onto the canvas makes a tile; clicking it opens its configuration panel. [S2+] — [dbt: Quickstart for dbt Canvas](https://docs.getdbt.com/guides/canvas); [dbt docs: Navigate the interface](https://docs.getdbt.com/docs/platform/canvas-interface.md)
- Order is enforced: "All operators except for Model must be connected to another tile before configuring." [S1] — [dbt docs: Edit and create dbt models](https://docs.getdbt.com/docs/platform/use-canvas)
- It cannot start from raw data: "You can't create source models in Canvas, because you need to have production run with sources already created." [S1] — [dbt: Quickstart for dbt Canvas](https://docs.getdbt.com/guides/canvas)
- The quickstart's whole path is two Model operators, a join, a preview of the result. [S1] — [dbt: Quickstart for dbt Canvas](https://docs.getdbt.com/guides/canvas)
- dbt described the generally available Canvas as having "always-on data profiling, context-aware AI assistance with dbt Copilot, and intuitive Git-based version control"; a third party says it was sold on the Enterprise and Enterprise+ plans. [S1 each] — [dbt: Launch Showcase 2025 recap](https://www.getdbt.com/blog/dbt-launch-showcase-2025-recap); [Digital Power](https://digital-power.com/en/inspiration/what-is-dbt-canvas-self-service-data-modelling-without-sql/)
- Status on 2026-11-29: not sold to new accounts since 12 November 2026 (see the renames above). [S2+] — [dbt docs: Navigate the interface (archived)](https://docs.getdbt.com/docs/cloud/visual-editor-interface)

#### Dagster (including Components)

- Authoring is by command line and files: `uvx create-dagster my_project` makes a project, `dg scaffold defs dagster.asset assets/new_asset.py` adds an asset file, `dg dev` (or `dagster dev`, at localhost:3000) starts the UI. These commands come from a community skill page and a 2026 third-party guide, not from Dagster's documentation. [S2+, community sources] — [claude-plugins.dev: dagster-development](https://claude-plugins.dev/skills/@majiayu000/claude-skill-registry/dagster-development); [pynions: Dagster guide (2026)](https://pynions.com/dagster)
- The UI then draws the asset graph with a sidebar; nothing retrieved describes a way to build a pipeline in the UI. [S1] — [Dagster changelog](https://dagster.io/docs/about/changelog?page=39)

#### Prefect

- The Prefect 3 quickstart runs a local script with `uv` and then opens the UI, where the run's graph appears; the getting-started page says dependency graphs are seen automatically, by running the flow and opening the UI. The graph is a by-product of a run. [S1] — [Prefect docs: quickstart](https://docs.prefect.io/v3/get-started/quickstart); [Prefect docs: get started](https://docs.prefect.io/v3/get-started/index.md)
- A deployment is made in code, `flow.deploy(...)`, or from a `prefect.yaml` with `prefect deploy`. [S1, community post] — [DEV Community: Prefect 3.x for data engineering](https://dev.to/gowthampotureddi/prefect-3x-for-data-engineering-flows-deployments-work-pools-automations-1foh)
- No result mentions a drag-and-drop editor. Prefect also documents a quickstart that starts from a GitHub repository. [S-title] — [Prefect docs: GitHub quickstart](https://docs.prefect.io/v3/get-started/github-quickstart.md)
- Prefect 2.10's page (2023, **possibly stale**) describes the flow run graph as "a simple visualization of the task runs and sub flow runs executed within the flow run", with timings and zoom and pan. [S1] — [Prefect 2.10 docs: flow runs](https://docs.prefect.io/2.10.0/ui/flow-runs/)

#### Apache Airflow 3

- Pipelines are Python files; the UI shows them. "The Code tab displays the current version of the Dag definition, including the timestamp of the last parse. Users can view the code for any specific Dag version." A run has its own code view: "Displays the Dag source code as it was at the time this run was parsed." [S1] — [Airflow: UI overview](https://airflow.apache.org/docs/apache-airflow/stable/ui.html)
- Airflow 3 put the grid and the graph into "a single left-side panel", so a run's details stay in view beside either. [S1, third party; which of three write-ups says it is uncertain] — [DataCamp: Apache Airflow 3.0](https://www.datacamp.com/blog/apache-airflow-3-0); [Medium: Airflow 3.0, what's new](https://medium.com/@valentin.druzhinin/apache-airflow-3-0-whats-new-and-is-it-worth-upgrading-71d940f841d8); [Zhao: Unboxing Airflow 3.0](https://chengzhizhao.com/unboxing-apache-airflow-3-0-whats-new-whats-gone-and-why-it-matters/)
- Assets have their own views: "The new Asset List View offers a global overview of all known assets, organizing them by name and displaying which tasks produce them and which DAGs consume them", and "The DAG Graph View with Asset Overlays integrates asset awareness directly into the task dependency graph." [S1, third party] — [DataCamp: Apache Airflow 3.0](https://www.datacamp.com/blog/apache-airflow-3-0)

#### Tableau Prep Builder

- The workspace has a Connections pane at the left and three coordinated parts: the Flow pane, the Profile pane with its toolbar, and the Data grid. [S2+] — [Tableau help: Get started with Tableau Prep Builder](https://help.tableau.com/current/prep/en-us/prep_get_started.htm); [Trailhead: Tableau Prep workspace components](https://trailhead.salesforce.com/content/learn/modules/tableau-prep-builder-basics/explore-the-tableau-prep-environment)
- A flow starts from data: connect on the Start page, then drag a table from the Connections pane to the Flow pane; "Tableau Prep automatically creates an Input step for you in the Flow pane when you add data to your flow". [S1] — [Tableau help: Get started](https://help.tableau.com/current/prep/en-us/prep_get_started.htm)
- The Flow pane is where "you can add additional data sets, pivot your data, union or join data, create aggregations, and generate output files". A third-party lesson describes it as "inspired by subway maps". [S1 each] — [Tableau help: About Tableau Prep](https://help.tableau.com/current/prep/en-us/prep_about.htm); [passingbi: The Prep interface](https://passingbi.com/tableau-prep/lessons/tp-interface/)
- Tableau published a design account, "UX Notebook: Designing Tableau Prep's coordinated workspace". The result showed no date; by the researcher's recollection it dates from the product's launch in 2018, so it is **possibly stale**. [S-title] — [Tableau blog: UX Notebook](https://www.tableau.com/blog/ux-notebook-designing-tableau-preps-coordinated-workspace-85846)

#### Alteryx Designer

- "The Tool Palette, the Canvas, the Configuration window, and the Results window are the primary components used to construct a workflow." [S1; one of the pages is the 2021.4 archive, **possibly stale**] — [Alteryx help (2021.4 archive): User interface](https://help.alteryx.com/archive/20214/designer/Getting_Started/UserInterface.htm)
- The palette groups tools in categories, with Favorites and a Recommended category that suggests tools to use next; a tool is added by dragging it, by search, or by right-clicking the canvas. The Configuration window changes with the tool selected. [S1, third-party tutorials] — [The Data School: Alteryx Designer's interface](https://www.thedataschool.co.uk/jessica-kwan/back-to-basics-intro-to-alteryx-design-interface/); [AnalyseUp: Alteryx interface](https://www.analyseup.com/learn-alteryx/alteryx-interface.html)
- The Results window sits below the canvas and "provides a preview of the data output from any tool at any point in the workflow". [S1] — [Alteryx help: Results Window](https://help.alteryx.com/designer/current/en/workflows/results-window.html)
- Two canvases now exist: Modern View (default for new installs since 12 November 2026) and Classic View, with a published table of what each can do. [R] — [Alteryx: Modern View feature availability](https://help.alteryx.com/designer/current/en/get-started/designer-user-interface/designer-modern-view/modern-view---classic-view-feature-availability.html)

#### Microsoft Fabric: Data Factory pipelines

- Creating a pipeline opens a landing page of cards. A blank canvas is one; the others are a "Copy data assistant" ("a guided copy wizard to easily ingest data from any supported sources to any supported destination"), "Practice with sample data" (a copy into a Lakehouse where the only choice is the destination), templates, and a card that opens the activity library. [S2+] — [Microsoft Learn: pipeline landing page](https://learn.microsoft.com/en-ca/fabric/data-factory/pipeline-landing-page); [Fabric blog: the pipeline's new landing page](https://blog.fabric.microsoft.com/en-GB/blog/explore-data-solutions-efficiently-with-data-pipelines-new-landing-page-in-fabric-data-factory/)
- The assistant ends on the canvas: "a new pipeline activity is generated at the end with a preconfigured Copy Data task". [S1] — [Microsoft Learn training: load a warehouse with a pipeline](https://learn.microsoft.com/en-us/training/modules/load-data-into-microsoft-fabric-data-warehouse/3-load-data-using-data-pipeline)
- Templates come from a gallery or are imported; Copilot is a button on the editor's Home tab. [S1 each] — [Microsoft Learn: templates](https://learn.microsoft.com/en-ca/fabric/data-factory/templates); [Microsoft Learn: Copilot for Data Factory](https://learn.microsoft.com/en-us/fabric/data-factory/copilot-fabric-data-factory-get-started)

#### Microsoft Fabric: Dataflow Gen2 (Power Query Online, diagram view)

- The editor is Power Query Online: a data preview, a Query settings pane at the right whose Applied Steps list every transformation step, and a diagram view switched on from the View tab's layout options or from an icon at the lower right of the window. [S2+] — [Microsoft Learn: Create your first dataflow](https://learn.microsoft.com/en-us/fabric/data-factory/create-first-dataflow-gen2); [Pop Automation: Power Query Online editor](https://www.popautomation.com/post/power-query-online-editor)
- In the diagram view each query is a chain of its steps, lines join queries that refer to each other, and each step has a plus sign to add a transform. It exists in Power Query Online only; Power Query Desktop has a Query Dependencies view. [S1, third party] — [Pop Automation: Power Query Online editor](https://www.popautomation.com/post/power-query-online-editor)

#### Google: BigQuery data canvas, pipelines and Dataform

- Data canvas is a node canvas in BigQuery Studio that "lets you find, transform, query, and visualize your data using natural language prompts and a graphical interface". [S1] — [Google Cloud docs: data canvas](https://docs.cloud.google.com/bigquery/docs/data-canvas)
- Its node types include a search node that "finds and incorporates data assets into the canvas", a SQL node that "lets you execute custom SQL queries directly within your canvas" and a text node; the SQL it generates can be inspected, edited and exported. [S1, third-party pages] — [innFactory: BigQuery data canvas](https://innfactory.de/en/cloud/gcp/products/bigquery-data-canvas/); [OneUptime, 2026-02-17](https://oneuptime.com/blog/post/2026-02-17-how-to-use-bigquery-data-canvas-for-visual-data-exploration-and-analysis/view)

(BigQuery pipelines and Dataform: nothing retrieved; see Gaps.)

#### AWS Glue Studio

- The visual job editor is a canvas of nodes. Selecting a node opens a properties panel; a Data preview panel shows a sample of the node's output; an Output schema tab shows the node's schema and lets it be edited. [S1] — [AWS Glue: Job editor features](https://docs.aws.amazon.com/glue/latest/dg/job-editor-features.html)
- A Script tab shows the generated code, which names its structures "DataSource0, DataSource1, Transform0, Transform1, DataSink0, DataSink1" and reuses the node names given in the visual editor. [S1] — [AWS Glue: Job editor features](https://docs.aws.amazon.com/glue/latest/dg/job-editor-features.html)
- Glue Studio also has a recipe-style surface, "data preparation in AWS Glue Studio". [S-title] — [AWS blog: data preparation in AWS Glue Studio](https://aws.amazon.com/blogs/aws/integrate-your-data-and-collaborate-using-data-preparation-in-aws-glue-studio/)

#### Snowflake

- No single visual pipeline builder surfaced; the pieces are separate. Dynamic tables are declared in SQL, Snowflake infers the graph from the queries and refreshes in dependency order, and Snowsight has a graph view for spotting failures, bottlenecks, and tables stuck in an `UPSTREAM_FAILED` state. [S2+] — [Snowflake docs: Dynamic tables](https://docs.snowflake.com/en/user-guide/dynamic-tables/overview); [Snowflake: Dynamic Tables](https://www.snowflake.com/en/product/features/dynamic-tables/)
- dbt projects run inside Snowflake's Workspaces, a file-based IDE with Git integration and an AI Copilot; a 2026 blog says Workspaces draws the project's models as a graph. [S1 each] — [Snowflake: dbt Projects on Snowflake](https://www.snowflake.com/en/product/features/dbt-projects/); [Medium: Snowflake features for 2026](https://medium.com/@tom.bailey.courses/the-5-snowflake-features-that-will-define-2026-a1b720111a0b)
- Openflow is the NiFi-based integration service; its canvas was not described in any result. [S1] — [Snowflake press release: Openflow](https://www.snowflake.com/en/news/press-releases/snowflake-openflow-unlocks-full-data-interoperability-accelerating-data-movement-for-ai-innovation/)

#### Matillion (Maia)

- The Designer is a canvas with a collapsible list of the components available to the pipeline's type (orchestration or transformation) and a properties panel at the right that shows the component clicked on the canvas; undo and redo work across the panels. [S1, third-party walkthroughs, one of 2023-06-27, **possibly stale**] — [InterWorks, 2023-06-27](https://interworks.com/blog/2023/06/27/getting-saasy-matillion-data-productivity-cloud/); [Snowflake guide: Matillion Data Productivity Cloud](https://www.snowflake.com/en/developers/guides/load-integrate-data-matillion-data-productivity-cloud/)
- A "Validate" button is at the top right of the canvas, and a "Sample data" tab is at the bottom. [S1] — [Maia docs: Sampling component output and metadata](https://docs.maia.ai/docs/guides/sampling-output)
- The vendor's front page describes the agent's way of starting: instead of writing SQL from a blank page, Maia reaches for a proven component and places it on the canvas (the page's wording as the search tool gave it). [S1, vendor] — [matillion.com](https://www.matillion.com/)

#### Coalesce

- Pipelines are built in the Browser tab of the Build interface, which shows the same nodes three ways: "Graph, Node Grid, and Column Grid". [S1] — [Coalesce docs: the Build interface](https://docs.coalesce.io/docs/build-your-pipeline/the-build-interface)
- A node is made from others: "Drag in one or many nodes from sidebar Node Mapping View. Drag in individual columns from sidebar column preview pane", or select several nodes, "Right-click on a node, then select Join Nodes, then the type of node you would like to create". [S1] — [Coalesce docs: node editor](https://docs.coalesce.io/docs/build-your-pipeline/the-build-interface/node-editor)
- Node types are templates: the default types cannot be edited but can be duplicated, and new ones are made under Build Settings > Node Types. [S1] — [Coalesce docs: custom node types](https://docs.coalesce.io/docs/node-type-editor)

#### Prophecy

- Version 4 (2026-02-24) starts from agents: "Users collaborate with specialized agents that generate workflows, compile and run them against the target platform, then lift the resulting logic into visual components that remain synchronized with underlying code." [S1, vendor press release] — [PR Newswire, 2026-02-24](https://www.prnewswire.com/news-releases/prophecy-launches-v4-ai-agents-for-visual-data-prep--analysis-302695972.html)
- The vendor describes a visual canvas for inspecting logic and viewing data at each stage, with a code view for people who read SQL. [S1, vendor] — [Prophecy blog: agentic pipeline development](https://www.prophecy.ai/blog/agent-powered-pipeline-development-designed-for-humans-built-for-production)

#### Fivetran and Airbyte (connector setup)

- Airbyte: "After you add a source and a destination, add a new connection to start syncing data". In the connection's setup "Airbyte fetches the schema of your data, then you select your sync mode. Airbyte automatically selects the most appropriate sync mode for each stream based on this selection"; a schema table then lets streams and fields be chosen and primary keys set; "Next", then "Set up connection". [S1] — [Airbyte docs: set up a connection](https://docs.airbyte.com/platform/using-airbyte/getting-started/set-up-a-connection); [Airbyte docs: add a connection](https://docs.airbyte.com/platform/move-data/add-connection)

(Fivetran: nothing retrieved, the search was refused; see Gaps.)

#### Hex, Deepnote and Observable

- Hex: a project is a notebook of cells backed by a graph that links cells and decides what re-runs; the graph is built from variable references in Python and SQL, and is opened with a Graph button. [S1] — [Hex docs: execution model](https://learn.hex.tech/docs/explore-data/projects/project-execution/execution-model)
- Observable notebooks: "Live values are shown adjacent to the code that defines them, while the dataflow panel gives an overview of the whole notebook." [S1; which Observable page says it is uncertain] — [Observable: a better way to code](https://new.observablehq.com/)
- Observable Canvases "are browser-based collaborative whiteboards for data exploration and analysis" (early access April 2025). [S1] — [Observable: introducing Canvases](https://observablehq.com/blog/introducing-canvases-early-access)

(Deepnote: nothing specific retrieved; see Gaps.)

#### Mage and Kestra

- Mage: a pipeline is blocks of three main types (data loaders, transformers, data exporters), "an ordered DAG of blocks, visualized and editable in the Mage UI"; each block's upstream and downstream blocks are kept in a metadata file. [S1 each; the second is a documentation mirror] — [Mage docs: build a pipeline](https://docs.mage.ai/getting-started/build-pro-pipeline); [Mage docs mirror: core concepts](https://mintlify.com/mage-ai/mage-ai/core-concepts)
- Kestra: a flow has three editors over one YAML file (the wording here is the search tool's summary of Kestra's pages). The Flow Code view is a YAML editor with autocomplete, and a change there appears at once in the other views. The No-code editor builds a flow block by block, with a guided form for each task and, beside it, the outputs of upstream tasks available at that point. The Topology view draws the flow as a graph that updates as the flow is edited. [S2+] — [Kestra docs: flows in the UI](https://kestra.io/docs/ui/flows); [Kestra 2.0](https://kestra.io/blogs/release-2-0)
- Kestra's blueprints are a searchable catalogue of example flows: each shows its full YAML and its topology before it is taken, and opens in the editor from there; a templated blueprint is a form that generates the YAML. [S1] — [Kestra docs: blueprints](https://kestra.io/docs/concepts/blueprints)

#### KNIME and Dataiku

- KNIME: nodes are added from a "quick nodes adding panel"; the same panel offers "Build with K-AI" to a user logged in to the Hub; since 5.4 a connection dragged from a port onto empty canvas can be continued by a prompt to K-AI. [S2+] — [KNIME user guide](https://docs.knime.com/ap/latest/analytics_platform_user_guide/); [KNIME: what's new in 5.4](https://www.knime.com/blog/whats-new-knime-analytics-platform-54)
- Dataiku (nothing was retrieved today; the search was refused): from the earlier notes, a flow zone is a visual group with no identity of its own, and it carries no data-quality status. [R] — [Dataiku docs: Data Quality Rules](https://doc.dataiku.com/dss/latest/metrics-check-data-quality/data-quality-rules.html)

### Inferences

- Among the tools whose start was retrieved, none offers an empty canvas with a palette as the only way to begin. Each pairs the canvas with something that produces a first node without a decision about the graph: a table dragged in (Tableau Prep, Lakeflow Designer), a wizard that ends with a configured activity on the canvas (Fabric), a prompt (Lakeflow Designer, Maia, KNIME), or a blueprint shown as code and topology before it is taken (Kestra).
- Fabric's landing page is the only retrieved screen whose whole job is "where do I start": it names the choices as cards and includes a no-setup path on sample data.
- "Data first" is the common grammar of the visual tools: the first node is a source and the second act is a transform chosen from that node (Foundry's tutorial, Tableau Prep, dbt Canvas's Model operator, Power Query's plus sign on a step). dbt Canvas shows the cost of the opposite rule: it could not create a source, so sources had to exist already, from a production run, before anything could be built.
- For a tool whose steps are notebook cells, the nearest relatives are Hex (cells with a graph derived from references), Mage (code blocks with a dependency graph), the Lakeflow Pipelines Editor (files with the inferred graph docked under the code) and Kestra (code, form and topology over one file). In Hex, the Lakeflow Pipelines Editor and Kestra the graph is derived from what was written; in Mage each block's upstream blocks are recorded beside its code and the graph can be edited. None asks the author to draw an empty graph first.
- The code-first orchestrators (Dagster, Prefect, Airflow) have no "create" screen at all: creation is a scaffold command, and the UI's graph is a result. Their evidence is about reading a pipeline, not starting one.
- Ontology Manager's dialog shows a second pattern that matters for a tool with a data model: creating a described thing is a short wizard that pre-fills from the data (every column becomes a property, to be discarded if unwanted) and stages the change for an explicit save.

### Gaps

- **No retrieved start** for Alteryx Designer, AWS Glue Studio, Dataflow Gen2, Snowflake (Openflow's canvas, notebooks), Coalesce, Hex, Deepnote, Observable, Mage, Fivetran and Dataiku: the searches either returned layout without the first step or were refused by the search budget. BigQuery pipelines and Dataform returned nothing in the one search made.
- Foundry: the searches did not return the empty state of a new Pipeline Builder graph, the legend and node colours, folders, or the content of the AIP page. Dagster's documentation of Components was not returned (the commands above come from community pages).
- Dates were not shown for most vendor pages. The Lakeflow Designer Public Preview announcement, Kestra 2.0 and the KNIME releases after 5.5 could not be dated.
- The reason dbt stopped selling Canvas to new accounts was not found, nor what replaces it; only two results state the fact.
- **Leads from background knowledge, not verified today [B]:**
  - Foundry Pipeline Builder (confidence medium-high): the new-pipeline dialog asks for a name, a project folder and the pipeline type; an empty graph prompts to add Foundry datasets or upload a file; a transform opens as a "transform path" of stacked boards with input and output previews; outputs are declared in a "Pipeline outputs" panel at the right with a target schema; work is on a branch with a proposal to merge, and "Deploy" is a top-right action.
  - dbt Canvas (high): shown in beta in October 2024, generally available in May 2025; a Canvas model compiles to SQL committed to the project's Git repository. dbt Labs and Fivetran announced their merger in October 2025.
  - Tableau Prep (high): step types (Input, Clean, Aggregate, Pivot, Join, Union, Script, Prediction, New Rows, Output) each have an icon and colour; a plus on a step opens the menu of next steps; dragging one step onto another offers Join and Union drop targets; a Changes pane lists every change in a step.
  - Alteryx Designer (medium-high): opens on a blank canvas with a "Start Here" workflow and sample workflows under Help; a workflow begins with an Input Data tool; an assistant named Copilot was added in 2024 to 2025. Alteryx was taken private by Clearlake Capital and Insight Partners in March 2024.
  - Dataflow Gen2 (high): starts from "Get data" (a gallery of connectors), an imported file or a blank query; each query gets a data destination; the dataflow is published to run.
  - BigQuery (medium): "pipelines" (called workflows until 2025, run by Dataform) are a canvas of tasks (SQL query, notebook, data preparation) added one after another; Dataform is SQLX files with a read-only compiled graph; a Data Engineering Agent in preview drafts pipelines from a prompt.
  - AWS Glue Studio (high): job tabs are Visual, Script, Job details, Runs, Data quality, Schedules and Version control; nodes are added from a plus pop-over with Sources, Transforms and Targets.
  - Fivetran (high): a connector is chosen from a catalogue; a setup form has the setup guide in a pane beside it; "Save & Test" runs named connection tests; then tables and columns are chosen (a column can be hashed or blocked), then how schema changes are handled, then the first sync. Airbyte also has a Connector Builder (forms over a YAML manifest with a test panel).
  - Hex (high): a project opens on a notebook with an add-cell bar by cell type; the notebook and the app builder are two tabs over one project. Mage (high): the editor is a notebook-like column of code blocks with a dependency tree in a side panel where blocks are joined by dragging; block templates exist per source and destination.
  - Kestra (medium): since 2025 the editor is panels opened side by side (Flow Code, No-code, Topology, Documentation, Files, Blueprints); 1.0 (September 2025) added a Copilot that drafts YAML with accept and reject, and a Playground that runs one task at a time.
  - KNIME (high): the Modern UI (since 2023) has a side panel for the node repository, the space explorer, K-AI and the workflow monitor, and a port view under the canvas. Dataiku (high): datasets are blue squares and recipes are circles coloured by kind (visual, code, machine learning, plugin); selecting one opens a right panel of actions; a recipe opens as its own page.
  - Dagster (high): Components are YAML and Python scaffolded by `dg`; there is no visual authoring. Astronomer's Astro IDE (2025) is an AI-assisted browser editor for Airflow Dags (medium).
  - Snowflake Openflow (medium-high): the canvas is Apache NiFi's (processors, connections, process groups), from the Datavolo acquisition of November 2024.

## 2. What a node or card shows at rest and when selected, and how detail is handled when zooming, grouping and collapsing

### Takeaway

At rest a node carries a type mark, a name and at most one status; numbers appear on it only where a run produced them (Lakeflow Designer's row counts, Dagster's check and partition counts, NiFi's group card). The detail lives behind selection, which opens the step's data, schema and settings. Size is handled by grouping with a rolled-up status (Dagster, Airflow) or by leaving the graph for a table (Coalesce); no retrieved source documents detail that changes with zoom.

### Cited Findings

#### At rest

- KNIME puts a status light under every node: a newly added node is "not configured" and shows red; a successful execution turns it green; a failed execution shows an error sign on the light. The status changes by configuring, executing or resetting the node. [S1] — [KNIME Analytics Platform user guide (5.5)](https://docs.knime.com/ap/5.5/analytics_platform_user_guide.pdf)
- Lakeflow Designer draws operators as boxes joined left to right. With the preview limit set to all rows, the canvas shows each operator's exact output row count. [S2+] — [Databricks docs: interface](https://docs.databricks.com/gcp/en/designer/interface); [Databricks docs: Preview and refine results](https://docs.databricks.com/aws/en/designer/preview-results)
- A dbt Canvas tile has a play icon that previews the data at that step and a menu with Delete. [S1] — [dbt: Quickstart for dbt Canvas](https://docs.getdbt.com/guides/canvas.md)
- Dagster's asset graph shows on each asset whether its checks have passed, failed or not yet run successfully, how many partitions are materializing and how many failed, with health bars and status dots; a 2026 guide says a failed check appears in the asset graph beside the failed materialization. The changelog entries carry no date in the result and sit deep in the changelog, so they may predate 2024 (**possibly stale**). [S2+] — [Dagster changelog](https://dagster.io/docs/about/changelog?page=39); [pynions: Dagster guide (2026)](https://pynions.com/dagster)
- Dagster+ gives an asset one health status, "the most elevated status" among materialisation, freshness and checks, and writes fractions such as "n/total checks failed" that link to the filtered list. [R] — [Dagster: Asset health](https://github.com/dagster-io/dagster/blob/master/docs/docs/guides/observe/asset-health-status.md); [Dagster UI source](https://github.com/dagster-io/dagster/blob/master/js_modules/ui-core/src/assets/AssetHealthSummary.tsx)
- In Power Query's diagram view a node is a whole query drawn as the chain of its steps, with a plus sign on each step. [S1, third party] — [Pop Automation: Power Query Online editor](https://www.popautomation.com/post/power-query-online-editor)
- Airflow 3's Dag graph has asset overlays, which bring assets into the task graph. [S1, third party] — [DataCamp: Apache Airflow 3.0](https://www.datacamp.com/blog/apache-airflow-3-0)
- In Tableau Prep a filter made from the profile ("Keep Only" or "Exclude") leaves a mark on the flow's node (the earlier notes' wording, from Tableau's page). [R] — [Tableau Prep: Examine your data](https://help.tableau.com/current/prep/en-us/prep_explore.htm)
- A Foundry subgraph instance is one node with a row for each named input at its left edge and each named output at its right, and no status mark (read from the page's screenshots). [R] — [Foundry: Subgraphs](https://www.palantir.com/docs/foundry/pipeline-builder/subgraphs)
- A placed Alteryx macro is drawn like any tool, an icon with lettered anchors, with a "+" marker only if a user setting is on, and "macros don't appear disabled in the canvas". [R] — [Alteryx help: User Settings](https://help.alteryx.com/designer/current/en/get-started/user-settings.html); [Alteryx help: Workflow Configuration](https://help.alteryx.com/designer/current/en/workflows/workflow-configuration.html)
- Apache NiFi, which Snowflake Openflow is built on, draws a process group as a card with counts of the components inside that are running, stopped, invalid and disabled, five minutes of throughput, a bulletin indicator and the version state. [R] — [NiFi User Guide](https://github.com/apache/nifi/blob/main/nifi-docs/src/main/asciidoc/user-guide.adoc)
- KNIME marks a linked component with a corner arrow and gives a metanode a coloured dot per output port; a component's light reads failed when anything inside failed. Houdini lets an error badge be drawn large behind a node so that it is seen when zoomed out. [R] — [KNIME Components Guide](https://docs.knime.com/ap/latest/analytics_platform_components_guide/); [Houdini: Badges](https://www.sidefx.com/docs/houdini/network/badges.html)
- In Glue Studio each Evaluate Data Quality node "displays a data quality status and status detail" (the search summary did not say whether on the canvas or in the node's panel, and which of the two pages below says it is uncertain). [S1] — [AWS Glue: Evaluating data quality for ETL jobs](https://docs.aws.amazon.com/glue/latest/dg/tutorial-data-quality.html); [AWS Glue: Visual job API](https://docs.aws.amazon.com/glue/latest/dg/aws-glue-api-visual-job-api.html)

#### When selected

- Foundry Pipeline Builder: selecting a node opens the preview panel, which runs the logic from the raw datasets up to that node. [S1] — [Foundry: Preview pipeline](https://www.palantir.com/docs/foundry/pipeline-builder/outputs-preview-pipeline)
- Lakeflow Pipelines Editor: "Clicking a node shows the data preview and table definition." [S1] — [Databricks docs: Lakeflow Pipelines Editor](https://docs.databricks.com/aws/en/ldp/multi-file-editor)
- Glue Studio: the properties panel, a data preview and the output schema of the node. dbt Canvas: a configuration panel in which the user configures the operator, reviews the current model, previews changes to it, views the node's SQL and deletes the operator. Matillion: the properties panel and the Sample data tab. Alteryx: the Configuration window, whose options change with the tool. [S1 each] — [AWS Glue: Job editor features](https://docs.aws.amazon.com/glue/latest/dg/job-editor-features.html); [dbt docs: Navigate the interface](https://docs.getdbt.com/docs/platform/canvas-interface.md); [Maia docs: Sampling](https://docs.maia.ai/docs/guides/sampling-output); [The Data School: Alteryx interface](https://www.thedataschool.co.uk/jessica-kwan/back-to-basics-intro-to-alteryx-design-interface/)

#### Grouping, collapsing and level of detail

- Dagster's asset graph collapses a group "into a single node showing rolled-up status counts for everything inside, including any nested groups". [R] — [Dagster: Groups](https://github.com/dagster-io/dagster/blob/master/docs/docs/guides/build/assets/metadata-and-tags/groups.md)
- Airflow 3 returns for each task group the aggregate state and a count of children per state, and draws a collapsed group as two stacked cards: the worst state in front and the next most important state present behind it. [R] — [Airflow UI source](https://github.com/apache/airflow/blob/main/airflow-core/src/airflow/ui/src/layouts/Details/Grid/GridTI.tsx)
- A collapsed Foundry colour group shows only a count such as "14 contained nodes". In Foundry's Data Lineage (a viewer, not the authoring tool), "If the nodes are grouped, the color of the group would indicate the most severe health check status of the group". [R] — [Foundry: Color groups](https://www.palantir.com/docs/foundry/pipeline-builder/management-color-groups); [Foundry: Node coloring](https://www.palantir.com/docs/foundry/data-lineage/node-coloring)
- Dataiku rolls data-quality status up by worst-of at rule, dataset and project level ("The current status of the project is the worst current status of its monitored datasets"), with "Empty" and "Not Computed" as outcomes of their own, and shows nothing on a flow zone. [R] — [Dataiku: Data Quality Rules](https://doc.dataiku.com/dss/latest/metrics-check-data-quality/data-quality-rules.html)
- Groups come in two kinds. Entering a unit replaces the canvas (NiFi, KNIME, Foundry's subgraph editor, Node-RED, ComfyUI); expanding in place keeps it (Dataiku's zones, Power Query's diagram view, Kedro-Viz, TensorBoard). The earlier notes' reading, not a vendor's statement, is that every tool that expands in place is a viewer or lays the graph out itself. [R] — [NiFi User Guide](https://github.com/apache/nifi/blob/main/nifi-docs/src/main/asciidoc/user-guide.adoc); [KNIME Components Guide](https://docs.knime.com/ap/latest/analytics_platform_components_guide/)
- Treating a group as one node can create cycles that do not exist between steps: Airflow has deprecated task groups that depend on each other in a loop and plans to fail parsing for them from 3.5, because acting on a group needs "an unambiguous order between groups". [R] — [Airflow: Dags](https://github.com/apache/airflow/blob/main/airflow-core/docs/core-concepts/dags.rst)
- Coalesce answers size with other views of the same nodes: a Node Grid, and a Column Grid, "A table style list of all the columns in all the Nodes. You can bulk edit or view Column Lineage." [S1] — [Coalesce docs: the Build interface](https://docs.coalesce.io/docs/build-your-pipeline/the-build-interface)
- Lakeflow Designer keeps "zoom and auto-layout the canvas" in its toolbar. The Lakeflow Pipelines Editor docks the graph in the bottom panel by default, with a dedicated tab as the option. [S1 each] — [Databricks docs: interface](https://docs.databricks.com/gcp/en/designer/interface); [Databricks Community: What's new](https://community.databricks.com/t5/technical-blog/what-s-new-in-the-lakeflow-pipelines-editor/ba-p/156555)
- Simulink can draw a scaled picture of a unit's inside on the block itself, and Unreal shows one when the pointer rests on a collapsed node. [R] — [Simulink: Content preview](https://www.mathworks.com/help/simulink/ug/preview-content-of-hierarchical-items.html); [Unreal Engine: Collapsing graphs](https://dev.epicgames.com/documentation/en-us/unreal-engine/collapsing-graphs-in-unreal-engine)

#### How many marks a card can carry

- In a test with 96 participants on phone screens, marks that differed in both colour and icon were found fastest, and text alone "was 57% slower than the best performing condition". IBM's Carbon caps a view at "five or six indicators". Tooltips "are not normally available on touchscreens", yet most of the displays read keep counts and causes in hover; Dagster's counts printed on the node are the exception. [R] — [NN/g: Visual indicators](https://www.nngroup.com/articles/visual-indicators-differentiators/); [Carbon: Status indicators](https://github.com/carbon-design-system/carbon-website/blob/main/src/pages/patterns/status-indicator-pattern/index.mdx); [NN/g: Tooltip guidelines](https://www.nngroup.com/articles/tooltip-guidelines/)

### Inferences

- Node anatomy converges on a type icon, a name and one state mark. The state mark answers three questions in order: is this step ready, did it run, did it fail. KNIME's light is the clearest version that works before any run.
- No retrieved tool prints a schema or sample rows on the node. Those are always one selection away, in a pane.
- Numbers on a node are run facts (rows out, checks failed of total, parts running). Where they exist they are few and they are counts, never lists.
- A check result reaches the node as a status and a fraction; the list of checks is behind the node.
- Three answers to a large graph were found: a group that reports its worst state and counts (Dagster, Airflow, NiFi), a table of the same nodes (Coalesce), and a graph docked in a panel under the code (Lakeflow Pipelines Editor). A group that reports only how many nodes it holds (Foundry's colour group) says the least.
- Nothing retrieved describes detail that changes with zoom level; the tools appear to rely on grouping and on selection instead. This is an absence in the evidence gathered, not proof that no tool does it.

### Gaps

- The searches for Tableau Prep's step icons and colours, Dataiku's shapes, Dagster's asset node, Foundry's legend, zoom behaviour and minimaps were refused or never made. What a node shows in Hex's graph view, Mage's tree, Kestra's topology and Snowsight's graph was not described in any result.
- **Leads from background knowledge, not verified today [B]:**
  - Alteryx (confidence high): after a run each connection can show the number of records and the size passing through it ("connection progress", a workflow setting), so the numbers sit on the edges, not the nodes.
  - Dagster (medium-high): an asset node shows its name, a line of description, the latest materialization and its time, a row of checks with counts and "kind" tags; at small zoom nodes shrink to their names.
  - Databricks declarative pipelines (medium-high): a dataset node shows its type (streaming table, materialized view, view) and state, and after an update its row metrics.
  - Tableau Prep (high): a step is an icon coloured by type with its name beneath; small icons above it show the kinds of change inside; row counts are in the profile pane's header, not on the node.
  - Dataiku (high): shape and colour encode kind; "flow views" recolour the whole graph by a chosen property (tags, recent changes and others).
  - Foundry Pipeline Builder (medium): the legend can colour nodes by a chosen property, and a node with an error carries a red mark.

## 3. How data is shown while building: preview panes, sample rows, column profiles and histograms

### Takeaway

Every visual tool with evidence shows a sample of the selected step's output in a pane under or beside the canvas, computed up to that step, and treats the full data as a separate, slower act. The tools made for looking while building put a distribution on every column, most of them a quality bar as well, and say beside the numbers that they come from a sample (Tableau Prep, Power Query, Alteryx's Browse tool, Foundry on demand).

### Cited Findings

#### A preview of the selected step

- Foundry Pipeline Builder: "The preview panel allows you to view a sample set of data from a single selected node", running the logic from the raw datasets up to it. Right-clicking a column offers "View stats"; right-clicking a dataset node and choosing "Open" goes to the full dataset preview page. Each user can set a preview preference that overrides the organisation's default. [S1] — [Foundry: Preview pipeline](https://www.palantir.com/docs/foundry/pipeline-builder/outputs-preview-pipeline)
- Foundry: large inputs can be given a sampling strategy to speed previews, and the preview panels downstream show that sampling was applied. [S1] — [Foundry: Add an input sampling strategy](https://www.palantir.com/docs/foundry/pipeline-builder/management-input-sampling)
- Foundry previews up to 500 rows of a node and computes statistics on demand: for strings "histograms of values and value lengths and counts of string casing, whitespace, and null instances", for numbers a distribution and basic statistics, computed "across this sample" when the input is sampled. [R] — [Foundry: Preview pipeline](https://www.palantir.com/docs/foundry/pipeline-builder/outputs-preview-pipeline)
- Lakeflow Designer previews operators automatically on a limited sample. The limit is changed from a Preview menu in the canvas toolbar (the first N rows, or all rows); all rows gives exact counts on the canvas and can be slow because it re-runs the operator and everything upstream. "Right-click an operator and select Run up to this operator" runs to that point on the full data. [S1] — [Databricks docs: Preview and refine results](https://docs.databricks.com/aws/en/designer/preview-results)
- Lakeflow Designer's output pane lets the user edit data in the preview ("Edits made in the preview stay in the preview sample and are staged as pending changes until you apply them"), open a data profile and download results; charting a preview column adds a Visualization operator joined to that output. [S1] — [Databricks docs: Preview and refine results](https://docs.databricks.com/aws/en/designer/preview-results)
- Lakeflow Pipelines Editor: a node's preview can be filtered and sorted in place; previews cover streaming tables and materialized views, and "Data previews are not supported for regular views". [S1] — [Databricks docs: Lakeflow Pipelines Editor](https://docs.databricks.com/aws/en/ldp/multi-file-editor)
- dbt Canvas: "Each operator has an Output tab that allows you to preview the data from that configured node", and a play icon on the tile runs the preview. [S1] — [dbt docs: Edit and create dbt models](https://docs.getdbt.com/docs/cloud/use-canvas)
- Alteryx Designer: the Results window shows a tool's data after a run; "If data exceeds 1 MB, the window shows only partial results. To view all of a tool's data, add a Browse tool and rerun the workflow." A Browse tool's results open in their own window with a Table view and a Profile view. [S1] — [Alteryx help: Results Window](https://help.alteryx.com/designer/current/en/workflows/results-window.html)
- AWS Glue Studio: a Data preview panel shows a sample of a node's output before the job runs. [S1] — [AWS Glue: Job editor features](https://docs.aws.amazon.com/glue/latest/dg/job-editor-features.html)
- Matillion (Maia): a pipeline must be validated before a component can be sampled; sampling is done from the Sample data tab at the bottom of the canvas or from a control in the properties panel; since 2026 "Maia now samples components in the background, even if you close or leave the Sample data tab". [S1] — [Maia docs: Sampling](https://docs.maia.ai/docs/guides/sampling-output); [Maia docs: 2026 changelog](https://docs.maia.ai/docs/changelog/2026-changelog)
- Mage: a block's output appears in a preview panel (a tutorial tells the reader to check the output there). Prophecy: the vendor says data samples can be seen at each step. [S1 each; a documentation mirror and a vendor guide] — [Mage docs mirror: first pipeline](https://mintlify.com/mage-ai/mage-ai/guides/first-pipeline); [Prophecy: Prophecy vs. dbt](https://www.prophecy.ai/guides/prophecy-vs-dbt-analytics-workflows)

#### A profile on every column

- Tableau Prep's Profile pane "shows you the structure of your data at any point in the flow": each field is a card with a histogram, and "the profile bins values to help you quickly see the shape of your data, find outliers, spot relationships between fields". The Data grid under it "shows the row level detail"; "when you select a data value in the profile, it will filter down to rows that use that value in the data grid". [S2+] — [Tableau help: Get started](https://help.tableau.com/current/prep/en-us/prep_get_started.htm); [Trailhead: workspace components](https://trailhead.salesforce.com/content/learn/modules/tableau-prep-builder-basics/explore-the-tableau-prep-environment)
- Tableau Prep builds on a sample and processes everything only when the flow runs, so values that occur only in the full data may be missing from the profile. It puts a "Sampled" badge beside the row count. [S1 for the first sentence, from one of the third-party pages returned, which one is uncertain; R for the badge] — [The Data School Down Under: Tableau Prep](https://www.thedataschool.com.au/tamara-allcock/tableau-prep-a-great-way-to-get-squeaky-clean-data/); [Tableau Prep: Examine your data](https://help.tableau.com/current/prep/en-us/prep_explore.htm)
- In Tableau Prep a clicked value lights its share inside every other field, and filtering is a second, explicit act. [R] — [Tableau Prep: Examine your data](https://help.tableau.com/current/prep/en-us/prep_explore.htm)
- Power Query has three profiling tools, each switched on separately. Column quality "labels values in rows in five categories" and draws a small bar under each column header with the percentage in each. Column distribution "provides a set of visuals underneath the names of the columns that showcase the frequency and distribution of the values in each of the columns". Column profile shows statistics and a value histogram for the selected column at the bottom of the view. In Power Query Online they are switched on in the View tab's data view menu; the Fabric quickstart's route is Home > Options > Global Options. [S2+; the column profile detail is from a third-party page] — [Microsoft Learn: Using the data profiling tools](https://learn.microsoft.com/en-us/power-query/data-profiling-tools); [Microsoft Learn: Create your first dataflow](https://learn.microsoft.com/en-us/fabric/data-factory/create-first-dataflow-gen2); [EClytics](https://eclyticsconsulting.com/business-intelligence/power-query-editor-in-power-bi/how-can-you-use-power-query-to-get-the-column-distribution-quality-profile-for-a-column-of-data/)
- Power Query says "Column profiling based on top 1000 rows" until it is switched to the entire data set. [R] — [Microsoft Learn: Using the data profiling tools](https://learn.microsoft.com/en-us/power-query/data-profiling-tools)
- Alteryx's Browse profile gives each column a four-colour quality bar (OK, Not OK, Null, Empty), the top 5 values, and charts of the top 50 and up to 1,000 distinct values; profiling stops at 300 MB. Its Trifacta-heritage grid has Valid, Mismatched and Missing against the column's declared type, a histogram on every column, and suggested fixes from a clicked segment. [R] — [Alteryx help: Browse Tool](https://help.alteryx.com/designer/current/en/tools/in-out-tools/browse-tool.html); [Alteryx help: Data Quality Bars](https://help.alteryx.com/trifacta-classic/en/reference/ui-reference/transformer-page/data-grid-panel/data-quality-bars.html)
- dbt described Canvas as having "always-on data profiling". [S1] — [dbt: Launch Showcase 2025 recap](https://www.getdbt.com/blog/dbt-launch-showcase-2025-recap)
- The tools that summarise a table agree on defaults by type: numbers get a histogram with minimum, maximum, mean and quartiles; categories their top values with counts and a distinct count; dates counts over time; every type its share of nulls. MotherDuck names two principles, "High-density, easy to read" and "Details on demand". [R] — [MotherDuck: Column Explorer](https://motherduck.com/blog/introducing-column-explorer/); [DuckDB: SUMMARIZE](https://github.com/duckdb/duckdb-web/blob/main/docs/1.4/guides/meta/summarize.md)

#### What a join shows

- Alteryx's Join tool emits three outputs, L, J and R (left rows that did not join, joined rows, right rows that did not join). In Tableau Prep the Included and Excluded bars are themselves the buttons that isolate those rows, and unmatched key values appear in red and can be edited in place. Power Query prints one sentence, "The selection matches 8 of 9 rows from the first table". Foundry Pipeline Builder's join form previews both sides and the result and gives no match rate. [R] — [Alteryx help: Join Tool](https://help.alteryx.com/designer/current/en/tools/join/join-tool.html); [Tableau Prep: join](https://help.tableau.com/current/prep/en-us/prep_combine.htm); [Power Query: fuzzy merge](https://learn.microsoft.com/en-us/power-query/merge-queries-fuzzy-match); [Foundry: Join data](https://www.palantir.com/docs/foundry/pipeline-builder/transforms-join-data)
- Data Factory warns that sampled previews make joins unreliable ("your join conditions might fail"). [R] — [Data Factory: debug mode](https://github.com/MicrosoftDocs/azure-docs/blob/main/articles/data-factory/concepts-data-flow-debug-mode.md)

### Inferences

- Selection drives the preview in every visual tool retrieved. The tools differ in three settings: when it is computed (by itself in Lakeflow Designer and Tableau Prep, after a run in Alteryx, after validation in Matillion, on a play button in dbt Canvas), on what (a sample by default everywhere), and whether the scope is stated beside the numbers (Tableau Prep's badge, Power Query's line, Foundry's "across this sample").
- Always-on summaries of every column mark the tools made for looking while building (Tableau Prep, dbt Canvas, Power Query once switched on). Pipeline-first tools make statistics a second act: a right-click in Foundry, a Browse tool and a re-run in Alteryx.
- The full-data answer is always explicit and named for what it costs: "Run up to this operator", "all rows" with a warning that it can be slow, a Browse tool, running the flow.
- Vendors themselves print the risk of sampling (Tableau Prep, Data Factory). A tool whose gates judge the whole file should not let a sampled preview read as a verdict.
- The join is where a preview earns the most: the designs that state how much of each side matched, and lead to what did not, are Alteryx, Tableau Prep and Power Query; Foundry shows the result only.

### Gaps

- Not retrieved: Dataiku's Explore view, KNIME's port view and node monitor, BigQuery data preparation, and how Hex, Deepnote and Observable summarise a table in a cell's output.
- Airbyte's setup shows a schema table and no data; whether Fivetran previews data in setup is unknown (search refused).
- How long previews take, and what each tool shows while one is computed, was not found for any tool.
- **Leads from background knowledge, not verified today [B]:** Hex, Deepnote and Observable each draw small distribution charts in the column headers of a table output (confidence high for Deepnote and Observable, medium-high for Hex); Dataiku opens a dataset on a sample with an "Analyze" view per column (high); Glue Studio's data preview starts an interactive session that takes time to start and is billed (high); Mage blocks carry test functions that run with the block (high).

## 4. How schema, contracts, expectations and data-quality checks are attached to a step and shown, and how errors surface before a run

### Takeaway

Checks attach in three places: as a node of their own on the canvas (Glue's Evaluate Data Quality), as a property of an output or asset whose result becomes a status on its node (Foundry's output checks and expectations, Dagster's asset checks), and as passive quality bars on the columns of a preview (Power Query, Alteryx). What the tools validate before a run is structure, not data: a step not yet configured, a missing connection, a missing output column, a syntax error.

### Cited Findings

#### Checks on an output or asset

- Foundry Pipeline Builder checks outputs strictly: if the expected output checks are not met, the build is prevented; and it checks at once that the proposed logic produces every required column. [S2+] — [Foundry: Pipeline Builder overview](https://www.palantir.com/docs/foundry/pipeline-builder/overview); [Palantir: Pipeline Builder](https://www.palantir.com/platforms/foundry/data-integration/pipeline-builder/)
- Pipeline Builder's expectations have one severity ("If any expectations fail, the build will fail"); Foundry's health checks cannot stop a build; its code transforms choose `FAIL` or `WARN` per check. [R] — [Foundry: Data expectations](https://www.palantir.com/docs/foundry/pipeline-builder/dataexpectations-overview)
- Dagster shows each asset's check status on the asset graph and in its sidebar; checks do not block downstream work unless written with `blocking=True`. [S1; R] — [Dagster changelog](https://dagster.io/docs/about/changelog?page=39); [Dagster: Asset checks](https://github.com/dagster-io/dagster/blob/master/docs/docs/guides/test/asset-checks.md)
- dbt's tests are errors by default and "block downstream resources from running". [R] — [dbt: build](https://github.com/dbt-labs/docs.getdbt.com/blob/current/website/docs/reference/commands/build.md)
- Databricks: no result describes a panel for expectations in the Lakeflow Pipelines Editor. Its assistant writes "data quality checks in the silver layer" when it sets a pipeline up, and Databricks lists "Native support for data tests in Lakeflow Spark Declarative Pipelines and test runners in the editor" as something it is exploring. [S1] — [Databricks Community: What's new in the Lakeflow Pipelines Editor](https://community.databricks.com/t5/technical-blog/what-s-new-in-the-lakeflow-pipelines-editor/ba-p/156555)

#### A check as a node

- AWS Glue Studio has an "Evaluate Data Quality" transform that is placed on the canvas; it takes one parent node only. With row-level output chosen it adds four columns to the output schema: "DataQualityRulesPass, DataQualityRulesFail, DataQualityRulesSkip, DataQualityEvaluationResult". [S2+] — [AWS Glue: Evaluating data quality for ETL jobs](https://docs.aws.amazon.com/glue/latest/dg/tutorial-data-quality.html); [AWS blog: Glue Data Quality for ETL pipelines](https://aws.amazon.com/blogs/big-data/getting-started-with-aws-glue-data-quality-for-etl-pipelines/)
- Alteryx's desktop gate is a Control Container that runs the writing tools only if a check stream has records; its Trifacta-heritage data-quality rules only report. [R] — [Alteryx help: Control Container](https://help.alteryx.com/designer/current/en/tools/developer/control-container-tool.html)

#### Quality in the preview

- Power Query's column quality bar sits under each column header and gives the share of values in each of five categories; hovering gives the breakdown. [S1] — [Microsoft Learn: Using the data profiling tools](https://learn.microsoft.com/en-us/power-query/data-profiling-tools)
- Alteryx's Browse quality bar is a formatting check (white space, nulls, empties); the Trifacta-heritage bar judges values against the column's declared type. [R] — [Alteryx help: Browse Tool](https://help.alteryx.com/designer/current/en/tools/in-out-tools/browse-tool.html)

#### Where the schema is

- Glue Studio: an Output schema tab on each transform node, editable. An AWS blog post advises checking the output in Data preview and then choosing "Use data preview schema" on that tab to bring the schema up to date (which of the AWS posts returned says it is uncertain; the likeliest is linked). [S2+] — [AWS Glue: Job editor features](https://docs.aws.amazon.com/glue/latest/dg/job-editor-features.html); [AWS blog: Ten new visual transforms](https://aws.amazon.com/blogs/big-data/ten-new-visual-transforms-in-aws-glue-studio/)
- Coalesce: a node's columns are a mapping grid. "By default, if no transformation is specified, a column will reference the column specified in the Source column of the Mapping Grid"; a transform is typed "Inline by double-clicking in the Transform field" or in the Column Editor. Options such as business keys and change tracking are "set in a structured config panel". [S1] — [Coalesce docs: transforms](https://docs.coalesce.io/docs/build-your-pipeline/transforms); [Coalesce docs: user-defined nodes](https://docs.coalesce.io/docs/build-your-pipeline/user-defined-nodes)
- Airbyte: a schema table lists every stream discovered in the source; streams and fields are chosen there, a sync mode is set per stream, and some modes ask for a cursor or a primary key. A change to a stream's settings is followed by a refresh that "deletes data in the affected destination streams and re-syncs all historical data" (the summary's wording). [S1] — [Airbyte docs: configuring schema](https://docs.airbyte.com/platform/using-airbyte/configuring-schema)
- Foundry's ontology: columns become properties when the object type is made; Foundry enforces required properties, value type constraints and key uniqueness when the data is indexed, and for batch data "violations will cause indexing jobs to fail". [S1; R] — [Foundry: Create an object type](https://www.palantir.com/docs/foundry/object-link-types/create-object-type/); [Foundry: Data restrictions](https://www.palantir.com/docs/foundry/object-indexing/data-restrictions)
- Data contracts as a standard: ODCS v3.2.0 describes a schema whose elements have ids "Stable across renames and refactoring" and quality rules of four kinds with a threshold, a dimension and a severity; it does not say what a failed rule does. [R] — [ODCS: data quality](https://github.com/bitol-io/open-data-contract-standard/blob/main/docs/data-quality.md)

#### Errors before a run

- KNIME: a red light under a node means it is not configured yet; the user sees which steps are not ready without running anything. [S1] — [KNIME user guide (5.5)](https://docs.knime.com/ap/5.5/analytics_platform_user_guide.pdf)
- KNIME's Workflow monitor lists errors and warnings beside the canvas and, for a node inside a component, "will automatically navigate to the level where the node that is causing the issue is present". [R] — [KNIME User Guide](https://docs.knime.com/ap/latest/analytics_platform_user_guide/)
- Matillion (Maia): one "Validate" button at the top right of the canvas; nothing can be sampled before validation. [S1] — [Maia docs: Sampling](https://docs.maia.ai/docs/guides/sampling-output)
- dbt Canvas: an operator cannot be configured until it is connected to another tile (the Model operator excepted). [S1] — [dbt docs: Edit and create dbt models](https://docs.getdbt.com/docs/platform/use-canvas)
- Lakeflow Pipelines Editor: "autocomplete, in-line errors and diagnostics" while typing, and after a run "an issues pane showing results from the latest run"; the announcement calls it "Context-aware debugging that surfaces issues inline". [S2+] — [Databricks docs: Lakeflow Pipelines Editor](https://docs.databricks.com/aws/en/ldp/multi-file-editor); [Databricks blog: General Availability of Lakeflow](https://www.databricks.com/blog/announcing-general-availability-databricks-lakeflow)
- ComfyUI lifts a validation error on an inner input to the matching input of the outermost node that exposes it, and keeps where it came from. [R] — [ComfyUI frontend source](https://github.com/Comfy-Org/ComfyUI_frontend/blob/main/src/core/graph/subgraph/liftNodeErrorsToBoundary.ts)

#### States a status has to keep apart

- Foundry's Workflow Lineage legend keeps three keys apart: "All monitors healthy", "No monitors configured" and "Not applicable". "No evidence" is treated four ways across products (Dagster ranks Unknown below Healthy; dbt marks a model with no tests as Caution). [R] — [Foundry: Monitoring views](https://www.palantir.com/docs/foundry/monitoring-views/overview); [dbt: Data health signals](https://github.com/dbt-labs/docs.getdbt.com/blob/current/website/docs/docs/explore/data-health-signals.md)
- No product read in the earlier notes has a state for a day's output that was computed, kept and held for a decision: a failed Foundry expectation aborts the job, an Alteryx cloud approval times out to failed, and OpenLineage's six run states have none for built and withheld. [R] — [Foundry: Data expectations](https://www.palantir.com/docs/foundry/pipeline-builder/dataexpectations-overview); [Alteryx help: Approval Task](https://help.alteryx.com/orchestrator/en/plan-tasks/approval-task.html); [OpenLineage spec](https://github.com/OpenLineage/OpenLineage/blob/main/spec/OpenLineage.json)

### Inferences

- Two precedents exist for showing a gate in a flow. A check as a node (Glue) makes its position in the flow visible and lets it write its verdict onto the rows that flow on (Glue's four outcome columns). A check as a property of the output (Foundry, Dagster, dbt) keeps the graph small and shows the result as a status on the dataset. No retrieved tool does both.
- A schema is shown as an editable table in a tab of the selected node (Glue, Coalesce, Airbyte), never on the canvas.
- Pre-run feedback is cheap and structural, and it sits either on the node (KNIME's light) or behind one button (Matillion). Nothing retrieved shows a data-quality result before some preview or run has produced data.
- The medallion layers appear in the evidence only as a convention in generated code (Databricks' assistant writes checks "in the silver layer"). No retrieved canvas has a vocabulary for layers or for gates between them.
- Where a schema is kept in two places, they drift, and the vendors' own pages say so: Glue's output schema can be wrong until refreshed from a preview, and Coalesce warns that join SQL can look right while the mapping is stale (see question 8).

### Gaps

- Whether dbt Canvas let tests or contracts be added on a tile was not found. Foundry's page on configuring health checks from Pipeline Builder was found by title only. Dataiku's rules and how they show on its flow were not searched today (refused). Nothing was retrieved on Great Expectations, Soda or other check tools' authoring screens, which were outside the list.
- No result shows an error message's wording or placement in any of these tools.
- **Leads from background knowledge, not verified today [B]:**
  - Databricks expectations (confidence high): written in a dataset's code as named constraints with an action per violation (warn, drop the row, fail the update); results appear per expectation, with pass and fail counts, in a "Data quality" tab of the dataset's details.
  - Glue Data Quality (high): rules are text in the DQDL language typed in the node's ruleset editor, with a list of rule types to insert; the node decides whether a failed ruleset fails the job.
  - Tableau Prep (high): a step with an error carries a red exclamation mark, and the flow has an alert count at its top right.
  - Alteryx (medium-high): configuration errors appear in the Results window's messages as tools are configured, before any run.
  - Foundry Pipeline Builder (medium-high): expectations such as a primary key or a row count are added on an output, in the outputs panel.

## 5. Side panels, dialogs or full pages for configuring a step, and how the visual graph relates to code or notebook cells

### Takeaway

In every visual tool retrieved, a step is configured in a panel beside the canvas and its data is shown in a pane below; dialogs in steps are kept for creating something with an identity of its own (an object type, a connection, a copy activity), and a full page for a whole dataset. Graph and code relate in four ways: code generated from the graph and shown in a tab (dbt Canvas, Glue, BigQuery data canvas), a graph derived from code (Lakeflow Pipelines Editor, Hex, Dagster, Airflow, Snowflake), several editors over one definition (Kestra, Coalesce), and a two-way sync that only one vendor claims (Prophecy).

### Cited Findings

#### Panels beside and below the canvas

- dbt Canvas: clicking an operator opens a configuration panel with a Configure tab (where dbt Copilot can also write the SQL), an Output tab for the node's data and a Code tab for its SQL. [S2+] — [dbt docs: Navigate the interface](https://docs.getdbt.com/docs/platform/canvas-interface.md); [dbt docs: Edit and create dbt models](https://docs.getdbt.com/docs/cloud/use-canvas)
- Lakeflow Designer: an operator has a configuration pane (it holds "Edit with Genie Code"); results are in an output pane; the data profile is its own area. [S1] — [Databricks docs: interface](https://docs.databricks.com/gcp/en/designer/interface)
- Foundry Pipeline Builder: the preview panel is under the graph and is resized or expanded from an icon at the graph's bottom right. [S1] — [Foundry: Preview pipeline](https://www.palantir.com/docs/foundry/pipeline-builder/outputs-preview-pipeline)
- Alteryx Designer: the Configuration window for the selected tool, the Results window under the canvas. AWS Glue Studio: a properties panel for the selected node, with its data preview and output schema. Matillion: a properties panel at the right, a Sample data tab at the bottom. Power Query: a Query settings pane at the right. Tableau Prep: the profile pane and data grid under the flow. [S1 each] — [Alteryx help: Results Window](https://help.alteryx.com/designer/current/en/workflows/results-window.html); [AWS Glue: Job editor features](https://docs.aws.amazon.com/glue/latest/dg/job-editor-features.html); [Maia docs: Sampling](https://docs.maia.ai/docs/guides/sampling-output); [Microsoft Learn: Create your first dataflow](https://learn.microsoft.com/en-us/fabric/data-factory/create-first-dataflow-gen2); [Tableau help: Get started](https://help.tableau.com/current/prep/en-us/prep_get_started.htm)
- Kestra's No-code editor is a guided form with a side panel that lists the inputs and the upstream outputs available at that point in the flow. [S1] — [Kestra 2.0](https://kestra.io/blogs/release-2-0)
- KNIME's 5.5 changelog speaks of "nodes with the modern dialog" (most of them were added to K-AI's Build mode in that release), which shows that node settings come in two generations of dialog. [S1] — [KNIME 5.5 changelog](https://docs.knime.com/ap/latest/changelogs/5.5/)

#### Dialogs in steps, for creating a thing

- Foundry Ontology Manager's object type dialog (datasource, properties, save location), whose result is staged. Fabric's Copy data assistant, a guided wizard that ends by placing a configured Copy activity on the canvas. Airbyte's connection setup (source, destination, sync mode, schema table, "Set up connection"). Kestra's templated blueprints, a form that generates the flow's YAML. [S1 each] — [Foundry: Create an object type](https://www.palantir.com/docs/foundry/object-link-types/create-object-type/); [Microsoft Learn: pipeline landing page](https://learn.microsoft.com/en-ca/fabric/data-factory/pipeline-landing-page); [Airbyte docs: set up a connection](https://docs.airbyte.com/platform/using-airbyte/getting-started/set-up-a-connection); [Kestra docs: blueprints](https://kestra.io/docs/concepts/blueprints)

#### A full page or its own window, for the data

- Foundry: right-clicking a dataset node and choosing "Open" goes to the full dataset preview page. Alteryx: a Browse tool's results open in a separate window. [S1 each] — [Foundry: Preview pipeline](https://www.palantir.com/docs/foundry/pipeline-builder/outputs-preview-pipeline); [Alteryx help: Results Window](https://help.alteryx.com/designer/current/en/workflows/results-window.html)
- A Foundry subgraph instance opens on its bindings, with a selector for previewing each output, before it offers "Edit definition" (read from screenshots). Alteryx shows the gesture to avoid: a double-click opens the definition on a macro and the data on a Browse tool. [R] — [Foundry: Subgraphs](https://www.palantir.com/docs/foundry/pipeline-builder/subgraphs); [Alteryx help: Browse Tool](https://help.alteryx.com/designer/current/en/tools/in-out-tools/browse-tool.html)

#### Graph first, code generated and shown

- dbt Canvas: "The Code tab displays the SQL code generated by the node's configuration." [S1] — [dbt docs: Edit and create dbt models](https://docs.getdbt.com/docs/cloud/use-canvas)
- AWS Glue Studio: a Script tab with the generated script, which reuses the node names. [S1] — [AWS Glue: Job editor features](https://docs.aws.amazon.com/glue/latest/dg/job-editor-features.html)
- BigQuery data canvas generates standard SQL that can be inspected, edited and exported from its SQL nodes. [S1, third party; which of the third-party pages returned says it is uncertain] — [OneUptime, 2026-02-17](https://oneuptime.com/blog/post/2026-02-17-how-to-use-bigquery-data-canvas-for-visual-data-exploration-and-analysis/view)
- Matillion's pipelines are kept in a YAML-based format, which is what its agent writes. [S1, third party] — [Orchestra: Matillion Maia guide](https://www.getorchestra.io/knowledge-hub/glossary/matillion-maia)

#### Code first, graph derived

- Lakeflow Pipelines Editor: the graph is inferred from the datasets' dependencies and sits in the bottom panel under the code, or in its own tab. [S2+] — [Databricks docs: What are pipelines?](https://docs.databricks.com/aws/en/ldp/concepts/pipelines); [Databricks Community: What's new](https://community.databricks.com/t5/technical-blog/what-s-new-in-the-lakeflow-pipelines-editor/ba-p/156555)
- Hex: the graph is built from variable references in Python and SQL cells; Hex's documentation warns that creating variables through `globals()` can prevent reactive execution, because the references cannot be seen. [S1] — [Hex docs: execution model](https://learn.hex.tech/docs/explore-data/projects/project-execution/execution-model)
- Observable notebooks show each value beside the code that defines it, and a dataflow panel gives the overview of the notebook. [S1] — [Observable: a better way to code](https://new.observablehq.com/)
- Snowflake infers a dynamic table graph from the tables' queries. Airflow's Code tab shows the Dag's source for each version and for each run as it was parsed. Dagster's and Prefect's graphs come from the code and from runs. [S1 each] — [Snowflake docs: Dynamic tables](https://docs.snowflake.com/en/user-guide/dynamic-tables/overview); [Airflow: UI overview](https://airflow.apache.org/docs/apache-airflow/stable/ui.html); [Prefect docs: get started](https://docs.prefect.io/v3/get-started/index.md)

#### Several editors over one definition

- Kestra: Flow Code, No-code and Topology are views of one YAML file; Flow Code and Topology can be opened side by side from the panel bar, and that layout has a known undo conflict. No-code and Topology were two separate panels, and an issue and a pull request propose authoring in the Topology itself ("insert, edit, undo"). [S2+] — [Kestra issue 19338](https://github.com/kestra-io/kestra/issues/19338); [Kestra pull request 19342](https://github.com/kestra-io/kestra/pull/19342)
- Coalesce has two kinds of node for two ways of working: "A YAML Node Type configures Nodes visually: columns are mapped in the grid, and options such as business keys and change tracking are set in a structured config panel. Use SQL Nodes for staging and transformation-heavy layers, where freeform SQL and code-first iteration shine." [S1] — [Coalesce docs: user-defined nodes](https://docs.coalesce.io/docs/build-your-pipeline/user-defined-nodes)
- In Coalesce the graph's edges come from three places: "Dependencies in the DAG come from creating downstream Nodes in the graph, from column Source settings in the Mapping grid, and from how other Nodes are referenced on the Join tab with ref macros." [S1] — [Coalesce docs: node editor](https://docs.coalesce.io/docs/build-your-pipeline/the-build-interface/node-editor)
- Mage: code blocks whose graph is "visualized and editable in the Mage UI". [S1, documentation mirror] — [Mage docs mirror: core concepts](https://mintlify.com/mage-ai/mage-ai/core-concepts)

#### Two-way sync, as claimed

- Prophecy: "The bidirectional interface keeps visual and code representations synchronized", and "every change in the visual canvas is reflected immediately in code—and vice versa". Both are the vendor's words; no independent source was retrieved. [S1, vendor] — [Prophecy blog: agentic pipeline development](https://www.prophecy.ai/blog/agent-powered-pipeline-development-designed-for-humans-built-for-production); [Prophecy: Prophecy vs. dbt](https://www.prophecy.ai/guides/prophecy-vs-dbt-analytics-workflows)

#### Exploring that turns into steps

- Lakeflow Designer: charting a column in the preview adds a Visualization operator to the canvas, and edits made in the preview are staged until applied. [S1] — [Databricks docs: Preview and refine results](https://docs.databricks.com/aws/en/designer/preview-results)
- Alteryx's grid manipulations become real tools on the canvas; in Tableau Prep a "Keep Only" or "Exclude" from the profile becomes a change marked on the step. [R] — [Alteryx help: Results Window](https://help.alteryx.com/designer/current/en/workflows/results-window.html); [Tableau Prep: Examine your data](https://help.tableau.com/current/prep/en-us/prep_explore.htm)

### Inferences

- For configuring a step the side panel has displaced the dialog in every visual tool retrieved: the canvas and the step's settings stay visible together. KNIME's two generations of node dialog may be the same change in progress; what its "modern dialog" looks like was not retrieved.
- A dialog in steps survives where several decisions must be made before a thing can exist, and each ends by putting an ordinary, editable object in the main surface (a Copy activity on the canvas, a staged object type, a flow's YAML).
- Tools that keep two editable representations document drift between them: Kestra's undo conflict, Coalesce's mapping that goes stale while the join SQL still reads right, Glue's output schema. Tools that derive the graph from code avoid drift and give up editing on the graph.
- For steps written as notebook cells, the precedents retrieved keep the code as the source and show the graph as a view beside or under it: derived in Hex, the Lakeflow Pipelines Editor and Observable, editable in Mage. Databricks now docks its graph under the code by default. Kestra is moving the other way, adding authoring to its topology view.
- The pattern "what I did while looking becomes a step" (Lakeflow Designer, Alteryx, Tableau Prep) connects the preview pane to the graph, and is how these tools keep exploration from being thrown away.

### Gaps

- Not retrieved: whether Glue Studio can return to the visual editor after a script edit (search refused); whether dbt Canvas reopens SQL edited by hand; whether Lakeflow Designer shows the code it runs; how Foundry's transform configuration opens (panel or page); how Dataiku and Fabric pipelines lay out a step's settings.
- No source compares panels, dialogs and pages by measured task time or errors.
- **Leads from background knowledge, not verified today [B]:**
  - AWS Glue Studio (confidence high): editing the script converts the job to script-only for good, behind a confirmation.
  - Fabric and Azure Data Factory pipelines (high): the selected activity's settings are in a tabbed panel under the canvas (General, Source, Destination, Mapping, Settings).
  - Power Query (high): the formula bar and the Advanced editor show the M code of the applied steps, and an edit in either place changes the other.
  - Tableau Prep (high): no code view. Dataiku (high): a recipe opens as its own page, leaving the flow.
  - Hex (medium-high): the graph view is for reading and moving about; clicking a node goes to its cell.
  - Prophecy (high that it is claimed): code edited in Git is parsed back into the visual graph.
  - Foundry Pipeline Builder (medium-high): a transform opens as a full-height path of stacked transform boards, not as a dialog.

## 6. Onboarding: sample projects, templates, guided setup, and AI assistants that draft a pipeline

### Takeaway

The explicit answers to "where do I start" that were found are a landing page of start cards with a path on sample data (Fabric), a catalogue of blueprints shown as code and graph before they are taken (Kestra), short fixed quickstarts (dbt Canvas, Prefect), and, in the tools' recent releases, a prompt box that drafts the first nodes. How an assistant's draft is reviewed differs by tool: preview before accepting (dbt Copilot), an explanation with permission prompts (KNIME's K-AI), a diff (Matillion's Maia, Hex), highlighted changes with restore points (Prophecy); for Lakeflow Designer's Genie Code no review step was found.

### Cited Findings

#### Start pages, samples, templates and quickstarts

- Fabric Data Factory: the pipeline's landing page offers a blank canvas, the Copy data assistant, "Practice with sample data" (only the Lakehouse destination is chosen), templates and the activity library as cards. Templates come from a gallery or are imported. [S2+] — [Microsoft Learn: pipeline landing page](https://learn.microsoft.com/en-ca/fabric/data-factory/pipeline-landing-page); [Microsoft Learn: templates](https://learn.microsoft.com/en-ca/fabric/data-factory/templates)
- Kestra: blueprints are a searchable catalogue; each shows its YAML and topology before it is used; templated blueprints ask for a form to be filled in and generate the flow. [S1] — [Kestra docs: blueprints](https://kestra.io/docs/concepts/blueprints)
- dbt Canvas's quickstart is one short path: create a model, add two Model operators, join them, preview. Prefect's is: run a script, open the UI. [S1 each] — [dbt: Quickstart for dbt Canvas](https://docs.getdbt.com/guides/canvas); [Prefect docs: quickstart](https://docs.prefect.io/v3/get-started/quickstart)
- Foundry's "Getting started" has one tutorial per kind of pipeline (dataset batch, media set batch, streaming, "Faster" pipelines). Databricks has "Tutorial: Build an ETL pipeline with Lakeflow pipelines". Maia has a "new user tutorial". Tableau has a Trailhead module on the Prep workspace. [S-title] — [Foundry: batch pipeline tutorial](https://www.palantir.com/docs/foundry/building-pipelines/create-batch-pipeline-pb); [Databricks: tutorial](https://docs.databricks.com/aws/en/getting-started/data-pipeline-get-started); [Maia docs: new user tutorial](https://docs.maia.ai/docs/guides/new-user-tutorial); [Trailhead](https://trailhead.salesforce.com/content/learn/modules/tableau-prep-builder-basics/explore-the-tableau-prep-environment)
- Dagster scaffolds a project and each new definition from the command line (`create-dagster`, `dg scaffold`). [S2+, community sources] — [pynions: Dagster guide (2026)](https://pynions.com/dagster); [claude-plugins.dev: dagster-development](https://claude-plugins.dev/skills/@majiayu000/claude-skill-registry/dagster-development)
- Defaults that remove a decision: Airbyte "automatically selects the most appropriate sync mode for each stream"; Ontology Manager maps every column to a property; Tableau Prep makes the Input step; Alteryx's palette has a Recommended category for the next tool. [S1 each] — [Airbyte docs: set up a connection](https://docs.airbyte.com/platform/using-airbyte/getting-started/set-up-a-connection); [Foundry: Create an object type](https://www.palantir.com/docs/foundry/object-link-types/create-object-type/); [Tableau help: Get started](https://help.tableau.com/current/prep/en-us/prep_get_started.htm); [The Data School: Alteryx interface](https://www.thedataschool.co.uk/jessica-kwan/back-to-basics-intro-to-alteryx-design-interface/)
- General guidance kept in this repository's earlier notes: people act before they read, so help belongs in context, and an empty state is the place for onboarding with sample data. [R, read through web search on 2026-11-21, `docs/research/ux-deep-dive.md`] — [NN/g: empty states](https://www.nngroup.com/articles/empty-state-interface-design/)

#### AI assistants that draft or change a pipeline, and how the draft is reviewed

- **Lakeflow Designer, Genie Code.** A prompt on the canvas: "Type a request in natural language, and Genie Code adds or changes operators on the canvas". A single operator is changed from its configuration pane ("Edit with Genie Code"). The product page says the assistant is grounded in the data's schema, lineage and business context. No result describes an accept or reject step; the documented safeguard is the preview of every interim step. [S2+] — [Databricks docs: interface](https://docs.databricks.com/gcp/en/designer/interface); [Databricks: Lakeflow Designer](https://www.databricks.com/product/data-engineering/lakeflow-designer)
- **Lakeflow Pipelines Editor, Genie.** Sets up a new pipeline with a folder structure and data-quality checks in the silver layer. [S1] — [Databricks Community: What's new](https://community.databricks.com/t5/technical-blog/what-s-new-in-the-lakeflow-pipelines-editor/ba-p/156555)
- **dbt Copilot in Canvas.** Generates operators from a natural-language prompt; the user presses the play icon to preview the data on the generated operator before accepting it. [S1] — [dbt docs: Build with dbt Copilot](https://docs.getdbt.com/docs/platform/build-canvas-copilot)
- **KNIME, K-AI Build mode.** Reached from the quick nodes adding panel or by dragging a connection onto the canvas. Since 5.5 it shows "K-AI's explanation of its actions". In 5.11 it can ask permission for advanced actions such as executing nodes; in 5.12 it inspects node configurations and, with permission, output data before planning changes. The set of nodes it can use is limited. [S1; the search tool gave release numbers, not dates] — [KNIME 5.5 changelog](https://docs.knime.com/ap/latest/changelogs/5.5/); [KNIME user guide](https://docs.knime.com/ap/latest/analytics_platform_user_guide/)
- **Matillion, Maia.** Produces a plan and then a pipeline in Matillion's YAML-based format, and the diff is reviewed before it is promoted. The agent can sample up to 200 rows while it works. It cannot schedule or publish pipelines. [S1 each; the first and third are from a third-party guide reporting Matillion's documentation] — [Orchestra: Matillion Maia guide](https://www.getorchestra.io/knowledge-hub/glossary/matillion-maia); [Maia docs: 2026 changelog](https://docs.maia.ai/docs/changelog/2026-changelog)
- **Prophecy v4.** Agents generate a workflow, compile and run it on the target platform, then turn it into visual components. The vendor says it highlights exactly what the agent changed, and that code access, data previews and restore points remain available for testing. [S1, vendor] — [PR Newswire, 2026-02-24](https://www.prnewswire.com/news-releases/prophecy-launches-v4-ai-agents-for-visual-data-prep--analysis-302695972.html); [Prophecy blog: agentic pipeline development](https://www.prophecy.ai/blog/agent-powered-pipeline-development-designed-for-humans-built-for-production)
- **Hex, Notebook Agent.** Directed with @mentions; its changes are reviewed as diffs before they run; a reviewer notes it can be prescriptive, making changes that were not asked for. [S1, one third-party review of 2026] — [Tooliverse: Hex review 2026](https://tooliverse.ai/tools/hex)
- **Fabric, Copilot for Data Factory.** A button on the pipeline editor's Home tab; it can "generate complete pipeline workflows from natural language descriptions", and "You can get started with Copilot to build your pipeline with the Ingest data option". Microsoft's page warns that "AI powers Copilot, so surprises and mistakes are possible"; an administrator must enable it. [S1] — [Microsoft Learn: Copilot for Data Factory](https://learn.microsoft.com/en-us/fabric/data-factory/copilot-fabric-data-factory-get-started)
- **BigQuery data canvas.** Finds tables and writes SQL from natural language; Google's page cautions that natural-language commands may not work well in some cases. [S1] — [Google Cloud docs: data canvas](https://docs.cloud.google.com/bigquery/docs/data-canvas)
- **Others, by title only.** Foundry Pipeline Builder has an "AIP features" page and an LLM node; Kestra 1.0 shipped "AI Agents and Copilot"; Snowflake's Workspaces have an AI Copilot. [S-title] — [Foundry: AIP features](https://www.palantir.com/docs/foundry/pipeline-builder/pipeline-builder-aip); [Kestra 1.0](https://kestra.io/blogs/release-1-0); [Snowflake: dbt Projects](https://www.snowflake.com/en/product/features/dbt-projects/)

### Inferences

- In the visual tools a prompt box is now a third door beside "blank" and "template". Where it sits differs (floating over the canvas, in the add-node panel, at the end of a dragged connection, in the step's own panel), which suggests two jobs: draft a whole pipeline, and change the step in hand.
- The review mechanisms found are four: see the data before accepting (dbt), see the reasons and grant permission (KNIME), see the difference (Maia, Hex), go back wholesale (Prophecy's restore points). No retrieved product documents all four. An assistant that edits a governed pipeline needs at least the difference and the data.
- Vendors give agents narrower rights than people: Maia cannot schedule or publish, K-AI asks before it executes nodes or reads output data. Publishing stays a person's act.
- Vendors print a caution beside the AI door (Fabric, BigQuery). The one independent review found (Hex) complains of the agent doing more than asked.
- The cheapest onboarding found is Fabric's: a card that runs the real thing on sample data with one choice to make. For a tool that already ships demonstration data this is directly reusable.
- Guided creation works by filling in defaults from the data and letting the user remove what is wrong (every column a property, a sync mode per stream), not by asking each question.

### Gaps

- No onboarding checklist was found in any result, for any tool. Sample projects were found only for Fabric (sample data) and Kestra (blueprints).
- Not retrieved: Foundry's AIP features in Pipeline Builder, a review step for Genie Code, Snowflake's assistant, Dataiku's and Alteryx's assistants, Amazon Q in Glue, Google's agent for BigQuery pipelines. The cross-tool search on AI assistants was never made.
- No measurement of how often AI drafts are accepted, or of errors they introduce, was found.
- **Leads from background knowledge, not verified today [B]:** Fabric workspaces have "task flows", ready-made diagrams of an architecture such as medallion to hang items on (confidence high); Tableau Prep's Start page lists sample flows (high); Alteryx opens a "Start Here" workflow and offers a worked example from each tool's palette icon (high); Airflow ships example Dags that load by default, and Astronomer's CLI scaffolds a project (high); Dagster can create a project from a named example (high); Hex has project templates (high); Amazon Q can draft a Glue job from a prompt (medium-high); Kestra's Copilot shows its YAML as a change to accept or reject (medium).

## 7. General guidance for node-graph editors: React Flow / xyflow, research on visual dataflow programming, layout, edge routing, minimaps, auto-connect, keyboard

### Takeaway

This question could not be researched: every search for it was refused once the shared search budget ran out. What follows are the editor conventions that surfaced in the vendors' pages and in this repository's earlier notes (one flow direction, automatic layout as a command, the next step added from the current node, double-click to enter and a breadcrumb to leave); React Flow / xyflow and the research literature appear only under Gaps, as leads from memory.

### Cited Findings

- **Direction.** Lakeflow Designer's data "flows from left to right"; a third-party lesson describes Tableau Prep's Flow pane as "inspired by subway maps". [S1 each] — [Databricks docs: What is Lakeflow Designer?](https://docs.databricks.com/aws/en/designer/what-is-lakeflow-designer); [passingbi: The Prep interface](https://passingbi.com/tableau-prep/lessons/tp-interface/)
- **Automatic layout.** Lakeflow Designer has "zoom and auto-layout the canvas" in its toolbar. Graphs derived from code (Lakeflow Pipelines Editor, Kestra's topology) are drawn by the tool from the code; no result describes a user arranging them. [S1 each] — [Databricks docs: interface](https://docs.databricks.com/gcp/en/designer/interface); [Kestra docs: flows in the UI](https://kestra.io/docs/ui/flows)
- **Adding the next step from the current one.** Power Query's diagram view has a plus sign on each step. KNIME lets a connection be dragged from a port onto empty canvas and continued by a prompt to K-AI (since 5.4). Foundry's tutorial chooses "Transform" from the dataset node. Coalesce joins selected nodes from a right-click. Alteryx adds a tool by dragging, by search or from a right-click on the canvas. [S1 each] — [Pop Automation: Power Query Online editor](https://www.popautomation.com/post/power-query-online-editor); [KNIME: what's new in 5.4](https://www.knime.com/blog/whats-new-knime-analytics-platform-54); [Foundry: batch pipeline tutorial](https://www.palantir.com/docs/foundry/building-pipelines/create-batch-pipeline-pb); [Coalesce docs: node editor](https://docs.coalesce.io/docs/build-your-pipeline/the-build-interface/node-editor); [The Data School: Alteryx interface](https://www.thedataschool.co.uk/jessica-kwan/back-to-basics-intro-to-alteryx-design-interface/)
- **Connecting.** Lakeflow Designer: drag from an output port to an input port. dbt Canvas: a tile must be connected before it can be configured. [S1 each] — [Databricks Community: your first visual data prep](https://community.databricks.com/t5/community-articles/lakeflow-designer-your-first-visual-data-prep-with-code/td-p/176970); [dbt docs: Edit and create dbt models](https://docs.getdbt.com/docs/platform/use-canvas)
- **Notes on the canvas.** Foundry Pipeline Builder has text nodes, added from the graph's toolbar. [S1] — [Foundry: Tips and tricks](https://www.palantir.com/docs/foundry/pipeline-builder/tips-and-tricks)
- **Undo.** Kestra's code and topology side by side have a known undo conflict, and the pull request that adds authoring to the topology lists undo with insert and edit. A 2023 walkthrough says Matillion's Designer has undo and redo across its panels (**possibly stale**). [S1 each] — [Kestra pull request 19342](https://github.com/kestra-io/kestra/pull/19342); [InterWorks, 2023-06-27](https://interworks.com/blog/2023/06/27/getting-saasy-matillion-data-productivity-cloud/)
- **Keyboard.** Alteryx publishes a page of shortcuts (a 2021.4 archive page, **possibly stale**; content not retrieved). [S-title] — [Alteryx help (2021.4 archive): Shortcuts](https://help.alteryx.com/archive/20214/designer/HotKeys_Shortcuts.htm?TocPath=Get+Started%7C_____9)
- **Moving through nested graphs.** Navigation has converged on double-click to enter, a breadcrumb or path to leave, browser-style history and a tree or minimap for orientation. Deep nesting stays recoverable where each level has an address and remembers its view: ComfyUI keeps "the navigation stack, route hash, and per-graph viewport in sync", and NiFi gives any inner component a hyperlink. [R] — [ComfyUI frontend record](https://github.com/Comfy-Org/ComfyUI_frontend/blob/main/docs/architecture/domains/records/subgraphs.domain.json); [NiFi User Guide](https://github.com/apache/nifi/blob/main/nifi-docs/src/main/asciidoc/user-guide.adoc)
- **Touch.** NiFi says its interface "is designed as a desktop experience and is not currently supported in mobile browsers"; Foundry's pages describe hover, right-click, double-click and keyboard shortcuts; no documentation read for KNIME, Dataiku or the others covers editing a graph by touch. [R] — [NiFi User Guide](https://github.com/apache/nifi/blob/main/nifi-docs/src/main/asciidoc/user-guide.adoc)
- **Does nesting help readers?** The experiments found, on business process models and not on data pipelines, disagree with each other; one reports that flattened models were understood best. Seen only as a search summary. [R] — [Turetken et al.](https://aisel.aisnet.org/bise/vol62/iss2/4)

### Inferences

- Four conventions recur in the vendors' editors: one flow direction (left to right), the next step added from the node in hand (a plus sign, a dragged connection, a context menu) and not only from a palette, automatic layout offered as a command, and notes as a kind of node.
- Much of these editors' function is on right-click and hover (Foundry's "View stats" and "Open", Lakeflow Designer's "Run up to this operator", Coalesce's "Join Nodes"). None of it carries to touch, and no vendor documents a touch grammar, so a tool that must work on a phone has no precedent to copy.
- Nothing retrieved speaks to minimaps, edge routing or full keyboard operation of a graph editor.

### Gaps

- React Flow / xyflow documentation and examples, research on the usability of visual dataflow programming, automatic layout, edge routing, minimaps, auto-connect and keyboard use: **no search result** (the searches were refused). Everything below is from memory and must be checked before it is cited.
- **React Flow / xyflow, leads from background knowledge [B]** (confidence high unless said; the place to check is the library's documentation and examples at reactflow.dev):
  - The library (package `@xyflow/react` since version 12 in 2024; Svelte Flow is its sibling) gives a viewport with pan and zoom, and the components `MiniMap`, `Controls` (zoom in, zoom out, fit view, lock), `Background`, `Panel`, `NodeToolbar`, `NodeResizer` and `EdgeLabelRenderer`.
  - Built-in edge types are bezier (the default), straight, step and smoothstep. There is no built-in routing of edges around nodes.
  - There is no built-in automatic layout. The documentation's layouting guide compares dagre (simple layered trees), elkjs (the most configurable, with ports and sub-flows, and the heaviest) and d3-hierarchy and d3-force, with an example for each; a layout needs the nodes' measured sizes.
  - Documented examples include: adding a node when a dragged connection is dropped on empty canvas, proximity connect, drag from a sidebar onto the canvas, validating a connection before it is made (`isValidConnection`), sub-flows (parent and child nodes), expand and collapse, contextual zoom (showing less of a node below a zoom threshold), helper lines for alignment, undo and redo, and copy and paste; several are "Pro" examples.
  - Keyboard and accessibility: nodes and edges take focus with Tab, are selected with Enter or Space, moved with the arrow keys and deleted with Backspace; Shift and drag draws a selection box; labels for assistive technology can be set.
  - Performance guidance: memoise custom nodes, do not subscribe components to the whole array of nodes, and render only visible elements in large graphs.
  - "React Flow UI" (2025) offers ready-made parts such as a database schema node, a node status indicator, a placeholder node, an edge with a button, a zoom slider and node search, and a workflow editor template (medium-high).
- **Research literature, leads from memory [B]** (bibliographic details not retrieved today):
  - Green and Petre (1996), "Usability analysis of visual programming environments: a 'cognitive dimensions' framework", Journal of Visual Languages and Computing 7(2): the vocabulary of viscosity, hidden dependencies, premature commitment and secondary notation.
  - Petre (1995), "Why looking isn't always seeing: readership skills and graphical programming", Communications of the ACM 38(6): reading a graphical program well depends on learned layout conventions; graphics is not clearer by itself.
  - Burnett, Baker, Bohus, Carlson, Yang and van Zee (1995), "Scaling up visual programming languages", IEEE Computer 28(3). Whitley (1997), "Visual programming languages and the empirical evidence for and against", same journal as Green and Petre, 8(1): the evidence is mixed and depends on the task. The "Deutsch limit", attributed to L. Peter Deutsch: about fifty visual primitives on screen at once.
  - Johnston, Hanna and Millar (2004), "Advances in dataflow programming languages", ACM Computing Surveys 36(1).
  - Purchase (1997), "Which aesthetic has the greatest effect on human understanding?" (Graph Drawing): edge crossings hurt most. Ware, Purchase, Colpoys and McGill (2002), "Cognitive measurements of graph aesthetics", Information Visualization 1(2): continuity of a path matters as well. Sugiyama, Tagawa and Toda (1981): the layered drawing method behind dagre and ELK's layered algorithm.
  - Ghoniem, Fekete and Castagliola (2004), IEEE InfoVis: beyond about twenty nodes, or in dense graphs, matrices beat node-link diagrams on most tasks other than following a path.
  - Shneiderman (1996), "The eyes have it": overview first, zoom and filter, then details on demand.
  - Kandel and others (2011), "Wrangler" (CHI), and (2012), "Profiler" (AVI): the research behind the Trifacta-heritage suggestions and quality bars. Heer, Hellerstein and Kandel (2015), "Predictive interaction for data transformation" (CIDR).
  - Chattopadhyay and others (2020), "What's wrong with computational notebooks?" (CHI); Lau and others (2020), "The design space of computational notebooks" (VL/HCC); Head and others (2019), "Managing messes in computational notebooks" (CHI).
  - Yu and Silva (2017), "VisFlow", and (2019), "FlowSense: a natural language interface for visual data exploration within a dataflow system" (IEEE TVCG).

## 8. What users and reviewers complain about, which patterns recur, and which have been walked back

### Takeaway

The searches for reviews and forum complaints were refused, so this rests on what surfaced by the way and on the earlier notes. The strongest signal is a withdrawal: dbt stopped selling its visual editor to new accounts on 12 November 2026. The documented problems fall in four places: previews and schemas that mislead, two representations that drift apart, a new canvas that lags the old one, and assistants that act beyond what was asked.

### Cited Findings

#### Walked back, withdrawn or reversed

- **dbt Canvas** is not sold or enabled for new accounts since 12 November 2026, and its documentation is archived; an article says SQL is now the only way in for new buyers. [S2+] — [dbt docs: Navigate the interface (archived)](https://docs.getdbt.com/docs/cloud/visual-editor-interface); [resident.com, 2026-11-19](https://resident.com/technology-and-digital-resources/2026/11/19/alteryx-large-data-set-alternatives-9-tools-for-workflows-that-outgrew-the-laptop)
- **Airflow's views.** "In Apache Airflow 3.0, there are only 2 views left: grid and graph." The calendar was among those dropped; users missed it and 3.1 rebuilt it with filters. [S1, third party, and which of the write-ups returned says it is uncertain; R, read as a search extract on 2026-11-16] — [Zhao: Unboxing Airflow 3.0](https://chengzhizhao.com/unboxing-apache-airflow-3-0-whats-new-whats-gone-and-why-it-matters/); [Airflow 3.1 blog](https://airflow.apache.org/blog/airflow-3.1.0/)
- **Airflow's grid and graph.** The earlier notes record two complaints about Airflow's grid: it is slow on large Dags, and the grid and the graph hide each other. Airflow 3 put both in one panel with the run's details beside them. [R, extract; S1, third party] — [Airflow issue 23772](https://github.com/apache/airflow/issues/23772); [DataCamp: Apache Airflow 3.0](https://www.datacamp.com/blog/apache-airflow-3-0)
- **Databricks** changed where the pipeline graph sits in its code editor: "By default you will now find it in the bottom panel" (where it was before was not retrieved). [S1] — [Databricks Community: What's new](https://community.databricks.com/t5/technical-blog/what-s-new-in-the-lakeflow-pipelines-editor/ba-p/156555)
- **Alteryx** made a new canvas the default (Modern View, 12 November 2026) before it could do everything the old one does: it cannot author macros or insert an Alteryx One macro. [R] — [Alteryx: Modern View feature availability](https://help.alteryx.com/designer/current/en/get-started/designer-user-interface/designer-modern-view/modern-view---classic-view-feature-availability.html)
- **Foundry** is retiring check groups (clusters of related check failures), "a feature now in sunset" in the earlier notes' words. [R] — [Foundry: Check groups](https://www.palantir.com/docs/foundry/monitoring-views/check-groups)
- **Grouping rules tightened.** Airflow deprecated task groups that depend on each other in a loop; MathWorks is withdrawing undeclared per-instance overrides of a linked block in favour of declared ones. [R] — [Airflow: Dags](https://github.com/apache/airflow/blob/main/airflow-core/docs/core-concepts/dags.rst); [Simulink: Disable or Break Links](https://www.mathworks.com/help/simulink/ug/disable-links-to-library-blocks.html)
- **Kestra** kept No-code and Topology as separate panels and is now adding authoring to the Topology (an open issue and pull request). [S1] — [Kestra issue 19338](https://github.com/kestra-io/kestra/issues/19338)
- **Names changed under users** at Databricks (the `/dlt/` pages are now "Lakeflow Spark Declarative Pipelines", with "Lakeflow Declarative Pipelines" in between by the researcher's recollection; the multi-file editor is now the Lakeflow Pipelines Editor), dbt (Visual Editor, then Canvas; dbt Cloud, then dbt platform) and Matillion (Data Productivity Cloud, then Maia). [S2+] — [Databricks docs: Lakeflow Pipelines Editor](https://docs.databricks.com/aws/en/ldp/multi-file-editor); [dbt blog: updated names](https://www.getdbt.com/blog/updated-names-for-dbt-platform-and-features); [Maia docs: 2026 changelog](https://docs.maia.ai/docs/changelog/2026-changelog)

#### Previews and schemas that mislead

- AWS Glue Studio: a user asks on AWS's forum "why is the output schema wrong on my visual ETL glue job unless I use data preview?", and a user reports that data preview does not work on Glue 4.0 (a user's report, not an official limit). [S1] — [AWS re:Post](https://repost.aws/questions/QUKkdPHMuIRGWCMlRH_PGU2Q/why-is-the-output-schema-wrong-on-my-visual-etl-glue-job-unless-i-use-data-preview)
- Tableau Prep: the profile is built on a sample, so values present only in the full data may not appear. [S1, third party] — [The Data School Down Under: Tableau Prep](https://www.thedataschool.com.au/tamara-allcock/tableau-prep-a-great-way-to-get-squeaky-clean-data/)
- Alteryx Designer: the Results window shows partial data past 1 MB; seeing all of it means adding a Browse tool and running again. [S1] — [Alteryx help: Results Window](https://help.alteryx.com/designer/current/en/workflows/results-window.html)
- Data Factory: a flowlet's "preview data is only available at the output of the flowlet", and sampled previews can make join conditions fail. [R] — [Microsoft Learn: Flowlets](https://learn.microsoft.com/en-us/azure/data-factory/concepts-data-flow-flowlet); [Data Factory: debug mode](https://github.com/MicrosoftDocs/azure-docs/blob/main/articles/data-factory/concepts-data-flow-debug-mode.md)
- Lakeflow Pipelines Editor: "Data previews are not supported for regular views." Foundry Pipeline Builder's join form gives no match rate. [S1; R] — [Databricks docs: Lakeflow Pipelines Editor](https://docs.databricks.com/aws/en/ldp/multi-file-editor); [Foundry: Join data](https://www.palantir.com/docs/foundry/pipeline-builder/transforms-join-data)

#### Two representations that drift

- Coalesce's own documentation warns: "Join SQL that uses ref() may still look correct after you replace or refactor a Source even when Mapping or lineage needs an update. After large upstream changes, review the Mapping grid and Bulk Editor Source settings, not only the Join Tab." [S1] — [Coalesce docs: node editor](https://docs.coalesce.io/docs/build-your-pipeline/the-build-interface/node-editor)
- Kestra: code and topology side by side have a known undo conflict; an issue is titled "Improvements to No-Code Editor". [S1; S-title] — [Kestra issue 19338](https://github.com/kestra-io/kestra/issues/19338); [Kestra issue 7965](https://github.com/kestra-io/kestra/issues/7965)
- Hex: a graph derived by reading the code misses what the code hides; creating variables through `globals()` can prevent reactive execution. [S1] — [Hex docs: execution model](https://learn.hex.tech/docs/explore-data/projects/project-execution/execution-model)
- Prefect: a community thread is titled, in part, "after upgrading prefect3 i cant see flow task diag…" (content not retrieved). [S-title] — [Prefect community thread](https://linen.prefect.io/t/23043731/ulva73b9p-after-upgrading-prefect3-i-cant-see-flow-task-diag)

#### Limits at the start

- dbt Canvas could not create sources ("you need to have production run with sources already created") and would not let an unconnected operator be configured; a third party says it was sold only on the Enterprise plans. [S1 each] — [dbt: Quickstart for dbt Canvas](https://docs.getdbt.com/guides/canvas); [dbt docs: Edit and create dbt models](https://docs.getdbt.com/docs/platform/use-canvas); [Digital Power](https://digital-power.com/en/inspiration/what-is-dbt-canvas-self-service-data-modelling-without-sql/)
- KNIME: the set of nodes K-AI's Build mode can use is limited. [S1] — [KNIME user guide](https://docs.knime.com/ap/latest/analytics_platform_user_guide/)
- Foundry Pipeline Builder: reuse across pipelines is "Copy and paste complete pipelines or pipeline stages". [R] — [Foundry: Pipeline Builder and Code Repositories](https://www.palantir.com/docs/foundry/building-pipelines/considerations-pb-cr)
- Alteryx macros: the familiar complaints (no step-into debugging, broken paths, drift between packaged copies and shared folders) come from community threads read only as search extracts; Alteryx's own pages call the old missing-macro repair "a painful process" and say "You couldn't easily tell which workflows depended on a shared macro". [R] — [Alteryx help: Update Missing Macros](https://help.alteryx.com/designer/current/en/apps-and-macros/macros/update-missing-macros.html); [Alteryx One release notes](https://help.alteryx.com/release-notes/en/alteryx-one-release-notes.html)

#### Assistants

- Hex's Notebook Agent can be prescriptive, making changes that were not asked for. [S1, one third-party review] — [Tooliverse: Hex review 2026](https://tooliverse.ai/tools/hex)
- Vendors' own cautions: "AI powers Copilot, so surprises and mistakes are possible" (Fabric); natural-language commands may not work well in some cases (BigQuery data canvas). [S1 each] — [Microsoft Learn: Copilot for Data Factory](https://learn.microsoft.com/en-us/fabric/data-factory/copilot-fabric-data-factory-get-started); [Google Cloud docs: data canvas](https://docs.cloud.google.com/bigquery/docs/data-canvas)
- Two sources disagree on where Lakeflow Designer's prompt is (floating above the canvas in the documentation, a bar at the bottom in a third-party write-up). [S2+] — [Databricks docs: interface](https://docs.databricks.com/gcp/en/designer/interface); [Diggibyte](https://diggibyte.com/lakeflow-designer/)

### Inferences

- **Patterns that recur across the tools with the fullest evidence** (each is drawn from the findings of questions 1 to 6):
  1. Data first: the first node is a source, and the first thing seen after it is rows.
  2. One workspace of three zones and a data pane: things to add, the graph, the selected step's settings, its data underneath.
  3. A preview on selection, computed up to the step, on a sample, with the scope stated beside the numbers.
  4. A profile on every column above the rows: a distribution, and in most tools a quality bar.
  5. One status mark on the node; numbers only from runs; the list behind selection.
  6. The next step added from the node in hand.
  7. The code one tab away, generated from the graph or the graph derived from it.
  8. A start page with several doors, one of them on sample data.
  9. A prompt as a door, with a named way to review what it made.
  10. The full run as an explicit, named act, apart from the preview.
- **What has been walked back or is under strain:** a visual editor layered on a code-first product for a second audience (dbt Canvas, withdrawn from sale to new accounts); a simplification that removed a view people used (Airflow's calendar, restored); the graph's place in a code-first editor (Databricks now docks it under the code by default); a new canvas shipped before parity with the old (Alteryx); two editable representations kept in step (Kestra, Coalesce, Glue).
- The complaints documented by the vendors themselves are about trust in what the screen shows (a sample, a stale schema, a mapping that no longer matches), more than about looks. For a tool whose purpose is data quality, that is the class of problem to design against first.
- The dbt Canvas withdrawal is one event with no stated reason. It supports "a visual layer for analysts on top of an engineers' tool is hard to sustain" only weakly; the merger with Fivetran is an equally plausible cause.

### Gaps

- **Not retrieved at all:** review-site themes (G2, Gartner Peer Insights), forum threads (Reddit's data engineering community), conference talks, and any complaint about learning curve, clutter, unreadable large graphs or hidden configuration stated by users in their own words. The findings above are incidental and skew to what vendors document about themselves.
- The reason for dbt Canvas's withdrawal, and what users said of it, were not found. Whether Tableau Prep, Alteryx or Glue Studio have removed features since 2024 was not searched.
- **Leads from background knowledge, not verified today [B]:**
  - Low-code ETL in general, as discussed on practitioner forums (confidence high that the themes recur): logic kept in per-node settings is hard to review, compare and test; canvas files (XML or JSON) make noisy version-control differences; simple work is fast and complex work is harder than code; large canvases turn to "spaghetti"; lock-in.
  - Alteryx (high): licence cost, a desktop and Windows heritage, workflows hard to compare. Tableau Prep (high): slow on large inputs, fewer transforms than Alteryx, scheduling needs a paid add-on.
  - Azure Data Factory and Fabric pipelines (high): expressions hidden inside fields, slow start of the debug cluster for mapping data flows, noisy JSON differences.
  - AWS Glue Studio (high): the one-way move to script, slow and billed previews, generic generated code.
  - Foundry (medium): a learning curve and lock-in; Pipeline Builder's limits push complex logic to code repositories.
  - Dagster (medium): the number of concepts to learn. Airflow 2 (high): a dated UI, which the Airflow 3 rewrite answered.
  - dbt Canvas (high for the date): it became generally available in May 2025, so it was sold for about eighteen months before the withdrawal. Reviews at its launch noted the Enterprise-only price and the need for existing sources and production runs (medium).

