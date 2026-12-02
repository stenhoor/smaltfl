#!/usr/bin/env node
// The prototype's data file, made from a built demo of the app (tools/three-jobs/DATA.md is its contract).
//
//   node tools/three-jobs/scripts/make-data.mjs <built app data dir> [--out FILE] [--no-engine]
//
// <built app data dir> is the `data/` folder of a built app (`npm run build:app -- --variant tour`, or dist/site/app/data):
// loads.json, month.json, flow.json, the histories and loads/. It is read and never written. The output is
// tools/three-jobs/app/js/data.js, one statement: `window.DATA = {...};`. The same folder gives the same bytes; nothing is
// fetched; nothing is estimated.
//
// How it reads the folder. Every answer the app has a function for comes from that function: the script bundles the
// app's own core (src/core, and the data list's reader in src/app/datalist.ts) with esbuild as it starts, the way
// scripts/data/record.mjs does, and calls it. What the page itself works out in src/app/main.ts (a day as the calendar
// says it, a day's findings, its timeline, its versions) is written here again on those core functions, each with the
// name of the function it follows, and was held to the app's own month screen day by day when it was written.
//
// The published tables (`published`: the group's and the segments' scores, what fails where) are in no file of the
// folder: only a run makes them. So the script runs the flow again in the engine (smaltdb, as `npm run deps` installs
// it) on the folder's own files for a few days, and takes a table only where its content hash is the recorded run's.
// `--no-engine` leaves `published` out, and says so in `meta`.
//
// What the learned checks counted (`learned`) is the app's own functions called on each day's verdict told again; for
// the classifier, the kept rows the recorder kept in the engine are made again from the folder's files and held to the
// first-day answers the build shipped (see "the classifier's kept rows, made again" below).
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../../..');
const argv = process.argv.slice(2);
const flag = (name) => { const i = argv.indexOf(name); if (i < 0) return false; argv.splice(i, 1); return true; };
const option = (name) => { const i = argv.indexOf(name); if (i < 0) return undefined; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const NO_ENGINE = flag('--no-engine');
const OUT = resolve(option('--out') ?? join(HERE, '../app/js/data.js'));
const DIR = argv[0] ? resolve(argv[0]) : null;
if (!DIR || !existsSync(join(DIR, 'loads.json'))) {
  console.error('usage: node tools/three-jobs/scripts/make-data.mjs <built app data dir> [--out FILE] [--no-engine]\n  the folder is a built app’s data/: it has loads.json, month.json and flow.json');
  process.exit(2);
}
/** The most the data file may weigh, in bytes. */
const BUDGET = 520_000;

// ------------------------------------------------------------------ the app's own code, bundled as the script starts

const src = (p) => JSON.stringify(join(ROOT, p));
const CORE = ['across', 'agree', 'ahead', 'apart', 'brief', 'calendar', 'catalogue', 'combos', 'context', 'datamodel', 'days', 'decision', 'document', 'events', 'explain', 'fill', 'gates', 'history', 'hold', 'inforce', 'levels', 'measures', 'month', 'news', 'ontology', 'ontologypage', 'overview', 'plan', 'policy', 'posture', 'register', 'rules', 'step', 'tiers', 'told'];
const CORE_ENTRY = `${CORE.map((m) => `export * as ${m} from ${src(`src/core/${m}.ts`)};`).join('\n')}\nexport * as datalist from ${src('src/app/datalist.ts')};\n`;
const ENGINE_ENTRY = `
export { Database } from 'smaltdb/engine';
import '@smaltworks/smaltql/register';
export { default as io } from '@smaltdb/io';
export { default as external } from '@smaltdb/external';
export { default as parquet } from '@smaltdb/parquet';
export { default as smaltfl } from ${src('src/plugin/index.ts')};
export { pinFile, runFlow } from ${src('src/index.ts')};
export { pinnedDdl } from ${src('examples/sources.ts')};
export { contextKnown } from ${src('src/core/context.ts')};
export { addFlow, addProblems } from ${src('src/core/catalogue.ts')};
`;
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
const smaltdbVersion = () => JSON.parse(readFileSync(join(ROOT, 'node_modules/smaltdb/package.json'), 'utf8')).version;

/** Bundle an entry for Node and load it. The bundle sits in the build's own cache folder, where the engine's packages
 * resolve, and is removed when the script ends (scripts/data/record.mjs does the same). */
async function bundled(name, contents, external = []) {
  let esbuild;
  try {
    esbuild = await import('esbuild');
  } catch {
    throw new Error('esbuild isn’t installed: run `npm ci` at the repository root first');
  }
  const cache = join(ROOT, 'node_modules/.cache/smaltfl');
  mkdirSync(cache, { recursive: true });
  const outfile = join(cache, `three-jobs.${process.pid}.${name}.mjs`);
  process.on('exit', () => rmSync(outfile, { force: true }));
  await esbuild.build({
    stdin: { contents, resolveDir: ROOT, sourcefile: `three-jobs-${name}.ts`, loader: 'ts' },
    bundle: true, platform: 'node', format: 'esm', target: 'node20', outfile, external, logLevel: 'warning',
    define: { __PLUGIN_VERSION__: JSON.stringify(pkg.version), ...(external.length ? { __SMALTDB_VERSION__: JSON.stringify(smaltdbVersion()) } : {}) },
  });
  return import(pathToFileURL(outfile).href);
}

const C = await bundled('core', CORE_ENTRY);

// ------------------------------------------------------------------ the folder

const bytesOf = (f) => readFileSync(join(DIR, f));
const J = (f) => JSON.parse(bytesOf(f).toString('utf8'));
const sha256 = (b) => createHash('sha256').update(b).digest('hex');
const raw = J('loads.json');
const list = C.datalist.readDataList(raw);
if (!list.flow || !list.recorded) throw new Error(`${DIR}/loads.json names no flow document or no recorded month: this isn’t a build with a month recorded`);
const rec = J(list.recorded.path);
if (!C.month.isMonthFile(rec)) throw new Error(`${list.recorded.path} isn’t a recorded month (${C.month.MONTH_FORMAT})`);
/** The flow as kept: its rules as shipped, with its dated change sets beside them. */
const doc = J(list.flow.path);
const days = list.loads.map((l) => l.day);
const dayIndex = new Map(days.map((d, i) => [d, i]));
const first = days[0];
const last = days.at(-1);
/** The record as kept (`main.ts` allEntries), and as the month reads its days (`readEntries`: a declared change's own
 * step is no finding of its first day). */
const all = C.month.layered(rec);
const entries = C.across.asDeclared(all);
const period = doc.publish?.period ?? null;
const judged = list.judged;
/** The rules in force on the last day as known at the record's now: what the files' rules and the map are read from. */
const final = C.inforce.inForce(doc, last, rec.now);
/** The rules as shipped, before any change set: what stood on the first day. */
const shipped = C.inforce.inForce(doc, first, `${first}T00:00:00Z`);

/** A CSV file's records (RFC 4180: quoted fields, doubled quotes, a line break inside quotes). */
function csvRecords(text) {
  const out = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false; } else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.length > 1 || row[0] !== '') out.push(row);
      row = [];
    } else field += ch;
  }
  if (field !== '' || row.length) { row.push(field); out.push(row); }
  return out;
}
const csvCache = new Map();
function csvOf(path) {
  if (!csvCache.has(path)) {
    const records = existsSync(join(DIR, path)) ? csvRecords(bytesOf(path).toString('utf8')) : null;
    csvCache.set(path, records ? { columns: (records[0] ?? []).map((c) => c.trim()), rows: records.slice(1) } : null);
  }
  return csvCache.get(path);
}

// ------------------------------------------------------------------ words, as the app says them

const { dayMid, dayShort } = C.days;
const fmt = (n) => n.toLocaleString('en-US');
const plural = (n, one, many = `${one}s`) => `${fmt(n)} ${n === 1 ? one : many}`;
const lower = (s) => s.toLowerCase();
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const weekday = (day) => WEEKDAYS[new Date(`${day}T12:00:00Z`).getUTCDay()];
const monthName = (m) => new Date(`${m}-01T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const principals = doc.policies?.principals ?? [];
const personName = (id) => principals.find((x) => x.id === id)?.name ?? (!doc.policies && id === 'owner' ? 'Owner' : id);
const whoSaid = (as) => (as === 'build' ? 'The build' : personName(as));
const flowName = (id) => (id === '' ? doc.name : (doc.flows?.find((f) => f.id === id)?.name ?? id));
const flowIdOf = (origin) => C.document.flowOf(doc, origin)?.id ?? '';
const isFile = (origin) => doc.sources.some((x) => lower(x.id) === lower(origin));
/** The file each of its own steps reads alone (`main.ts` ownFiles): its fill, its checks. */
const fileOf = new Map();
for (const r of C.tiers.tierRows(doc)) if (r.kind === 'file') for (const o of r.origins.slice(1)) fileOf.set(lower(o), r.id);
const subject = (origin) => fileOf.get(lower(origin)) ?? origin;
const nounOf = (id) => final.ontology?.nouns?.[id] ?? (final.ontology?.awaited ?? []).find((a) => a.id === id)?.row ?? { one: 'row', many: 'rows' };
/** The flow's own calendar: what names a day (a holiday, a recurring day such as Patch Tuesday). */
const calendar = C.calendar.resolveCalendar(doc.calendar, false);

// ------------------------------------------------------------------ the map's model: kinds, files, joins, outputs

const register = C.register.registerOf(doc, { today: last, asOf: null });
const model = C.datamodel.dataModelOf(final, {
  columns: (s) => raw.sources[s]?.columns,
  daily: new Set(list.daily),
  display: list.datamodel ?? null,
  since: (key) => C.register.sinceOf(register.entries, key, last)?.change.from ?? null,
});
const shortOf = (id) => model.datasets.find((d) => d.id === id)?.short ?? C.datamodel.plainName(id);
/** A dataset as a line names it: a file by its short name, a file's own step by its file's, any other step by its id read plainly. */
const calledOf = (origin) => shortOf(subject(origin));

// ------------------------------------------------------------------ a day as the calendar says it (main.ts, on the core)

const runDay = C.month.runDay;
const isRestate = C.month.isRestate;
const manifestOf = (hash) => rec.manifests[hash] ?? null;
/** `main.ts` sentSources: the files a version's delivery and those before it sent again, once each. */
const sentSources = (versions, upTo) => [...new Set(versions.slice(1, upTo).flatMap((f) => (f.delivery ? [f.delivery.source] : [])))];

/**
 * The month as the record stood at a moment: every day as the calendar says it, with what the page works out to say it
 * (a day's versions, its pause, the restatement that named it). `known` is the record's entries by then; all of them
 * for the month as it stands at the record's now.
 */
function monthAt(all) {
  const entries = C.across.asDeclared(all);
  const month = C.month.monthOf(days, entries, { at: null, judged });
  const runsBy = C.month.runsByDay(entries);
  const pauses = C.hold.pausesOf(all, period);
  const pauseByKey = new Map(pauses.map((p) => [p.key, p]));

  /** `main.ts` restatementOf: the latest restatement that names a day. */
  function restatementOf(day) {
    for (let i = all.length - 1; i >= 0; i--) {
      const e = all[i];
      if (e.kind !== 'restate' || !isRestate(e.about)) continue;
      const t = e.about.days.find((d) => d.day === day);
      if (t) return { entry: e, ticked: true, same: false, manifest: t.manifest, passes: t.passes };
      const kept = e.about.kept.find((d) => d.day === day);
      if (kept) return { entry: e, ticked: false, same: false, manifest: kept.manifest, passes: false };
      const same = e.about.same.find((d) => d.day === day);
      if (same) return { entry: e, ticked: false, same: true, manifest: same.manifest, passes: false };
    }
    return null;
  }
  const restatedKeyOf = (changes, files) => `${[...changes].sort().join(',')}|${JSON.stringify(Object.entries(files ?? {}).sort())}`;
  const restatedKey = (e) => (e.about?.outcome === 'restated' && Array.isArray(e.about.restates?.changes) ? restatedKeyOf(e.about.restates.changes, e.about.inputs?.files) : null);
  const fileVersionOf = (vs, files) => (!files ? -1 : vs.findIndex((v) => Object.entries(v.files).every(([id, f]) => files[id] === undefined || files[id] === f.sha256)));
  /** `main.ts` versionsOfLoad: a day's first files, then the files as each later delivery left them, then each time it
   * was run again under rules changed since. */
  function versionsOfLoad(day) {
    const l = list.loads.find((x) => x.day === day);
    if (!l) return [];
    const ds = C.datalist.deliveriesOf(list, day);
    const out = C.datalist.versionsOfDay({ ...l, files: l.files ?? {} }, ds).map((files, i) => ({ files, delivery: i ? ds[i - 1] : null, restated: null }));
    const n = out.length;
    for (const e of all) {
      if (e.kind !== 'run' || runDay(e) !== day) continue;
      const key = restatedKey(e);
      if (!key || out.some((v) => v.restated?.key === key)) continue;
      out.push({ files: out[Math.max(0, fileVersionOf(out.slice(0, n), e.about.inputs?.files))].files, delivery: null, restated: { key, of: e.about.restates.of, changes: [...e.about.restates.changes], first: e } });
    }
    return out;
  }
  /** `main.ts` runsOfVersions: every run of a day the record holds, with the version of the day it read. */
  function runsOfVersions(day) {
    const vs = versionsOfLoad(day);
    return all.filter((e) => e.kind === 'run' && runDay(e) === day && e.about.outcome !== 'derived').map((e) => {
      const key = restatedKey(e);
      const i = key ? vs.findIndex((v) => v.restated?.key === key) : fileVersionOf(vs.filter((v) => !v.restated), e.about?.inputs?.files);
      return { e, v: i >= 0 ? i + 1 : null };
    });
  }
  const released = new Set(all.flatMap((e) => (e.kind === 'release' && e.about?.outcome === 'applied' ? [String(e.about.manifest)] : [])));
  function restatementOfRuns(manifests) {
    for (let i = all.length - 1; i >= 0; i--) {
      const e = all[i];
      if (e.kind !== 'restate' || !isRestate(e.about)) continue;
      const t = e.about.days.find((d) => manifests.has(d.manifest));
      if (t) return { entry: e, ticked: true, passes: t.passes, same: false };
      if (e.about.kept.some((d) => manifests.has(d.manifest))) return { entry: e, ticked: false, passes: false, same: false };
      if (e.about.same.some((d) => manifests.has(d.manifest))) return { entry: e, ticked: false, passes: false, same: true };
    }
    return null;
  }
  /** `main.ts` versionFacts: every version of a day and what became of it. */
  function versionFacts(day) {
    const runs = runsOfVersions(day);
    return versionsOfLoad(day).map((ver, i) => {
      const mine = runs.filter((x) => x.v === i + 1).map((x) => x.e);
      const manifests = new Set(mine.map((e) => e.about.manifest).filter((m) => typeof m === 'string'));
      if (ver.restated) {
        const run = mine[0] ?? ver.restated.first;
        const holds = (run.about.holds ?? []).filter((x) => x.by !== 'restated');
        const r = restatementOfRuns(manifests);
        return { v: i + 1, delivery: null, first: run, decided: null, published: !!r?.ticked && r.passes, restated: { changes: ver.restated.changes, passes: !holds.length, hold: holds[0] ?? null, decision: r ? { at: r.entry.at, by: r.entry.by.as, reason: r.entry.reason, ticked: r.ticked, same: r.same } : null } };
      }
      const decision = all.filter((e) => e.kind === 'decide' && manifests.has(String(e.about?.manifest))).at(-1);
      return {
        v: i + 1, delivery: ver.delivery, first: mine[0] ?? null,
        decided: decision ? { at: decision.at, by: decision.by.as, option: decision.about.option, reason: decision.reason, donor: decision.about.repair?.donor?.day ?? null } : null,
        published: mine.some((e) => e.about.outcome === 'ok' || released.has(String(e.about.manifest))),
      };
    });
  }
  /** `main.ts` correctedOf: a day sent again later, and a later version published. */
  function correctedOf(day) {
    const versions = versionFacts(day).filter((f) => !f.restated);
    const got = [...versions].reverse().find((f) => f.published);
    return versions.length > 1 && got && got.v > 1 ? { versions, got } : null;
  }
  /** `main.ts` wentWith: the version of a day readers got. */
  function wentWith(day) {
    const vs = versionsOfLoad(day);
    if (vs.length <= 1) return 1;
    const r = restatementOf(day);
    if (r?.ticked) {
      const e = runsOfVersions(day).find((x) => x.e.about.manifest === r.manifest);
      if (e?.v) return e.v;
    }
    let got = 0;
    for (const { e, v } of runsOfVersions(day)) if (v && (e.about.outcome === 'ok' || (e.about.manifest && released.has(e.about.manifest)))) got = v;
    return got || vs.filter((v) => !v.restated).length;
  }
  /** `main.ts` dayPause, for a day nothing ran here: its held loads' pauses read as one. */
  function dayPause(day) {
    const runs = C.month.runsByDay(all).get(day) ?? [];
    const own = runs.filter((e) => e.about.outcome !== 'derived' && e.about.outcome !== 'failed' && !e.about.restates).at(-1);
    const held = own ? C.hold.heldLoadsOf(own.about.holds ?? []) : [];
    const p = held.length ? C.hold.dayPauseOfLoads(pauseByKey, held) : null;
    return C.hold.dayState(null, p ?? pauses.filter((x) => x.day === day).at(-1) ?? null);
  }
  /** `main.ts` calendarDayOf, as known now, for a day the build recorded and nothing ran here. */
  function calendarDay(d) {
    const r = restatementOf(d.day);
    if (r?.ticked) return { decided: r.passes ? null : 'dont', state: r.passes ? 'published' : 'paused', headline: r.passes ? 'Restated under rules changed since' : 'Restated: held under the rules changed since', corrected: versionFacts(d.day).length, restated: true };
    const fixed = correctedOf(d.day);
    if (fixed) return { decided: null, state: 'published', headline: `Corrected: ${sentSources(fixed.versions, fixed.got.v + 1).join(', ')} sent again`, corrected: fixed.versions.length };
    if (d.state === 'notRun' || d.state === 'notArrived') return { decided: null, state: d.state, headline: null, corrected: 0 };
    return { decided: dayPause(d.day), state: d.state, headline: d.state !== 'published' ? d.headline : null, corrected: 0 };
  }
  const facts = new Map(month.map((d) => [d.day, calendarDay(d)]));
  const outcomes = month.map((d) => ({ day: d.day, ...C.overview.outcomeOf(facts.get(d.day)) }));
  const outcomeOn = new Map(outcomes.map((o) => [o.day, o]));
  return { all, entries, month, runsBy, pauses, facts, outcomes, outcomeOn, restatementOf, versionFacts, correctedOf, wentWith };
}
const NOW = monthAt(all);
const { month, runsBy, pauses, facts, outcomes, outcomeOn, restatementOf, versionFacts, correctedOf, wentWith } = NOW;
/** `main.ts` dayWord: the word beside a day's mark. */
const dayWord = (o) => (o.how === 'restated' ? C.overview.HOW_WORD.restated : o.outcome === 'decided' ? C.overview.HOW_WORD[o.how ?? 'asis'] : o.outcome === 'normal' || o.outcome === 'notRun' || o.outcome === 'notArrived' ? null : C.overview.OUTCOME_WORD[o.outcome]);

/** `main.ts` dayFindings: what the checks first said of a day, a file's finding before a step's. */
function dayFindings(day) {
  const runs = runsBy.get(day) ?? [];
  const rank = (x) => (x.level === 'held' ? 0 : x.level === 'unusual' ? 2 : 4) + (isFile(x.origin) ? 0 : 1);
  const ordered = (found) => found.map((x, i) => ({ x, i })).sort((a, b) => rank(a.x) - rank(b.x) || a.i - b.i).map(({ x }) => x);
  for (const e of runs) {
    const found = C.overview.findingsOf(e.about);
    if (found.some((x) => x.level !== 'unjudged')) return { run: e, found: ordered(found) };
  }
  return { run: runs[0] ?? null, found: runs[0] ? ordered(C.overview.findingsOf(runs[0].about)) : [] };
}
/** `main.ts` takenBackDays: the days a restatement left not published. */
const takenBack = new Set();
for (const e of all) if (e.kind === 'restate' && isRestate(e.about)) for (const d of e.about.days) (d.passes ? takenBack.delete(d.day) : takenBack.add(d.day));
const markOf = (day) => (rec.posture && !takenBack.has(day) ? rec.posture[day] : undefined);
/** A moment as the recorded story reads it (`main.ts` storyMs): the story ends on the record's now. */
const storyMs = (ms, from) => (from <= rec.now ? Math.min(ms, Date.parse(rec.now)) : ms);
const minutesBetween = (from, to) => (storyMs(Date.parse(to), from) - Date.parse(from)) / 60000;

/** Each day's first run of its first files: what arrived, before anything was sent again. */
const firstRun = new Map();
for (const e of all) if (e.kind === 'run' && (e.about.outcome === 'ok' || e.about.outcome === 'held') && !e.about.correction && !e.about.restates && !firstRun.has(runDay(e))) firstRun.set(runDay(e), e);
const measuresOn = (day, source) => (firstRun.get(day)?.about.measures ?? []).find((m) => lower(m.source) === lower(source)) ?? null;
/** A coded value as a history keeps it (JSON text), as people read it; a row with none is `(blank)`. */
const BLANK = '(blank)';
const jsonValue = (v) => { try { const x = JSON.parse(v); return x === null ? BLANK : String(x); } catch { return String(v); } };
const countOf = (m, column, value) => (m?.values?.[column] ?? []).find(([v]) => jsonValue(v) === value)?.[1] ?? 0;
/** Each day's last run that kept its manifest (`main.ts` dataModelNow's lastRun): the day as it stands. */
const lastRunOf = new Map();
for (const [day, runs] of runsBy) for (let i = runs.length - 1; i >= 0; i--) if (runs[i].about.outcome !== 'failed' && typeof runs[i].about.manifest === 'string') { lastRunOf.set(day, runs[i]); break; }
/**
 * The run whose tables stand for a day, as the record ends: its last run; or, where the day was filled and the fill
 * still stands (its release applied, never taken back, and no file sent again since), the run made from it with the
 * file filled. A fill's own run is no run of its day in the month (core/month.ts `runsByDay`), so `lastRunOf` is the
 * held run on such a day: what arrived, not what readers got.
 */
const filledRunOf = new Map();
for (const e of all) {
  if (e.kind !== 'run' || e.about.outcome !== 'derived' || typeof e.about.manifest !== 'string') continue;
  const release = all.find((x) => x.kind === 'release' && x.about?.outcome === 'applied' && x.about.manifest === e.about.manifest);
  const takenBack = release && all.some((x) => x.kind === 'release' && x.about?.withdraws === release.seq);
  const lastOwn = lastRunOf.get(runDay(e));
  if (release && !takenBack && (!lastOwn || release.at >= lastOwn.at)) filledRunOf.set(runDay(e), e);
}
const standsOf = (day) => filledRunOf.get(day) ?? lastRunOf.get(day);
/** A dataset's rows in a run (`main.ts` dataModelNow's rowsIn): its table's, else whatever node of it counted rows. */
function rowsIn(run, id) {
  const m = run?.about.manifest ? manifestOf(run.about.manifest) : null;
  const n = m?.nodes.find((x) => x.origin === id && typeof x.rows === 'number' && x.op === 'table') ?? m?.nodes.find((x) => x.origin === id && typeof x.rows === 'number');
  return n?.rows ?? null;
}

// ------------------------------------------------------------------ a verdict told again, for its numbers

const baseCache = new Map();
function baseOf(source) {
  if (!baseCache.has(source)) {
    const entry = list.histories[source];
    if (!entry || !existsSync(join(DIR, entry.path))) baseCache.set(source, null);
    else {
      const buf = bytesOf(entry.path);
      baseCache.set(source, { file: JSON.parse(buf.toString('utf8')), sha256: sha256(buf) });
    }
  }
  return baseCache.get(source);
}
/** A record entry as the build wrote it: the layered list keeps the build's order, each entry at its own place. */
const rawAt = (e) => { const k = e.seq + rec.entries.length; return k >= 0 && k < rec.entries.length ? k : -1; };
const rawOf = (e) => rec.entries[rawAt(e)] ?? null;
const retold = new Map();
/**
 * A watched dataset's verdict on a run, told again as the recorder told it (scripts/data/record.ts `tellDay`): the base
 * history, the tail of the days learned before it (`learnedMeasures`), the run's own measures, the days left out and the
 * levels and excuses its claim names. Taken only where the tail is the one the claim names (by its root) and the story
 * comes out saying what the claim said: then its numbers are the app's own. Null otherwise.
 */
function retoldOf(run, source, withApart = false, keep = true) {
  const key = `${run.seq}|${lower(source)}${withApart ? '|apart' : ''}`;
  if (keep && retold.has(key)) return retold.get(key);
  let out = null;
  try {
    // With the classifier (`learned`, below): the sample as the recorder had it when the run ran, and the run's own
    // kept rows, each made again from the folder's files. Without it, as every field before `learned` was made.
    const apart = withApart ? apartFor(run, source) : undefined;
    if (withApart && !apart) throw new Error('no kept rows');
    const e = rawOf(run);
    const claim = (e?.about.claims ?? []).find((c) => lower(c.source) === lower(source)) ?? (e?.about.holds ?? []).find((h) => h.claim && lower(h.claim.source) === lower(source))?.claim;
    const base = baseOf(source);
    const own = (e?.about.measures ?? []).find((m) => lower(m.source) === lower(source));
    if (e && claim && base && own && base.sha256 === claim.history.base?.sha256) {
      const before = rec.entries.slice(0, rawAt(run));
      const tail = C.measures.tailBefore(C.hold.learnedMeasures(before).filter((m) => m.source === claim.source && !base.file.days.includes(m.slot)).sort((a, b) => (a.slot < b.slot ? -1 : a.slot > b.slot ? 1 : 0)), claim.slot);
      const ref = C.measures.tailRef(tail);
      if ((ref?.size ?? 0) === (claim.history.tail?.size ?? 0) && (ref?.root ?? null) === (claim.history.tail?.root ?? null)) {
        const dayDoc = C.plan.forDay(doc, { [period ?? 'day']: e.about.day }, e.at);
        const file = C.measures.appendPeriods(base.file, [...tail, own]);
        const ranges = C.hold.claimRanges(file, claim.slot, claim.every, { doc: dayDoc, source: claim.source, skip: claim.skip, levels: claim.levels, ...(claim.excuses ? { excuses: claim.excuses } : {}) });
        const story = C.hold.flowStory(ranges, claim.slot.slice(0, 10), dayDoc, claim.source, undefined, apart, claim.file, claim.excuses);
        if (story.state === claim.state && story.head === claim.head) out = { story, claim, dayDoc, base, at: e.at, ...(keep ? {} : { ranges, apart }) };
      }
    }
  } catch {
    out = null;
  }
  if (keep) retold.set(key, out);
  return out;
}
const storyOf = (run, source) => retoldOf(run, source)?.story ?? null;

// ------------------------------------------------------------------ the classifier's kept rows, made again
//
// The classifier (core/apart.ts) judges a day's kept rows against the kept rows of like days. The recorder kept them in
// the engine (src/plugin/sample.ts `sampleTable`: every k-th row of the file's table as it was read, k = ceil(rows / 800),
// a fill's mark left out, then `keepSample`, stratified by the counted columns) and appended each day's first run's to
// the source's sample (scripts/data/record.ts `keepDay`); the folder keeps only the sample as it stood before Feb 1. The
// same rows are made again here from each run's own file, read as its binding declares it. Held to the engine: for all
// 20 daily files, Thu Feb 1's rows made here give the very inputs (by sha256) of the classifier's first-day answers the
// build shipped (ranges.<source>.json `apart`), and a verdict is taken only where, told again with them, it says what
// the record says (`retoldOf`).

/** Each file a source was read from, by its sha256: its daily loads and the files sent again. */
const pathBySha = new Map();
for (const [id, s] of Object.entries(raw.sources)) for (const l of [...(s.loads ?? []), ...(s.deliveries ?? [])]) if (l.sha256 && l.file) pathBySha.set(`${lower(id)}|${l.sha256}`, l.file);
const typedValue = (type, v) => (v === '' ? null : /INT|REAL|DOUBLE|FLOAT|NUMERIC|DECIMAL/i.test(type) ? Number(v) : v);
const keptCache = new Map();
/** A run's kept rows of a file source, as `sampleTable` keeps them; null where the run's file isn't in the folder. */
function keptOf(run, source) {
  const f = (run?.about.files ?? []).find((x) => lower(x.source) === lower(source));
  const path = f ? pathBySha.get(`${lower(source)}|${f.sha256}`) : null;
  const m = (run?.about.measures ?? []).find((x) => lower(x.source) === lower(source));
  const b = raw.sources[source];
  if (!path || !m || !b?.columns) return null;
  const key = `${source}|${path}`;
  if (keptCache.has(key)) return keptCache.get(key);
  const csv = csvOf(path);
  const declared = b.columns.map(([c]) => c);
  const types = Object.fromEntries(b.columns);
  const kept = declared.filter((c) => lower(c) !== 'filled_from');
  const at = kept.map((c) => csv.columns.indexOf(c));
  const rows = at.some((i) => i < 0) ? null : csv.rows.map((r) => kept.map((c, k) => typedValue(types[c], r[at[k]] ?? '')));
  let out = null;
  if (rows) {
    const every = Math.max(1, Math.ceil(rows.length / (4 * C.apart.SAMPLE_KEEP)));
    // The counted columns, as the recorder's settings have them (core/measures.ts `settingsFor`): the history's values
    // that are counted, not those only followed.
    const counted = Object.entries(baseOf(source)?.file.values ?? {}).filter(([, vh]) => vh.counts).map(([c]) => c);
    const strata = counted.map((c) => kept.indexOf(c)).filter((i) => i >= 0);
    out = C.apart.keepSample(rows.filter((_, i) => i % every === 0), strata, C.apart.SAMPLE_KEEP);
  }
  keptCache.set(key, out);
  return out;
}
/** Each source's sample as it grew: the folder's own (before Feb 1), then each day's first run's kept rows added, at the
 * moment of that run. */
const sampleSteps = new Map();
function samplesOf(source) {
  if (sampleSteps.has(source)) return sampleSteps.get(source);
  let steps = null;
  const entry = list.samples?.[source];
  if (entry && isFile(source) && existsSync(join(DIR, entry.path))) {
    // `appendSample` copies every row it keeps; sixty copies of twenty samples don't fit in memory. So each step is
    // made as it does it (the day added after the last, the days older than the window dropped) over rows shared between
    // the steps, which nothing changes; the first five steps are held to `appendSample` itself.
    let s = J(entry.path);
    steps = [{ at: '', sample: s }];
    for (const [day, run] of [...firstRun].sort((a, b) => (a[1].at < b[1].at ? -1 : a[1].at > b[1].at ? 1 : 0))) {
      const kept = keptOf(rawOf(run) ?? run, source);
      if (!kept || s.days.includes(day) || (s.days.length && day <= s.days.at(-1))) continue;
      const from = C.calendar.plusDays(day, -C.apart.SAMPLE_WINDOW);
      const all = [...s.days, day];
      const rows = [...s.rows, kept];
      const keepAt = all.map((_, k) => k).filter((k) => all[k] > from);
      const next = { ...s, days: keepAt.map((k) => all[k]), rows: keepAt.map((k) => rows[k]) };
      if (steps.length <= 5 && JSON.stringify(C.apart.appendSample(s, day, kept)) !== JSON.stringify(next)) throw new Error(`the sample of ${source} isn't made as appendSample makes it`);
      s = next;
      steps.push({ at: run.at, sample: s });
    }
  }
  sampleSteps.set(source, steps);
  return steps;
}
/** The classifier's inputs for a run: the sample as it stood when the run ran (each day kept before it), and the run's
 * own kept rows. Undefined for a step (its rows are a run's table, which only the engine makes) and a run whose file
 * isn't in the folder. */
function apartFor(run, source) {
  const steps = samplesOf(source);
  const e = rawOf(run) ?? run;
  const today = steps ? keptOf(e, source) : null;
  if (!steps || !today) return undefined;
  const sample = steps.filter((x) => x.at < e.at).at(-1).sample;
  return { sample, today };
}
/** A finding's numbers, as its story has them: today's value, the usual range, the guess, and what it is about. */
function numbersOfFinding(t) {
  const label = (column, value) => { try { const v = JSON.parse(value); return v === null ? 'blank' : String(v); } catch { return value; } };
  return {
    kind: t.kind, ...(t.check ? { check: t.check } : {}), said: t.title, ...(t.detail ? { detail: t.detail } : {}),
    ...(t.columns?.length ? { columns: [...t.columns] } : {}),
    ...(t.values?.length ? { values: t.values.map((v, i) => label(t.columns?.[i], v)) } : {}),
    ...(typeof t.value === 'number' ? { value: t.value } : {}),
    ...(t.range ? { scale: t.range.scale, usual: [t.range.low, t.range.high], expected: t.range.expected } : {}),
    ...(typeof t.rows === 'number' ? { rows: t.rows } : {}),
    ...(t.band ? { band: [...t.band] } : {}),
    ...(t.overwhelming ? { overwhelming: { ...t.overwhelming } } : {}),
  };
}
/** What a story gives a hold or a finding: the day's rows against their range, the finding the head is about, the part
 * that moved, and the other findings that are something wrong or unusual. */
function numbersOf(story) {
  if (!story) return null;
  const others = story.findings.filter((f) => f !== story.cause && f.kind !== 'calm' && (f.severity === 'alert' || f.severity === 'warn' || f.was === 'alert' || f.was === 'warn')).slice(0, 4).map(numbersOfFinding);
  const out = {
    ...(story.amount ? { rows: { value: story.amount.value, usual: [story.amount.low, story.amount.high], expected: story.amount.expected } } : {}),
    ...(story.cause ? { cause: numbersOfFinding(story.cause) } : {}),
    ...(story.split ? { part: { column: story.split.column, value: (() => { try { return String(JSON.parse(story.split.value)); } catch { return story.split.value; } })(), name: story.split.name, did: story.split.kind, today: story.split.part.today, usual: story.split.part.usual, rest: { today: story.split.rest.today, usual: story.split.rest.usual } } } : {}),
    ...(others.length ? { also: others } : {}),
  };
  return Object.keys(out).length ? out : null;
}

// ------------------------------------------------------------------ a cause in a few plain words

/**
 * A finding said shorter, for a headline: the file's short name and what was wrong. It restates the finding's own
 * words and adds no fact; a finding no rule here knows is said as the app says it, after its file's name.
 */
function humanOf(origin, said, rows) {
  const name = calledOf(origin);
  let m;
  if (/^Almost no .+: 0$/.test(said) && (rows === 0 || rows === undefined)) return `${name} arrived empty`;
  if ((m = /^(.+?) ([^ :]+): ([\d.]+%) \(usually ([^)]+)\)$/.exec(said))) return `${name}: ${m[1].toLowerCase()} ${m[2]} on ${m[3]} of rows, usually ${m[4]}`;
  if ((m = /^expectations failed: (\w+) \(([\d,]+) rows?\)$/.exec(said))) return `${name}: ${m[2]} ${m[2] === '1' ? 'row breaks' : 'rows break'} the rule ${m[1]}`;
  if ((m = /^not in the ontology: (\w+) (\S+) \(([\d,]+) rows?\)$/.exec(said))) return `${name}: ${m[1]} ${m[2]} isn’t in the data model`;
  // a learned test in plain words (the page's first round, ruling 4): no score, no "AUC", no parenthesis of columns
  if (/^Unlike any day: /.test(said)) return `${name}: the day as a whole looks unlike earlier days`;
  if (/^Rows unlike earlier days: /.test(said)) return `${name}: rows look unlike earlier days`;
  return `${name}: ${said.charAt(0).toLowerCase()}${said.slice(1)}`;
}

// ------------------------------------------------------------------ the days

const DECISION_SAID = { asis: 'published it as is', dont: 'kept it back: nothing was published for the day', fill: 'filled it from another day', complete: 'published the part that arrived', accept: 'accepted the new level' };
const MONTH_WORD = { published: 'a normal day', unusual: 'unusual', unlearned: 'not judged yet', paused: 'something’s wrong', failed: 'the run failed: nothing published', notArrived: 'not arrived yet', notRun: 'not run' };
const PAUSE_SAID = { waiting: ', paused, waiting on a decision', asis: ', published as is', dont: ', not published', fill: ', filled', complete: ', published with the part that arrived', accepted: ', published as a new level' };

/** A day's rows of the dataset the views follow, from its latest run (`main.ts` countOfDay). */
function countOfDay(d) {
  const m = d.manifest ? manifestOf(d.manifest) : null;
  return (m && judged ? m.nodes.find((x) => x.origin === judged && x.rows !== undefined)?.rows : undefined) ?? null;
}
/** A day's line on the calendar, as the app's month says it (`main.ts` calendarDayOf's label). */
function labelOf(d, f) {
  const note = C.calendar.holidayOf(d.day, calendar) ?? C.calendar.seasonOf(d.day, calendar);
  const head = `${dayMid(d.day)}${note ? `, ${note}` : ''}`;
  const count = countOfDay(d);
  const rows = count !== null ? `: ${fmt(count)} ${count === 1 ? nounOf(judged).one : nounOf(judged).many}` : '';
  if (f.restated) return `${head}${f.state === 'published' ? rows : ''}, restated under rules changed since${f.state === 'published' ? ', published' : ', held under them: not published'}`;
  if (f.corrected) { const c = correctedOf(d.day); return `${head}${rows}, corrected: ${sentSources(c.versions, c.got.v + 1).join(', ')} sent again, version ${c.got.v} of ${c.versions.length} published`; }
  if (d.state === 'notRun' || d.state === 'notArrived') return `${head}: ${MONTH_WORD[d.state]}`;
  return `${head}${rows}, ${MONTH_WORD[d.state]}${d.headline && d.state !== 'published' ? `: ${d.headline}` : ''}${f.decided ? PAUSE_SAID[f.decided] : ''}`;
}

/** The outputs that waited behind the run that first held a day, or null where none did. */
const waitedCache = new Map();
function waitedNames(day) {
  if (!waitedCache.has(day)) {
    const firstHeld = (runsBy.get(day) ?? []).find((e) => e.about.outcome === 'held' && C.overview.findingsOf(e.about).some((x) => x.level === 'held'));
    waitedCache.set(day, firstHeld ? new Set(firstHeld.about.waiting ?? []) : null);
  }
  return waitedCache.get(day);
}

/** `main.ts` dayTimeline: what happened to a day, in the order it happened, each line as the app words it, with what it
 * is made of beside it. */
function timelineOf(day) {
  const deliveries = C.datalist.deliveriesOf(list, day);
  const l = list.loads.find((x) => x.day === day);
  const files = l?.files ? Object.keys(l.files).length : l ? 1 : 0;
  const out = [];
  let same = '';
  let heldAt = null;
  let sentAgain = false;
  let runs = 0;
  for (const e of all) {
    if (e.kind === 'decide') {
      const d = e.about;
      if (d?.day !== day || !d.option) continue;
      const key = `${d.option}|${e.at}|${e.by.as}|${e.reason}`;
      if (key === same) continue;
      same = key;
      if (d.carried !== undefined) continue;
      const donor = d.repair?.donor?.day;
      const said = d.option === 'fill' && donor ? `filled it from ${dayMid(donor)}` : d.option === 'asis' && sentAgain ? 'published the version sent again' : DECISION_SAID[d.option];
      const minutes = heldAt && e.at > heldAt ? minutesBetween(heldAt, e.at) : null;
      const after = minutes !== null ? `, ${C.decision.afterLabel(minutes)} it was held` : '';
      const who = whoSaid(e.by.as);
      // Every load the choice decided (Q-193), and the release that applied it.
      const mine = all.filter((x) => x.kind === 'decide' && x.at === e.at && x.by.as === e.by.as && x.about?.day === day && x.about.option === d.option);
      const release = all.find((x) => x.kind === 'release' && x.about?.outcome === 'applied' && mine.some((m) => (x.about.decisions ?? [x.about.decision]).includes(m.seq)));
      // The run the release let out: the run decided, or, for a fill, the held run it was filled from. What waited behind
      // that run is what the decision released (a file sent again holds more than the day's first run did: Fri Feb 16's
      // corrected file held 16 outputs where the first run had held 6).
      const behind = release ? all.find((x) => x.kind === 'run' && x.about.manifest === (release.about.from?.manifest ?? release.about.manifest)) : null;
      const waitedBehind = new Set(behind?.about.waiting ?? waitedNames(day) ?? []);
      out.push({
        at: e.at, kind: 'decided', tone: d.option === 'dont' ? '' : 'ok',
        text: d.flow?.id ? `At ${flowName(d.flow.id)}, ${who.replace(/^The /, 'the ')} ${said}${after}.` : `${who} ${said}${after}.`,
        ...(e.reason ? { why: e.reason } : {}),
        by: e.by.as, option: d.option, ...(d.flow?.id ? { flow: d.flow.id } : {}),
        ...(minutes !== null ? { afterMinutes: Math.round(minutes) } : {}),
        ...(d.option === 'asis' && sentAgain ? { sentAgain: true } : {}),
        ...(d.repair ? { fill: { file: d.repair.source, from: donor ?? null, ...(d.repair.donor ? { rule: d.repair.donor.rule, direction: d.repair.donor.direction } : {}), ...(typeof release?.about.filled === 'number' ? { rows: release.about.filled } : {}) } } : {}),
        ...(d.level ? { level: { file: d.level.source, from: d.level.from } } : {}),
        // The outputs the release let out, of those that waited behind the run it decided.
        ...(release ? { released: Object.keys(release.about.outputs ?? {}).filter((n) => waitedBehind.has(n)).length } : {}),
      });
      continue;
    }
    same = '';
    if (e.kind === 'restate' && isRestate(e.about)) {
      const t = e.about.days.find((x) => x.day === day);
      const kept = e.about.kept.some((x) => x.day === day);
      if (!t && !kept && !e.about.same.some((x) => x.day === day)) continue;
      out.push({ at: e.at, kind: 'restated', tone: t ? (t.passes ? 'ok' : 'bad') : '', text: `${whoSaid(e.by.as)} ${t ? (t.passes ? 'restated the day: published under the rules changed since' : 'restated the day: not published, the rules changed since hold it') : kept ? 'left the day as readers had it' : 'noted the day as the same under the rules changed since'}.`, ...(e.reason ? { why: e.reason } : {}), by: e.by.as, changes: [...e.about.changes] });
      continue;
    }
    if (e.kind !== 'run' || runDay(e) !== day) continue;
    const a = e.about;
    if (a.outcome === 'derived') continue;
    const sent = a.correction?.sources ?? [];
    const found = C.overview.findingsOf(a);
    const held = [...new Set(found.filter((x) => x.level === 'held').map((x) => subject(x.origin)))];
    const odd = [...new Set(found.filter((x) => x.level === 'unusual').map((x) => subject(x.origin)))];
    if (a.outcome === 'restated') {
      out.push({ at: e.at, kind: 'ranAgain', tone: held.length ? 'bad' : '', text: `Run again under rules changed since: ${held.length ? `it would be held by ${held[0]}` : 'it would pass'}.`, changes: [...(a.restates?.changes ?? [])] });
      continue;
    }
    if (sent.length) {
      sentAgain = true;
      const d = deliveries.find((x) => sent.includes(x.source) && x.arrived.slice(0, 16) === e.at.slice(0, 16)) ?? deliveries.find((x) => sent.includes(x.source));
      out.push({ at: e.at, kind: 'sent', tone: 'wait', text: `${sent.join(', ')} sent again${held.length ? `, and still held by ${held[0]}` : ''}. A later file waits for a decision.`, ...(d?.why ? { why: d.why } : {}), files: [...sent] });
      continue;
    }
    runs += 1;
    const came = runs === 1 ? (files > 1 ? `${plural(files, 'file')} arrived` : 'The file arrived') : 'Run again';
    if (a.outcome === 'failed') out.push({ at: e.at, kind: 'failed', tone: 'bad', text: `${came}. The run failed: ${a.error ?? 'no reason given'}.` });
    else if (held.length) {
      heldAt ??= e.at;
      out.push({ at: e.at, kind: 'held', tone: 'bad', text: `${came}. Held by ${held[0]}${held.length > 1 ? ` and ${held.length - 1} more` : ''}: nothing built from ${held.length > 1 ? 'them' : 'it'} was published.`, heldBy: held });
    } else out.push({ at: e.at, kind: 'published', tone: 'ok', text: `${came}${odd.length ? `. Published, with something unusual in ${odd.length === 1 ? odd[0] : plural(odd.length, 'dataset')}.` : ' and every check passed. Published.'}`, ...(odd.length ? { unusualIn: odd } : {}) });
  }
  return out;
}

/** A finding as a day lists it: whose it is, in the app's words, with its numbers where its story can be told again. */
function findingOf(x, run) {
  const on = fileOf.get(lower(x.origin));
  const story = run ? storyOf(run, x.origin) : null;
  const numbers = numbersOf(story);
  const hold = (run?.about.holds ?? []).find((h) => lower(h.origin) === lower(x.origin) && h.said === x.said);
  return {
    of: x.origin, kind: isFile(x.origin) ? 'file' : 'step', ...(on ? { on } : {}), flow: flowIdOf(x.origin), said: x.said,
    ...(hold ? { by: hold.by } : {}), ...(hold?.undeclared ? { undeclared: true } : {}),
    ...(numbers ? { numbers } : {}),
  };
}

/**
 * What the decision sheet offered for a day a file's own verdict held, as known at a moment (now for a day that still
 * waits; when it was decided for one that was): publish as is, keep the day readers have, and the remedies the app's own
 * rules offer (core/fill.ts `donorChoices`, `offersOf`), with the one the app proposes and why (core/brief.ts `fixOf`).
 * Each option with the file's rows readers would get. Null where the day wasn't held by one file's verdict, or its
 * verdict can't be told again.
 */
function sheetOf(day, run, lead, readers, at) {
  try {
    const file = lead.origin;
    if (!isFile(file) || !(run.about.holds ?? []).some((h) => h.by === 'story' && lower(h.origin) === lower(file))) return null;
    const x = retoldOf(run, file);
    if (!x) return null;
    const known = rec.entries.filter((e) => e.at <= at);
    const ms = C.hold.learnedMeasures(known).filter((m) => m.source === x.claim.source && !x.base.file.days.includes(m.slot)).sort((a, b) => (a.slot < b.slot ? -1 : a.slot > b.slot ? 1 : 0));
    const h = C.hold.claimRanges(C.measures.appendPeriods(x.base.file, ms), day, 'day', { doc: x.dayDoc, source: x.claim.source, skip: C.hold.skipOf(known, period, x.claim.source), levels: C.hold.levelsOf(known, x.claim.source) });
    const src = raw.sources[file];
    const listed = (d) => { const l = (src.loads ?? []).find((y) => y.slot === d); return l ? { path: l.file, sha256: l.sha256, bytes: l.bytes } : null; };
    const fixes = C.rules.fixesOf(x.dayDoc.ontology, file);
    const arrived = (d) => firstRun.has(d) && firstRun.get(d).at <= at;
    const picks = C.fill.donorChoices({ h, doc: x.dayDoc, day, source: x.claim.source, listed, history: { path: list.histories[file].path, sha256: x.base.sha256, bytes: list.histories[file].bytes }, build: rec.build, arrived }, C.fill.donorRuleOf(x.dayDoc, file)).picks.filter((p) => fixes.has(C.rules.fixOfDonor(p)));
    const holding = [...new Set((run.about.holds ?? []).filter((y) => y.by !== 'correction' && isFile(y.origin)).map((y) => lower(y.origin)))].length;
    const offers = C.fill.offersOf({ story: x.story, claim: x.claim, fill: C.document.fillStepOf(x.dayDoc, file), donors: picks, holding, told: x.story, holds: (run.about.holds ?? []).filter((y) => lower(y.origin) === lower(file)), fixes });
    const rowsOn = (d) => rowsIn(lastRunOf.get(d), file);
    const today = x.story.amount?.value ?? rowsIn(run, file);
    const options = [
      { option: 'asis', label: 'Publish as is', rows: today },
      readers ? { option: 'dont', label: `Keep ${dayShort(readers)}`, day: readers, rows: rowsOn(readers) } : { option: 'dont', label: 'Don’t publish' },
      ...offers.map((o) => ({ option: o.option, label: o.label, ...(o.off ? { off: o.off } : {}), ...(o.whole ? { whole: true } : {}), ...(o.note ? { note: o.note } : {}), ...(o.option === 'fill' && picks[0] ? { day: picks[0].day, rows: rowsIn(firstRun.get(picks[0].day), file) } : {}), ...(o.option === 'accept' ? { rows: today } : {}) })),
    ];
    const fix = C.brief.fixOf({ options: options.map((o) => ({ option: o.option, label: o.label, line: null, off: o.off ?? null, ...(o.whole ? { whole: true } : {}) })), picked: null, story: x.story, pause: { state: 'waiting', readers: readers ?? null, deciders: '', may: true }, prefer: null }, 'investigating');
    return {
      file, at, noun: nounOf(file), options, ...(fix.proposed ? { proposed: fix.proposed } : {}), ...(fix.why ? { why: fix.why } : {}),
      // Every day a fill could take, the flow's own rule first: carried forward, carried back, or a like day (an estimate).
      ...(picks.length ? { donors: picks.map((p) => ({ day: p.day, fix: C.rules.fixOfDonor(p), does: C.rules.FIX_SAID[C.rules.fixOfDonor(p)], rows: rowsIn(firstRun.get(p.day), file) })) } : {}),
    };
  } catch {
    return null;
  }
}

function dayOf(d) {
  const day = d.day;
  const f = facts.get(day);
  const o = outcomeOn.get(day);
  const dayRuns = runsBy.get(day) ?? [];
  const { run: told, found } = dayFindings(day);
  const held = found.filter((x) => x.level === 'held');
  const odd = found.filter((x) => x.level === 'unusual');
  const unjudged = found.filter((x) => x.level === 'unjudged');
  const lead = found.find((x) => x.level !== 'unjudged');
  const expected = told ? C.overview.expectedOf(told.about) : [];
  // `main.ts` dayDeclared: the watched datasets whose series a declared change's own step moved, no finding of the day.
  const declared = [];
  for (const e of dayRuns) for (const x of C.across.declaredOf(e.about)) if (!declared.some((y) => lower(y.of) === lower(x.origin)) && !found.some((y) => lower(y.origin) === lower(x.origin))) declared.push({ of: x.origin, flow: flowIdOf(x.origin), change: x.change });
  // What it held back: the outputs that waited behind the run that first held the day.
  const firstHeld = dayRuns.find((e) => e.about.outcome === 'held' && C.overview.findingsOf(e.about).some((x) => x.level === 'held'));
  const waiting = firstHeld ? (firstHeld.about.waiting ?? []) : [];
  const outputs = firstHeld ? Object.keys(manifestOf(firstHeld.about.manifest)?.outputs ?? {}).length : 0;
  // What readers saw meanwhile (`main.ts` keptThen): the last day they had got before the day's first held run.
  const readers = firstHeld ? C.hold.latestGot(all.filter((e) => e.seq < firstHeld.seq), period) : null;
  const versions = versionFacts(day);
  const got = wentWith(day);
  // A version filled, its fill released: readers got it, filled. The app's own flag (`versionFacts`) reads a release of
  // one of the version's own runs alone, and a fill's release is of the run made from it, so it leaves this one out.
  const filledOut = (v) => !!v.decided && v.decided.option === 'fill' && all.some((x) => x.kind === 'decide' && x.at === v.decided.at && x.about?.day === day && x.about.option === 'fill'
    && all.some((r) => r.kind === 'release' && r.about?.outcome === 'applied' && (r.about.decisions ?? [r.about.decision]).includes(x.seq)));
  const mk = markOf(day);
  const before = [...days].reverse().find((x) => x < day && markOf(x)?.score !== null && markOf(x)?.score !== undefined);
  const mkb = before ? markOf(before) : undefined;
  const moved = mk && mkb && mk.score !== null && mkb.score !== null && Math.abs(mk.score - mkb.score) >= 0.25;
  const movers = moved && mk.failing && mkb.failing ? C.overview.moversOf(mkb.failing, mk.failing, 2).filter((m) => Math.abs(m.delta) >= 5) : [];
  const named = C.calendar.namedOf(day, calendar);
  const tl = timelineOf(day);
  const leadHeld = held[0];
  const decidedAt = tl.find((t) => t.kind === 'decided' || t.kind === 'restated')?.at ?? null;
  const sheet = leadHeld && told && firstHeld ? sheetOf(day, firstHeld, leadHeld, readers && readers < day ? readers : null, o.outcome === 'waiting' ? rec.now : (decidedAt ?? rec.now)) : null;
  const leadRows = lead && told ? (rawOf(told)?.about.measures ?? []).find((m) => lower(m.source) === lower(lead.origin))?.rows : undefined;
  return {
    d: day, wd: weekday(day), label: dayMid(day), ...(named ? { named } : {}),
    outcome: o.outcome, ...(o.how ? { how: o.how } : {}),
    ...(dayWord(o) ? { word: dayWord(o) } : {}),
    said: `${C.overview.outcomeSaid(o.outcome, o.how)}.`,
    line: labelOf(d, f),
    ...(d.at ? { arrived: d.at } : {}),
    ...(countOfDay(d) !== null ? { results: countOfDay(d) } : {}),
    ...(lead ? { cause: { of: lead.origin, file: subject(lead.origin), flow: flowIdOf(lead.origin), said: lead.said, human: humanOf(lead.origin, lead.said, leadRows), ...(found.filter((x) => x.level !== 'unjudged').length > 1 ? { more: found.filter((x) => x.level !== 'unjudged').length - 1 } : {}) } } : {}),
    ...(f.headline && !lead ? { headline: f.headline } : {}),
    ...(held.length ? { held: held.map((x) => findingOf(x, told)) } : {}),
    ...(odd.length ? { unusual: odd.map((x) => findingOf(x, told)) } : {}),
    ...(unjudged.length ? { unjudged: unjudged.length } : {}),
    ...(expected.length ? { expected: expected.map((x) => ({ of: x.origin, flow: flowIdOf(x.origin), event: x.event })) } : {}),
    ...(declared.length ? { declared } : {}),
    ...(waiting.length ? { waited: { n: waiting.length, of: outputs, names: [...waiting] } } : {}),
    ...(readers && readers < day ? { readers } : {}),
    ...(sheet ? { sheet } : {}),
    timeline: tl,
    ...(versions.length > 1 ? {
      got,
      versions: versions.map((v) => ({
        v: v.v,
        is: v.restated ? 'restated' : v.delivery ? 'sent' : 'first',
        ...(v.first ? { at: v.first.at } : {}),
        ...(v.delivery ? { file: v.delivery.source, path: v.delivery.file, rows: v.delivery.rows, arrived: v.delivery.arrived, why: v.delivery.why } : {}),
        ...(v.restated ? { changes: v.restated.changes, passes: v.restated.passes, ...(v.restated.decision ? { decided: { at: v.restated.decision.at, by: v.restated.decision.by, ...(v.restated.decision.reason ? { why: v.restated.decision.reason } : {}) } } : {}) } : {}),
        ...(v.decided ? { decided: { at: v.decided.at, by: v.decided.by, option: v.decided.option, ...(v.decided.reason ? { why: v.decided.reason } : {}), ...(v.decided.donor ? { from: v.decided.donor } : {}) } } : {}),
        published: v.published || filledOut(v),
      })),
    } : {}),
    ...(mk && mk.score !== null ? {
      score: {
        value: mk.score,
        ...(mkb && mkb.score !== null ? { from: before, change: C.overview.pointsSaid(mk.score - mkb.score) } : {}),
        ...(movers.length ? { movers: movers.map((m) => ({ id: m.id, name: rec.controls?.[m.id] ?? m.id, from: m.from, to: m.to, change: C.overview.countSaid(m.delta) })) } : {}),
        ...(mk.first ? { first: mk.first } : {}),
      },
    } : {}),
  };
}
const DAYS = month.map(dayOf);
/**
 * What each day came to as the record grew: the day's outcome had the record ended at each moment something about it
 * was recorded (its files arriving, a file sent again, a decision, a restatement), in order, each new outcome once.
 * Only for a day that came to more than one: what "as known this morning" shows of it.
 */
for (const d of DAYS) {
  const moments = [...new Set(all.filter((e) => (e.kind === 'run' && runDay(e) === d.d && e.about.outcome !== 'derived') || ((e.kind === 'decide') && e.about?.day === d.d) || (e.kind === 'restate' && isRestate(e.about) && [...e.about.days, ...e.about.kept, ...e.about.same].some((x) => x.day === d.d))).map((e) => e.at))].sort();
  if (moments.length < 2) continue;
  const states = [];
  for (const at of moments) {
    const o = monthAt(all.filter((e) => e.at <= at)).outcomeOn.get(d.d);
    const state = { at, outcome: o.outcome, ...(o.how ? { how: o.how } : {}), ...(dayWord(o) ? { word: dayWord(o) } : {}) };
    const before = states.at(-1);
    if (!before || before.outcome !== state.outcome || before.how !== state.how) states.push(state);
  }
  if (states.length > 1) d.states = states;
}

// ------------------------------------------------------------------ the months

const monthIds = C.overview.monthsOf(days);
const summaries = new Map(monthIds.map((m) => [m, C.overview.summaryOf(m, outcomes)]));
const points = days.map((d) => ({ day: d, score: markOf(d)?.score ?? null, coverage: markOf(d)?.coverage ?? null }));
/** A score read over some days, with the app's sentences about it (`main.ts` renderMonth's score). */
function scoreOver(ds, name) {
  const read = C.overview.scoreRead(points.filter((p) => ds.includes(p.day)));
  if (!read) return null;
  const firstMark = markOf(read.first.day);
  const lastMark = markOf(read.last.day);
  const movers = firstMark?.failing && lastMark?.failing && read.days > 1 ? C.overview.moversOf(firstMark.failing, lastMark.failing, 4) : [];
  const now = lastMark?.checks;
  const then = firstMark?.checks;
  const gaps = ds.filter((d) => !['notRun', 'notArrived'].includes(outcomeOn.get(d).outcome) && (markOf(d)?.score === undefined || markOf(d)?.score === null));
  return {
    first: read.first, last: read.last, change: C.overview.pointsSaid(read.delta), low: read.low, high: read.high, days: read.days, verdict: read.verdict,
    ...(read.biggest ? { biggest: { day: read.biggest.day, from: read.biggest.from, change: C.overview.pointsSaid(read.biggest.delta) } } : {}),
    head: `${read.last.score.toFixed(1)} of 100 on ${name(read.last.day)}`,
    said: C.overview.readSaid(read, name),
    ...(now ? { checks: { ...now, ...(then && read.days > 1 ? { failingChange: C.overview.countSaid(now.failing - then.failing), since: read.first.day } : {}), coverage: lastMark.coverage, said: `${fmt(now.failing)} of ${fmt(now.evidence)} checks failing${then && read.days > 1 ? ` (${C.overview.countSaid(now.failing - then.failing)} since ${name(read.first.day)})` : ''} · coverage ${lastMark.coverage?.toFixed(1) ?? '–'}%: ${fmt(now.evidence)} of ${fmt(now.applying)} checks have evidence.` } } : {}),
    ...(movers.length ? { movers: movers.map((m) => ({ id: m.id, name: rec.controls?.[m.id] ?? m.id, from: m.from, to: m.to, change: C.overview.countSaid(m.delta) })) } : {}),
    ...(gaps.length ? { noScore: gaps } : {}),
  };
}
const MONTHS = monthIds.map((m, i) => {
  const s = summaries.get(m);
  const prev = i > 0 ? summaries.get(monthIds[i - 1]) : null;
  const md = days.filter((d) => d.startsWith(m));
  const against = C.overview.againstSaid(prev, s, (x) => new Date(`${x}-01T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' }));
  const more = [s.unusual ? `${s.unusual} unusual` : '', s.paused ? `${s.paused} paused` : '', s.failed ? `${s.failed} failed` : ''].filter(Boolean).join(' · ');
  const read = C.overview.scoreRead(points.filter((p) => p.day.startsWith(m)));
  return {
    month: m, name: monthName(m), first: md[0], last: md.at(-1),
    counts: { days: s.days, arrived: s.arrived, normal: s.normal, unusual: s.unusual, unjudged: s.unjudged, waiting: s.waiting, decided: s.decided, kept: s.kept, failed: s.failed, auto: s.auto, paused: s.paused, attention: s.attention },
    how: { ...s.how }, waits: [...s.waits],
    headline: C.overview.headlineOf(s),
    ...(against ? { against, way: C.overview.againstWay(prev, s) } : {}),
    card: { said: !s.arrived ? 'not arrived yet' : `${s.auto} of ${s.arrived} on their own`, more: more || (s.arrived ? 'nothing to look at' : ''), ...(s.waiting ? { waits: `${s.waiting} ${s.waiting === 1 ? 'waits' : 'wait'}` } : {}), ...(read && read.days > 1 ? { score: `score ${read.first.score.toFixed(1)} → ${read.last.score.toFixed(1)}` } : {}) },
    looked: md.map((d) => outcomeOn.get(d)).filter((o) => ['waiting', 'failed', 'kept', 'decided', 'unusual'].includes(o.outcome)).sort((a, b) => Number(b.outcome === 'waiting') - Number(a.outcome === 'waiting') || (a.day < b.day ? 1 : -1)).map((o) => o.day),
  };
});

/** The days that wait for a decision now, each with what holds it and how long it has waited by the record's now. */
const WAITING = outcomes.filter((o) => o.outcome === 'waiting').map((o) => {
  const day = DAYS[dayIndex.get(o.day)];
  const firstRun = (runsBy.get(o.day) ?? [])[0];
  const minutes = firstRun ? (Date.parse(rec.now) - Date.parse(firstRun.at)) / 60000 : null;
  return { d: o.day, since: firstRun?.at ?? null, ...(minutes !== null ? { waitedMinutes: Math.round(minutes), waited: C.decision.waitedLabel(minutes) } : {}), ...(day.cause ? { flow: day.cause.flow, file: day.cause.file, said: day.cause.said, human: day.cause.human } : {}) };
});

// ------------------------------------------------------------------ what changed, and what was going on

const eventsAll = [...(list.events ?? []), ...all.flatMap((e) => (e.kind === 'event' && typeof e.about?.id === 'string' ? [e.about] : []))];
const stepsByChange = C.step.stepsOf(all);
const told = C.told.toldOf(doc, { today: last, asOf: null, events: eventsAll, steps: stepsByChange });
/** `main.ts` stepOnTrend: a change's own step, as the score's panel says it. */
function stepOnTrend(step) {
  if (!step) return '';
  const on = ['score', 'coverage'].filter((m) => C.across.moveSaid(step, m));
  if (on.length) return `its own step: ${on.map((m) => `${m === 'score' ? 'the score' : m} ${C.across.moveSaid(step, m)}`).join('; ')}${on.length === 1 ? `; ${on[0] === 'score' ? 'coverage' : 'the score'} not at all` : ''}`;
  return step.moved.length ? `its own step: nothing on the score or coverage, ${plural(step.moved.length, 'other measure')} of ${step.measured}` : `its own step: none of ${plural(step.measured, 'measure')} moved`;
}

const CHANGES = told.filter((t) => t.is === 'change').map((t) => {
  const c = (doc.changes ?? []).find((x) => x.id === t.id);
  const step = stepsByChange.get(t.id);
  const cuts = ['score', 'coverage'].flatMap((series) => C.across.cutsOf([c], stepsByChange, series).map((cut) => ({ series, day: cut.day, step: cut.step, said: `${series === 'score' ? 'the score' : series} ${C.across.moveSaid(step, series)}` })));
  // A band the change sets, tried on the 14 days recorded before it was written down (the app tries a change on the
  // last 14 recorded days): the band's own arithmetic on each day's counts, as the file arrived.
  const bands = c.edits.filter((e) => e.op === 'acceptBand').map((e) => {
    const was = (C.ontology.propertyOf(shipped.ontology, e.source, e.band.column)?.expect ?? []).find((b) => b.value === e.band.value && (!b.datasets || b.datasets.some((x) => lower(x) === lower(e.source))))?.share ?? null;
    const known = days.filter((d) => d < c.from && firstRun.has(d) && firstRun.get(d).at <= c.recorded).slice(-14);
    const n = known.map((d) => countOf(measuresOn(d, e.source), e.band.column, e.band.value));
    const of = known.map((d) => measuresOn(d, e.source)?.rows ?? 0);
    const outside = (band) => known.filter((_, i) => of[i] > 0 && (n[i] / of[i] < band[0] || n[i] / of[i] > band[1]));
    return { file: e.source, column: e.band.column, value: e.band.value, share: [...e.band.share], ...(was ? { was: [...was] } : {}), tried: { days: known, n, of, outside: outside(e.band.share), ...(was ? { outsideWas: outside(was) } : {}) } };
  });
  return {
    id: t.id, from: t.from, ...(t.until ? { until: t.until } : {}), kind: t.kind, kindSaid: t.kindSaid,
    what: [...t.what], why: t.why,
    recorded: t.recorded, by: c.by, byName: t.by, how: t.how, lead: t.lead,
    ...(c.decided ? { decided: { ...c.decided } } : {}),
    agreed: (c.agreed ?? []).map((a) => ({ by: a.by, byName: personName(a.by), at: a.at })), agreeing: t.agreeing,
    ...(c.note ? { note: { ...c.note } } : {}),
    about: [...t.about], downstream: t.downstream.length, reaches: C.told.reachSaid(t),
    ...(t.estate ? { estate: t.estate } : {}),
    edits: c.edits.map((e) => e.op),
    ...(step ? { step: { day: step.day, measured: step.measured, moved: step.moved.map((m) => ({ measure: m.measure, without: m.without, with: m.with })), said: stepOnTrend(step), told: C.told.stepToldSaid(t), ...(step.leftOut ? { leftOut: step.leftOut } : {}) } } : {}),
    ...(cuts.length ? { cuts } : {}),
    ...(bands.length ? { bands } : {}),
    text: C.told.toldLines(t),
  };
});
const EVENTS = told.filter((t) => t.is === 'event').map((t) => {
  const e = C.events.latestEvents(eventsAll, null).find((x) => x.id === t.id);
  const span = e.until === undefined ? `from ${dayShort(e.from)}` : e.until === e.from ? dayShort(e.from) : `${dayShort(e.from)} to ${dayShort(e.until)}`;
  return {
    id: t.id, name: e.name, from: t.from, ...(t.until ? { until: t.until } : {}), kind: t.kind, kindSaid: t.kindSaid,
    ...(e.note ? { note: e.note } : {}), recorded: t.recorded, by: e.by, byName: t.by, how: t.how, lead: t.lead,
    about: [...t.about], downstream: t.downstream.length, reaches: C.told.reachSaid(t),
    ...(e.excuses?.length ? { excuses: e.excuses.map((x) => ({ ...x })), excusesSaid: t.excuses } : {}),
    label: `${e.name}, ${span}`,
    text: C.told.toldLines(t),
  };
});

// ------------------------------------------------------------------ the flows, and their canvases

const CELL = { ok: '.', unusual: 'u', held: 'h', refused: 'r', unlearned: 'n', absent: '-' };
const cellsSaid = (cells) => cells.map((c) => (c === null ? ' ' : CELL[c])).join('');
const tierDefs = C.tiers.tierRows(doc);
const tierHealth = C.overview.healthOf(tierDefs, days, entries, manifestOf);
const healthById = new Map(tierHealth.map((r, i) => [r.id, { ...r, flow: tierDefs[i].flow }]));
const flowRowsAll = C.tiers.flowRows(doc, days, entries, manifestOf);
const flowRowsIn = new Map(monthIds.map((m) => [m, C.tiers.flowRows(doc, days.filter((d) => d.startsWith(m)), entries, manifestOf)]));
const several = monthIds.length > 1;
const FLOWS = ['', ...(doc.flows ?? []).map((f) => f.id)].map((id) => {
  const part = (doc.flows ?? []).find((f) => f.id === id);
  const nodes = C.tiers.nodesOf(doc, id);
  const row = flowRowsAll.find((r) => r.flow === id);
  const gives = C.document.givesOf(doc, id === '' ? undefined : id);
  const waitedOn = new Set(row?.waited ?? []);
  return {
    id, name: flowName(id), about: id === '' ? doc.description : (part?.description ?? ''),
    files: nodes.files, steps: nodes.steps, gives,
    reads: id === '' ? (doc.flows ?? []).filter((f) => f.direct).map((f) => f.id) : [...(part?.reads ?? [])],
    readBy: id === '' ? [] : C.levels.readersOfFlow(doc, id),
    has: C.levels.flowHas({ files: nodes.files.length, steps: nodes.steps.length }),
    ...(row ? {
      // A day's cell: the worst of what its own files and steps said; `w` where it only waited on another flow.
      days: row.cells.map((c, i) => (c !== null && c !== 'held' && c !== 'refused' && c !== 'unusual' && waitedOn.has(days[i]) ? 'w' : c === null ? ' ' : CELL[c])).join(''),
      held: row.held, unusual: row.unusual, own: row.own, waited: row.waited, waitedOn: row.waitedOn, followedOn: row.followedOn,
      said: Object.fromEntries(monthIds.map((m) => [m, C.tiers.flowRowSaid(flowRowsIn.get(m).find((r) => r.flow === id), dayShort, flowName)])),
    } : {}),
  };
});

const watched = new Set(Object.keys(doc.publish?.watch ?? {}).map(lower));
const sectionOf = (id) => (doc.groups ?? []).find((g) => g.steps.includes(id))?.name ?? null;
/** A flow's own canvas (core/levels.ts `levelDoc`): its files and steps, and a card a flow it reads itself. */
function canvasOf(at) {
  const lv = C.levels.levelDoc(doc, at);
  const nodeOf = (id) => {
    const flow = C.levels.cardFlow(id);
    if (flow !== null) { const f = FLOWS.find((x) => x.id === flow); return { id, kind: 'flow', flow, name: f.name, has: f.has }; }
    const st = doc.steps.find((x) => x.id === id);
    const layer = C.gates.gateLayerOf(final, id);
    return { id, kind: st ? (st.dataset !== undefined ? 'output' : 'step') : 'file', name: st ? id : shortOf(id), ...(st ? { does: st.kind } : {}), ...(layer ? { layer } : {}), ...(watched.has(lower(id)) ? { watched: true } : {}), ...(fileOf.has(lower(id)) ? { on: fileOf.get(lower(id)) } : {}) };
  };
  const nodes = [...lv.sources.map((s) => nodeOf(s.id)), ...lv.steps.map((st) => ({ ...nodeOf(st.id), reads: [...st.inputs] }))];
  const edges = lv.steps.flatMap((st) => st.inputs.map((i) => [i, st.id]));
  return { flow: at ?? '', name: flowName(at ?? ''), nodes, edges, sections: (lv.groups ?? []).filter((g) => g.steps.length).map((g) => ({ id: g.id, name: g.id === C.levels.FLOWS_SECTION ? 'Flows' : g.name, nodes: [...g.steps] })) };
}
const CANVAS = { top: canvasOf(null), ...Object.fromEntries((doc.flows ?? []).map((f) => [f.id, canvasOf(f.id)])) };

// ------------------------------------------------------------------ the files

/** A sparse series: only the days where it isn't zero, by the day's place among the days. */
const sparse = (xs) => Object.fromEntries(xs.flatMap((x, i) => (x ? [[i, x]] : [])));
const pageNow = C.ontologypage.ontologyPage(final, (s) => raw.sources[s]?.columns?.map((c) => c[0]));
const pageThen = C.ontologypage.ontologyPage(shipped, (s) => raw.sources[s]?.columns?.map((c) => c[0]));
/** A file's written rules, in the Data model's words (core/ontologypage.ts): its own, then each column's. A rule a
 * change set brought, or replaced, says the day it holds from and what stood before. */
function rulesOf(id) {
  const flat = (page) => {
    const f = page.files.find((x) => x.id === id);
    if (!f) return [];
    return [...f.rules.map((r) => ({ r, column: null })), ...(f.columns ?? []).flatMap((c) => c.rules.map((r) => ({ r, column: c.name })))];
  };
  const then = new Map(flat(pageThen).map((x) => [x.r.id, x.r]));
  // The days the change sets about this file take effect from.
  const since = (doc.changes ?? []).filter((c) => C.context.changeAbout(c).some((x) => lower(x) === lower(id))).map((c) => c.from).sort();
  return flat(pageNow).map(({ r, column }) => {
    const was = then.get(r.id);
    return {
      id: r.id, kind: r.kind, says: r.said, ...(column ? { column } : {}),
      ...(r.numbers ? { numbers: { ...r.numbers } } : {}),
      ...(r.values?.length && r.kind !== 'values' ? { values: [...r.values] } : {}),
      ...(r.against ? { against: r.against } : {}),
      written: r.origin?.in ?? null,
      ...(r.unchecked ? { unchecked: r.unchecked } : {}),
      ...(was === undefined && since.length ? { from: since[0] } : was !== undefined && was.said !== r.said && since.length ? { from: since.at(-1), was: was.said } : {}),
    };
  });
}
/**
 * A column's role, held to the file: the app reads a column as a date by its name alone where its type doesn't say
 * (core/datamodel.ts `DATE_NAME`: a name ending `_on` or `_by`), so the control catalogue's `depends_on`,
 * `compensated_by` and `provided_by`, which hold names, come out as dates. A role says what the values are: a column read
 * as a date whose values in the file's latest day are no dates is text.
 */
const DATE_VALUE = /^\d{4}-\d\d-\d\d([T ]\d\d:\d\d(:\d\d(\.\d+)?)?(Z|[+-]\d\d:?\d\d)?)?$/;
function roleOf(c, path) {
  if (c.role !== 'date') return c.role;
  const csv = path ? csvOf(path) : null;
  const at = csv ? csv.columns.indexOf(c.name) : -1;
  if (at < 0) return c.role;
  const values = csv.rows.map((r) => (r[at] ?? '').trim()).filter(Boolean);
  return values.length && !values.every((v) => DATE_VALUE.test(v)) ? 'text' : c.role;
}
const FILES = model.datasets.map((d) => {
  const src = raw.sources[d.id];
  const daily = !!src?.loads;
  const latestPath = daily ? (src.loads.at(-1)?.file ?? null) : (src?.entry?.path ?? null);
  const type = final.ontology?.objectTypes.find((t) => t.id === d.kind);
  const entry = (final.ontology?.rows ?? []).find((r) => r.dataset === d.id);
  const keyType = entry ? final.ontology.objectTypes.find((t) => t.id === entry.of) : type?.dataset === d.id ? type : null;
  const gateKey = final.gates?.[d.id]?.reconcile?.key;
  const checks = C.gates.gateChecksOf(final, d.id);
  const layer = C.gates.gateLayerOf(final, d.id);
  const health = healthById.get(d.id);
  const firstRows = daily ? days.map((day) => rowsIn(firstRun.get(day), d.id)) : null;
  const gotRows = days.map((day) => rowsIn(lastRunOf.get(day), d.id));
  // The usual rows before each day, as the Data model's map reads them: the tenth and ninetieth percentiles of the 28 days before.
  const usual = days.map((day, i) => C.datamodel.usualOf(days.slice(Math.max(0, i - 28), i).map((x) => gotRows[dayIndex.get(x)])));
  const values = {};
  const scope = { inScope: [], missing: [], out: [] };
  let scoped = false;
  if (daily) {
    days.forEach((day, i) => {
      const m = measuresOn(day, d.id);
      for (const [column, counts] of Object.entries(m?.values ?? {})) for (const [v, n] of counts) ((values[column] ??= {})[jsonValue(v)] ??= days.map(() => 0))[i] = n;
      const sc = m?.gate?.scope;
      if (sc) scoped = true;
      scope.inScope.push(sc?.inScope ?? null);
      scope.missing.push(sc?.missing ?? 0);
      scope.out.push(sc?.out ?? 0);
    });
  }
  const times = daily ? [...new Set(src.loads.map((l) => (l.exported_at ?? '').slice(11, 16)))] : [];
  const found = {};
  for (const day of days) {
    const mine = dayFindings(day).found.filter((x) => x.level !== 'unjudged' && lower(subject(x.origin)) === lower(d.id));
    if (mine.length) found[day] = mine.map((x) => ({ level: x.level, said: x.said, ...(lower(x.origin) !== lower(d.id) ? { of: x.origin } : {}) }));
  }
  const sent = (src?.deliveries ?? []).map((x) => {
    const run = all.find((e) => e.kind === 'run' && e.about.correction?.sources?.includes(d.id) && runDay(e) === x.slot);
    const m = (run?.about.measures ?? []).find((y) => lower(y.source) === lower(d.id));
    return { d: x.slot, n: x.n, arrived: x.arrived, why: x.why, rows: x.rows, path: x.file, ...(m ? { values: Object.fromEntries(Object.entries(m.values ?? {}).map(([column, counts]) => [column, Object.fromEntries(counts.map(([v, n]) => [jsonValue(v), n]))])) } : {}) };
  });
  const fills = all.filter((e) => e.kind === 'decide' && e.about?.repair?.source === d.id && e.about.carried === undefined).map((e) => {
    const release = all.find((x) => x.kind === 'release' && x.about?.outcome === 'applied' && (x.about.decisions ?? [x.about.decision]).includes(e.seq));
    return { d: e.about.day, from: e.about.repair.donor?.day ?? null, ...(e.about.repair.donor ? { rule: e.about.repair.donor.rule, direction: e.about.repair.donor.direction } : {}), ...(typeof release?.about.filled === 'number' ? { rows: release.about.filled } : {}), at: e.at, by: e.by.as };
  });
  const levels = all.filter((e) => e.kind === 'decide' && e.about?.option === 'accept' && e.about.level && lower(e.about.level.source) === lower(d.id) && e.about.carried === undefined).map((e) => ({ from: e.about.level.from, at: e.at, by: e.by.as, metrics: e.about.level.metrics.length }));
  const stepRules = (measuresOn(last, d.id)?.checks ?? measuresOn(first, d.id)?.checks) ?? null;
  return {
    id: d.id, name: d.short,
    // the short name the flow's display file gives the file (loads.json `datamodel.datasets[id].short`), only where it gives one
    ...(typeof list.datamodel?.datasets?.[d.id]?.short === 'string' ? { short: list.datamodel.datasets[d.id].short } : {}),
    about: d.description, flow: (doc.flows ?? []).find((f) => f.sources.includes(d.id))?.id ?? '',
    kind: d.kind, ...(d.one ? { one: d.one } : {}), noun: nounOf(d.id),
    key: gateKey ?? (entry?.key ? [entry.key] : keyType?.key ?? []),
    ...(d.control ? { control: d.control, controlName: d.controlName } : {}),
    ...(d.fixed ? { fixed: true } : {}),
    ...(d.awaited !== undefined ? { awaited: d.awaited || null } : {}),
    ...(layer && watched.has(lower(d.id)) ? { layer } : {}),
    ...(src?.entry ? { path: src.entry.path } : {}),
    ...(times.length === 1 && times[0] ? { exported: times[0] } : {}),
    ...(C.document.fillStepOf(doc, d.id) ? { fills: true } : {}),
    columns: d.columns.map((c) => ({ name: c.name, title: c.title, ...(c.meaning ? { means: c.meaning } : {}), type: c.type, role: roleOf(c, latestPath), ...(Object.keys(c.labels).length ? { labels: c.labels } : {}), ...(c.bad.length ? { bad: c.bad } : {}) })),
    rules: rulesOf(d.id),
    ...(checks && watched.has(lower(d.id)) ? { checks: Object.fromEntries(Object.entries(checks).filter(([, mode]) => mode !== 'off')) } : {}),
    // The file's own check step, its rules as written; a check longer than a line is left to the Data model's words.
    ...(stepRules ? { step: { id: stepRules.step, rules: stepRules.rules.map((r) => ({ name: r.name, ...(r.check.length <= 160 ? { check: r.check } : {}), onFail: r.onFail })) } } : {}),
    builds: d.builds.length,
    // A fixed file: its rows as the last run read them; one no run reads (no output is built from it) is counted from
    // the file itself, and says so.
    ...(d.state === 'awaited' ? {} : !daily ? (gotRows.at(-1) !== null ? { rows: gotRows.at(-1) } : { rows: csvOf(src?.entry?.path ?? '')?.rows.length ?? null, unread: true }) : {
      rows: firstRows,
      ...(firstRows && firstRows.some((x, i) => x !== gotRows[i]) ? { got: Object.fromEntries(days.flatMap((day, i) => (firstRows[i] !== gotRows[i] ? [[i, gotRows[i]]] : []))) } : {}),
      usual: { low: usual.map((u) => (u ? u[0] : null)), high: usual.map((u) => (u ? u[1] : null)) },
      ...(health ? { days: cellsSaid(health.cells) } : {}),
      ...(Object.keys(found).length ? { found } : {}),
      ...(Object.keys(values).length ? { values } : {}),
      ...(scoped ? { scope: { inScope: scope.inScope, ...(scope.missing.some(Boolean) ? { missing: sparse(scope.missing) } : {}), ...(scope.out.some(Boolean) ? { out: sparse(scope.out) } : {}) } } : {}),
      ...(sent.length ? { sent } : {}),
      ...(fills.length ? { filled: fills } : {}),
      ...(levels.length ? { levels } : {}),
    }),
  };
});

// ------------------------------------------------------------------ what the learned checks counted
//
// For every watched dataset and every day: the verdict of the day's run told again (`retoldOf`, with the classifier's
// kept rows for a file), and only where it says what the record says. Then the app's own numbers behind each learned
// check: the forest's evidence (core/combos.ts `forestEvidence`, as the Models tab calls it), the classifier's
// (core/apart.ts `apartEvidence`, as `newsOf` calls it, through `flowStory`), and the findings of the shares, pairs,
// shape and hours checks as the story has them; and for the rows over time, the judge's own range for the day and which
// of the 28 days before are like it.

/** Thu Feb 1's kept rows, held to the classifier's first-day answers the build shipped: every daily file's must give
 * the same inputs (sha256), or the rows made here are not the engine's and nothing of the classifier is taken. */
const aheadHeld = (() => {
  const out = { files: 0, same: 0 };
  for (const id of Object.keys(raw.sources)) {
    const entry = list.ranges?.[id];
    if (!entry || !raw.sources[id].loads || !existsSync(join(DIR, entry.path))) continue;
    const r = J(entry.path);
    const run = firstRun.get(r.day);
    const a = run ? apartFor(run, id) : undefined;
    if (!r.apart?.length || !a) continue;
    out.files++;
    C.ahead.giveAhead(r.apart);
    const before = C.ahead.aheadServed();
    const dayDoc = C.plan.forDay(doc, { [period ?? 'day']: r.day }, run.at);
    const judge = C.news.judgeOf(dayDoc, id);
    C.apart.apartEvidence(a.sample, a.today, r.day, judge.pattern, () => true, (c) => judge.models?.(c) != null, () => []);
    if (C.ahead.aheadServed() > before) out.same++;
    else console.warn(`${id}: the kept rows made again are not the engine's`);
    C.ahead.forgetAhead();
  }
  return out;
})();
const CLASSIFIER_HELD = aheadHeld.files > 0 && aheadHeld.same === aheadHeld.files;
if (!CLASSIFIER_HELD) console.warn(`the kept rows made again gave the shipped first-day inputs for ${aheadHeld.same} of ${aheadHeld.files} files: the classifier's numbers are left out`);

const LEARNED_CHECKS = ['shares', 'shape', 'hours', 'pairs', 'classifier', 'forest'];
const r3 = (x) => (typeof x === 'number' && Number.isFinite(x) ? Math.round(x * 1000) / 1000 : null);
const r4 = (x) => (typeof x === 'number' && Number.isFinite(x) ? Math.round(x * 10000) / 10000 : null);
const r1 = (x) => (typeof x === 'number' && Number.isFinite(x) ? Math.round(x * 10) / 10 : null);
const valueText = (v) => { try { const x = JSON.parse(v); return x === null ? BLANK : String(x); } catch { return String(v); } };
const pairCell = (key) => { try { const xy = JSON.parse(key); return Array.isArray(xy) ? xy.map((x) => (x === null ? BLANK : String(x))) : null; } catch { return null; } };
const SPOKE = (f) => f.severity === 'alert' || f.severity === 'warn' || f.was === 'alert' || f.was === 'warn';

/** A learned finding's numbers, as the story has them, by its check. */
function learnedFinding(f, h, day) {
  const base = { kind: f.kind, said: f.title, ...(f.detail ? { detail: f.detail } : {}), severity: f.severity, ...(f.was ? { was: f.was } : {}), ...(f.excused ? { excused: true } : {}) };
  if (f.kind === 'share' || f.kind === 'gone') {
    delete base.detail;      // its numbers are its own fields
    // `moved`: the rows between today's count and the count at its usual share (the finding's own `rows`); `n` and `of`:
    // the rows with the value that day and the day's rows, as the history counted them.
    const k = h.file.days.indexOf(day);
    const of = k >= 0 ? h.file.rows[k] : null;
    return { ...base, column: f.columns?.[0] ?? null, value: f.values?.[0] !== undefined ? valueText(f.values[0]) : null, share: r4(f.value), usual: f.range ? [r4(f.range.low), r4(f.range.high)] : null, expected: f.range ? r4(f.range.expected) : null, n: of !== null && typeof f.value === 'number' ? Math.round(f.value * of) : null, of, moved: typeof f.rows === 'number' ? f.rows : null };
  }
  if (f.kind === 'pair') {
    const m = /never together in ([\d,]+) days/.exec(f.detail ?? '');
    return { ...base, columns: [...(f.columns ?? [])], cells: (f.values ?? []).map(pairCell).filter(Boolean), rows: typeof f.rows === 'number' ? f.rows : null, predicted: 0, neverIn: m ? Number(m[1].replace(/,/g, '')) : null };
  }
  if (f.kind === 'combo') {
    const [a, b] = f.columns ?? [];
    const key = f.values?.[0];
    const k = h.file.days.indexOf(day);
    const places = key && k >= 0 ? C.history.comboPlaces(h.file, `${a}|${b}`, key) : null;
    const t = places ? C.history.comboTable(places, k, h.file.rows[k]) : null;
    return {
      ...base, columns: [a, b], cells: [pairCell(key)].filter(Boolean), rows: typeof f.rows === 'number' ? f.rows : null,
      predicted: t && f.range ? Math.round(C.history.comboPredicted(t, f.range.expected)) : null,
      within: t && f.range ? [Math.round(C.history.comboPredicted(t, f.range.low)), Math.round(C.history.comboPredicted(t, f.range.high))] : null,
      first: t ? t.x : null, second: t ? t.y : null, of: h.file.rows[k] ?? null,
    };
  }
  if (f.kind === 'shape') {
    return { ...base, column: f.columns?.[0] ?? null, quantile: f.metric?.q !== undefined ? C.history.QUANTILES[f.metric.q] : null, value: r3(f.value), usual: f.range ? [r3(f.range.low), r3(f.range.high)] : null, expected: f.range ? r3(f.range.expected) : null };
  }
  if (f.kind === 'hours') return { ...base, got: f.hours?.got ?? null, usual: f.hours?.usual ?? null, from: f.hours?.from ?? null, to: f.hours?.to ?? null, fall: f.hours?.fall ?? null };
  return base;
}

/** The like days among the 28 before a day, as a bit a day: bit k-1 set where the day k days before is like it. */
function likeMask(likes, day) {
  let mask = 0;
  for (const x of likes) {
    const k = Math.round((Date.parse(`${day}T00:00:00Z`) - Date.parse(`${x}T00:00:00Z`)) / 86400000);
    if (k >= 1 && k <= 28) mask += 2 ** (k - 1);
  }
  return mask;
}

/**
 * The values of the columns a classifier that spoke credits, counted where data.js has no count of them (DATA.md,
 * `classifier.counted`): what a page needs to say which values a told-apart day is about (STATE.md, State.apart). A
 * coded column is counted every day of the record already (`files[].values`, from the run's measures); what is missing
 * is a text column's values (the scanner's name), counted from the run's own file, and any column on a like day before
 * the record (January), counted from the history the judge read, with that day's rows. A like day's file is its first
 * run's, the one whose rows the recorder kept. A text column with more than COUNTED_TOP values keeps the commonest
 * and says the rest as `(other)`. Null where nothing is missing.
 */
const COUNTED_TOP = 8;
function countedOf(source, run, day, likeDays, columns) {
  const out = {};
  const rows = {};
  const base = baseOf(source)?.file ?? null;
  const fileOfRun = (r) => {
    const f = (r?.about.files ?? []).find((x) => lower(x.source) === lower(source));
    const path = f ? pathBySha.get(`${lower(source)}|${f.sha256}`) : null;
    return path ? csvOf(path) : null;
  };
  const textCounts = (csv, column) => {
    const at = csv ? csv.columns.indexOf(column) : -1;
    if (at < 0) return null;
    const n = {};
    for (const r of csv.rows) { const v = (r[at] ?? '') === '' ? BLANK : r[at]; n[v] = (n[v] ?? 0) + 1; }
    const sorted = Object.entries(n).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
    const keep = Object.fromEntries(sorted.slice(0, COUNTED_TOP));
    const rest = sorted.slice(COUNTED_TOP).reduce((s, [, x]) => s + x, 0);
    if (rest) keep['(other)'] = rest;
    return keep;
  };
  for (const column of columns) {
    for (const d of [day, ...likeDays]) {
      let counts = null;
      if (dayIndex.has(d)) {
        if (measuresOn(d, source)?.values?.[column]) continue;              // a coded column: files[].values has it
        counts = textCounts(fileOfRun(d === day ? (rawOf(run) ?? run) : firstRun.get(d)), column);
      } else if (base) {
        const k = base.days.indexOf(d);
        const vh = base.values?.[column];
        if (k >= 0 && vh?.counts?.[k]) {
          counts = {};
          vh.values.forEach((v, j) => { if (vh.counts[k][j]) counts[jsonValue(v)] = vh.counts[k][j]; });
          if (typeof base.rows?.[k] === 'number') rows[d] = base.rows[k];
        }
      }
      if (counts) (out[column] ??= {})[d] = counts;
    }
  }
  if (!Object.keys(out).length) return null;
  return Object.keys(rows).length ? { values: out, rows } : { values: out };
}

const LEARNED = {};
const learnedCounts ={ verdicts: 0, told: 0, classifier: 0, forest: 0, spoke: 0 };
/** A series of the record's days, one value a day, null where there is none. */
const series = () => days.map(() => null);
for (const id of Object.keys(doc.publish?.watch ?? {})) {
  if (!list.histories[id]) continue;
  const fileSource = isFile(id);
  // A file's figures every day; a watched step's only on the days a learned check spoke of it.
  const every = fileSource;
  const out = { file: fileSource, pattern: null, untold: [] };
  if (every) Object.assign(out, {
    rows: { low: series(), high: series() },
    like: series(),
    forest: { score: series(), cut: series(), days: series(), higher: series(), why: {} },
    classifier: { auc: series(), floor: series(), speaks: series(), n: {}, days: series(), why: {} },
  });
  out.spoke = {};
  days.forEach((day, i) => {
    const run = dayFindings(day).run ?? firstRun.get(day);
    if (!run || !(rawOf(run)?.about.claims ?? []).some((c) => lower(c.source) === lower(id))) return;
    learnedCounts.verdicts++;
    const x = (fileSource && CLASSIFIER_HELD ? retoldOf(run, id, true, false) : null) ?? retoldOf(run, id, false, false);
    if (!x) { out.untold.push(i); return; }
    learnedCounts.told++;
    const h = x.ranges;
    const judge = C.news.judgeOf(x.dayDoc, id);
    out.pattern = judge.pattern;
    const names = C.news.flowNames(x.dayDoc, id);
    const leaveOut = (c) => judge.models?.(c) != null;
    const found = x.story.findings.filter((f) => LEARNED_CHECKS.includes(f.check ?? C.gates.checkOf(f.kind)));
    const spoke = found.filter(SPOKE);
    const detail = {};
    if (every) {
      // The judge's own range for the day's rows (what `numbers.rows.usual` is on a finding), and the like days.
      const amount = h.of({ of: 'trips' })?.at(day);
      if (amount) (out.rows.low[i] = Math.round(amount.low), out.rows.high[i] = Math.round(amount.high));
      out.like[i] = likeMask(C.apart.likeDays({ days: h.file.days }, day, judge.pattern, (d) => !h.learnsFrom(d)), day);
    }
    // The forest.
    if (!judge.checks || judge.checks.forest !== 'off') {
      const e = C.combos.forestEvidence(h, day, { names, label: C.news.labelOf(names), leaveOut });
      if ('why' in e) { if (every) (out.forest.why[e.why] ??= []).push(i); }
      else {
        learnedCounts.forest++;
        if (every) (out.forest.score[i] = r3(e.score), out.forest.cut[i] = r3(e.cut), out.forest.days[i] = e.learned.length, out.forest.higher[i] = e.learned.filter((y) => y.score >= e.score).length);
        if (spoke.length) detail.forest = { score: r3(e.score), cut: r3(e.cut), speaks: e.speaks, from: e.learned[0]?.day ?? null, to: e.learned.at(-1)?.day ?? null, scores: e.learned.map((y) => (Number.isFinite(y.score) ? Math.round(y.score * 100) / 100 : null)), top: e.top.map((t) => ({ name: t.name, columns: t.columns, said: t.words, credit: r3(t.credit) })) };
      }
    }
    // The classifier: only a file's (a step's kept rows are a run's table, which only the engine makes).
    if (x.apart && (!judge.checks || judge.checks.classifier !== 'off')) {
      const e = C.apart.apartEvidence(x.apart.sample, x.apart.today, day, judge.pattern, (d) => h.learnsFrom(d), leaveOut, (since) => h.movedSince(since, day));
      if ('why' in e) (out.classifier.why[e.why] ??= []).push(i);
      else {
        learnedCounts.classifier++;
        const fnd = e.found;
        out.classifier.auc[i] = r3(fnd.auc); out.classifier.floor[i] = r3(fnd.floor); out.classifier.speaks[i] = e.speaks ? 1 : 0; out.classifier.days[i] = e.days.length;
        if (fnd.n !== C.apart.SAMPLE_KEEP) out.classifier.n[i] = fnd.n;
        if (spoke.length) detail.classifier = { auc: r3(fnd.auc), z: r1(fnd.z), floor: r3(fnd.floor), n: fnd.n, speaks: e.speaks, like: [...e.days], columns: fnd.columns.map((c) => ({ column: c.column, share: r3(c.share) })) };
        if (spoke.length && e.speaks) {
          const counted = countedOf(id, run, day, [...e.days], fnd.columns.map((c) => c.column));
          if (counted) detail.classifier.counted = counted;
        }
      }
    }
    for (const check of ['shares', 'shape', 'hours', 'pairs']) {
      const mine = spoke.filter((f) => (f.check ?? C.gates.checkOf(f.kind)) === check).map((f) => learnedFinding(f, h, day));
      if (mine.length) detail[check] = mine;
    }
    if (spoke.length) (learnedCounts.spoke++, out.spoke[i] = detail);
  });
  if (every) out.like = out.like.map((m) => (m === null ? '' : m.toString(36))).join(',');
  if (out.pattern === null) continue;
  if (!out.untold.length) delete out.untold;
  LEARNED[id] = out;
}
console.log(`learned: ${learnedCounts.told} of ${learnedCounts.verdicts} verdicts told again, ${learnedCounts.spoke} where a learned check spoke; forest ${learnedCounts.forest}, classifier ${learnedCounts.classifier}; first-day kept rows the engine's for ${aheadHeld.same} of ${aheadHeld.files} files`);

// ------------------------------------------------------------------ the outputs

const OUTPUTS = model.outputs.map((o) => {
  const st = doc.steps.find((x) => x.id === o.id);
  const contract = doc.contracts?.[o.id];
  const layer = C.gates.gateLayerOf(final, o.id);
  const health = C.overview.healthOf([{ id: o.id, label: o.id, kind: 'step', origins: [o.id] }], days, entries, manifestOf)[0];
  const waits = days.flatMap((day, i) => (waitedNames(day)?.has(o.id) ? [i] : []));
  return {
    id: o.id, flow: flowIdOf(o.id), ...(sectionOf(o.id) ? { section: sectionOf(o.id) } : {}), ...(layer ? { layer } : {}),
    ...(o.about ? { about: o.about } : {}),
    noun: nounOf(o.id), does: st.kind, ...(watched.has(lower(o.id)) ? { watched: true } : {}), ...(st.context ? { context: st.context } : {}),
    reads: [...o.reads], from: [...o.from],
    ...(contract ? { contract: { id: contract.id, version: contract.version, status: contract.status, ...(contract.description ? { purpose: contract.description.purpose, limitations: contract.description.limitations, usage: contract.description.usage } : {}), ...(contract.sla ? { sla: { ...contract.sla } } : {}), columns: (contract.columns ?? []).map((c) => ({ name: c.name, type: c.type, ...(c.description ? { means: c.description } : {}), ...(c.key ? { key: true } : {}), ...(c.required ? { required: true } : {}), ...(c.values ? { values: c.values } : {}) })) } } : {}),
    // The table as the day stands: a day filled, and still standing filled, has the filled run's rows (what readers got).
    rows: days.map((day) => rowsIn(standsOf(day), o.id)),
    days: cellsSaid(health.cells),
    ...(waits.length ? { waited: waits } : {}),
  };
});

// ------------------------------------------------------------------ the data model

/** The day the app's map opens on (`main.ts` mapDay): the first day still waiting, else the latest day arrived. */
const mapDay = days.find((d) => outcomeOn.get(d).outcome === 'waiting') ?? [...month].reverse().find((d) => d.state !== 'notRun' && d.state !== 'notArrived')?.day ?? last;
const MODEL = {
  day: mapDay,
  kinds: model.kinds.map((k) => {
    const t = final.ontology?.objectTypes.find((x) => x.id === k.id);
    return { id: k.id, name: k.name, one: k.noun, many: k.plural, icon: k.icon, file: k.dataset, key: k.key, ...(t?.description ? { about: t.description } : {}), files: k.datasets, count: rowsIn(lastRunOf.get(mapDay), k.dataset), countLast: rowsIn(lastRunOf.get(last), k.dataset) };
  }),
  relations: model.relations.map((r) => ({ from: r.from, to: r.to, name: r.name, label: r.label, joins: r.joins, ...(r.since ? { since: r.since } : {}), via: r.via.map((v) => ({ file: v.ds, ...(v.col ? { column: v.col } : {}) })) })),
  joins: model.joins.map((j) => ({ from: j.from, ...(j.col ? { column: j.col } : {}), to: j.to, toColumn: j.toCol, rel: j.rel, ...(j.since ? { since: j.since } : {}) })),
};

// ------------------------------------------------------------------ the score

const controlIds = [...new Set(days.flatMap((d) => Object.keys(markOf(d)?.failing ?? {})))].sort();
const allCuts = ['score', 'coverage'].flatMap((series) => C.across.cutsOf(register.entries.map((e) => e.change), stepsByChange, series).filter((c) => dayIndex.has(c.day)).map((c) => ({ ...c, series })));
const adjustedOf = (series) => C.across.adjusted(points.map((p) => ({ day: p.day, value: p[series] })), allCuts.filter((c) => c.series === series)).map((p) => p.value);
const SCORE = {
  title: list.posture?.title ?? null, about: list.posture?.about ?? null,
  score: points.map((p) => p.score), coverage: points.map((p) => p.coverage),
  applying: days.map((d) => markOf(d)?.checks?.applying ?? null), evidence: days.map((d) => markOf(d)?.checks?.evidence ?? null), failing: days.map((d) => markOf(d)?.checks?.failing ?? null),
  controls: Object.fromEntries(Object.entries(rec.controls ?? {}).sort(([a], [b]) => (a < b ? -1 : 1))),
  byControl: Object.fromEntries(controlIds.map((id) => [id, days.map((d) => (markOf(d)?.failing ? (markOf(d).failing[id] ?? 0) : null))])),
  first: Object.fromEntries(days.flatMap((d) => (rec.posture?.[d]?.first ? [[d, rec.posture[d].first]] : []))),
  read: { all: scoreOver(days, dayMid), ...Object.fromEntries(monthIds.map((m) => [m, scoreOver(days.filter((d) => d.startsWith(m)), several ? dayMid : dayShort)])) },
  cuts: allCuts.map((c) => ({ series: c.series, day: c.day, change: c.change, step: c.step })),
  ...(allCuts.length ? { adjusted: Object.fromEntries([...new Set(allCuts.map((c) => c.series))].map((sr) => [sr, adjustedOf(sr)])) } : {}),
};

// ------------------------------------------------------------------ rows of the files themselves

/** How many rows of a file a row view gets. */
const ROWS_SHOWN = 8;
/** The file a source had on a day: its first, or the n-th sent again. */
function listedFile(file, day, n = 0) {
  const src = raw.sources[file];
  if (!src) return null;
  if (src.entry) return { path: src.entry.path, rows: null };
  const x = n === 0 ? (src.loads ?? []).find((l) => l.slot === day) : (src.deliveries ?? []).find((l) => l.slot === day && l.n === n);
  return x ? { path: x.file, rows: x.rows, exported: x.exported_at ?? null } : null;
}
const ROWS = {};
function addRows(file, day, n = 0) {
  const key = `${file}@${day}${n ? `#${n + 1}` : ''}`;
  if (ROWS[key] || !dayIndex.has(day)) return;
  const f = listedFile(file, day, n);
  const csv = f ? csvOf(f.path) : null;
  if (!csv) return;
  ROWS[key] = { file, d: day, v: n + 1, path: f.path, ...(f.exported ? { exported: f.exported } : {}), total: csv.rows.length, columns: csv.columns, rows: csv.rows.slice(0, ROWS_SHOWN) };
}
/** Two versions of a day's file, by its key: the rows only one has, the keys the first repeats, the cells that differ. */
function compareFiles(file, day, n) {
  const a = csvOf(listedFile(file, day, n - 1)?.path ?? '');
  const b = csvOf(listedFile(file, day, n)?.path ?? '');
  const keyCols = FILES.find((x) => x.id === file)?.key ?? [];
  if (!a || !b || !keyCols.length || keyCols.some((k) => !a.columns.includes(k) || !b.columns.includes(k))) return null;
  const index = (csv) => {
    const at = keyCols.map((k) => csv.columns.indexOf(k));
    const by = new Map();
    let repeated = 0;
    for (const r of csv.rows) {
      const k = at.map((i) => (r[i] ?? '').trim().toLowerCase()).join('|');
      if (by.has(k)) repeated++;
      else by.set(k, r);
    }
    return { by, repeated };
  };
  const x = index(a);
  const y = index(b);
  const byColumn = {};
  const examples = [];
  let changed = 0;
  for (const [k, ra] of x.by) {
    const rb = y.by.get(k);
    if (!rb) continue;
    let differs = false;
    for (const c of a.columns) {
      const was = ra[a.columns.indexOf(c)] ?? '';
      const now = rb[b.columns.indexOf(c)] ?? '';
      if (was === now) continue;
      differs = true;
      byColumn[c] = (byColumn[c] ?? 0) + 1;
      if (examples.length < ROWS_SHOWN) examples.push({ key: keyCols.map((kc) => ra[a.columns.indexOf(kc)]).join(' '), column: c, was, now });
    }
    if (differs) changed++;
  }
  return {
    file, d: day, key: keyCols, rows: [a.rows.length, b.rows.length], keys: [x.by.size, y.by.size],
    repeated: [x.repeated, y.repeated],
    onlyFirst: [...x.by.keys()].filter((k) => !y.by.has(k)).length, onlySecond: [...y.by.keys()].filter((k) => !x.by.has(k)).length,
    changed, byColumn, examples,
  };
}
const COMPARED = [];
for (const d of DAYS) {
  // The file a held day is about: as it arrived, as readers kept it, as it was sent again, and the day a fill took.
  for (const h of d.held ?? []) {
    const file = subject(h.of);
    if (!isFile(file)) continue;
    addRows(file, d.d);
    if (d.readers) addRows(file, d.readers);
  }
  for (const v of d.versions ?? []) if (v.is === 'sent') { addRows(v.file, d.d); const n = (raw.sources[v.file]?.deliveries ?? []).find((x) => x.slot === d.d && x.file === v.path)?.n ?? 1; addRows(v.file, d.d, n); const c = compareFiles(v.file, d.d, n); if (c) COMPARED.push(c); }
  for (const t of d.timeline) if (t.fill?.from) addRows(t.fill.file, t.fill.from);
}
// The file a change set is about, on the day it was written down; and the inventory, on the map's day and the last.
for (const c of CHANGES) for (const file of c.about.filter(isFile)) addRows(file, c.recorded.slice(0, 10));
for (const k of MODEL.kinds) if (raw.sources[k.file]?.loads && FILES.some((f) => f.scope && (final.ontology?.rows ?? []).some((r) => r.dataset === f.id && r.of === k.id))) { addRows(k.file, mapDay); addRows(k.file, last); }

// ------------------------------------------------------------------ the catalogue, the scenes, the flow

const CATALOGUE = list.catalogue.map((e) => {
  const own = J(e.file);
  const theirs = new Set((own.flows ?? []).flatMap((f) => [...f.sources, ...f.steps]).map(lower));
  const mine = own.steps.filter((s) => !theirs.has(lower(s.id)));
  const problems = C.catalogue.addProblems(doc, own);
  return {
    id: e.id, name: e.name, about: e.description ?? '',
    reads: e.reads.map((r) => ({ id: r.id, name: r.name })),
    gives: e.gives.map((id) => { const st = own.steps.find((s) => s.id === id); return { id, ...(st?.dataset?.description ?? st?.description ? { about: st.dataset?.description ?? st.description } : {}) }; }),
    files: e.files, steps: mine.map((s) => ({ id: s.id, does: s.kind, reads: [...s.inputs], ...(s.dataset !== undefined ? { output: true } : {}) })),
    ...(e.inputs?.length ? { inputs: e.inputs.map((x) => ({ id: x.id, ...(x.description ? { about: x.description } : {}), columns: [...(x.columns ?? [])] })) } : {}),
    ...(e.settings?.length ? { settings: e.settings.map((x) => ({ ...x })) } : {}),
    // Whether it can be added as it is (core/catalogue.ts `addProblems`): one with open inputs is added as a use.
    adds: problems.length === 0, ...(problems.length ? { why: problems } : {}),
  };
});
const SCENES = (list.scenes?.scenes ?? []).map((s) => ({ ...(s.n !== undefined ? { n: s.n } : {}), title: s.title, said: s.said, looks: s.looks.map((l) => ({ ...l })) }));

const named = days.flatMap((d) => { const n = C.calendar.namedOf(d, calendar); return n ? [{ d, name: n, ...(C.calendar.holidayOf(d, calendar) ? { holiday: true } : {}) }] : []; });
const FLOW = {
  id: doc.id, name: doc.name, about: doc.description ?? '',
  ...(list.posture ? { product: { title: list.posture.title, about: list.posture.about ?? null, tables: Object.fromEntries(['units', 'org', 'apps', 'owners', 'queue', 'controls'].flatMap((k) => (list.posture[k] ? [[k, list.posture[k]]] : []))) } } : {}),
  people: principals.map((p) => ({ id: p.id, name: p.name, ...(p.role ? { role: p.role } : {}), ...(p.owner ? { owner: true } : {}), may: C.policy.DECIDE_OPTIONS.filter((o) => C.policy.checkDecision(doc.policies, p.id, o).allowed) })),
  owners: C.agree.partsIn(doc).map((part) => ({ of: part.kind === 'estate' ? `estate:${part.id}` : part.id, name: part.name, by: C.agree.ownersOf(doc, part).map((o) => o.id) })),
  now: rec.now, first, last, months: monthIds,
  judged: judged ? { id: judged, noun: nounOf(judged) } : null,
  hold: [...(doc.publish?.hold ?? [])], reach: doc.publish?.reach ?? null,
  counts: { flows: (doc.flows ?? []).length, files: doc.sources.length, daily: list.daily.length, steps: doc.steps.length, outputs: OUTPUTS.length, watched: watched.size, days: days.length, entries: rec.entries.length },
  named,
  // The calendar's named days after the record's last, for two months: what is known ahead of a day.
  ...((() => { const ahead = Array.from({ length: 61 }, (_, k) => C.calendar.plusDays(last, k + 1)).flatMap((d) => { const n = C.calendar.namedOf(d, calendar); return n ? [{ d, name: n, ...(C.calendar.holidayOf(d, calendar) ? { holiday: true } : {}) }] : []; }); return ahead.length ? { namedAhead: ahead } : {}; })()),
  // The other pages of the site that show a flow this one reads (loads.json `pages`): a reader the record names.
  ...(raw.pages && Object.keys(raw.pages).length ? { pages: Object.entries(raw.pages).map(([flow, p]) => ({ flow, href: p.href })) } : {}),
};
const CHECKS = Object.fromEntries(C.gates.CHECK_NAMES.map((id) => [id, { plain: C.explain.CHECK_PLAIN[id], says: C.gates.CHECK_SAID[id], ...(C.gates.WRITTEN.has(id) ? { written: true } : { learned: true }) }]));
const WORDS = {
  outcome: { ...C.overview.OUTCOME_WORD }, how: { ...C.overview.HOW_WORD },
  mode: { ...C.explain.MODE_EXPLAINED }, layer: { ...C.gates.LAYER_SAID },
  cell: { '.': 'fine', u: 'unusual', h: 'held the day', r: 'its file was refused', n: 'not judged yet', '-': 'not built', w: 'waited on another flow', ' ': 'no run' },
};

// ------------------------------------------------------------------ the published tables, from a run of the day again

const csvRowsOf = (file, day, key, id) => {
  const csv = csvOf(listedFile(file, day)?.path ?? '');
  if (!csv) return null;
  const at = csv.columns.indexOf(key);
  if (at < 0) return null;
  const want = String(id).trim().toLowerCase();
  const rows = csv.rows.filter((r) => (r[at] ?? '').trim().toLowerCase() === want);
  return { columns: csv.columns, rows };
};

/**
 * The rows of a control's own file a failing application is told from: its row, in a file that has an application a
 * row; in a ledger with many rows an application (the findings), its open critical and high findings, the oldest first.
 */
function evidenceOf(file, day, app) {
  const ev = csvRowsOf(file, day, 'app_id', app);
  if (!ev || ev.rows.length <= 1) return ev;
  const at = (c) => ev.columns.indexOf(c);
  if (at('status') < 0 || at('severity') < 0 || at('first_found') < 0) return ev;
  const open = ev.rows.filter((r) => ['new', 'active', 're-opened'].includes((r[at('status')] ?? '').toLowerCase()) && ['critical', 'high'].includes((r[at('severity')] ?? '').toLowerCase()));
  return { columns: ev.columns, rows: open.sort((a, b) => (a[at('first_found')] < b[at('first_found')] ? -1 : a[at('first_found')] > b[at('first_found')] ? 1 : 0)), of: ev.rows.length };
}

async function publishedOf() {
  let E;
  try {
    E = await bundled('engine', ENGINE_ENTRY, ['smaltdb', 'smaltdb/*', '@smaltdb/*', '@smaltworks/*', 'hyparquet', 'hyparquet-compressors']);
  } catch (e) {
    throw new Error(`the engine couldn’t be loaded (${String(e?.message ?? e).split('\n')[0]}): run \`npm ci && npm run deps\` at the repository root, or pass --no-engine to leave the published tables out`);
  }
  const version = smaltdbVersion();
  /** A day run again as its recorded run read it: the same files, the same rules as known then, the same context. Its
   * outputs are taken only where each one's content hash is the recorded run's. */
  async function ran(day, withDoc = doc) {
    const e = [...(C.month.runsByDay(all).get(day) ?? [])].reverse().find((x) => x.about.outcome === 'ok');
    if (!e) return null;
    const m = manifestOf(e.about.manifest);
    const db = E.Database.openMemory({ plugins: [E.io, E.external, E.parquet, E.smaltfl] });
    const sources = {};
    for (const n of m.nodes) {
      if (!n.file || !n.ingest) continue;
      const bytes = new Uint8Array(bytesOf(n.ingest.path));
      const sha = sha256(bytes);
      if (sha !== n.file.sha256) throw new Error(`${n.ingest.path} isn’t the file the recorded run of ${day} read`);
      await E.pinFile(db, raw.sources[n.origin].file, bytes, sha);
      sources[n.origin] = { path: n.ingest.path, ...(n.ingest.from ? { from: n.ingest.from } : {}), at: n.ingest.at, sha256: sha };
    }
    for (const [id, b] of Object.entries(raw.sources)) if (doc.sources.some((x) => x.id === id)) await db.execAsync(E.pinnedDdl(b));
    const before = rec.entries.slice(0, rawAt(e));
    const context = E.contextKnown(before, before.filter((x) => x.kind === 'event').map((x) => x.about), e.at);
    const r = await E.runFlow(db, withDoc, { smaltdb: version, parameters: { [period ?? 'day']: day }, data: null, asOf: e.at, sources, context });
    // With a flow added, the context tables say other rules in force (the added flow's among them), as they should:
    // they are no data of the day (core/month.ts `restatedOutcome` leaves them out too), and are not compared.
    const aside = withDoc === doc ? new Set() : new Set(C.document.contextTables(doc));
    const compared = Object.entries(m.outputs).filter(([name]) => !aside.has(name));
    const differ = compared.filter(([name, o]) => r.manifest.outputs[name]?.content !== o.content).map(([name]) => name);
    if (differ.length) throw new Error(`${day} run again: ${differ.length} of ${compared.length} outputs differ from the recorded run (${differ.slice(0, 4).join(', ')})`);
    const table = (name) => {
      const key = r.manifest.outputs[name]?.key;
      const found = key ? db.query('SELECT tbl FROM _smaltfl_versions WHERE key = ?', [key]).rows[0] : undefined;
      if (!found) throw new Error(`${day} run again: no version of ${name}`);
      return `"${String(found[0])}"`;
    };
    const rows = (sql) => { const q = db.query(sql); return q.rows.map((row) => Object.fromEntries(q.columns.map((c, i) => [c, row[i]]))); };
    return { day, e, db, r, table, rows, outputs: Object.keys(m.outputs).length, compared: compared.length, samePlan: withDoc === doc ? r.manifest.plan === m.plan : null };
  }
  const P = list.posture;
  if (!P) return null;
  const unitOf = (n) => ({ id: n.id, name: n.name, level: n.level, ...(n.leader ? { leader: n.leader, ...(n.leaderHow && n.leaderHow !== 'leader' ? { leaderHow: n.leaderHow } : {}), led: C.posture.leaderSaid(n) } : {}), applications: n.applications, critical: n.critical, score: n.score, coverage: n.coverage, grade: n.grade, failingCritical: n.failingCritical, overdue: n.overdue, expiring: n.expiring, said: C.posture.scoreSaid(n), counts: C.posture.unitCounts(n) });
  /** The organisation's roll-up on a day, the lowest scores first (core/posture.ts `postureTree`): the group, its
   * segments and their business units. */
  const treeOf = (x) => {
    const tree = C.posture.postureTree(x.rows(`SELECT org_unit_id, name, level, parent_id, leader_name, leader_how FROM ${x.table(P.org)}`), x.rows(`SELECT org_unit_id, applications, critical, score, coverage, failing_critical, overdue, expiring FROM ${x.table(P.units)}`));
    if (!tree.root) return null;
    return { group: unitOf(tree.root), segments: tree.root.children.map((s) => ({ ...unitOf(s), ...(x.day === last ? { units: s.children.map(unitOf) } : {}) })), ...(tree.unassigned ? { unassigned: unitOf(tree.unassigned) } : {}) };
  };
  const out = { smaltdb: version, days: {} };
  // The last day, the first day of its month, and the record's first day: now, since the month began, since the start.
  const lastMonthFirst = days.find((d) => d.startsWith(last.slice(0, 7)));
  const wanted = [...new Set([first, lastMonthFirst, last])].filter((d) => (C.month.runsByDay(all).get(d) ?? []).some((x) => x.about.outcome === 'ok'));
  for (const day of wanted) {
    const x = await ran(day);
    if (!x) continue;
    const tree = treeOf(x);
    const entry = { checked: { outputs: x.outputs, sameContent: x.compared, samePlan: x.samePlan }, ...(tree ?? {}) };
    if (day === last && tree && P.apps) {
      // What fails where: the applications failing each control, by segment; and, for each, the first few applications,
      // the critical and the lowest scores first, each with the row of the control's own file it is told from.
      const feedOf = Object.fromEntries(Object.entries(list.datamodel?.evidence?.datasets ?? {}).map(([file, c]) => [c.id, file]));
      const controls = x.rows(`SELECT control_id, name, weight, cadence, allocation FROM ${x.table(P.controls ?? 'dim_control')}`).sort((a, b) => (a.control_id < b.control_id ? -1 : 1));
      const failing = x.rows(`SELECT f.segment_id, f.business_unit_id, f.control_id, f.app_id, s.name, s.tier, s.score, s.grade, s.failing, q.reason, q.severity, q.days_overdue, q.due_on FROM ${x.table('failing_by_unit')} f LEFT JOIN ${x.table(P.apps)} s ON s.app_id = f.app_id LEFT JOIN ${x.table(P.queue ?? 'remediation_queue')} q ON q.app_id = f.app_id AND q.control_id = f.control_id`);
      const unitName = new Map([tree.group, ...tree.segments, ...tree.segments.flatMap((s) => s.units)].map((u) => [u.id, u.name]));
      const cmp = (a, b) => String(a.tier ?? '9').localeCompare(String(b.tier ?? '9')) || (Number(a.score ?? 1e9) - Number(b.score ?? 1e9)) || (String(a.app_id) < String(b.app_id) ? -1 : 1);
      const APPS_SHOWN = 4;
      const bySegment = {};
      for (const s of tree.segments) {
        const mine = failing.filter((f) => f.segment_id === s.id);
        const perControl = {};
        for (const c of controls) {
          const list2 = mine.filter((f) => f.control_id === c.control_id).sort(cmp);
          if (!list2.length) continue;
          const file = feedOf[c.control_id] ?? null;
          perControl[c.control_id] = {
            failing: list2.length,
            apps: list2.slice(0, APPS_SHOWN).map((f) => {
              const ev = file ? evidenceOf(file, day, f.app_id) : null;
              return {
                app: f.app_id, name: f.name, tier: f.tier, unit: unitName.get(f.business_unit_id) ?? f.business_unit_id, score: f.score, grade: f.grade, failing: f.failing,
                ...(f.reason ? { reason: f.reason } : {}), ...(f.severity ? { severity: f.severity } : {}), ...(f.due_on ? { due: f.due_on } : {}), ...(f.days_overdue ? { overdue: f.days_overdue } : {}),
                ...(ev && ev.rows.length ? { evidence: { file, rows: ev.rows.slice(0, 2), ...(ev.rows.length > 2 ? { more: ev.rows.length - 2 } : {}) } } : {}),
              };
            }),
          };
        }
        bySegment[s.id] = perControl;
      }
      entry.controls = controls.map((c) => ({ id: c.control_id, name: c.name, weight: c.weight, cadence: c.cadence, allocation: c.allocation, ...(feedOf[c.control_id] ? { file: feedOf[c.control_id] } : {}) }));
      entry.failing = bySegment;
      entry.failingRows = failing.length;
    }
    out.days[day] = entry;
    x.db.close();
  }
  // The catalogue's flows that can be added as they are, added and run on the last day: what each gives on its first day.
  const addable = list.catalogue.filter((e) => C.catalogue.addProblems(doc, J(e.file)).length === 0);
  if (addable.length) {
    let withThem = doc;
    for (const e of addable) withThem = E.addFlow(withThem, J(e.file), e.path, e.hash);
    const x = await ran(last, withThem);
    if (x) {
      out.catalogue = { d: last, checked: { outputs: x.outputs, sameContent: x.compared, contextLeftOut: x.outputs - x.compared }, flows: {} };
      for (const e of addable) {
        out.catalogue.flows[e.id] = Object.fromEntries(e.gives.map((name) => {
          const q = x.db.query(`SELECT * FROM ${x.table(name)}`);
          return [name, { rows: q.rows.length, columns: q.columns, first: q.rows.slice(0, ROWS_SHOWN), held: x.r.holds.some((h) => h.origin === name) }];
        }));
      }
      x.db.close();
    }
  }
  return out;
}
const PUBLISHED = NO_ENGINE ? null : await publishedOf();

// ------------------------------------------------------------------ the file

const DATA = {
  meta: {
    format: 'smaltfl-three-jobs-data/1',
    from: { flow: list.flow.from ?? list.flow.path, built: list.built ?? null, recorded: { format: rec.format, build: rec.build, sha256: list.recorded.sha256 } },
    days,
    published: PUBLISHED ? 'run again in the engine from the folder’s files; every table taken has the recorded run’s content hash' : 'left out (--no-engine)',
    contract: 'tools/three-jobs/DATA.md',
  },
  flow: FLOW,
  words: WORDS,
  checks: CHECKS,
  months: MONTHS,
  waiting: WAITING,
  days: DAYS,
  changes: CHANGES,
  events: EVENTS,
  flows: FLOWS,
  canvas: CANVAS,
  files: FILES,
  outputs: OUTPUTS,
  model: MODEL,
  score: SCORE,
  rows: ROWS,
  compared: COMPARED,
  catalogue: CATALOGUE,
  scenes: SCENES,
  learned: LEARNED,
  // What every step reads, by id, as the flow writes it (the canvases draw a read flow as one card).
  graph: Object.fromEntries(doc.steps.map((st) => [st.id, [...(st.inputs ?? [])]])),
  ...(PUBLISHED ? { published: PUBLISHED } : {}),
};
// One line a part, so a change to one part is one line of a diff.
const text = `// Made by tools/three-jobs/scripts/make-data.mjs from a built demo's data folder. Do not edit: run it again.\n// What each field is, and where it comes from: tools/three-jobs/DATA.md.\nwindow.DATA = {\n${Object.entries(DATA).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n};\n`;
const size = Buffer.byteLength(text, 'utf8');
if (size > BUDGET) {
  const parts = Object.entries(DATA).map(([k, v]) => [k, Buffer.byteLength(JSON.stringify(v), 'utf8')]).sort((a, b) => b[1] - a[1]);
  throw new Error(`the data file would be ${fmt(size)} bytes, over its ${fmt(BUDGET)}: ${parts.slice(0, 6).map(([k, n]) => `${k} ${fmt(n)}`).join(', ')}`);
}
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, text);
console.log(`${OUT}: ${fmt(size)} bytes (${Object.entries(DATA).map(([k, v]) => `${k} ${Math.round(Buffer.byteLength(JSON.stringify(v), 'utf8') / 1024)}k`).join(', ')})`);
