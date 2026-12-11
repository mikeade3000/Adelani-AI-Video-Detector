/* Storage in the Platform Durable Object's built-in SQLite database.
 * The working data is kept in memory; after every action only the rows that changed are written,
 * inside one synchronous transaction. The tables mirror the PostgreSQL design of the Node.js server. */

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, username TEXT NOT NULL UNIQUE, role TEXT NOT NULL, class_id TEXT,
     active INTEGER NOT NULL DEFAULT 1, salt TEXT NOT NULL, pass_hash TEXT NOT NULL, created_at INTEGER, doc TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS classes (id TEXT PRIMARY KEY, teacher_id TEXT, code TEXT NOT NULL UNIQUE, name TEXT NOT NULL, doc TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS progress (user_id TEXT PRIMARY KEY, xp INTEGER NOT NULL DEFAULT 0, streak INTEGER NOT NULL DEFAULT 0,
     best_streak INTEGER NOT NULL DEFAULT 0, last_active TEXT, doc TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS submissions (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, challenge_id TEXT, world_id TEXT, level_id TEXT,
     topic TEXT, ok INTEGER NOT NULL, category TEXT, seconds INTEGER, mode TEXT, query TEXT, feedback TEXT, at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS submissions_user_idx ON submissions (user_id, at)`,
  `CREATE TABLE IF NOT EXISTS badges (id TEXT PRIMARY KEY, position INTEGER NOT NULL, doc TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS user_badges (user_id TEXT NOT NULL, badge_id TEXT NOT NULL, at INTEGER, PRIMARY KEY (user_id, badge_id))`,
  `CREATE TABLE IF NOT EXISTS assignments (id TEXT PRIMARY KEY, class_id TEXT, world_id TEXT, due TEXT, doc TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS teams (id TEXT PRIMARY KEY, class_id TEXT, name TEXT, leader_id TEXT, doc TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS reviews (id TEXT PRIMARY KEY, class_id TEXT, author_id TEXT, challenge_id TEXT, doc TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS custom_challenges (id TEXT PRIMARY KEY, level_id TEXT, author_id TEXT, published INTEGER, doc TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS custom_lessons (id TEXT PRIMARY KEY, level_id TEXT, author_id TEXT, published INTEGER, doc TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS hidden_content (challenge_id TEXT PRIMARY KEY)`,
  `CREATE TABLE IF NOT EXISTS drafts (key TEXT PRIMARY KEY, doc TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, doc TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)`
];

const J = (v) => JSON.stringify(v);
const T = (v) => (v === null || v === undefined || !isFinite(v) ? null : Math.round(Number(v)));
const B = (v) => (v ? 1 : 0);
const P = (s) => (s ? JSON.parse(s) : null);
function omit(o, keys) { const c = Object.assign({}, o); keys.forEach((k) => delete c[k]); return c; }

/* How each in-memory collection maps to a table (parents before children). */
const COLLECTIONS = [
  { name: 'users', table: 'users', key: ['id'],
    rows: (db) => db.users.map((u) => ({ id: u.id, username: u.username, role: u.role, class_id: u.classId || null, active: B(u.active !== false),
      salt: u.salt, pass_hash: u.passHash, created_at: T(u.createdAt), doc: J(omit(u, ['salt', 'passHash'])) })),
    load: (rows, db) => { db.users = rows.map((r) => Object.assign(P(r.doc), { salt: r.salt, passHash: r.pass_hash })); } },
  { name: 'classes', table: 'classes', key: ['id'],
    rows: (db) => db.classes.map((c) => ({ id: c.id, teacher_id: c.teacherId || null, code: c.code, name: c.name, doc: J(c) })),
    load: (rows, db) => { db.classes = rows.map((r) => P(r.doc)); } },
  { name: 'progress', table: 'progress', key: ['user_id'],
    rows: (db) => Object.keys(db.progress).filter((id) => db.users.some((u) => u.id === id)).map((id) => {
      const p = db.progress[id];
      return { user_id: id, xp: T(p.xp) || 0, streak: p.streak || 0, best_streak: p.bestStreak || 0, last_active: p.lastActive || null, doc: J(p) };
    }),
    load: (rows, db) => { db.progress = {}; rows.forEach((r) => { db.progress[r.user_id] = P(r.doc); }); } },
  { name: 'submissions', table: 'submissions', key: ['id'], immutable: true, order: 'at',
    rows: (db) => db.submissions.map((s) => ({ id: s.id, user_id: s.userId, challenge_id: s.challengeId || null, world_id: s.worldId || null,
      level_id: s.levelId || null, topic: s.topic || null, ok: B(s.ok), category: s.category || null, seconds: T(s.seconds),
      mode: s.mode || null, query: s.query || null, feedback: s.feedback || null, at: T(s.at) || Date.now() })),
    load: (rows, db) => { db.submissions = rows.map((r) => ({ id: r.id, userId: r.user_id, challengeId: r.challenge_id, worldId: r.world_id, levelId: r.level_id,
      topic: r.topic, ok: !!r.ok, category: r.category, seconds: r.seconds, mode: r.mode, query: r.query, feedback: r.feedback, at: r.at })); } },
  { name: 'badges', table: 'badges', key: ['id'], order: 'position',
    rows: (db) => db.badges.map((b, i) => ({ id: b.id, position: i, doc: J(b) })),
    load: (rows, db) => { db.badges = rows.map((r) => P(r.doc)); } },
  { name: 'userBadges', table: 'user_badges', key: ['user_id', 'badge_id'],
    rows: (db) => db.userBadges.map((x) => ({ user_id: x.userId, badge_id: x.badgeId, at: T(x.at) })),
    load: (rows, db) => { db.userBadges = rows.map((r) => ({ userId: r.user_id, badgeId: r.badge_id, at: r.at })); } },
  { name: 'assignments', table: 'assignments', key: ['id'],
    rows: (db) => db.assignments.map((a) => ({ id: a.id, class_id: a.classId, world_id: a.worldId, due: a.due, doc: J(a) })),
    load: (rows, db) => { db.assignments = rows.map((r) => P(r.doc)); } },
  { name: 'teams', table: 'teams', key: ['id'],
    rows: (db) => db.teams.map((t) => ({ id: t.id, class_id: t.classId, name: t.name, leader_id: t.leaderId || null, doc: J(t) })),
    load: (rows, db) => { db.teams = rows.map((r) => P(r.doc)); } },
  { name: 'reviews', table: 'reviews', key: ['id'],
    rows: (db) => db.reviews.map((r) => ({ id: r.id, class_id: r.classId, author_id: r.authorId, challenge_id: r.challengeId, doc: J(r) })),
    load: (rows, db) => { db.reviews = rows.map((r) => P(r.doc)); } },
  { name: 'customChallenges', table: 'custom_challenges', key: ['id'],
    rows: (db) => db.customChallenges.map((c) => ({ id: c.id, level_id: c.levelId, author_id: c.authorId, published: B(c.published !== false), doc: J(c) })),
    load: (rows, db) => { db.customChallenges = rows.map((r) => P(r.doc)); } },
  { name: 'customLessons', table: 'custom_lessons', key: ['id'],
    rows: (db) => db.customLessons.map((c) => ({ id: c.id, level_id: c.levelId, author_id: c.authorId, published: B(c.published !== false), doc: J(c) })),
    load: (rows, db) => { db.customLessons = rows.map((r) => P(r.doc)); } },
  { name: 'hidden', table: 'hidden_content', key: ['challenge_id'],
    rows: (db) => Object.keys(db.hidden).filter((k) => db.hidden[k]).map((k) => ({ challenge_id: k })),
    load: (rows, db) => { db.hidden = {}; rows.forEach((r) => { db.hidden[r.challenge_id] = true; }); } },
  { name: 'drafts', table: 'drafts', key: ['key'],
    rows: (db) => Object.keys(db.drafts).map((k) => ({ key: k, doc: J(db.drafts[k]) })),
    load: (rows, db) => { db.drafts = {}; rows.forEach((r) => { db.drafts[r.key] = P(r.doc); }); } },
  { name: 'settings', table: 'settings', key: ['key'],
    rows: (db) => [{ key: 'main', doc: J(db.settings) }],
    load: (rows, db) => { const r = rows.find((x) => x.key === 'main'); db.settings = r ? P(r.doc) : {}; } }
];

const keyOf = (c, row) => c.key.map((k) => row[k]).join('\u0001');

export class Storage {
  constructor(storage) {
    this.storage = storage;
    this.sql = storage.sql;
    this.snapshot = {};
  }
  migrate() { for (const s of SCHEMA) this.sql.exec(s); }

  load() {
    const db = { version: 1 };
    for (const c of COLLECTIONS) {
      const rows = this.sql.exec('SELECT * FROM ' + c.table + (c.order ? ' ORDER BY ' + c.order : '')).toArray();
      c.load(rows, db);
      const snap = new Map();
      for (const row of c.rows(db)) snap.set(keyOf(c, row), c.immutable ? true : J(row));
      this.snapshot[c.name] = snap;
    }
    return db;
  }

  /* Write every row that changed since the last save, in one transaction. */
  save(db) {
    const changes = [];
    for (const c of COLLECTIONS) {
      const prev = this.snapshot[c.name] || new Map(), next = new Map(), upserts = [];
      for (const row of c.rows(db)) {
        const k = keyOf(c, row), j = c.immutable ? true : J(row);
        next.set(k, j);
        if (!prev.has(k) || (!c.immutable && prev.get(k) !== j)) upserts.push(row);
      }
      const deletes = [];
      for (const k of prev.keys()) if (!next.has(k)) deletes.push(k);
      if (upserts.length || deletes.length) changes.push({ c, upserts, deletes, next });
    }
    if (!changes.length) return 0;
    this.storage.transactionSync(() => {
      for (const ch of changes.slice().reverse()) {
        for (const k of ch.deletes) {
          this.sql.exec('DELETE FROM ' + ch.c.table + ' WHERE ' + ch.c.key.map((col) => col + ' = ?').join(' AND '), ...k.split('\u0001'));
        }
      }
      for (const ch of changes) {
        if (!ch.upserts.length) continue;
        const cols = Object.keys(ch.upserts[0]), keys = ch.c.key, updates = cols.filter((col) => keys.indexOf(col) < 0);
        const stmt = 'INSERT INTO ' + ch.c.table + ' (' + cols.join(',') + ') VALUES (' + cols.map(() => '?').join(',') + ') ON CONFLICT (' + keys.join(',') + ') ' +
          (updates.length && !ch.c.immutable ? 'DO UPDATE SET ' + updates.map((col) => col + ' = excluded.' + col).join(', ') : 'DO NOTHING');
        for (const row of ch.upserts) this.sql.exec(stmt, ...cols.map((col) => row[col]));
      }
    });
    changes.forEach((ch) => { this.snapshot[ch.c.name] = ch.next; });
    return changes.reduce((n, ch) => n + ch.upserts.length + ch.deletes.length, 0);
  }

  /* sessions */
  loadSessions() {
    this.sql.exec('DELETE FROM sessions WHERE expires_at < ?', Date.now());
    return this.sql.exec('SELECT * FROM sessions').toArray();
  }
  addSession(hash, userId, exp) { this.sql.exec('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)', hash, userId, exp); }
  deleteSession(hash) { this.sql.exec('DELETE FROM sessions WHERE token_hash = ?', hash); }
  deleteUserSessions(userId) { this.sql.exec('DELETE FROM sessions WHERE user_id = ?', userId); }
  deleteAllSessions() { this.sql.exec('DELETE FROM sessions'); }

  /* small internal records (e.g. which admin reset was applied) */
  getMeta(key) { const r = this.sql.exec('SELECT value FROM meta WHERE key = ?', key).toArray()[0]; return r ? JSON.parse(r.value) : null; }
  setMeta(key, value) { this.sql.exec('INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value', key, JSON.stringify(value)); }
}
