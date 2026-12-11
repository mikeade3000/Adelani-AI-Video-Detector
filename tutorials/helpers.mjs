/* Browser helpers for the tutorial recorder: a visible mouse pointer, highlights, human-paced typing. */
export const CURSOR_SCRIPT = `
(() => {
  const add = () => {
    if (document.getElementById('__tut_cursor') || !document.body) return;
    const c = document.createElement('div');
    c.id = '__tut_cursor';
    c.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24"><path d="M3 2l7 19 2.6-7.4L20 11z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    c.style.cssText = 'position:fixed;left:640px;top:360px;z-index:2147483647;pointer-events:none;transition:left .55s ease,top .55s ease;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))';
    document.body.appendChild(c);
    const r = document.createElement('div');
    r.id = '__tut_ripple';
    r.style.cssText = 'position:fixed;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;border:3px solid #e8930c;z-index:2147483646;pointer-events:none;opacity:0;transform:scale(.3);transition:opacity .35s, transform .35s';
    document.body.appendChild(r);
  };
  window.__tutMove = (x, y) => { add(); const c = document.getElementById('__tut_cursor'); c.style.left = x + 'px'; c.style.top = y + 'px'; };
  window.__tutClick = (x, y) => { add(); const r = document.getElementById('__tut_ripple'); r.style.transition = 'none'; r.style.left = x + 'px'; r.style.top = y + 'px'; r.style.opacity = '1'; r.style.transform = 'scale(.3)';
    requestAnimationFrame(() => { r.style.transition = 'opacity .45s, transform .45s'; r.style.opacity = '0'; r.style.transform = 'scale(1.4)'; }); };
  window.__tutHighlight = (el) => { if (!el) return; const o = el.style.outline, oo = el.style.outlineOffset, b = el.style.boxShadow;
    el.style.outline = '3px solid #e8930c'; el.style.outlineOffset = '3px'; el.style.boxShadow = '0 0 0 6px rgba(232,147,12,.25)';
    setTimeout(() => { el.style.outline = o; el.style.outlineOffset = oo; el.style.boxShadow = b; }, 1600); };
  document.addEventListener('DOMContentLoaded', add);
})();`;

export function makeHelpers(page, base) {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const loc = (s) => (typeof s === 'string' ? page.locator(s).first() : s);
  async function point(s, opts = {}) {
    const l = loc(s);
    await l.waitFor({ state: 'visible', timeout: 15000 });
    await l.scrollIntoViewIfNeeded();
    await sleep(250);
    const box = await l.boundingBox();
    if (!box) return null;
    const x = box.x + Math.min(box.width / 2, opts.dx || box.width / 2), y = box.y + box.height / 2;
    await page.evaluate(([x, y]) => window.__tutMove && window.__tutMove(x, y), [x, y]);
    await l.evaluate((el) => window.__tutHighlight && window.__tutHighlight(el));
    await sleep(opts.hold || 750);
    return { x, y };
  }
  return {
    page, sleep,
    async go(hash, wait = 1100) { await page.goto(base + hash); await sleep(wait); },
    point,
    async click(s, opts = {}) {
      const p = await point(s, opts);
      if (p) await page.evaluate(([x, y]) => window.__tutClick && window.__tutClick(x, y), [p.x, p.y]);
      await loc(s).click();
      await sleep(opts.after || 700);
    },
    async type(s, text, opts = {}) {
      await this.click(s, { after: 150 });
      if (opts.clear !== false) await loc(s).fill('');
      await loc(s).pressSequentially(text, { delay: opts.delay || 38 });
      await sleep(opts.after || 400);
    },
    async select(s, value) { await point(s); await loc(s).selectOption(value); await sleep(500); },
    async scroll(s, block = 'start') { await loc(s).evaluate((el, block) => el.scrollIntoView({ behavior: 'smooth', block }), block); await sleep(900); },
    async top() { await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' })); await sleep(700); },
    async login(u, p, fast) {
      /* make sure nobody is signed in: open the app, log out, then reload on the login page */
      await page.goto(base + '#/login'); await sleep(700);
      await page.evaluate(() => window.SQ && SQ.Backend && SQ.Backend.act('logout').catch(() => {}));
      await page.goto(base + '?t=' + Date.now() + '#/login'); await sleep(900);
      if (fast) { await loc('#u').fill(u); await loc('#p').fill(p); await loc('#auth-form button.primary').click(); await sleep(1200); return; }
      await this.type('#u', u); await this.type('#p', p, { delay: 60 });
      await this.click('#auth-form button.primary', { after: 1400 });
    },
    async card(title, subtitle, part) {
      await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>
        body{margin:0;height:100vh;display:grid;place-items:center;background:linear-gradient(120deg,#5b4bdb,#9b4bdb 60%,#d14b9d);font-family:'Segoe UI',system-ui,sans-serif;color:#fff}
        .b{text-align:center;max-width:980px;padding:0 40px}.l{width:84px;height:84px;border-radius:22px;background:rgba(255,255,255,.18);display:grid;place-items:center;font-size:44px;margin:0 auto 22px}
        h1{font-size:54px;margin:0 0 14px;letter-spacing:-.5px}p{font-size:24px;opacity:.92;margin:0}.p{display:inline-block;margin-bottom:18px;padding:6px 16px;border-radius:999px;background:rgba(255,255,255,.2);font-size:18px;font-weight:600}
      </style></head><body><div class="b"><div class="l">🗄️</div>${part ? '<div class="p">' + part + '</div>' : ''}<h1>${title}</h1><p>${subtitle || ''}</p></div></body></html>`);
      await sleep(400);
    }
  };
}
