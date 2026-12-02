#!/usr/bin/env node
// cb.cjs: the colour-blind check of the night look's themes.
//
//   node process/looks/night/cb.cjs                       test the simulation, then print each theme's distances
//   node process/looks/night/cb.cjs --images IN OUT       also write, for every PNG in IN, IN's picture as seen with
//                                                         deuteranopia and with protanopia (OUT/<name>-deut.png, -prot.png)
//
// The simulation is palettes.cjs's: Machado, Oliveira and Fernandes (2009), "A physiologically-based model for
// simulation of color vision deficiency", severity 1.0, applied in linear sRGB, with the matrices as the Python package
// colorspacious 1.1.2 publishes them (cvd.py, machado_et_al_2009_matrices[...][100]; its sRGB1+CVD space applies them in
// sRGB1-linear). It is tested first against what colorspacious itself gives for the same colours (TESTS below, made with
// cspace_convert(rgb / 255, {"name": "sRGB1+CVD", "cvd_type": ..., "severity": 100}, "sRGB1"), rounded to 8 bits): every
// channel must agree within one step of 8 bits, or nothing else is printed.
//
// For each theme, standard and high, dark and light: the OKLab distance (x100) between green ("as usual") and each of
// rose, amber, the data ink (strong, on the window and on the panel) and "where you are", in normal vision and in each
// simulation. 15 is the floor for the data ink and "where you are" (decisions section 6); a NEUTRAL data ink (Walnut's
// parchment grey, Pewter's steel: ruling 21 of the second round) is told from the green by lightness and by shape, so
// in a simulation its floor is rule.neutralStep units of OKLab lightness (printed as "dL"). The states' own distances are
// printed for the record: their hues are fixed in every theme, and where two collapse the page's glyphs and words carry
// the difference.
//
// The pictures are transformed in Chromium (playwright, installed globally): each pixel's sRGB taken to linear, the
// matrix applied, back to sRGB, so they show exactly what the numbers measure.
'use strict';
const fs = require('node:fs'), path = require('node:path');
const P = require('./palettes.cjs');

const TESTS = [
  // [type, input sRGB, colorspacious 1.1.2's output]
  ['deuteranopia', [255, 134, 181], [182, 181, 178]], ['deuteranopia', [103, 211, 145], [195, 186, 149]],
  ['deuteranopia', [232, 184, 102], [215, 196, 104]], ['deuteranopia', [92, 189, 232], [147, 172, 231]], ['deuteranopia', [255, 0, 0], [163, 144, 0]],
  ['protanopia', [255, 134, 181], [151, 159, 183]], ['protanopia', [103, 211, 145], [211, 197, 141]],
  ['protanopia', [232, 184, 102], [203, 185, 95]], ['protanopia', [92, 189, 232], [167, 186, 234]], ['protanopia', [255, 0, 0], [109, 95, 0]],
];

function selfTest() {
  let worst = 0;
  const rows = TESTS.map(([type, inp, want]) => {
    const got = P.simulate(inp, P.CVD[type]), d = Math.max(...got.map((v, i) => Math.abs(v - want[i])));
    worst = Math.max(worst, d);
    return `  ${type.padEnd(13)} ${P.hexOf(inp)} -> ${P.hexOf(got)} (colorspacious ${P.hexOf(want)}, ${d} step${d === 1 ? '' : 's'} off)`;
  });
  console.log('The simulation against colorspacious 1.1.2:\n' + rows.join('\n'));
  console.log(worst <= 1 ? 'passed: every channel within one 8-bit step\n' : 'FAILED\n');
  return worst <= 1;
}

function distances() {
  const out = [];
  for (const theme of P.spec.themes) for (const [th, high] of [[theme, false], [P.highOf(theme), true]]) for (const s of ['dark', 'light']) {
    const p = th[s], ok = P.rgb(p.ok);
    // a neutral data ink (Walnut's, Pewter's: ruling 21) is held from the green by lightness in the simulations
    // (palettes.cjs greenApart, rule.neutralStep): its lightness step is printed after its distance, as "dL"
    const neutral = P.lchOf(p.data)[1] < P.spec.rule.neutral;
    const cells = Object.entries(P.VISION).map(([v, fn]) => {
      const g = fn(ok), d = (c) => P.dE(fn(c), g).toFixed(0);
      const L = (c) => P.lchOf(P.hexOf(fn(c)))[0], dl = (c) => (Math.abs(L(c) - L(ok)) * 100).toFixed(0);
      const onW = P.over(P.rgb(p.data), p.dataA[1], P.rgb(p.bg)), onP = P.over(P.rgb(p.data), p.dataA[1], P.rgb(p.panel));
      const step = neutral && v !== 'normal' ? ` dL ${dl(onW)}/${dl(onP)}` : '';
      return `${v.slice(0, 4)} rose ${d(P.rgb(p.bad))} amber ${d(P.rgb(p.warn))} data ${d(onW)}/${d(onP)}${step} here ${d(P.rgb(p.hereMark))}`;
    });
    out.push(`${(theme.name + (high ? ' high' : '')).padEnd(15)} ${s.padEnd(5)}  ${cells.join('  |  ')}`);
  }
  console.log('OKLab distance (x100) from the green of "as usual" (data: on the window / on the panel):\n' + out.join('\n'));
}

async function images(inDir, outDir) {
  const { chromium } = require('playwright');
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const f of fs.readdirSync(inDir).filter((x) => x.endsWith('.png'))) {
    const data = fs.readFileSync(path.join(inDir, f)).toString('base64');
    for (const [tag, m] of [['deut', P.CVD.deuteranopia], ['prot', P.CVD.protanopia]]) {
      const url = await page.evaluate(async ({ data, m }) => {
        const img = new Image(); img.src = 'data:image/png;base64,' + data; await img.decode();
        const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
        const x = c.getContext('2d'); x.drawImage(img, 0, 0);
        const d = x.getImageData(0, 0, c.width, c.height), px = d.data;
        const lin = new Float32Array(256); for (let i = 0; i < 256; i++) { const v = i / 255; lin[i] = v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }
        const enc = (v) => { v = Math.min(1, Math.max(0, v)); return Math.round((v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055) * 255); };
        for (let i = 0; i < px.length; i += 4) {
          const r = lin[px[i]], g = lin[px[i + 1]], b = lin[px[i + 2]];
          px[i] = enc(m[0][0] * r + m[0][1] * g + m[0][2] * b); px[i + 1] = enc(m[1][0] * r + m[1][1] * g + m[1][2] * b); px[i + 2] = enc(m[2][0] * r + m[2][1] * g + m[2][2] * b);
        }
        x.putImageData(d, 0, 0);
        return c.toDataURL('image/png');
      }, { data, m });
      fs.writeFileSync(path.join(outDir, f.replace(/\.png$/, `-${tag}.png`)), Buffer.from(url.split(',')[1], 'base64'));
    }
    console.log('simulated', f);
  }
  await browser.close();
}

(async function main() {
  const args = process.argv.slice(2);
  if (!selfTest()) { process.exitCode = 1; return; }
  distances();
  const i = args.indexOf('--images');
  if (i >= 0) await images(path.resolve(args[i + 1]), path.resolve(args[i + 2]));
})();
