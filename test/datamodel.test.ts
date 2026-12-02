/**
 * The Data model's map (ADR 0028 §9): the kinds, files, joins and relations read from a flow's document, its data list's
 * columns and its display file (core/datamodel.ts), on Larkspur as the tour and the planted month draw it.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkShape, dataModelOf, dataModelProblems, dayOfCell, iconFor, isDataModelFile, plainName, rowBounds, usualOf, type DataModelFile } from '../src/core/datamodel.js';
import { loadFlowDir } from './helpers/notebooks.js';

const dir = new URL('../examples/larkspur/', import.meta.url);
const list = JSON.parse(readFileSync(new URL('data.json', dir), 'utf8')) as { sources: Record<string, { columns: [string, string][]; file?: string }> };
const display = JSON.parse(readFileSync(new URL('datamodel.json', dir), 'utf8')) as DataModelFile;
const fixed = new Set(['control_catalog', 'control_requirements', 'platforms', 'platform_links']);
const inputs = (withDisplay: boolean) => ({ columns: (s: string) => list.sources[s]?.columns, daily: new Set(Object.keys(list.sources).filter((s) => !fixed.has(s))), display: withDisplay ? display : null });

describe('the display file', () => {
  it("is Larkspur's, good, and refused where it isn't one", () => {
    expect(dataModelProblems(display)).toEqual([]);
    expect(isDataModelFile({ format: 'smaltfl-datamodel/1', kinds: { x: { icon: 'rocket' } } })).toBe(false);
    expect(dataModelProblems({ format: 'smaltfl-datamodel/0', more: 1, joins: [{ from: 'a' }] })).toEqual([
      'format is "smaltfl-datamodel/0", not smaltfl-datamodel/1',
      'no field more',
      'joins[0] needs from, col, to, toCol and rel',
    ]);
  });
});

describe("Larkspur's map", async () => {
  const doc = await loadFlowDir(dir);

  it('draws its five kinds, each with the files that describe it, its own first: the applications their register, the controls their catalogue and each one’s evidence', () => {
    const m = dataModelOf(doc, inputs(true));
    expect(m.kinds.map((k) => [k.id, k.icon, k.plural, k.datasets[0], k.datasets.length])).toEqual([
      ['org_unit', 'org', 'units', 'hr_org_units', 1],
      ['person', 'person', 'people', 'hr_people', 1],
      ['application', 'app', 'applications', 'cmdb_apps', 1],
      ['platform', 'platform', 'platforms', 'platforms', 3],
      ['control', 'control', 'controls', 'control_catalog', 16],
    ]);
  });

  it('ties a file the ontology ties to no kind to the narrower kind whose key it carries, or to its flow’s', () => {
    // Without the display file: exceptions carry an application and a control, mappings a control, links a platform.
    const m = dataModelOf(doc, inputs(false));
    const kind = (id: string) => m.datasets.find((d) => d.id === id)?.kind;
    expect([kind('exceptions'), kind('control_requirements'), kind('platform_links'), kind('cloud_assets'), kind('findings')]).toEqual(['control', 'control', 'platform', 'platform', 'application']);
  });

  it('says what one row is, what each file builds and what it is evidence for', () => {
    const m = dataModelOf(doc, inputs(true));
    const ar = m.datasets.find((d) => d.id === 'access_reviews')!;
    expect(ar.short).toBe('Access reviews');
    expect(ar.flow).toBe('Evidence feeds');
    // Drawn among the controls, a row of it is still one application, as its rows entry says.
    expect(ar.kind).toBe('control');
    expect(ar.one).toBe('one application: data class card data or personal data or confidential · lifecycle live or retiring');
    expect(ar.builds).toHaveLength(11);
    expect([ar.control, ar.controlName]).toEqual(['access_review', 'Quarterly access review']);
    expect(ar.columns.find((c) => c.name === 'app_id')?.role).toBe('key');
    expect(ar.checks.map((c) => c.says)).toContain('One row per application in scope');
    expect(m.datasets.find((d) => d.id === 'control_catalog')?.fixed).toBe(true);
    // Nothing of the day until the page adds it.
    expect([ar.rowsToday, ar.state, ar.days]).toEqual([null, 'none', []]);
  });

  it('joins kinds by the relations the ontology names, the display file’s, the keys files carry and their evidence', () => {
    const m = dataModelOf(doc, inputs(true));
    const rel = (from: string, to: string) => m.relations.filter((r) => r.from === from && r.to === to).map((r) => `${r.name}: ${r.label}`);
    expect(rel('application', 'org_unit')).toEqual(['owned by: owned by']);
    expect(rel('person', 'org_unit')).toEqual(['works in: works in']);
    expect(rel('control', 'person')).toEqual(['approved by: Exceptions approved by a person']);
    expect(rel('platform', 'application')).toEqual(['about: Cloud assets name an application']);
    // A control checks the applications its evidence has a row for (TLS); a file of findings or exceptions names one.
    expect(rel('control', 'application')).toEqual(['about: Findings and Exceptions name an application', 'checks: checks']);
    expect(rel('application', 'control')).toEqual([]);
    expect(rel('control', 'control')).toContain('evidence for: evidence for · 13 datasets');
    expect(m.outputs).toHaveLength(40);
  });

  it('says what each column’s values must be, once, at what breaking the rule does: the gate’s key and scope, then the check step’s, then the ontology’s', () => {
    const m = dataModelOf(doc, inputs(true));
    const said = (ds: string, col: string) => m.datasets.find((d) => d.id === ds)!.columns.find((c) => c.name === col)!.rules.map((r) => `${r.says} · ${r.mode} · ${r.from}`);
    // The gate reconciles Findings by finding_id; its scope is the CMDB's applications not SaaS and not retired.
    expect(said('findings', 'finding_id')).toEqual(['unique · holds · gate', 'never blank · holds · gate']);
    expect(said('findings', 'app_id')).toEqual(['an application in scope · holds · gate', 'never blank · drops · check']);
    expect(said('findings', 'severity')).toEqual(['one of critical, high, medium, low, info · drops · check']);
    expect(m.datasets.find((d) => d.id === 'findings')!.columns.find((c) => c.name === 'app_id')!.rules[0]!.detail).toContain('(not software as a service, not retired)');
    // A feed's key is its rows entry's: the key never blank is the gate's, and the check step's says it again.
    expect(said('tls', 'app_id')).toEqual(['unique · holds · ontology', 'never blank · holds · ontology', 'an application in scope · holds · ontology']);
    expect(said('tls', 'status')).toEqual(['one of pass, fail, not_assessed · drops · check', 'at most 5% say Not assessed · holds · ontology', 'Fail is bad · warns · ontology']);
    // The catalogue's control_id is closed: only the controls the ontology declares.
    expect(said('control_catalog', 'control_id')).toContain('only the 14 declared · holds · ontology');
    // A key of several columns, and the most rows the check step may leave out, are the whole file's.
    expect(m.datasets.find((d) => d.id === 'cloud_assets')!.fileRules.map((r) => r.says)).toEqual(['one row per account_id and app_tag', 'at most 5% of rows left out']);
  });

  it('gives each output the steps between each file and it, and says which are data products', () => {
    const m = dataModelOf(doc, inputs(true));
    const o = (id: string) => m.outputs.find((x) => x.id === id)!;
    expect(o('fact_finding').via.findings).toEqual(['findings_checked', 'fact_finding_rows']);
    expect(o('fact_finding').product?.version).toBe('1.0.0');
    expect(o('findings_checked').via.findings).toEqual([]);
    expect(o('findings_checked').product).toBeNull();
    expect(m.outputs.filter((x) => x.from.includes('findings') && x.product).map((x) => x.id).sort()).toEqual(['app_scorecard', 'fact_control_status', 'fact_finding', 'failing_by_unit', 'org_posture', 'remediation_queue']);
  });
});

describe('a check step’s rule, read for the map', () => {
  it('reads the shapes a rule about one column takes, and nothing else', () => {
    expect(checkShape('app_id IS NOT NULL')).toEqual({ column: 'app_id', says: 'never blank', detail: 'Never blank.' });
    expect(checkShape("lower(severity) IN ('critical', 'high')")).toEqual({ column: 'severity', says: 'one of critical, high', detail: 'One of critical, high, in any case.', values: ['critical', 'high'] });
    expect(checkShape("status IN ('it''s', 'b')")?.says).toBe("one of it's, b");
    expect(checkShape("v IN ('a','b','c','d','e','f','g')")?.says).toBe('one of 7 values');
    expect(checkShape('score BETWEEN 0 AND 100')?.says).toBe('from 0 to 100');
    expect(checkShape('days >= 1')?.says).toBe('at least 1');
    expect(checkShape("event_time >= DATE '2024-01-01' AND x > 1")).toBeNull();
    expect(checkShape("a IN ('x', b)")).toBeNull();
  });
});

describe('where the judge tells a day’s rows', () => {
  // A count's distance in typical misses on the log scale, as NormalRanges judges a count.
  const ranges = (centre: number, spread: number) => ({ distance: (_r: unknown, v: number) => (Math.log(Math.max(v, 1e-9)) - Math.log(centre)) / spread });
  it('widens the range by what isn’t material in a gated flow, and finds where a day is wrong', () => {
    const judge = { checks: { amount: 'hold' } as never, scale: 'volume' as const };
    // A history with almost no spread (an inventory): six misses out lies inside the twentieth, so a day outside the band pauses.
    const tight = rowBounds(ranges(2414, 0.002), { expected: 2414, low: 2404, high: 2424 }, judge)!;
    expect([Math.round(tight.low), Math.round(tight.high)]).toEqual([2293, 2535]);
    expect([Math.round(tight.wrongBelow), Math.round(tight.wrongAbove!)]).toEqual([2293, 2535]);
    expect(tight.pauses).toBe(true);
    // A wide history: the range is its own, and a day pauses past six misses, or under a tenth of the expected rows.
    const wide = rowBounds(ranges(8000, 0.05), { expected: 8000, low: 7000, high: 9100 }, judge)!;
    expect([wide.low, wide.high]).toEqual([7000, 9100]);
    expect(Math.round(wide.wrongBelow)).toBe(Math.round(8000 * Math.exp(-0.3)));
    expect(Math.round(wide.wrongAbove!)).toBe(Math.round(8000 * Math.exp(0.3)));
  });
  it('says a warn check never pauses, an off check isn’t told, and a flow with no gates widens nothing', () => {
    expect(rowBounds(ranges(100, 0.1), { expected: 100, low: 80, high: 120 }, { checks: { amount: 'warn' } as never, scale: 'volume' })!.pauses).toBe(false);
    expect(rowBounds(ranges(100, 0.1), { expected: 100, low: 80, high: 120 }, { checks: { amount: 'off' } as never, scale: 'volume' })).toBeNull();
    const plain = rowBounds(ranges(100, 0.1), { expected: 100, low: 98, high: 102 }, { checks: null, scale: 'fixed' })!;
    expect([plain.low, plain.high, plain.pauses]).toEqual([98, 102, true]);
  });
});

describe('the day, as the page adds it', () => {
  it('marks a held day as waiting until decided, and says a day with no run is none', () => {
    expect([dayOfCell('held', true), dayOfCell('held', false), dayOfCell('refused', true), dayOfCell('unusual', false), dayOfCell('unlearned', false), dayOfCell('ok', false), dayOfCell('absent', false), dayOfCell(null, false)])
      .toEqual(['waiting', 'decided', 'waiting', 'warn', 'note', 'ok', null, null]);
  });

  it('reads a usual range from three days or more', () => {
    expect(usualOf([10, null])).toBeNull();
    expect(usualOf([1433, 1434, 1435, 1436, 1437, null, 1438])).toEqual([1434, 1438]);
  });

  it('names an id as people read it and gives each kind an icon', () => {
    expect([plainName('pentest_schedule'), plainName('edr_coverage'), plainName('hr_org_units')]).toEqual(['Pentest schedule', 'EDR coverage', 'HR org units']);
    expect([iconFor({ id: 'vendor', name: 'Supplier' }), iconFor({ id: 'zzz', name: 'Thing' })]).toEqual(['vendor', 'box']);
  });
});

describe("Evidence feeds' page, a flow of the evidence alone", () => {
  it('draws the controls the display file describes though its ontology has no catalogue: a kind with no register', async () => {
    const feeds = new URL('../examples/larkspur/feeds/', import.meta.url);
    const doc = await loadFlowDir(feeds);
    const data = JSON.parse(readFileSync(new URL('data.json', feeds), 'utf8')) as { sources: Record<string, { columns: [string, string][] }> };
    const m = dataModelOf(doc, { columns: (s) => data.sources[s]?.columns, daily: new Set(Object.keys(data.sources).filter((s) => !fixed.has(s))), display });
    const kind = (id: string) => m.kinds.find((k) => k.id === id)!;
    // The applications are their register alone, as on the estate's own page; the feeds are the controls'.
    expect(kind('application').datasets).toEqual(['cmdb_apps']);
    expect([kind('control').name, kind('control').dataset, kind('control').datasets.length]).toEqual(['Control', '', 13]);
    // A feed still has a row an application, and checks the applications its rows are.
    const tls = m.datasets.find((d) => d.id === 'tls')!;
    expect([tls.kind, tls.one?.split(':')[0]]).toEqual(['control', 'one application']);
    expect(m.joins.find((j) => j.from === 'tls' && j.to === 'cmdb_apps')?.rel).toBe('checks');
  });
});

describe('a flow whose ontology names no kinds of thing', () => {
  it('draws its file in a kind of its own, called by what its rows are', async () => {
    const doc = await loadFlowDir(new URL('../examples/security-signins/', import.meta.url));
    const signins = JSON.parse(readFileSync(new URL('../examples/security-signins/data.json', import.meta.url), 'utf8')) as { sources: Record<string, { columns: [string, string][] }> };
    const m = dataModelOf(doc, { columns: (s) => signins.sources[s]?.columns, daily: new Set(['auth']) });
    expect(m.kinds.map((k) => [k.id, k.datasets])).toEqual([['files', ['auth']]]);
    expect(m.datasets.map((d) => d.kind)).toEqual(['files']);
  });
});
