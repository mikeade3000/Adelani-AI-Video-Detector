'use strict';
const test = require('node:test');
const assert = require('node:assert');
const P = require('../js/preprocess.js');

function page(w, h) {
  // light-grey paper with a faint dark stroke and salt noise
  const g = new Uint8ClampedArray(w * h).fill(200);
  for (let x = 5; x < w - 5; x++) g[Math.floor(h / 2) * w + x] = 120;
  for (let i = 0; i < g.length; i += 97) g[i] = 0;
  return g;
}

test('median filter removes isolated speckle but keeps the stroke', () => {
  const w = 40, h = 20;
  const g = page(w, h);
  const m = P.median(g, w, h, 1);
  assert.strictEqual(m[97], 200);
  // a 1-px line is thin; its median survives only if neighbours agree, so check stroke via a thicker one
  const g2 = new Uint8ClampedArray(w * h).fill(200);
  for (let y = 9; y <= 11; y++) for (let x = 5; x < 35; x++) g2[y * w + x] = 50;
  assert.strictEqual(P.median(g2, w, h, 1)[10 * w + 20], 50);
});

test('contrast stretch widens the grey range', () => {
  const g = new Uint8ClampedArray(1000);
  for (let i = 0; i < g.length; i++) g[i] = 100 + (i % 50);
  const s = P.contrastStretch(g, 1);
  assert.ok(Math.min(...s) < 20 && Math.max(...s) > 235);
});

test('Otsu separates ink from paper', () => {
  const g = new Uint8ClampedArray(200);
  for (let i = 0; i < 200; i++) g[i] = i < 40 ? 30 : 210;
  const t = P.otsuThreshold(g);
  assert.ok(t >= 30 && t < 210);
  const b = P.binarizeOtsu(g);
  assert.strictEqual(b[0], 0);
  assert.strictEqual(b[100], 255);
});

test('adaptive threshold copes with a lighting gradient', () => {
  const w = 120, h = 40, g = new Uint8ClampedArray(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) g[y * w + x] = 90 + x; // dark left, bright right
  for (let x = 10; x < 110; x++) for (let y = 19; y <= 21; y++) g[y * w + x] -= 60; // ink line
  const b = P.binarizeAdaptive(g, w, h, 0.12);
  assert.strictEqual(b[20 * w + 15], 0);
  assert.strictEqual(b[20 * w + 100], 0);
  assert.strictEqual(b[5 * w + 15], 255);
  assert.strictEqual(b[5 * w + 100], 255);
});

test('closing bridges a one-pixel gap in a stroke', () => {
  const w = 20, h = 9, g = new Uint8ClampedArray(w * h).fill(255);
  for (let x = 2; x < 18; x++) if (x !== 10) for (let y = 3; y <= 5; y++) g[y * w + x] = 0;
  const c = P.closeInk(g, w, h, 1);
  assert.strictEqual(c[4 * w + 10], 0);
});

test('full pipeline keeps dimensions', () => {
  const w = 50, h = 30;
  const out = P.processGray(page(w, h), w, h, { binarize: 'adaptive' });
  assert.strictEqual(out.length, w * h);
});

test('ink-only greyscale fades pale blue rules but keeps dark ink', () => {
  // paper, pale-blue rule, dark-blue ink
  const rgba = new Uint8ClampedArray([245, 243, 236, 255, 150, 180, 225, 255, 27, 42, 110, 255]);
  const g = P.inkGray(rgba, 3, 1);
  assert.ok(g[1] > 215, 'rule should be near paper: ' + g[1]);
  assert.ok(g[2] < 120, 'ink should stay dark: ' + g[2]);
});

test('horizontal rule removal keeps strokes that cross the line', () => {
  const w = 200, h = 9, g = new Uint8ClampedArray(w * h).fill(255);
  for (let x = 0; x < w; x++) g[4 * w + x] = 0;            // ruled line
  for (let y = 0; y < h; y++) g[y * w + 100] = 0;          // vertical stroke crossing it
  const out = P.removeHorizontalLines(g, w, h);
  assert.strictEqual(out[4 * w + 20], 255);
  assert.strictEqual(out[4 * w + 100], 0);
});

// ------------------------------------------------ layout, lighting, rules
function ruledPage(w, h, angleDeg, opts) {
  const o = opts || {};
  const g = new Uint8ClampedArray(w * h).fill(250);
  const a = angleDeg * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a);
  // "Text lines": dashes of ink every `pitch` pixels, rotated about the centre.
  for (let ly = -h; ly < h; ly += o.pitch || 40) {
    for (let lx = -w; lx < w; lx += 1) {
      if (((lx + 1000) % 23) > 14) continue; // gaps between "letters"
      for (let t = 0; t < 6; t++) {
        const x = Math.round(w / 2 + lx * cs - (ly + t) * sn), y = Math.round(h / 2 + lx * sn + (ly + t) * cs);
        if (x >= 0 && y >= 0 && x < w && y < h && Math.abs(lx) < w * 0.35) g[y * w + x] = 30;
      }
    }
  }
  return g;
}

test('analyseLayout finds sideways pages, tilt and line spacing', () => {
  const up = P.analyseLayout(ruledPage(600, 800, 0), 600, 800);
  assert.ok(Math.abs(up.rotate) < 1, 'upright: ' + up.rotate);
  assert.ok(Math.abs(up.pitch - 40) <= 3, 'pitch ' + up.pitch);
  const tilted = P.analyseLayout(ruledPage(600, 800, 5), 600, 800);
  assert.ok(Math.abs(tilted.skew - 5) <= 0.5, 'skew ' + tilted.skew);
  const side = P.analyseLayout(ruledPage(800, 600, 90), 800, 600);
  assert.ok(side.vertical && Math.abs(Math.abs(side.rotate) - 90) <= 1, 'sideways: ' + side.rotate);
});

test('flattenBackground evens out a shadow without losing ink', () => {
  const w = 300, h = 200, g = new Uint8ClampedArray(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) g[y * w + x] = 250 - Math.round(x / w * 120); // dark right side
  for (let x = 40; x < 260; x++) g[100 * w + x] = 20;
  const f = P.flattenBackground(g, w, h);
  assert.ok(f[50 * w + 280] > 235 && f[50 * w + 10] > 235, 'paper is white on both sides');
  assert.ok(f[100 * w + 250] < 80, 'ink stays dark');
});

test('eraseRules removes long rules but keeps strokes that cross them', () => {
  const w = 400, h = 100, g = new Uint8ClampedArray(w * h).fill(255);
  for (let x = 0; x < w; x++) { g[50 * w + x] = 180; g[51 * w + x] = 180; }   // ruled line
  for (let y = 20; y < 80; y++) g[y * w + 200] = 20;                      // a letter stroke crossing it
  for (let x = 100; x < 120; x++) g[30 * w + x] = 20;                    // a short dash (letter part)
  const out = P.eraseRules(g, w, h);
  assert.strictEqual(out[50 * w + 50], 255, 'rule erased');
  assert.ok(out[50 * w + 200] < 255, 'crossing kept');
  assert.strictEqual(out[30 * w + 110], 20, 'short marks kept');
});
