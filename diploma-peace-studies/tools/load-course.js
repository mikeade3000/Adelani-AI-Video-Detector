// Loads the programme, course specifications and all lesson files in Node (shared by the other tools).
const fs = require('fs'), path = require('path'), vm = require('vm');
module.exports = function loadProgramme() {
  const root = path.join(__dirname, '..', 'js', 'content');
  const ctx = { window: {} }; vm.createContext(ctx);
  const run = (f) => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
  run(path.join(root, 'programme.js'));
  run(path.join(root, 'courses.js'));
  const dir = path.join(root, 'lessons');
  if (fs.existsSync(dir)) fs.readdirSync(dir).filter((f) => f.endsWith('.js')).sort().forEach((f) => run(path.join(dir, f)));
  return { P: ctx.window.PROGRAMME, SPECS: ctx.window.COURSE_SPECS, LESSONS: ctx.window.LESSONS };
};
