/*! © 2026 Michael Adelani Adewusi · Adelani Super Intelligent Agents. All rights reserved. No part or section of this application may be copied. */
/*
 * Word repair for the offline reader (Tesseract). Handwriting OCR often gets a
 * word one or two letters wrong ("clase" for "class", "queve" for "queue").
 * A word that is not a real English word, and not in the rubric, is replaced
 * by the closest word that is, when one clearly stands out. Real words are
 * never changed, so a student's wrong answer is not turned into a right one.
 *
 * Word list: SCOWL (Kevin Atkinson), sizes 10–35, American and British
 * spellings (vendor/words/en-words.txt, see LICENSE-SCOWL.txt there).
 */
(function (root) {
  'use strict';

  var tier = null; // word -> 0 (most common) .. 2 (less common)
  var loading = null;

  function setWords(text) {
    tier = new Map();
    var t = 0, rank = -1;
    String(text).split('\n').forEach(function (line) {
      if (!line) return;
      if (line.charAt(0) === '#') { rank++; t = rank; return; }
      if (!tier.has(line)) tier.set(line, t);
    });
    return tier.size;
  }

  function load(url) {
    if (tier) return Promise.resolve(tier.size);
    if (loading) return loading;
    loading = fetch(url).then(function (r) {
      if (!r.ok) throw new Error('word list HTTP ' + r.status);
      return r.text();
    }).then(setWords).catch(function (e) { loading = null; throw e; });
    return loading;
  }

  function ready() { return !!tier; }

  var LETTERS = 'abcdefghijklmnopqrstuvwxyz';

  function edits1(w) {
    var out = new Set(), i, c;
    for (i = 0; i <= w.length; i++) {
      var a = w.slice(0, i), b = w.slice(i);
      if (b) out.add(a + b.slice(1));                                   // delete
      if (b.length > 1) out.add(a + b[1] + b[0] + b.slice(2));          // transpose
      for (c = 0; c < 26; c++) {
        if (b) out.add(a + LETTERS[c] + b.slice(1));                    // replace
        out.add(a + LETTERS[c] + b);                                    // insert
      }
    }
    out.delete(w);
    return out;
  }

  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var prev = [], cur = [], i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i];
      var rowMin = i;
      for (j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (cur[j] < rowMin) rowMin = cur[j];
      }
      if (rowMin > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }

  // Letter pairs handwriting OCR commonly swaps; a fix that undoes one is more likely right.
  var CONFUSE = {};
  ['ce', 'cs', 'es', 'ao', 'eo', 'il', 'it', 'lt', 'nu', 'nr', 'uv', 'hb', 'hk', 'mn', 'ae', 'gq', 'yg', 'fl', 'ij', 'ft', 'rv', 'sz', 'ci', 'ai', 'ou', 'ns', 'vw', 'kh', 'ld', 'td']
    .forEach(function (p) { CONFUSE[p] = CONFUSE[p[1] + p[0]] = true; });

  function substitution(a, b) {
    if (a.length !== b.length) return '';
    var d = '';
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) { if (d) return ''; d = a[i] + b[i]; }
    return d;
  }

  function isKnown(w, extra) {
    if ((extra && extra.has(w)) || tier.has(w)) return true;
    // Plurals and simple endings of known words.
    var stems = [w.replace(/'s$/, ''), w.replace(/s$/, ''), w.replace(/es$/, ''), w.replace(/ed$/, ''), w.replace(/ed$/, 'e'), w.replace(/ing$/, ''), w.replace(/ing$/, 'e'), w.replace(/ly$/, '')];
    for (var i = 0; i < stems.length; i++) {
      var s = stems[i];
      if (s !== w && s.length > 2 && (tier.has(s) || (extra && extra.has(s)))) return true;
    }
    return false;
  }

  function score(word, cand, extra) {
    var s = 0;
    if (extra && extra.has(cand)) s += 2;
    if (tier.has(cand)) s += [1.5, 1, 0.4][tier.get(cand)];
    if (cand[0] === word[0]) s += 0.6;
    if (CONFUSE[substitution(word, cand)]) s += 0.5;
    if (cand.length === word.length) s += 0.2;
    return s;
  }

  /** Best replacement for one lower-case word, or '' to leave it as read. */
  function fixWord(w, extra) {
    if (w.length < 3 || isKnown(w, extra)) return '';
    var cands = [];
    edits1(w).forEach(function (c) { if ((extra && extra.has(c)) || tier.has(c)) cands.push(c); });
    if (!cands.length && w.length >= 5 && extra) {
      extra.forEach(function (c) { if (c.length >= 4 && lev(w, c, 2) <= 2) cands.push(c); });
    }
    if (!cands.length) return '';
    var ranked = cands.map(function (c) { return { c: c, s: score(w, c, extra) }; }).sort(function (a, b) { return b.s - a.s; });
    // Only when one candidate clearly stands out.
    if (ranked.length > 1 && ranked[0].s - ranked[1].s < 0.3) return '';
    return ranked[0].c;
  }

  /**
   * Repair a page of OCR text. extra: Set of lower-case words that are always
   * accepted (the rubric's vocabulary, so terms like "cout" are kept).
   * Returns {text, changes:[{from, to}]}.
   */
  function correctText(text, extra) {
    if (!tier) return { text: text, changes: [] };
    var changes = [];
    var out = String(text || '').replace(/[A-Za-z][A-Za-z']*/g, function (tok, off, all) {
      // Leave code-like tokens alone (next to brackets, dots, underscores or digits).
      var before = all[off - 1] || ' ', after = all[off + tok.length] || ' ';
      if (/[\w.\[(<>_#]/.test(before) && before !== ' ' && !/[\s"'(]/.test(before)) return tok;
      if (/[\w_\[(]/.test(after) && !/[\s]/.test(after)) return tok;
      var lower = tok.toLowerCase();
      if (tok !== lower && tok !== lower[0].toUpperCase() + lower.slice(1)) return tok; // ALLCAPS / camelCase
      var fix = fixWord(lower, extra);
      if (!fix) return tok;
      var rep = tok[0] !== lower[0] ? fix[0].toUpperCase() + fix.slice(1) : fix;
      changes.push({ from: tok, to: rep });
      return rep;
    });
    return { text: out, changes: changes };
  }

  var api = { load: load, setWords: setWords, ready: ready, correctText: correctText, fixWord: fixWord, edits1: edits1 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GraderSpell = api;
})(typeof self !== 'undefined' ? self : this);
