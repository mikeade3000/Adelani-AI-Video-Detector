'use strict';
const test = require('node:test');
const assert = require('node:assert');
const G = require('../js/scoring.js');

const q = (id, max) => `Q${id} [${max}] t\nModel: m\nKeywords:\n- k\n`;
const PAPER = 'Answer any: 2\n' + [q('1a', 6), q('1b', 4), q('2', 10), q('3a', 5), q('3b', 5)].join('');

test('"Answer any" is read and sub-parts are grouped under their main question', () => {
  const r = G.parseRubric(PAPER);
  assert.deepStrictEqual(r.errors, []);
  assert.strictEqual(r.answerAny, 2);
  assert.deepStrictEqual(r.groups.map(g => [g.number, g.ids, g.max]), [['1', ['1a', '1b'], 10], ['2', ['2'], 10], ['3', ['3a', '3b'], 10]]);
  assert.strictEqual(G.parseRubric('Candidates answer any five questions\n' + PAPER.split('\n').slice(1).join('\n')).answerAny, 0); // 5 >= 3 questions: ignored
  assert.strictEqual(G.parseRubric('Best of: two\n' + PAPER.split('\n').slice(1).join('\n')).answerAny, 2);
});

test('only the best N questions count, out of the N highest-value questions', () => {
  const r = G.parseRubric(PAPER);
  const t = G.bestOfTotal(r, { '1a': 5, '1b': 3, '2': 4, '3a': 4, '3b': 5 });
  assert.strictEqual(t.total, 17);
  assert.strictEqual(t.max, 20);
  assert.deepStrictEqual(t.counted, ['1', '3']);
  assert.deepStrictEqual(t.dropped, ['2']);
  // A script that answered only one question gets just that one.
  assert.strictEqual(G.bestOfTotal(r, { '2': 7 }).total, 7);
  assert.strictEqual(G.bestOfTotal(r, {}).max, 20);
});

test('without the rule every question counts', () => {
  const r = G.parseRubric(PAPER.replace('Answer any: 2\n', ''));
  assert.strictEqual(r.answerAny, 0);
  const t = G.bestOfTotal(r, { '1a': 5, '2': 4 });
  assert.strictEqual(t.total, 9);
  assert.strictEqual(t.max, 30);
  assert.deepStrictEqual(t.dropped, []);
});

test('a rule as large as the paper is ignored with a warning, and the rule survives a round trip', () => {
  const r = G.parseRubric(PAPER.replace('any: 2', 'any: 3'));
  assert.strictEqual(r.answerAny, 0);
  assert.ok(r.warnings.some(w => /ignored/.test(w)));
  const back = G.parseRubric(G.serializeRubric(G.parseRubric(PAPER), '# header'));
  assert.strictEqual(back.answerAny, 2);
  assert.deepStrictEqual(back.errors, []);
});
