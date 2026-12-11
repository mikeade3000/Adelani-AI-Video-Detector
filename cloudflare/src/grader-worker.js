/* SQL Quest grader — a separate Cloudflare Worker (its own script, process and CPU limit).
 * It has no public address: the main Worker reaches it through a service binding.
 * Each request runs SQL in a brand-new in-memory SQLite database (sql.js / WebAssembly).
 * If a query ever runs too long, Cloudflare stops THIS Worker's request; the platform is unaffected. */
import initSqlJs from 'sql.js/dist/sql-wasm.js';
import wasmModule from 'sql.js/dist/sql-wasm.wasm';
import { guard } from './guard.js';

const HARD_ROW_LIMIT = 200000;
let engine = null;
function sqlEngine() {
  if (!engine) {
    engine = initSqlJs({
      instantiateWasm(imports, done) {
        WebAssembly.instantiate(wasmModule, imports).then((instance) => done(instance));
        return {};
      }
    });
  }
  return engine;
}

function runAll(db, sql, cap) {
  let last = null;
  for (const stmt of db.iterateStatements(sql)) {
    try {
      const columns = stmt.getColumnNames();
      const values = [];
      let total = 0;
      while (stmt.step()) {
        if (total < cap) values.push(stmt.get());
        total++;
        if (total > HARD_ROW_LIMIT) throw new Error('Your query returned too many rows (over ' + HARD_ROW_LIMIT + ').');
      }
      if (columns.length) last = { columns, values, total };
    } finally { stmt.free(); }
  }
  return last;
}

export async function runSql(m) {
  const blocked = guard(m.sql);
  if (blocked) return { error: blocked, blocked: true };
  const SQL = await sqlEngine();
  const db = new SQL.Database();
  const out = {};
  try {
    db.exec(m.setup);
    try {
      out.result = runAll(db, String(m.sql), m.maxRows || 500);
    } catch (e) {
      out.error = String(e.message || e);
      return out;
    }
    out.changes = db.getRowsModified();
    if (m.check && m.check.length) {
      out.check = m.check.map((q) => {
        try { const r = runAll(db, q, 5000); return r ? { columns: r.columns, values: r.values } : { columns: [], values: [] }; }
        catch (e) { return { error: String(e.message || e) }; }
      });
    }
  } catch (e) {
    out.error = String(e.message || e);
  } finally {
    db.close();
  }
  return out;
}

export default {
  async fetch(request) {
    if (request.method !== 'POST') return new Response('Not found', { status: 404 });
    let m;
    try { m = await request.json(); } catch (e) { return new Response('Bad request', { status: 400 }); }
    if (!m || typeof m.setup !== 'string' || typeof m.sql !== 'string' || m.sql.length > 20000) return new Response('Bad request', { status: 400 });
    return Response.json(await runSql(m));
  }
};
