// Exports every slide's narration as avatar video scripts (CSV + JSON + one TXT per unit).
// Paste into HeyGen, Synthesia, D-ID, Colossyan etc., or use tools/heygen_generate.py.
// Usage: node tools/export-scripts.js   -> writes tools/scripts/
const fs = require('fs'), path = require('path');
const C = require('./load-course')();
const out = path.join(__dirname, 'scripts'); fs.mkdirSync(out, { recursive: true });
const rows = [['clip_id', 'module', 'unit', 'slide', 'slide_title', 'script']];
const json = [];
for (const m of C.modules) for (const u of m.units) {
  let txt = `${m.title}\nUnit: ${u.title}\n\n`;
  u.slides.forEach((s, i) => {
    const id = `${u.id}-s${i + 1}`;
    rows.push([id, m.title, u.title, i + 1, s.title || '', s.say]);
    json.push({ clip_id: id, unit: u.id, slide: i + 1, file: `videos/${id}.mp4`, script: s.say });
    txt += `--- Slide ${i + 1}: ${s.title || ''} (${id}) ---\n${s.say}\n\n`;
  });
  fs.writeFileSync(path.join(out, `${u.id}.txt`), txt);
}
const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
fs.writeFileSync(path.join(out, 'all-scripts.csv'), csv);
fs.writeFileSync(path.join(out, 'all-scripts.json'), JSON.stringify(json, null, 2));
console.log(`Exported ${json.length} clip scripts to ${out}`);
