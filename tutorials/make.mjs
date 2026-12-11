/* Records a narrated SQL Quest video tutorial.
 *   node tutorials/make.mjs <student|teacher|admin> <out-dir>
 * Needs: a running SQL Quest with FRESH demo data at $BASE (default http://127.0.0.1:8787/), Playwright, ffmpeg,
 * and the Piper text-to-speech engine ($PIPER) with a voice model ($VOICE).
 * Produces <role>.mp4 (H.264 + AAC + soft English subtitles), <role>.srt and <role>-narration.md. */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { TUTORIALS } from './scenes.mjs';
import { CURSOR_SCRIPT, makeHelpers } from './helpers.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [role, outDir] = process.argv.slice(2);
const T = TUTORIALS[role];
if (!T || !outDir) { console.error('Usage: node make.mjs <student|teacher|admin> <out-dir>'); process.exit(1); }
const BASE = process.env.BASE || 'http://127.0.0.1:8787/';
const PIPER = process.env.PIPER, VOICE = process.env.VOICE;
const WORK = path.join(outDir, 'work-' + role);
fs.mkdirSync(WORK, { recursive: true });

/* ── 1. narration audio, one clip per scene ── */
function wavInfo(buf) {
  let p = 12, fmt = null, data = null;
  while (p < buf.length - 8) {
    const id = buf.toString('ascii', p, p + 4), size = buf.readUInt32LE(p + 4);
    if (id === 'fmt ') fmt = { channels: buf.readUInt16LE(p + 10), rate: buf.readUInt32LE(p + 12), bits: buf.readUInt16LE(p + 22) };
    if (id === 'data') { data = buf.subarray(p + 8, p + 8 + size); break; }
    p += 8 + size + (size % 2);
  }
  return { ...fmt, data, duration: data.length / (fmt.rate * fmt.channels * fmt.bits / 8) };
}
const clips = T.scenes.map((s, i) => {
  const file = path.join(WORK, 'scene-' + String(i).padStart(2, '0') + '.wav');
  if (!fs.existsSync(file)) {
    const r = spawnSync(PIPER, ['-m', VOICE, '-f', file, '--length-scale', '1.04', '--sentence-silence', '0.32'], { input: s.say });
    if (r.status !== 0) throw new Error('piper failed: ' + r.stderr);
  }
  return wavInfo(fs.readFileSync(file));
});
console.log(role + ': narration ' + clips.reduce((a, c) => a + c.duration, 0).toFixed(0) + ' s in ' + clips.length + ' scenes');

/* ── 2. screen recording, each scene paced to its narration ── */
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: WORK, size: { width: 1280, height: 720 } }, acceptDownloads: true, colorScheme: 'light' });
await ctx.addInitScript(CURSOR_SCRIPT);
const page = await ctx.newPage();
const t0 = Date.now();
const h = makeHelpers(page, BASE);
const timeline = [];
for (let i = 0; i < T.scenes.length; i++) {
  const start = (Date.now() - t0) / 1000;
  timeline.push({ start, duration: clips[i].duration, say: T.scenes[i].say });
  try { await T.scenes[i].act(h); } catch (e) { console.error('scene ' + i + ' action failed: ' + e.message.split('\n')[0]); }
  const left = start + clips[i].duration + 0.7 - (Date.now() - t0) / 1000;
  if (left > 0) await h.sleep(left * 1000);
}
await h.sleep(1200);
const total = (Date.now() - t0) / 1000;
await ctx.close();
const video = await page.video().path();
await browser.close();

/* ── 3. one audio track with each clip at its scene's start ── */
const { rate, channels, bits } = clips[0];
const bytesPerSec = rate * channels * bits / 8;
const track = Buffer.alloc(Math.ceil(total * bytesPerSec / 2) * 2);
timeline.forEach((t, i) => { const at = Math.floor(t.start * bytesPerSec / 2) * 2; clips[i].data.copy(track, at, 0, Math.min(clips[i].data.length, track.length - at)); });
const header = Buffer.alloc(44);
header.write('RIFF', 0); header.writeUInt32LE(36 + track.length, 4); header.write('WAVE', 8); header.write('fmt ', 12);
header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(channels, 22); header.writeUInt32LE(rate, 24);
header.writeUInt32LE(bytesPerSec, 28); header.writeUInt16LE(channels * bits / 8, 32); header.writeUInt16LE(bits, 34); header.write('data', 36); header.writeUInt32LE(track.length, 40);
const audio = path.join(WORK, 'narration.wav');
fs.writeFileSync(audio, Buffer.concat([header, track]));

/* ── 4. subtitles: each scene split into sentences, timed by length ── */
const stamp = (s) => { const ms = Math.round(s * 1000), hh = Math.floor(ms / 3600000), mm = Math.floor(ms / 60000) % 60, ss = Math.floor(ms / 1000) % 60;
  return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0') + ',' + String(ms % 1000).padStart(3, '0'); };
const readable = (s) => s.replace(/\bS Q L\b/g, 'SQL').replace(/\bX P\b/g, 'XP').replace(/\bE R\b/g, 'ER').replace(/\bG P A\b/g, 'GPA').replace(/\bI D\b/g, 'ID');
let srt = '', n = 0;
for (const t of timeline) {
  const parts = readable(t.say).match(/[^.!?]+[.!?]+["']?|[^.!?]+$/g).map((x) => x.trim()).filter(Boolean);
  const chars = parts.reduce((a, p) => a + p.length, 0);
  let at = t.start;
  for (const p of parts) { const d = t.duration * p.length / chars; srt += (++n) + '\n' + stamp(at) + ' --> ' + stamp(at + d) + '\n' + p + '\n\n'; at += d; }
}
fs.writeFileSync(path.join(outDir, role + '.srt'), srt);

/* ── 5. narration script for reading or re-recording ── */
let md = '# ' + T.title + ' — narration script\n\n| Time | Narration |\n|---|---|\n';
timeline.forEach((t) => { md += '| ' + stamp(t.start).slice(3, 8) + ' | ' + readable(t.say).replace(/\|/g, '/') + ' |\n'; });
fs.writeFileSync(path.join(outDir, role + '-narration.md'), md);

/* ── 6. final video ── */
const out = path.join(outDir, role + '.mp4');
const ff = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', video, '-i', audio, '-i', path.join(outDir, role + '.srt'),
  '-map', '0:v', '-map', '1:a', '-map', '2:s', '-c:v', 'libx264', '-preset', 'medium', '-crf', '24', '-pix_fmt', 'yuv420p', '-r', '25',
  '-c:a', 'aac', '-b:a', '128k', '-c:s', 'mov_text', '-metadata:s:s:0', 'language=eng', '-metadata', 'title=' + T.title, '-shortest', '-movflags', '+faststart', out]);
if (ff.status !== 0) throw new Error('ffmpeg failed: ' + ff.stderr);
console.log(role + ': wrote ' + out + ' (' + total.toFixed(0) + ' s, ' + (fs.statSync(out).size / 1e6).toFixed(1) + ' MB)');
