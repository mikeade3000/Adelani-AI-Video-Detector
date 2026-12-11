/* Platform Durable Object: the single source of truth for SQL Quest on Cloudflare.
 *   GET  /api/health        liveness
 *   GET  /api/state         the data the signed-in user may see
 *   POST /api/act/:name     run one action (js/actions.js — the same rules as the browser)
 *   GET  /api/export        full backup (admins only)
 * One instance ("main") holds all platform data in memory and saves every change to its SQLite storage.
 * SQL is graded by the separate grader Worker (service binding GRADER). */
import { DurableObject } from 'cloudflare:workers';
import { SQ } from './game.js';
import { Storage } from './storage.js';
import * as view from './view.js';
import { pbkdf2, randomHex, sameString, ITERATIONS } from './passwords.js';
import { guard } from './guard.js';

const COOKIE = 'sq_session';
const SESSION_DAYS = 30;
const PASSWORD_FIELDS_MAX = 200;
const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), {
  status, headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }, headers)
});
const tokenHash = (t) => SQ.sha256('sq-session:' + t);
const log = (...a) => console.log(new Date().toISOString(), ...a);
/* Secrets may arrive with stray spaces or line breaks (e.g. pasted on Windows): ignore them at both ends. */
const secretValue = (v) => (typeof v === 'string' ? v.replace(/^[\s\uFEFF]+|\s+$/g, '') : '');

export class Platform extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.env = env;
    this.storageLayer = new Storage(ctx.storage);
    this.sessions = new Map();
    this.attempts = new Map();
    this.ephemeral = {};
    this.caps = { server: true, allowReset: env.ALLOW_DEMO_RESET === 'true' };
    this.setupError = null;
    this.installSandbox();
    ctx.blockConcurrencyWhile(() => this.boot());
  }

  /* SQL runs in the separate grader Worker; the platform waits with its own time limit
   * (timers do advance while it waits). Queries the guard refuses never leave the platform. */
  installSandbox() {
    SQ.Sandbox = {
      run: (sql, opts) => {
        opts = opts || {};
        const blocked = guard(sql);
        if (blocked) return Promise.resolve({ error: blocked, blocked: true });
        const settings = SQ.Store.raw() ? SQ.Store.settings() : {};
        const limitMs = (settings.queryTimeoutMs || 2000) + 3000; /* + start-up and network */
        const msg = { setup: SQ.SANDBOX_SQL, sql: String(sql), check: opts.check || null, maxRows: opts.maxRows || 500 };
        const overTime = { error: 'Time limit exceeded. Your query ran too long and was stopped.', timeout: true };
        let timer;
        const timeout = new Promise((resolve) => { timer = setTimeout(() => resolve(overTime), limitMs); });
        const work = this.env.GRADER.fetch('https://grader.internal/run', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(msg) })
          .then((r) => {
            if (r.ok) return r.json();
            log('Grader HTTP', r.status);
            return overTime; /* e.g. the grader hit its CPU limit */
          })
          .catch((e) => { log('Grader error', String(e && e.message || e)); return overTime; });
        return Promise.race([work, timeout]).finally(() => clearTimeout(timer));
      }
    };
  }

  async boot() {
    this.storageLayer.migrate();
    const db = this.storageLayer.load();
    SQ.Store.attach(db.users.length ? db : SQ.Store.blank(), null);
    if (!db.users.length) {
      if (this.env.SEED_DEMO === 'true') {
        const pre = await this.prepare('resetPlatform', {}, null);
        SQ.Actions.seedDemo(this.ctxFor(null, pre, {}));
        log('Seeded DEMO data. Demo logins: admin/admin123, teacher/teacher123, student/student123 — not for production.');
      } else if (secretValue(this.env.ADMIN_PASSWORD).length >= 6) {
        const S = SQ.Store, salt = randomHex(16);
        const u = { id: S.uid('u'), username: this.adminUsername(), displayName: 'Administrator', role: 'admin',
          salt, passHash: await pbkdf2(secretValue(this.env.ADMIN_PASSWORD), salt), classId: null, active: true, createdAt: Date.now(), avatar: '🛡️' };
        S.raw().users.push(u); S.raw().progress[u.id] = S.newProgress();
        S.settings().showDemoAccounts = false;
        log('Created admin account "' + u.username + '".');
      } else {
        this.setupError = 'This SQL Quest server is not set up yet: add the ADMIN_PASSWORD secret (at least 6 characters) and deploy again.';
        log(this.setupError);
        return;
      }
      this.storageLayer.save(SQ.Store.raw());
    }
    await this.applyAdminReset();
    for (const s of this.storageLayer.loadSessions()) this.sessions.set(s.token_hash, { userId: s.user_id, exp: s.expires_at });
    /* boss battles in progress survive Cloudflare unloading an idle object */
    Object.assign(this.ephemeral, this.storageLayer.getMeta('battles') || {});
  }

  saveBattles() {
    const now = Date.now();
    for (const k of Object.keys(this.ephemeral)) {
      const b = this.ephemeral[k];
      if (!b || !b.start || now - b.start > ((b.limit || 600) + 120) * 1000) delete this.ephemeral[k];
    }
    try { this.storageLayer.setMeta('battles', this.ephemeral); } catch (e) { log('Could not save battles', e); }
  }

  adminUsername() { return String(this.env.ADMIN_USERNAME || 'admin').trim().toLowerCase(); }

  /* Emergency admin password reset: set the RESET_ADMIN_PASSWORD secret. When the platform next starts it sets that
   * password on the admin account (re-enabling it and making it an admin), ONCE per distinct value — so the password can
   * still be changed in the game afterwards. Delete the secret when done. */
  async applyAdminReset() {
    const pw = secretValue(this.env.RESET_ADMIN_PASSWORD);
    if (!pw) return;
    if (pw.length < 6) { log('RESET_ADMIN_PASSWORD ignored: it must have at least 6 characters.'); return; }
    const done = this.storageLayer.getMeta('admin_reset');
    if (done && done.salt && (await pbkdf2(pw, done.salt)) === done.hash) return; /* this value was already applied */
    const S = SQ.Store, username = this.adminUsername(), salt = randomHex(16), passHash = await pbkdf2(pw, salt);
    let u = S.raw().users.find((x) => x.username === username);
    if (u) Object.assign(u, { salt, passHash, role: 'admin', active: true });
    else {
      u = { id: S.uid('u'), username, displayName: 'Administrator', role: 'admin', salt, passHash, classId: null, active: true, createdAt: Date.now(), avatar: '🛡️' };
      S.raw().users.push(u); S.raw().progress[u.id] = S.newProgress();
    }
    this.storageLayer.save(S.raw());
    this.storageLayer.deleteUserSessions(u.id);
    const markSalt = randomHex(16);
    this.storageLayer.setMeta('admin_reset', { salt: markSalt, hash: await pbkdf2(pw, markSalt), at: Date.now() });
    log('Admin password reset for "' + username + '" from RESET_ADMIN_PASSWORD. Delete that secret now: npx wrangler secret delete RESET_ADMIN_PASSWORD');
  }

  /* ───────── passwords: Web Crypto is asynchronous, the shared actions are not, so hashes are prepared first ───────── */
  async prepare(name, p, userId) {
    const pool = new Map(), checks = new Map();
    const field = (v) => (typeof v === 'string' && v.length > 0 && v.length <= PASSWORD_FIELDS_MAX ? v : null);
    const addHash = async (pw, n = 1) => {
      if (!field(pw)) return;
      const list = pool.get(pw) || [];
      for (let i = 0; i < n; i++) { const salt = randomHex(16); list.push({ salt, passHash: await pbkdf2(pw, salt) }); }
      pool.set(pw, list);
    };
    const addCheck = async (u, pw) => {
      if (!u || !field(pw) || typeof u.passHash !== 'string' || u.passHash.indexOf('pbkdf2$') !== 0) return;
      const iterations = Number(u.passHash.split('$')[1]) || ITERATIONS;
      checks.set(u.salt + '\u0000' + pw, await pbkdf2(pw, u.salt, iterations));
    };
    const S = SQ.Store;
    if (name === 'login') {
      const u = S.raw().users.find((x) => x.username === String(p.username || '').trim().toLowerCase());
      if (u) { await addCheck(u, p.password); if (u.passHash.indexOf('pbkdf2$') !== 0) await addHash(p.password); }
      else if (field(p.password)) await pbkdf2(p.password, 'no-such-user'); /* same work either way */
    } else if (name === 'register' || name === 'userCreate' || name === 'userPassword') {
      await addHash(p.password);
    } else if (name === 'changePassword') {
      await addCheck(S.user(userId), p.oldPassword);
      await addHash(p.newPassword);
    } else if (name === 'resetPlatform') {
      await addHash('admin123'); await addHash('teacher123'); await addHash('student123', 10);
    }
    return { pool, checks };
  }

  ctxFor(userId, pre, effects) {
    const hash = (pw) => {
      const list = pre.pool.get(pw);
      if (!list || !list.length) throw Object.assign(new Error('Password could not be processed. Please try again.'), { status: 400, expose: true });
      return list.shift();
    };
    const verify = (u, pw) => {
      if (!u || typeof u.passHash !== 'string' || typeof pw !== 'string') return false;
      if (u.passHash.indexOf('pbkdf2$') === 0) return sameString(pre.checks.get(u.salt + '\u0000' + pw), u.passHash);
      /* hashes from a browser-only backup: accepted once, then upgraded */
      const legacy = u.passHash.indexOf('sha$') === 0 ? u.passHash : 'sha$' + u.passHash;
      if (SQ.Store.hashLocal(u.salt, pw) !== legacy) return false;
      if (pre.pool.get(pw) && pre.pool.get(pw).length) Object.assign(u, hash(pw));
      return true;
    };
    return {
      userId, hash, verify, ephemeral: this.ephemeral, caps: this.caps,
      login: (id) => { effects.login = id; }, logout: () => { effects.logout = true; },
      revoke: (id) => { (effects.revoke = effects.revoke || []).push(id); }, revokeAll: () => { effects.revokeAll = true; }
    };
  }

  /* ───────── sessions & limits ───────── */
  readCookie(req) {
    const m = (req.headers.get('Cookie') || '').split(';').map((s) => s.trim()).find((s) => s.indexOf(COOKIE + '=') === 0);
    return m ? decodeURIComponent(m.slice(COOKIE.length + 1)) : null;
  }
  sessionUser(req) {
    const t = this.readCookie(req); if (!t) return null;
    const s = this.sessions.get(tokenHash(t));
    if (!s || s.exp < Date.now()) return null;
    return s.userId;
  }
  cookie(value, maxAge) { return COOKIE + '=' + encodeURIComponent(value) + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=' + maxAge; }
  limited(key, max, windowMs) {
    const now = Date.now(), a = (this.attempts.get(key) || []).filter((t) => now - t < windowMs);
    a.push(now); this.attempts.set(key, a);
    if (this.attempts.size > 5000) for (const [k, v] of this.attempts) if (!v.some((t) => now - t < 3600e3)) this.attempts.delete(k);
    return a.length > max;
  }

  /* ───────── HTTP ───────── */
  async fetch(req) {
    const url = new URL(req.url), path = url.pathname;
    if (path === '/api/health') return json({ app: 'sqlquest', ok: !this.setupError, error: this.setupError || undefined }, this.setupError ? 503 : 200);
    if (this.setupError) return json({ error: this.setupError }, 503);
    if (path === '/api/state' && req.method === 'GET') return json({ state: view.build(this.sessionUser(req), this.caps) });
    if (path === '/api/export' && req.method === 'GET') {
      const me = SQ.Store.user(this.sessionUser(req));
      if (!me || me.role !== 'admin' || !me.active) return json({ error: 'Admins only.' }, 403);
      return json({ data: SQ.Store.raw() });
    }
    const m = path.match(/^\/api\/act\/([A-Za-z]+)$/);
    if (m && req.method === 'POST') return this.act(m[1], req);
    return json({ error: 'Not found.' }, 404);
  }

  async act(name, req) {
    if (req.headers.get('X-Requested-With') !== 'sqlquest') return json({ error: 'Forbidden.' }, 403);
    const len = Number(req.headers.get('Content-Length') || 0);
    if (len > 20 * 1024 * 1024) return json({ error: 'That upload is too large.' }, 413);
    let payload;
    try { payload = await req.json(); } catch (e) { return json({ error: 'Bad request.' }, 400); }
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) payload = {};
    const ip = req.headers.get('CF-Connecting-IP') || 'local';
    if ((name === 'login' || name === 'register') &&
      (this.limited('ip:' + ip, 30, 15 * 60e3) || (payload.username && this.limited('u:' + String(payload.username).toLowerCase(), 10, 15 * 60e3)))) {
      return json({ error: 'Too many attempts. Please wait 15 minutes and try again.' }, 429);
    }
    let userId = this.sessionUser(req);
    const currentToken = this.readCookie(req);
    const effects = {};
    let result;
    try {
      const pre = await this.prepare(name, payload, userId);
      result = await SQ.Actions.run(name, payload, this.ctxFor(userId, pre, effects));
    } catch (e) {
      const status = e.status || 500;
      if (status >= 500) log('Action error', name, e && e.stack || e);
      try { this.storageLayer.save(SQ.Store.raw()); } catch (_) { /* nothing to save */ }
      this.saveBattles();
      return json({ error: e.expose ? e.message : 'Something went wrong on the server.', state: view.build(userId, this.caps) }, status);
    }
    try {
      this.storageLayer.save(SQ.Store.raw());
      this.saveBattles();
    } catch (e) {
      log('Save failed', name, e && e.stack || e);
      return json({ error: 'Could not save your change. Please try again.' }, 500);
    }
    const headers = {};
    if (effects.revokeAll) { this.sessions.clear(); this.storageLayer.deleteAllSessions(); }
    for (const id of effects.revoke || []) { for (const [k, s] of this.sessions) if (s.userId === id) this.sessions.delete(k); this.storageLayer.deleteUserSessions(id); }
    if (effects.logout || effects.login) {
      if (currentToken) { const h = tokenHash(currentToken); this.sessions.delete(h); this.storageLayer.deleteSession(h); }
      if (!effects.login) headers['Set-Cookie'] = this.cookie('', 0);
      userId = null;
    }
    if (effects.login) {
      const token = randomHex(32), exp = Date.now() + SESSION_DAYS * 864e5, h = tokenHash(token);
      this.storageLayer.addSession(h, effects.login, exp);
      this.sessions.set(h, { userId: effects.login, exp });
      headers['Set-Cookie'] = this.cookie(token, SESSION_DAYS * 86400);
      userId = effects.login;
    }
    return json({ result, state: view.build(userId, this.caps) }, 200, headers);
  }
}
