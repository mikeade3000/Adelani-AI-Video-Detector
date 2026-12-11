/* Query guard for the Cloudflare grader, checked BEFORE any SQL runs.
 * sql.js cannot be interrupted part-way through a query, so queries that could run for a very long time
 * are refused up front. None of the challenges needs any of these. (The grader also runs as a separate
 * Worker with its own CPU limit, so anything that slips through cannot affect the platform.) */
export const MAX_TABLE_REFERENCES = 5;
export const MAX_GROWTH_CALLS = 3;

/* Remove comments and the contents of quoted strings/identifiers. */
function strip(sql) {
  return String(sql).replace(/--[^\n]*/g, ' ').replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/'(?:[^']|'')*'/g, "''").replace(/"(?:[^"]|"")*"/g, '""').replace(/`[^`]*`/g, '``').replace(/\[[^\]]*\]/g, '[]');
}

/* Count tables/subqueries a query reads from: every FROM item and every JOIN. */
export function tableReferences(sql) {
  const s = strip(sql).toUpperCase();
  const tokens = s.match(/[A-Z_][A-Z0-9_]*|[(),;]/g) || [];
  const ENDS = new Set(['WHERE', 'GROUP', 'ORDER', 'LIMIT', 'HAVING', 'UNION', 'EXCEPT', 'INTERSECT', 'WINDOW', 'ON', 'USING', 'SET', 'RETURNING', 'VALUES', 'SELECT']);
  let count = 0, depth = 0;
  const open = []; /* depths of FROM clauses still being read */
  for (const t of tokens) {
    if (t === '(') { depth++; continue; }
    if (t === ')') { depth--; while (open.length && open[open.length - 1] > depth) open.pop(); continue; }
    if (t === ';') { open.length = 0; depth = 0; continue; }
    const inFrom = open.length && open[open.length - 1] === depth;
    if (t === 'FROM') { count++; open.push(depth); continue; }
    if (t === 'JOIN') { count++; continue; }
    if (t === ',' && inFrom) { count++; continue; }
    if (inFrom && ENDS.has(t)) open.pop();
  }
  return count;
}

/* Returns an error message for a query that must not run, or null. */
export function guard(sql) {
  const s = strip(sql).toUpperCase();
  if (/\bRECURSIVE\b/.test(s)) return 'Recursive queries (WITH RECURSIVE) are not allowed in the sandbox.';
  const banned = s.match(/\b(ZEROBLOB|RANDOMBLOB|PRINTF|FORMAT)\s*\(/);
  if (banned) return 'The function ' + banned[1] + '() is not allowed in the sandbox.';
  const growth = (s.match(/\b(REPLACE|HEX|QUOTE)\s*\(/g) || []).length;
  if (growth > MAX_GROWTH_CALLS) return 'Too many REPLACE/HEX/QUOTE calls in one query (at most ' + MAX_GROWTH_CALLS + ').';
  const refs = tableReferences(sql);
  if (refs > MAX_TABLE_REFERENCES) return 'Too many tables in one query: ' + refs + ' table references (at most ' + MAX_TABLE_REFERENCES + ').';
  return null;
}
