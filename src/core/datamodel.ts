/**
 * The Data model's map (ADR 0028 §9, phase 4): what the flow's data describes, as kinds of thing and the relations
 * between them, each kind with the files that describe it. Read from the flow document (its ontology, sources and
 * steps), the data list's columns, and a display file beside the flow (`datamodel.json`, `smaltfl-datamodel/1`) that
 * names what the ontology doesn't: a dataset's short name, the kind a file the ontology ties to none is drawn inside, the
 * joins people read that no relation names, what each file is evidence for. The display file is words and pictures,
 * as a demo's scenes are: shipped beside the data and outside every hash. A flow with none is drawn from its ontology.
 *
 * The page adds the day (`src/app/main.ts`, `dataModelNow`): each file's rows and state on the day on screen, its days
 * over the month, and what waits. Pure: no DOM, no engine.
 */
import type { ExpectationsStep, FlowDocument, StepDef } from './document.js';
import { gateChecksOf, writtenRules, type CheckMode } from './gates.js';
import type { CellState } from './month.js';
import { MATERIAL, materialFor, type JudgeSettings } from './news.js';
import type { NormalRange, NormalRanges } from './normal.js';
import { propertyOf, type Condition, type Noun, type ObjectType, type Ontology } from './ontology.js';
import { checkStepOf, rulesOf } from './rules.js';

export const DATAMODEL_FORMAT = 'smaltfl-datamodel/1';

/** The icons a kind may be drawn with (the map's, `src/app/datamodel/explorer.js`). */
export const DM_ICONS = ['app', 'org', 'person', 'platform', 'control', 'vendor', 'contract', 'device', 'account', 'role', 'key', 'db', 'process', 'risk', 'incident', 'change', 'policy', 'location', 'zone', 'cert', 'bug', 'cloud'] as const;
export type DmIcon = (typeof DM_ICONS)[number];

/** What the ontology doesn't say that the map shows. Every part is optional. */
export interface DataModelFile {
  format: typeof DATAMODEL_FORMAT;
  /** By a kind's id: its icon, and what one and many of its objects are called on the map. */
  kinds?: Record<string, { icon?: DmIcon; one?: string; many?: string }>;
  /** By a file's id: its name on the map, and the kind it is drawn inside where the ontology ties it to none. */
  datasets?: Record<string, { short?: string; kind?: string }>;
  /** Joins people read that the ontology names no relation for: a column of one file holding another file's key. */
  joins?: { from: string; col: string; to: string; toCol: string; rel: string }[];
  /** The files that are evidence for another kind's objects (each control's feed): that kind, the words that join
   * them (`evidence for`), each file's object by its id and name, and, for a file drawn inside that kind, the words
   * that join the kind to the objects the file's rows are about (`checks`: a control checks applications). */
  evidence?: { kind: string; rel?: string; checks?: string; datasets: Record<string, { id: string; name: string }> };
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isText = (v: unknown): v is string => typeof v === 'string' && v.length > 0;

/** What is wrong with a display file, one line a problem; none for a good one. */
export function dataModelProblems(v: unknown): string[] {
  if (!isRecord(v)) return ['not an object'];
  const out: string[] = [];
  if (v.format !== DATAMODEL_FORMAT) out.push(`format is ${JSON.stringify(v.format)}, not ${DATAMODEL_FORMAT}`);
  const known = new Set(['format', 'kinds', 'datasets', 'joins', 'evidence']);
  for (const k of Object.keys(v)) if (!known.has(k)) out.push(`no field ${k}`);
  if (v.kinds !== undefined) {
    if (!isRecord(v.kinds)) out.push('kinds is not an object');
    else for (const [id, k] of Object.entries(v.kinds)) {
      if (!isRecord(k)) out.push(`kinds.${id} is not an object`);
      else {
        if (k.icon !== undefined && !(DM_ICONS as readonly unknown[]).includes(k.icon)) out.push(`kinds.${id}.icon ${JSON.stringify(k.icon)} is none of the map's icons`);
        for (const f of ['one', 'many']) if (k[f] !== undefined && !isText(k[f])) out.push(`kinds.${id}.${f} is not a word`);
      }
    }
  }
  if (v.datasets !== undefined) {
    if (!isRecord(v.datasets)) out.push('datasets is not an object');
    else for (const [id, d] of Object.entries(v.datasets)) {
      if (!isRecord(d)) out.push(`datasets.${id} is not an object`);
      else for (const f of ['short', 'kind']) if (d[f] !== undefined && !isText(d[f])) out.push(`datasets.${id}.${f} is not text`);
    }
  }
  if (v.joins !== undefined) {
    if (!Array.isArray(v.joins)) out.push('joins is not a list');
    else v.joins.forEach((j, i) => {
      if (!isRecord(j) || !['from', 'col', 'to', 'toCol', 'rel'].every((f) => isText(j[f]))) out.push(`joins[${i}] needs from, col, to, toCol and rel`);
    });
  }
  if (v.evidence !== undefined) {
    const e = v.evidence;
    if (!isRecord(e) || !isText(e.kind) || !isRecord(e.datasets)) out.push('evidence needs a kind and its datasets');
    else {
      if (e.rel !== undefined && !isText(e.rel)) out.push('evidence.rel is not text');
      if (e.checks !== undefined && !isText(e.checks)) out.push('evidence.checks is not text');
      for (const [id, x] of Object.entries(e.datasets)) if (!isRecord(x) || !isText(x.id) || !isText(x.name)) out.push(`evidence.datasets.${id} needs an id and a name`);
    }
  }
  return out;
}

export const isDataModelFile = (v: unknown): v is DataModelFile => dataModelProblems(v).length === 0;

/** A check step's rule as the map says it, where it takes one of the shapes a rule about one column takes: never blank,
 * one of a list (in any case, where the column is lowered or raised first), or within numbers. Null for any other rule,
 * which is said by its own words. */
export function checkShape(check: string): { column: string; says: string; detail: string; values?: string[] } | null {
  const col = String.raw`"?([A-Za-z_][A-Za-z0-9_]*)"?`;
  const num = String.raw`(-?\d+(?:\.\d+)?)`;
  let m = new RegExp(String.raw`^\s*${col}\s+IS\s+NOT\s+NULL\s*$`, 'i').exec(check);
  if (m) return { column: m[1]!, says: 'never blank', detail: `Never blank.` };
  m = new RegExp(String.raw`^\s*(?:(lower|upper)\s*\(\s*${col}\s*\)|${col})\s+IN\s*\(([\s\S]*)\)\s*$`, 'i').exec(check);
  if (m) {
    const list = m[4]!;
    const quoted = /'((?:[^']|'')*)'/g;
    const values = [...list.matchAll(quoted)].map((x) => x[1]!.replace(/''/g, "'"));
    if (values.length && list.replace(quoted, '').replace(/[\s,]/g, '') === '') {
      const all = values.join(', ');
      return { column: (m[2] ?? m[3])!, says: values.length <= 6 ? `one of ${all}` : `one of ${values.length} values`, detail: `One of ${all}${m[1] ? ', in any case' : ''}.`, values };
    }
  }
  m = new RegExp(String.raw`^\s*${col}\s+BETWEEN\s+${num}\s+AND\s+${num}\s*$`, 'i').exec(check);
  if (m) return { column: m[1]!, says: `from ${m[2]} to ${m[3]}`, detail: `From ${m[2]} to ${m[3]}.` };
  m = new RegExp(String.raw`^\s*${col}\s*(>=|>|<=|<)\s*${num}\s*$`).exec(check);
  if (m) {
    const says = { '>=': 'at least', '>': 'more than', '<=': 'at most', '<': 'under' }[m[2] as '>=' | '>' | '<=' | '<'];
    return { column: m[1]!, says: `${says} ${m[3]}`, detail: `${says.charAt(0).toUpperCase() + says.slice(1)} ${m[3]}.` };
  }
  return null;
}

/**
 * Where the judge tells a file's rows on a day (core/news.ts, ADR 0008; ADR 0020 §2), for a picture of it: inside `low`
 * to `high` nothing is said of them (the history's range for a day like it, widened in a gated flow by what isn't
 * material: a twentieth of the expected rows, or the rows' floor); outside it the day is unusual; under `wrongBelow`
 * (a tenth of the expected rows, or six typical misses below) or over `wrongAbove` (six above) something is wrong, and
 * where the file's row-count check holds (`pauses`), the day pauses until someone decides. Null where the file's rows
 * aren't checked.
 */
export interface DmBounds {
  expected: number;
  low: number;
  high: number;
  wrongBelow: number;
  wrongAbove: number | null;
  pauses: boolean;
}

/** A file's bounds from its rows' range on the day, as `newsOf` judges them (its `slight`, `blank` and alert rules). */
export function rowBounds(ranges: Pick<NormalRanges, 'distance'>, range: Pick<NormalRange, 'expected' | 'low' | 'high'>, judge: Pick<JudgeSettings, 'checks' | 'scale'>): DmBounds | null {
  const mode = judge.checks ? judge.checks.amount : 'hold';
  if (mode === 'off') return null;
  const e = range.expected;
  const slack = judge.checks !== null ? Math.max(MATERIAL.relative * e, materialFor(e, judge.scale).rows) : 0;
  const low = Math.max(0, Math.min(range.low, e - slack));
  const high = Math.max(range.high, e + slack);
  const far = (v: number) => Math.abs(ranges.distance(range as NormalRange, v)) >= 6;
  // the edge between a value six misses out (`out`) and one nearer (`near`), found by halving
  const edge = (out: number, near: number) => {
    for (let i = 0; i < 60; i++) {
      const m = (out + near) / 2;
      if (far(m)) out = m;
      else near = m;
    }
    return out;
  };
  let wrongBelow = MATERIAL.blank * e;
  if (far(low)) wrongBelow = low;
  else if (far(0)) wrongBelow = Math.max(wrongBelow, edge(0, low));
  wrongBelow = Math.min(wrongBelow, low);
  let wrongAbove: number | null = null;
  if (far(high)) wrongAbove = high;
  else {
    let top = Math.max(2 * high, high + 1);
    for (let i = 0; i < 24 && !far(top); i++) top *= 2;
    if (far(top)) wrongAbove = edge(top, high);
  }
  return { expected: e, low, high, wrongBelow, wrongAbove, pauses: mode === 'hold' };
}

// ------------------------------------------------------------------ the model

/** What a day was for a file, as the map marks it: fine; fine with a note (not judged); unusual; paused and waiting;
 * paused, then decided. */
export type DmDay = 'ok' | 'note' | 'warn' | 'waiting' | 'decided';
/** A file's state on the day on screen: a day's, or described ahead and waiting for its first data, or no run. */
export type DmState = DmDay | 'awaited' | 'none';
export type DmRole = 'key' | 'category' | 'number' | 'date' | 'text';

export interface DmKind {
  id: string;
  name: string;
  /** What many of its objects are called ("units"), and one ("unit"). */
  plural: string;
  noun: string;
  icon: DmIcon | 'box';
  /** Its own dataset, and its key there. */
  dataset: string;
  key: string[];
  /** The files drawn inside it, its own first. */
  datasets: string[];
  /** Its objects on the day on screen: its own dataset's rows (the page's). */
  count: number | null;
}

export interface DmColumn {
  name: string;
  title: string;
  meaning: string;
  type: string;
  labels: Record<string, string>;
  bad: string[];
  role: DmRole;
  unit: string | null;
  /** What its values must be: the check step's rules, the gate's and the ontology's about it, each said once. */
  rules: DmRule[];
}

/** What breaking a rule does: the day pauses (or stops), the row is left out, or a warning is told. */
export type DmMode = 'holds' | 'drops' | 'warns';

/**
 * A rule a column or a whole file is held to, in a few words ("unique", "one of pass, fail, not_assessed"), with what
 * breaking it does and where it is written: the check step that reads the file, the file's gate, or the ontology. The
 * same rule written twice (a key never blank, held by the gate and dropped by the check step) is said once, at what
 * the first to judge it does: the gate judges the file before the check step reads it.
 */
export interface DmRule {
  says: string;
  mode: DmMode;
  from: 'check' | 'gate' | 'ontology';
  /** The rule in a sentence, for hover and a column's detail. */
  detail: string;
  /** The values a "one of" rule allows, in its own order. */
  values?: string[];
}

/** A check a file is held to, said as its rule is written: the ontology's (written) or learned from its own days. */
export interface DmCheck {
  says: string;
  column: string | null;
  mode: 'stops' | 'warns';
  origin: 'Data model' | 'Learned';
}

export interface DmDataset {
  id: string;
  short: string;
  description: string;
  /** The flow it belongs to, by name. */
  flow: string;
  /** What one row is ("one application: tier 1"), or null where nothing says. */
  one: string | null;
  kind: string;
  columns: DmColumn[];
  checks: DmCheck[];
  /** The rules about the whole file rather than one column: a key of several columns, the most rows its check step may
   * leave out, a rule of the check step's that names no one column. */
  fileRules: DmRule[];
  /** The outputs built from it, by id. */
  builds: string[];
  /** A file with no daily loads: one fixed file. */
  fixed: boolean;
  /** What it is evidence for, where the display file says. */
  control?: string;
  controlName?: string;
  /** Described ahead of its data (ADR 0027 §5): the day said for it, where one is. */
  awaited?: string;
  // The day, the page's: absent until it adds them.
  rowsToday: number | null;
  rowsUsual: [number, number] | null;
  /** Its rows on each of the days before the day (up to 28), the days the usual range is read from, oldest first. */
  past: number[];
  /** Where the judge tells its rows on the day (`rowBounds`), where its history gives a range: the page's. */
  bounds?: DmBounds | null;
  /** Its state on each day of the month, null where it has no run. */
  days: (DmDay | null)[];
  counts: (number | null)[];
  heads: (string | null)[];
  state: DmState;
  /** The day its rows on the map come from, where that isn't the day on screen. */
  refDay?: string;
}

/** How many of a join's rows found their match on a day: what the page counted in the engine. */
export interface DmMatch {
  day: string;
  rows: number;
  hit: number;
  blank: number;
  miss: string[];
}

export interface DmJoin {
  from: string;
  /** The column of `from` holding the key; null for evidence, which no column says. */
  col: string | null;
  to: string;
  toCol: string;
  rel: string;
  since: string | null;
  match?: DmMatch | null;
}

export interface DmRelation {
  from: string;
  to: string;
  name: string;
  label: string;
  joins: number;
  since: string | null;
  via: { ds: string; col: string | null }[];
}

export interface DmOutput {
  id: string;
  /** The steps or files it reads, as the plan does. */
  reads: string[];
  about: string | null;
  /** The files it is built from. */
  from: string[];
  /** By each file it is built from, the steps between the file and it, the file's side first: the shortest way. */
  via: Record<string, string[]>;
  /** A data product: published under a contract readers rely on (ADR 0020 slice 4, Q-171), its version and purpose. */
  product: { version: string; purpose: string | null; columns: number } | null;
  /** The flow it belongs to, by name. */
  flow: string;
  rows: number | null;
  waiting: boolean;
}

export interface DmMonthDay {
  day: string;
  state: DmDay | 'none';
  held: string[];
}

export interface DmMarker {
  day: string;
  kind: 'change' | 'event';
  id: string;
  name?: string;
}

export interface DmModel {
  estate: string;
  /** The day on screen. */
  day: string | null;
  kinds: DmKind[];
  datasets: DmDataset[];
  joins: DmJoin[];
  relations: DmRelation[];
  outputs: DmOutput[];
  month: DmMonthDay[];
  markers: DmMarker[];
}

/** What the model is built from besides the document. */
export interface DmInputs {
  /** A file's columns, as its data list declares them: name and type. */
  columns: (source: string) => readonly (readonly [string, string])[] | undefined;
  /** The files with daily loads: any other is one fixed file. */
  daily: ReadonlySet<string>;
  display?: DataModelFile | null;
  /** The day a relation or a dataset described ahead begins, where a change set began it (`link:<id>`, `awaited:<id>`). */
  since?: (key: string) => string | null;
}

const ACRO = /\b(tls|mfa|edr|waf|cmdb|hr|dr|sla|id|sbom|csf|it|api|sso|vpn)\b/gi;
/** A dataset's id as people read it: "pentest_schedule" as "Pentest schedule", "edr_coverage" as "EDR coverage". */
export const plainName = (id: string): string => {
  const t = id.replace(/_/g, ' ').replace(ACRO, (m) => m.toUpperCase());
  return t.charAt(0).toUpperCase() + t.slice(1);
};

/** A kind's icon where the display file gives none: by the words its id and name use. */
export function iconFor(kind: Pick<ObjectType, 'id' | 'name'>): DmIcon | 'box' {
  const t = `${kind.id} ${kind.name}`.toLowerCase();
  const by: [RegExp, DmIcon][] = [
    [/\b(org|unit|team|department|division|segment)/, 'org'],
    [/\b(person|people|employee|staff|user|leader|owner)/, 'person'],
    [/\b(app|application|service|system)/, 'app'],
    [/\b(platform|host|server|cluster|node)/, 'platform'],
    [/\b(control|safeguard)/, 'control'],
    [/\b(vendor|supplier|third)/, 'vendor'],
    [/\b(contract|agreement)/, 'contract'],
    [/\b(device|endpoint|laptop|asset)/, 'device'],
    [/\b(account|identity|login|sign-?in)/, 'account'],
    [/\b(role|group|entitlement)/, 'role'],
    [/\b(key|secret|credential)/, 'key'],
    [/\b(database|datastore|db)\b/, 'db'],
    [/\b(process|workflow)/, 'process'],
    [/\b(risk)/, 'risk'],
    [/\b(incident|alert|case)/, 'incident'],
    [/\b(change|release)/, 'change'],
    [/\b(policy|standard|requirement)/, 'policy'],
    [/\b(location|site|region|office)/, 'location'],
    [/\b(zone|network|subnet)/, 'zone'],
    [/\b(cert|certificate)/, 'cert'],
    [/\b(vuln|bug|finding|defect)/, 'bug'],
    [/\b(cloud|resource)/, 'cloud'],
  ];
  return by.find(([re]) => re.test(t))?.[1] ?? 'box';
}

const NUMERIC = /^(INT|INTEGER|BIGINT|SMALLINT|TINYINT|DOUBLE|REAL|FLOAT|DECIMAL|NUMERIC|HUGEINT)/i;
const DATED = /^(DATE|TIMESTAMP|TIME)/i;
const DATE_NAME = /(^|_)(last|next|first)_|_(on|at|due|date|since|until|from|to|by)$|^(date|day|when)$/i;

/** A plural people read: "unit" as "units", "policy" as "policies". */
const pluralOf = (one: string): string => (/(s|x|ch|sh)$/.test(one) ? `${one}es` : /[^aeiou]y$/.test(one) ? `${one.slice(0, -1)}ies` : `${one}s`);
const article = (noun: string): string => (/^[aeiou]/i.test(noun) && !/^(uni|use|eu)/i.test(noun) ? 'an ' : 'a ') + noun;

/** The files each output is built from, through every step between: by output id. */
function sourcesOfOutputs(doc: FlowDocument): Map<string, string[]> {
  const steps = new Map(doc.steps.map((s) => [s.id, s]));
  const files = new Set(doc.sources.map((s) => s.id));
  const memo = new Map<string, Set<string>>();
  const from = (id: string, seen: Set<string>): Set<string> => {
    const got = memo.get(id);
    if (got) return got;
    if (files.has(id)) return new Set([id]);
    const step = steps.get(id);
    if (!step || seen.has(id)) return new Set();
    seen.add(id);
    const out = new Set<string>();
    for (const i of step.inputs) for (const f of from(i, seen)) out.add(f);
    memo.set(id, out);
    return out;
  };
  return new Map(doc.steps.filter((s) => s.dataset).map((s) => [s.id, [...from(s.id, new Set())].sort()]));
}

/** A condition in the ontology's own words: "data class card data or personal data · lifecycle live or retiring". */
function conditionSaid(ontology: Ontology | undefined, dataset: string, where: Condition): string {
  return Object.entries(where).map(([column, v]) => {
    const values = Array.isArray(v) ? v : [v];
    const p = propertyOf(ontology, dataset, column);
    const title = (p?.title ?? column.replace(/_/g, ' ')).toLowerCase();
    if (values.length === 1 && values[0] === 'yes') return title;
    const words = values.map((x) => (p?.values?.[x] ?? x).toLowerCase());
    return words.every((w) => w.startsWith(title)) ? words.join(' or ') : `${title} ${words.join(' or ')}`;
  }).join(' · ');
}

/**
 * The flow's map before the day is added: kinds, files, joins, relations and outputs. Every day field is empty (no
 * rows, no days, state `none`, or `awaited` for a file described ahead) until the page adds it.
 */
export function dataModelOf(doc: FlowDocument, inputs: DmInputs): DmModel {
  const o = doc.ontology;
  const display = inputs.display ?? null;
  const types = o?.objectTypes ?? [];
  const sources = doc.sources;
  const ids = new Set(sources.map((s) => s.id));
  const nounOfKind = (t: ObjectType): Noun => {
    const d = display?.kinds?.[t.id];
    const listed = o?.nouns?.[t.dataset];
    const one = d?.one ?? listed?.one ?? t.name.toLowerCase();
    return { one, many: d?.many ?? listed?.many ?? pluralOf(one) };
  };
  const rowsOf = new Map((o?.rows ?? []).map((r) => [r.dataset, r]));
  const flowOf = (id: string) => doc.flows?.find((f) => f.sources.includes(id))?.name ?? doc.name;
  const colsOf = (id: string) => inputs.columns(id) ?? [];

  // Each file's kind: the display file's; the kind it is the list of; its rows entry's; else the kind whose key it
  // carries (the one with the fewest files so far where it carries several: a file of mappings or exceptions describes
  // the narrower kind); else the kind most of its own flow's files have.
  const kindOf = new Map<string, string>();
  // A kind the display file draws a file in and describes, though this flow's ontology doesn't have it (the controls on a
  // page of their evidence alone, where the catalogue isn't read), is the file's kind still: drawn below, with no register.
  const drawnBy = (id: string) => { const said = display?.datasets?.[id]?.kind; return said && !types.some((t) => t.id === said) && display?.kinds?.[said] ? said : null; };
  for (const s of sources) {
    if (drawnBy(s.id)) continue;
    const said = display?.datasets?.[s.id]?.kind;
    const own = types.find((t) => t.dataset === s.id)?.id;
    const entry = rowsOf.get(s.id)?.of;
    const k = [said, own, entry].find((x) => x !== undefined && types.some((t) => t.id === x));
    if (k) kindOf.set(s.id, k);
  }
  // Those kinds: each of its own, with no register, named as the display file says.
  const drawn: ObjectType[] = [];
  for (const s of sources) {
    const said = drawnBy(s.id);
    if (!said) continue;
    if (!drawn.some((t) => t.id === said)) {
      const one = display?.kinds?.[said]?.one ?? said;
      drawn.push({ id: said, name: one.charAt(0).toUpperCase() + one.slice(1), dataset: '', key: [], title: '' });
    }
    kindOf.set(s.id, said);
  }
  const count = (k: string) => [...kindOf.values()].filter((x) => x === k).length;
  for (const s of sources) {
    if (kindOf.has(s.id)) continue;
    const names = new Set(colsOf(s.id).map(([c]) => c.toLowerCase()));
    const carried = types.filter((t) => t.key.length > 0 && t.key.every((c) => names.has(c.toLowerCase())));
    if (carried.length) kindOf.set(s.id, [...carried].sort((a, b) => count(a.id) - count(b.id) || types.indexOf(a) - types.indexOf(b))[0]!.id);
  }
  for (const s of sources) {
    if (kindOf.has(s.id)) continue;
    const part = doc.flows?.find((f) => f.sources.includes(s.id));
    const near = (part?.sources ?? []).map((x) => kindOf.get(x)).filter((x): x is string => !!x);
    const most = [...new Set(near)].sort((a, b) => near.filter((x) => x === b).length - near.filter((x) => x === a).length)[0];
    if (most) kindOf.set(s.id, most);
  }

  // A file still tied to no kind (a flow whose ontology names no kinds of thing, or files of no kind's key) is drawn in
  // a kind of its own: what its one file's rows are where it is alone, else its files together.
  const loose = sources.filter((s) => !kindOf.has(s.id));
  const extra: ObjectType[] = [];
  if (loose.length) {
    const first = loose[0]!;
    const noun = loose.length === 1 ? o?.nouns?.[first.id] : undefined;
    const id = types.some((t) => t.id === 'files') ? '_files' : 'files';
    const name = noun ? noun.one.charAt(0).toUpperCase() + noun.one.slice(1) : types.length ? 'Other files' : 'Files';
    extra.push({ id, name, dataset: first.id, key: [], title: '' });
    for (const s of loose) kindOf.set(s.id, id);
  }
  const allTypes = [...types, ...drawn, ...extra];

  const outputs = sourcesOfOutputs(doc);
  const watched = new Set(Object.keys(doc.publish?.watch ?? {}));
  const keyCols = new Map(types.filter((t) => t.key.length === 1).map((t) => [t.key[0]!.toLowerCase(), t]));

  const columnsOf = (id: string, kind: ObjectType | undefined): DmColumn[] => colsOf(id).map(([name, type]) => {
    const p = propertyOf(o, id, name);
    const entryKey = rowsOf.get(id)?.key;
    const isKey = (kind?.dataset === id && kind.key.includes(name)) || entryKey === name || (keyCols.has(name.toLowerCase()) && /_id$/i.test(name));
    const role: DmRole = isKey ? 'key' : p?.values && Object.keys(p.values).length ? 'category' : NUMERIC.test(type) ? 'number' : DATED.test(type) || DATE_NAME.test(name) ? 'date' : 'text';
    return { name, title: p?.title ?? plainName(name), meaning: p?.description ?? '', type, labels: { ...(p?.values ?? {}) }, bad: [...(p?.bad ?? [])], role, unit: p?.unit ?? null, rules: [] };
  });

  const checksOf = (id: string, kind: ObjectType | undefined, columns: DmColumn[]): DmCheck[] => {
    const out: DmCheck[] = [];
    // What a row is is the rows entry's, whatever kind the file is drawn in (a control's feed: a row an application).
    const entry = rowsOf.get(id);
    const rowsKind = entry ? (types.find((t) => t.id === entry.of) ?? kind) : kind;
    if (entry && rowsKind) {
      out.push({ says: `One row per ${nounOfKind(rowsKind).one} in scope`, column: null, mode: 'stops', origin: 'Data model' });
      const key = entry.key ?? rowsKind.key[0];
      if (key) out.push({ says: `No ${key} blank or repeated`, column: key, mode: 'stops', origin: 'Data model' });
    }
    for (const c of columns) {
      const p = propertyOf(o, id, c.name);
      for (const b of c.bad) out.push({ says: `${c.labels[b] ?? b} is a bad value: warn when it rises`, column: c.name, mode: 'warns', origin: 'Data model' });
      for (const band of p?.expect ?? []) {
        if (band.datasets && !band.datasets.some((x) => x.toLowerCase() === id.toLowerCase())) continue;
        const [lo, hi] = band.share;
        const name = c.labels[band.value] ?? band.value;
        out.push({ says: lo === 0 ? `${name} on at most ${Math.round(hi * 100)}% of rows` : `${name} on ${Math.round(lo * 100)}–${Math.round(hi * 100)}% of rows`, column: c.name, mode: 'stops', origin: 'Data model' });
      }
    }
    if (watched.has(id)) {
      out.push({ says: 'About as many rows as on a usual day', column: null, mode: 'stops', origin: 'Learned' });
      out.push({ says: 'Each value about as common as usual', column: null, mode: 'warns', origin: 'Learned' });
    }
    return out;
  };

  // The rules a file's values are held to, each said once at what breaking it does: the gate's first (its key and its
  // scope judge the file as it arrives), then the check step's (a row that breaks one is left out), then the ontology's
  // that the check step enforces; then a band or a bad value the ontology marks on a column.
  const MODE: Record<CheckMode, DmMode | null> = { hold: 'holds', warn: 'warns', off: null };
  const pct = (x: number) => `${Math.round(x * 1000) / 10}%`;
  // a condition a gate cell writes on its inventory, in the inventory's words where it is one of the simple shapes
  // ("hosting <> 'saas' AND lifecycle <> 'retired'" as "not SaaS, not retired"); else as written
  const whereSaid = (of: string, where: string): string => {
    const label = (col: string, v: string) => (propertyOf(o, of, col)?.values?.[v] ?? v).toLowerCase();
    const parts = where.split(/\s+AND\s+/i).map((x) => {
      const m = /^\s*"?(\w+)"?\s*(<>|!=|=)\s*'((?:[^']|'')*)'\s*$/.exec(x);
      if (m) return `${m[2] === '=' ? '' : 'not '}${label(m[1]!, m[3]!.replace(/''/g, "'"))}`;
      const n = /^\s*"?(\w+)"?\s+(NOT\s+)?IN\s*\(([^)]*)\)\s*$/i.exec(x);
      if (n) return `${n[2] ? 'not ' : ''}${[...n[3]!.matchAll(/'((?:[^']|'')*)'/g)].map((v) => label(n[1]!, v[1]!)).join(' or ')}`;
      return null;
    });
    return parts.every((x) => x) ? parts.join(', ') : where;
  };
  const rulesFor = (id: string): { byColumn: Map<string, DmRule[]>; file: DmRule[] } => {
    const byColumn = new Map<string, DmRule[]>();
    const file: DmRule[] = [];
    const add = (column: string | null, r: DmRule) => {
      const k = column?.toLowerCase() ?? null;
      const list = k === null ? file : byColumn.get(k) ?? [];
      if (k !== null) byColumn.set(k, list);
      if (!list.some((x) => x.says === r.says)) list.push(r);
    };
    const checks = gateChecksOf(doc, id);
    const written = writtenRules(doc, id);
    const modeOf = (c: CheckMode | undefined) => (checks && c ? MODE[c] : 'holds');
    const rc = written.reconcile;
    const rcMode = rc ? modeOf(checks?.reconcile) : null;
    if (rc && rcMode) {
      const from = rc.from === 'gate' ? 'gate' : 'ontology';
      if (rc.key.length === 1) {
        add(rc.key[0]!, { says: 'unique', mode: rcMode, from, detail: `No two rows have the same ${rc.key[0]}.` });
        add(rc.key[0]!, { says: 'never blank', mode: rcMode, from, detail: `Every row has its ${rc.key[0]}.` });
      } else add(null, { says: `one row per ${rc.key.join(' and ')}`, mode: rcMode, from, detail: `No two rows have the same ${rc.key.join(' and ')} together, and none of them is blank.` });
    }
    const sc = written.scope;
    const scMode = sc ? modeOf(checks?.scope) : null;
    if (sc && scMode) {
      const inv = types.find((t) => t.dataset === sc.of);
      const noun = inv ? nounOfKind(inv) : { one: 'row', many: 'rows' };
      const where = sc.from === 'gate' ? whereSaid(sc.of, sc.where) : (() => { const w = rowsOf.get(id)?.where; return w && inv ? conditionSaid(o, inv.dataset, w) : ''; })();
      const invName = display?.datasets?.[sc.of]?.short ?? plainName(sc.of);
      add(sc.own, { says: `${article(noun.one)} in scope`, mode: scMode, from: sc.from === 'gate' ? 'gate' : 'ontology', detail: `${article(noun.one).replace(/^a/, 'A')} in ${invName}${where ? ` (${where})` : ''}. Rows for any other, and ${noun.many} in scope with no row, are counted against a usual day.` });
    }
    const step = checkStepOf(doc, id) as ExpectationsStep | null;
    if (step && step.kind === 'expectations') {
      for (const r of step.rules) {
        const mode: DmMode = r.onFail === 'drop' ? 'drops' : r.onFail === 'warn' ? 'warns' : 'holds';
        const shape = checkShape(r.check);
        if (shape) add(shape.column, { says: shape.says, mode, from: 'check', detail: `${shape.detail}${r.description ? ` ${r.description}` : ''}`, ...(shape.values ? { values: shape.values } : {}) });
        else add(null, { says: r.description ?? r.name.replace(/_/g, ' '), mode, from: 'check', detail: `${r.check}${r.description ? `: ${r.description}` : ''}` });
      }
      if (typeof step.maxDropped === 'number') add(null, { says: `at most ${pct(step.maxDropped)} of rows left out`, mode: 'holds', from: 'check', detail: `If its checks leave out more than ${pct(step.maxDropped)} of the rows, the day stops.` });
    }
    for (const r of rulesOf(o, id)) {
      if (step && step.kind === 'expectations' && step.ontology?.[r.id] === 'off') continue;
      const mode: DmMode = r.action === 'hold' ? 'holds' : r.action === 'drop' ? 'drops' : 'warns';
      const list = (v: readonly string[] | undefined) => (v && v.length <= 6 ? `one of ${v.join(', ')}` : `one of ${v?.length ?? 0} values`);
      const range = r.min !== undefined && r.max !== undefined ? `from ${r.min} to ${r.max}` : r.min !== undefined ? `at least ${r.min}` : `at most ${r.max}`;
      const says = r.kind === 'required' ? 'never blank'
        : r.kind === 'oneOf' ? list(r.values)
          : r.kind === 'range' ? range
            : r.kind === 'when' ? `${list(r.values)} where ${r.when?.column} is ${r.when?.values.join(' or ')}`
              : r.kind === 'closed' ? `only the ${r.entries?.length ?? 0} declared` : r.kind;
      add(r.column, { says, mode, from: 'ontology', detail: `${says.charAt(0).toUpperCase() + says.slice(1)}${r.kind === 'closed' ? `: ${(r.entries ?? []).map((x) => x[0]).join(', ')}` : r.values ? `: ${r.values.join(', ')}` : ''}.`, ...(r.kind === 'oneOf' && r.values ? { values: [...r.values] } : r.kind === 'closed' && r.entries ? { values: r.entries.map((x) => x[0]!) } : {}) });
    }
    for (const [name] of colsOf(id)) {
      const p = propertyOf(o, id, name);
      const bandMode = modeOf(checks?.values);
      for (const band of p?.expect ?? []) {
        if (!bandMode || (band.datasets && !band.datasets.some((x) => x.toLowerCase() === id.toLowerCase()))) continue;
        const [lo, hi] = band.share;
        const v = p?.values?.[band.value] ?? band.value;
        add(name, { says: lo === 0 ? `at most ${Math.round(hi * 100)}% say ${v}` : `${Math.round(lo * 100)}–${Math.round(hi * 100)}% say ${v}`, mode: bandMode, from: 'ontology', detail: `${v} on ${Math.round(lo * 100)}% to ${Math.round(hi * 100)}% of the rows: a written band.` });
      }
      for (const b of p?.bad ?? []) add(name, { says: `${p?.values?.[b] ?? b} is bad`, mode: 'warns', from: 'ontology', detail: `${p?.values?.[b] ?? b} is a bad value: a warning when it rises.` });
    }
    return { byColumn, file };
  };

  const oneOf = (id: string, kind: ObjectType | undefined): string | null => {
    const entry = rowsOf.get(id);
    const rowsKind = entry ? (types.find((t) => t.id === entry.of) ?? kind) : undefined;
    if (entry && rowsKind) {
      const said = entry.where ? conditionSaid(o, rowsKind.dataset, entry.where) : '';
      return `one ${nounOfKind(rowsKind).one}${said ? `: ${said}` : ''}`;
    }
    if (kind?.dataset === id && !extra.includes(kind)) return `one ${nounOfKind(kind).one}`;
    const n = o?.nouns?.[id];
    return n ? `one ${n.one}` : null;
  };

  const evidence = display?.evidence;
  const empty = { rowsToday: null, rowsUsual: null, past: [], days: [], counts: [], heads: [], state: 'none' as DmState };
  const datasets: DmDataset[] = sources.filter((s) => kindOf.has(s.id)).map((s) => {
    const kind = allTypes.find((t) => t.id === kindOf.get(s.id));
    const said = rulesFor(s.id);
    const columns = columnsOf(s.id, kind).map((c) => ({ ...c, rules: said.byColumn.get(c.name.toLowerCase()) ?? [] }));
    const ev = evidence?.datasets[s.id];
    return {
      id: s.id,
      short: display?.datasets?.[s.id]?.short ?? plainName(s.id),
      description: s.description ?? '',
      flow: flowOf(s.id),
      one: oneOf(s.id, kind),
      kind: kindOf.get(s.id)!,
      columns,
      checks: checksOf(s.id, kind, columns),
      fileRules: said.file,
      builds: [...outputs].filter(([, from]) => from.includes(s.id)).map(([id]) => id).sort(),
      fixed: !inputs.daily.has(s.id),
      ...(ev ? { control: ev.id, controlName: ev.name } : {}),
      ...empty,
    };
  });
  // A file described ahead of its data (ADR 0027 §5): drawn in the kind its key names, dashed until it arrives.
  for (const a of o?.awaited ?? []) {
    if (ids.has(a.id)) continue;
    const said = display?.datasets?.[a.id]?.kind;
    const kind = types.find((t) => t.id === said) ?? types.find((t) => t.key.length === 1 && a.key.includes(t.key[0]!)) ?? types.find((t) => a.columns.some((c) => t.key.includes(c.column)));
    if (!kind) continue;
    const day = inputs.since?.(`awaited:${a.id}`) ?? null;
    datasets.push({
      id: a.id,
      short: display?.datasets?.[a.id]?.short ?? a.name,
      description: a.description ?? '',
      flow: doc.name,
      one: `one ${a.row.one}`,
      kind: kind.id,
      columns: a.columns.map((c) => ({ name: c.column, title: c.title ?? plainName(c.column), meaning: c.description, type: 'TEXT', labels: {}, bad: [], role: a.key.includes(c.column) ? 'key' : 'text', unit: null, rules: [] })),
      checks: [],
      fileRules: [],
      builds: [],
      fixed: false,
      ...(day ? { awaited: day } : { awaited: '' }),
      ...empty,
      state: 'awaited',
    });
  }
  const shown = new Set(datasets.map((d) => d.id));
  const kinds: DmKind[] = allTypes.map((t) => {
    const n = extra.includes(t) ? (loose.length === 1 && o?.nouns?.[t.dataset] ? o.nouns[t.dataset]! : { one: 'file', many: 'files' }) : nounOfKind(t);
    const mine = datasets.filter((d) => d.kind === t.id).map((d) => d.id);
    return {
      id: t.id,
      name: t.name,
      plural: n.many,
      noun: n.one,
      icon: display?.kinds?.[t.id]?.icon ?? iconFor(t),
      dataset: t.dataset,
      key: [...t.key],
      datasets: [...mine.filter((d) => d === t.dataset), ...mine.filter((d) => d !== t.dataset)],
      count: null,
    };
  }).filter((k) => k.datasets.length > 0);

  // The joins: each relation the ontology names, on its own files; then the display file's; then every column that
  // holds another kind's key; then what each file is evidence for.
  const joins: DmJoin[] = [];
  const has = (from: string, col: string | null) => joins.some((j) => j.from === from && j.col === col);
  const typeOf = (id: string) => types.find((t) => t.id === id);
  for (const l of o?.linkTypes ?? []) {
    const a = typeOf(l.from);
    const b = typeOf(l.to);
    if (!a || !b || !shown.has(a.dataset) || !shown.has(b.dataset)) continue;
    for (const [col, toCol] of l.on) if (!has(a.dataset, col)) joins.push({ from: a.dataset, col, to: b.dataset, toCol, rel: l.name.toLowerCase(), since: inputs.since?.(`link:${l.id}`) ?? null });
  }
  for (const j of display?.joins ?? []) {
    if (shown.has(j.from) && shown.has(j.to) && !has(j.from, j.col)) joins.push({ from: j.from, col: j.col, to: j.to, toCol: j.toCol, rel: j.rel, since: null });
  }
  // A control's feed drawn among the controls joins them to the objects its rows are, in the evidence's own words (the
  // control checks the application: TLS, a row an application); a column naming another file's key is otherwise only
  // about it (a finding names an application).
  const checking = (d: DmDataset, t: ObjectType) => !!evidence?.datasets[d.id] && d.kind === evidence.kind && rowsOf.get(d.id)?.of === t.id;
  for (const d of datasets) {
    for (const c of d.columns) {
      const t = keyCols.get(c.name.toLowerCase());
      if (!t || t.dataset === d.id || !shown.has(t.dataset) || has(d.id, c.name)) continue;
      joins.push({ from: d.id, col: c.name, to: t.dataset, toCol: t.key[0]!, rel: checking(d, t) && t.id !== d.kind ? (evidence?.checks ?? 'checks') : 'about', since: null });
    }
  }
  const evKind = evidence ? typeOf(evidence.kind) : undefined;
  if (evidence && evKind && shown.has(evKind.dataset)) {
    for (const id of Object.keys(evidence.datasets)) if (shown.has(id)) joins.push({ from: id, col: null, to: evKind.dataset, toCol: evKind.key[0] ?? '', rel: evidence.rel ?? 'evidence for', since: null });
  }

  // The relations between kinds: the joins grouped by the kinds they join and their words.
  const kindOfDs = new Map(datasets.map((d) => [d.id, d.kind]));
  const shortOf = new Map(datasets.map((d) => [d.id, d.short]));
  const groups = new Map<string, DmJoin[]>();
  for (const j of joins) {
    const key = `${kindOfDs.get(j.from)}|${kindOfDs.get(j.to)}|${j.rel}`;
    groups.set(key, [...(groups.get(key) ?? []), j]);
  }
  // the files a relation is said of: by name while they are few ("Findings and Exceptions"), else counted
  const namesSaid = (names: string[]) => (names.length > 3 ? `${names.length} datasets` : names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0] ?? '');
  const relations: DmRelation[] = [...groups.entries()].map(([key, js]) => {
    const [from, to, name] = key.split('|') as [string, string, string];
    const toKind = kinds.find((k) => k.id === to);
    const noun = toKind?.noun ?? to;
    const own = js.length === 1 && kinds.find((k) => k.id === from)?.dataset === js[0]!.from;
    const label = name === 'about'
      ? `${namesSaid([...new Set(js.map((j) => shortOf.get(j.from) ?? j.from))])} name ${article(noun)}`
      : name === (evidence?.rel ?? 'evidence for') && js.every((j) => j.col === null)
        ? `${name} · ${js.length} datasets`
        : own || js.length > 1 ? name : `${shortOf.get(js[0]!.from)} ${name} ${article(noun)}`;
    const since = js.map((j) => j.since).filter((x): x is string => !!x).sort()[0] ?? null;
    return { from, to, name, label, joins: js.length, since, via: js.map((j) => ({ ds: j.from, col: j.col })) };
  });

  const stepOf = new Map<string, StepDef>(doc.steps.map((s) => [s.id, s]));
  // The steps between a file and an output, the file's side first: back from the output through what each step reads,
  // the shortest way.
  const viaOf = (out: string, file: string): string[] => {
    const toward = new Map<string, string>();
    const seen = new Set([out]);
    const queue = [out];
    while (queue.length && !seen.has(file)) {
      const at = queue.shift()!;
      for (const i of stepOf.get(at)?.inputs ?? []) if (!seen.has(i)) (seen.add(i), toward.set(i, at), queue.push(i));
    }
    const chain: string[] = [];
    for (let at = toward.get(file); at && at !== out; at = toward.get(at)) chain.push(at);
    return chain;
  };
  const outs: DmOutput[] = [...outputs].map(([id, from]) => {
    const st = stepOf.get(id)!;
    const c = doc.contracts?.[id];
    return {
      id, reads: [...st.inputs], about: st.dataset?.description ?? st.description ?? null, from,
      via: Object.fromEntries(from.map((f) => [f, viaOf(id, f)])),
      product: c ? { version: c.version, purpose: c.description?.purpose ?? null, columns: c.columns.length } : null,
      flow: doc.flows?.find((f) => f.steps.includes(id))?.name ?? doc.name,
      rows: null, waiting: false,
    };
  });

  return { estate: doc.name, day: null, kinds, datasets, joins, relations, outputs: outs, month: [], markers: [] };
}

// ------------------------------------------------------------------ the day, as the page adds it

/** A file's day on the map from the month's cell (core/month.ts): a hold is the day's wait while the day waits, and
 * its decision once decided; a day with no run is none. */
export function dayOfCell(cell: CellState | null, waits: boolean): DmDay | null {
  if (cell === null || cell === 'absent') return null;
  if (cell === 'held' || cell === 'refused') return waits ? 'waiting' : 'decided';
  if (cell === 'unusual') return 'warn';
  if (cell === 'unlearned') return 'note';
  return 'ok';
}

/** The usual rows of a file: the tenth and ninetieth percentiles of its days before, where it has three or more. */
export function usualOf(counts: readonly (number | null)[]): [number, number] | null {
  const xs = counts.filter((x): x is number => x !== null).sort((a, b) => a - b);
  if (xs.length < 3) return null;
  const at = (q: number) => {
    const k = (xs.length - 1) * q;
    const f = Math.floor(k);
    const c = Math.min(f + 1, xs.length - 1);
    return xs[f]! + (xs[c]! - xs[f]!) * (k - f);
  };
  return [Math.round(at(0.1)), Math.round(at(0.9))];
}
