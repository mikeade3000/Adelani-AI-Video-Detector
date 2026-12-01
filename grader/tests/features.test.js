'use strict';
const test = require('node:test');
const assert = require('node:assert');
const G = require('../js/scoring.js');

const close = (a, b, t = 1e-9) => assert.ok(Math.abs(a - b) <= t, a + ' ≉ ' + b);

test('three-part formula S = M[w1C + w2K + w3A] with the proposed 0.30/0.30/0.40 weights', () => {
  const r = G.threePartScore({ max: 5, cos: 0.6, coverage: 0.8, accuracy: 1, w1: 0.3, w2: 0.3, w3: 0.4, step: 0.5 });
  close(r.raw, 5 * (0.3 * 0.6 + 0.3 * 0.8 + 0.4 * 1));   // 4.1
  assert.strictEqual(r.suggested, 4);
});

test('an answer that mimics the model answer but is wrong cannot score highly', () => {
  // Looks like the model answer (high C and K) but is factually wrong (A = 0.1).
  const additive = G.threePartScore({ max: 5, cos: 0.8, coverage: 1, accuracy: 0.1, w1: 0.3, w2: 0.3, w3: 0.4, step: 0.5, capInaccurate: false });
  const capped = G.threePartScore({ max: 5, cos: 0.8, coverage: 1, accuracy: 0.1, w1: 0.3, w2: 0.3, w3: 0.4, step: 0.5, capInaccurate: true });
  assert.ok(additive.suggested >= 2.5, 'plain additive formula still gives about half marks: ' + additive.suggested);
  assert.ok(capped.capped);
  assert.strictEqual(capped.suggested, 0.5); // capped at M × A
});

test('weights are normalised and missing keywords fall back to similarity', () => {
  const r = G.threePartScore({ max: 10, cos: 0.5, coverage: null, accuracy: 0.5, w1: 3, w2: 3, w3: 4, step: 0 });
  close(r.raw, 5);
  close(r.weights[0] + r.weights[1] + r.weights[2], 1);
});

const RUBRIC = 'Q1 [5] Define a computer\nModel: A computer is an electronic device.\nKeywords:\n- electronic | machine\n- input | accepts data\n';

test('rubric suggestions apply and survive a round trip through the text format', () => {
  const r0 = G.parseRubric(RUBRIC);
  let r = G.applySuggestion(r0, { question_label: 'Q1', kind: 'add_keyword_group', keywords: ['process', 'manipulates data'] });
  assert.ok(r.applied);
  r = G.applySuggestion(r.rubric, { question_label: '1', kind: 'add_alternatives', group_number: 2, keywords: ['takes data', 'Input'] });
  r = G.applySuggestion(r.rubric, { question_label: 'Q1', kind: 'set_max_mark', max_mark: 6 });
  r = G.applySuggestion(r.rubric, { question_label: 'Q1', kind: 'revise_model_answer', model_answer: 'A computer is an electronic device that accepts, processes and outputs data.\nQ2 must not become a header.' });
  const back = G.parseRubric(G.serializeRubric(r.rubric));
  assert.deepStrictEqual(back.errors, []);
  assert.strictEqual(back.questions.length, 1);
  const q = back.questions[0];
  assert.strictEqual(q.max, 6);
  assert.deepStrictEqual(q.keywordGroups, [['electronic', 'machine'], ['input', 'accepts data', 'takes data'], ['process', 'manipulates data']]);
  assert.match(q.model, /accepts, processes and outputs data/);
  const adv = G.applySuggestion(r0, { question_label: 'Q1', kind: 'general' });
  assert.strictEqual(adv.applied, false);
  assert.strictEqual(G.applySuggestion(r0, { question_label: 'Q9', kind: 'set_max_mark', max_mark: 2 }).applied, false);
});

const Q = [{ id: '1', title: 'Explain the CIA triad', model: 'Confidentiality means information is kept secret so only authorised users can access it. Integrity means data is accurate and not altered. Availability means systems are accessible when needed.' }];
const copied = 'In my view the triad protects a firm because confidentiality stops outsiders from reading payroll files and integrity stops clerks from changing the ledger without approval while availability keeps the servers running during exams.';

test('word-for-word copying between two scripts is detected, with the shared passage', () => {
  const pairs = G.findCopying([
    { script: 'a', scriptName: 'Script 01', qid: '1', text: copied },
    { script: 'b', scriptName: 'Script 02', qid: '1', text: copied.replace('In my view', 'I think') },
    { script: 'c', scriptName: 'Script 03', qid: '1', text: 'Security has three goals. Secrecy hides information, accuracy prevents tampering by hackers, and uptime keeps services available to customers at all times of the day.' }
  ], Q);
  assert.strictEqual(pairs.length, 1);
  assert.strictEqual(pairs[0].level, 'likely');
  assert.deepStrictEqual([pairs[0].a.scriptName, pairs[0].b.scriptName], ['Script 01', 'Script 02']);
  assert.ok(pairs[0].longestRun >= 25, String(pairs[0].longestRun));
  assert.match(pairs[0].passage, /confidentiality stops outsiders/);
});

test('students who both reproduce the model answer are not flagged as copying each other', () => {
  const pairs = G.findCopying([
    { script: 'a', scriptName: 'A', qid: '1', text: 'The CIA triad. ' + Q[0].model },
    { script: 'b', scriptName: 'B', qid: '1', text: 'CIA triad: ' + Q[0].model }
  ], Q);
  assert.strictEqual(pairs.length, 0);
});

test('partly copied answers are reported as possible copying', () => {
  const own = 'Firstly I believe security matters for every bank and school in the country today.';
  const pairs = G.findCopying([
    { script: 'a', scriptName: 'A', qid: '1', text: own + ' ' + copied },
    { script: 'b', scriptName: 'B', qid: '1', text: 'Honestly security is about people as much as machines and passwords. ' + copied.slice(0, 120) }
  ], Q);
  assert.strictEqual(pairs.length, 1);
  assert.strictEqual(pairs[0].level, 'possible');
});

test('very short answers are ignored', () => {
  assert.strictEqual(G.findCopying([{ script: 'a', qid: '1', text: 'Confidentiality integrity availability' }, { script: 'b', qid: '1', text: 'Confidentiality integrity availability' }], Q).length, 0);
});
