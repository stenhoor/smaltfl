// annotate.cjs: put numbered callouts on a screenshot, for the presenting page's picture-led passes.
//
//   node scripts/annotate.cjs IN.png OUT.png MARKS.json        (or MARKS as a JSON string)
//   const { annotate } = require('./annotate.cjs'); await annotate(input, output, spec)
//
// spec is { marks: [...], crop: [x, y, w, h], width: N, scale: S, quality: Q } or just the list of marks. Every place
// is in the INPUT picture's own pixels:
//   { n: 1, box: [x, y, w, h] }         a rounded box round a rectangle (grown by `pad`, default 6 px times scale)
//   { n: 2, x, y, r }                   a ring of radius r round a point
//   { n: 3, box: [...], side: 'tl' }    where the number's disc goes first: tl, tr, bl, br, l, r, t, b (else the
//                                       first corner where the disc stays in the picture and clear of the others)
//   { n: 4, box: [...], bracket: true } a bracket on the box's right side instead of a ring (a span, not a thing)
//   { n: null, ... }                    a ring alone, with no number (a picture with no key)
//   { n: 5, box: [...], out: 1.05 }     how far out of the ring the disc sits, in discs (0.55 unless said: the disc
//                                       straddles the ring; 1.05 clears it, for a ring whose own edge is a glyph)
//   { n: 6, box: [...], dot: true }     the number alone, beside the box and clear of it, with no ring: for a glyph
//                                       among rows too close for a ring to stand between them
// crop cuts the input first (its marks are moved with it); width shrinks the result to that many pixels wide (the
// marks shrink with it); scale is how many of the input's pixels make one pixel where the picture is SHOWN (a picture
// 2820 px wide shown 1080 px wide: 2.6), so that the ring is about 2 px and the disc 22 px as the reader sees them,
// whatever the picture's density; quality writes a JPEG when OUT ends in
// .jpg. A place that falls outside the picture after the crop is dropped, and said on stderr.
//
// One annotation colour, which is no state's colour and reads on the dark and the light pictures alike: a white ring
// with a dark edge either side, and the number dark on a white disc with a dark edge. The disc sits just outside the
// ring's corner, mostly outside it: no arrow, no leader line, nothing over what is pointed at.
const fs = require('node:fs'), path = require('node:path');

const INK = '#ffffff', EDGE = '#0b1020';

function page(spec, src, W, H) {
  const s = spec.scale || 1;
  const ring = 2.25 * s, edge = 1.25 * s, disc = 11 * s, pad0 = 6 * s;
  const out = [], taken = [];
  const inside = (c) => c.x - disc - 2 >= 0 && c.y - disc - 2 >= 0 && c.x + disc + 2 <= W && c.y + disc + 2 <= H;
  const clash = (c) => taken.some((t) => Math.hypot(t.x - c.x, t.y - c.y) < 2 * disc + 3 * s);
  // the boxes (after padding) of every mark: a disc must not land on any of them
  const boxes = spec.marks.map((m) => {
    if (m.box) { const p = m.pad === undefined ? pad0 : m.pad * s; return [m.box[0] - p, m.box[1] - p, m.box[2] + 2 * p, m.box[3] + 2 * p]; }
    return [m.x - m.r, m.y - m.r, 2 * m.r, 2 * m.r];
  });
  const onBox = (c, own) => boxes.some((b, j) => j !== own && c.x + disc > b[0] && c.x - disc < b[0] + b[2] && c.y + disc > b[1] && c.y - disc < b[1] + b[3]);
  spec.marks.forEach((m, i) => {
    const b = boxes[i], rad = m.box ? Math.min(10 * s, b[2] / 2, b[3] / 2) : b[2] / 2;
    const o = disc * (m.out === undefined ? (m.dot ? 1.2 : 0.55) : m.out);   // the disc sits on the ring's corner, pushed out a little
    const cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2;
    // A ring's places sit on its circle at 45 degrees; a box's at its corners, pulled in by its rounding.
    const diag = m.box ? rad * (1 - Math.SQRT1_2) : b[2] / 2 * (1 - Math.SQRT1_2);
    const q = o * Math.SQRT1_2;
    const at = {
      tl: { x: b[0] + diag - q, y: b[1] + diag - q }, tr: { x: b[0] + b[2] - diag + q, y: b[1] + diag - q },
      bl: { x: b[0] + diag - q, y: b[1] + b[3] - diag + q }, br: { x: b[0] + b[2] - diag + q, y: b[1] + b[3] - diag + q },
      l: { x: b[0] - o, y: cy }, r: { x: b[0] + b[2] + o, y: cy }, t: { x: cx, y: b[1] - o }, b: { x: cx, y: b[1] + b[3] + o },
    };
    const order = [m.side, 'tl', 'tr', 'bl', 'br', 'l', 'r', 't', 'b'].filter(Boolean);
    let c = order.map((n) => at[n]).find((p) => inside(p) && !clash(p) && !onBox(p, i))
      || order.map((n) => at[n]).find((p) => inside(p) && !clash(p)) || at[order[0]];
    c = { x: Math.min(W - disc - 2, Math.max(disc + 2, c.x)), y: Math.min(H - disc - 2, Math.max(disc + 2, c.y)) };
    taken.push(c);
    if (m.bracket) {
      const x = b[0] + b[2], t = 8 * s;
      const p = `M${x - t},${b[1]} h${t} v${b[3]} h${-t}`;
      out.push(`<path d="${p}" fill="none" stroke="${EDGE}" stroke-width="${ring + 2 * edge}" stroke-linejoin="round" stroke-linecap="round" opacity=".85"/><path d="${p}" fill="none" stroke="${INK}" stroke-width="${ring}" stroke-linejoin="round" stroke-linecap="round"/>`);
    } else if (m.dot) {
      // the number alone
    } else if (m.box) {
      const r = `x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" rx="${rad}"`;
      out.push(`<rect ${r} fill="none" stroke="${EDGE}" stroke-width="${ring + 2 * edge}" opacity=".85"/><rect ${r} fill="none" stroke="${INK}" stroke-width="${ring}"/>`);
    } else {
      out.push(`<circle cx="${cx}" cy="${cy}" r="${b[2] / 2}" fill="none" stroke="${EDGE}" stroke-width="${ring + 2 * edge}" opacity=".85"/><circle cx="${cx}" cy="${cy}" r="${b[2] / 2}" fill="none" stroke="${INK}" stroke-width="${ring}"/>`);
    }
    if (m.n !== null && m.n !== undefined && m.n !== '') out.push(`<circle cx="${c.x}" cy="${c.y}" r="${disc}" fill="${INK}" stroke="${EDGE}" stroke-width="${edge * 1.4}"/>` +
      `<text x="${c.x}" y="${c.y}" dy=".36em" text-anchor="middle" font-family="Geist, Inter, system-ui, sans-serif" font-weight="600" font-size="${13 * s}" fill="${EDGE}">${String(m.n).replace(/[<&]/g, '')}</text>`);
  });
  return `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:#000}svg{display:block}</style>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><image href="${src}" x="${-(spec.crop ? spec.crop[0] : 0)}" y="${-(spec.crop ? spec.crop[1] : 0)}" width="${spec.iw}" height="${spec.ih}"/>${out.join('')}</svg>`;
}

function pngSize(file) { const b = fs.readFileSync(file); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; }

async function annotate(input, output, spec, browser) {
  spec = Array.isArray(spec) ? { marks: spec } : Object.assign({ marks: [] }, spec);
  const { w: iw, h: ih } = pngSize(input);
  spec.iw = iw; spec.ih = ih;
  const crop = spec.crop ? spec.crop.map(Math.round) : [0, 0, iw, ih];
  crop[0] = Math.max(0, crop[0]); crop[1] = Math.max(0, crop[1]);
  crop[2] = Math.min(iw - crop[0], crop[2]); crop[3] = Math.min(ih - crop[1], crop[3]);
  spec.crop = crop;
  const W = crop[2], H = crop[3];
  spec.marks = (spec.marks || []).map((m) => {
    const n = Object.assign({}, m);
    if (n.box) n.box = [n.box[0] - crop[0], n.box[1] - crop[1], n.box[2], n.box[3]]; else { n.x -= crop[0]; n.y -= crop[1]; }
    return n;
  }).filter((m) => {
    const b = m.box || [m.x - m.r, m.y - m.r, 2 * m.r, 2 * m.r];
    const ok = b[0] + b[2] > 0 && b[1] + b[3] > 0 && b[0] < W && b[1] < H;
    if (!ok) console.error('annotate: mark ' + m.n + ' is outside ' + path.basename(output) + ', left out');
    return ok;
  });
  const src = 'data:image/png;base64,' + fs.readFileSync(input).toString('base64');
  const own = !browser;
  if (own) browser = await require('playwright').chromium.launch();
  try {
    const k = spec.width && spec.width < W ? spec.width / W : 1;
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: k });
    const p = await ctx.newPage();
    await p.setContent(page(spec, src, W, H), { waitUntil: 'load' });
    await p.evaluate(() => document.fonts && document.fonts.ready);
    fs.mkdirSync(path.dirname(output), { recursive: true });
    const jpg = /\.jpe?g$/i.test(output);
    await p.screenshot({ path: output, type: jpg ? 'jpeg' : 'png', quality: jpg ? (spec.quality || 82) : undefined, clip: { x: 0, y: 0, width: W, height: H } });
    await ctx.close();
  } finally { if (own) await browser.close(); }
  return output;
}

module.exports = { annotate, pngSize };

if (require.main === module) {
  const [input, output, marks] = process.argv.slice(2);
  if (!input || !output || !marks) { console.error('usage: node scripts/annotate.cjs IN.png OUT.png MARKS.json|JSON'); process.exit(2); }
  const spec = JSON.parse(fs.existsSync(marks) ? fs.readFileSync(marks, 'utf8') : marks);
  annotate(input, output, spec).then((f) => console.log(f)).catch((e) => { console.error(e); process.exit(1); });
}
