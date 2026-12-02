// make-coffee.mjs: what the coffee company's page needs to know about its files, made from the generated dataset.
//
// Smalt Coffee & Tea is the company stenhoor/SampleDatasets generates ("smaltset"); its "feeds" view is ten sources'
// daily files with late, missing and odd days planted in them. The prototype's second company (app/coffee/) starts
// from nothing with those files waiting in a folder. This script writes, into app/coffee/:
//
//   waiting.js           window.COFFEE: the sources (what each is, its columns, how its first file is written) and every file of the
//                        window as it arrives (source, day, version, name, bytes, rows, exported, arrived, why)
//   files/<source>.js    window.COFFEE_FILES[source]: for each file of the first days (--days, 14), its first lines as
//                        they are in the file and its shape, column by column, counted here from the whole file
//
// and nothing else: the day files themselves (92 MB) stay out of the page, and so does everything that says what is
// planted where (answer_key.json, feed_incidents.csv, feed_traps.csv, feed_expected.csv, story.json). A late or
// corrected file is in waiting.js with the time it arrived and the sender's reason, as a person would see it arrive.
//
//   node tools/three-jobs/scripts/make-coffee.mjs                 generate at the pinned commit (coffee.json), then write
//   node tools/three-jobs/scripts/make-coffee.mjs --data DIR      use a dataset already generated (DIR/views/feeds/)
//   node tools/three-jobs/scripts/make-coffee.mjs --days 21       shapes and first lines for the first 21 days
//   node tools/three-jobs/scripts/make-coffee.mjs --check         write nothing; fail if app/coffee/ is not what this makes
//
// The same commit, seed and tier give the same bytes (SampleDatasets' own rule), so what this writes is reproducible:
// coffee.json beside the prototype's README pins them.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..');
const REPO = path.join(ROOT, '..', '..');
const PIN = JSON.parse(fs.readFileSync(path.join(ROOT, 'coffee.json'), 'utf8'));
const OUT = path.join(ROOT, 'app', 'coffee');
const arg = (name, dflt) => { const i = process.argv.indexOf('--' + name); return i < 0 ? dflt : process.argv[i + 1]; };
const has = (name) => process.argv.includes('--' + name);
const DAYS = arg('days', null) === null ? Infinity : Number(arg('days'));     // how many days' files are counted: every one, unless told
const CHECK = has('check');

// ------------------------------------------------------------------------------------------- the dataset ----
/** The generated dataset's folder: --data, or the cache (made at the pinned commit if it is not there yet). */
function dataset() {
  const given = arg('data', '');
  if (given) return path.resolve(given);
  const cache = path.join(REPO, 'node_modules', '.cache', 'three-jobs', 'coffee');
  const out = path.join(cache, `${PIN.commit.slice(0, 12)}-${PIN.tier}-seed${PIN.seed}`);
  if (fs.existsSync(path.join(out, 'views', 'feeds', 'deliveries.json'))) return out;
  const src = path.join(cache, 'src-' + PIN.commit.slice(0, 12));
  if (!fs.existsSync(path.join(src, 'src', 'node', 'cli.ts'))) {
    fs.mkdirSync(src, { recursive: true });
    const git = (...a) => execFileSync('git', a, { cwd: src, stdio: ['ignore', 'ignore', 'inherit'] });
    git('init', '-q');
    git('fetch', '-q', '--depth', '1', `https://github.com/${PIN.repo}`, PIN.commit);
    git('checkout', '-q', 'FETCH_HEAD');
  }
  // only the feeds view; one small table of the core, since the generator must write some of it
  execFileSync(process.execPath, ['src/node/cli.ts', '--out', out, '--tier', PIN.tier, '--seed', String(PIN.seed), '--views', 'feeds', '--tables', 'countries'],
    { cwd: src, stdio: ['ignore', 'inherit', 'inherit'] });
  return out;
}

// ---------------------------------------------------------------------------------------------- reading ----
/** A delimited text's records, quotes honoured ("" a quote), any of LF and CRLF ending a record. */
function records(text, delimiter) {
  const rows = []; let row = [], cell = '', i = 0, quoted = false;
  const n = text.length;
  while (i < n) {
    const c = text[i];
    if (quoted) {
      if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i += 2; continue; } quoted = false; i++; continue; }
      cell += c; i++; continue;
    }
    if (c === '"' && cell === '') { quoted = true; i++; continue; }
    if (text.startsWith(delimiter, i)) { row.push(cell); cell = ''; i += delimiter.length; continue; }
    if (c === '\r' && text[i + 1] === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; i += 2; continue; }
    if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; i++; continue; }
    cell += c; i++;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

/** What the bytes say about how the file is written: read from the file, never from the generator's notes. */
function dialectOf(buf, format) {
  const bom = buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf;
  let utf8 = true;
  try { new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch { utf8 = false; }
  const text = new TextDecoder(utf8 ? 'utf-8' : 'latin1').decode(bom ? buf.subarray(3) : buf);
  const first = text.slice(0, text.indexOf('\n') < 0 ? text.length : text.indexOf('\n'));
  const eol = /\r\n/.test(text.slice(0, 4000)) ? 'CRLF' : 'LF';
  if (format === 'ndjson') return { text, bom, utf8, eol, delimiter: null, decimal: '.', trailing: false };
  const count = (ch) => first.split(ch).length - 1;
  const delimiter = count(';') > count(',') ? ';' : count('\t') > count(',') ? '\t' : ',';
  const trailing = first.replace(/\r$/, '').trimEnd().endsWith(delimiter);
  // a decimal comma shows only where the comma is not the delimiter: a cell of digits, a comma, digits
  const decimal = delimiter !== ',' && /(^|[;\t])-?\d+,\d+([;\t\r]|$)/m.test(text.slice(0, 8000)) ? ',' : '.';
  return { text, bom, utf8, eol, delimiter, decimal, trailing };
}

// ------------------------------------------------------------------------------------------------ shapes ----
const TIME = [
  [/^(\d{1,2})\/(\d{1,2})\/(\d{4}) (\d{1,2}):(\d\d):(\d\d) (AM|PM)$/, (m) => (Number(m[4]) % 12) + (m[7] === 'PM' ? 12 : 0), 'M/D/YYYY h:mm:ss AM', (m) => [m[3], m[1], m[2]]],
  [/^(\d\d)\.(\d\d)\.(\d{4}) (\d\d):(\d\d):(\d\d)$/, (m) => Number(m[4]), 'DD.MM.YYYY HH:MM:SS', (m) => [m[3], m[2], m[1]]],
  [/^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d):(\d\d)$/, (m) => Number(m[4]), 'YYYY-MM-DD HH:MM:SS', (m) => [m[1], m[2], m[3]]],
  [/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d):(\d\d)(?:\.\d+)?Z$/, (m) => Number(m[4]), 'ISO 8601, UTC', (m) => [m[1], m[2], m[3]]],
];
const DATE = /^\d{4}-\d\d-\d\d$/;
// a column whose name says it names a thing: a whole number under such a name is an id, never a quantity
const NAMES_A_THING = /(^|_)(id|no|number|member|loyalty|code|key|gtin|sku|ticket|receipt|txn|register|till|pos|store|shop|account|po|article|item|dc|crm|subscription|order|customer|invoice)(_|$)/i;
const round = (x, p = 4) => { const f = 10 ** p; return Math.round(x * f) / f; };
const quantile = (sorted, q) => { if (!sorted.length) return null; const i = (sorted.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i); return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo); };

/** One column's shape from every value of it in the file: what kind of thing it holds, and the picture of it. */
function shapeOf(name, values, decimal) {
  const n = values.length;
  const filled = values.filter((v) => v !== '');
  const blanks = n - filled.length;
  const counts = new Map();
  for (const v of filled) counts.set(v, (counts.get(v) || 0) + 1);
  const distinct = counts.size;
  const out = { name, blanks, distinct };
  if (!filled.length) return Object.assign(out, { kind: 'empty' });
  const top = (k) => [...counts.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, k).map(([v, c]) => [v, c]);

  const time = TIME.find(([re]) => filled.every((v) => re.test(v)));
  if (time) {
    const hours = new Array(24).fill(0);
    const dayCounts = new Map();
    for (const v of filled) {
      const m = time[0].exec(v);
      hours[time[1](m)]++;
      const [y, mo, d] = time[3](m);
      const day = `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      dayCounts.set(day, (dayCounts.get(day) || 0) + 1);
    }
    // the calendar days its values fall on: one or two for a day's file, years for a customer's first day. Where they
    // run over more than a week the picture is the days themselves (16 bins from the first to the last), not the hours
    const dayList = [...dayCounts.keys()].sort();
    const from = dayList[0], to = dayList[dayList.length - 1];
    const dayNo = (iso) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 86400000;
    const span = dayNo(to) - dayNo(from);
    let bins = null;
    if (span > 7) { bins = new Array(16).fill(0); for (const [day, c] of dayCounts) bins[Math.min(15, Math.floor(((dayNo(day) - dayNo(from)) / span) * 16))] += c; }
    return Object.assign(out, { kind: 'time', written: time[2], hours, first: filled[0], unique: distinct === n, from, to, days: dayList.length,
      onDays: dayList.length <= 4 ? dayList.map((d) => [d, dayCounts.get(d)]) : null, bins });
  }
  if (filled.every((v) => DATE.test(v))) {
    const sorted = [...counts.keys()].sort();
    return Object.assign(out, { kind: 'date', min: sorted[0], max: sorted[sorted.length - 1], top: distinct <= 8 ? top(8) : null });
  }
  const intRe = /^-?(0|[1-9]\d*)$/;
  const realRe = decimal === ',' ? /^-?\d+,\d+$/ : /^-?\d+\.\d+$/;
  const sciRe = /^-?\d+(\.\d+)?E[+-]?\d+$/i;
  const allInt = filled.every((v) => intRe.test(v) && v.length <= 15);
  const allNum = !allInt && filled.every((v) => intRe.test(v) || realRe.test(v));
  // a whole number that names something (a member, a line's place, a count of at most a handful of values) is drawn
  // as what it is used for: the picture of a number only where the numbers spread
  if (allInt || allNum) {
    const nums = filled.map((v) => Number(decimal === ',' ? v.replace(',', '.') : v)).sort((a, b) => a - b);
    const min = nums[0], max = nums[nums.length - 1];
    const lo = quantile(nums, 0.01), hi = quantile(nums, 0.99);
    // The picture: 16 bins from `from` to `to`, and what stands outside them said, never hidden.
    //   log     every value above zero and the largest fifty times the smallest or more: the bins are equal steps of
    //           size (3, 30, 300), from the true least to the true most; zeros, where there are any, stand apart
    //   linear  from the true least to the true most; or, where a few values lie far out (the whole span more than
    //           four times the span of the middle 98 in 100), from the 1st to the 99th hundredth, with the count
    //           below (`under`) and above (`over`): min and max are still the true ends
    const negative = nums.filter((x) => x < 0).length, zeros = nums.filter((x) => x === 0).length;
    const pos = nums.filter((x) => x > 0);
    let scale = 'linear', from = min, to = max, under = 0, over = 0, apart = 0;
    if (!negative && pos.length > 1 && pos[pos.length - 1] / pos[0] >= 50) { scale = 'log'; from = pos[0]; to = max; apart = zeros; }
    else if (hi > lo && max - min > 4 * (hi - lo)) { from = lo; to = hi; under = nums.filter((x) => x < lo).length; over = nums.filter((x) => x > hi).length; }
    const bins = new Array(16).fill(0);
    const place = scale === 'log' ? (x) => (Math.log(x) - Math.log(from)) / ((Math.log(to) - Math.log(from)) || 1) : (x) => (x - from) / ((to - from) || 1);
    for (const x of nums) {
      if (scale === 'log' && x === 0) continue;
      if (x < from || x > to) continue;
      bins[Math.max(0, Math.min(15, Math.floor(place(x) * 16)))]++;
    }
    // a whole number that names a thing (a member, an account) is no quantity: by its column's name, or nearly every
    // row its own value
    const idLike = allInt && distinct > 12 && (NAMES_A_THING.test(name) || (distinct > 0.9 * filled.length && distinct > 50));
    return Object.assign(out, {
      kind: idLike ? 'id' : distinct <= 12 && allInt ? 'count' : 'number', whole: allInt,
      min, max, median: round(quantile(nums, 0.5)), low: round(lo), high: round(hi),
      scale, from: round(from), to: round(to), bins, zeros: apart, under, over,
      top: distinct <= 12 ? top(12) : null, negative, unique: distinct === n,
    });
  }
  if (filled.some((v) => sciRe.test(v)) && filled.every((v) => sciRe.test(v) || intRe.test(v))) {
    return Object.assign(out, { kind: 'number', whole: false, scientific: true, top: top(3) });
  }
  const lens = filled.map((v) => v.length);
  const base = { minLen: Math.min(...lens), maxLen: Math.max(...lens), unique: distinct === n };
  // a few words used again and again are a code; a thing named on many rows (a café, a product) is a name; nearly every
  // row its own value is the row's own id, or free text
  if (distinct <= 40 && distinct <= Math.max(2, filled.length / 4)) {
    // values written in digits alone (an hour, "00" to "23") have an order of their own: every value in it, with its rows
    const digits = filled.every((v) => /^\d+$/.test(v));
    const ordered = digits ? [...counts.entries()].sort((a, b) => Number(a[0]) - Number(b[0]) || (a[0] < b[0] ? -1 : 1)).map(([v, c]) => [v, c]) : null;
    return Object.assign(out, base, { kind: 'code', top: top(8), ordered });
  }
  if (distinct <= 0.5 * filled.length) return Object.assign(out, base, { kind: 'name', top: top(5) });
  const pattern = filled.every((v) => /^[A-Za-z0-9._:@+-]+$/.test(v));
  return Object.assign(out, base, { kind: pattern ? 'id' : 'text', top: top(3) });
}

/** How many rows repeat a value of these columns that an earlier row has. */
function repeatsOf(cols, rows) { const seen = new Set(); let rep = 0; for (const r of rows) { const k = cols.map((c) => r[c]).join('\u0001'); if (seen.has(k)) rep++; else seen.add(k); } return rep; }

/** The fewest columns that name a row: one, then two, then three, in the file's own column order. A column with
 *  blanks, a number with decimals and a nested value never name a row; a whole number may (a line's place). */
function keyOf(header, rows, shapes) {
  const usable = header.map((h, i) => i).filter((i) => shapes[i].blanks === 0 && !['empty', 'list', 'object'].includes(shapes[i].kind) && !(shapes[i].kind === 'number' && !shapes[i].whole));
  const unique = (cols) => { const seen = new Set(); for (const r of rows) { const k = cols.map((c) => r[c]).join('\u0001'); if (seen.has(k)) return false; seen.add(k); } return true; };
  const repeats = (cols) => { const seen = new Set(); let rep = 0; for (const r of rows) { const k = cols.map((c) => r[c]).join('\u0001'); if (seen.has(k)) rep++; else seen.add(k); } return rep; };
  if (!rows.length) return null;
  for (const a of usable) if (unique([a])) return { columns: [header[a]], repeats: 0 };
  for (let x = 0; x < usable.length; x++) for (let y = x + 1; y < usable.length; y++) if (unique([usable[x], usable[y]])) return { columns: [header[usable[x]], header[usable[y]]], repeats: 0 };
  const few = usable.slice(0, 7);
  for (let x = 0; x < few.length; x++) for (let y = x + 1; y < few.length; y++) for (let z = y + 1; z < few.length; z++) if (unique([few[x], few[y], few[z]])) return { columns: [header[few[x]], header[few[y]], header[few[z]]], repeats: 0 };
  // nothing names every row: the column that comes closest, and how many rows repeat it
  let best = null;
  for (const a of usable) { const rep = repeats([a]); if (!best || rep < best.repeats) best = { columns: [header[a]], repeats: rep }; }
  return best;
}

/** A JSON object's own keys, each with its value as the line writes it (a nested value whole). */
function topLevel(line) {
  const out = [], n = line.length;
  let i = line.indexOf('{') + 1;
  const ws = () => { while (i < n && /\s/.test(line[i])) i++; };
  const str = () => { const a = i; i++; while (i < n && line[i] !== '"') { if (line[i] === '\\') i++; i++; } i++; return line.slice(a, i); };
  while (i > 0 && i < n) {
    ws();
    if (line[i] === ',') { i++; continue; }
    if (line[i] !== '"') break;
    const key = JSON.parse(str());
    ws(); if (line[i] !== ':') break;
    i++; ws();
    const a = i; let depth = 0;
    while (i < n) {
      const c = line[i];
      if (c === '"') { str(); continue; }
      if (c === '{' || c === '[') depth++;
      else if (c === '}' || c === ']') { if (!depth) break; depth--; }
      else if (c === ',' && !depth) break;
      i++;
    }
    out.push([key, line.slice(a, i).trim()]);
  }
  return out;
}
/** A first row's cell from a value as written: a text without its quotes, a number as it stands, nothing for null,
 *  and a nested value as what it holds ("{id, email}", "3 × {sku, qty, …}"). */
function cellOf(raw) {
  if (raw === undefined || raw === 'null') return '';
  if (raw[0] === '"') { try { return JSON.parse(raw); } catch { return raw; } }
  if (raw[0] === '{' || raw[0] === '[') {
    let v; try { v = JSON.parse(raw); } catch { return raw[0] === '{' ? '{…}' : '[…]'; }
    const keys = (o) => { const k = Object.keys(o || {}); return '{' + k.slice(0, 3).join(', ') + (k.length > 3 ? ', …' : '') + '}'; };
    return Array.isArray(v) ? v.length + ' × ' + keys(v[0]) : keys(v);
  }
  return raw;
}

/** A file's first lines as they are and its shape. NDJSON: one object a line, its top-level keys as the columns. */
function describe(buf, format, carried) {
  // What names a row is found once, in a source's first file with rows, and every later file is measured by it: where
  // it no longer holds, the file says so (its repeats), and names what does hold in it (instead), if anything does.
  const keyed = (header, rows, shapes) => {
    const own = keyOf(header, rows, shapes);
    if (!carried || !rows.length) return own;
    const at = carried.map((c) => header.indexOf(c));
    if (at.some((i) => i < 0)) return own ? Object.assign(own, { carried: false }) : own;      // a column of it is not in this file
    const repeats = repeatsOf(at, rows);
    const key = { columns: carried.slice(), repeats };
    if (repeats && own && !own.repeats && own.columns.join('\u0001') !== carried.join('\u0001')) key.instead = own.columns;
    return key;
  };
  const d = dialectOf(buf, format);
  const lines = d.text.split(/\r?\n/);
  const head = lines.slice(0, 9).filter((l, i) => i < 9 && (l !== '' || i === 0)).map((l) => (l.length > 400 ? l.slice(0, 400) + '…' : l));
  const dialect = { delimiter: d.delimiter, decimal: d.decimal, eol: d.eol, bom: d.bom, utf8: d.utf8, trailing: d.trailing };
  if (format === 'ndjson') {
    const objs = []; let bad = 0;
    for (const l of lines) { if (!l) continue; try { objs.push(JSON.parse(l)); } catch { bad++; } }
    const keys = []; for (const o of objs) for (const k of Object.keys(o)) if (!keys.includes(k)) keys.push(k);
    const flat = (v) => (v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v));
    const rows = objs.map((o) => keys.map((k) => flat(o[k])));
    const shapes = keys.map((k, i) => {
      const nested = objs.find((o) => o[k] !== null && typeof o[k] === 'object');
      if (nested) {
        const list = Array.isArray(nested[k]);
        const sizes = objs.map((o) => (Array.isArray(o[k]) ? o[k].length : o[k] && typeof o[k] === 'object' ? 1 : 0));
        const inner = list ? Object.keys(nested[k][0] || {}) : Object.keys(nested[k]);
        const hist = new Array(8).fill(0); for (const s of sizes) hist[Math.min(7, s)]++;
        return { name: k, kind: list ? 'list' : 'object', blanks: sizes.filter((s) => s === 0).length, distinct: null, inner, sizes: hist, total: sizes.reduce((a, b) => a + b, 0) };
      }
      return shapeOf(k, rows.map((r) => r[i]), '.');
    });
    // its first rows, each line read whole (the head above cuts a long line): a cell a key, as the line writes it
    const whole = lines.filter(Boolean).slice(0, 8);
    const first = { columns: keys, rows: whole.map((l) => { const got = new Map(topLevel(l)); return keys.map((k) => cellOf(got.get(k))); }) };
    return { head, dialect, rows: objs.length, bad, columns: shapes, key: keyed(keys, rows, shapes), first };
  }
  let recs = records(d.text, d.delimiter === ',' && / ?, /.test(lines[0]) && d.trailing ? ',' : d.delimiter);
  if (d.trailing) recs = recs.map((r) => (r.length && r[r.length - 1].trim() === '' ? r.slice(0, -1) : r));
  const trim = recs.length && recs[0].some((c) => c !== c.trim());
  if (trim) recs = recs.map((r) => r.map((c) => c.trim()));
  dialect.spaced = trim;
  const header = recs[0] || [];
  const rows = recs.slice(1).filter((r) => r.length > 1 || (r.length === 1 && r[0] !== ''));
  const ragged = rows.filter((r) => r.length !== header.length).length;
  const shapes = header.map((h, i) => shapeOf(h, rows.map((r) => (r[i] === undefined ? '' : r[i])), d.decimal));
  return { head, dialect, rows: rows.length, ragged, columns: shapes, key: keyed(header, rows, shapes) };
}

// -------------------------------------------------------------------------------------------------- words ----
// What a person at the company would call each source, and who sends it: the page's labels (three words at most).
const SAID = {
  pos_americas: { name: 'Tills, Americas', from: 'Till vendor A', group: 'tills', row: 'ticket line' },
  pos_europe: { name: 'Tills, Europe', from: 'Till vendor B', group: 'tills', row: 'receipt line' },
  pos_apac: { name: 'Tills, Asia Pacific', from: 'Till vendor C', group: 'tills', row: 'ticket line' },
  pos_hourly: { name: 'Tills by hour', from: 'Vendors’ cloud', group: 'tills', row: 'café hour' },
  web_orders: { name: 'Web orders', from: 'Online shop', group: 'orders', row: 'order' },
  wholesale_orders: { name: 'Wholesale orders', from: 'Accounts’ EDI', group: 'orders', row: 'order line' },
  erp_products: { name: 'Products', from: 'ERP', group: 'reference', row: 'product in a country' },
  wms_inventory: { name: 'Stock counts', from: 'Warehouses', group: 'reference', row: 'product at a centre' },
  crm_customers: { name: 'Customers', from: 'CRM', group: 'people', row: 'customer change' },
  fx_rates: { name: 'Exchange rates', from: 'Rate publisher', group: 'reference', row: 'publication day' },
};

/** A CSV text with a header as objects (feed_sources.csv: quoted cells, commas inside). */
function table(text) { const r = records(text.replace(/^﻿/, ''), ','); const h = r[0]; return r.slice(1).filter((x) => x.length === h.length).map((x) => Object.fromEntries(h.map((k, i) => [k, x[i]]))); }

// --------------------------------------------------------------------------------------------------- make ----
const data = dataset();
const feeds = path.join(data, 'views', 'feeds');
const deliveries = JSON.parse(fs.readFileSync(path.join(feeds, 'deliveries.json'), 'utf8'));
const loads = JSON.parse(fs.readFileSync(path.join(feeds, 'loads.json'), 'utf8'));
const about = table(fs.readFileSync(path.join(feeds, 'feed_sources.csv'), 'utf8'));
const order = Object.keys(loads.sources);
const days = [...new Set(deliveries.map((d) => d.day))].sort();
const firstDays = new Set(DAYS === Infinity ? days : days.slice(0, DAYS));

const sources = order.map((id) => {
  const a = about.find((x) => x.source === id) || {};
  const s = loads.sources[id];
  return Object.assign({ id }, SAID[id], { about: a.about || '', grain: a.grain || '', format: s.format, cadence: a.cadence || 'daily', dayIs: a.day_is || '', times: a.times || '',
    columns: s.columns.map((c) => c[0]) });
});
// every file as it arrives: [source index, day, version, file name, bytes, rows, exported, arrived, on time, why]
const files = deliveries.slice().sort((a, b) => (a.arrived_at < b.arrived_at ? -1 : a.arrived_at > b.arrived_at ? 1 : a.file < b.file ? -1 : 1))
  .map((d) => [order.indexOf(d.source), d.day, d.version, path.basename(d.file), d.bytes, d.rows, d.exported_at, d.arrived_at, d.on_time ? 1 : 0, d.why || '']);

// each source's files in the order of their days (a file sent again after its first): the first with rows says what
// names a row, and the later ones are measured by that
const perSource = {}, keyOfSource = {};
for (const d of deliveries.slice().sort((a, b) => (a.source < b.source ? -1 : a.source > b.source ? 1 : a.day < b.day ? -1 : a.day > b.day ? 1 : a.version - b.version))) {
  if (!firstDays.has(d.day)) continue;
  const buf = fs.readFileSync(path.join(feeds, d.file));
  if (createHash('sha256').update(buf).digest('hex') !== d.sha256) throw new Error(d.file + ' is not the file the list names (sha256)');
  const shape = describe(buf, loads.sources[d.source].format, keyOfSource[d.source]);
  if (!keyOfSource[d.source] && shape.key && !shape.key.repeats) keyOfSource[d.source] = shape.key.columns.slice();
  (perSource[d.source] = perSource[d.source] || {})[path.basename(d.file)] = shape;
}
// how each source writes its files, as its first file counted shows it (the folder's chips: ";" "1,5" "CRLF" "BOM")
for (const s of sources) {
  const first = Object.keys(perSource[s.id] || {}).sort()[0];
  if (first) s.dialect = perSource[s.id][first].dialect;
}

const waiting = { made: { repo: PIN.repo, commit: PIN.commit, tier: PIN.tier, seed: PIN.seed, generator: (loads.smaltset && loads.smaltset.version) || null },
  company: 'Smalt Coffee & Tea', from: days[0], to: days[days.length - 1], shapesTo: days[Math.min(DAYS, days.length) - 1], sources, files };

const banner = '// Made by scripts/make-coffee.mjs from ' + PIN.repo + ' at ' + PIN.commit.slice(0, 12) + ' (tier ' + PIN.tier + ', seed ' + PIN.seed + '). Do not edit: run the script.\n';
const outputs = { 'waiting.js': banner + 'window.COFFEE = ' + JSON.stringify(waiting) + ';\n' };
for (const id of order) outputs['files/' + id + '.js'] = banner + '(window.COFFEE_FILES = window.COFFEE_FILES || {})[' + JSON.stringify(id) + '] = ' + JSON.stringify(perSource[id] || {}) + ';\n';

let wrong = 0;
for (const [name, text] of Object.entries(outputs)) {
  const file = path.join(OUT, name);
  if (CHECK) { const now = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null; if (now !== text) { console.error('not what this makes: app/coffee/' + name); wrong++; } continue; }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}
const kb = (t) => Math.round(Buffer.byteLength(t) / 1024);
console.log(`coffee: ${sources.length} sources, ${files.length} files over ${days.length} days (${days[0]} to ${days[days.length - 1]}); shapes for ${DAYS === Infinity || DAYS >= days.length ? 'every day' : 'the first ' + DAYS + ' days'}`);
console.log(Object.entries(outputs).map(([n, t]) => `${n} ${kb(t)} KB`).join(', '));
if (CHECK) { if (wrong) process.exit(1); console.log('app/coffee/ is what this makes'); }
