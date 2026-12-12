// Loads the course content files in Node (shared by the other tools).
const fs = require('fs'), path = require('path'), vm = require('vm');
module.exports = function loadCourse() {
  const root = path.join(__dirname, '..', 'js', 'content');
  const ctx = { window: {} }; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'course.js'), 'utf8'), ctx);
  ctx.COURSE = ctx.window.COURSE;
  for (let i = 1; fs.existsSync(path.join(root, `m${i}.js`)); i++) vm.runInContext(fs.readFileSync(path.join(root, `m${i}.js`), 'utf8'), ctx);
  return ctx.COURSE;
};
