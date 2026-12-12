// Checks the course content: unit length under 5 minutes, valid quizzes and simulations.
// Usage: node tools/validate.js
const C = require('./load-course')();
const wpm = C.settings.wordsPerMinute; let errors = 0, total = 0;
const err = (m) => { errors++; console.log('  ✗ ' + m); };
for (const m of C.modules) {
  console.log(`${m.id}  ${m.title}`);
  for (const u of m.units) {
    const w = u.slides.reduce((a, s) => a + (s.say.match(/\S+/g) || []).length, 0);
    const min = w / wpm; total += min;
    console.log(`   ${u.id}  ${String(w).padStart(4)} words  ≈ ${min.toFixed(1)} min  ${u.slides.length} slides  ${u.quiz.length} quiz Qs  ${u.title}`);
    if (min > 5) err(`${u.id} is longer than 5 minutes`);
    u.quiz.forEach((q, i) => { if (!(q.answer >= 0 && q.answer < q.options.length)) err(`${u.id} Q${i + 1} answer index invalid`); });
    if (u.quiz.length < 3) err(`${u.id} needs at least 3 quiz questions`);
  }
  const s = m.simulation;
  if (s) for (const [k, n] of Object.entries(s.nodes)) (n.choices || []).forEach((c) => { if (!s.nodes[c.next]) err(`${m.id} sim node ${k} -> missing ${c.next}`); });
}
console.log(`\nTotal teaching time ≈ ${total.toFixed(0)} minutes. ${errors ? errors + ' problem(s) found.' : 'All checks passed ✓'}`);
process.exit(errors ? 1 : 0);
