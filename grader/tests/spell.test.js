'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const S = require('../js/spell.js');
S.setWords(fs.readFileSync(path.join(__dirname, '../vendor/words/en-words.txt'), 'utf8'));
const rubric = new Set(['class', 'queue', 'stack', 'recursion', 'cout', 'endl', 'int', 'polymorphism']);

test('misread words are repaired to the clearly closest real word', () => {
  const r = S.correctText('A ctack is a clase and a queve uses recurssion', rubric);
  assert.strictEqual(r.text, 'A stack is a class and a queue uses recursion');
  assert.strictEqual(r.changes.length, 4);
});

test('real words and rubric terms are never changed, so wrong answers stay wrong', () => {
  const text = 'A stack is first in first out. cout << endl; Polymorphism means many forms.';
  assert.strictEqual(S.correctText(text, rubric).text, text);
  // "queue" written where "stack" is expected stays "queue".
  assert.strictEqual(S.correctText('the stack is a queue', rubric).text, 'the stack is a queue');
});

test('code, capitals and short tokens are left alone', () => {
  const text = 'int marks[6]; total += marks[i]; NULL ok fn(x) a.b';
  assert.strictEqual(S.correctText(text, rubric).text, text);
});

test('capitalisation is kept', () => {
  assert.strictEqual(S.correctText('Recurssion helps', rubric).text, 'Recursion helps');
});
