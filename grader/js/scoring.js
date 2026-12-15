/*! © 2026 Michael Adelani Adewusi · Adelani Super Intelligent Agents. All rights reserved. No part or section of this application may be copied. */
/*
 * Rubric parsing, text normalisation and the scoring model (manuscript §3.4).
 *
 *   S_i = M_i × [ w · cos(a_i, m_i) + (1 − w) · k_i ]
 *
 * cos  – cosine similarity of bag-of-words term-frequency vectors
 * k_i  – keyword coverage: share of rubric keyword groups matched, where a
 *        word matches when its normalised Levenshtein similarity ≥ θ
 * Scores are rounded to the nearest step (half mark by default). Responses
 * with cos < τ and no matched keyword group are flagged as off-topic.
 *
 * Pure functions only, so the module runs unchanged in the browser and Node.
 */
(function (root) {
  'use strict';

  var DEFAULTS = {
    w: 0.5,            // weight of overall similarity
    theta: 0.8,        // Levenshtein similarity threshold for a keyword match
    tau: 0.1,          // off-topic cosine threshold
    step: 0.5,         // rounding step in marks (0 = no rounding)
    removeStopwords: true,
    stem: true
  };

  var DEFAULT_SUBSTITUTIONS = [
    'stere => store', 'tbe => the', 'tlie => the', 'teh => the', 'aud => and',
    'wlth => with', 'whicb => which', 'informaten => information',
    'infomation => information', 'informaton => information',
    'securty => security', 'scurity => security', 'acess => access',
    'pasword => password', 'passward => password', 'netwerk => network',
    'sistem => system', 'systen => system', 'dala => data', 'cornputer => computer',
    'comuter => computer', 'rnalware => malware', 'encyption => encryption'
  ].join('\n');

  var STOPWORDS = {};
  ('a an and are as at be been being but by can could did do does doing for from had has have having he her hers him his how i if in into is it its itself just me more most my no nor not of off on once only or other our ours out over own same she should so some such than that the their theirs them then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours also may might must shall etc ie eg')
    .split(' ').forEach(function (w) { STOPWORDS[w] = true; });

  // ---------------------------------------------------------------- rubric

  var Q_HEADER = /^\s*(?:q|qn|ques|question)\s*\.?\s*([0-9]+[a-z]?)\s*(?:\[\s*([0-9]+(?:\.[0-9]+)?)\s*(?:marks?)?\s*\]|\(\s*([0-9]+(?:\.[0-9]+)?)\s*(?:marks?)?\s*\))?\s*[:.\-–]?\s*(.*)$/i;
  var DIRECTIVE = /^\s*(model|model answer|worked solution|answer|keywords?|key words?|max|marks?|title|type|final answers?|tolerance|units?|steps?|method marks?)\s*:\s*(.*)$/i;

  function splitGroup(s) {
    return s.split('|').map(function (x) { return x.trim(); }).filter(Boolean);
  }

  // ------------------------------------------------ calculation questions

  // A method step: "- [2] Uses the formula n(n-1)/2" (marks in [ ] or ( ), or "2 marks:").
  function addStep(q, line) {
    var t = String(line).replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '');
    var m = t.match(/^\s*[\[(]\s*(\d+(?:\.\d+)?)\s*(?:marks?|m)?\s*[\])]\s*(.*)$/i) || t.match(/^\s*(\d+(?:\.\d+)?)\s*marks?\s*[:\-–]\s*(.*)$/i);
    if (m) q.steps.push({ marks: parseFloat(m[1]), text: m[2].trim() });
    else if (t.trim()) q.steps.push({ marks: 1, text: t.trim() });
  }

  // "1%" relative; "0.01" or "±0.01" absolute; "2 dp" = ±0.005; "3 sf" relative. Default 0.5%.
  function parseTolerance(text) {
    var t = String(text || '').toLowerCase().replace(/[±+]/g, '').trim();
    var m;
    if (!t) return { rel: 0.005, abs: 1e-9 };
    if ((m = t.match(/^(\d+(?:\.\d+)?)\s*%/))) return { rel: parseFloat(m[1]) / 100, abs: 1e-9 };
    if ((m = t.match(/^(\d+)\s*(?:dp|d\.p\.|decimal)/))) return { rel: 0, abs: 0.5 * Math.pow(10, -parseInt(m[1], 10)) + 1e-12 };
    if ((m = t.match(/^(\d+)\s*(?:sf|s\.f\.|significant)/))) return { rel: 0.5 * Math.pow(10, 1 - parseInt(m[1], 10)), abs: 1e-12 };
    if ((m = t.match(/^(\d*\.?\d+(?:e-?\d+)?)/))) return { rel: 0, abs: parseFloat(m[1]) };
    return { rel: 0.005, abs: 1e-9 };
  }

  /** Read a number written by a student or in LaTeX: 3/4, \frac{3}{4}, 45%, −2.5, 1,200, 1.2×10^{-3}, 1.2e-3. */
  function parseNumber(str) {
    var t = String(str || '').replace(/[−–]/g, '-').replace(/\\left|\\right|\\,|\\!|\;|\s+/g, '')
      .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)').replace(/\\(?:times|cdot)/g, '×')
      .replace(/\$/g, '');
    var m;
    if ((m = t.match(/^\(?(-?\d+(?:\.\d+)?)\)?\/\(?(\d+(?:\.\d+)?)\)?$/))) { var d = parseFloat(m[2]); return d ? parseFloat(m[1]) / d : NaN; }
    if ((m = t.match(/^(-?\d+(?:\.\d+)?)(?:[×x*]10\^\{?(-?\d+)\}?|e(-?\d+))$/i))) return parseFloat(m[1]) * Math.pow(10, parseInt(m[2] || m[3], 10));
    if ((m = t.match(/^(-?\d{1,3}(?:,\d{3})+(?:\.\d+)?|-?\d*\.?\d+)(%?)$/))) return parseFloat(m[1].replace(/,/g, ''));
    return NaN;
  }

  /** "mean = 5; sd = 2" -> [{label:'mean', value:5, text:'5'}, ...] */
  function parseExpectedAnswers(text) {
    return String(text || '').split(';').map(function (part) {
      part = part.trim();
      if (!part) return null;
      var m = part.match(/^(.*?)\s*[=:≈]\s*([^=:≈]+)$/);
      var label = m ? m[1].trim() : '';
      var valText = (m ? m[2] : part).trim();
      var unitless = valText.replace(/\s*[a-zA-Zµ°£$₦%]+[a-zA-Z0-9\/^²³]*\s*$/, function (u) { return /%/.test(u) ? '%' : ''; }).trim();
      return { label: label, text: valText, value: parseNumber(unitless), percent: /%/.test(valText) };
    }).filter(function (x) { return x && isFinite(x.value); });
  }

  function numbersMatch(found, expected, tol, percent) {
    var t = tol || { rel: 0.005, abs: 1e-9 };
    var close = function (a) { return Math.abs(a - expected) <= Math.max(t.abs, t.rel * Math.abs(expected)); };
    if (close(found)) return true;
    // 45% written as 0.45 (or the other way round) counts as the same answer.
    return !!percent && (close(found * 100) || close(found / 100));
  }

  /** Numbers that appear in the final part of a student's working (after the last "=" signs, "answer", "therefore"...). */
  function extractFinalNumbers(text) {
    var lines = String(text || '').split(/\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    var tail = lines.slice(-4);
    var marked = lines.filter(function (l) { return /\b(ans(wer)?|therefore|hence|thus|final)\b|∴|\\therefore|\\boxed/i.test(l); });
    var cands = [];
    marked.concat(tail).forEach(function (l, i) {
      var after = l.split(/=|≈|\\approx/).pop();
      var toks = after.match(/-?\\frac\{[^{}]+\}\{[^{}]+\}|-?\d[\d,]*(?:\.\d+)?(?:\s*(?:\/|×|x|\\times)\s*(?:10\^\{?-?\d+\}?|\d+(?:\.\d+)?))?(?:e-?\d+)?%?|-?\.\d+%?/g) || [];
      toks.forEach(function (tok) { var v = parseNumber(tok); if (isFinite(v)) cands.push({ value: v, text: tok, line: l, priority: i < marked.length ? 0 : 1 }); });
    });
    return cands;
  }

  /**
   * Independent final-answer check for a calculation question. Uses the agents'
   * extracted final answers when given (values: [{label, value_text}]) and falls
   * back to scanning the end of the student's working.
   */
  function checkFinalAnswers(q, studentText, extracted) {
    var exp = q.answers || [];
    if (!exp.length) return { available: false, details: [], correct: 0, total: 0 };
    var fromAgents = (extracted || []).map(function (e) { return { label: e.label || '', value: parseNumber(e.value_text !== undefined ? e.value_text : e.value), text: String(e.value_text !== undefined ? e.value_text : e.value) }; })
      .filter(function (e) { return isFinite(e.value); });
    var fromText = extractFinalNumbers(studentText);
    var details = exp.map(function (e, i) {
      var pool = fromAgents.length ? fromAgents : fromText;
      // Prefer a candidate with the same label, then the same position, then any.
      var lab = e.label.toLowerCase();
      var labelled = lab ? pool.filter(function (c) { return (c.label || c.line || '').toLowerCase().indexOf(lab) >= 0; }) : [];
      var ordered = labelled.concat(fromAgents.length && pool[i] ? [pool[i]] : [], pool);
      var hit = ordered.filter(function (c) { return numbersMatch(c.value, e.value, q.tolerance, e.percent); })[0];
      var shown = hit || labelled[0] || (fromAgents.length ? pool[i] : pool[pool.length - 1]) || null;
      return { label: e.label, expected: e.text, found: shown ? shown.text : '', ok: !!hit };
    });
    var correct = details.filter(function (d) { return d.ok; }).length;
    return { available: true, details: details, correct: correct, total: details.length, source: fromAgents.length ? 'agents' : 'text' };
  }

  // "Answer any 5" / "Best of: 5" / "Count best 5" (before the first question).
  var ANSWER_ANY = /^\s*(?:candidates\s+)?(?:answer\s+any|best\s+of|count\s+(?:the\s+)?best)\s*:?\s*(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\b/i;
  var NUMBER_WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };

  /** Main question number of an id: "5b" -> "5", "12" -> "12". */
  function mainNumber(id) { var m = String(id).match(/^\d+/); return m ? m[0] : String(id); }

  /** Group sub-parts (1a, 1b, 1c) under their main question (1), in rubric order. */
  function questionGroups(questions) {
    var groups = [];
    var byNum = {};
    (questions || []).forEach(function (q) {
      var n = mainNumber(q.id);
      if (!byNum[n]) { byNum[n] = { number: n, label: 'Q' + n, ids: [], max: 0 }; groups.push(byNum[n]); }
      byNum[n].ids.push(q.id);
      byNum[n].max += +q.max || 0;
    });
    return groups;
  }

  /**
   * Total a script under the rubric's "Answer any N" rule: the N main questions
   * with the highest marks count. marks: {questionId: mark}. Without the rule,
   * every question counts. Returns {total, max, counted:[numbers], dropped:[numbers], perGroup}.
   */
  function bestOfTotal(rubric, marks) {
    var groups = rubric.groups || questionGroups(rubric.questions);
    var per = groups.map(function (g, i) {
      var got = g.ids.reduce(function (t, id) { return t + (+marks[id] || 0); }, 0);
      return { number: g.number, label: g.label, mark: got, max: g.max, order: i };
    });
    var n = rubric.answerAny;
    if (!n || n >= per.length) {
      return { total: per.reduce(function (t, p) { return t + p.mark; }, 0), max: per.reduce(function (t, p) { return t + p.max; }, 0),
        counted: per.map(function (p) { return p.number; }), dropped: [], perGroup: per };
    }
    var ranked = per.slice().sort(function (a, b) { return b.mark - a.mark || b.max - a.max || a.order - b.order; });
    var keep = ranked.slice(0, n);
    var keepSet = {};
    keep.forEach(function (p) { keepSet[p.number] = true; });
    var maxima = per.map(function (p) { return p.max; }).sort(function (a, b) { return b - a; }).slice(0, n);
    return {
      total: keep.reduce(function (t, p) { return t + p.mark; }, 0),
      max: maxima.reduce(function (t, m) { return t + m; }, 0),
      counted: per.filter(function (p) { return keepSet[p.number]; }).map(function (p) { return p.number; }),
      dropped: per.filter(function (p) { return !keepSet[p.number]; }).map(function (p) { return p.number; }),
      perGroup: per
    };
  }

  function parseRubric(text) {
    var questions = [];
    var errors = [];
    var warnings = [];
    var q = null;
    var answerAny = 0;
    var mode = null; // 'model' | 'keywords'
    var lines = String(text || '').replace(/\r\n?/g, '\n').split('\n');

    function finish() {
      if (!q) return;
      q.model = q.model.trim();
      if (!q.max || !(q.max > 0)) errors.push(q.label + ': maximum mark is missing (write e.g. "Q1 [5]" or "Max: 5").');
      if (!q.model) errors.push(q.label + ': model answer is missing (add a "Model:" line' + (q.type === 'calculation' ? ' with the worked solution' : '') + ').');
      if (q.type === 'calculation') {
        // Accuracy marks (A1, A2 …) belong to the final answer, not to the method.
        var accuracy = q.steps.filter(function (st) { return /^\s*(?:A\d+\b|A\s*marks?\b|accuracy\b)/i.test(st.text); });
        if (accuracy.length) {
          q.steps = q.steps.filter(function (st) { return accuracy.indexOf(st) < 0; });
          q.accuracySteps = accuracy;
        }
        q.stepsTotal = q.steps.reduce(function (t, x) { return t + x.marks; }, 0);
        q.answerMarks = Math.round((q.max - q.stepsTotal) * 100) / 100;
        if (q.answerMarks < 0) errors.push(q.label + ': the step marks (' + q.stepsTotal + ') add up to more than the maximum (' + q.max + ').');
        if (!q.answers.length) warnings.push(q.label + ': no "Final answer:" — the final answer will be judged by the agents only, without the independent check.');
        if (!q.steps.length) warnings.push(q.label + ': no "Steps:" — all ' + q.max + ' marks go to the final answer; add method steps to give method marks.');
      } else if (!q.keywordGroups.length) warnings.push(q.label + ': no keyword groups — the score will use similarity only.');
      questions.push(q);
    }

    lines.forEach(function (raw, idx) {
      var line = raw.replace(/\s+$/, '');
      if (/^\s*(#|\/\/)/.test(line)) return;
      var h = line.match(Q_HEADER);
      // A header must start the line with Q/Question and a number; avoid matching prose.
      if (h && /^\s*(q|qn|ques|question)\s*\.?\s*[0-9]/i.test(line)) {
        finish();
        q = {
          id: h[1].toLowerCase(),
          label: 'Q' + h[1].toLowerCase(),
          max: h[2] ? parseFloat(h[2]) : (h[3] ? parseFloat(h[3]) : 0),
          title: (h[4] || '').trim(),
          model: '',
          keywordGroups: [],
          type: 'prose',
          finalAnswer: '',
          answers: [],
          tolerance: parseTolerance(''),
          toleranceText: '',
          units: '',
          steps: []
        };
        mode = null;
        if (questions.some(function (x) { return x.id === q.id; })) errors.push('Line ' + (idx + 1) + ': question ' + q.label + ' is defined twice.');
        return;
      }
      if (!q) {
        var anyM = line.match(ANSWER_ANY);
        if (anyM) {
          var n = NUMBER_WORDS[anyM[1].toLowerCase()] || parseInt(anyM[1], 10);
          if (n > 0) answerAny = n; else errors.push('Line ' + (idx + 1) + ': "Answer any" needs a number of questions of 1 or more.');
          return;
        }
        if (line.trim()) warnings.push('Line ' + (idx + 1) + ' ignored (it comes before the first question header).');
        return;
      }
      var d = line.match(DIRECTIVE);
      if (d) {
        var key = d[1].toLowerCase();
        var val = d[2].trim();
        if (key === 'max' || key === 'mark' || key === 'marks') {
          q.max = parseFloat(val);
          mode = null;
        } else if (key === 'title') {
          q.title = val;
          mode = null;
        } else if (key === 'type') {
          q.type = /calc|math|stat|numer|formula|comput/i.test(val) ? 'calculation' : 'prose';
          mode = null;
        } else if (key.indexOf('final answer') === 0) {
          q.type = 'calculation';
          q.finalAnswer = val;
          q.answers = parseExpectedAnswers(val);
          mode = null;
        } else if (key === 'tolerance') {
          q.toleranceText = val;
          q.tolerance = parseTolerance(val);
          mode = null;
        } else if (key === 'unit' || key === 'units') {
          q.units = val;
          mode = null;
        } else if (key === 'step' || key === 'steps' || key.indexOf('method') === 0) {
          q.type = 'calculation';
          mode = 'steps';
          if (val) addStep(q, val);
        } else if (key.indexOf('key') === 0) {
          mode = 'keywords';
          if (val) val.split(';').forEach(function (g) { g = splitGroup(g); if (g.length) q.keywordGroups.push(g); });
        } else {
          mode = 'model';
          if (val) q.model += val + '\n';
        }
        return;
      }
      if (mode === 'steps') {
        if (line.trim()) addStep(q, line);
      } else if (mode === 'keywords') {
        var m = line.match(/^\s*(?:[-*•]|\d+[.)])?\s*(.*)$/);
        var g = splitGroup(m ? m[1] : line);
        if (g.length) q.keywordGroups.push(g);
      } else if (mode === 'model') {
        q.model += line + '\n';
      } else if (line.trim()) {
        warnings.push('Line ' + (idx + 1) + ' ignored (expected "Model:", "Keywords:", "Steps:", "Final answer:" or "Max:").');
      }
    });
    finish();
    if (!questions.length) errors.push('No questions found. Start each question with a header such as "Q1 [5]".');
    var groups = questionGroups(questions);
    if (answerAny && answerAny >= groups.length) {
      warnings.push('"Answer any ' + answerAny + '" is ignored: the rubric has only ' + groups.length + ' question' + (groups.length === 1 ? '' : 's') + ', so every question counts.');
      answerAny = 0;
    }
    if (answerAny) {
      var maxima = groups.map(function (g) { return g.max; });
      if (maxima.some(function (m) { return Math.abs(m - maxima[0]) > 1e-9; }))
        warnings.push('"Answer any ' + answerAny + '": the questions are not all worth the same, so the total out of which a script is marked is the ' + answerAny + ' highest-value questions.');
    }
    return { questions: questions, errors: errors, warnings: warnings, answerAny: answerAny, groups: groups };
  }

  // --------------------------------------------------------- normalisation

  function parseSubstitutions(text) {
    var map = Object.create(null);
    String(text || '').split(/\n/).forEach(function (line) {
      var m = line.match(/^\s*([^=#]+?)\s*=>?\s*(.+?)\s*$/);
      if (m) map[m[1].toLowerCase()] = m[2].toLowerCase();
    });
    return map;
  }

  // Digits OCR commonly produces inside words: "c0mputer", "sca1e", "5ecure".
  var DIGIT_FIX = { '0': 'o', '1': 'l', '5': 's', '|': 'l', '$': 's', '@': 'a' };

  function normalizeText(text, subs) {
    var t = String(text || '')
      .replace(/[‘’ʼ`]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/(\w)-\s*\n\s*(\w)/g, '$1$2') // join words hyphenated across lines
      .toLowerCase();
    t = t.replace(/'s\b/g, '').replace(/'/g, '');
    var tokens = t.split(/[^a-z0-9|$@]+/).filter(Boolean).map(function (tok) {
      if (/[a-z]/.test(tok) && /[0-9|$@]/.test(tok)) {
        var letters = tok.replace(/[^a-z]/g, '').length;
        if (letters >= tok.length / 2) tok = tok.replace(/[015|$@]/g, function (c) { return DIGIT_FIX[c]; });
      }
      return tok.replace(/[|$@]/g, '');
    }).filter(Boolean);
    if (subs) {
      var out = [];
      tokens.forEach(function (tok) {
        var r = subs[tok];
        if (r !== undefined) r.split(/\s+/).forEach(function (x) { if (x) out.push(x); });
        else out.push(tok);
      });
      tokens = out;
    }
    return tokens;
  }

  // Very light suffix stripping so "passwords"/"password", "encrypted"/"encrypt" meet.
  function stem(w) {
    if (w.length <= 4) return w;
    if (/ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (/sses$/.test(w)) return w.slice(0, -2);
    if (/ing$/.test(w) && w.length > 6) return w.slice(0, -3);
    if (/ed$/.test(w) && w.length > 5) return w.slice(0, -2);
    if (/es$/.test(w) && /(ss|x|ch|sh)es$/.test(w)) return w.slice(0, -2);
    if (/s$/.test(w) && !/(ss|us|is)$/.test(w)) return w.slice(0, -1);
    return w;
  }

  function contentTokens(tokens, opts) {
    var out = [];
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      if (opts.removeStopwords && STOPWORDS[t]) continue;
      if (/^[0-9]+$/.test(t)) continue;
      out.push(opts.stem ? stem(t) : t);
    }
    return out;
  }

  // ------------------------------------------------------------ similarity

  function levenshtein(a, b) {
    if (a === b) return 0;
    var n = a.length, m = b.length;
    if (!n) return m;
    if (!m) return n;
    var prev = new Array(m + 1), cur = new Array(m + 1);
    for (var j = 0; j <= m; j++) prev[j] = j;
    for (var i = 1; i <= n; i++) {
      cur[0] = i;
      for (j = 1; j <= m; j++) {
        var cost = a[i - 1] === b[j - 1] ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      }
      var tmp = prev; prev = cur; cur = tmp;
    }
    return prev[m];
  }

  function levSimilarity(a, b) {
    var L = Math.max(a.length, b.length);
    return L ? 1 - levenshtein(a, b) / L : 1;
  }

  function termFreq(tokens) {
    var tf = Object.create(null);
    tokens.forEach(function (t) { tf[t] = (tf[t] || 0) + 1; });
    return tf;
  }

  function cosine(tokensA, tokensB) {
    var a = termFreq(tokensA), b = termFreq(tokensB);
    var dot = 0, na = 0, nb = 0, k;
    for (k in a) { na += a[k] * a[k]; if (b[k]) dot += a[k] * b[k]; }
    for (k in b) nb += b[k] * b[k];
    return na && nb ? dot / (Math.sqrt(na) * Math.sqrt(nb)) : 0;
  }

  // ----------------------------------------------------- keyword matching

  function matchKeywordGroups(tokens, groups, opts, subs) {
    var theta = opts.theta;
    var stems = opts.stem ? tokens.map(stem) : tokens;
    var matched = [], missed = [];
    groups.forEach(function (group, gi) {
      var best = null;
      group.forEach(function (alt) {
        var prefix = /\*$/.test(alt);
        var altToks = normalizeText(alt.replace(/\*$/, ''), subs);
        var n = altToks.length;
        if (!n) return;
        var altStr = altToks.join(' ');
        var altStem = opts.stem ? altToks.map(stem).join(' ') : altStr;
        for (var i = 0; i + n <= tokens.length; i++) {
          var win = tokens.slice(i, i + n).join(' ');
          var sim;
          if (prefix) {
            var lastTok = tokens[i + n - 1];
            var head = n > 1 ? tokens.slice(i, i + n - 1).join(' ') : '';
            var altHead = altToks.slice(0, -1).join(' ');
            var lastAlt = altToks[n - 1];
            sim = (head === altHead || levSimilarity(head, altHead) >= theta) &&
              lastTok.indexOf(lastAlt) === 0 ? 1 : levSimilarity(win, altStr);
          } else if (win === altStr || stems.slice(i, i + n).join(' ') === altStem) {
            sim = 1;
          } else {
            sim = levSimilarity(win, altStr);
          }
          if (sim >= theta && (!best || sim > best.similarity)) {
            best = { group: gi, keyword: alt, found: win, similarity: sim, start: i, length: n };
          }
          if (best && best.similarity === 1) break;
        }
      });
      if (best) matched.push(best); else missed.push({ group: gi, keywords: group });
    });
    return { matched: matched, missed: missed, coverage: groups.length ? matched.length / groups.length : null };
  }

  // -------------------------------------------------------------- scoring

  function roundTo(x, step) {
    if (!step) return Math.round(x * 100) / 100;
    return Math.round(x / step) * step;
  }

  function scoreResponse(answerText, question, options, subs, ocrInfo) {
    var opts = Object.assign({}, DEFAULTS, options || {});
    var tokens = normalizeText(answerText, subs);
    var modelTokens = normalizeText(question.model, subs);
    var aContent = contentTokens(tokens, opts);
    var mContent = contentTokens(modelTokens, opts);
    var cos = cosine(aContent, mContent);
    var kw = matchKeywordGroups(tokens, question.keywordGroups || [], opts, subs);
    var hasKeywords = kw.coverage !== null;
    var k = hasKeywords ? kw.coverage : 0;
    var w = hasKeywords ? opts.w : 1;
    var blended = w * cos + (1 - w) * k;
    var raw = question.max * blended;
    var empty = tokens.length === 0;
    var offTopic = !empty && cos < opts.tau && kw.matched.length === 0;
    var suggested = empty || offTopic ? 0 : Math.max(0, Math.min(question.max, roundTo(raw, opts.step)));

    // Confidence: how much the examiner should look at this one.
    var reasons = [];
    var level = 'green';
    function flag(lv, msg) {
      reasons.push(msg);
      if (lv === 'red' || (lv === 'amber' && level === 'green')) level = lv;
    }
    if (empty) flag('red', 'No text was recognised for this question.');
    if (offTopic) flag('red', 'Possible off-topic answer (similarity below τ and no keywords matched).');
    var dictRatio = ocrInfo && typeof ocrInfo.dictRatio === 'number' ? ocrInfo.dictRatio : null;
    if (dictRatio !== null) {
      if (dictRatio < 0.5) flag('red', 'Poor OCR quality (' + Math.round(dictRatio * 100) + '% recognisable words).');
      else if (dictRatio < 0.75) flag('amber', 'Uncertain OCR quality (' + Math.round(dictRatio * 100) + '% recognisable words).');
    }
    if (!empty && tokens.length < 5) flag('amber', 'Very short answer (' + tokens.length + ' words).');
    if (hasKeywords && !empty && !offTopic) {
      var gap = Math.abs(cos - k);
      if (gap > 0.6) flag('red', 'Similarity and keyword coverage disagree strongly.');
      else if (gap > 0.4) flag('amber', 'Similarity and keyword coverage disagree.');
    }
    if (!empty && !offTopic && Math.abs(raw - question.max / 2) <= Math.max(opts.step || 0.5, question.max * 0.05)) {
      flag('amber', 'Mark is close to half of the maximum.');
    }

    return {
      cosine: cos,
      coverage: hasKeywords ? k : null,
      matched: kw.matched,
      missed: kw.missed,
      raw: raw,
      suggested: suggested,
      offTopic: offTopic,
      empty: empty,
      wordCount: tokens.length,
      confidence: level,
      reasons: reasons
    };
  }

  // -------------------------------------------- OCR quality / best-of-two

  function dictionaryRatio(text, extraVocab, subs) {
    var words = (root.GraderWords || (typeof require === 'function' ? require('./words.js') : {})).COMMON_WORDS || {};
    var toks = normalizeText(text, subs).filter(function (t) { return /^[a-z]{2,}$/.test(t); });
    if (!toks.length) return 0;
    var hit = 0;
    toks.forEach(function (t) {
      var s = stem(t);
      if (words[t] || words[s] || STOPWORDS[t] || (extraVocab && (extraVocab[t] || extraVocab[s]))) hit++;
    });
    return hit / toks.length;
  }

  function rubricVocabulary(rubric, subs) {
    var v = Object.create(null);
    (rubric.questions || []).forEach(function (q) {
      var all = [q.model, q.title].concat([].concat.apply([], q.keywordGroups || []));
      normalizeText(all.join(' ').replace(/\*/g, ''), subs).forEach(function (t) { v[t] = true; v[stem(t)] = true; });
    });
    return v;
  }

  // ------------------------------------------------- answer segmentation

  var NUM_WORD = 'one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty';
  var NUM_VALUE = {};
  NUM_WORD.split('|').forEach(function (w, i) { NUM_VALUE[w] = String(i + 1); });
  // "Q3", "Qn. 3", "Question Three", "QUESTION 2(b)", "Q.4 a)", "Qtn 5", "No. 6"
  var MARKER_STRICT = new RegExp('^\\s*[(\\[]?\\s*(q{1,2}|qn|qns|qtn|ques|quest|question|qu|no)(?![a-z])\\s*[.:]?\\s*(?:no\\.?\\s*)?(' + NUM_WORD + '|[0-9lI|oO]{1,2})(?![0-9])' +
    '(?:\\s*[.(\\[]?\\s*([a-h])(?![a-z])\\s*[)\\].]?)?\\s*[)\\].:\\-–]?\\s*', 'i');
  // "3(a)", "3a)", "3.b.", "3 (c)" at the start of a line.
  var MARKER_COMBO = /^\s*[(\[]?\s*([0-9]{1,2})\s*\.?\s*[(\[]?\s*([a-h])\s*[)\].]\s*/i;
  // "(a)", "a)", "[b]" or "c." at the start of a line: a part of the current question.
  var MARKER_PART = /^\s*(?:[(\[]\s*([a-h])\s*[)\]]|([a-h])\s*\)|([a-h])\.(?=\s|$))\s*/i;
  // Bare "3." or "4)" (loose mode only).
  var MARKER_LOOSE = /^\s*[(\[]?\s*([0-9]{1,2})([a-h])?\s*[)\].:]\s*/i;

  function cleanId(s) {
    s = String(s).toLowerCase();
    if (NUM_VALUE[s]) return NUM_VALUE[s];
    return s.replace(/[li|]/g, '1').replace(/o/g, '0').replace(/^0+(?=\d)/, '');
  }

  /**
   * Split OCR text into per-question answers. Students answer in any order, so
   * every marker is matched to its rubric question wherever it appears:
   * "Q1"/"Question Three"/"Qn 2(b)", "3(a)", and "(a)"/"b)" lines under the
   * current question. A question that comes back later ("Q2 continued")
   * continues its answer. mode 'loose' also accepts bare "3." / "4)" numbers
   * (each once, as they also start list items). Returns {answers, unassigned,
   * markersFound}.
   */
  function segmentAnswers(text, questionIds, mode) {
    var ids = {};
    var byMain = {};
    questionIds.forEach(function (id) {
      ids[id] = true;
      var m = String(id).match(/^(\d+)([a-z]?)$/);
      if (m) (byMain[m[1]] = byMain[m[1]] || []).push(id);
    });
    var out = {};
    var unassigned = [];
    var current = null, currentMain = null;
    var found = 0;
    var looseSeen = {};

    function resolve(main, letter) {
      if (letter) {
        letter = letter.toLowerCase();
        if (ids[main + letter]) return main + letter;
        if (ids[main]) return main;
        return null;
      }
      if (ids[main]) return main;
      return byMain[main] ? byMain[main][0] : null;
    }
    function start(id, main) {
      current = id;
      currentMain = main;
      if (out[id] === undefined) out[id] = '';
      found++;
    }

    String(text || '').replace(/\r\n?/g, '\n').split('\n').forEach(function (line) {
      var m, id = null, main, rest = line;
      if ((m = line.match(MARKER_STRICT)) && !(/^no$/i.test(m[1]) && NUM_VALUE[m[2].toLowerCase()])) {
        main = cleanId(m[2]);
        id = resolve(main, m[3]);
        if (id) { start(id, main); rest = line.slice(m[0].length); }
      }
      if (!id && (m = line.match(MARKER_COMBO))) {
        main = cleanId(m[1]);
        id = resolve(main, m[2]);
        if (id) { start(id, main); rest = line.slice(m[0].length); }
      }
      if (!id && currentMain && (m = line.match(MARKER_PART))) {
        var letter = (m[1] || m[2] || m[3]).toLowerCase();
        // "a." could start an ordinary sentence ("a. b. c." lists aside); only switch when that part exists.
        if (ids[currentMain + letter]) { id = currentMain + letter; start(id, currentMain); rest = line.slice(m[0].length); }
      }
      if (!id && mode === 'loose' && (m = line.match(MARKER_LOOSE))) {
        main = cleanId(m[1]);
        var lid = resolve(main, m[2]);
        if (lid && !looseSeen[lid]) { looseSeen[lid] = true; id = lid; start(lid, main); rest = line.slice(m[0].length); }
      }
      if (current) out[current] += (out[current] && id ? '\n' : '') + rest + '\n';
      else unassigned.push(line);
    });
    Object.keys(out).forEach(function (k) { out[k] = out[k].replace(/\n{3,}/g, '\n\n').trim(); });
    var rest = unassigned.join('\n').trim();
    if (!found && questionIds.length === 1) {
      out[questionIds[0]] = rest;
      rest = '';
    }
    return { answers: out, unassigned: rest, markersFound: found };
  }


  // ------------------------------------------- three-part formula (C, K, A)

  /**
   * S = M × [w1·C + w2·K + w3·A]
   *   C = semantic similarity to the model answer (cosine), K = keyword/concept
   *   coverage, A = factual and conceptual accuracy (0–1, judged by the agents).
   * Weights are normalised to sum to 1. With capInaccurate, an answer that is
   * mostly wrong (A < 0.5) cannot score more than M × A, so resembling the model
   * answer cannot earn marks for incorrect content.
   */
  function threePartScore(o) {
    var w1 = Math.max(0, +o.w1 || 0), w2 = Math.max(0, +o.w2 || 0), w3 = Math.max(0, +o.w3 || 0);
    var sum = w1 + w2 + w3 || 1;
    w1 /= sum; w2 /= sum; w3 /= sum;
    var C = clamp01(o.cos), K = o.coverage === null || o.coverage === undefined ? C : clamp01(o.coverage), A = clamp01(o.accuracy);
    var raw = o.max * (w1 * C + w2 * K + w3 * A);
    var capped = false;
    if (o.capInaccurate && A < 0.5 && raw > o.max * A) { raw = o.max * A; capped = true; }
    var suggested = Math.max(0, Math.min(o.max, roundTo(raw, o.step)));
    return { raw: raw, suggested: suggested, capped: capped, C: C, K: K, A: A, weights: [w1, w2, w3] };
  }
  function clamp01(x) { x = +x; return isFinite(x) ? Math.max(0, Math.min(1, x)) : 0; }

  // ------------------------------------------- rubric editing (suggestions)

  function cloneRubric(r) { return JSON.parse(JSON.stringify(r)); }

  /** Write a parsed rubric back in the plain-text format parseRubric reads. */
  function serializeRubric(rubric, header) {
    var out = header ? [header, ''] : [];
    if (rubric.answerAny) out.push('Answer any: ' + rubric.answerAny, '');
    (rubric.questions || []).forEach(function (q) {
      out.push('Q' + q.id + ' [' + (+q.max || 0) + ']' + (q.title ? ' ' + q.title.replace(/\s+/g, ' ').trim() : ''));
      if (q.type === 'calculation') out.push('Type: calculation');
      out.push('Model: ' + String(q.model || '').replace(/\s+/g, ' ').trim());
      if (q.type === 'calculation') {
        if (q.finalAnswer) out.push('Final answer: ' + q.finalAnswer);
        if (q.toleranceText) out.push('Tolerance: ' + q.toleranceText);
        if (q.units) out.push('Units: ' + q.units);
        if (q.steps && q.steps.length) {
          out.push('Steps:');
          q.steps.forEach(function (st) { out.push('- [' + st.marks + '] ' + String(st.text).replace(/\s+/g, ' ').trim()); });
        }
      }
      if (q.keywordGroups && q.keywordGroups.length) {
        out.push('Keywords:');
        q.keywordGroups.forEach(function (g) {
          var alts = g.map(function (a) { return String(a).replace(/[|\n]/g, ' ').trim(); }).filter(Boolean);
          if (alts.length) out.push('- ' + alts.join(' | '));
        });
      }
      out.push('');
    });
    return out.join('\n');
  }

  function normLabel(l) { return String(l || '').toLowerCase().replace(/^\s*q(uestion)?\.?\s*/, '').replace(/[^0-9a-z]/g, ''); }

  /** Apply one accepted suggestion; returns {rubric, applied, message}. */
  function applySuggestion(rubric, sg) {
    var r = cloneRubric(rubric);
    var q = (r.questions || []).filter(function (x) { return x.id === normLabel(sg.question_label); })[0];
    if (!q) return { rubric: rubric, applied: false, message: 'Question ' + sg.question_label + ' is no longer in the rubric.' };
    var kw = (sg.keywords || []).map(function (k) { return String(k).trim(); }).filter(Boolean);
    switch (sg.kind) {
      case 'add_keyword_group':
        if (!kw.length) return { rubric: rubric, applied: false, message: 'No keywords to add.' };
        q.keywordGroups.push(kw);
        break;
      case 'add_alternatives':
        var g = q.keywordGroups[(sg.group_number | 0) - 1];
        if (!g || !kw.length) return { rubric: rubric, applied: false, message: 'That keyword group no longer exists.' };
        kw.forEach(function (k) { if (g.map(function (x) { return x.toLowerCase(); }).indexOf(k.toLowerCase()) < 0) g.push(k); });
        break;
      case 'set_max_mark':
        if (!(sg.max_mark > 0)) return { rubric: rubric, applied: false, message: 'No mark given.' };
        q.max = +sg.max_mark;
        break;
      case 'revise_model_answer':
        if (!String(sg.model_answer || '').trim()) return { rubric: rubric, applied: false, message: 'No model answer given.' };
        q.model = String(sg.model_answer).trim();
        break;
      default:
        return { rubric: rubric, applied: false, message: 'Advice only: nothing to change automatically.' };
    }
    return { rubric: r, applied: true, message: '' };
  }

  // ------------------------------------------- copying between scripts

  function shingles(tokens, n) {
    var set = Object.create(null), count = 0;
    for (var i = 0; i + n <= tokens.length; i++) {
      var k = tokens.slice(i, i + n).join(' ');
      if (!set[k]) { set[k] = true; count++; }
    }
    return { set: set, count: count };
  }

  /** Longest run of identical consecutive words shared by two token lists. */
  function longestCommonRun(a, b) {
    var best = 0, end = 0, prev = new Array(b.length + 1).fill(0), cur = new Array(b.length + 1).fill(0);
    for (var i = 1; i <= a.length; i++) {
      for (var j = 1; j <= b.length; j++) {
        cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : 0;
        if (cur[j] > best) { best = cur[j]; end = i; }
      }
      var t = prev; prev = cur; cur = t; cur.fill(0);
    }
    return { length: best, words: a.slice(end - best, end) };
  }

  /**
   * Compare two students' answers to the same question. Word 5-grams that also
   * occur in the model answer or question are ignored, so students who both echo
   * the model answer are not flagged. containment = shared / the shorter answer.
   */
  function answerSimilarity(textA, textB, opts) {
    opts = opts || {};
    var n = opts.n || 5;
    var ignore = opts.ignore || Object.create(null);
    var ta = normalizeText(textA), tb = normalizeText(textB);
    var sa = shingles(ta, n), sb = shingles(tb, n);
    var ca = 0, cb = 0, shared = 0, k;
    for (k in sa.set) if (!ignore[k]) { ca++; if (sb.set[k] && !ignore[k]) shared++; }
    for (k in sb.set) if (!ignore[k]) cb++;
    var denom = Math.min(ca, cb);
    var containment = denom ? shared / denom : 0;
    // Words inside model-answer phrases can never be part of a shared passage.
    var mask = function (tokens, side) {
      var m = tokens.slice();
      for (var i = 0; i + n <= tokens.length; i++) {
        if (ignore[tokens.slice(i, i + n).join(' ')]) for (var j = i; j < i + n; j++) m[j] = '\u0000' + side + j;
      }
      return m;
    };
    var run = containment >= 0.15 ? longestCommonRun(mask(ta, 'a'), mask(tb, 'b')) : { length: 0, words: [] };
    return { containment: containment, shared: shared, ownA: ca, ownB: cb, wordsA: ta.length, wordsB: tb.length, longestRun: run.length, passage: run.words.join(' ') };
  }

  /**
   * Find pairs of scripts whose answers to the same question are suspiciously alike.
   * entries: [{script, scriptName, qid, text}]; questions: [{id, model, title}].
   * Returns [{qid, a, b, containment, longestRun, passage, level}] sorted by strength.
   */
  function findCopying(entries, questions, opts) {
    opts = Object.assign({ n: 5, minWords: 12, possible: 0.5, likely: 0.8, minRun: 10 }, opts || {});
    var byQ = {};
    entries.forEach(function (e) { if (normalizeText(e.text).length >= opts.minWords) (byQ[e.qid] = byQ[e.qid] || []).push(e); });
    var out = [];
    Object.keys(byQ).forEach(function (qid) {
      var q = (questions || []).filter(function (x) { return x.id === qid; })[0] || {};
      var ignore = shingles(normalizeText((q.model || '') + ' ' + (q.title || '')), opts.n).set;
      var list = byQ[qid];
      for (var i = 0; i < list.length; i++) for (var j = i + 1; j < list.length; j++) {
        var r = answerSimilarity(list[i].text, list[j].text, { n: opts.n, ignore: ignore });
        if (r.shared < 6) continue; // too little of the students' own wording in common
        var level = r.containment >= opts.likely && r.longestRun >= opts.minRun ? 'likely'
          : (r.containment >= opts.possible || r.longestRun >= 2 * opts.minRun) && r.longestRun >= opts.minRun ? 'possible' : null;
        if (level) out.push({ qid: qid, a: list[i], b: list[j], containment: r.containment, longestRun: r.longestRun, passage: r.passage, level: level });
      }
    });
    out.sort(function (x, y) { return y.containment - x.containment || y.longestRun - x.longestRun; });
    return out;
  }

  var api = {
    DEFAULTS: DEFAULTS,
    DEFAULT_SUBSTITUTIONS: DEFAULT_SUBSTITUTIONS,
    STOPWORDS: STOPWORDS,
    parseRubric: parseRubric,
    questionGroups: questionGroups,
    bestOfTotal: bestOfTotal,
    parseSubstitutions: parseSubstitutions,
    normalizeText: normalizeText,
    stem: stem,
    contentTokens: contentTokens,
    levenshtein: levenshtein,
    levSimilarity: levSimilarity,
    cosine: cosine,
    matchKeywordGroups: matchKeywordGroups,
    roundTo: roundTo,
    scoreResponse: scoreResponse,
    dictionaryRatio: dictionaryRatio,
    rubricVocabulary: rubricVocabulary,
    segmentAnswers: segmentAnswers,
    threePartScore: threePartScore,
    parseNumber: parseNumber,
    parseTolerance: parseTolerance,
    parseExpectedAnswers: parseExpectedAnswers,
    numbersMatch: numbersMatch,
    extractFinalNumbers: extractFinalNumbers,
    checkFinalAnswers: checkFinalAnswers,
    serializeRubric: serializeRubric,
    applySuggestion: applySuggestion,
    answerSimilarity: answerSimilarity,
    findCopying: findCopying,
    longestCommonRun: longestCommonRun
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GraderScoring = api;
})(typeof self !== 'undefined' ? self : this);
