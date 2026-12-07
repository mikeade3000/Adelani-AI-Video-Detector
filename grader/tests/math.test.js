'use strict';
const test = require('node:test');
const assert = require('node:assert');
const G = require('../js/scoring.js');

const RUBRIC = `Q1 [5] Find the mean and standard deviation of 2, 4, 4, 4, 5, 5, 7, 9
Type: calculation
Model: Mean = 40/8 = 5. Squared deviations sum to 32, variance = 32/8 = 4, so sd = 2.
Final answer: mean = 5; sd = 2
Tolerance: 0.01
Steps:
- [1] Sums the data and divides by n to get the mean
- [1] Finds the squared deviations from the mean
- [1] Divides by n to get the variance
Q2 (3 marks) Solve 3x + 7 = 22
Model: 3x = 15 so x = 5
Final answer: x = 5
Steps:
- 1 mark: subtracts 7 from both sides
Q3 [4] Explain what a p-value means
Model: The probability of a result at least as extreme as observed if the null hypothesis is true.
Keywords:
- probability
- null hypothesis
`;

test('calculation questions: steps, final answers, tolerance and answer marks', () => {
  const r = G.parseRubric(RUBRIC);
  assert.deepStrictEqual(r.errors, []);
  const [q1, q2, q3] = r.questions;
  assert.strictEqual(q1.type, 'calculation');
  assert.strictEqual(q1.steps.length, 3);
  assert.strictEqual(q1.stepsTotal, 3);
  assert.strictEqual(q1.answerMarks, 2);
  assert.deepStrictEqual(q1.answers.map(a => [a.label, a.value]), [['mean', 5], ['sd', 2]]);
  assert.deepStrictEqual(q1.tolerance, { rel: 0, abs: 0.01 });
  assert.strictEqual(q2.type, 'calculation'); // "Final answer" alone marks it as a calculation
  assert.strictEqual(q2.steps[0].marks, 1);
  assert.strictEqual(q2.answerMarks, 2);
  assert.strictEqual(q3.type, 'prose');
});

test('steps adding up to more than the maximum are an error', () => {
  const r = G.parseRubric('Q1 [2] x\nModel: y\nFinal answer: 4\nSteps:\n- [2] a\n- [1] b\n');
  assert.ok(r.errors.some(e => /add up to more than the maximum/.test(e)));
});

test('numbers in the forms students write', () => {
  const cases = { '3/4': 0.75, '\\frac{3}{4}': 0.75, '45%': 45, '−2.5': -2.5, '1,200': 1200, '1.2×10^{-3}': 0.0012, '1.2x10^-3': 0.0012, '1.2e-3': 0.0012, '.5': 0.5, '$5$': 5 };
  for (const [t, v] of Object.entries(cases)) assert.ok(Math.abs(G.parseNumber(t) - v) < 1e-12, t + ' -> ' + G.parseNumber(t));
  assert.ok(isNaN(G.parseNumber('x')));
});

test('tolerances: absolute, relative, decimal places, significant figures, default', () => {
  assert.ok(G.numbersMatch(2.004, 2, G.parseTolerance('0.01')));
  assert.ok(!G.numbersMatch(2.02, 2, G.parseTolerance('0.01')));
  assert.ok(G.numbersMatch(101, 100, G.parseTolerance('1%')));
  assert.ok(!G.numbersMatch(3.15, 3.14159, G.parseTolerance('2 dp')));
  assert.ok(G.numbersMatch(3.14, 3.14159, G.parseTolerance('2 dp')));
  assert.ok(G.numbersMatch(1.41, 1.414, G.parseTolerance('3 sf')));
  assert.ok(G.numbersMatch(5.02, 5, G.parseTolerance('')));   // default 0.5%
  assert.ok(!G.numbersMatch(5.1, 5, G.parseTolerance('')));
  assert.ok(G.numbersMatch(0.45, 45, G.parseTolerance(''), true)); // 45% written as 0.45
});

test('independent final-answer check from the student working', () => {
  const q = G.parseRubric(RUBRIC).questions[0];
  const good = 'mean = (2+4+4+4+5+5+7+9)/8 = 40/8 = 5\nsum of squared deviations = 32\nvariance = 32/8 = 4\nsd = \\sqrt{4} = 2';
  const c = G.checkFinalAnswers(q, good);
  assert.strictEqual(c.correct, 2, JSON.stringify(c.details));
  const slip = 'mean = 40/8 = 5\nvariance = 32/8 = 3\nsd = \\sqrt{3} = 1.73';
  const c2 = G.checkFinalAnswers(q, slip);
  assert.deepStrictEqual(c2.details.map(d => d.ok), [true, false]);
  assert.strictEqual(c2.details[1].found, '1.73');
});

test('the agents\' extracted final answers are preferred when given', () => {
  const q = G.parseRubric(RUBRIC).questions[1];
  assert.strictEqual(G.checkFinalAnswers(q, 'working is messy', [{ label: 'x', value_text: '5' }]).correct, 1);
  assert.strictEqual(G.checkFinalAnswers(q, 'x = 5', [{ label: 'x', value_text: '29/3' }]).correct, 0);
});

test('calculation fields survive a round trip through the text format', () => {
  const r = G.parseRubric(RUBRIC);
  const back = G.parseRubric(G.serializeRubric(r));
  assert.deepStrictEqual(back.errors, []);
  assert.strictEqual(back.questions[0].type, 'calculation');
  assert.strictEqual(back.questions[0].finalAnswer, 'mean = 5; sd = 2');
  assert.strictEqual(back.questions[0].toleranceText, '0.01');
  assert.deepStrictEqual(back.questions[0].steps, r.questions[0].steps);
  assert.strictEqual(back.questions[2].type, 'prose');
});

test('accuracy marks (A1, A2) listed as steps count as final-answer marks', () => {
  const r = G.parseRubric('Q1 [5] Mean and sd\nType: calculation\nModel: m\nFinal answer: mean = 5; sd = 2\nSteps:\n- [1] M1: adds and divides\n- [1] M1: squared deviations\n- [1] M1: variance\n- [1] A1: mean = 5\n- [1] A1: sd = 2\n');
  const q = r.questions[0];
  assert.strictEqual(q.steps.length, 3);
  assert.strictEqual(q.stepsTotal, 3);
  assert.strictEqual(q.answerMarks, 2);
});
