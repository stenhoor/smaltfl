// A contact sheet of a video: one frame every few seconds, four across, each with its time above it. A walkthrough is
// read from its sheet before anyone watches it: is the caption there, is the ring on the right thing, does a step stall.
//   node sheet.cjs IN.mp4 OUT.png [everySeconds=3] [tileWidth=640] [across=4]
// vxkit.cjs writes <name>-sheet.png with it. Needs ffmpeg and ffprobe.
'use strict';
const fs = require('node:fs'), path = require('node:path'), { execFileSync } = require('node:child_process');
const FONTS = ['/usr/share/fonts/opentype/inter/Inter-SemiBold.otf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
  '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf', '/System/Library/Fonts/Supplemental/Arial Bold.ttf', '/Library/Fonts/Arial.ttf'];

function sheet(mp4, png, every = 3, tile = 640, across = 4) {
  every = +every || 3; tile = Math.round(+tile || 640); across = Math.round(+across || 4);
  const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=avg_frame_rate:format=duration', '-of', 'json', mp4], { encoding: 'utf8' }));
  const [a, b] = probe.streams[0].avg_frame_rate.split('/').map(Number), fps = b ? a / b : 30, seconds = +probe.format.duration;
  const frames = Math.floor(Math.max(0, seconds - 1 / fps) / every + 1e-6) + 1, rows = Math.ceil(frames / across);
  // The time is drawn on a strip above each frame, so it covers nothing in it. ffmpeg wants the text's colons escaped
  // twice over: once for the filter's options, once more for the time format.
  const font = FONTS.find((f) => fs.existsSync(f));
  const tenths = every % 1 ? `.%{eif\\:mod(floor(t*10+0.01),10)\\:d}` : '';       // tenths of a second, where frames are closer than a second
  const stamp = `drawtext=${font ? `fontfile='${font}':` : ''}text='%{pts\\:gmtime\\:0\\:%M\\\\\\:%S}${tenths}':x=6:y=8:fontsize=15:fontcolor=0x151922`;
  const vf = [`select='isnan(prev_selected_t)+gte(t-prev_selected_t,${every - 0.0005})'`, `scale=${tile}:-2:flags=lanczos`, 'pad=iw:ih+30:0:30:color=white', stamp,
    `tile=${across}x${rows}:padding=10:margin=10:color=white`].join(',');
  fs.mkdirSync(path.dirname(path.resolve(png)), { recursive: true });
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', mp4, '-vf', vf, '-frames:v', '1', '-update', '1', png], { stdio: ['ignore', 'ignore', 'inherit'] });
  return { png, frames, rows, across, every, seconds: +seconds.toFixed(1) };
}

if (require.main === module) {
  const [mp4, png, every, tile, across] = process.argv.slice(2);
  if (!mp4 || !png) { console.error('usage: node sheet.cjs IN.mp4 OUT.png [everySeconds=3] [tileWidth=640] [across=4]'); process.exit(2); }
  const r = sheet(mp4, png, every, tile, across);
  console.log(`${r.png}: ${r.frames} frames, one every ${r.every} s, ${r.across} across, ${r.rows} rows, ${r.seconds} s of video`);
}
module.exports = { sheet };
