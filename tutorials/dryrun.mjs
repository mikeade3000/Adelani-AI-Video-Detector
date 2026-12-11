/* Runs every scene's on-screen actions quickly (no narration, no video) to check that they all work.
 *   node tutorials/dryrun.mjs [student teacher admin]   — against FRESH demo data at $BASE */
import { createRequire } from 'node:module';
import { TUTORIALS } from './scenes.mjs';
import { CURSOR_SCRIPT, makeHelpers } from './helpers.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:8787/';
const roles = process.argv.slice(2).length ? process.argv.slice(2) : ['student', 'teacher', 'admin'];
const browser = await chromium.launch();
let failures = 0;
for (const role of roles) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, acceptDownloads: true });
  await ctx.addInitScript(CURSOR_SCRIPT);
  const page = await ctx.newPage(), errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  const h = makeHelpers(page, BASE);
  for (const [i, s] of TUTORIALS[role].scenes.entries()) {
    try { await s.act(h); } catch (e) { failures++; console.log(role + ' scene ' + i + ' FAILED: ' + e.message.split('\n')[0] + '\n   "' + s.say.slice(0, 70) + '…"'); }
  }
  console.log(role + ': ' + TUTORIALS[role].scenes.length + ' scenes run' + (errs.length ? ', page errors: ' + errs.join(' | ') : ', no page errors'));
  await ctx.close();
}
await browser.close();
console.log(failures ? failures + ' failing scene(s)' : 'all scenes OK');
