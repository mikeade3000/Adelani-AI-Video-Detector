// Checks lesson content: every unit under 5 minutes, valid quizzes, exam questions and simulations,
// units mapped to official topics, and every lesson file registered in index.html.
// Usage: node tools/validate.js
const fs = require('fs'), path = require('path');
const { P, SPECS, LESSONS } = require('./load-course')();
const wpm = P.settings.wordsPerMinute; let errors = 0, total = 0, units = 0;
const err = (m) => { errors++; console.log('  ✗ ' + m); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
fs.readdirSync(path.join(__dirname, '..', 'js', 'content', 'lessons')).filter((f) => f.endsWith('.js')).forEach((f) => {
  if (!html.includes('js/content/lessons/' + f)) err(`lessons/${f} is not loaded in index.html`);
});
const checkQ = (where, q, i) => {
  if (!q.q || !Array.isArray(q.options) || q.options.length < 2) err(`${where} Q${i + 1} malformed`);
  else if (!(q.answer >= 0 && q.answer < q.options.length)) err(`${where} Q${i + 1} answer index invalid`);
};
console.log(`${SPECS.length} official courses in the specification file.`);
for (const [code, L] of Object.entries(LESSONS)) {
  const spec = SPECS.find((c) => c.code === code);
  if (!spec) { err(`LESSONS['${code}'] has no matching course code`); continue; }
  console.log(`\n${code}  ${spec.title}`);
  const ids = new Set();
  for (const u of L.units) {
    units++;
    if (ids.has(u.id)) err(`duplicate unit id ${u.id}`); ids.add(u.id);
    if (!spec.topics[u.topic]) err(`${u.id} topic index ${u.topic} does not exist`);
    const w = u.slides.reduce((a, s) => a + ((s.say || '').match(/\S+/g) || []).length, 0);
    const min = w / wpm; total += min;
    console.log(`   ${u.id.padEnd(14)} T${u.topic + 1} ${String(w).padStart(4)} words ≈ ${min.toFixed(1)} min  ${u.slides.length} slides  ${u.quiz.length} Qs  ${u.title}`);
    if (min > 5) err(`${u.id} is longer than 5 minutes`);
    u.slides.forEach((s, i) => { if (!s.say) err(`${u.id} slide ${i + 1} has no narration`); });
    if (u.quiz.length < 3) err(`${u.id} needs at least 3 quiz questions`);
    u.quiz.forEach((q, i) => checkQ(u.id, q, i));
  }
  (L.exam || []).forEach((q, i) => checkQ(code + ' exam', q, i));
  const pool = L.units.reduce((a, u) => a + u.quiz.length, 0) + (L.exam || []).length;
  if (pool < P.settings.examQuestions) err(`${code} exam pool ${pool} < ${P.settings.examQuestions}`);
  const s = L.simulation;
  if (!s) err(`${code} has no case simulation`);
  else {
    if (!s.nodes[s.start]) err(`${code} sim start node missing`);
    for (const [k, n] of Object.entries(s.nodes)) (n.choices || []).forEach((c) => { if (!s.nodes[c.next]) err(`${code} sim node ${k} -> missing ${c.next}`); });
    console.log(`   simulation: “${s.title}”, ${Object.keys(s.nodes).length} nodes · exam pool ${pool} questions`);
  }
}
const live = Object.keys(LESSONS).length, teach = SPECS.filter((c) => !/^INT/.test(c.code)).length;
console.log(`\n${live}/${teach} taught courses have lessons · ${units} units · ≈ ${total.toFixed(0)} min of teaching.`);
console.log(errors ? `${errors} problem(s) found.` : 'All checks passed ✓');
process.exit(errors ? 1 : 0);
