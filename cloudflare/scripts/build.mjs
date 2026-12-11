/* Builds cloudflare/public from ../sql-quest:
 *  - copies the game files (index.html, css, js, vendor)
 *  - replaces js/content.js with a copy that has every answer removed
 *  - marks index.html as served by a SQL Quest backend (window.SQ_SERVER)
 *  - adds security headers (_headers) */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { publicContentJs } from '../src/strip.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(here, '..', '..', 'sql-quest');
const OUT = path.resolve(here, '..', 'public');

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const item of ['index.html', 'css', 'js', 'vendor']) fs.cpSync(path.join(SRC, item), path.join(OUT, item), { recursive: true });

/* load the full content in a sandbox, then write the answer-free version */
const ctx = vm.createContext({});
ctx.window = ctx;
vm.runInContext(fs.readFileSync(path.join(SRC, 'js', 'content.js'), 'utf8'), ctx, { filename: 'content.js' });
const publicJs = publicContentJs(ctx.SQ);
if (/"solution"|"accept"|"bin"/.test(publicJs)) throw new Error('Answers leaked into public content.js');
fs.writeFileSync(path.join(OUT, 'js', 'content.js'), publicJs);

const tag = '<script src="js/content.js"></script>';
let html = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8');
if (!html.includes(tag)) throw new Error('index.html changed: cannot find the content.js script tag');
fs.writeFileSync(path.join(OUT, 'index.html'), html.replace(tag, '<script>window.SQ_SERVER = 1;</script>\n  ' + tag));

fs.writeFileSync(path.join(OUT, '_headers'), [
  '/*',
  '  X-Content-Type-Options: nosniff',
  '  X-Frame-Options: DENY',
  '  Referrer-Policy: same-origin',
  "  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; worker-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
  ''].join('\n'));
console.log('Built public/ (answers removed from js/content.js).');
