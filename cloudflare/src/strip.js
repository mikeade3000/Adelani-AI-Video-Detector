/* Removes answers from challenge content before anything is sent to a browser.
 * Used by the build script (for the public js/content.js) and by the API (for teachers' custom challenges). */
const SECRET_KEYS = ['solution', 'answer', 'accept', 'explain', 'explainWrong'];

export function stripChallenge(ch) {
  const c = JSON.parse(JSON.stringify(ch));
  SECRET_KEYS.forEach((k) => { delete c[k]; });
  c.hintCount = (ch.hints || []).length;
  delete c.hints;
  if (Array.isArray(c.items)) c.items = c.items.map((it) => ({ label: it.label }));
  return c;
}

export function publicContentJs(SQ) {
  const worlds = SQ.WORLDS.map((w) => Object.assign({}, w, {
    levels: w.levels.map((l) => Object.assign({}, l, { challenges: l.challenges.map(stripChallenge) })),
    boss: Object.assign({}, w.boss, { challenges: w.boss.challenges.map(stripChallenge) })
  }));
  return '/* SQL Quest content (Cloudflare build: answers removed) */\nwindow.SQ = window.SQ || {};\n' +
    'SQ.SANDBOX_SQL = ' + JSON.stringify(SQ.SANDBOX_SQL) + ';\n' +
    'SQ.TOPICS = ' + JSON.stringify(SQ.TOPICS) + ';\n' +
    'SQ.WORLDS = ' + JSON.stringify(worlds) + ';\n' +
    'SQ.DEFAULT_BADGES = ' + JSON.stringify(SQ.DEFAULT_BADGES) + ';\n' +
    'SQ.TEAM_MISSIONS = ' + JSON.stringify(SQ.TEAM_MISSIONS.map(stripChallenge)) + ';\n';
}
