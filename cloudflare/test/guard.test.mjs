/* The query guard must allow every model solution and starter query in the curriculum, and refuse abusive ones. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { guard, tableReferences } from '../src/guard.js';

const ctx = vm.createContext({}); ctx.window = ctx;
vm.runInContext(fs.readFileSync(new URL('../../sql-quest/js/content.js', import.meta.url), 'utf8'), ctx);
const all = [];
ctx.SQ.WORLDS.forEach((w) => { w.levels.forEach((l) => all.push(...l.challenges)); all.push(...w.boss.challenges); });
all.push(...ctx.SQ.TEAM_MISSIONS);

test('every model solution and starter query is allowed', () => {
  const sql = all.filter((c) => c.solution).flatMap((c) => [c.solution, c.starter].filter(Boolean));
  assert.ok(sql.length > 25);
  for (const q of sql) assert.equal(guard(q), null, q);
});

test('typical student answers are allowed', () => {
  for (const q of [
    "SELECT s.name, d.building FROM students s, departments d WHERE s.dept_id = d.id",
    "SELECT name FROM students WHERE id NOT IN (SELECT student_id FROM enrollments)",
    "SELECT s.name, c.title FROM students s JOIN enrollments e ON e.student_id = s.id LEFT JOIN courses c ON c.id = e.course_id WHERE s.city = 'Lagos'",
    "SELECT replace(name, 'a', 'A') FROM students",
    "SELECT name FROM students WHERE name LIKE '%recursive%' -- FROM a, b, c, d, e, f",
    "SELECT * FROM students WHERE city IN ('Kano','Abuja') ORDER BY name, age"
  ]) assert.equal(guard(q), null, q);
});

test('abusive queries are refused', () => {
  for (const q of [
    'WITH RECURSIVE r(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM r) SELECT n FROM r',
    'with recursive r(n) as (select 1 union all select n+1 from r where n < 1e9) select count(*) from r',
    'SELECT length(zeroblob(1000000000))',
    "SELECT printf('%.*c', 1000000000, 'x')",
    "SELECT replace(replace(replace(replace(name,'a','aa'),'a','aa'),'a','aa'),'a','aa') FROM students",
    'SELECT count(*) FROM enrollments a, enrollments b, enrollments c, enrollments d, enrollments e, enrollments f',
    'SELECT count(*) FROM students a JOIN students b JOIN students c JOIN students d JOIN students e JOIN students f',
    'SELECT count(*) FROM (SELECT * FROM students a, students b, students c), (SELECT * FROM students d, students e, students f)'
  ]) assert.notEqual(guard(q), null, q);
});

test('table references are counted correctly', () => {
  assert.equal(tableReferences('SELECT * FROM students'), 1);
  assert.equal(tableReferences('SELECT * FROM students s, departments d WHERE s.dept_id = d.id'), 2);
  assert.equal(tableReferences('SELECT s.name FROM students s JOIN enrollments e ON e.student_id = s.id JOIN courses c ON c.id = e.course_id'), 3);
  assert.equal(tableReferences("SELECT name FROM students WHERE city = 'a, b, c'"), 1);
  assert.equal(tableReferences('SELECT name, age, gpa FROM students ORDER BY gpa, name'), 1);
  assert.equal(tableReferences('SELECT name FROM students WHERE id IN (SELECT student_id FROM enrollments)'), 2);
});
