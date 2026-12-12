// Exports every slide's narration as avatar video scripts (CSV + JSON + one TXT per unit).
// Paste into HeyGen, Synthesia, D-ID, Colossyan etc., or use tools/heygen_generate.py.
// Usage: node tools/export-scripts.js            -> all courses with lessons
//        node tools/export-scripts.js "DCR 51101" -> one course
const fs = require('fs'), path = require('path');
const { SPECS, LESSONS } = require('./load-course')();
const only = process.argv[2];
const out = path.join(__dirname, 'scripts'); fs.mkdirSync(out, { recursive: true });
const rows = [['clip_id', 'course', 'unit', 'slide', 'slide_title', 'script']];
const json = [];
for (const [code, L] of Object.entries(LESSONS)) {
  if (only && code !== only) continue;
  const spec = SPECS.find((c) => c.code === code);
  for (const u of L.units) {
    let txt = `${code} ${spec.title}\nTopic: ${spec.topics[u.topic].title}\nUnit: ${u.title}\n\n`;
    u.slides.forEach((s, i) => {
      const id = `${u.id}-s${i + 1}`;
      rows.push([id, `${code} ${spec.title}`, u.title, i + 1, s.title || '', s.say]);
      json.push({ clip_id: id, unit: u.id, slide: i + 1, file: `videos/${id}.mp4`, script: s.say });
      txt += `--- Slide ${i + 1}: ${s.title || ''} (${id}) ---\n${s.say}\n\n`;
    });
    fs.writeFileSync(path.join(out, `${u.id}.txt`), txt);
  }
}
const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
fs.writeFileSync(path.join(out, 'all-scripts.csv'), csv);
fs.writeFileSync(path.join(out, 'all-scripts.json'), JSON.stringify(json, null, 2));
console.log(`Exported ${json.length} clip scripts to ${out}`);
