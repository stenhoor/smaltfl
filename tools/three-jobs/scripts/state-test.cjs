// The eleven journeys of the brief (BRIEF.md §7), walked through the state engine with no page: each asserts what the
// brief says must happen, on the numbers of app/js/data.js. One line a journey; exit 0 when all pass.
//   node tools/three-jobs/scripts/state-test.cjs
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');

const JS = path.join(__dirname, '..', 'app', 'js');
const win = {};                                                            // data.js is one statement: window.DATA = {…};
new Function('window', fs.readFileSync(path.join(JS, 'data.js'), 'utf8'))(win);
const DATA = win.DATA;
// app/js/package.json has Node read the two scripts as CommonJS; without it they still set themselves on the global.
const fromFile = (name, global) => { const m = require(path.join(JS, name)); return m && Object.keys(m).length ? m : globalThis[global]; };
const App = fromFile('core.js', 'App');
const State = fromFile('state.js', 'State');
State.load(DATA);

const ix = (d) => DATA.meta.days.indexOf(d);
const file = (id) => DATA.files.find((f) => f.id === id);
const day = (d) => DATA.days.find((x) => x.d === d);
const same = (a, b, what) => assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), what);
const n = App.fmt.n;

const journeys = [];
const journey = (id, scenario, what, fn) => journeys.push({ id, scenario, what, fn });

// ---------------------------------------------------------------------------------------------- A. a new flow ----

journey('A1', 'new-catalogue', 'a flow made already', () => {
  assert.equal(State.scenario().today, '2024-03-26', 'the calm day is Tue Mar 26');
  const v = State.verdict();
  assert.equal(v.state, 'normal'); assert.equal(v.action, null); assert.equal(State.waiting().length, 0, 'nothing waits on the calm day');
  const cert = State.catalogue().find((c) => c.id === 'certificates');
  assert.ok(cert.adds && !cert.added);
  same(cert.reads.map((r) => r.id), ['inventory', 'feeds']); same(cert.gives.map((g) => g.id), ['certs_expiring', 'certs_by_issuer']);
  same(cert.sits.edges, [['flow:inventory', 'flow:certificates'], ['flow:feeds', 'flow:certificates']], 'where its card would sit');
  const before = State.outputs().of;
  const r = State.addFlow('certificates');
  assert.ok(r.ok, r.why);
  const ran = DATA.published.catalogue.flows.certificates;
  assert.equal(r.firstRun.published, true, 'its first day publishes');
  same(r.firstRun.outputs.map((o) => [o.id, o.rows]), Object.keys(ran).map((id) => [id, ran[id].rows]), 'its rows are the run the data has');
  assert.equal(r.firstRun.day, DATA.published.catalogue.d); assert.equal(r.firstRun.illustration, true, 'a run of another day says so');
  const top = State.canvas('top');
  const card = top.nodes.find((x) => x.id === 'flow:certificates');
  assert.ok(card && card.kind === 'flow' && card.title === 'Certificates', 'its card is on the canvas');
  assert.equal(top.edges.filter((e) => e[1] === 'flow:certificates').length, 2);
  assert.equal(State.outputs().of, before + 2);
  const top1 = State.record()[0];
  assert.ok(top1.session && top1.kind === 'flow' && top1.who.name === 'Owner' && top1.at === State.now(), 'the record has who and when');
  const no = State.addFlow('by_unit');
  assert.equal(no.ok, false); assert.equal(no.why, DATA.catalogue.find((c) => c.id === 'by_unit').why[0], 'a flow with open inputs says why, in the data’s words');
  return `Certificates added on ${State.today().label}: ${before} outputs become ${State.outputs().of}; first run ${r.firstRun.outputs.map((o) => `${o.id} ${n(o.rows)}`).join(', ')} (as run on ${r.firstRun.label})`;
});

journey('A2', 'new-files', 'from three files', () => {
  const b = State.build.start('files');
  same(b.offered.map((o) => o.name), ['cmdb_apps_2024-03-26.csv', 'access_reviews_2024-03-26.csv', 'exceptions_2024-03-26.csv']);
  const i = ix('2024-03-26');
  const props = b.offered.map((o) => State.build.readFile(o.name));
  props.forEach((p) => {
    const f = file(p.file);
    assert.equal(p.rows, f.rows[i], `${p.name}: rows are the day’s`); assert.equal(p.columns.length, f.columns.length);
    same(p.key.columns, f.key, `${p.name}: its key is the data model’s`);
  });
  same(props.filter((p) => !p.certain).map((p) => p.file), ['exceptions'], 'one proposal comes back uncertain');
  assert.equal(State.build.runFirstDay().ok, false, 'nothing runs before the files are confirmed');
  props.forEach((p) => assert.ok(State.build.confirm({ file: p.file }).confirmed));
  const map = State.build.get().map;
  assert.equal(map.files.length, 3); assert.equal(map.links.length, 2, 'the map grows: both files link to the applications');
  const days = DATA.meta.days.slice(0, i + 1).length;
  let checks = 0;
  props.forEach((p) => {
    const pc = State.build.proposeChecks(p.file);
    assert.equal(pc.of, days);
    pc.checks.filter((c) => c.tried.n !== null).forEach((c) => { checks += 1; assert.equal(c.tried.n, 0, `${p.name} ${c.id}`); assert.equal(c.tried.said.indexOf(`would have paused 0 of ${days} days`), 0); });
    assert.ok(pc.checks.filter((c) => c.tried.n === null).every((c) => c.tried.illustration), 'a check that cannot be tried says so');
  });
  const j = State.build.join({ left: 'access_reviews', right: 'cmdb_apps', on: 'app_id' });
  const ar = file('access_reviews'), cmdb = file('cmdb_apps');
  assert.equal(j.matched, ar.rows[i]); same(j.unmatched, { access_reviews: 0, cmdb_apps: cmdb.rows[i] - ar.rows[i] });
  assert.equal(j.sample.rows.length, 5, 'five rows of the result'); assert.equal(j.sample.rows[0][0], 'APP-0001');
  const other = State.build.join({ left: 'exceptions', right: 'cmdb_apps', on: 'app_id' });
  assert.ok(other.matched === null && other.illustration, 'a join the data does not count says so');
  State.build.join({ left: 'access_reviews', right: 'cmdb_apps', on: 'app_id' });
  const o = State.build.output({ name: 'Overdue access reviews', where: { column: 'status', value: 'fail' }, columns: ['app_id', 'name', 'owner_team_id', 'tier', 'next_due', 'status'], contract: { purpose: 'The access team’s weekly follow-up' } });
  assert.equal(o.rows, ar.values.status.fail[i], 'the output’s rows are the day’s failing reviews');
  assert.ok(o.contract.columns.find((c) => c.name === 'app_id').key && o.contract.version === '1.0.0');
  const run = State.build.runFirstDay();
  assert.ok(run.published && run.output.rows === o.rows, 'the first day publishes');
  const saved = State.build.save();
  same(saved.files.map((f) => f.name), ['flow.json', 'bronze.nb.ts', 'access_review_follow_up.nb.ts']);
  saved.files.forEach((f) => assert.equal(f.bytes, Buffer.byteLength(f.text), 'a size is its text’s'));
  assert.equal(saved.illustration, true); assert.equal(JSON.parse(saved.files[0].text).sources.length, 3);
  assert.equal(State.build.get().step, 'done');
  return `3 files read (${props.map((p) => `${p.name} ${n(p.rows)}`).join(', ')}), Exceptions confirmed; ${checks} checks would have paused 0 of ${days} days; join ${n(j.matched)} matched, ${n(j.unmatched.cmdb_apps)} applications without; ${o.name} ${n(o.rows)} rows published; ${saved.said}`;
});

journey('A3', 'new-mismatch', 'something is off while building', () => {
  State.build.start('files');
  assert.ok(State.build.confirm({ file: State.build.readFile('cmdb_apps_2024-03-26.csv').file }).ok);
  const p = State.build.readFile('access_reviews_2024-03-26.csv');
  assert.equal(p.columns[0].name, 'AppID'); assert.ok(!p.certain);
  assert.ok(p.mismatch.readAs === 'app_id' && p.mismatch.illustration, 'the header is acted out, and says so');
  const joinsOn = DATA.model.joins.filter((x) => x.to === 'cmdb_apps' && x.column === 'app_id' && x.from !== 'access_reviews' && !file(x.from).awaited);
  same(p.mismatch.joinsOn.files.map((f) => f.file), joinsOn.map((x) => x.from), 'what joins on it is the data model’s');
  assert.equal(State.build.confirm({ file: 'access_reviews' }).ok, false, 'it is not confirmed until the column is read');
  const c = State.build.confirm({ file: 'access_reviews', readAs: true });
  assert.ok(c.confirmed && c.columns[0].readAs === 'app_id');
  const pc = State.build.proposeChecks('access_reviews');
  const tight = pc.checks.filter((k) => k.tight);
  assert.equal(tight.length, 1, 'one proposed check is too tight');
  const t = tight[0], f = file('access_reviews'), i = ix('2024-03-26');
  const mine = DATA.meta.days.slice(0, i + 1).filter((d) => { const k = ix(d), share = f.values.status.pass[k] / f.rows[k]; return share < t.low || share > t.high; });
  same(t.tried.days, mine, 'the days it would have paused are counted from each day’s shares');
  assert.ok(t.tried.n > 0 && t.tried.of === i + 1);
  State.build.join({ left: 'access_reviews', right: 'cmdb_apps', on: 'app_id' });
  State.build.output({ name: 'overdue_access_reviews', where: { column: 'status', value: 'fail' } });
  const first = State.build.runFirstDay();
  assert.equal(first.published, mine.indexOf('2024-03-26') < 0, 'the first day is paused by the tight check exactly when today is one of its days');
  const loose = State.build.setCheck({ file: 'access_reviews', check: t.id, low: t.loosen.low, high: t.loosen.high });
  assert.ok(loose.tried.n === 0 && !loose.tight && loose.firstDay.passes, 'loosened, it pauses none');
  const run = State.build.runFirstDay();
  assert.ok(run.published, 'the first day publishes');
  return `AppID read as app_id (${p.mismatch.joinsOn.files.length} other files join on it); "${t.says}" would have paused ${t.tried.n} of ${t.tried.of} days (${t.tried.labels.join(', ')}); loosened to "${loose.says}": 0; first day published, ${n(run.output.rows)} rows`;
});

// ------------------------------------------------------------------------------------- B. diagnose and correct ----

journey('B1', 'today-empty', 'quick', () => {
  const v = State.verdict();
  assert.ok(v.paused && v.word === 'Paused' && v.day.d === '2024-03-27' && v.day.isToday);
  assert.equal(v.cause.human, 'Access reviews arrived empty');
  assert.equal(v.waits.n, 11); assert.equal(v.waits.of, 40); assert.equal(v.readers.day, '2024-03-26'); assert.equal(v.action.label, 'Decide');
  const d = State.day();
  const sheet = day('2024-03-27').sheet;
  const keep = d.choices.find((c) => c.choice === 'keep'), fill = d.choices.find((c) => c.choice === 'fill'), asis = d.choices.find((c) => c.choice === 'asis');
  assert.ok(keep.recommended && keep.label === 'Keep Tue 26' && keep.rows === 1438 && keep.why === sheet.why);
  assert.ok(fill.from === '2024-03-26' && fill.rows === 1438 && asis.rows === 0);
  assert.ok(!d.choices.some((c) => c.from === '2024-03-28'), 'a day still to come is no day to fill from');
  const r = State.decide({ choice: 'keep' });
  assert.ok(r.ok, r.why);
  assert.equal(State.waiting().length, 0, 'nothing waits for a decision');
  const after = State.verdict();
  assert.ok(after.state === 'kept' && after.action === null && after.readers.day === '2024-03-26');
  const e = State.record()[0];
  assert.ok(e.session && e.who.name === 'Owner' && e.at === '2024-03-27T05:40:00.000Z' && e.why === sheet.why, 'the record has who, when and why');
  assert.equal(State.month('2024-03').counts.kept, 1); assert.equal(State.month('2024-03').counts.waiting, 0);
  assert.equal(State.outputs().kept, 11); assert.equal(State.outputs().published, 29);
  return `${v.line} → Keep Tue 26 → ${after.line}`;
});

journey('B2', 'today-mislabel', 'detailed, fixed in two steps', () => {
  const v = State.verdict();
  assert.ok(v.paused && v.cause.file === 'backup_jobs' && v.waits.n === 11 && v.readers.day === '2024-03-10');
  const top = State.canvas('top'), feeds = State.canvas('feeds');
  assert.ok(top.hold.open && top.hold.cause === 'flow:feeds' && top.hold.waits.length === 10 && top.hold.elsewhere === 1, 'the hold is drawn on the estate’s level');
  assert.ok(top.hold.path.every((e) => top.hold.nodes.indexOf(e[0]) >= 0 && top.hold.nodes.indexOf(e[1]) >= 0));
  // The path reads from the cause outward, so a view can draw it in order.
  same(feeds.hold.path, [['backup_jobs', 'backup_jobs_filled'], ['backup_jobs_filled', 'backup_jobs_checked']]);
  assert.equal(feeds.focus, 'backup_jobs', 'the flow entered opens on what holds it');
  const f = State.file('backup_jobs');
  const done = f.values.find((c) => c.column === 'last_state').values.find((x) => x.value === 'COMPLETED');
  assert.equal(done.n, 950); assert.equal(done.shareSaid, '64%'); assert.equal(done.usualSaid, '94–97%'); assert.equal(done.judge.said, 'Last_state COMPLETED: 64% (usually 94–97%)');
  assert.equal(f.sample.rows.length, 8); assert.equal(f.sample.total, 1486);
  assert.ok(State.later().some((l) => l.kind === 'decided' && l.day === '2024-03-11'), 'the record’s own fill is still to come');
  const fill = State.decide({ choice: 'fill', from: '2024-03-10', reason: 'The export mislabelled them: Sunday carries forward until Monday is sent again' });
  assert.ok(fill.ok && fill.how === 'fill' && fill.released === 11, fill.why);
  assert.ok(!State.later().some((l) => l.kind === 'decided' && l.at === '2024-03-11T08:30:00.000Z'), 'the session’s fill takes the place of the record’s');
  assert.equal(State.compare('backup_jobs', '2024-03-11'), null, 'nothing to compare until the file is sent again');
  const a = State.advance();
  const sent = a.happened[a.happened.length - 1];
  assert.ok(sent.kind === 'sent' && sent.at === '2024-03-13T03:10:00.000Z' && sent.why === file('backup_jobs').sent[0].why, 'the corrected file arrives, with the sender’s reason');
  assert.equal(sent.said, 'The backup team sends Monday’s file again · Wed Mar 13, 03:10');
  const k = State.day('2024-03-11');
  assert.ok(k.needs && k.waitsFor === 'sent' && !k.holds, 'it waits for a decision; what was filled stays out');
  const cmp = State.compare('backup_jobs', '2024-03-11');
  assert.ok(cmp.changed === 477 && cmp.byColumn.last_state === 477 && cmp.said === '477 of 1,486 rows differ, all in last_state.');
  const pub = State.publishCorrected({ date: '2024-03-11', reason: 'Monday’s own file, every backup as it ran' });
  assert.ok(pub.ok && pub.released === 11 && pub.how === 'corrected', pub.why);
  const end = State.day('2024-03-11');
  assert.ok(end.outcome === 'decided' && end.versions.length === 2 && end.got === 2 && end.versions[0].went === 'Filled from Sun Mar 10');
  assert.equal(State.record().filter((e) => e.session).length, 2); assert.equal(State.waiting().length, 0);
  return `${v.headline} (COMPLETED ${done.shareSaid}, usually ${done.usualSaid}) → filled from Sun Mar 10, ${fill.released} outputs out → ${sent.said} → ${cmp.said} → published, ${pub.released} outputs released`;
});

journey('B3', 'today-shift', 'the data is fine', () => {
  const v = State.verdict();
  assert.ok(v.paused && v.cause.file === 'logging_coverage' && v.day.d === '2024-03-05');
  same(v.going.map((e) => e.name), ['Log pipelines move to the cloud'], 'what was going on is known');
  const f = State.file('logging_coverage');
  assert.ok(f.checks.find((c) => c.id === 'shares').state === 'held' && f.checks.find((c) => c.id === 'shares').kind === 'learned', 'a learned check holds it');
  const east = f.values.find((c) => c.column === 'pipeline').values.find((x) => x.value === 'log-east');
  assert.ok(east.n === 1060 && east.shareSaid === '53%' && east.off);
  const asis = State.decide({ choice: 'asis', reason: 'The migration was planned: the change is real' });
  assert.ok(asis.ok && asis.how === 'asis' && asis.released === 11, asis.why);
  const a = State.advance();
  assert.ok(a.today === '2024-03-06' && a.happened[0].kind === 'arrive');
  const next = State.verdict();
  assert.ok(next.paused && next.day.d === '2024-03-06' && next.cause.file === 'logging_coverage', 'the next day it pauses again');
  State.actAs('ciso');
  assert.equal(State.acceptLevel({ file: 'logging_coverage', reason: 'x' }).ok, false, 'the security lead may not accept a level');
  State.actAs('owner');
  const lvl = State.acceptLevel({ file: 'logging_coverage', from: '2024-03-06', reason: 'The migration is done: the cloud pipelines carry the logs from now on' });
  assert.ok(lvl.ok && lvl.how === 'accepted' && lvl.level.from === '2024-03-06', lvl.why);
  assert.ok(State.file('logging_coverage').levels.some((l) => l.from === '2024-03-06' && l.session));
  const b = State.advance();
  assert.ok(b.today === '2024-03-07' && State.waiting().length === 0 && !State.verdict().paused, 'it stops pausing');
  same(State.diverged(), [], 'the journey as walked stays on the record’s path');
  return `${v.line} → published as is → ${next.headline} → new level accepted from Wed Mar 6 → ${State.verdict().headline}`;
});

journey('B4', 'today-rule', 'the rule should change', () => {
  const v = State.verdict();
  assert.ok(v.state === 'normal' && State.waiting().length === 0, 'nothing is paused');
  const rule = () => State.file('waf').rules.find((r) => r.id === 'waf/status/band=fail');
  assert.equal(rule().says, 'Fail between 0% and 15% of apps'); assert.equal(rule().numbers.high, 0.15);
  const tried = DATA.changes.find((c) => c.id === 'waf-band-tenth').bands[0].tried;
  const t = State.tryRule({ file: 'waf', rule: 'waf/status/band=fail', value: 0.10, days: 14 });
  same(t.days.map((d) => d.d), tried.days, 'the last 14 recorded days'); same(t.days.map((d) => d.n), tried.n); same(t.days.map((d) => d.of), tried.of);
  same(t.now.days, tried.outside); same(t.was.days, tried.outsideWas);
  const f = file('waf');
  const strict = State.tryRule({ file: 'waf', rule: { column: 'status', value: 'fail' }, value: 0.03, days: 14 });
  same(strict.now.days, tried.days.filter((d) => f.values.status.fail[ix(d)] / f.rows[ix(d)] > 0.03), 'any bound is counted from the real shares');
  assert.ok(strict.now.paused > 0);
  assert.equal(State.changeRule({ file: 'waf', rule: 'waf/status/band=fail', value: 0.10, from: '2024-03-25' }).ok, false, 'a change needs its reason');
  const r = State.changeRule({ file: 'waf', rule: 'waf/status/band=fail', value: 0.10, from: '2024-03-25', kind: 'business', reason: 'The control board’s standard holds a day when more than a tenth fail' });
  assert.ok(r.ok && r.change.from === '2024-03-25' && r.change.kindSaid === 'The business changed' && r.change.lead === 3, r.why);
  assert.ok(rule().coming && rule().coming.numbers.high === 0.1 && rule().numbers.high === 0.15, 'it is coming, not in force');
  const mon = State.month('2024-03').days[24];
  assert.ok(mon.toCome && mon.changes.length === 1 && mon.changes[0].role === 'from' && mon.changes[0].coming, 'the calendar shows it coming');
  assert.ok(State.record()[0].kind === 'change' && State.record()[0].session && State.record()[0].why === r.change.why);
  assert.ok(!State.later().some((l) => l.change === 'waf-band-tenth'), 'the record’s own change of the band gives way');
  State.advance({ to: '2024-03-25/0' });
  assert.ok(rule().numbers.high === 0.1 && rule().was === 'Fail between 0% and 15% of apps' && !rule().coming, 'from Mon Mar 25 it is in force');
  return `${t.said} → ${r.toast}`;
});

// ----------------------------------------------------------------------------------- C. a question from leadership ----

journey('C1', 'month-end', 'can I quote March’s number?', () => {
  const s = State.status('2024-03');
  const m = DATA.months[1];
  same(s.counts, m.counts, 'March’s counts are the data’s'); assert.equal(s.headline, m.headline); assert.equal(s.against, m.against);
  assert.equal(s.answer, '1 day is paused. 30 of 31 are published.');
  same(s.numbers.map((x) => [x.id, x.value, x.of]), [['auto', 24, 31], ['paused', 7, 31], ['score', 93.8, 100]], 'three numbers');
  assert.equal(s.bars.length, 31); assert.equal(s.bars.filter((b) => b.tone).length, m.counts.attention, 'only the days that needed someone take a tone');
  assert.ok(s.quote.ok && s.quote.value === 93.8 && s.quote.day === '2024-03-31' && s.quote.caveats.length === 2);
  assert.equal(s.bad.length, 7); assert.ok(s.bad.filter((b) => b.outcome === 'decided').every((b) => b.done && b.done.by && b.done.why), 'what was done about each, by whom and why');
  const feb = State.month('2024-02');
  same(feb.counts, DATA.months[0].counts); assert.equal(feb.headline, DATA.months[0].headline); same(State.month('2024-03').card, m.card);
  // February's card too: the data's card has no `waits` where no day waits; the engine's has it null
  const said = (card) => { const o = {}; Object.keys(card).forEach((key) => { if (card[key] !== null) o[key] = card[key]; }); return o; };
  same(said(feb.card), DATA.months[0].card); assert.equal(feb.card.waits, null);
  DATA.days.forEach((d) => { const k = State.day(d.d); assert.ok(k.outcome === d.outcome && (k.how || undefined) === d.how && k.said === d.said, `${d.label} is as the record has it`); });
  same(State.waiting().map((w) => [w.d, w.minutes, w.waited, w.human]), DATA.waiting.map((w) => [w.d, w.waitedMinutes, w.waited, w.human]));
  return `${s.answer} ${s.quote.said} (${s.quote.caveats.length} things to say with it)`;
});

journey('C2', 'month-end', 'why did coverage fall on the 28th?', () => {
  assert.equal(State.questions().find((q) => q.journey === 'C2').text, 'Why did coverage fall on the 28th?');
  const sc = State.score();
  const read = DATA.score.read.all;
  assert.equal(sc.read.said, read.said); assert.equal(sc.read.head, read.head); assert.equal(sc.checks.said, read.checks.said);
  same(sc.movers.map((x) => [x.id, x.from, x.to, x.change]), read.movers.map((x) => [x.id, x.from, x.to, x.change]));
  const cut = sc.cuts.find((c) => c.d === '2024-03-28' && c.series === 'coverage');
  assert.ok(cut && cut.change === 'sbom-declared' && Math.abs(cut.step + 8.3) < 1e-9, 'the chart has the change written on it');
  const at = (d) => sc.series[ix(d)];
  assert.ok(at('2024-03-26').coverage === 99.2 && at('2024-03-27').coverage === null && at('2024-03-28').coverage === 90.8 && sc.adjusted.coverage[ix('2024-03-28')] === 99.1);
  assert.ok(sc.notes.some((x) => x.d === '2024-03-28' && x.kind === 'change' && x.on === 'coverage'));
  const ch = State.change('sbom-declared');
  same(ch.step.moved.find((x) => x.measure === 'coverage'), { measure: 'coverage', without: 99.1, with: 90.8 }, 'run both ways');
  assert.ok(!ch.step.moved.some((x) => x.measure === 'score') && at('2024-03-28').score === 93.4, 'the score not at all');
  assert.equal(ch.why, DATA.changes.find((c) => c.id === 'sbom-declared').why);
  return `${cut.label}: ${cut.said}; the score not at all (${ch.said})`;
});

journey('C3', 'month-end', 'which unit drags the score, and which applications?', () => {
  const seg = State.segments();
  assert.ok(seg.day === '2024-03-31' && seg.exact && seg.segments.length === 5);
  const scores = seg.segments.map((s) => s.score);
  same(scores, scores.slice().sort((a, b) => a - b), 'the lowest first');
  const low = seg.segments[0];
  same(low.failing.map((c) => c.failing), low.failing.map((c) => c.failing).sort((a, b) => b - a), 'its failing controls, the most first');
  Object.keys(DATA.score.byControl).forEach((cid) => {
    const total = seg.segments.reduce((a, s) => a + ((s.failing.find((c) => c.control === cid) || {}).failing || 0), 0);
    assert.equal(total, DATA.score.byControl[cid][59], `${cid}: the segments add up to the record’s own mark`);
  });
  const worst = low.failing[0];
  const apps = State.applications({ segment: low.id, control: worst.control });
  assert.ok(apps.failing === worst.failing && apps.apps.length === 4 && apps.partial);
  const a = apps.apps[0];
  assert.ok(a.evidence.rows.length >= 1 && a.evidence.columns.length === a.evidence.rows[0].length && a.evidence.rows[0][0] === a.app, 'the evidence file behind a row');
  same(a.evidence.columns, file(a.evidence.file).columns.map((c) => c.name));
  State.start('today-empty');
  assert.ok(State.segments().day === '2024-03-01' && !State.segments().exact && State.applications({ segment: low.id }).illustration, 'on another day it says what the data carries');
  return `${low.name} ${low.score} is lowest of 5; its most failing control is ${worst.name} (${worst.failing}); first of them ${a.app} ${a.name} (${a.unit}), told from ${a.evidence.name}`;
});

journey('C4', 'today-empty', 'did everyone fail?', () => {
  const found = State.search('access reviews')[0];
  same(found.subject, { kind: 'file', id: 'access_reviews', date: '2024-03-27' }, 'the command bar finds the file');
  const f = State.file('access_reviews');
  assert.equal(f.strip.length, 31); assert.equal(f.strip[26].state, 'held'); assert.equal(f.strip[27].state, 'toCome'); assert.equal(f.strip[9].state, 'unusual');
  assert.equal(f.said, '0 rows · lower than all of the last 28 days'); same(f.usual, [1433, 1441]); same(f.usual, f.past.judged, 'one usual: the range the judge used'); assert.equal(f.usualOf, 'judged');
  assert.ok(f.values[0].values.every((x) => x.n === 0), 'nobody failed: the file has no rows');
  assert.ok(f.scope.missing === 1438 && f.readers.day === '2024-03-26' && f.readers.rows === 1438 && f.sample.total === 0);
  same(f.issue.evidence.map((e) => e.check), ['amount', 'scope'], 'one issue, its checks as the evidence');
  const b = State.brief();
  assert.equal(b.lines[0].part, 'cause');
  assert.equal(b.lines[0].text, 'Access reviews arrived empty: 0 rows where 1,433 to 1,441 are usual. 1,438 applications in scope have no row.');
  assert.equal(b.lines[1].text, '11 of 40 outputs wait; the other 29 went out. Readers see Tue Mar 26.');
  assert.ok(b.text.split('\n').length === 4 && b.text.indexOf('Wed Mar 27: Paused') === 0);
  return b.lines.map((l) => l.text).join(' ');
});

// ------------------------------------------------------------------------- defects found in review, each held ----
//
// One line each, after the journeys. Each is a defect the review of 2026-11-30 found in the engine and fixed: a wrong
// number, a dead end, two answers to one question, a field a screen needs that was not there.

const defect = (id, scenario, what, fn) => journeys.push({ id, scenario, what, fn });
const underscore = /[a-z]_[a-z]/;

defect('R01', 'today-shift', 'a day’s cause is a file, or says what else it is', () => {
  State.decide({ choice: 'asis', reason: 'planned' }); State.advance(); State.acceptLevel({ file: 'logging_coverage', reason: 'done' }); State.advance();
  const v = State.verdict();
  assert.ok(v.day.d === '2024-03-07' && v.state === 'unusual', 'B3 ends on Thu Mar 7');
  assert.ok(v.cause.file === null && v.cause.kind === 'output' && v.cause.id === 'platform_impact', 'its cause is a published table: no file is named');
  same(v.cause.subject, { kind: 'output', id: 'platform_impact', date: '2024-03-07' }); assert.ok(State.output(v.cause.subject.id, v.cause.subject.date), 'and its subject opens');
  DATA.days.forEach((d) => { const c = State.day(d.d).cause; if (c && c.file) assert.ok(State.file(c.file, d.d), `${d.d}: cause.file answers`); });
  assert.equal(State.month('2024-03').days[6].cause.file, null);
  return `${v.day.label}: the cause is ${v.cause.name}, a published table (kind ${v.cause.kind}); cause.file is ${v.cause.file}`;
});

defect('R02', 'today-shift', 'what readers have of a file, once its day has gone out', () => {
  const lg = file('logging_coverage');
  assert.equal(State.file('logging_coverage').readers.day, '2024-03-04', 'held: the last good day');
  State.decide({ choice: 'asis', reason: 'planned' });
  const r = State.file('logging_coverage').readers;
  assert.ok(r.day === '2024-03-05' && r.rows === lg.rows[ix('2024-03-05')] && r.own && r.how === 'as it arrived', 'published as is: readers have the day’s own rows');
  assert.equal(r.meanwhile.rows, lg.rows[ix('2024-03-04')]);
  State.start('today-mislabel'); State.decide({ choice: 'fill', from: '2024-03-10', reason: 'r' });
  const f = State.file('backup_jobs').readers;
  assert.ok(f.day === '2024-03-11' && f.rows === file('backup_jobs').rows[ix('2024-03-10')] && f.how === 'filled from Sun Mar 10');
  return `as is: ${r.label}, ${n(r.rows)} rows (not ${n(r.meanwhile.rows)}); filled: ${f.label}, ${n(f.rows)} rows ${f.how}`;
});

defect('R03', 'today-mislabel', 'what readers had while a day was held, told once and truly', () => {
  const then = (d) => State.day(d).readers.then;
  assert.equal(then('2024-03-11'), 'Readers see Sun Mar 10.', 'while it is held: the present');
  State.decide({ choice: 'fill', from: '2024-03-10', reason: 'r' });
  assert.equal(then('2024-03-11'), 'Readers kept Sun Mar 10 until Mon Mar 11 went out.', 'once it is out: the past, and the day that relieved them');
  assert.equal(State.replay().find((x) => x.step === 'readers').text, then('2024-03-11'));
  State.start('month-end');
  same(['2024-02-26', '2024-03-05', '2024-03-11', '2024-03-23', '2024-03-27', '2024-03-28'].map(then), ['Readers kept Sun Feb 25 until Mon Feb 26 went out.', 'Readers kept Mon Mar 4 until Tue Mar 5 went out.',
    'Readers kept Sun Mar 10 until Mon Mar 11 went out.', 'Readers kept Fri Mar 22 until Sun Mar 24 went out.', 'Readers kept Tue Mar 26 until Thu Mar 28 went out.', 'Readers kept Tue Mar 26 until Thu Mar 28 went out.'],
    'the first day to go out after it, by the clock: the day itself, or a later one');
  assert.equal(then('2024-03-26'), null, 'a day that was never held has nothing to say');
  return then('2024-03-23');
});

defect('R04', 'month-end', 'rose only on what waits now', () => {
  const rose = [];
  DATA.flow.months.forEach((ym) => {
    State.files(undefined, ym).forEach((f) => (f.strip || []).forEach((c) => { if (c.tone === 'bad') rose.push(`${f.id}@${c.d}`); }));
    State.flows(undefined, ym).forEach((f) => (f.strip || []).forEach((c) => { if (c.tone === 'bad') assert.equal(c.d, '2024-03-27', `flow ${f.id}`); }));
    State.month(ym).days.forEach((d) => d.ticks.forEach((t) => { if (t.tone === 'bad') assert.equal(d.d, '2024-03-27'); }));
  });
  same(rose, ['access_reviews@2024-03-27'], 'one file on one day');
  const old = State.file('backup_jobs', '2024-03-11');
  assert.ok(old.state === 'held' && old.tone === 'ok', 'a file that held a day decided since keeps its state, in ink');
  ['top', 'feeds'].forEach((lv) => assert.ok(State.canvas(lv, '2024-03-11').nodes.every((x) => x.tone !== 'bad'), 'and so does its canvas'));
  State.decide({ choice: 'keep' });
  assert.equal(State.file('access_reviews', '2024-03-27').tone, 'muted', 'kept back: muted');
  return `${rose.join(', ')}; Backups on Mon Mar 11 ${old.state}, tone ${old.tone}`;
});

defect('R05', 'month-end', 'a table’s strip reads as the table does', () => {
  const cell = (d) => State.output('org_posture', '2024-03-31').strip.find((c) => c.d === d);
  assert.ok(cell('2024-03-27').state === 'waiting' && cell('2024-03-27').tone === 'bad' && State.output('org_posture', '2024-03-27').state === 'waiting', 'the day that still waits');
  assert.ok(cell('2024-03-11').state === 'waited' && cell('2024-03-11').tone === 'muted', 'a day it waited and went out');
  State.decide({ choice: 'keep' });
  assert.equal(cell('2024-03-27').state, 'kept');
  return `Wed Mar 27 ${cell('2024-03-27').state}, Mon Mar 11 ${cell('2024-03-11').state}`;
});

defect('R06', 'today-empty', 'a file described ahead is known once it is described', () => {
  const known = () => [State.files().length, !!State.file('sbom_inventory'), State.search('sbom').some((x) => x.kind === 'file'), State.model().kinds.find((k) => k.id === 'control').files.length,
    State.model().relations.find((r) => r.name === 'about' && r.to === 'application' && r.from === 'control').label];
  same(known(), [22, false, false, 16, 'Findings and Exceptions name an application'], 'on Wed Mar 27 nobody has heard of it');
  State.advance({ to: 'change/sbom-declared' });
  same(known(), [23, true, true, 17, 'Findings, Exceptions and SBOM inventory name an application'], 'on Thu Mar 28, 09:10 it is described');
  assert.equal(State.file('sbom_inventory').word, 'Planned');
  return `22 files, then 23 from ${State.today().clock}`;
});

defect('R07', 'today-empty', 'a paused day that offers nothing is no dead end', () => {
  State.decide({ choice: 'keep' }); State.advance();
  let d = State.day();
  assert.ok(d.d === '2024-03-28' && d.needs && d.decidable && d.choices.length === 1 && d.choices[0].choice === 'wait' && d.choicesNote, 'stopped at a rule of the data model: one thing to do');
  assert.ok(/data model is changed or the file is sent again/.test(d.choices[0].said), 'and it says what it waits for');
  assert.ok(State.decide({ choice: 'wait', reason: 'the board’s to declare' }).ok);
  d = State.day(); const v = State.verdict();
  assert.ok(d.needs && !d.decidable && d.choices.length === 0, 'it is still paused, and offers nothing');
  assert.ok(v.paused && v.action === null && v.note === d.choicesNote && State.waiting()[0].decidable === false, 'so the page has no Decide, and says why');
  const last = State.replay().pop(); assert.ok(last.step === 'decide' && last.text === d.choicesNote && last.choices.length === 0);
  assert.ok(v.decided === null && v.noted.by.name === 'Owner', 'a note that someone waits is no decision');
  State.advance({ to: '2024-03-28/2' });
  assert.ok(State.day('2024-03-28').how === 'restated' && State.verdict().action === null);
  return v.note;
});

defect('R08', 'today-empty', 'every field of a day is there on every day', () => {
  const m = State.month('2024-03'), tomorrow = m.days[27], today = m.days[26], calm = m.days[25];
  same([tomorrow.toCome, tomorrow.cause, tomorrow.files, tomorrow.ticks, tomorrow.results, tomorrow.score, tomorrow.versions, tomorrow.done, tomorrow.named, tomorrow.holiday], [true, null, [], [], null, null, 0, null, null, false]);
  assert.ok(calm.toCome === false && calm.done === null && calm.ticks.length === 20 && calm.ticks.every((t) => t.state === 'fine' && t.tone === ''));
  same(today.ticks.filter((t) => t.state !== 'fine').map((t) => [t.id, t.name, t.state, t.tone]), [['access_reviews', 'Access reviews', 'held', 'bad']], 'a tick a file, the one that was off in its state');
  same(today.ticks.map((t) => t.id), calm.ticks.map((t) => t.id), 'each file at the same place every day');
  assert.equal(State.month('2024-02').days[18].named, "Presidents' Day");
  const far = State.day('2024-03-30');
  ['done', 'sheet', 'noScore', 'choicesNote', 'decidable', 'unjudged', 'headline', 'declared', 'expected', 'notes', 'waitsFor', 'since'].forEach((key) => assert.ok(far[key] !== undefined, `day.${key}`));
  const f = State.file('waf', '2024-03-30');
  ['scope', 'readers', 'sent', 'filled', 'stands', 'levels', 'sampleAgain', 'samples', 'strip', 'usualSaid', 'picture', 'judged', 'sampleNote'].forEach((key) => assert.ok(f[key] !== undefined, `file.${key}`));
  assert.ok(State.day().choices.every((c) => c.recommended !== undefined && c.rows !== undefined && c.from !== undefined && Array.isArray(c.mayWho)));
  same(State.day().versions[0], Object.assign({}, State.day().versions[0], { file: null, rows: null, why: null, decided: null }));
  return `${tomorrow.label}: to come, ${tomorrow.ticks.length} ticks; ${today.label}: ${today.ticks.length} ticks, ${today.ticks.find((t) => t.state === 'held').name} held`;
});

defect('R09', 'today-empty', 'the landing page’s two tones, in every state', () => {
  const two = () => { const v = State.verdict(); return [v.lead, v.detail]; };
  const seen = [two()];
  same(seen[0], ['Today is paused', 'Access reviews arrived empty']);
  State.decide({ choice: 'keep' }); same(two(), ['Today is not published', 'Access reviews arrived empty']);
  State.start('today-rule'); seen.push(two()); same(two(), ['Today went out on its own', '20 files arrived and every check passed']);
  State.start('month-end'); same(two(), ['Wed Mar 27 still waits for a decision', 'Access reviews arrived empty']); assert.equal(State.verdict().lead, State.verdict().headline);
  State.decide({ choice: 'keep' }); same(two(), ['Nothing has arrived today', null]);
  State.start('today-mislabel'); State.decide({ choice: 'fill', from: '2024-03-10', reason: 'r' }); same(two()[0], 'Today is decided: filled from Sun Mar 10');
  State.advance(); same(two(), ['Mon Mar 11 has a corrected file', 'Backups was sent again Wed Mar 13, 03:10']);
  State.publishCorrected({ reason: 'r' }); same(two(), ['Today’s files have not arrived yet', null]);
  return seen.map((x) => x.join('. ')).join(' | ');
});

defect('R10', 'month-end', 'coverage is not set beside a count it is not the share of', () => {
  const c = State.score().checks;
  same([c.failingSaid, c.evidenceSaid, c.coverageSaid], ['1,139 of 19,164 checks failing (−64 since Thu Feb 1)', '19,164 of 21,314 checks have evidence', 'Coverage 90.8%, weighted by control and tier']);
  assert.ok(Math.abs(c.evidence / c.applying * 100 - c.coverage) > 0.5, 'the count’s own share is another number');
  assert.ok(!/have evidence/.test(c.coverageSaid) && !/overage/.test(c.evidenceSaid));
  assert.equal(c.said, DATA.score.read.all.checks.said, 'the app’s own line is still there, as the app has it');
  return `${c.failingSaid} · ${c.evidenceSaid} · ${c.coverageSaid}`;
});

defect('R11', 'month-end', 'one answer to which picture says what is wrong', () => {
  const pic = (id, d) => { const p = State.file(id, d).picture; return p.kind === 'mix' ? `mix ${p.column}` : p.kind; };
  const got = [pic('access_reviews', '2024-03-27'), pic('backup_jobs', '2024-03-11'), pic('logging_coverage', '2024-03-05'), pic('tls', '2024-03-21'), pic('mfa', '2024-02-26'), pic('waf', '2024-02-12'), pic('waf', '2024-03-31')];
  same(got, ['usual', 'mix last_state', 'mix pipeline', 'usual', 'usual', 'mix mode', 'usual']);
  return got.join(', ');
});

defect('R12', 'today-shift', 'a choice says who may take it', () => {
  State.actAs('ciso');
  const c = State.day().choices;
  same(c.map((x) => [x.choice, x.may, x.mayWho.join(' and ')]), [['keep', true, 'Owner and Sloane Marsden'], ['fill', true, 'Owner and Sloane Marsden'], ['fill', true, 'Owner and Sloane Marsden'],
    ['asis', true, 'Owner and Sloane Marsden'], ['accept', false, 'Owner'], ['wait', true, 'Owner and Sloane Marsden']]);
  assert.equal(State.decide({ choice: 'accept', reason: 'r' }).why, 'Sloane Marsden may not accept a new level: Owner may');
  return 'Accept the new level: Owner';
});

defect('R13', 'new-catalogue', 'undo takes back an act, not the person or the draft', () => {
  State.build.start('catalogue');
  const add = State.addFlow('certificates');
  assert.equal(State.build.get().step, 'done');
  State.actAs('ciso');
  assert.ok(State.undo(add.undoToken).ok);
  assert.ok(State.who().id === 'ciso', 'whoever acts still acts');
  assert.ok(State.build.get().step === 'catalogue' && State.build.get().added === null && State.outputs().of === 40, 'the flow is off, and the draft says so');
  State.start('new-files'); State.build.start('files');
  State.build.readFile('cmdb_apps'); State.build.confirm({ file: 'cmdb_apps' });
  const a = State.advance({ step: true });
  State.build.readFile('exceptions'); State.build.confirm({ file: 'exceptions' });
  assert.ok(State.undo(a.undoToken).ok && State.today().d === '2024-03-26');
  same(State.build.get().files.map((f) => [f.file, f.confirmed]), [['cmdb_apps', true], ['exceptions', true]], 'what was built since is kept');
  const t1 = State.advance({ step: true }).undoToken; State.undo(t1); const t2 = State.advance({ step: true }).undoToken;
  assert.notEqual(t1, t2, 'a token is never used twice');
  return 'the person, the draft and the tokens are untouched';
});

defect('R14', 'new-mismatch', 'the builder: all the checks in a line, and a hold that reaches what waits', () => {
  State.build.start('files');
  ['cmdb_apps', 'access_reviews', 'exceptions'].forEach((id) => { State.build.readFile(id); State.build.confirm({ file: id, readAs: true }); });
  assert.equal(State.build.get().checks, null, 'no check asked for yet');
  ['cmdb_apps', 'access_reviews', 'exceptions'].forEach((id) => State.build.proposeChecks(id));
  const all = State.build.get().checks;
  assert.ok(all.n === 39 && all.tried === 38 && all.untried.length === 1 && all.said === '38 checks: would have paused 6 of 55 days');
  same(all.labels, ['Sat Feb 10', 'Sun Feb 25', 'Sun Mar 10', 'Tue Mar 12', 'Sat Mar 23', 'Tue Mar 26']);
  State.build.join({ left: 'access_reviews', right: 'cmdb_apps', on: 'app_id' }); State.build.output({ name: 'overdue', where: { column: 'status', value: 'fail' } });
  assert.equal(State.build.runFirstDay().published, false);
  const c = State.build.get().canvas, h = c.hold;
  same(h.waits, ['access_reviews_checked', 'overdue']); assert.ok(h.elsewhere === 0 && h.total === 2);
  const reached = new Set([h.cause].concat(h.path.map((e) => e[1])));
  assert.ok(h.waits.every((x) => reached.has(x)), 'the path reaches everything that waits');
  same(c.nodes.filter((x) => x.state === 'waiting').map((x) => x.id), h.waits, 'and nothing else waits: the other files’ rows are fine');
  const t = State.build.proposeChecks('access_reviews').checks.find((k) => k.tight);
  State.build.setCheck({ file: 'access_reviews', check: t.id, low: t.loosen.low, high: t.loosen.high });
  assert.equal(State.build.get().checks.said, '38 checks: would have paused 0 of 55 days');
  State.start('new-files'); State.build.start('files');
  const cm = State.build.readFile('cmdb_apps'), ex = State.build.readFile('exceptions'), ar = State.build.readFile('access_reviews');
  same([cm.sample.said, ar.sample.said, ex.sample, ex.sampleNote], ['A sample: 5 of 2,416 rows', 'A sample: the first 5 of 1,438 rows', null, 'The data carries no rows of Exceptions for Tue Mar 26.']);
  assert.ok(!cm.joinedBy.some((x) => x.file === 'sbom_inventory'), 'nothing joins it that nobody has described yet');
  return `${all.said} (${all.labels.join(', ')}); held: ${h.waits.join(' and ')} wait`;
});

defect('R15', 'month-end', 'a change in plain words has no column ids', () => {
  const said = State.changes().map((c) => c.said);
  same(said, ['A new relation: a unit is acted for by a person', 'WAF holds a day when Fail is above 10% of apps (it was 15%)', 'The catalogue’s fifteenth control, a software bill of materials, is declared']);
  said.concat(State.score().notes.map((x) => x.title)).forEach((x) => assert.ok(!underscore.test(x) && x.indexOf(' = ') < 0, x));
  State.changes().forEach((c) => ['until', 'decided', 'agreed', 'note', 'step', 'cuts', 'bands', 'about'].forEach((key) => assert.ok(c[key] !== undefined, `${c.id}.${key}`)));
  assert.equal(State.score().cuts[0].step, -8.3, 'a step is the number its sentence says');
  return said[0];
});

defect('R16', 'today-rule', 'a rule changed again says what it changes', () => {
  State.advance();                                          // the record's own change is written down: 10% from Mon Mar 25
  assert.equal(State.changeRule({ file: 'waf', rule: 'waf/status/band=fail', value: 0.10, from: '2024-03-25', reason: 'r' }).why, 'That is the band as it will be from Mon Mar 25: Fail between 0% and 10% of apps. Give another bound to change it');
  const r = State.changeRule({ file: 'waf', rule: 'waf/status/band=fail', value: 0.08, from: '2024-03-26', reason: 'tighter still' });
  assert.equal(r.toast, 'Recorded: WAF holds a day when Fail is above 8% of apps (it was 10%), from Tue Mar 26');
  const again = State.changeRule({ file: 'waf', rule: 'waf/status/band=fail', value: 0.06, from: '2024-03-27', reason: 'again' });
  assert.ok(/It takes the place of the change recorded here from Tue Mar 26\.$/.test(again.entry.text) && State.changes().filter((c) => c.session).length === 1);
  assert.equal(State.changeRule({ file: 'waf', rule: 'waf/status/band=fail', value: 1.5, reason: 'r' }).ok, false, 'a bound outside 0 to 1 is refused');
  // the very same change said twice records nothing more; another reason, day or bound takes its place
  const n = State.record().length;
  const twice = State.changeRule({ file: 'waf', rule: 'waf/status/band=fail', value: 0.06, from: '2024-03-27', reason: 'again' });
  assert.ok(twice.ok === false && twice.why === 'That change is recorded here already: Fail between 0% and 6% of apps, from Wed Mar 27' && State.record().length === n);
  assert.equal(State.changeRule({ file: 'waf', rule: 'waf/status/band=fail', value: 0.06, from: '2024-03-27', reason: 'said better' }).ok, true);
  // no day named: the next day to arrive
  State.start('today-rule');
  assert.equal(State.changeRule({ file: 'waf', rule: 'waf/status/band=fail', value: 0.10, reason: 'r' }).change.from, '2024-03-23');
  return r.toast;
});

defect('R17', 'month-end', 'the status page counts each day once, and copies as text', () => {
  const s = State.status('2024-03');
  s.states.forEach((x) => assert.equal(s.bars.filter((b) => b.key === x.key).length, x.n, x.key));
  assert.ok(s.text.split('\n')[0] === 'March 2024, as known Mon Apr 1, 08:00 UTC' && s.text.split('\n')[1] === s.answer && s.text.split('\n').length === 2 + 1 + s.quote.caveats.length + s.bad.length);
  State.start('today-mislabel'); State.decide({ choice: 'fill', from: '2024-03-10', reason: 'r' }); State.advance();
  const t = State.status();
  assert.ok(t.again.length === 1 && t.bars.find((b) => b.d === '2024-03-11').key === 'decided', 'a day whose corrected file waits is out: it counts as decided');
  const cmp = State.compare('backup_jobs', '2024-03-11').byValue.find((x) => x.value === 'COMPLETED');
  same([cmp.title, cmp.label, cmp.first, cmp.second], ['Last job', 'Completed', 950, 1427]);
  return `${s.states.map((x) => `${x.word} ${x.n}`).join(', ')}; ${s.text.split('\n').length} lines of text`;
});

defect('R18', 'today-empty', 'what the data does not carry is null, with a sentence, never an empty list', () => {
  const seg = State.segments();
  assert.ok(seg.day === '2024-03-01' && seg.detail === false && seg.detailNote === 'The data carries each segment’s units and failing controls for Sun Mar 31 only.');
  assert.ok(seg.segments.every((x) => x.units === null && x.failing === null && x.change));
  const a = State.applications({ segment: 'SEG-1', control: 'logging' });
  assert.ok(a.illustration && a.failing === null && a.shown === 0 && a.partial === false && a.apps.length === 0 && /Sun Mar 31 only/.test(a.said));
  State.start('month-end');
  const f = State.file('logging_coverage', '2024-03-31');
  assert.ok(f.sample === null && f.sampleNote === 'The data carries this file’s rows for Mon Mar 4, Tue Mar 5 and Wed Mar 6 only: its rows on Sun Mar 31 are not in it.');
  assert.ok(State.segments().detail && State.segments().detailNote === null && State.file('access_reviews', '2024-03-27').sampleNote === null);
  return seg.detailNote;
});

defect('R19', 'today-mislabel', 'a fixed file is there whatever the day; a level there is none of', () => {
  State.decide({ choice: 'fill', from: '2024-03-10', reason: 'r' }); State.advance();
  assert.equal(State.day().outcome, 'notArrived', 'Wed Mar 13, before its files');
  const c = State.canvas('inventory');
  c.nodes.filter((x) => x.kind === 'file').forEach((x) => assert.equal(x.state, State.file(x.id).state, x.id));
  assert.equal(c.nodes.find((x) => x.id === 'platforms').state, 'fixed');
  assert.ok(State.replay('2024-03-11', 'no such level').length > 0 && State.canvas('no such level') === null);
  return 'Platform list is fixed on a day not arrived';
});

defect('R20', 'today-empty', 'a note that someone waits is not a decision; the record names its kinds', () => {
  State.decide({ choice: 'wait', reason: 'a corrected file comes at noon' });
  const v = State.verdict();
  assert.ok(v.paused && v.action && v.decided === null && v.noted.why === 'a corrected file comes at noon' && v.lead === 'Today is paused: waiting for a corrected file');
  same(State.day().choices.map((c) => c.choice), ['keep', 'fill', 'fill', 'asis'], 'it can still be decided, and cannot be waited on twice');
  const words = {}; State.record().forEach((e) => { assert.ok(e.word && e.why !== undefined); words[e.kind] = e.word; });
  same([words.noted, words.held, words.decided, words.sent, words.published], ['Waiting for a file', 'Paused', 'Decision', 'File sent again', 'Published']);
  same(State.questions('what happened to coverage').map((q) => q.id), ['coverage-fell']);
  return `noted by ${v.noted.by.name}; ${Object.keys(words).length} kinds of entry, each with a word`;
});

defect('R21', 'today-shift', 'a level accepted a day early: the note does not promise the days it changes', () => {
  State.decide({ choice: 'accept', reason: 'done' });
  const notes = State.diverged();
  assert.equal(notes.length, 2);
  assert.ok(/but for what follows from it\.$/.test(notes[0].said) && /inferred, not recorded/.test(notes[1].said));
  State.advance();
  assert.ok(State.day('2024-03-06').outcome === 'normal' && State.day('2024-03-06').illustration);
  return notes[0].said;
});

defect('R22', 'new-mismatch', 'every proposed check says whether it is too tight, and has its days or null', () => {
  let n = 0, bands = 0;
  const tight = [];
  ['new-mismatch', 'new-files'].forEach((scenario) => {
    State.start(scenario); State.build.start('files');
    ['cmdb_apps', 'access_reviews', 'exceptions'].forEach((id) => {
      State.build.readFile(id); State.build.confirm({ file: id, readAs: true });
      State.build.proposeChecks(id).checks.forEach((k) => {
        n += 1;
        ['id', 'plain', 'says', 'group', 'on', 'mode', 'tried', 'tight', 'tightSaid', 'loosen'].forEach((key) => assert.ok(k[key] !== undefined, `${id} ${k.id}: ${key}`));
        ['n', 'of', 'days', 'labels', 'said', 'series'].forEach((key) => assert.ok(k.tried[key] !== undefined, `${id} ${k.id}: tried.${key}`));
        if (k.column) { bands += 1; assert.equal(k.tried.series.length, k.tried.of, 'a band has a share a day'); } else assert.equal(k.tried.series, null, 'what is no band has none');
        if (k.tight) tight.push(`${scenario} ${k.id}`); else assert.ok(k.tight === false && k.tightSaid === null && k.loosen === null);
        const off = State.build.setCheck({ file: id, check: k.id, on: false });
        assert.ok(off.tight === false && off.tightSaid === null && off.loosen === null && off.tried.said === 'switched off', 'switched off, it is not too tight');
        State.build.setCheck({ file: id, check: k.id, on: true });
      });
    });
  });
  same(tight, ['new-mismatch band:status=pass'], 'one band is too tight, in the scenario that says so');
  return `${n} checks proposed, ${bands} of them bands; too tight: ${tight.join(', ')}`;
});

defect('R23', 'month-end', 'the applications behind a score: every field whatever was asked, and counts that add up', () => {
  const FIELDS = ['day', 'label', 'exact', 'segment', 'control', 'segments', 'controls', 'failing', 'shown', 'partial', 'said', 'apps'];
  const sum = (xs) => xs.reduce((a, b) => a + b, 0);
  const all = State.applications(), seg = State.applications({ segment: 'SEG-1' }), cell = State.applications({ segment: 'SEG-1', control: 'logging' });
  const none = State.applications({ segment: 'SEG-1', control: 'no such control' }), odd = State.applications({ segment: 'no such segment' });
  [all, seg, cell, none, odd].forEach((a, i) => FIELDS.forEach((f) => assert.ok(a[f] !== undefined, `form ${i}: ${f}`)));
  assert.equal(all.failing, State.score().checks.failing, 'with nothing: every failing check, the score’s own count');
  assert.equal(all.failing, State.segments().failingRows);
  assert.equal(sum(all.segments.map((s) => s.failing)), all.failing, 'the segments add up to it');
  assert.equal(seg.failing, all.segments.find((s) => s.id === 'SEG-1').failing, 'a segment alone: its total');
  assert.equal(sum(seg.controls.map((c) => c.failing)), seg.failing, 'its controls add up to it');
  assert.equal(cell.failing, seg.controls.find((c) => c.control === 'logging').failing, 'a control in it: the applications failing it');
  assert.ok(all.controls.length === 0 && all.apps.length === 0 && all.said === null && seg.apps.length === 0 && seg.control === null);
  assert.ok(none.control === null && none.failing === 0 && none.apps.length === 0, 'a control the segment does not fail');
  same(odd, all, 'a segment there is none of: every segment');
  State.start('today-empty');
  const early = State.applications({ segment: 'SEG-1', control: 'logging' }), sg = State.segments();
  FIELDS.forEach((f) => assert.ok(early[f] !== undefined, `not carried: ${f}`));
  assert.ok(early.failing === null && early.illustration && sg.controls === null && sg.failingRows === null && sg.detail === false && /Sun Mar 31 only/.test(sg.detailNote));
  return `${all.failing} failing checks = ${all.segments.map((s) => s.failing).join(' + ')}; Retail Banking’s ${seg.failing} over ${seg.controls.length} controls; ${cell.failing} applications fail ${cell.control.name}`;
});

defect('R24', 'today-empty', 'a day’s story has the calendar day’s fields; a card and the three figures have theirs', () => {
  let days = 0;
  const walk = () => ['2024-02', '2024-03', '2024-04'].forEach((ym) => State.month(ym).days.forEach((m) => {
    const d = State.day(m.d); days += 1;
    Object.keys(m).forEach((key) => assert.ok(d[key] !== undefined, `${m.d}: the day’s story has no ${key}`));
    same([d.files, d.ticks, d.results, d.done], [m.files, m.ticks, m.results, m.done], `${m.d}: files, ticks, results, done`);
    assert.equal(Array.isArray(d.versions) ? d.versions.length || (m.versions && 1) : null, m.versions, `${m.d}: the calendar counts the versions the story lists`);
    assert.equal(d.score ? d.score.value : null, d.noScore ? null : m.score, `${m.d}: the calendar has the number of the story’s score`);
  }));
  walk();
  const cards = () => State.months().map((m) => m.card).concat(['2024-02', '2024-03', '2024-04'].map((ym) => State.month(ym).card));
  cards().forEach((c) => ['said', 'more', 'waits', 'score'].forEach((key) => assert.ok(c[key] !== undefined, `a card’s ${key}`)));
  same(State.months().map((m) => m.card.waits), [null, '1 waits']); assert.equal(State.month('2024-04').card.score, null);
  const k = State.kpis();
  assert.ok(Array.isArray(k) && k.length === 3, 'the three figures are a list');
  same(k.map((x) => x.id), ['auto', 'paused', 'score']);
  k.forEach((x) => ['id', 'label', 'value', 'of', 'said'].forEach((key) => assert.ok(x[key] !== undefined, `${x.id}: ${key}`)));
  while (State.advance()) { /* to the record's end */ }
  walk(); cards().forEach((c) => ['said', 'more', 'waits', 'score'].forEach((key) => assert.ok(c[key] !== undefined)));
  same(State.day('2024-02-01').score, { value: 93.4, from: null, change: null, movers: null }, 'the record’s first day has no day to set its score against');
  return `${days} day stories hold the calendar’s fields; Feb’s card waits: ${State.months()[0].card.waits}, March’s: ${State.months()[1].card.waits}`;
});

defect('R25', 'new-catalogue', 'a table of a flow added here has a strip, as its flow has', () => {
  assert.equal(State.output('certs_expiring'), null, 'before the flow is added there is no such table');
  State.addFlow('certificates');
  const o = State.output('certs_expiring'), f = State.flows(undefined, '2024-03').find((x) => x.id === 'certificates');
  same(o.strip, f.strip, 'the table’s month is its flow’s');
  same(o.strip.filter((x) => x.dom >= 25 && x.dom <= 27).map((x) => `${x.dom} ${x.state}`), ['25 notBuilt', '26 fine', '27 toCome']);
  assert.ok(o.state === 'published' && o.added && o.since === '2024-03-26' && o.contract === null && o.past === null);
  const before = State.output('certs_expiring', '2024-03-20');
  assert.ok(before.state === 'notBuilt' && before.word === 'Not built yet' && before.rows === null && before.strip.length === 31);
  assert.ok(State.outputs('2024-03-20').of === 40 && State.outputs().of === 42, 'a day before it was added does not list it');
  State.removeFlow('certificates');
  assert.equal(State.output('certs_expiring'), null);
  return `Certs expiring: ${o.strip.filter((x) => x.state === 'notBuilt').length} days not built, then ${o.word.toLowerCase()} from ${o.sinceLabel}`;
});

defect('R26', 'month-end', 'the day a selector takes where none is named, said as it is', () => {
  const t = State.today();
  same([t.d, t.shown.d, State.verdict().day.d], ['2024-04-01', '2024-03-31', '2024-03-27'], 'today, the day the page is about, the day that waits');
  assert.ok(State.day().d === t.d && State.day().outcome === 'notArrived', 'day() is today itself');
  same([State.file('access_reviews').date, State.outputs().date, State.canvas().date, State.flow('feeds').date, State.output('coverage').date],
    [t.shown.d, t.shown.d, t.shown.d, t.shown.d, t.shown.d], 'files, outputs, the canvas, flows: the day the page is about');
  same(State.files().map((f) => f.state), State.files(t.shown.d).map((f) => f.state));
  assert.ok(State.brief().date === '2024-03-27' && State.replay().length === State.replay('2024-03-27').length && State.replay().length > 0, 'the brief and the replay: the day that waits');
  const atEnd = `at the record’s end day() is ${State.day().label}, the page’s day ${t.shown.label}, the brief’s ${State.brief().label}`;
  State.start('today-mislabel'); State.decide({ choice: 'fill', from: '2024-03-10', reason: 'r' }); State.advance(); State.publishCorrected({ date: '2024-03-11', reason: 'r' });
  const e = State.today();
  same([e.d, e.shown.d, e.arrived, State.day().outcome, State.outputs().date, State.brief().date], ['2024-03-13', '2024-03-12', null, 'notArrived', '2024-03-12', '2024-03-13'], 'before a day’s files arrive');
  return `${atEnd}; where B2 ends day() is ${State.day().label}, the page’s day ${e.shown.label}`;
});

// ---------------------------------------------------------------- the overview's parts: every day, every file ----

const daily = () => DATA.files.filter((f) => Array.isArray(f.rows));
const sumOf = (o) => Object.keys(o).filter((k) => o[k] !== null).reduce((t, k) => t + o[k], 0);
const CELL_KEYS = ['d', 'dom', 'wd', 'label', 'short', 'named', 'holiday', 'outcome', 'how', 'word', 'mark', 'tone', 'said', 'say', 'judged', 'lead', 'more', 'off', 'heldBack', 'when', 'isToday', 'toCome', 'noData', 'needs', 'holds', 'out',
  'files', 'outputs', 'wentOut', 'score', 'cause', 'decided', 'sentAgain', 'events', 'changes'];

defect('O1', 'month-end', 'State.cell on all 60 days: its files, flows and outputs add up', () => {
  let paused = 0;
  DATA.meta.days.forEach((d) => {
    const c = State.cell(d);
    same(Object.keys(c), CELL_KEYS, `every field on ${d}`);
    const m = State.month(d.slice(0, 7)).days.find((x) => x.d === d);
    same([c.outcome, c.how, c.word, c.mark, c.tone], [m.outcome, m.how, m.word, m.mark, m.tone], `the calendar's outcome on ${d}`);
    assert.equal(c.noData, false, `${d} has arrived`);
    assert.equal(c.files.expected, 20); assert.equal(c.files.arrived, 20);
    assert.equal(sumOf(c.files.states), 20, `the files' states add up to 20 on ${d}`);
    assert.equal(c.files.byFlow.reduce((t, f) => t + f.n, 0), 20, `the flows' files add up on ${d}`);
    Object.keys(c.files.states).forEach((k) => { if (k !== 'late') assert.equal(c.files.byFlow.reduce((t, f) => t + f.states[k], 0), c.files.states[k], `${k} by flow on ${d}`); });
    assert.equal(c.files.states.late, null, 'the record has no late file');
    assert.equal(c.outputs.out + c.outputs.waiting + c.outputs.kept, c.outputs.of, `outputs add up on ${d}`);
    assert.equal(c.score.published, c.score.value !== null);
    if (c.score.value !== null) assert.equal(c.score.value, m.score, 'the calendar’s score');
    if (c.outcome === 'normal' || c.outcome === 'unusual') assert.ok(c.wentOut && c.decided === null && c.outputs.waiting === 0, `${d} went out on its own`);
    if (c.outcome === 'decided') assert.ok(c.decided && c.decided.by && c.files.states.held === 0, `${d} says who decided`);
    if (c.outcome === 'waiting') { paused += 1; assert.ok(c.files.states.held >= 1 && c.wentOut === null, `${d} waits`); }
    c.changes.forEach((x) => assert.equal(DATA.changes.find((y) => y.id === x.id).from, d, 'a change takes effect that day'));
  });
  const w = State.cell('2024-03-27');
  same([w.outputs.waiting, w.outputs.out, w.cause.human, w.files.byFlow.find((f) => f.flow === 'feeds').worst], [11, 29, 'Access reviews arrived empty', 'held']);
  const m11 = State.cell('2024-03-11');
  same([m11.decided.by.name, m11.sentAgain, m11.wentOut.time, m11.files.states.decided], ['Sloane Marsden', 1, '08:30', 1], 'Mon Mar 11: decided, the file sent again, out at 08:30');
  State.start('today-empty');
  const t = State.cell('2024-03-28');
  same([t.toCome, t.noData, t.when, t.files.arrived, t.files.states, t.outputs.out], [true, true, 'toCome', 0, null, null], 'a day to come');
  same([State.cell('2024-03-27').when, State.cell('2024-03-27').outputs.waiting], ['today', 11]);
  return `60 days; ${paused} waits; Wed Mar 27: ${w.outputs.waiting} of ${w.outputs.of} outputs wait, Evidence feeds held; Mon Mar 11 out at ${m11.wentOut.time}, decided by ${m11.decided.by.name}`;
});

defect('O6', 'month-end', 'short names, and what a picture of a day needs (State.cell: say, lead, more, off, heldBack, wentOut)', () => {
  // short names: the display file's beside each file's name; the name itself, whole, where the record has none
  DATA.files.forEach((f) => assert.equal(State.file(f.id) ? State.file(f.id).short : f.short || f.name, f.short || f.name, `${f.id}: its short name`));
  assert.ok(DATA.files.every((f) => typeof f.short === 'string' && f.short.length), 'the display file names every file');
  assert.equal(State.output('platform_impact').short, State.output('platform_impact').name, 'a step with no short name keeps its whole name');
  same(State.day('2024-03-11').cause.short, 'Backups');
  State.files().forEach((f) => assert.ok(f.short));
  let picked = 0;
  DATA.meta.days.forEach((d) => {
    const c = State.cell(d), m = State.month(d.slice(0, 7)).days.find((x) => x.d === d);
    assert.equal(c.say, m.mark || m.word, `${d}: one word`);
    const rec = DATA.days.find((x) => x.d === d), n = (rec.held || []).length + (rec.unusual || []).length;
    assert.equal(!!c.lead, n > 0, `${d}: a lead where there is a finding`);
    if (c.lead) {
      picked += 1;
      assert.equal(c.more, n - 1, `${d}: the findings beside the lead`);
      assert.ok(['file', 'step', 'table'].indexOf(c.lead.about.kind) >= 0 && c.lead.about.short, `${d}: whose`);
      assert.ok(c.lead.check && ['written', 'learned'].indexOf(c.lead.check.kind) >= 0, `${d}: which check spoke`);
      assert.ok(['amount', 'share', 'pair', 'apart', 'whole', 'columns', 'fresh', 'blanks', 'values', 'rules', 'scope', 'due', 'reconciled'].indexOf(c.lead.picture) >= 0, `${d}: a kind of picture`);
      if (c.cause) assert.equal(c.lead.about.id, c.cause.id, `${d}: the lead is the cause's`);
    }
    assert.equal(c.off.files.n + c.off.steps.n > 0, n > 0, `${d}: files and steps off`);
    assert.equal(c.heldBack.n, rec.waited ? rec.waited.n : 0); assert.equal(c.heldBack.of, c.outputs.of);
    if (c.wentOut) assert.equal(c.wentOut.later, c.wentOut.day !== d);
  });
  const p = State.cell('2024-03-27').lead;
  same([p.about.short, p.check.id, p.check.kind, p.picture, p.numbers.rows, p.numbers.range, p.numbers.days.length], ['Access reviews', 'amount', 'written', 'amount', 0, [1433, 1441], 28], 'the paused morning: an amount, judged by 1,433–1,441');
  same(p.numbers.range, State.file('access_reviews', '2024-03-27').usual, 'the same usual as State.file');
  const b = State.cell('2024-03-11');
  same([b.lead.picture, b.lead.numbers.label, Math.round(b.lead.numbers.share * 100), b.off.files.held, b.off.files.unusual, b.heldBack.out], ['share', 'Completed', 64, 1, 1, true]);
  same([State.cell('2024-03-19').lead.picture, State.cell('2024-03-19').lead.numbers.auc, State.cell('2024-03-17').lead.picture, State.cell('2024-03-07').lead.about.kind], ['apart', 0.711, 'whole', 'step']);
  const e = State.cell('2024-03-23');
  same([e.wentOut.later, e.wentOut.wd, e.wentOut.afterMinutes], [true, 'Sun 24', 1610], 'Sat Mar 23 went out on Sun 24, 1,610 minutes after its files');
  return `${picked} days with a lead; Wed Mar 27 an amount judged by 1,433–1,441; Mon Mar 11 a share (Completed 64%); Sat Mar 23 out ${e.wentOut.wd}`;
});

const LEARNED_IDS = ['shares', 'shape', 'hours', 'pairs', 'classifier', 'forest'];
defect('O2', 'month-end', 'State.learned and State.tests on 20 files and 60 days: their numbers where a learned test spoke', () => {
  let spoke = 0, withNumbers = 0, cells = 0;
  daily().forEach((f) => {
    const firstTests = State.tests(f.id, DATA.meta.days[0]);
    DATA.meta.days.forEach((d) => {
      const l = State.learned(f.id, d);
      same(l.map((x) => x.id), LEARNED_IDS, 'six learned tests, in order');
      l.forEach((x) => {
        assert.ok(['passed', 'held', 'unusual', 'off', 'notJudged'].indexOf(x.state) >= 0, `${f.id} ${d} ${x.id}: ${x.state}`);
        assert.equal(x.kind, 'learned');
        if (x.state === 'held' || x.state === 'unusual') {
          spoke += 1;
          const n = x.numbers;
          assert.ok(n && (n.found || n.columns || n.scores), `${f.id} ${d} ${x.id}: its numbers`);
          withNumbers += 1;
        }
        const n = x.numbers;
        if (n && x.id === 'classifier') { assert.ok(n.auc >= 0 && n.auc <= 1 && n.floor >= 0.5 && n.days >= 1 && n.n >= 30); if (n.like) assert.equal(n.like.length, n.days); }
        if (n && x.id === 'forest') { assert.equal(n.speaks, n.score > n.cut); assert.ok(n.higher <= n.days); if (n.scores) assert.equal(n.scores.length, n.days); }
        if (x.id === 'hours') assert.equal(x.numbers, null, 'no file has a time of day');
      });
      const t = State.tests(f.id, d);
      same(t.map((x) => x.id), Object.keys(DATA.checks), 'all the checks, in DATA.checks’ order');
      t.forEach((x, k) => {
        cells += 1;
        assert.equal(x.of, 60); assert.ok(x.spoke >= 0 && x.spoke <= x.of);
        assert.equal(x.spoke, firstTests[k].spoke, 'counted over the days known, whatever the day');
        assert.equal(x.mode === 'off', x.state === 'off');
        assert.equal(x.kind, DATA.checks[x.id].learned ? 'learned' : 'written');
        const fc = State.file(f.id, d).checks.find((c) => c.id === x.id);
        if (fc) assert.equal(x.state, fc.state, `${f.id} ${d} ${x.id}: the same state as State.file`);
      });
    });
  });
  const auc = State.learned('findings', '2024-03-19').find((x) => x.id === 'classifier');
  same([auc.state, auc.said, auc.numbers.auc.toFixed(2), auc.numbers.speaks], ['unusual', 'Rows look unlike earlier days', '0.71', true], 'Findings, Tue Mar 19: the classifier’s AUC is the record’s, its words plain');
  const forest = State.learned('cmdb_apps', '2024-03-17').find((x) => x.id === 'forest');
  same([forest.state, forest.numbers.speaks, forest.numbers.higher], ['unusual', true, 0], 'CMDB, Sun Mar 17: the forest scores it past every day it learned from');
  const pair = State.learned('backup_jobs', '2024-03-11').find((x) => x.id === 'pairs').numbers.found.find((p) => p.kind === 'pair');
  same([pair.cells[0], pair.rows, pair.neverIn], [['pass', 'PARTIAL'], 469, 223], 'Backups, Mon Mar 11: a new pair');
  const gone = State.learned('findings', '2024-02-20').find((x) => x.id === 'shares').numbers.found;
  assert.ok(gone.length && gone.every((g) => g.kind === 'gone' || g.kind === 'share'), 'Findings, Tue Feb 20: shares gone');
  const pi = State.learned('platform_impact', '2024-03-07').find((x) => x.id === 'shares').numbers.found[0];
  same([pi.value, (pi.share * 100).toFixed(1), pi.n, pi.of], ['log-dc', '9.1', 129, Math.round(pi.n / pi.share)], 'Platform impact, Thu Mar 7: a share out of its range');
  assert.equal(State.tests('platform_impact', '2024-03-07'), null, 'State.tests is a file’s');
  return `${spoke} learned verdicts that spoke, ${withNumbers} with numbers; ${cells} test cells; Findings Mar 19 AUC ${auc.numbers.auc} over ${auc.numbers.days} like days; CMDB Mar 17 forest ${forest.numbers.score} past ${forest.numbers.cut}`;
});

defect('O3', 'month-end', 'State.file’s past: each of the 28 days with its state, likeness and ranges', () => {
  let likes = 0;
  daily().forEach((f) => DATA.meta.days.forEach((d) => {
    const p = State.file(f.id, d).past;
    assert.equal(p.list.length, p.n); same(p.list.map((x) => x.rows), p.rows); same(p.list.map((x) => x.d), p.days);
    p.list.forEach((x) => {
      assert.ok(x.like === true || x.like === false, `${f.id} ${d}: like is said`);
      if (x.like) likes += 1;
      if (x.judged) assert.ok(x.judged[0] <= x.judged[1]);
      if (x.usual) assert.ok(x.usual[0] <= x.usual[1]);
      assert.ok(x.state && x.word !== undefined);
    });
    assert.ok(['weekly', 'monthly', 'none'].indexOf(p.pattern) >= 0);
  }));
  const p = State.file('access_reviews', '2024-03-27').past;
  same([p.judged, p.list.find((x) => x.d === '2024-03-23').like, p.list.find((x) => x.d === '2024-03-22').like], [DATA.days.find((x) => x.d === '2024-03-27').held[0].numbers.rows.usual.map(Math.round), false, true],
    'Access reviews on Wed Mar 27: the judge’s range; Sat Mar 23, held and filled, is left out of the days like it');
  const b = State.file('backup_jobs', '2024-03-13').past.list.find((x) => x.d === '2024-03-11');
  same([b.state, b.word], ['decided', 'Decided'], 'Backups on Mon Mar 11, as Wed Mar 13 reads it: held, and decided');
  return `${likes} like days counted; Access reviews on Wed Mar 27 judged by ${p.judged.join('–')}`;
});

defect('O4', 'month-end', 'State.impact on all 60 days: its groups add up to what waits', () => {
  let held = 0;
  DATA.meta.days.forEach((d) => {
    const im = State.impact(d);
    const c = State.cell(d);
    assert.equal(im.of, c.outputs.of);
    if (!im.n) { assert.equal(im.out, im.of, `${d}: nothing kept back`); return; }
    held += 1;
    assert.equal(im.bySection.reduce((t, g) => t + g.n, 0), im.n, `${d}: sections add up`);
    assert.equal(im.byLayer.reduce((t, g) => t + g.n, 0), im.n, `${d}: layers add up`);
    im.bySection.concat(im.byLayer).forEach((g) => { assert.ok(g.n <= g.of); assert.equal(g.names.length, g.n); assert.ok(g.contracts <= g.n); });
    assert.equal(im.product.n + im.pipeline.n, im.n);
    assert.equal(im.product.of + im.pipeline.of, DATA.outputs.length);
    same(im.outputs.map((o) => o.id).sort(), DATA.days.find((x) => x.d === d).waited.names.slice().sort());
    if (im.state === 'waiting') assert.equal(im.out + im.n, im.of);
    if (im.path) { assert.ok(im.path.from.every((x) => im.path.nodes.indexOf(x) >= 0)); im.path.edges.forEach(([a, b]) => assert.ok(im.path.nodes.indexOf(a) >= 0 && im.path.nodes.indexOf(b) >= 0)); }
    im.reads.forEach((r) => assert.ok(r.waiting.length && r.waiting.every((x) => im.outputs.some((o) => o.id === x)) && r.source));
  });
  const w = State.impact('2024-03-27');
  same([w.n, w.out, w.product.n, w.pipeline.n, w.readers.label, w.score.out, w.score.last.label], [11, 29, 5, 6, 'Tue Mar 26', false, 'Tue Mar 26'], 'Wed Mar 27');
  assert.ok(w.path.to.every((x) => w.path.nodes.indexOf(x) >= 0), 'every output that waits is on the way from Access reviews');
  same(w.reads.map((r) => r.kind), ['dashboard', 'page']);
  same(w.choices.map((c) => [c.choice, c.releases]).slice(0, 2), [['keep', 0], ['fill', 11]]);
  return `${held} days held something back; Wed Mar 27: ${w.product.n} product tables and ${w.pipeline.n} pipeline steps wait, ${w.out} went out; readers named: ${w.reads.map((r) => r.name).join(', ')}`;
});

defect('O5', 'today-empty', 'State.coming on all 60 days, at the clock', () => {
  DATA.meta.days.forEach((d) => {
    const c = State.coming(d);
    const k = State.cell(d);
    assert.equal(c.files.length, k.noData ? 20 : 0, `${d}: the files still to arrive`);
    c.changes.forEach((x) => assert.ok(x.from > d && x.inDays > 0));
    c.events.forEach((x) => assert.ok(x.from > d));
    assert.ok(c.named && c.named.d > d, `${d}: the next named day`);
    assert.equal(c.arrival.time, '05:25');
  });
  const t = State.coming('2024-03-28');
  assert.ok(t.files.every((f) => /^\d\d:\d\d$/.test(f.exported)), 'each file’s export time');
  same(t.changes.map((x) => x.id), [], 'the SBOM declaration is not known at 05:40 on Wed Mar 27');
  State.start('today-rule');
  same(State.coming().changes, [], 'at 16:00 on Fri Mar 22 the WAF band is not written down yet (16:30)');
  State.start('month-end');
  const ahead = State.coming('2024-03-22').changes.map((x) => [x.id, x.from, x.inDays]);
  same(ahead, [['waf-band-tenth', '2024-03-25', 3], ['sbom-declared', '2024-03-28', 6]], 'at the record’s end, both changes after Fri Mar 22');
  return `Thu Mar 28 at 05:40 on Wed Mar 27: ${t.files.length} files to come, the next named day ${t.named.label} (${t.named.name}); after Fri Mar 22, as known at the end: ${ahead.map((x) => `${x[0]} from ${x[1]}`).join(', ')}`;
});

journey('O7', 'today-empty', 'the page’s first round: empty checks, how late, plain words, the share of each choice', () => {
  // (a) a file of no rows: every check that judges rows and passed had nothing to judge; the file-level ones and the ones that spoke are as recorded
  const t = State.tests('access_reviews', '2024-03-27');
  const empty = t.filter((x) => x.empty).map((x) => x.id);
  same(empty, ['blanks', 'values', 'rules', 'due', 'reconcile', 'shares', 'shape', 'hours', 'pairs', 'forest', 'classifier'], 'Access reviews, Wed Mar 27 (0 rows): what had nothing to judge');
  assert.ok(t.filter((x) => ['schema', 'fresh', 'amount', 'scope', 'needs'].indexOf(x.id) >= 0).every((x) => !x.empty), 'the file-level checks, and one switched off, are not empty');
  assert.equal(State.tests('access_reviews', '2024-03-26').filter((x) => x.empty).length, 0, 'a file with rows has no empty check');
  // (b) how late the day's own data reached readers, from the first hold
  const late = (d) => { const w = State.cell(d).wentOut; return w ? [w.lateMinutes, w.lateOwn] : null; };
  same(late('2024-03-11'), [2825, true], 'Mon Mar 11: filled after 3 h, its own file out after 47 h');
  same(late('2024-03-23'), [1610, false], 'Sat Mar 23: only a fill went out');
  same(late('2024-03-07'), [null, null], 'Thu Mar 7 went out on its own');
  assert.equal(State.cell('2024-03-27').wentOut, null, 'the day that waits has not gone out');
  // (c) no score and no "AUC" in any words State gives for the screen
  const words = [State.cell('2024-03-19').lead.said, State.cell('2024-03-19').cause.human, State.day('2024-03-19').cause.human, State.day('2024-03-17').cause.human]
    .concat(State.day('2024-03-19').unusual.map((f) => f.said), State.month('2024-03').days.map((x) => x.said || ''), State.month('2024-03').notes.map((x) => x.what || ''));
  assert.ok(words.every((w) => !/AUC|\d\.\d\d\d|\(hosting/.test(w)), 'plain words: ' + words.filter((w) => /AUC|\(hosting/.test(w)).join(' | '));
  assert.equal(State.cell('2024-03-17').cause.human, 'CMDB: the day as a whole looks unlike earlier days');
  // (e) each choice's share where a share held the day; none where it was not a share
  State.start('today-mislabel');
  const ch = State.impact('2024-03-11').choices;
  const sh = (label) => { const c = ch.find((x) => x.label === label); return c.share ? [c.share.d, Math.round(c.share.share * 1000) / 10, c.share.within] : null; };
  same(sh('Keep Sun 10'), ['2024-03-10', 95.9, true]);
  same(sh('Publish as is'), ['2024-03-11', 63.9, false]);
  assert.equal(sh('Wait for the file'), null);
  same(State.day('2024-03-11').choices.map((c) => !!c.share), ch.map((c) => !!c.share), 'State.day’s choices carry the same');
  State.start('today-empty');
  assert.ok(State.impact('2024-03-27').choices.every((c) => c.share === null), 'an empty file: no share');
  return 'Access reviews on Wed Mar 27: ' + empty.length + ' checks with nothing to judge; Mon Mar 11 late by 2825 min; Keep Sun 10 at 95.9%, as is 63.9%';
});

journey('O8', 'month-end', 'the page’s second round: short headlines, check names, event chips', () => {
  // (a) every cause said short (rulings 5): at most six words and one number, on every day of the record
  const toks = (t) => t.split(/\s+/).filter(Boolean);
  const words = (t) => toks(t).filter((x) => !/^[\d.,%–-]+$/.test(x)).length, numbers = (t) => toks(t).filter((x) => /\d/.test(x)).length;
  const briefs = DATA.meta.days.map((d) => State.day(d)).filter((k) => k.cause).map((k) => [k.d, k.cause.brief]);
  assert.ok(briefs.length >= 15, 'the record has its causes');
  // (six words after the file's name, as round 5's ruling 3 counts them: "Findings: compared with a day in capitals")
  const afterName = (b) => (b.indexOf(': ') > 0 ? b.slice(b.indexOf(': ') + 2) : b);
  briefs.forEach(([d, b]) => { assert.ok(b && words(afterName(b)) <= 6 && numbers(b) <= 1, `${d}: “${b}” is short`); });
  const of = (d) => briefs.find((x) => x[0] === d)[1];
  assert.equal(of('2024-03-11'), 'Backups: Completed down 30 points', 'a share in points from the unrounded record');
  assert.equal(of('2024-03-07'), 'Platform impact: log-dc down 1.2 points');
  assert.equal(of('2024-03-27'), 'Access reviews arrived empty', 'already short: the record’s own');
  State.start('today-mislabel');
  assert.equal(State.verdict().brief, 'Backups: Completed down 30 points', 'the verdict carries it');
  State.start('today-shift');
  assert.equal(State.verdict().brief, 'Logging: log-east up 20 points', 'a relative rise said in points, as the picture draws it');
  // (b) a check's short name, never its plain sentence, names a hold
  State.start('today-empty');
  same(State.tests('access_reviews', '2024-03-27').filter((t) => t.state === 'held').map((t) => t.short), ['Rows', 'Scope']);
  // (c) an event in at most four words, for a chip
  State.start('today-shift');
  const ev = State.day('2024-03-05').events[0];
  assert.equal(ev.short, 'Logging migration');
  assert.ok(State.events().every((e) => e.short && toks(e.short).length <= 4));
  return `${briefs.length} causes said short (longest ${Math.max(...briefs.map(([, b]) => words(b)))} words); holds named ${'Rows, Scope'}; “${ev.short}”`;
});

// ------------------------------------------------------------------------------- round 5: the record's groundwork ----

journey('O9', 'month-end', 'a told-apart day said by values: Mar 19 compared with a day in capitals, Feb 20 in capitals itself', () => {
  const a = State.apart('2024-03-19', 'findings');
  assert.ok(a, 'Tue Mar 19: the test that tells days apart spoke of Findings');
  same([a.sure.per100, a.sure.auc, a.sure.floor, a.sure.needs, a.sure.days, a.sure.said], [71, 0.711, 0.507, 0.7, 3, '71 in 100'], 'how sure, small');
  same(a.like.map((l) => l.d), ['2024-02-18', '2024-02-19', '2024-02-20'], 'the like days the record names');
  const feb20 = a.like[2];
  same([feb20.short, feb20.unusual, feb20.word, feb20.odd, feb20.why], ['Feb 20', true, 'Unusual', true, 'in capitals'], 'Feb 20 was itself unusual: in capitals');
  assert.ok(a.like.slice(0, 2).every((l) => !l.odd && !l.unusual), 'Feb 18 and 19 are no odd ones');
  assert.ok(a.like.every((l) => !l.why || l.why.split(' ').length <= 3), 'a comparison day said in three words at most');
  same([a.odd.d, a.odd.column, a.odd.why, a.odd.said], ['2024-02-20', 'status', 'equal when case is ignored', 'in capitals'], 'the odd day, found from the values');
  same(a.odd.values, ['ACTIVE', 'FIXED', 'NEW', 'RE-OPENED']);
  same([a.reading.kind, a.reading.head], ['comparison-day', 'Findings: compared with a day in capitals']);
  assert.ok(a.reading.said.split(' ').length <= 6, 'the reading in six words at most after the file’s name');
  same(a.columns.map((c) => [c.column, c.credit, c.counted]), [['status', 0.609, 'daily'], ['scanner', 0.386, 'compared'], ['source', 0.005, 'daily']], 'the columns it credits, with where their counts come from');
  const status = a.columns[0].values;
  const own = status.filter((v) => v.n > 0);
  same(own.map((v) => v.value), ['active', 'fixed', 'new', 're-opened']);
  own.forEach((v) => assert.ok(v.by <= 0.005 && !v.moved, `Status ${v.value} ${(v.share * 100).toFixed(1)}% is within half a point of its usual ${v.usual.map((x) => (x * 100).toFixed(1)).join('–')}`));
  same(status.filter((v) => v.only).map((v) => [v.value, v.only, v.onlyOn]), ['ACTIVE', 'FIXED', 'NEW', 'RE-OPENED'].map((x) => [x, 'comparison', ['2024-02-20']]), 'the capitals stand first, seen on Feb 20 only');
  same(status.find((v) => v.value === 'ACTIVE').on.map((o) => o.n), [0, 0, 5238], 'ACTIVE on each comparison day');
  const scanner = a.columns[1];
  same(scanner.values.map((v) => [v.value, v.n]), [['scn-cloud', 4303], ['scn-dc-east', 2104], ['scn-dc-west', 1597], ['(blank)', 126]], 'Scanner counted from the day’s file');
  assert.ok(scanner.values.every((v) => v.usual === null && v.on.every((o) => o.n > 0) && Math.abs(v.share - v.on[2].share) < 0.005), 'Scanner: the same mix on Feb 20 as on Mar 19, no usual kept');
  assert.ok(scanner.note && /text column/.test(scanner.note));
  // Feb 20 itself: its own values are the ones only it has
  const b = State.apart('2024-02-20', 'findings');
  same([b.sure.per100, b.odd, b.reading.kind, b.reading.head], [100, null, 'values', 'Findings: status in capitals'], 'the same words as the day’s headline (ruling 20)');
  same(b.like.map((l) => [l.d, l.inRecord, l.rows]), [['2024-01-19', false, 8088], ['2024-01-20', false, 8108], ['2024-01-21', false, 8097]], 'January like days, from the history the judge read');
  assert.ok(b.columns[0].values.filter((v) => v.only === 'today').length === 4, 'ACTIVE, FIXED, NEW, RE-OPENED on Feb 20 only');
  // no told-apart finding: null
  assert.equal(State.apart('2024-03-18', 'findings'), null, 'a day the test did not speak');
  assert.equal(State.apart('2024-03-19', 'encryption'), null, 'the forest spoke of Encryption, not this test');
  assert.equal(State.apart('2024-03-19', 'apps'), null, 'a step');
  return `${a.reading.head}; ${a.sure.said}; Feb 20 ${feb20.why}; Status within ${(Math.max(...own.map((v) => v.by)) * 100).toFixed(2)} points of its usual; Feb 20 itself: ${b.reading.said}`;
});

journey('O10', 'month-end', 'the other learned findings: each score against its cut, the values that moved where the record has them', () => {
  const forest = (id, d) => State.learned(id, d).find((x) => x.id === 'forest').numbers;
  same([forest('cmdb_apps', '2024-03-17').over, forest('encryption', '2024-03-19').over, forest('access_reviews', '2024-03-10').over, forest('key_rotation', '2024-03-18').over],
    [0.001, 0.002, 0.041, 0.022], 'a hair over the cut is a hair: CMDB 0.001, Encryption 0.002');
  const cmdb = forest('cmdb_apps', '2024-03-17').top[0];
  same(cmdb.values.map((v) => [v.column, v.value, v.moved]), [['hosting', 'cloud', false], ['lifecycle', 'build', false]], 'CMDB: each value inside its usual');
  assert.equal(cmdb.together, null, 'the record keeps no count of two values together');
  const kr = forest('key_rotation', '2024-03-18').top;
  same(kr.map((t) => t.values[0].moved), [true, true, false], 'Key rotation: pass and fail moved, not assessed did not');
  assert.ok(Math.abs(kr[1].values[0].share - 0.141) < 0.001, 'fail 14.1%');
  const ar = forest('access_reviews', '2024-03-10').top[0].values[0];
  assert.ok(ar.moved && ar.by > 0.005, 'Access reviews Sun Mar 10: pass below its usual by more than half a point');
  assert.ok(forest('encryption', '2024-03-19').top.every((t) => (t.values || []).every((v) => !v.moved)), 'Encryption Tue Mar 19: nothing moved half a point');
  const sh = State.learned('backup_jobs', '2024-03-11').find((x) => x.id === 'shares').numbers.found;
  same(sh.map((x) => [x.value, Math.round(x.by * 1000) / 10]), [['COMPLETED', 30.3], ['PARTIAL', 31.5]], 'a share’s distance outside the judge’s own range');
  assert.equal(State.learned('findings', '2024-03-19').find((x) => x.id === 'classifier').numbers.over, 0.011, 'the classifier against 0.7');
  return 'CMDB Mar 17 over by 0.001, Encryption Mar 19 by 0.002; Key rotation fail 14.1% moved; Backups Completed 30.3 points outside';
});

journey('O11', 'month-end', 'a day with no finding: every file’s room toward speaking, the closest call, the checks, what went out', () => {
  const c = State.calm('2024-03-26');
  assert.ok(c, 'Tue Mar 26 had no finding');
  assert.equal(c.files.length, 20);
  assert.ok(c.files.every((f) => f.used !== null && f.used < 1), 'every file inside its line: ' + c.files.filter((f) => f.used >= 1).map((f) => f.id).join(', '));
  same([c.closest.file, c.closest.check, c.closest.used, c.closest.numbers.score, c.closest.numbers.cut, c.closest.label], ['pentest_schedule', 'forest', 0.606, 0.597, 0.68, 'Pen tests'], 'closest: Pen tests’ whole-day score, 0.61 of its room');
  assert.ok(c.closest.label.split(' ').length <= 3);
  const ex = c.files.find((f) => f.id === 'exceptions');
  same([ex.rows, ex.check, ex.used], [260, 'amount', 0.228], 'Exceptions: 260 rows, 1.1% off the expected of the 5% a count needs');
  const pen = c.files.find((f) => f.id === 'pentest_schedule').checks.find((x) => x.check === 'values');
  assert.ok(Math.abs(pen.used - 0.071) < 0.005, 'Pen tests’ written band: Not assessed 2.2%, its usual 0.7–2.0%, its limit 5%');
  same(c.checks, { written: { ran: 180, asUsual: 180, notJudged: 0, off: 20 }, learned: { ran: 95, asUsual: 95, notJudged: 22, off: 3 } }, 'the checks by kind, not judged apart');
  same([c.out.n, c.out.of, c.out.product.n, c.out.product.of, c.out.product.label], [40, 40, 13, 13, 'Control Posture v1']);
  same([c.wentOut.time, c.wentOut.usual.time, c.wentOut.against], ['05:25', '05:25', 0]);
  same([c.score.value, c.score.said], [93.6, '0.0']);
  same([c.coming.named.name, c.coming.named.inDays], ['Patch Tuesday', 14]);
  same(State.calm('2024-03-14').closest.file, 'key_rotation', 'Thu Mar 14: Key rotation’s whole day, the week before its finding');
  assert.equal(State.calm('2024-03-27'), null, 'a paused day is no calm day');
  assert.equal(State.calm('2024-03-19'), null, 'nor an unusual one');
  return `Tue Mar 26: closest ${c.closest.name} (${c.closest.checkShort}) at ${c.closest.used}; Exceptions’ rows ${ex.used}; checks ${c.checks.written.ran}+${c.checks.learned.ran} ran, ${c.checks.learned.notJudged} not judged; ${c.out.product.n} of ${c.out.product.of} out at ${c.wentOut.time}`;
});

journey('O12', 'month-end', 'one source for a check’s state, one wait for Mon Mar 11, one grouping of what waits, a young month', () => {
  // a check's state: State.tests and State.file's checks say the same of every check of every daily file on every day
  let cells = 0;
  DATA.meta.days.forEach((d) => DATA.files.filter((f) => Array.isArray(f.rows)).forEach((f) => {
    const own = State.file(f.id, d).checks;
    (State.tests(f.id, d) || []).forEach((t) => {
      const c = own.find((x) => x.id === t.id);
      if (!c) return;
      cells += 1;
      assert.equal(t.state, c.state, `${f.id} ${d} ${t.id}: tests ${t.state}, file ${c.state}`);
    });
  }));
  const st = (id, d, cid) => [State.tests(id, d).find((x) => x.id === cid).state, State.file(id, d).checks.find((x) => x.id === cid).state];
  same(st('access_reviews', '2024-03-27', 'blanks'), ['notJudged', 'notJudged'], 'a check of an empty file is not passed');
  same(st('findings', '2024-03-19', 'hours'), ['notJudged', 'notJudged'], 'the hours: no time of day');
  same(st('backup_jobs', '2024-03-11', 'hours'), ['notJudged', 'notJudged']);
  same(st('cloud_assets', '2024-03-26', 'forest'), ['notJudged', 'notJudged'], 'the forest on Cloud assets: no counted column');
  same(st('findings', '2024-03-19', 'forest'), ['passed', 'passed']);
  // how long Mon Mar 11's outputs waited: 3 h everywhere; 47 h is how late its own file reached readers
  const c = State.cell('2024-03-11');
  same([c.heldBack.waitedMinutes, c.heldBack.waited, c.heldBack.how, State.impact('2024-03-11').waited, State.day('2024-03-11').done.after], [185, '3 h', 'filled', '3 h', '3 h']);
  same([c.wentOut.lateMinutes, c.decided.after], [2825, '47 h'], 'its own data, and the last decision: other facts');
  // one grouping of what waits
  const g = State.impact('2024-03-27').groups;
  same(g.map((x) => [x.label, x.product, x.n, x.of]), [['Org', false, 0, 4], ['Bronze', false, 1, 15], ['Apps', false, 0, 3], ['Posture', false, 5, 5], ['Control Posture v1', true, 5, 13]]);
  assert.equal(g.reduce((s, x) => s + x.n, 0), State.impact('2024-03-27').n, 'the groups add up to what waits');
  same(g[1].outputs.map((o) => [o.id, o.flowName]), [['access_reviews_checked', 'Evidence feeds']], 'Bronze’s one is Evidence feeds’');
  // a young month
  same([State.file('findings', '2024-02-03').past.few, State.file('findings', '2024-02-08').past.few, State.file('findings', '2024-02-03').past.fewBelow], [true, false, 7]);
  return `${cells} check cells say the same in both; Mon Mar 11 waited ${c.heldBack.waited} (own file late ${c.decided.after}); ${g.filter((x) => x.n).map((x) => x.label + ' ' + x.n).join(', ')}`;
});

journey('O13', 'month-end', 'a learned finding’s headline from the record’s reading: Mar 19 compared with a day in capitals, CMDB a hair over its line', () => {
  const brief = (d) => State.day(d).cause.brief;
  // the told-apart day: State.apart's own reading, the file's short name and six words at most
  assert.equal(brief('2024-03-19'), 'Findings: compared with a day in capitals', 'Tue Mar 19 says what the record found: the odd one was a comparison day');
  assert.equal(brief('2024-03-19'), State.apart('2024-03-19', 'findings').reading.head, 'the same words as State.apart');
  // the whole-day test a hair over its cut (closer than the two places its score is told at): said so
  assert.equal(brief('2024-03-17'), 'CMDB: a hair over its line', 'Sun Mar 17: 0.001 over its cut');
  // well over its cut: as it was
  assert.equal(brief('2024-03-10'), 'Access reviews: day unlike earlier days', 'Sun Mar 10: 0.041 over, not a hair');
  // every other day's headline as it was (the ones a share or a rule leads); Feb 20 in capitals since ruling 20 (O17)
  same(['2024-02-20', '2024-03-11', '2024-03-18', '2024-03-27'].map(brief),
    ['Findings: status in capitals', 'Backups: Completed down 30 points', 'TLS: Pass down 2.8 points', 'Access reviews arrived empty']);
  State.start('today-empty');
  return `${brief('2024-03-19')}; ${brief('2024-03-17')}`;
});

journey('O14', 'month-end', 'a file’s room toward speaking on any day: the calm day’s own figures, and a check that spoke at 1 or beyond', () => {
  // a day with no finding: the same list State.calm gives the file
  const calm = State.calm('2024-03-26');
  const pen = State.room('pentest_schedule', '2024-03-26');
  same(pen, calm.files.find((f) => f.id === 'pentest_schedule').checks, 'Pen tests on Tue Mar 26: as State.calm says it');
  assert.equal(pen[0].check, 'forest');
  assert.equal(pen[0].used, calm.closest.used);
  // a day with a finding: the check that spoke stands at its line or beyond
  const empty = State.room('access_reviews', '2024-03-27');
  const rows = empty.find((x) => x.check === 'amount');
  assert.equal(rows.numbers.rows, 0);
  assert.ok(rows.used >= 1, 'an empty file’s rows are past where the count speaks');
  const told = State.room('findings', '2024-03-19').find((x) => x.check === 'classifier');
  assert.ok(told.used >= 1 && told.numbers.auc >= 0.7, 'Findings told apart on Tue Mar 19: at or past 0.7');
  // nothing for an unknown file
  assert.equal(State.room('no_such_file', '2024-03-26'), null);
  State.start('today-empty');
  return `Pen tests Mar 26 ${pen[0].short} ${pen[0].used}; Access reviews Mar 27 rows ${rows.used}; Findings Mar 19 told apart ${told.used}`;
});

journey('O15', 'month-end', 'a learned test with nothing to judge is not judged for a table and a step as for a file', () => {
  // one rule (nothingToJudge): a test that said nothing and whose record says why it could not judge (its `why`, no
  // numbers) is notJudged, never passed, with its sentence in `nothing`; for every watched dataset on every day
  const today = State.scenario().today;
  const ids = Object.keys(DATA.learned);
  let n = 0, steps = 0;
  DATA.meta.days.filter((d) => d <= today).forEach((d) => ids.forEach((id) => {
    (State.learned(id, d) || []).forEach((t) => {
      if (t.state === 'notArrived' || t.state === 'off') return;
      const nothing = !!t.why && !t.numbers;
      if (t.state === 'held' || t.state === 'unusual') return;
      n += 1;
      if (!DATA.learned[id].file) steps += 1;
      if (nothing) assert.equal(t.state, 'notJudged', `${id} ${d} ${t.id}: ${t.state}, why ${t.why}`);
      // not judged for another reason too (a day the file had nothing like it to learn from), but never without one
      if (t.state === 'notJudged') assert.ok(t.nothing, `${id} ${d} ${t.id}: not judged says why`);
    });
  }));
  // Platform impact on Thu Mar 7 (the day a table leads): its hours had nothing to judge
  const pi = State.learned('platform_impact', '2024-03-07').find((t) => t.id === 'hours');
  same([pi.state, pi.word, !!pi.nothing, pi.numbers], ['notJudged', 'Not judged', true, null], 'Platform impact’s hours on Thu Mar 7');
  // a file's tests say what State.learned says of the same test
  const f = State.tests('findings', '2024-03-19').find((t) => t.id === 'hours');
  assert.equal(f.state, State.learned('findings', '2024-03-19').find((t) => t.id === 'hours').state);
  return `${n} quiet learned tests (${steps} of tables and steps): not judged exactly where nothing was judged; Platform impact Mar 7 hours ${pi.state}`;
});

journey('O16', 'month-end', 'a test’s state and its room say one thing on every day for every daily file', () => {
  // A check whose state is passed stands under its line (room used < 1), and one that spoke stands at or past it, with
  // two facts named apart: the whole-day test past its line that stood aside for louder findings naming its columns
  // (`aside`: it said nothing, by the rule core/news.ts keeps), and the values check, whose room is its written bands'
  // while it also speaks of a value never seen (a band under its line on a day a new value was told).
  const today = State.scenario().today;
  const off = [], asides = [], newValues = [];
  DATA.meta.days.filter((d) => d <= today).forEach((d) => DATA.files.filter((f) => Array.isArray(f.rows)).forEach((f) => {
    const room = State.room(f.id, d);
    if (!room) return;
    const tests = State.tests(f.id, d);
    const checks = State.file(f.id, d).checks;
    const most = {};
    room.forEach((r) => { if (!most[r.check] || r.used > most[r.check].used) most[r.check] = r; });
    Object.keys(most).forEach((cid) => {
      const t = tests.find((x) => x.id === cid);
      if (!t || t.state === 'notJudged' || t.state === 'off') return;
      const used = most[cid].used, spoke = t.state === 'held' || t.state === 'unusual';
      if (!spoke && used >= 1) {
        if (cid === 'forest' && t.aside && most[cid].aside && t.aside.by.every((b) => tests.find((x) => x.id === b && (x.state === 'held' || x.state === 'unusual')))) asides.push(`${f.id} ${d}`);
        else off.push(`${d} ${f.id} ${cid}: ${t.state} at ${used}`);
      }
      if (spoke && used < 1) {
        const ev = checks.find((x) => x.id === cid).evidence;
        if (cid === 'values' && ev.some((e) => e.kind !== 'band')) newValues.push(`${f.id} ${d}`);
        else off.push(`${d} ${f.id} ${cid}: ${t.state} at ${used}`);
      }
    });
  }));
  same(off, [], 'no test says passed past its line, or spoke under it');
  same(asides, ['findings 2024-02-20', 'logging_coverage 2024-03-05', 'logging_coverage 2024-03-06'], 'the whole-day test stood aside on three days');
  same(newValues, ['findings 2024-02-20'], 'Findings on Tue Feb 20: new values, its band as usual');
  // Tue Feb 20: the told-apart test spoke (its numbers say so; the record's entry keeps four other findings only)
  const apart = State.tests('findings', '2024-02-20').find((t) => t.id === 'classifier');
  same([apart.state, apart.said], ['unusual', 'Rows unlike earlier days: AUC 1.00']);
  same(State.tests('findings', '2024-02-20').find((t) => t.id === 'forest').aside, { by: ['shares', 'values'], columns: ['status', 'severity'] });
  // the control catalogue on Thu Mar 28: 15 rows against 14 is one row, under its count's floor (2.5 rows)
  assert.ok(State.room('control_catalog', '2024-03-28').find((x) => x.check === 'amount').used < 1);
  return `the whole-day test stood aside on ${asides.join(', ')}; new values beside a calm band: ${newValues.join(', ')}`;
});

journey('O17', 'month-end', 'values that went to nothing and came back spelled another way are said as that: Feb 20, status in capitals', () => {
  const d = '2024-02-20';
  const toks = (s) => s.split(/\s+/).filter(Boolean);
  const c = State.day(d).cause;
  assert.equal(c.brief, 'Findings: status in capitals', 'the headline’s second half says what happened, not the smaller fall');
  assert.ok(toks(c.brief.slice('Findings: '.length)).length <= 6, 'six words at most after the file’s name');
  assert.equal(c.human, 'Findings: status arrived in capitals');
  const lead = State.cell(d).lead;
  assert.equal(lead.said, 'status in capitals');
  assert.equal(lead.human, c.human);
  assert.equal(lead.numbers.did, 'vanished', 'the picture the share finding draws stays drawable');
  same(lead.numbers.renamed.map((r) => [r.from, r.to, r.label]), [['active', 'ACTIVE', 'Open'], ['fixed', 'FIXED', 'Fixed'], ['new', 'NEW', 'New'], ['re-opened', 'RE-OPENED', 'Re-opened']], 'each status beside the spelling that took its rows');
  lead.numbers.renamed.forEach((r) => assert.ok(Math.abs(r.share - r.usual) <= 0.02, `${r.to} ${(r.share * 100).toFixed(1)}% carries ${r.from}’s usual ${(r.usual * 100).toFixed(1)}%`));
  // from the day's own values: each value that arrived is one that went to nothing
  const st = State.file('findings', d).values.find((x) => x.column === 'status').values;
  same(st.filter((v) => v.n > 0).map((v) => v.value).sort(), lead.numbers.renamed.map((r) => r.to).sort());
  same(st.filter((v) => v.n === 0 && v.usual && v.usual[1] > 0).map((v) => v.value).sort(), lead.numbers.renamed.map((r) => r.from).sort());
  // State.apart says the same, by the same test
  const a = State.apart(d, 'findings');
  same([a.reading.kind, a.reading.head], ['values', 'Findings: status in capitals']);
  same(a.reading.renamed.map((r) => r.to), ['ACTIVE', 'FIXED', 'NEW', 'RE-OPENED']);
  assert.equal(State.apart('2024-03-19', 'findings').reading.head, 'Findings: compared with a day in capitals', 'Mar 19 keeps its words');
  // the verdict tells a day by the same cause: on every scenario its brief and sentence are the day's
  State.scenarios().forEach((s) => {
    State.start(s.id);
    const v = State.verdict();
    if (v.cause) { assert.equal(v.cause.brief, State.day(v.day.d).cause.brief, `${s.id}: the verdict’s brief`); assert.equal(v.cause.human, State.day(v.day.d).cause.human); }
  });
  State.start('month-end');
  // no other day reads this way: the only day of the record so said
  const said = DATA.meta.days.filter((x) => { const cx = State.cell(x); return cx.lead && cx.lead.numbers && cx.lead.numbers.renamed && cx.lead.numbers.renamed.length; });
  same(said, [d], 'Feb 20 alone');
  // a general rule: the same day with its statuses arrived with spaces around them reads so; with one status's rows
  // gone elsewhere it is no longer a spelling and the record's own words come back
  const fresh = () => { const w = {}; new Function('window', fs.readFileSync(path.join(JS, 'data.js'), 'utf8'))(w); return w.DATA; };
  const respell = (data, to) => {
    const vals = data.files.find((f) => f.id === 'findings').values.status;
    ['ACTIVE', 'FIXED', 'NEW', 'RE-OPENED'].forEach((v) => { vals[to(v)] = vals[v]; delete vals[v]; });
    return data;
  };
  let spaced, moved;
  try {
    State.load(respell(fresh(), (v) => ` ${v.toLowerCase()} `)); State.start('month-end');
    spaced = State.day(d).cause.brief;
    const m = fresh(); const vals = m.files.find((f) => f.id === 'findings').values.status; const ix20 = m.meta.days.indexOf(d);
    vals.FIXED = vals.FIXED.slice(); vals.ACTIVE = vals.ACTIVE.slice(); vals.ACTIVE[ix20] += vals.FIXED[ix20]; vals.FIXED[ix20] = 0;
    State.load(m); State.start('month-end');
    moved = State.day(d).cause.brief;
  } finally { State.load(DATA); State.start('month-end'); }
  assert.equal(spaced, 'Findings: status with stray spaces');
  assert.equal(moved, 'Findings: status Fixed almost gone', 'Fixed’s rows under Active: not a spelling');
  return `${c.brief}; ${lead.numbers.renamed.length} statuses each beside its capitals; apart: ${a.reading.said}; spaced: ${spaced}`;
});

journey('O18', 'month-end', 'a written band’s room counts from where the value usually stands, not from 0', () => {
  // 0 inside the value's usual (the same last-28 usual State.file gives it), 1 at the band's limit; as it was before
  // where the record has no usual for the value or the usual already stands at or past the limit
  const d = '2024-03-26';
  const band = (id, day) => State.room(id, day).find((x) => x.check === 'values');
  const pen = band('pentest_schedule', d);
  const v = State.file('pentest_schedule', d).values.find((x) => x.column === 'status').values.find((x) => x.value === 'not_assessed');
  same(pen.numbers.usual, v.last28, 'the band’s usual is the value’s own last-28 usual');
  const [ul, uh] = pen.numbers.usual;
  assert.ok(pen.numbers.share > uh && pen.numbers.share < pen.numbers.high);
  assert.equal(pen.used, Math.round((pen.numbers.share - uh) / (pen.numbers.high - uh) * 1000) / 1000, 'from the usual’s upper edge to the limit');
  assert.ok(Math.abs(pen.used - 0.071) < 0.005, 'Pen tests on Tue Mar 26: about 7% of its room, not 44%');
  // a value inside its usual has used none of its room
  const waf = State.room('waf', d).filter((x) => x.check === 'values');
  waf.forEach((x) => { assert.ok(x.numbers.share >= x.numbers.usual[0] && x.numbers.share <= x.numbers.usual[1]); assert.equal(x.used, 0, `WAF ${x.numbers.value}: inside its usual`); });
  // the first day of the record has no usual: the share against the limit, as before
  const first = band('pentest_schedule', DATA.meta.days[0]);
  same([first.numbers.usual, first.used], [null, Math.round(first.numbers.share / first.numbers.high * 1000) / 1000], 'no usual: as it was');
  // a band with a floor, a band with both edges, and a usual past the limit, on the same record with the bands rewritten
  const fresh = () => { const w = {}; new Function('window', fs.readFileSync(path.join(JS, 'data.js'), 'utf8'))(w); return w.DATA; };
  const rewrite = (data, id, low, high) => { data.files.find((f) => f.id === id).rules.find((r) => r.kind === 'band').numbers = { low, high }; };
  let floor, both, past;
  try {
    const m = fresh();
    rewrite(m, 'encryption', 0.002, 1);                     // Encryption’s Not assessed fell under its usual, toward a floor
    rewrite(m, 'pentest_schedule', 0.001, 0.03);            // Pen tests’ rose over its usual, toward the upper edge
    rewrite(m, 'mfa', 0, 0.01);                              // MFA’s usual stands past the limit: as it was
    State.load(m); State.start('month-end');
    floor = band('encryption', d); both = band('pentest_schedule', d); past = band('mfa', d);
  } finally { State.load(DATA); State.start('month-end'); }
  const r3 = (x) => Math.round(x * 1000) / 1000;
  assert.ok(floor.numbers.share < floor.numbers.usual[0]);
  assert.equal(floor.used, r3((floor.numbers.usual[0] - floor.numbers.share) / (floor.numbers.usual[0] - 0.002)), 'a floor: from the usual’s lower edge down to it');
  assert.equal(both.used, r3((both.numbers.share - both.numbers.usual[1]) / (0.03 - both.numbers.usual[1])), 'both edges: from the nearer edge of the usual');
  assert.ok(past.numbers.usual[1] >= 0.01 && past.used === r3(past.numbers.share / 0.01) && past.used >= 1, 'a usual past the limit: the share against it, past 1');
  // every band of every daily file on every day: never under 0, and the check that spoke at 1 or beyond (O14, O16)
  let n = 0;
  DATA.meta.days.forEach((day) => DATA.files.filter((f) => Array.isArray(f.rows)).forEach((f) => {
    (State.room(f.id, day) || []).filter((x) => x.check === 'values').forEach((x) => { n += 1; assert.ok(x.used >= 0, `${f.id} ${day}`); });
  }));
  return `Pen tests Mar 26 ${pen.used} (was 0.435); a floor ${floor.used}, both edges ${both.used}, usual past the limit ${past.used}; ${n} bands, none under 0`;
});

// ----------------------------------------------------------------------------------------------------------- run ----

let failed = 0;
journeys.forEach((j) => {
  try {
    State.start(j.scenario);
    assert.equal(State.scenario().id, j.scenario);
    console.log(`ok   ${j.id}  ${j.scenario}  ${j.what}: ${j.fn()}`);
  } catch (e) {
    failed += 1;
    console.log(`FAIL ${j.id}  ${j.scenario}  ${j.what}: ${e.message.split('\n')[0]}`);
    if (process.env.STATE_TEST_STACK) console.log(e.stack);
  }
});
process.exit(failed ? 1 : 0);
