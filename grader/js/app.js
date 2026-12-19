/*! © 2026 Michael Adelani Adewusi · Adelani Super Intelligent Agents. All rights reserved. No part or section of this application may be copied. */
/*
 * Handwritten Theory Grader — application controller.
 * Workflow (manuscript §3.1): upload → render/check → preprocess + OCR →
 * rubric scoring → examiner review and confirmation of every mark.
 */
(function () {
  'use strict';

  const G = window.GraderScoring;
  const S = window.GraderStats;
  const P = window.GraderPreprocess;
  const O = window.GraderOCR;
  const ST = window.GraderStore;
  const E = window.GraderEvaluation;

  // ------------------------------------------------------------ defaults

  const SAMPLE_RUBRIC = `# Sample rubric — 4 prose questions × 5 marks = 20 marks.
# Lines starting with # are comments.

Q1 [5] Explain the CIA triad in information security
Model: The CIA triad describes the three goals of information security.
Confidentiality means information is kept secret and only authorised users
can access it, for example through encryption and access control.
Integrity means data is accurate and has not been altered or modified without
authorisation, which can be checked with hashing. Availability means systems
and data are accessible to authorised users when they are needed, supported by
backups and redundancy.
Keywords:
- confidentiality | secrecy | privacy
- integrity | unaltered | accurate
- availability | accessible | available
- authorised | authorized | unauthorised | unauthorized
- encrypt* | access control | hash*

Q2 [5] Describe the chain of custody in a digital forensic investigation
Model: The chain of custody is a documented record of everyone who collected,
handled, transferred and stored digital evidence, with dates and times. It
shows the evidence was not tampered with, so it remains admissible in court.
Investigators label and seal evidence, create a forensic image, and verify it
with a hash value.
Keywords:
- chain of custody | custody
- document* | record | log
- evidence
- tamper* | altered | integrity
- admissible | court
- hash* | forensic image | imaging

Q3 [5] Outline the phases of ethical hacking
Model: Ethical hacking follows phases. Reconnaissance gathers information about
the target. Scanning identifies open ports, services and vulnerabilities.
Gaining access exploits a vulnerability. Maintaining access keeps a foothold in
the system. Covering tracks removes evidence, and the ethical hacker then writes
a report for the organisation with permission and authorisation.
Keywords:
- reconnaissance | footprinting | information gathering
- scanning | scan
- gaining access | exploit*
- maintaining access
- covering tracks | clearing tracks
- report* | permission

Q4 [5] What is phishing and how can it be prevented?
Model: Phishing is a social engineering attack in which an attacker sends a fake
email or message that pretends to come from a trusted source, to trick users into
revealing passwords or clicking malicious links. It can be prevented by user
awareness training, checking the sender and links, email filtering and
multi-factor authentication.
Keywords:
- social engineering
- email | message
- fake | pretend* | trusted | impersonat*
- password* | credentials
- link* | attachment*
- training | awareness | education
- multi factor | two factor | authentication | filter*
`;

  const DEFAULT_SETTINGS = {
    w: 0.5, theta: 0.8, tau: 0.1, step: 0.5, removeStopwords: true, stem: true,
    passPct: 50, bandPct: 10, segMode: 'strict',
    engine: 'tesseract', ocrSpaceEngine: '2',
    method: 'formula3', readable: true, spellFix: true, aiMap: true,
    markMode: 'standard', course: '', learn: true, imageCheck: true,
    w1: 0.3, w2: 0.3, w3: 0.4, capInaccurate: true,
    subs: G.DEFAULT_SUBSTITUTIONS,
    pp: Object.assign({}, P.DEFAULTS)
  };

  // ------------------------------------------------------------ state

  // Hosted version (see js/auth.js): signed-in user, AI via the server.
  const SRV = window.GraderServer || { enabled: false };
  const serverAI = !!(SRV.enabled && SRV.ai && SRV.ai.enabled);

  let state = ST.loadState();
  if (!state || state.version !== 1) {
    state = { version: 1, rubricText: SAMPLE_RUBRIC, settings: clone(DEFAULT_SETTINGS), scripts: [], selectedId: null, cerPairs: [], evalCsv: '', timeCsv: '' };
    if (serverAI) state.settings.engine = 'server';
  }
  state.settings = Object.assign(clone(DEFAULT_SETTINGS), state.settings || {});
  state.settings.pp = Object.assign({}, P.DEFAULTS, state.settings.pp || {});
  state.cerPairs = state.cerPairs || [];
  if (!serverAI && state.settings.engine === 'server') state.settings.engine = 'tesseract';
  if (SRV.enabled && state.settings.engine === 'claude') state.settings.engine = serverAI ? 'server' : 'tesseract';
  // Sessions started before the agents were switched on kept the offline reader,
  // which cannot read cursive; move them to the agents once (Settings can change it back).
  if (serverAI && !state.settings.agentsAdopted2) { if (state.settings.engine === 'tesseract') state.settings.engine = 'server'; state.settings.agentsAdopted = state.settings.agentsAdopted2 = true; }
  // The three-part formula became the default marking method; move earlier sessions over once.
  if (!state.settings.formula3Adopted) { if (state.settings.method === 'ai') state.settings.method = 'formula3'; state.settings.formula3Adopted = true; }
  const useAIMarking = () => serverAI && (state.settings.method === 'ai' || state.settings.method === 'formula3');

  let apiKey = ST.getPref('ocrspaceKey', '') || '';
  let claudeKey = ST.getPref('claudeKey', '') || '';
  let rubric = { questions: [], errors: [], warnings: [] };
  let subsMap = {};
  let vocab = {};
  let busy = false;
  let stopRequested = false;
  let currentTab = 'rubric';
  let viewer = { pageIdx: 0, zoom: 1 };
  let timerStart = null;
  const urlCache = new Map();
  const cardUpdaters = new Map();

  // ------------------------------------------------------------ helpers

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function $(id) { return document.getElementById(id); }
  function uid(p) { return (p || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function fmt(x, d) { return x === null || x === undefined || !isFinite(x) ? '–' : Number(x).toFixed(d === undefined ? 2 : d); }
  function fmtMark(x) { return x === null || x === undefined || !isFinite(x) ? '–' : String(Math.round(x * 100) / 100); }
  function ci(a) { return a ? '(' + fmt(a[0]) + '–' + fmt(a[1]) + ')' : ''; }
  function pct(x, d) { return isFinite(x) ? (x * 100).toFixed(d === undefined ? 1 : d) + '%' : '–'; }
  function mmss(ms) { const s = Math.round(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }

  function el(tag, props, ...kids) {
    const n = document.createElement(tag);
    if (props) {
      for (const k in props) {
        const v = props[k];
        if (v === undefined || v === null || v === false) continue;
        if (k === 'class') n.className = v;
        else if (k === 'text') n.textContent = v;
        else if (k === 'html') n.innerHTML = v;
        else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
        else if (k === 'style') n.style.cssText = v;
        else if (k === 'value') n.value = v;
        else if (k in n && typeof v !== 'string') n[k] = v;
        else n.setAttribute(k, v === true ? '' : v);
      }
    }
    kids.flat(Infinity).forEach(c => { if (c !== null && c !== undefined && c !== false) n.append(c.nodeType ? c : String(c)); });
    return n;
  }

  let toastTimer = null;
  function toast(msg, ms) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add('hidden'), ms || 3200);
  }

  let saveTimer = null;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      Promise.resolve(ST.saveState(state)).then(ok => {
        if (!ok) toast('Could not save on this device: the browser\'s storage is full or blocked. Use Results → Save session (.json) to keep your work.', 8000);
      });
    }, 300);
  }

  function download(name, text, type) {
    const blob = text instanceof Blob ? text : new Blob([text], { type: type || 'text/plain' });
    const a = el('a', { href: URL.createObjectURL(blob), download: name });
    document.body.append(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  async function blobUrl(id) {
    if (urlCache.has(id)) return urlCache.get(id);
    const b = await ST.getBlob(id);
    if (!b) return null;
    const u = URL.createObjectURL(b);
    urlCache.set(id, u);
    return u;
  }
  function dropUrl(id) { if (urlCache.has(id)) { URL.revokeObjectURL(urlCache.get(id)); urlCache.delete(id); } }

  function scoringOpts() {
    const s = state.settings;
    return { w: +s.w, theta: +s.theta, tau: +s.tau, step: +s.step, removeStopwords: !!s.removeStopwords, stem: !!s.stem };
  }

  function selected() { return state.scripts.find(s => s.id === state.selectedId) || null; }
  function qById(id) { return rubric.questions.find(q => q.id === id); }
  function maxTotal() { return G.bestOfTotal(rubric, {}).max; }

  function effective(a) { return a.final !== null && a.final !== undefined ? a.final : (a.result ? a.result.suggested : 0); }

  function scriptTotals(s) {
    const sugM = {}, finM = {}, toolM = {};
    rubric.questions.forEach(q => {
      const a = s.answers && s.answers[q.id];
      if (!a || !a.result) return;
      sugM[q.id] = a.result.suggested;
      finM[q.id] = effective(a);
      toolM[q.id] = a.originalSuggested !== undefined && a.originalSuggested !== null ? a.originalSuggested : a.result.suggested;
    });
    // "Answer any N": each total counts the candidate's N best main questions.
    const best = G.bestOfTotal(rubric, finM);
    const sug = G.bestOfTotal(rubric, sugM).total, fin = best.total, tool = G.bestOfTotal(rubric, toolM).total;
    const max = best.max;
    const pass = state.settings.passPct / 100 * max;
    const band = state.settings.bandPct / 100 * max;
    return { suggested: sug, final: fin, tool: tool, max: max, pass: fin >= pass - 1e-9, nearPass: Math.abs(sug - pass) <= band + 1e-9, passMark: pass, counted: best.counted, dropped: best.dropped, perGroup: best.perGroup };
  }

  // ------------------------------------------------------------ rubric

  function applyRubric() {
    rubric = G.parseRubric(state.rubricText);
    subsMap = G.parseSubstitutions(state.settings.subs);
    vocab = G.rubricVocabulary(rubric, subsMap);
    state.scripts.forEach(ensureAnswers);
    rescoreAll();
  }

  // ------------------------------------------------------------ rubric suggestions

  const KIND_LABEL = { add_keyword_group: 'Add an expected point', add_alternatives: 'Add alternative wordings', set_max_mark: 'Change the marks', revise_model_answer: 'Improve the model answer', general: 'Advice' };

  function acceptSuggestion(sg) {
    const current = G.parseRubric(state.rubricText);
    const res = G.applySuggestion(current, sg);
    if (!res.applied) {
      sg.status = sg.kind === 'general' ? 'noted' : 'failed';
      sg.note = res.message;
    } else {
      const header = (state.rubricText.match(/^(#[^\n]*\n)+/) || [''])[0].trim();
      state.rubricText = G.serializeRubric(res.rubric, header || null);
      $('rubricText').value = state.rubricText;
      sg.status = 'accepted';
      applyRubric();
    }
    save();
  }

  function renderSuggestions() {
    const box = $('rubricSuggestions');
    const list = state.rubricSuggestions || [];
    box.classList.toggle('hidden', !list.length);
    if (!list.length) return;
    box.innerHTML = '';
    const pending = list.filter(s => s.status === 'pending');
    box.append(el('div', { class: 'row spread' },
      el('h3', { style: 'margin:0', text: 'Suggestions from Adelani Super Intelligent Agents' }),
      el('div', { class: 'row' },
        pending.length ? el('button', { class: 'btn small primary', type: 'button', onclick: () => { pending.forEach(acceptSuggestion); renderRubric(); toast('Accepted ' + pending.length + ' suggestion(s). Check the rubric.'); } }, 'Accept all (' + pending.length + ')') : null,
        el('button', { class: 'btn small', type: 'button', onclick: () => { state.rubricSuggestions = []; save(); renderRubric(); } }, 'Dismiss'))));
    box.append(el('p', { class: 'small muted', text: (list.some(x => x.source === 'memory') ? 'Proposed improvements based on the examiners\' corrections of earlier marks in this course.' : 'Proposed improvements to the rubric read from the marking guide.') + ' Accept the ones you agree with; the rubric updates straight away. Scripts not yet confirmed are re-scored.' }));
    list.forEach(sg => {
      const detail = sg.kind === 'add_keyword_group' || sg.kind === 'add_alternatives'
        ? el('div', null, sg.kind === 'add_alternatives' ? el('span', { class: 'small muted', text: 'Keyword group ' + sg.group_number + ' + ' }) : null, (sg.keywords || []).map(k => el('span', { class: 'chip hit', text: k })))
        : sg.kind === 'set_max_mark' ? el('div', { class: 'small', text: 'New maximum: ' + fmtMark(sg.max_mark) + ' marks' })
          : sg.kind === 'revise_model_answer' ? el('details', null, el('summary', { text: 'Proposed model answer' }), el('div', { class: 'highlight', text: sg.model_answer })) : null;
      const status = { accepted: ['green', 'Accepted'], rejected: ['grey', 'Rejected'], noted: ['blue', 'Noted'], failed: ['red', 'Could not apply'] }[sg.status];
      box.append(el('div', { class: 'suggestion ' + sg.status },
        el('div', { class: 'row spread' },
          el('div', { class: 'row' }, el('span', { class: 'badge blue', text: 'Q' + String(sg.question_label).replace(/^\s*q(uestion)?\.?\s*/i, '') }), el('strong', { text: KIND_LABEL[sg.kind] || 'Suggestion' })),
          status ? el('span', { class: 'badge ' + status[0], text: status[1] }) :
            el('div', { class: 'row' },
              el('button', { class: 'btn small primary', type: 'button', onclick: () => { acceptSuggestion(sg); renderRubric(); } }, sg.kind === 'general' ? 'Noted' : 'Accept'),
              el('button', { class: 'btn small', type: 'button', onclick: () => { sg.status = 'rejected'; save(); renderSuggestions(); } }, 'Reject'))),
        el('div', { style: 'margin-top:6px', text: sg.summary }),
        el('div', { class: 'small muted', style: 'margin-top:4px' }, el('strong', { text: 'Why: ' }), sg.reason),
        detail,
        sg.note ? el('div', { class: 'small', style: 'color:var(--red)', text: sg.note }) : null));
    });
  }

  function renderRubric() {
    renderSuggestions();
    const msgs = $('rubricMessages');
    msgs.innerHTML = '';
    if (rubric.errors.length) msgs.append(el('div', { class: 'notice err' }, el('strong', { text: 'Fix before marking:' }), el('ul', null, rubric.errors.map(e => el('li', { text: e })))));
    if (rubric.warnings.length) msgs.append(el('div', { class: 'notice warn' }, el('ul', null, rubric.warnings.map(e => el('li', { text: e })))));
    $('rubricTotal').textContent = rubric.answerAny
      ? 'Best ' + rubric.answerAny + ' of ' + rubric.groups.length + ' questions count · ' + fmtMark(maxTotal()) + ' marks'
      : rubric.questions.length + ' question' + (rubric.questions.length === 1 ? '' : 's') + ' · ' + fmtMark(maxTotal()) + ' marks';
    const pv = $('rubricPreview');
    pv.innerHTML = '';
    rubric.questions.forEach(q => {
      pv.append(el('div', { class: 'q-preview' },
        el('div', { class: 'row spread' }, el('strong', { text: q.label + (q.title ? ' — ' + q.title : '') }), el('span', { class: 'badge blue', text: fmtMark(q.max) + ' marks' })),
        q.type === 'calculation' ? el('span', { class: 'badge amber', text: 'Calculation' }) : null,
        mathEl(q.model || '(no model answer)', 'model'),
        q.type === 'calculation' ? el('div', { class: 'small' },
          q.steps.length ? el('div', null, el('strong', { text: 'Method marks: ' }), q.steps.map(st => el('span', { class: 'chip', text: '[' + fmtMark(st.marks) + '] ' + st.text }))) : null,
          el('div', null, el('strong', { text: 'Final answer (' + fmtMark(q.answerMarks) + ' mark' + (q.answerMarks === 1 ? '' : 's') + '): ' }), q.finalAnswer || '— (judged by the agents)',
            q.toleranceText ? ' · tolerance ' + q.toleranceText : ' · tolerance 0.5% (default)', q.units ? ' · units ' + q.units : '')) : null,
        el('div', null, q.keywordGroups.length
          ? q.keywordGroups.map((g, i) => el('span', { class: 'chip', title: 'Keyword group ' + (i + 1) }, g.join(' | ')))
          : el('span', { class: 'small muted', text: 'No keyword groups — similarity only.' }))
      ));
    });
  }

  // ------------------------------------------------------------ answers & scoring

  function blankAnswer() {
    return { text: '', ocrText: '', textEdited: false, result: null, originalSuggested: null, final: null, status: 'pending', reason: '' };
  }

  function ensureAnswers(s) {
    s.answers = s.answers || {};
    if (s.status !== 'review' && s.status !== 'confirmed') return;
    rubric.questions.forEach(q => { if (!s.answers[q.id]) s.answers[q.id] = blankAnswer(); });
  }

  function scoreText(text, q) {
    const info = text.trim() ? { dictRatio: G.dictionaryRatio(text, vocab, subsMap) } : null;
    return G.scoreResponse(text, q, scoringOpts(), subsMap, info);
  }

  // Identifies the exact text + rubric an AI mark was given for, so edits or
  // rubric changes mark it as out of date.
  function aiKey(text, q) {
    const base = [text, q.max, q.model, JSON.stringify(q.keywordGroups)];
    if (q.type === 'calculation') base.push('calc', JSON.stringify(q.steps), q.finalAnswer, q.toleranceText, q.units);
    if (state.settings.markMode && state.settings.markMode !== 'standard') base.push('mode:' + state.settings.markMode);
    return base.join('\u0000');
  }

  // ------------------------------------------------------------ learning, modes, cost

  const MODE_NAMES = { strict: 'Strict', standard: 'Standard', lenient: 'Lenient', compassionate: 'Compassionate' };
  const modeName = m => MODE_NAMES[m] || 'Standard';
  const courseSet = () => !!String(state.settings.course || '').replace(/[^0-9a-z]/gi, '');
  const learning = () => serverAI && state.settings.learn !== false && courseSet();
  /** Identifies a rubric question across sessions and semesters (same label, same question). */
  function qKey(q) {
    const norm = t => String(t || '').toLowerCase().replace(/[^0-9a-z]+/g, ' ').trim();
    return q.id + '|' + hashStr(norm(q.title) || norm(q.model).slice(0, 300));
  }
  /** Processing log of a script, for the Word report: what happened, when. */
  function logEv(s, msg) {
    if (!s) return;
    s.log = s.log || [];
    s.log.push({ t: Date.now(), m: String(msg).slice(0, 400) });
    if (s.log.length > 400) s.log.splice(0, s.log.length - 400);
  }
  function logCompile(s) {
    const found = rubric.questions.filter(q => s.answers[q.id] && (s.answers[q.id].text || '').trim()).map(q => q.label);
    logEv(s, 'Answers ' + (s.mappedBy === 'agents' ? 'sorted into questions by the agents' : 'split on the question numbers') + ': ' +
      (found.length ? found.join(', ') : 'none found') + (s.unassigned ? '; ' + s.unassigned.length + ' characters left unassigned' : '') + '.' +
      (s.aiMap && s.aiMap.notes && s.aiMap.notes.length && s.mappedBy === 'agents' ? ' Notes: ' + s.aiMap.notes.join(' ') : ''));
  }
  function logMarking(s) {
    const marked = rubric.questions.filter(q => { const a = s.answers[q.id]; return a && a.ai && (a.text || '').trim(); });
    const errs = rubric.questions.filter(q => s.answers[q.id] && s.answers[q.id].aiError);
    const imgs = marked.filter(q => s.answers[q.id].ai.withImages);
    const prec = marked.reduce((n, q) => n + (s.answers[q.id].ai.precedentsUsed ? 1 : 0), 0);
    const t = scriptTotals(s);
    logEv(s, 'Marked by the agents (' + modeName(state.settings.markMode) + ' marking, ' + ({ formula3: 'three-part formula', ai: 'agents\' examiner mark', formula: 'two-part formula' }[state.settings.method] || state.settings.method) + '): ' +
      marked.length + ' answer(s)' + (imgs.length ? '; second look at the handwriting for ' + imgs.map(q => q.label).join(', ') + (s.secondLook && s.secondLook.nearPass ? ' (script near the pass mark)' : '') : '') +
      (prec ? '; ' + prec + ' guided by earlier examiner decisions' : '') + (errs.length ? '; failed for ' + errs.map(q => q.label).join(', ') : '') +
      '. Suggested total ' + fmtMark(t.suggested) + ' / ' + fmtMark(t.max) + '.');
  }
  function addCost(s, usd) {
    if (!s || typeof usd !== 'number' || !isFinite(usd)) return;
    s.cost = s.cost || { usd: 0, calls: 0 };
    s.cost.usd += usd;
    s.cost.calls++;
  }
  /** Topic words of the rubric, sent with each page so the agents can recognise messy course terms. */
  function readingContext() {
    const words = new Set();
    rubric.questions.forEach(q => {
      if (q.title) words.add(q.title.replace(/\s+/g, ' ').trim());
      q.keywordGroups.forEach(g => g.forEach(k => { const w = k.replace(/\*$/, '').trim(); if (w) words.add(w); }));
    });
    return Array.from(words).join('; ').slice(0, 6000);
  }

  /** Pages (indices) an answer was read from: assigned pages, or pages whose text contains its lines. */
  function answerPages(s, q, verbatim) {
    const out = [];
    s.pages.forEach((p, i) => { if (p.assign === q.id) out.push(i); });
    const lines = String(verbatim || '').split('\n').map(l => l.trim()).filter(l => l.length >= 12);
    if (lines.length) s.pages.forEach((p, i) => {
      if (out.includes(i) || !p.ocr) return;
      const t = String(p.ocr.text || '');
      if (lines.some(l => t.includes(l))) out.push(i);
    });
    return out.sort((a, b) => a - b).slice(0, 4);
  }

  async function pageImages(s, idx) {
    const out = [];
    for (const i of idx) {
      const p = s.pages[i];
      const b = p && await ST.getBlob(p.id);
      if (!b) continue;
      const c = await O.blobToCanvas(b, p.rotation, 1600);
      out.push({ mediaType: 'image/jpeg', data: c.toDataURL('image/jpeg', 0.85).split(',')[1] });
    }
    return out;
  }

  /** Answers the agents should look at again, this time with the handwritten pages. */
  function needsSecondLook(s, q, a) {
    if (!state.settings.imageCheck || !a.ai || a.ai.withImages || !(a.text || '').trim() || !(a.pages || []).length) return false;
    const poor = a.pages.some(i => s.pages[i] && s.pages[i].ocr && s.pages[i].ocr.legibility === 'poor');
    return a.ai.confidence === 'low' || poor || /\[illegible\]/i.test(a.text) || (a.ai.readingNotes || []).length >= 3;
  }

  // Typeset LaTeX written between $...$ (or $$...$$) with the bundled KaTeX.
  function mathEl(text, cls) {
    const d = el('div', { class: cls || 'highlight math', text: text });
    if (window.renderMathInElement && /\$|\\\(|\\\[/.test(text)) {
      try {
        window.renderMathInElement(d, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }, { left: '\\(', right: '\\)', display: false }, { left: '\\[', right: '\\]', display: true }], throwOnError: false });
      } catch (e) { /* show the plain text */ }
    }
    return d;
  }

  // Calculation questions: method marks from the agents (step by step, with follow-through)
  // plus final-answer marks from the app's own numeric check against the rubric's answer.
  function scoreCalculation(a, q, r) {
    const ai = a.ai && a.ai.key === aiKey(a.text, q) ? a.ai : null;
    const check = G.checkFinalAnswers(q, a.text, ai ? ai.finalAnswers : null);
    const step = +state.settings.step || 0;
    const keep = r.reasons.filter(x => /No text was recognised/.test(x));
    let level = r.empty ? 'red' : 'green';
    const reasons = keep.slice();
    const flag = (lv, msg) => { reasons.push(msg); if (lv === 'red' || (lv === 'amber' && level === 'green')) level = lv; };
    let method = null, answer = null;
    if (check.available) answer = q.answerMarks * check.correct / check.total;
    if (ai) {
      method = Math.max(0, Math.min(q.stepsTotal, typeof ai.methodMarks === 'number' ? ai.methodMarks : Math.min(ai.mark, q.stepsTotal)));
      if (answer === null) answer = Math.max(0, Math.min(q.answerMarks, ai.mark - method));
      else {
        const agentsAnswer = Math.max(0, ai.mark - method);
        if ((agentsAnswer > 0) !== (answer > 0) && q.answerMarks > 0) flag('amber', 'The agents and the independent answer check disagree about the final answer. Check it.');
      }
      if (ai.confidence === 'low') flag('amber', 'The agents were unsure about this answer.');
    } else {
      if (!r.empty) flag(useAIMarking() ? 'amber' : 'red', useAIMarking()
        ? (a.aiError ? 'Marking by the agents failed: ' + a.aiError : 'Method marks not yet given by the agents. Click "Mark with agents".')
        : 'Method marks need the examiner: the agents are not used for this question.');
    }
    if (check.available && !r.empty) check.details.filter(d => !d.ok).forEach(d => flag('amber', 'Final answer' + (d.label ? ' for ' + d.label : '') + ': expected ' + d.expected + ', found ' + (d.found || 'nothing') + '.'));
    const raw = (method || 0) + (answer || 0);
    r.calc = { method: method, answer: answer, check: check, stepsTotal: q.stepsTotal, answerMarks: q.answerMarks };
    r.method = 'calculation';
    r.suggested = Math.max(0, Math.min(q.max, G.roundTo(raw, step)));
    r.raw = raw;
    r.confidence = level;
    r.reasons = reasons;
    a.result = r;
    if (ai && !a.textEdited && (a.calcOriginal === undefined || a.calcOriginal === null)) a.calcOriginal = r.suggested;
    a.originalSuggested = a.calcOriginal !== undefined && a.calcOriginal !== null ? a.calcOriginal : r.suggested;
  }

  function scoreAnswer(a, q) {
    const r = scoreText(a.text, q);
    if (q.type === 'calculation') { r.formula = r.suggested; return scoreCalculation(a, q, r); }
    const formulaOriginal = a.textEdited ? scoreText(a.ocrText, q).suggested : r.suggested;
    r.formula = r.suggested;
    a.result = r;
    a.originalSuggested = formulaOriginal;
    if (!useAIMarking()) return;
    const ai = a.ai && a.ai.key === aiKey(a.text, q) ? a.ai : null;
    // Rebuild the confidence flags for AI marking; keep the OCR-quality ones.
    const keep = r.reasons.filter(x => /OCR quality|No text was recognised|close to half/.test(x));
    let level = r.empty ? 'red' : keep.some(x => /Poor OCR/.test(x)) ? 'red' : keep.length ? 'amber' : 'green';
    const reasons = keep.slice();
    const flag = (lv, msg) => { reasons.push(msg); if (lv === 'red' || (lv === 'amber' && level === 'green')) level = lv; };
    // K: the share of rubric points the agents found the student demonstrated (judged by
    // meaning and marking mode); keyword matching is the fallback when there is none.
    const three = (res, acc, cov) => G.threePartScore({
      max: q.max, cos: res.cosine, coverage: typeof cov === 'number' ? cov : res.coverage, accuracy: acc,
      w1: state.settings.w1, w2: state.settings.w2, w3: state.settings.w3, step: +state.settings.step, capInaccurate: !!state.settings.capInaccurate
    });
    const accOf = x => typeof x.accuracy === 'number' ? x.accuracy : x.mark / q.max; // older marks had no accuracy score
    if (ai) {
      r.three = three(r, accOf(ai), ai.coverage);
      r.three.agentsK = typeof ai.coverage === 'number';
      if (state.settings.method === 'formula3') {
        r.method = 'formula3';
        r.suggested = r.three.suggested;
        if (Math.abs(r.three.suggested - ai.mark) >= Math.max(1, 0.3 * q.max)) flag('amber', 'Three-part formula (' + fmtMark(r.three.suggested) + ') and the agents\' examiner mark (' + fmtMark(ai.mark) + ') differ.');
      } else {
        r.method = 'ai';
        r.suggested = ai.mark;
        if (Math.abs(ai.mark - r.formula) >= Math.max(1, 0.3 * q.max)) flag('amber', 'Agents\' examiner mark (' + fmtMark(ai.mark) + ') and formula mark (' + fmtMark(r.formula) + ') differ.');
      }
      if (ai.confidence === 'low') flag('amber', 'The agents were unsure about this answer' + (ai.withImages ? ' even after looking at the handwriting.' : '.'));
      if (r.three.A < 0.5 && !r.empty) flag('amber', 'Low factual accuracy (' + Math.round(r.three.A * 100) + '%)' + (ai.inaccuracies && ai.inaccuracies.length ? ': ' + ai.inaccuracies[0] : '.'));
    } else {
      r.aiPending = true;
      flag('amber', a.aiError ? 'Marking by the agents failed: ' + a.aiError : (a.ai ? 'The text, rubric or marking mode changed since the agents marked it. Click "Mark with agents".' : 'Not yet marked by the agents. Showing the two-part formula mark.'));
    }
    r.confidence = level;
    r.reasons = reasons;
    if (a.aiOriginal !== undefined && a.aiOriginal !== null) {
      if (state.settings.method === 'formula3') {
        const ro = a.textEdited ? scoreText(a.ocrText, q) : r;
        a.originalSuggested = three(ro, a.aiOriginalAccuracy !== undefined && a.aiOriginalAccuracy !== null ? a.aiOriginalAccuracy : a.aiOriginal / q.max, a.aiOriginalCoverage).suggested;
      } else a.originalSuggested = a.aiOriginal;
    } else a.originalSuggested = ai ? r.suggested : formulaOriginal;
  }

  async function aiMarkAnswer(a, q, s, withImages) {
    const key = aiKey(a.text, q);
    if (!a.text.trim()) {
      a.ai = { mark: 0, coverage: 0, accuracy: 0, inaccuracies: [], readingNotes: [], finalAnswers: [], methodMarks: 0, criteria: [], rationale: 'No answer was found for this question.', feedback: '', confidence: 'high', mode: state.settings.markMode, key: key };
    } else {
      const body = {
        question: {
          label: q.label, title: q.title, max: q.max, model: q.model, keywordGroups: q.keywordGroups,
          type: q.type, steps: q.steps, answerMarks: q.answerMarks, finalAnswer: q.finalAnswer, tolerance: q.toleranceText, units: q.units
        },
        answer: a.text, step: +state.settings.step, mode: state.settings.markMode || 'standard'
      };
      if (learning()) body.memory = { course: state.settings.course, qkey: qKey(q) };
      if (withImages && s) {
        if (!a.pages || !a.pages.length) a.pages = answerPages(s, q, a.verbatim);
        body.images = await pageImages(s, a.pages);
        if (!body.images.length) delete body.images;
      }
      const r = await SRV.api('ai/grade', body);
      addCost(s, r.cost);
      a.ai = Object.assign({}, r, { key: key, withImages: !!body.images });
    }
    a.aiError = null;
    if ((a.aiOriginal === undefined || a.aiOriginal === null || withImages) && !a.textEdited) { a.aiOriginal = a.ai.mark; a.aiOriginalAccuracy = a.ai.accuracy; a.aiOriginalCoverage = a.ai.coverage; }
    scoreAnswer(a, q);
  }

  /** Mark every answer in the script whose AI mark is missing or out of date, then take a
   *  second look, with the handwritten pages, at uncertain answers and near-pass scripts. */
  async function aiMarkScript(s, onEach) {
    const run = async (todo, withImages) => {
      let done = 0;
      const worker = async () => {
        while (todo.length) {
          const q = todo.shift();
          const a = s.answers[q.id];
          try { await aiMarkAnswer(a, q, s, withImages); } catch (e) {
            if (SRV.handleAuthError && SRV.handleAuthError(e)) throw e;
            if (!withImages) { a.aiError = e.message; scoreAnswer(a, q); }
          }
          done++;
          if (onEach) onEach(q, done, withImages);
          save();
        }
      };
      await Promise.all([worker(), worker()]);
    };
    await run(rubric.questions.filter(q => { const a = s.answers[q.id]; return a && !(a.ai && a.ai.key === aiKey(a.text, q)); }), false);
    if (!state.settings.imageCheck) return;
    const fresh = q => { const a = s.answers[q.id]; return a && a.ai && a.ai.key === aiKey(a.text, q); };
    const nearPass = scriptTotals(s).nearPass;
    const second = rubric.questions.filter(q => fresh(q) && (needsSecondLook(s, q, s.answers[q.id]) ||
      (nearPass && !s.answers[q.id].ai.withImages && (s.answers[q.id].text || '').trim() && (s.answers[q.id].pages || []).length)));
    if (second.length) { s.secondLook = { count: second.length, nearPass: nearPass, at: Date.now() }; await run(second, true); }
  }

  function rescoreAll() {
    state.scripts.forEach(s => {
      if (s.status !== 'review') return; // confirmed scripts are frozen
      rubric.questions.forEach(q => { const a = s.answers[q.id]; if (a) scoreAnswer(a, q); });
    });
  }

  /** Build per-question answers from page OCR text (assigned pages + marker segmentation). */
  // ------------------------------------------------------------ answers → questions

  const PAGE_HEAD = /^=== Page \d+ ===$/;
  const isAutoPage = (p, ids) => !(p.assign && p.assign !== 'auto' && ids.includes(p.assign));

  /** Lines of the pages not assigned by hand, with a header line per page (for the agents' map). */
  function autoLines(s, field) {
    const ids = rubric.questions.map(q => q.id);
    const lines = [];
    s.pages.forEach((p, i) => {
      if (!isAutoPage(p, ids)) return;
      lines.push('=== Page ' + (i + 1) + ' ===');
      String(p.ocr ? (p.ocr[field] || '') : '').replace(/\r\n?/g, '\n').split('\n').forEach(l => lines.push(l));
    });
    return lines;
  }

  function hashStr(t) { let h = 5381; for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36) + ':' + t.length; }
  function mapKey(s) {
    return hashStr(JSON.stringify([rubric.questions.map(q => q.id), autoLines(s, 'text'), autoLines(s, 'readable')]));
  }

  // The agents sort the script into the rubric's questions when the agents read it:
  // students answer in any order, continue answers elsewhere and leave numbers out.
  const canAIMap = s => serverAI && state.settings.aiMap !== false && s.pages.some(p => p.ocr && p.ocr.engine === 'server');

  async function mapScript(s) {
    if (!canAIMap(s)) return false;
    const t = autoLines(s, 'text');
    if (!t.some(l => l.trim() && !PAGE_HEAD.test(l))) { s.aiMap = null; return false; }
    const r = s.pages.some(p => p.ocr && p.ocr.readable) ? autoLines(s, 'readable') : [];
    const res = await SRV.api('ai/map', {
      questions: rubric.questions.map(q => ({ id: q.id, label: q.label.replace(/^Q/i, ''), title: q.title || '' })),
      transcription: t, readable: r
    });
    addCost(s, res.cost);
    s.aiMap = { key: mapKey(s), assignments: res.assignments || [], notes: res.notes || [], at: Date.now() };
    return true;
  }

  /** Rebuild the answers, asking the agents to sort the script first when they can. */
  async function remapAndCompile(s, quiet) {
    compileScript(s);
    if (!canAIMap(s)) return;
    try {
      if (!quiet) toast('Adelani Super Intelligent Agents are sorting the answers into questions…');
      await mapScript(s);
      compileScript(s);
    } catch (e) {
      if (SRV.handleAuthError) SRV.handleAuthError(e);
      toast('Could not sort answers with the agents (' + e.message + '); question numbers were used instead.', 7000);
    }
    save();
    if (s.id === state.selectedId) renderReview();
    renderScripts();
  }

  function compileScript(s) {
    const ids = rubric.questions.map(q => q.id);
    const aiMap = s.aiMap && s.aiMap.key === mapKey(s) ? s.aiMap : null;
    const fromMap = field => {
      const lines = autoLines(s, field), key = field === 'text' ? 'transcriptionLines' : 'readableLines';
      const answers = {}, used = new Set();
      aiMap.assignments.forEach(a => {
        const ls = (a[key] || []).filter(n => n >= 1 && n <= lines.length && !used.has(n));
        ls.forEach(n => used.add(n));
        const txt = ls.map(n => lines[n - 1]).filter(l => !PAGE_HEAD.test(l)).join('\n').trim();
        if (txt) answers[a.id] = txt;
      });
      const unassigned = lines.filter((l, i) => !used.has(i + 1) && !PAGE_HEAD.test(l)).join('\n').trim();
      return { answers: answers, unassigned: unassigned, markersFound: Object.keys(answers).length };
    };
    const split = field => {
      const assigned = {};
      const auto = [];
      s.pages.forEach(p => {
        const t = p.ocr ? (p.ocr[field] || '') : '';
        if (p.assign && p.assign !== 'auto' && ids.includes(p.assign)) assigned[p.assign] = (assigned[p.assign] ? assigned[p.assign] + '\n' : '') + t;
        else auto.push(t);
      });
      const seg = aiMap ? fromMap(field) : G.segmentAnswers(auto.join('\n'), ids, state.settings.segMode);
      seg.per = {};
      ids.forEach(id => { seg.per[id] = [assigned[id], seg.answers[id]].filter(Boolean).join('\n').trim(); });
      return seg;
    };
    const seg = split('text');
    // The AI reader also returns a readable version (spelling and layout tidied).
    const hasReadable = s.pages.some(p => p.ocr && p.ocr.readable);
    const readable = hasReadable ? split('readable') : null;
    const useReadable = readable && state.settings.readable !== false;
    s.answers = {};
    rubric.questions.forEach(q => {
      const a = blankAnswer();
      a.verbatim = seg.per[q.id];
      a.readable = readable ? readable.per[q.id] : '';
      a.text = a.ocrText = useReadable && (a.readable || !a.verbatim) ? a.readable : a.verbatim;
      a.pages = answerPages(s, q, a.verbatim);
      scoreAnswer(a, q);
      s.answers[q.id] = a;
    });
    s.unassigned = (useReadable ? readable : seg).unassigned;
    s.markersFound = seg.markersFound;
    s.mappedBy = aiMap ? 'agents' : 'markers';
  }

  // ------------------------------------------------------------ privacy & status

  function renderPrivacy() {
    const b = $('privacyBadge');
    const e = state.settings.engine;
    const agents = e === 'server' || (SRV.enabled && e === 'best');
    if (e === 'tesseract') {
      b.className = 'badge green';
      b.textContent = '● Offline OCR · scripts stay on this device';
    } else if (e === 'server' || (SRV.enabled && e === 'best')) {
      b.className = 'badge amber';
      b.textContent = '● AI reading on · page images go to the grader server and Anthropic';
    } else {
      const dest = e === 'claude' ? 'Anthropic (Claude)' : e === 'ocrspace' ? 'OCR.space' : [claudeKey && 'Anthropic', apiKey && 'OCR.space'].filter(Boolean).join(' + ') || 'cloud OCR';
      b.className = 'badge amber';
      b.textContent = '● Cloud OCR on · page images are sent to ' + dest;
    }
    b.classList.toggle('hidden', agents); // after className is set above, so it is not overwritten
    const n = $('netBadge');
    n.className = 'badge ' + (navigator.onLine ? 'grey' : 'blue');
    n.textContent = navigator.onLine ? 'online' : 'offline';
    if (agents) $('engineLabel').textContent = 'Engine: Adelani Super Intelligent Agents';
    else $('engineLabel').textContent = 'Engine: ' + { tesseract: 'Tesseract.js (offline)', server: 'Adelani Super Intelligent Agents', claude: 'AI handwriting reader (Claude, cloud)', ocrspace: 'OCR.space (cloud)', best: 'best of Tesseract.js + configured cloud engines' }[state.settings.engine] +
      (state.settings.pp.enabled ? ' · handwriting boost on' : ' · preprocessing off');
    $('cloudFields').classList.toggle('hidden', !['ocrspace', 'best'].includes(state.settings.engine));
    $('claudeFields').classList.toggle('hidden', SRV.enabled || !['claude', 'best'].includes(state.settings.engine));
    if (SRV.enabled) $('cloudFields').classList.add('hidden');
  }

  // ------------------------------------------------------------ uploads

  async function addFiles(files) {
    files = Array.from(files).filter(f => /^image\//.test(f.type) || /\.pdf$/i.test(f.name) || f.type === 'application/pdf');
    if (!files.length) { toast('Only JPG, PNG, WebP or PDF files are accepted.'); return; }
    const mode = $('groupMode').value;
    const groups = new Map();
    files.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    files.forEach(f => {
      let key;
      if (mode === 'single') key = 'Script ' + (state.scripts.length + 1);
      else if (mode === 'prefix') key = f.name.replace(/\.[^.]+$/, '').split(/[_\-\s]/)[0] || f.name;
      else key = f.name.replace(/\.[^.]+$/, '');
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(f);
    });
    setProgress(0, 'Reading files…');
    let done = 0;
    for (const [name, list] of groups) {
      const s = { id: uid('s'), name: name, created: Date.now(), pages: [], status: 'new', answers: {}, unassigned: '', timeMs: 0 };
      for (const f of list) {
        try {
          const pages = /\.pdf$/i.test(f.name) || f.type === 'application/pdf'
            ? await O.renderPdf(f, (n, t) => setProgress(done / files.length, 'Rendering ' + f.name + ' page ' + n + ' of ' + t + '…'))
            : [{ name: f.name, blob: await O.normaliseImage(f) }];
          for (const pg of pages) {
            const id = uid('p');
            await ST.putBlob(id, pg.blob);
            s.pages.push({ id: id, name: pg.name, rotation: 0, assign: 'auto', ocr: null });
          }
        } catch (e) {
          console.error(e);
          toast('Could not read ' + f.name + ': ' + e.message, 6000);
        }
        done++;
        setProgress(done / files.length, 'Read ' + done + ' of ' + files.length + ' files');
      }
      if (s.pages.length) { logEv(s, 'Uploaded ' + s.pages.length + ' page' + (s.pages.length === 1 ? '' : 's') + '.'); state.scripts.push(s); }
    }
    setProgress(1, 'Files added. Check each page, then run OCR.');
    save();
    renderScripts();
    updateCounts();
  }

  async function addPhotoToScript(s, file) {
    if (!file) return;
    try {
      const blob = await O.normaliseImage(file);
      const id = uid('p');
      await ST.putBlob(id, blob);
      s.pages.push({ id: id, name: 'photo ' + (s.pages.length + 1), rotation: 0, assign: 'auto', ocr: null });
      if (s.status === 'review') s.status = 'new';
      if (!state.scripts.includes(s)) state.scripts.push(s);
      save(); renderScripts(); updateCounts();
      toast('Page ' + s.pages.length + ' added to ' + s.name + '. Use "📷 + page" on its card for the next page.');
    } catch (e) {
      toast('Could not read the photo: ' + e.message, 6000);
    }
  }

  function newCameraScript(file) {
    const n = state.scripts.length + 1;
    const s = { id: uid('s'), name: 'Script ' + String(n).padStart(2, '0'), created: Date.now(), pages: [], status: 'new', answers: {}, unassigned: '', timeMs: 0 };
    return addPhotoToScript(s, file);
  }

  function setProgress(frac, text) {
    $('progressBar').style.width = Math.round(Math.max(0, Math.min(1, frac)) * 100) + '%';
    if (text !== undefined) $('progressText').textContent = text;
  }

  // ------------------------------------------------------------ processing

  async function processScripts(list, force) {
    if (busy) return;
    if (rubric.errors.length || !rubric.questions.length) { toast('Fix the rubric first (tab 1).'); switchTab('rubric'); return; }
    const eng = state.settings.engine;
    if (eng === 'server' && !serverAI) { toast('AI reading is not configured on this server. Choose Tesseract in Settings.'); switchTab('settings'); return; }
    if (eng === 'ocrspace' && !apiKey) { toast('Enter an OCR.space API key in Settings, or switch engine.'); switchTab('settings'); return; }
    if (eng === 'claude' && !claudeKey) { toast('Enter an Anthropic API key in Settings for the AI handwriting reader.'); switchTab('settings'); return; }
    if (eng === 'best' && !apiKey && !claudeKey && !serverAI) { toast('Best-of mode needs at least one cloud key (Anthropic or OCR.space) in Settings.'); switchTab('settings'); return; }
    busy = true;
    stopRequested = false;
    $('stopBtn').disabled = false;
    $('processAllBtn').disabled = true;
    const pages = [];
    list.forEach(s => s.pages.forEach(p => { if (force || !p.ocr) pages.push([s, p]); }));
    const total = Math.max(1, pages.length);
    let n = 0;
    try {
      for (const s of list) {
        const todo = s.pages.filter(p => force || !p.ocr);
        const started = Date.now();
        if (todo.length) { s.status = 'processing'; renderScripts(); }
        for (const p of todo) {
          if (stopRequested) break;
          const label = s.name + ' · page ' + (s.pages.indexOf(p) + 1);
          setProgress(n / total, label + ': preprocessing…');
          await new Promise(r => setTimeout(r, 30));
          try {
            const blob = await ST.getBlob(p.id);
            if (!blob) throw new Error('page image is missing (reload the file)');
            const canvas = await O.blobToCanvas(blob, p.rotation, O.LIMITS.process);
            const pc = P.processCanvas(canvas, Object.assign({}, state.settings.pp, { maxSide: Math.min(state.settings.pp.maxSide || 2600, O.LIMITS.ppMaxSide) }));
            const pb = await O.canvasToBlob(pc, 'image/jpeg', 0.85);
            dropUrl(p.id + ':proc');
            await ST.putBlob(p.id + ':proc', pb);
            setProgress(n / total, label + ': recognising text…');
            const res = await O.recognize(pc, {
              mode: state.settings.engine,
              apiKey: apiKey,
              claudeKey: claudeKey,
              serverAI: serverAI,
              original: canvas,
              ocrSpaceEngine: state.settings.ocrSpaceEngine,
              context: readingContext(),
              score: t => G.dictionaryRatio(t, vocab, subsMap),
              onProgress: m => {
                if (m.status === 'recognizing text') setProgress((n + m.progress) / total, label + ': recognising text ' + Math.round(m.progress * 100) + '%');
                else if (m.status) setProgress(n / total, label + ': ' + m.status + (m.progress ? ' ' + Math.round(m.progress * 100) + '%' : ''));
              }
            });
            // Offline reader: repair words it misread by a letter or two (never changes real words).
            let fixes = null;
            if (res.chosen.engine === 'tesseract' && state.settings.spellFix && window.GraderSpell) {
              try {
                await window.GraderSpell.load('vendor/words/en-words.txt');
                const fixed = window.GraderSpell.correctText(res.chosen.text, new Set(Object.keys(vocab)));
                if (fixed.changes.length) { fixes = fixed.changes; res.chosen.rawText = res.chosen.text; res.chosen.text = fixed.text; res.chosen.dictRatio = G.dictionaryRatio(fixed.text, vocab, subsMap); }
              } catch (e) { console.warn('Word repair unavailable:', e.message); }
            }
            p.ocr = {
              rawText: res.chosen.rawText || '', fixes: fixes, layout: pc.layout || null, flipped: !!res.chosen.flipped,
              text: res.chosen.text, engine: res.chosen.engine, dictRatio: res.chosen.dictRatio,
              readable: res.chosen.readable || '', legibility: res.chosen.legibility || null, notes: res.chosen.notes || '', contextWords: res.chosen.contextWords || [],
              candidates: res.candidates.map(c => ({ engine: c.engine, dictRatio: c.dictRatio, error: c.error || null, text: c.text || '' }))
            };
            res.candidates.forEach(c => addCost(s, c.cost));
            p.error = null;
            logEv(s, 'Page ' + (s.pages.indexOf(p) + 1) + ' read by ' + engineName(res.chosen.engine) +
              (p.ocr.legibility ? ' (handwriting ' + p.ocr.legibility + ')' : '') + ': ' + pct(res.chosen.dictRatio, 0) + ' recognisable words' +
              (p.ocr.flipped ? '; page was upside down and turned' : p.ocr.layout && Math.abs(p.ocr.layout.rotate || 0) > 45 ? '; page was sideways and turned' : '') +
              (fixes ? '; ' + fixes.length + ' misread word(s) repaired' : '') +
              (p.ocr.contextWords.length ? '; ' + p.ocr.contextWords.length + ' unclear word(s) recognised from the course vocabulary' : '') + '.');
          } catch (e) {
            console.error(e);
            p.error = e.message;
            logEv(s, 'Page ' + (s.pages.indexOf(p) + 1) + ' could not be read: ' + e.message);
            toast(label + ': ' + e.message, 7000);
          }
          n++;
          setProgress(n / total);
          save();
        }
        const finished = s.pages.every(p => p.ocr);
        if (finished) {
          if (canAIMap(s) && !stopRequested) {
            setProgress(n / total, s.name + ': sorting the answers into the rubric questions…');
            try { await mapScript(s); } catch (e) { if (SRV.handleAuthError) SRV.handleAuthError(e); logEv(s, 'Sorting answers with the agents failed (' + e.message + '); question numbers were used instead.'); toast(s.name + ': could not sort answers with the agents (' + e.message + '); question numbers were used instead.', 7000); }
          }
          compileScript(s);
          logCompile(s);
          s.status = 'review';
          if (!state.selectedId) state.selectedId = s.id;
          if (useAIMarking() && !stopRequested) {
            setProgress(n / total, s.name + ': marking answers against the rubric with AI…');
            try {
              await aiMarkScript(s, (q, k, second) => setProgress(n / total, second ? s.name + ': second look at the handwriting (' + k + ')…' : s.name + ': AI marked ' + k + ' of ' + rubric.questions.length + ' answers'));
              logMarking(s);
            } catch (e) { logEv(s, 'Marking by the agents stopped: ' + e.message); toast(s.name + ': AI marking stopped: ' + e.message, 7000); }
          } else if (!useAIMarking()) logEv(s, 'Marked with the ' + (state.settings.method === 'formula' ? 'two-part formula (similarity + keywords)' : 'formula') + '.');
          s.procMs = (s.procMs || 0) + (Date.now() - started);
        } else if (s.status === 'processing') s.status = 'new';
        renderScripts();
        if (stopRequested) break;
      }
      setProgress(1, stopRequested ? 'Stopped.' : 'Done. Open the Review tab to check and confirm marks.');
    } finally {
      busy = false;
      $('stopBtn').disabled = true;
      $('processAllBtn').disabled = false;
      save();
      renderScripts();
      updateCounts();
    }
  }

  // ------------------------------------------------------------ scripts tab

  const ENGINE_NAMES = { server: 'Adelani Agents', ocrspace: 'OCR.space', claude: 'AI reader', tesseract: 'Tesseract' };
  const engineName = e => ENGINE_NAMES[e] || e;

  function statusBadge(s) {
    const map = { new: ['grey', 'not processed'], processing: ['blue', 'processing…'], review: ['amber', 'awaiting review'], confirmed: ['green', 'confirmed'] };
    const m = map[s.status] || map.new;
    return el('span', { class: 'badge ' + m[0], text: m[1] });
  }

  function renderScripts() {
    const box = $('scriptList');
    box.innerHTML = '';
    if (!state.scripts.length) {
      box.append(el('div', { class: 'card muted', text: 'No scripts yet. Upload scans above, or click "Add demo script" to try the workflow.' }));
      return;
    }
    const qOpts = [['auto', 'auto (split on Q markers)']].concat(rubric.questions.map(q => [q.id, 'all ' + q.label]));
    state.scripts.forEach((s, si) => {
      const nameInput = el('input', { type: 'text', value: s.name, 'aria-label': 'Script name', onchange: e => { s.name = e.target.value.trim() || s.name; save(); updateScriptSelect(); } });
      const pages = el('div', { class: 'pages' });
      s.pages.forEach((p, pi) => {
        const img = el('img', { alt: p.name, loading: 'lazy', onclick: () => openPage(s, pi) });
        blobUrl(p.id).then(u => { if (u) img.src = u; });
        img.style.transform = 'rotate(' + p.rotation + 'deg)';
        const sel = el('select', { 'aria-label': 'Question for this page', disabled: s.status === 'confirmed', onchange: e => { p.assign = e.target.value; if (s.status === 'review') { remapAndCompile(s, true); toast('Answers rebuilt from OCR text.'); } save(); } },
          qOpts.map(([v, t]) => el('option', { value: v, text: t, selected: p.assign === v })));
        const ocrInfo = p.ocr
          ? el('span', { class: 'badge ' + (p.ocr.dictRatio >= 0.75 ? 'green' : p.ocr.dictRatio >= 0.5 ? 'amber' : 'red'), title: 'Share of recognisable words', text: engineName(p.ocr.engine) + ' · ' + pct(p.ocr.dictRatio, 0) })
          : p.error ? el('span', { class: 'badge red', title: p.error, text: 'error' }) : el('span', { class: 'badge grey', text: 'no OCR yet' });
        pages.append(el('div', { class: 'page-tile' }, img,
          el('div', { class: 'meta' },
            el('div', { class: 'row spread' }, el('span', { text: 'Page ' + (pi + 1) }), ocrInfo),
            sel,
            el('div', { class: 'row' },
              el('button', { class: 'btn small', title: 'Rotate 90°', disabled: s.status === 'confirmed', onclick: () => { p.rotation = (p.rotation + 90) % 360; p.ocr = null; if (s.status === 'review') s.status = 'new'; save(); renderScripts(); } }, '⟳'),
              pi > 0 ? el('button', { class: 'btn small', title: 'Move earlier', disabled: s.status === 'confirmed', onclick: () => { s.pages.splice(pi - 1, 0, s.pages.splice(pi, 1)[0]); if (s.status === 'review') remapAndCompile(s, true); save(); renderScripts(); } }, '◀') : null,
              el('button', { class: 'btn small danger', title: 'Remove page', disabled: s.status === 'confirmed', onclick: () => { if (!confirm('Remove this page?')) return; s.pages.splice(pi, 1); ST.deleteBlob(p.id); ST.deleteBlob(p.id + ':proc'); dropUrl(p.id); if (!s.pages.length) { state.scripts.splice(si, 1); } else if (s.status === 'review') remapAndCompile(s, true); save(); renderScripts(); updateCounts(); } }, '✕')
            ),
            p.ocr ? el('details', null, el('summary', { text: 'OCR text' }), el('div', { class: 'ocr-text', text: p.ocr.text || '(empty)' }),
              p.ocr.layout && (p.ocr.layout.rotate || p.ocr.flipped) ? el('div', { class: 'small muted', text: (Math.abs(p.ocr.layout.rotate || 0) > 45 ? 'Page was sideways; turned upright to read it' : p.ocr.flipped ? 'Page was upside down; turned upright to read it' : 'Page was tilted') + (p.ocr.layout.skew ? ' (straightened by ' + fmt(Math.abs(p.ocr.layout.skew), 1) + '°)' : '') + '.' }) : null,
              p.ocr.contextWords && p.ocr.contextWords.length ? el('div', { class: 'small muted', title: 'Unclear words the agents recognised as course terms from the rubric' }, 'Read with help from the course vocabulary: ' + p.ocr.contextWords.slice(0, 8).join(', ') + (p.ocr.contextWords.length > 8 ? ' …' : '')) : null,
              p.ocr.fixes && p.ocr.fixes.length ? el('div', { class: 'small muted', title: p.ocr.fixes.map(f => f.from + ' → ' + f.to).join(', ') }, p.ocr.fixes.length + ' misread word' + (p.ocr.fixes.length === 1 ? '' : 's') + ' repaired: ' + p.ocr.fixes.slice(0, 6).map(f => f.from + ' → ' + f.to).join(', ') + (p.ocr.fixes.length > 6 ? ' …' : '')) : null,
              p.ocr.candidates && p.ocr.candidates.length > 1 ? el('div', { class: 'small muted' }, p.ocr.candidates.map(c => engineName(c.engine) + ': ' + (c.error ? 'error' : pct(c.dictRatio, 0))).join(' · ')) : null) : null
          )));
      });
      const addPages = el('label', { class: 'btn small' }, '+ pages', el('input', { type: 'file', multiple: true, accept: 'image/*,application/pdf,.pdf', onchange: async e => {
        const files = Array.from(e.target.files);
        for (const f of files) {
          const pg = /\.pdf$/i.test(f.name) ? await O.renderPdf(f) : [{ name: f.name, blob: await O.normaliseImage(f) }];
          for (const x of pg) { const id = uid('p'); await ST.putBlob(id, x.blob); s.pages.push({ id: id, name: x.name, rotation: 0, assign: 'auto', ocr: null }); }
        }
        if (s.status === 'review') s.status = 'new';
        save(); renderScripts();
      } }));
      const addPhoto = el('label', { class: 'btn small', title: 'Photograph another page with the camera' }, '📷 + page', el('input', { type: 'file', accept: 'image/*', capture: 'environment', onchange: e => { const f = e.target.files[0]; e.target.value = ''; addPhotoToScript(s, f); } }));
      const t = s.status === 'review' || s.status === 'confirmed' ? scriptTotals(s) : null;
      box.append(el('div', { class: 'script-card' },
        el('div', { class: 'row spread' },
          el('div', { class: 'row' }, el('strong', { text: '#' + (si + 1) }), nameInput, statusBadge(s),
            t ? el('span', { class: 'small muted', text: 'Total ' + fmtMark(t.final) + ' / ' + fmtMark(t.max) }) : null),
          el('div', { class: 'row' },
            s.status !== 'confirmed' ? addPhoto : null,
            s.status !== 'confirmed' ? addPages : null,
            el('button', { class: 'btn small primary', disabled: busy || s.status === 'confirmed', onclick: () => processScripts([s], s.status === 'review') }, s.status === 'review' ? 'Re-run OCR' : 'Run OCR & score'),
            s.status === 'review' || s.status === 'confirmed' ? el('button', { class: 'btn small', onclick: () => { state.selectedId = s.id; switchTab('review'); } }, 'Review →') : null,
            el('button', { class: 'btn small danger', onclick: () => deleteScript(s) }, 'Delete'))),
        serverAI && state.settings.engine !== 'tesseract' && s.status !== 'confirmed' && s.pages.some(p => p.ocr && p.ocr.engine === 'tesseract')
          ? el('div', { class: 'notice warn small' }, el('strong', { text: 'Read by the offline engine, which cannot read cursive. ' }), 'Click "Re-run OCR" to read these pages with Adelani Super Intelligent Agents.')
          : null,
        pages));
    });
  }

  function deleteScript(s) {
    if (!confirm('Delete script "' + s.name + '" and its pages?')) return;
    s.pages.forEach(p => { ST.deleteBlob(p.id); ST.deleteBlob(p.id + ':proc'); dropUrl(p.id); dropUrl(p.id + ':proc'); });
    state.scripts = state.scripts.filter(x => x !== s);
    if (state.selectedId === s.id) state.selectedId = null;
    save(); renderScripts(); updateCounts();
  }

  async function openPage(s, pi, processed) {
    const p = s.pages[pi];
    const id = processed ? p.id + ':proc' : p.id;
    const u = await blobUrl(id);
    $('modalTitle').textContent = s.name + ' — page ' + (pi + 1) + (processed ? ' (processed)' : '');
    const body = $('modalBody');
    body.innerHTML = '';
    if (u) {
      const img = el('img', { src: u, alt: 'Page ' + (pi + 1) });
      if (!processed) img.style.transform = 'rotate(' + p.rotation + 'deg)';
      body.append(img);
    } else body.append(el('p', { text: 'Image not available.' }));
    $('modal').classList.remove('hidden');
  }

  function updateCounts() { $('countScripts').textContent = state.scripts.length; }

  // ------------------------------------------------------------ demo page

  async function addDemoScript() {
    const answers = [
      'Q1 The CIA triad has three parts. Confidentiality means data is kept',
      'secret so that only authorised users can access it, e.g. by encryption.',
      'Integrity means the data is accurate and not altered by unauthorised',
      'people. Availability means the system is accessible when needed.',
      '',
      'Q2 Chain of custody is a record of who collected and handled the',
      'evidence and when. It shows the evidence was not tampered with so',
      'it is admissible in court. Investigators make a forensic image.',
      '',
      'Q3 Phases of ethical hacking: reconnaissance to gather information,',
      'scanning for open ports, gaining access, maintaining access and',
      'covering tracks. A report is given to the organisation.',
      '',
      'Q4 Phishing is a fake email that tricks users into giving their',
      'passwords or clicking links. Prevent it by awareness training.'
    ];
    const c = el('canvas');
    c.width = 1700; c.height = 2200;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fbfaf5'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = 'rgba(80,120,200,.25)';
    for (let y = 150; y < c.height; y += 64) { ctx.beginPath(); ctx.moveTo(60, y + 16); ctx.lineTo(c.width - 60, y + 16); ctx.stroke(); }
    ctx.fillStyle = '#1d2a6b';
    ctx.font = '40px "Segoe Print", "Bradley Hand", "Comic Sans MS", "Chalkboard SE", "Comic Neue", cursive';
    ctx.fillText('Candidate: DEMO-001        Course: Intro to Cyber Security', 90, 110);
    ctx.font = '42px "Segoe Print", "Bradley Hand", "Comic Sans MS", "Chalkboard SE", "Comic Neue", cursive';
    let y = 214;
    answers.forEach(line => {
      ctx.save();
      ctx.translate(90 + Math.random() * 8, y);
      ctx.rotate((Math.random() - 0.5) * 0.008);
      ctx.fillText(line, 0, 0);
      ctx.restore();
      y += 64 * (line ? 1 : 0.6);
    });
    const blob = await O.canvasToBlob(c, 'image/jpeg', 0.9);
    const id = uid('p');
    await ST.putBlob(id, blob);
    state.scripts.push({ id: uid('s'), name: 'DEMO-001', created: Date.now(), pages: [{ id: id, name: 'demo.jpg', rotation: 0, assign: 'auto', ocr: null }], status: 'new', answers: {}, unassigned: '', timeMs: 0 });
    save(); renderScripts(); updateCounts();
    toast('Demo script added. Click "Run OCR & score".');
  }

  // ------------------------------------------------------------ review tab

  function reviewable() { return state.scripts.filter(s => s.status === 'review' || s.status === 'confirmed'); }

  function updateScriptSelect() {
    const sel = $('scriptSelect');
    const list = reviewable();
    sel.innerHTML = '';
    list.forEach(s => sel.append(el('option', { value: s.id, text: (s.status === 'confirmed' ? '✓ ' : '• ') + s.name, selected: s.id === state.selectedId })));
  }

  function timerPause() {
    if (timerStart === null) return;
    const s = state.scripts.find(x => x.id === timerStart.id);
    if (s) s.timeMs = (s.timeMs || 0) + (Date.now() - timerStart.t);
    timerStart = null;
    save();
  }
  function timerResume() {
    timerPause();
    const s = selected();
    if (currentTab === 'review' && s && s.status === 'review' && document.visibilityState === 'visible') timerStart = { id: s.id, t: Date.now() };
  }
  function timerDisplay() {
    const s = selected();
    if (!s || currentTab !== 'review') return;
    let ms = s.timeMs || 0;
    if (timerStart && timerStart.id === s.id) ms += Date.now() - timerStart.t;
    $('timer').textContent = mmss(ms);
  }

  let reviewCopying = [];

  function renderReview() {
    const list = reviewable();
    $('reviewEmpty').classList.toggle('hidden', list.length > 0);
    $('reviewArea').classList.toggle('hidden', list.length === 0);
    if (!list.length) return;
    if (!selected() || !list.includes(selected())) state.selectedId = list[0].id;
    const s = selected();
    ensureAnswers(s);
    updateScriptSelect();
    viewer.pageIdx = Math.min(viewer.pageIdx, s.pages.length - 1);
    renderViewer(s);
    $('unassignedText').value = s.unassigned || '';
    $('unassignedText').disabled = s.status === 'confirmed';
    $('unassignedCount').textContent = s.unassigned ? '(' + s.unassigned.split(/\s+/).filter(Boolean).length + ' words)' : '(none)';
    $('resegmentBtn').disabled = s.status === 'confirmed';
    const cards = $('questionCards');
    cards.innerHTML = '';
    cardUpdaters.clear();
    reviewCopying = copyingPairs().filter(pr => pr.a.script === s.id || pr.b.script === s.id);
    rubric.questions.forEach(q => cards.append(questionCard(s, q)));
    renderScriptBar(s);
    timerResume();
    timerDisplay();
  }

  function renderScriptBar(s) {
    const t = scriptTotals(s);
    $('totSuggested').textContent = fmtMark(t.suggested) + ' / ' + fmtMark(t.max);
    $('totFinal').textContent = fmtMark(t.final) + ' / ' + fmtMark(t.max);
    const d = $('totDecision');
    d.className = 'badge ' + (t.pass ? 'green' : 'red');
    d.textContent = (t.pass ? 'Pass' : 'Fail') + ' (pass mark ' + fmtMark(t.passMark) + ')';
    const st = $('scriptStatus');
    const pending = rubric.questions.filter(q => s.answers[q.id] && s.answers[q.id].status === 'pending').length;
    if (s.status === 'confirmed') { st.className = 'badge green'; st.textContent = 'Confirmed'; }
    else { st.className = 'badge amber'; st.textContent = pending ? pending + ' question' + (pending > 1 ? 's' : '') + ' to review' : 'All reviewed — confirm'; }
    $('confirmBtn').textContent = s.status === 'confirmed' ? 'Reopen script' : 'Confirm script';
    $('acceptAllBtn').disabled = s.status === 'confirmed';
    const aiPending = useAIMarking() && s.status !== 'confirmed' && rubric.questions.some(q => s.answers[q.id] && s.answers[q.id].result && s.answers[q.id].result.aiPending);
    $('aiMarkAllBtn').classList.toggle('hidden', !aiPending);
    const flags = $('scriptFlags');
    flags.innerHTML = '';
    if (t.nearPass) flags.append(el('div', { class: 'notice warn' }, el('strong', { text: 'Re-mark in full: ' }), 'the suggested total (' + fmtMark(t.suggested) + ') is within ' + fmtMark(state.settings.bandPct / 100 * t.max) + (state.settings.bandPct / 100 * t.max === 1 ? ' mark' : ' marks') + ' of the pass mark. Errors near the pass mark change decisions.'));
    const counts = { red: 0, amber: 0 };
    rubric.questions.forEach(q => { const a = s.answers[q.id]; if (a && a.result && (a.text || '').trim() && counts[a.result.confidence] !== undefined) counts[a.result.confidence]++; });
    if (rubric.answerAny) flags.append(el('div', { class: 'small' }, el('strong', { text: 'Best ' + rubric.answerAny + ' of ' + rubric.groups.length + ' count: ' }),
      t.perGroup.map(p => el('span', { class: 'chip' + (t.counted.includes(p.number) ? ' hit' : ''), title: t.counted.includes(p.number) ? 'Counted in the total' : 'Not counted (lower mark)' },
        p.label + ' ' + fmtMark(p.mark) + '/' + fmtMark(p.max) + (t.counted.includes(p.number) ? '' : ' (not counted)')))));
    if (counts.red || counts.amber) flags.append(el('div', { class: 'small muted', text: 'Check first: ' + counts.red + ' red and ' + counts.amber + ' amber question(s).' }));
    if (s.mappedBy === 'agents') flags.append(el('div', { class: 'notice info small' }, el('strong', { text: 'Answers sorted into questions by Adelani Super Intelligent Agents' }),
      ' (by the student\'s question numbers, and by content where numbers are missing). Check the "Unassigned text" box for anything left over.',
      s.aiMap && s.aiMap.notes && s.aiMap.notes.length ? el('ul', null, s.aiMap.notes.map(n => el('li', { text: n }))) : null));
    if (!s.markersFound && rubric.questions.length > 1 && s.pages.every(p => p.assign === 'auto')) flags.append(el('div', { class: 'notice warn', text: 'No question markers (Q1, Question 2 …) were found. Assign pages to questions on the Scripts tab, or paste text into each question below.' }));
  }

  async function renderViewer(s) {
    const tabs = $('pageTabs');
    tabs.innerHTML = '';
    s.pages.forEach((p, i) => tabs.append(el('button', { class: 'btn small' + (i === viewer.pageIdx ? ' primary' : ''), onclick: () => { viewer.pageIdx = i; renderViewer(s); } }, 'p' + (i + 1) + (p.assign !== 'auto' ? ' · Q' + p.assign : ''))));
    const p = s.pages[viewer.pageIdx];
    const img = $('stageImg');
    if (!p) { img.removeAttribute('src'); return; }
    const processed = $('showProcessed').checked;
    let u = await blobUrl(processed ? p.id + ':proc' : p.id);
    if (!u && processed) u = await blobUrl(p.id);
    img.src = u || '';
    img.style.width = (viewer.zoom * 100) + '%';
    img.style.transform = processed ? '' : (p.rotation ? 'rotate(' + p.rotation + 'deg)' : '');
  }

  function highlightNodes(text, matched) {
    const found = new Set();
    matched.forEach(m => m.found.split(' ').forEach(w => found.add(w)));
    const frag = document.createDocumentFragment();
    String(text).split(/(\s+)/).forEach(part => {
      if (!part) return;
      const norm = G.normalizeText(part, subsMap);
      if (norm.length && norm.some(t => found.has(t))) frag.append(el('mark', { text: part }));
      else frag.append(part);
    });
    return frag;
  }

  function questionCard(s, q) {
    const a = s.answers[q.id];
    const locked = s.status === 'confirmed';
    const card = el('article', { class: 'qcard', id: 'q-' + q.id });
    const confBadge = el('span', { class: 'badge' });
    const statusBadgeEl = el('span', { class: 'badge' });
    const suggestEl = el('span', { class: 'suggest' });
    const finalInput = el('input', { type: 'number', min: 0, max: q.max, step: state.settings.step || 0.25, 'aria-label': 'Final mark for ' + q.label, disabled: locked });
    const acceptBtn = el('button', { class: 'btn small primary', disabled: locked }, 'Accept');
    const reasonSel = el('select', { 'aria-label': 'Reason for change', disabled: locked },
      el('option', { value: 'text', text: 'Reason: OCR text corrected' }),
      el('option', { value: 'judgement', text: 'Reason: different judgement of quality' }),
      el('option', { value: 'other', text: 'Reason: other' }));
    const reasonWrap = el('div', { class: 'row hidden' }, reasonSel);
    const textArea = el('textarea', { rows: 8, value: a.text, 'aria-label': 'Recognised text for ' + q.label, disabled: locked, spellcheck: true });
    const metrics = el('div');
    const hl = el('div', { class: 'highlight' });
    const aiPanel = el('div', { class: 'ai-panel' });
    const mathBox = el('div');
    const aiBtn = el('button', { class: 'btn small', disabled: locked, title: 'Ask the agents to mark this answer against the rubric' }, 'Mark with agents');
    const lookBtn = el('button', { class: 'btn small', disabled: locked, title: 'Mark again with the photographed pages, so the agents read the handwriting itself' }, 'Check handwriting');
    const noteInput = el('input', { type: 'text', maxlength: 300, placeholder: 'Why? (optional; teaches the agents for this course)', 'aria-label': 'Note for the agents on why the mark changed', disabled: locked, value: a.note || '', style: 'flex:1;min-width:180px' });
    reasonWrap.append(noteInput);
    const formulaWrap = el('details', null, el('summary', { text: 'Formula cross-check (similarity + keywords)' }), metrics);

    function renderAIPanel() {
      aiPanel.innerHTML = '';
      const ai = a.ai && a.ai.key === aiKey(a.text, q) ? a.ai : null;
      aiPanel.append(el('div', { class: 'row spread' },
        el('strong', { text: ai ? 'Adelani Agents · examiner mark: ' + fmtMark(ai.mark) + ' / ' + fmtMark(q.max) : 'Adelani Super Intelligent Agents' }),
        ai ? el('span', { class: 'badge ' + ({ high: 'green', medium: 'blue', low: 'amber' }[ai.confidence] || 'grey'), text: ai.confidence + ' confidence' }) : null,
        el('div', { class: 'row' }, ai && (a.text || '').trim() && !ai.withImages && serverAI ? lookBtn : null, aiBtn)));
      if (ai) aiPanel.append(el('div', { class: 'row', style: 'gap:6px;margin:4px 0' },
        el('span', { class: 'badge grey', text: modeName(ai.mode) + ' marking' }),
        ai.withImages ? el('span', { class: 'badge green', title: 'The agents looked at the photographed pages, not only the typed text', text: '✓ Checked against the handwriting' }) : null,
        ai.precedentsUsed ? el('span', { class: 'badge blue', title: 'Earlier confirmed decisions of this course\'s examiners on this question guided the mark', text: 'Guided by ' + ai.precedentsUsed + ' examiner decision' + (ai.precedentsUsed === 1 ? '' : 's') }) : null));
      if (!ai) {
        aiPanel.append(el('p', { class: 'small muted', text: a.aiError ? 'Failed: ' + a.aiError : a.ai ? 'The text or rubric changed after the agents marked this answer.' : 'Not marked by the agents yet.' }));
        aiBtn.textContent = 'Mark with agents';
        return;
      }
      aiBtn.textContent = 'Re-mark';
      const c = a.result.calc;
      if (c) {
        aiPanel.append(el('div', { class: 'three-part active' },
          el('div', { class: 'small' }, el('strong', { text: 'Calculation marking (suggested mark): ' }),
            'method ' + fmtMark(c.method || 0) + ' / ' + fmtMark(c.stepsTotal) + ' + final answer ' + fmtMark(c.answer || 0) + ' / ' + fmtMark(c.answerMarks) + ' = ' + fmtMark(a.result.suggested)),
          c.check.available ? el('div', { class: 'small', style: 'margin-top:4px' }, el('strong', { text: 'Independent answer check: ' }),
            c.check.details.map(d => el('span', { class: 'chip ' + (d.ok ? 'hit' : 'miss'), text: (d.label ? d.label + ': ' : '') + 'expected ' + d.expected + ', found ' + (d.found || '—') + (d.ok ? ' ✓' : ' ✗') }))) :
            el('div', { class: 'small muted', text: 'No expected final answer in the rubric, so the agents judged the answer.' }),
          el('div', { class: 'small muted', text: 'Method marks by the agents (with follow-through); final-answer marks by the app\'s own check against the rubric' + (q.toleranceText ? ' (tolerance ' + q.toleranceText + ')' : ' (tolerance 0.5%)') + '.' })));
      }
      const t = c ? null : a.result.three;
      if (t) {
        const wv = t.weights.map(x => fmt(x, 2));
        aiPanel.append(el('div', { class: 'three-part' + (a.result.method === 'formula3' ? ' active' : '') },
          el('div', { class: 'small' }, el('strong', { text: 'Three-part formula' + (a.result.method === 'formula3' ? ' (suggested mark)' : ' (cross-check)') + ': ' }),
            'S = M × [w₁C + w₂K + w₃A] = ' + fmtMark(q.max) + ' × [' + wv[0] + '×' + fmt(t.C) + ' + ' + wv[1] + '×' + fmt(t.K) + ' + ' + wv[2] + '×' + fmt(t.A) + '] = ' + fmt(t.raw) + ' → ' + fmtMark(t.suggested)),
          el('div', { class: 'small muted', text: 'C = semantic similarity · K = ' + (t.agentsK ? 'share of rubric points the student showed (judged by meaning by the agents)' : 'keyword/concept coverage') + ' · A = factual & conceptual accuracy' + (t.capped ? ' · capped at M × A because the answer is mostly inaccurate' : '') })));
      }
      if (ai.readingNotes && ai.readingNotes.length) aiPanel.append(el('div', { class: 'small', style: 'margin-top:6px' }, el('strong', { text: 'How the agents read unclear words: ' }), el('ul', { class: 'reasons' }, ai.readingNotes.map(x => el('li', { text: x })))));
      if (ai.inaccuracies && ai.inaccuracies.length) aiPanel.append(el('div', { class: 'small', style: 'margin-top:6px' }, el('strong', { text: 'Inaccuracies found: ' }), el('ul', { class: 'reasons' }, ai.inaccuracies.map(x => el('li', { text: x })))));
      aiPanel.append(el('p', { class: 'small', text: ai.rationale }));
      if (ai.criteria && ai.criteria.length) {
        aiPanel.append(el('table', null,
          el('tr', null, el('th', { text: 'Rubric point' }), el('th', { text: 'Marks' }), el('th', { text: 'Evidence in the answer' })),
          ai.criteria.map(c => el('tr', null, el('td', { text: c.point }), el('td', { text: fmtMark(c.awarded) + '/' + fmtMark(c.available) }), el('td', { text: c.evidence })))));
      }
      if (ai.feedback) aiPanel.append(el('p', { class: 'small', style: 'margin-top:6px' }, el('strong', { text: 'Feedback for the student: ' }), ai.feedback));
    }
    aiBtn.addEventListener('click', async () => {
      aiBtn.disabled = true;
      aiBtn.textContent = 'Marking…';
      try { await aiMarkAnswer(a, q, s, !!(a.ai && a.ai.withImages)); logEv(s, q.label + ' re-marked by the agents: ' + fmtMark(a.ai.mark) + ' / ' + fmtMark(q.max) + ' (' + modeName(a.ai.mode) + ').'); } catch (e) { if (!(SRV.handleAuthError && SRV.handleAuthError(e))) { a.aiError = e.message; scoreAnswer(a, q); } }
      aiBtn.disabled = locked;
      afterChange();
    });
    lookBtn.addEventListener('click', async () => {
      lookBtn.disabled = true;
      lookBtn.textContent = 'Looking…';
      a.pages = answerPages(s, q, a.verbatim);
      if (!a.pages.length) toast('No page could be matched to this answer; assign its page on the Scripts tab first.', 6000);
      else try { await aiMarkAnswer(a, q, s, true); logEv(s, q.label + ' checked against the handwriting by the agents: ' + fmtMark(a.ai.mark) + ' / ' + fmtMark(q.max) + '.'); } catch (e) { if (!(SRV.handleAuthError && SRV.handleAuthError(e))) toast('Could not check the handwriting: ' + e.message, 6000); }
      lookBtn.disabled = locked;
      lookBtn.textContent = 'Check handwriting';
      afterChange();
    });
    noteInput.addEventListener('change', () => { a.note = noteInput.value.trim().slice(0, 300); save(); });

    function update() {
      const r = a.result;
      card.className = 'qcard ' + r.confidence;
      confBadge.className = 'badge ' + r.confidence;
      confBadge.textContent = { green: 'Confident', amber: 'Check', red: 'Check carefully' }[r.confidence];
      const sm = { pending: ['grey', 'Not reviewed'], accepted: ['green', 'Accepted'], changed: ['blue', 'Changed'] }[a.status] || ['grey', a.status];
      statusBadgeEl.className = 'badge ' + sm[0];
      statusBadgeEl.textContent = sm[1];
      suggestEl.textContent = fmtMark(r.suggested) + ' / ' + fmtMark(q.max);
      if (document.activeElement !== finalInput) finalInput.value = fmtMark(effective(a));
      const overridden = a.status !== 'pending' && Math.abs(effective(a) - a.originalSuggested) > 1e-9;
      reasonWrap.classList.toggle('hidden', !overridden);
      if (overridden) {
        if (!a.reason) a.reason = a.textEdited ? 'text' : 'judgement';
        reasonSel.value = a.reason;
      }
      metrics.innerHTML = '';
      const bar = (label, v, title) => el('div', { class: 'metric-row', title: title },
        el('span', { text: label }), el('div', { class: 'bar' }, el('div', { style: 'width:' + Math.round((v || 0) * 100) + '%' })), el('strong', { text: v === null ? 'n/a' : fmt(v) }));
      metrics.append(...[
        bar('Similarity (cos)', r.cosine, 'Cosine similarity between the answer and the model answer'),
        bar('Keyword coverage', r.coverage, 'Share of keyword groups found'),
        el('div', { class: 'small muted', text: 'Raw score ' + fmt(r.raw) + ' → rounded ' + fmtMark(r.formula) + (a.textEdited ? ' · tool score on unedited OCR text: ' + fmtMark(a.originalSuggested) : '') + ' · ' + r.wordCount + ' words' }),
        el('div', { style: 'margin-top:6px' }, el('div', { class: 'small', text: 'Matched keywords' }),
          r.matched.length ? r.matched.map(m => el('span', { class: 'chip hit', title: 'Matched "' + m.found + '" (similarity ' + fmt(m.similarity) + ')' }, m.keyword + (m.found !== m.keyword.replace(/\*$/, '') ? ' ← ' + m.found : ''))) : el('span', { class: 'small muted', text: 'none' })),
        el('div', { style: 'margin-top:4px' }, el('div', { class: 'small', text: 'Missing keywords' }),
          r.missed.length ? r.missed.map(m => el('span', { class: 'chip miss' }, m.keywords.join(' | '))) : el('span', { class: 'small muted', text: 'none' })),
        r.reasons.length ? el('ul', { class: 'reasons' }, r.reasons.map(x => el('li', { text: x }))) : null
      ].filter(Boolean));
      hl.innerHTML = '';
      hl.append(a.text.trim() ? highlightNodes(a.text, r.matched) : el('span', { class: 'muted', text: '(no text)' }));
      mathBox.innerHTML = '';
      mathBox.append(mathEl(a.text || '(no text)'));
      const aiOn = useAIMarking();
      aiPanel.classList.toggle('hidden', !aiOn);
      formulaWrap.open = !aiOn;
      if (aiOn) {
        renderAIPanel();
        if (r.reasons.length) aiPanel.append(el('ul', { class: 'reasons' }, r.reasons.map(x => el('li', { text: x }))));
      }
    }

    function afterChange() {
      update();
      renderScriptBar(s);
      save();
    }

    let tmr = null;
    textArea.addEventListener('input', () => {
      clearTimeout(tmr);
      tmr = setTimeout(() => {
        a.text = textArea.value;
        a.textEdited = a.text !== a.ocrText;
        scoreAnswer(a, q);
        if (a.status === 'accepted') { a.status = 'pending'; a.final = null; }
        afterChange();
      }, 250);
    });
    finalInput.addEventListener('change', () => {
      let v = parseFloat(finalInput.value);
      if (!isFinite(v)) { finalInput.value = fmtMark(effective(a)); return; }
      v = Math.max(0, Math.min(q.max, v));
      a.final = v;
      a.status = Math.abs(v - a.result.suggested) < 1e-9 ? 'accepted' : 'changed';
      a.reason = '';
      finalInput.value = fmtMark(v);
      afterChange();
    });
    acceptBtn.addEventListener('click', () => {
      a.final = a.result.suggested;
      a.status = 'accepted';
      a.reason = '';
      afterChange();
    });
    reasonSel.addEventListener('change', () => { a.reason = reasonSel.value; save(); });

    const assignedPage = s.pages.findIndex(p => p.assign === q.id);
    card.append(
      el('header', null,
        el('h3', { text: q.label + (q.title ? ' — ' + q.title : '') }),
        confBadge, statusBadgeEl,
        reviewCopying.filter(pr => pr.qid === q.id).map(pr => {
          const other = pr.a.script === s.id ? pr.b : pr.a;
          return el('button', { class: 'badge ' + (pr.level === 'likely' ? 'red' : 'amber'), type: 'button', style: 'cursor:pointer;border:none', title: 'Compare the two answers', onclick: () => showCompare(pr) },
            '⚠ ' + (pr.level === 'likely' ? 'Likely copied' : 'Possible copying') + ': matches ' + other.scriptName + ' (' + Math.round(pr.containment * 100) + '%)');
        }),
        assignedPage >= 0 ? el('button', { class: 'btn small', onclick: () => { viewer.pageIdx = assignedPage; renderViewer(s); } }, 'Show page') : null),
      el('div', { class: 'qbody' },
        el('div', { class: 'stack' },
          el('div', { class: 'row spread' }, el('span', { class: 'small', text: a.readable ? 'Answer, readable version (edit to correct; the formula score updates, then re-mark with the agents)' : 'Recognised text (edit to correct OCR errors; the score updates)' }),
            el('button', { class: 'btn small', disabled: locked, title: 'Restore the OCR output', onclick: () => { textArea.value = a.ocrText; textArea.dispatchEvent(new Event('input')); } }, 'Reset')),
          textArea,
          q.type === 'calculation' || /\$/.test(a.text) ? el('details', { open: q.type === 'calculation' }, el('summary', { text: 'Working, typeset' }), mathBox) : null,
          a.verbatim && a.verbatim !== a.text ? el('details', null, el('summary', { text: 'Exact transcription (as the student wrote it)' }), el('div', { class: 'highlight', text: a.verbatim })) : null,
          el('details', null, el('summary', { text: 'Matched words in context' }), hl),
          el('details', null, el('summary', { text: q.type === 'calculation' ? 'Model answer (worked solution)' : 'Model answer' }), mathEl(q.model))),
        el('div', { class: 'stack' },
          el('div', { class: 'mark-box' }, el('span', { class: 'small muted', text: 'Suggested' }), suggestEl),
          el('div', { class: 'mark-box' }, el('span', { class: 'small muted', text: 'Final mark' }), finalInput, acceptBtn),
          reasonWrap,
          aiPanel,
          formulaWrap))
    );
    update();
    cardUpdaters.set(q.id, update);
    return card;
  }

  function moveScript(dir) {
    const list = reviewable();
    const i = list.findIndex(s => s.id === state.selectedId);
    const n = list[i + dir];
    if (!n) return;
    timerPause();
    state.selectedId = n.id;
    viewer.pageIdx = 0;
    save();
    renderReview();
    window.scrollTo(0, 0);
  }

  // ------------------------------------------------------------ results tab

  // ------------------------------------------------------------ copying between scripts

  function copyingPairs() {
    const entries = [];
    reviewable().forEach(s => rubric.questions.forEach(q => {
      const a = s.answers[q.id];
      if (a) entries.push({ script: s.id, scriptName: s.name, qid: q.id, text: a.verbatim || a.text });
    }));
    return G.findCopying(entries, rubric.questions);
  }

  function showCompare(pair) {
    const q = qById(pair.qid);
    $('modalTitle').textContent = (q ? q.label : 'Q' + pair.qid) + ': ' + pair.a.scriptName + ' and ' + pair.b.scriptName;
    const body = $('modalBody');
    body.innerHTML = '';
    body.append(
      el('p', { class: 'small' }, el('span', { class: 'badge ' + (pair.level === 'likely' ? 'red' : 'amber'), text: pair.level === 'likely' ? 'Likely copied' : 'Possible copying' }),
        ' ' + Math.round(pair.containment * 100) + '% of the shorter answer\'s own wording is shared; longest identical passage: ' + pair.longestRun + ' words.'),
      el('div', { class: 'notice warn small' }, el('strong', { text: 'Identical passage: ' }), '"' + pair.passage + '"'),
      el('div', { class: 'grid2' },
        el('div', null, el('h3', { text: pair.a.scriptName }), el('div', { class: 'highlight', style: 'max-height:none', text: pair.a.text })),
        el('div', null, el('h3', { text: pair.b.scriptName }), el('div', { class: 'highlight', style: 'max-height:none', text: pair.b.text }))));
    $('modal').classList.remove('hidden');
  }

  function renderCopying() {
    const out = $('copyingOut');
    out.innerHTML = '';
    if (reviewable().length < 2) { out.append(el('p', { class: 'small muted', text: 'Needs at least two processed scripts.' })); return; }
    const pairs = copyingPairs();
    if (!pairs.length) { out.append(el('p', { class: 'small', text: '✓ No signs of copying between the ' + reviewable().length + ' processed scripts.' })); return; }
    out.append(el('div', { class: 'table-wrap' }, el('table', { class: 'data' },
      el('thead', null, el('tr', null, ['Question', 'Scripts', 'Shared wording', 'Longest identical passage', 'Assessment', ''].map(h => el('th', { text: h })))),
      el('tbody', null, pairs.map(pr => el('tr', null,
        el('td', { text: (qById(pr.qid) || {}).label || pr.qid }),
        el('td', { text: pr.a.scriptName + ' ↔ ' + pr.b.scriptName }),
        el('td', { class: 'num', text: Math.round(pr.containment * 100) + '%' }),
        el('td', { class: 'small', text: pr.longestRun + ' words: "' + pr.passage.split(' ').slice(0, 14).join(' ') + (pr.longestRun > 14 ? '…' : '') + '"' }),
        el('td', null, el('span', { class: 'badge ' + (pr.level === 'likely' ? 'red' : 'amber'), text: pr.level === 'likely' ? 'Likely copied' : 'Possible copying' })),
        el('td', null, el('button', { class: 'btn small', type: 'button', onclick: () => showCompare(pr) }, 'Compare'))))))));
  }

  // ------------------------------------------------------------ learning from examiners

  /** Send the examiner's confirmed decisions (agreements and corrections) to the course memory. */
  async function learnFrom(s, qs) {
    if (!learning()) return;
    const items = qs.map(q => {
      const a = s.answers[q.id];
      if (!a || !a.result || !(a.text || '').trim() || !(a.ai && a.ai.key === aiKey(a.text, q))) return null;
      const overridden = Math.abs(effective(a) - a.result.suggested) > 1e-9;
      return {
        id: hashStr(qKey(q) + '|' + a.text), qkey: qKey(q), label: q.label, answer: a.text.slice(0, 1500),
        aiMark: a.result.suggested, finalMark: effective(a), max: q.max, mode: state.settings.markMode || 'standard',
        reason: overridden ? (a.reason || (a.textEdited ? 'text' : 'judgement')) : '', note: overridden ? (a.note || '') : ''
      };
    }).filter(Boolean);
    if (!items.length) return;
    try {
      const r = await SRV.api('memory/record', { course: state.settings.course, items: items });
      s.learnt = { count: r.saved, at: Date.now() };
      logEv(s, 'The agents learnt from ' + r.saved + ' examiner decision(s) for ' + state.settings.course + '.');
      state.memoryStats = r;
      save();
      const corr = items.filter(i => Math.abs(i.finalMark - i.aiMark) > 1e-9).length;
      toast('The agents learnt from ' + r.saved + ' decision' + (r.saved === 1 ? '' : 's') + (corr ? ' (' + corr + ' correction' + (corr === 1 ? '' : 's') + ')' : '') + ' for ' + state.settings.course + '.', 5000);
      if (currentTab === 'settings') renderMemory();
    } catch (e) {
      if (SRV.handleAuthError) SRV.handleAuthError(e);
      toast('Could not save these decisions to the course memory: ' + e.message, 6000);
    }
  }

  async function renderMemory() {
    const box = $('memoryStatus');
    if (!box) return;
    box.innerHTML = '';
    if (!serverAI) return;
    if (!courseSet()) { box.append(el('span', { class: 'small muted', text: 'Enter the course code to let the agents learn from your marking.' })); return; }
    try {
      const r = await SRV.api('memory?course=' + encodeURIComponent(state.settings.course));
      state.memoryStats = r;
      box.append(el('span', { class: 'small', text: r.total
        ? 'Course memory for ' + state.settings.course + ': ' + r.total + ' confirmed decision' + (r.total === 1 ? '' : 's') + ' on ' + r.questions + ' question' + (r.questions === 1 ? '' : 's') + ' (' + r.corrected + ' correction' + (r.corrected === 1 ? '' : 's') + ', ' + r.accepted + ' agreement' + (r.accepted === 1 ? '' : 's') + '; ' + r.mine + ' yours).'
        : 'No decisions remembered for ' + state.settings.course + ' yet. Confirm scripts on the Review tab to teach the agents.' }));
    } catch (e) { box.append(el('span', { class: 'small muted', text: 'Course memory unavailable: ' + e.message })); }
  }

  async function refineFromMemory() {
    if (!courseSet()) { toast('Enter the course code in Settings first.'); switchTab('settings'); return; }
    const btn = $('refineBtn');
    btn.disabled = true;
    const label = btn.textContent;
    btn.textContent = 'Studying the corrections…';
    try {
      const r = await SRV.api('ai/refine', { course: state.settings.course, questions: rubric.questions.map(q => ({ qkey: qKey(q), label: q.label.replace(/^Q/i, ''), title: q.title || '', max: q.max, model: q.model, keywordGroups: q.keywordGroups })) });
      if (!r.questions) toast('No examiner corrections yet for these questions. Confirm marked scripts first.', 6000);
      else if (!r.suggestions.length) toast('The examiners\' corrections on ' + r.questions + ' question(s) show no clear pattern to add to the rubric yet.', 6000);
      else {
        state.rubricSuggestions = r.suggestions.map(sg => Object.assign({}, sg, { status: 'pending', source: 'memory' }));
        save();
        renderRubric();
        toast(r.suggestions.length + ' suggestion(s) from the examiners\' corrections. Accept the ones you agree with.', 6000);
      }
    } catch (e) {
      if (SRV.handleAuthError) SRV.handleAuthError(e);
      toast('Could not suggest improvements: ' + e.message, 6000);
    }
    btn.disabled = false;
    btn.textContent = label;
  }

  // ------------------------------------------------------------ performance across questions

  const answered = a => !!(a && a.result && (a.text || '').trim());

  // Rubric points a student largely missed: the agents' criteria scored under half, else missing keywords.
  function missedPoints(a) {
    if (a.ai && a.ai.criteria && a.ai.criteria.length) return a.ai.criteria.filter(c => +c.available > 0 && +c.awarded < 0.5 * +c.available).map(c => String(c.point).slice(0, 90));
    return (a.result.missed || []).map(m => String(m.keywords[0]).slice(0, 60));
  }

  /** Performance per question part and per main question, over the given (processed) scripts. */
  function performance(scripts) {
    scripts = scripts || reviewable();
    const offered = scripts.length;
    const minN = offered < 6 ? 1 : 3;
    const parts = rubric.questions.map(q => {
      const it = { id: q.id, label: q.label, title: q.title || '', max: q.max, offered, marks: [], misses: {} };
      scripts.forEach(x => {
        const a = x.answers[q.id];
        if (!answered(a)) return;
        it.marks.push(effective(a));
        new Set(missedPoints(a)).forEach(k => { it.misses[k] = (it.misses[k] || 0) + 1; });
      });
      return it;
    });
    // A main question counts as attempted when any of its parts was answered; skipped parts then score 0.
    const groups = (rubric.groups || []).map(g => {
      const it = { id: 'Q' + g.number, label: g.label, title: g.ids.map(id => (qById(id) || {}).label).join(' + '), max: g.max, offered, marks: [], misses: {} };
      scripts.forEach(x => {
        const as = g.ids.map(id => x.answers[id]);
        if (!as.some(answered)) return;
        it.marks.push(as.reduce((t, a) => t + (answered(a) ? effective(a) : 0), 0));
      });
      return it;
    });
    return { parts: S.questionPerformance(parts, { minN }), groups: S.questionPerformance(groups, { minN }), n: offered };
  }

  const BAND = { good: ['Good', 'green'], moderate: ['Moderate', 'amber'], difficulty: ['Serious difficulty', 'red'], insufficient: ['Too few answers', 'grey'] };
  const perfLine = r => r.label + (r.title ? ' — ' + r.title.slice(0, 70) : '') + ': mean ' + pct(r.meanPct, 0) +
    ' (attempted by ' + r.n + ' of ' + r.offered + ', ' + pct(r.attemptRate, 0) + '; ' + pct(r.halfShare, 0) + ' scored at least half' +
    (r.zeroShare > 0 ? ', ' + pct(r.zeroShare, 0) + ' scored zero' : '') + ')';
  const missLine = r => r.misses.length ? 'Most often missed: ' + r.misses.map(m => m.point + ' (' + pct(m.share, 0) + ')').join('; ') : '';
  const spreadLine = P => !P.best ? '' : 'Mean scores range from ' + pct(P.worst.meanPct, 0) + ' (' + P.worst.label + ') to ' + pct(P.best.meanPct, 0) + ' (' + P.best.label + '), a difference of ' +
    Math.round(P.spread * 100) + ' percentage points' + (P.considerable ? ' — a considerable difference in performance across the questions.' : P.spread >= 0.2 ? ' (large, but based on few answers, so treat it with caution).' : ' — performance is fairly even across the questions.');

  function renderPerformance() {
    const out = $('perfOut');
    if (!out) return;
    out.innerHTML = '';
    const done = reviewable();
    if (!done.length) { out.append(el('p', { class: 'small muted', text: 'Process scripts to see how students performed on each question.' })); return; }
    const P = performance(done);
    const level = $('perfLevel') && $('perfLevel').value === 'parts' ? 'parts' : 'groups';
    const A = level === 'parts' ? P.parts : P.groups;
    out.append(el('p', null, el('strong', { text: 'Overall: ' }), 'students scored ' + pct(A.overall, 0) + ' of the available marks on the ' + (level === 'parts' ? 'question parts' : 'questions') + ' they attempted (' + P.n + ' script' + (P.n === 1 ? '' : 's') + '). ' + spreadLine(A)));
    const list = (title, cls, rows, rel, empty) => el('div', { class: 'perf-box ' + cls },
      el('h3', { text: title }),
      rows.length ? el('ul', null, rows.map(r => el('li', null, el('strong', { text: pct(r.meanPct, 0) + ' ' }), perfLine(r).replace(/: mean [^ ]+ /, ' '), r.misses.length && cls === 'bad' ? el('div', { class: 'small muted', text: missLine(r) }) : null)))
        : el('p', { class: 'small' }, empty, rel.length ? el('span', null, ' Relative to the rest: ', rel.map(r => r.label + ' ' + pct(r.meanPct, 0) + ' (' + (r.vsOverall > 0 ? '+' : '') + Math.round(r.vsOverall * 100) + ' points vs overall)').join('; ') + '.') : ''));
    out.append(el('div', { class: 'perf-grid' },
      list('Relatively good performance (mean ≥ 60%)', 'good', A.good, A.relGood, 'No question reached a 60% mean.'),
      list('Serious difficulty (mean below 40%)', 'bad', A.difficulty, A.relPoor, 'No question fell below a 40% mean.')));
    const t = el('table', { class: 'data' });
    t.append(el('thead', null, el('tr', null, ['Question', 'Max', 'Attempted', 'Mean %', '', '95% range', '≥ half marks', 'Zero', 'vs overall', 'Band', 'Most often missed'].map((h, i) => el('th', { class: i && i < 9 && i !== 4 ? 'num' : '', text: h })))));
    t.append(el('tbody', null, A.rows.map(r => {
      const b = r.n ? BAND[r.band] : ['Not attempted', 'grey'];
      return el('tr', null,
        el('td', { title: r.title, text: r.label + (r.title && level === 'parts' ? ' ' + r.title.slice(0, 40) : '') }),
        el('td', { class: 'num', text: fmtMark(r.max) }),
        el('td', { class: 'num', text: r.n + ' (' + pct(r.attemptRate, 0) + ')' }),
        el('td', { class: 'num', text: r.n ? pct(r.meanPct, 0) : '–' }),
        el('td', { style: 'min-width:80px' }, r.n ? el('div', { class: 'bar' }, el('div', { style: 'width:' + Math.round(r.meanPct * 100) + '%;background:var(--' + (b[1] === 'grey' ? 'muted' : b[1]) + ')' })) : null),
        el('td', { class: 'num small', text: r.ci ? pct(r.ci[0], 0) + '–' + pct(r.ci[1], 0) : '–' }),
        el('td', { class: 'num', text: r.n ? pct(r.halfShare, 0) : '–' }),
        el('td', { class: 'num', text: r.n ? pct(r.zeroShare, 0) : '–' }),
        el('td', { class: 'num', text: isFinite(r.vsOverall) ? (r.vsOverall > 0 ? '+' : '') + Math.round(r.vsOverall * 100) : '–' }),
        el('td', null, el('span', { class: 'badge ' + b[1], text: b[0] })),
        el('td', { class: 'small', text: r.misses.map(m => m.point + ' (' + pct(m.share, 0) + ')').join('; ') }));
    })));
    out.append(el('div', { class: 'table-wrap' }, t),
      el('p', { class: 'small muted', text: 'Mean % is the average mark as a share of the maximum, over the students who attempted the question (final marks after review); for a main question, parts a student skipped count as zero. Good: 60% or more; serious difficulty: below 40%. The 95% range shows how certain each mean is; "vs overall" is the difference in percentage points from the overall mean.' + (P.n < 6 ? ' With fewer than 6 scripts every question is classed; with more, a question needs 3 or more answers.' : ' A question needs 3 or more answers to be classed.') }));
  }

  function renderResults() {
    fillReportWho();
    renderPerformance();
    renderCopying();
    const qs = rubric.questions;
    const done = reviewable();
    const table = $('resultsTable');
    table.innerHTML = '';
    const head = el('tr', null, el('th', { text: 'Script' }), qs.map(q => el('th', { class: 'num', text: q.label + ' (' + fmtMark(q.max) + ')' })),
      el('th', { class: 'num', text: 'Total' }), el('th', { class: 'num', text: '%' }), el('th', { text: 'Decision' }), el('th', { text: 'Flags' }), el('th', { text: 'Status' }), el('th', { class: 'num', text: 'Time' }));
    table.append(el('thead', null, head));
    const body = el('tbody');
    let answers = 0, reviewed = 0, changed = 0, changedText = 0, changedFlagged = 0, flagged = 0, passes = 0;
    const times = [], pcts = [];
    done.forEach(s => {
      const t = scriptTotals(s);
      if (t.pass) passes++;
      pcts.push(t.final / t.max);
      if (s.status === 'confirmed' && s.timeMs) times.push(s.timeMs / 60000);
      const flagsTxt = [];
      if (t.nearPass) flagsTxt.push('re-mark (near pass)');
      if (t.dropped.length) flagsTxt.push('not counted: ' + t.dropped.map(n => 'Q' + n).join(', '));
      let reds = 0;
      body.append(el('tr', null,
        el('td', null, el('a', { href: '#', onclick: e => { e.preventDefault(); state.selectedId = s.id; switchTab('review'); }, text: s.name })),
        qs.map(q => {
          const a = s.answers[q.id];
          if (!a || !a.result) return el('td', { class: 'num', text: '–' });
          answers++;
          if (a.result.confidence !== 'green') flagged++;
          if (a.result.confidence === 'red') reds++;
          if (a.status !== 'pending') {
            reviewed++;
            if (Math.abs(effective(a) - a.originalSuggested) > 1e-9) {
              changed++;
              if ((a.reason || (a.textEdited ? 'text' : 'judgement')) === 'text') changedText++;
              if (a.result.confidence !== 'green') changedFlagged++;
            }
          }
          const diff = Math.abs(effective(a) - a.originalSuggested) > 1e-9;
          return el('td', { class: 'num', title: 'Tool suggested ' + fmtMark(a.originalSuggested) + ' · ' + a.result.confidence },
            el('span', { style: 'color:var(--' + a.result.confidence + ')', text: '● ' }), fmtMark(effective(a)),
            diff ? el('span', { class: 'small muted', text: ' (' + fmtMark(a.originalSuggested) + ')' }) : null);
        }),
        el('td', { class: 'num', text: fmtMark(t.final) + ' / ' + fmtMark(t.max) }),
        el('td', { class: 'num', text: pct(t.final / t.max, 0) }),
        el('td', null, el('span', { class: 'badge ' + (t.pass ? 'green' : 'red'), text: t.pass ? 'Pass' : 'Fail' })),
        el('td', { class: 'small', text: flagsTxt.concat(reds ? [reds + ' red'] : []).join(', ') || '–' }),
        el('td', null, statusBadge(s)),
        el('td', { class: 'num', text: s.timeMs ? mmss(s.timeMs) : '–' })));
    });
    if (!done.length) body.append(el('tr', null, el('td', { colspan: qs.length + 7, class: 'muted', text: 'No processed scripts yet.' })));
    table.append(body);
    const conf = done.filter(s => s.status === 'confirmed').length;
    const chip = (label, val, cls) => el('span', { class: 'badge ' + (cls || 'grey') }, label + ': ', el('strong', { text: val }));
    const sum = $('summary');
    sum.innerHTML = '';
    sum.append(...[
      chip('Scripts', done.length + ' (' + conf + ' confirmed)', 'blue'),
      useAIMarking() ? chip('Marking mode', modeName(state.settings.markMode), 'blue') : null,
      chip('Mean total', done.length ? pct(S.mean(pcts), 1) : '–'),
      chip('Pass rate', done.length ? pct(passes / done.length, 0) : '–'),
      chip('Marks changed by examiner', reviewed ? changed + ' of ' + reviewed + ' (' + pct(changed / reviewed) + ')' : '–', 'amber'),
      chip('…after OCR text correction', changed ? pct(changedText / changed) : '–'),
      chip('…on amber/red questions', changed ? pct(changedFlagged / changed) : '–'),
      chip('Amber/red questions', answers ? pct(flagged / answers) : '–'),
      chip('Median marking time', times.length ? S.median(times).toFixed(1) + ' min' : '–')].filter(Boolean));
  }

  function longCsv() {
    const copies = copyingPairs();
    const copyNote = (s, q) => copies.filter(pr => pr.qid === q.id && (pr.a.script === s.id || pr.b.script === s.id)).map(pr => (pr.a.script === s.id ? pr.b : pr.a).scriptName + ' (' + Math.round(pr.containment * 100) + '%, ' + pr.level + ')').join('; ');
    const rows = [['script', 'question', 'max', 'ocr_engines', 'ocr_recognisable_words', 'cosine', 'keyword_coverage', 'matched_keywords', 'missing_keywords',
      'tool_suggested', 'suggested_after_text_edits', 'final', 'review_status', 'overridden', 'override_reason', 'text_edited', 'confidence', 'off_topic', 'recognised_text',
      'formula_mark', 'ai_mark', 'ai_confidence', 'ai_rationale', 'ai_feedback', 'exact_transcription',
      'accuracy_A', 'three_part_mark', 'inaccuracies', 'marking_method', 'possible_copying_with', 'question_type', 'method_marks', 'final_answer_marks', 'final_answer_check',
      'marking_mode', 'agents_coverage_K', 'checked_against_handwriting', 'examiner_precedents_used', 'reading_notes', 'examiner_note']];
    reviewable().forEach(s => {
      const engines = Array.from(new Set(s.pages.map(p => p.ocr && p.ocr.engine).filter(Boolean))).join('+');
      rubric.questions.forEach(q => {
        const a = s.answers[q.id];
        if (!a || !a.result) return;
        const r = a.result;
        const over = a.status !== 'pending' && Math.abs(effective(a) - a.originalSuggested) > 1e-9;
        rows.push([s.name, q.label, q.max, engines, a.text.trim() ? fmt(G.dictionaryRatio(a.text, vocab, subsMap), 3) : '', fmt(r.cosine, 3), r.coverage === null ? '' : fmt(r.coverage, 3),
          r.matched.map(m => m.keyword).join('; '), r.missed.map(m => m.keywords[0]).join('; '),
          a.originalSuggested, r.suggested, effective(a), a.status, over ? 1 : 0, over ? (a.reason || (a.textEdited ? 'text' : 'judgement')) : '',
          a.textEdited ? 1 : 0, r.confidence, r.offTopic ? 1 : 0, a.text,
          r.formula, a.ai ? a.ai.mark : '', a.ai ? a.ai.confidence : '', a.ai ? a.ai.rationale : '', a.ai ? a.ai.feedback : '', a.verbatim || '',
          r.three ? fmt(r.three.A, 2) : '', r.three ? r.three.suggested : '', a.ai && a.ai.inaccuracies ? a.ai.inaccuracies.join('; ') : '', r.method || 'formula', copyNote(s, q), q.type || 'prose',
          r.calc && r.calc.method !== null ? r.calc.method : '', r.calc && r.calc.answer !== null ? r.calc.answer : '',
          r.calc && r.calc.check.available ? r.calc.check.details.map(d => (d.label ? d.label + ' ' : '') + 'expected ' + d.expected + ' found ' + (d.found || '-') + (d.ok ? ' OK' : ' WRONG')).join('; ') : '',
          a.ai ? modeName(a.ai.mode) : '', a.ai && typeof a.ai.coverage === 'number' ? fmt(a.ai.coverage, 2) : '', a.ai ? (a.ai.withImages ? 1 : 0) : '',
          a.ai ? a.ai.precedentsUsed || 0 : '', a.ai && a.ai.readingNotes ? a.ai.readingNotes.join('; ') : '', over ? a.note || '' : '']);
      });
    });
    return E.toCsv(rows);
  }

  // ------------------------------------------------------------ Word report

  const METHOD_NAMES = { formula3: 'Three-part formula S = M × [w₁C + w₂K + w₃A]', ai: 'Agents\' examiner mark', formula: 'Two-part formula (similarity + keywords)' };
  const READER_NAMES = { server: 'Adelani Super Intelligent Agents', best: 'Best of the agents and Tesseract', tesseract: 'Tesseract (offline, in the browser)', ocrspace: 'OCR.space', claude: 'AI reader (browser key)' };
  const when = t => t ? new Date(t).toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '–';
  const usd = x => typeof x === 'number' && isFinite(x) ? 'US$' + x.toFixed(x < 1 ? 3 : 2) : '–';

  async function pageJpeg(p, maxSide) {
    const b = await ST.getBlob(p.id);
    if (!b) return null;
    const c = await O.blobToCanvas(b, p.rotation, maxSide);
    const blob = await O.canvasToBlob(c, 'image/jpeg', 0.7);
    return { bytes: new Uint8Array(await blob.arrayBuffer()), w: c.width, h: c.height };
  }

  /** A complete Word report: settings, summary, every student, every answer and every processing step. */
  async function buildReport(withImages, onProgress, onlyId) {
    const D = window.GraderDocx;
    const course = String(state.settings.course || '').trim();
    const user = SRV.user && SRV.user.name ? SRV.user.name : '';
    const one = onlyId ? state.scripts.find(x => x.id === onlyId) : null;
    if (onlyId && !one) throw new Error('That student is no longer in this session.');
    const title = (one ? 'Student report — ' + one.name : 'Marking report') + (course ? ' — ' + course : '');
    const doc = D.create({ title: title, author: user, footer: '© 2026 Adelani Super Intelligent Agents · ' + (one ? 'Student report · ' + one.name : 'Marking report') + (course ? ' · ' + course : '') });
    const all = one ? [one] : state.scripts;
    const done = reviewable();
    const conf = done.filter(x => x.status === 'confirmed');
    const totals = new Map(done.map(x => [x.id, scriptTotals(x)]));
    const maxT = maxTotal();
    const aiOn = useAIMarking();
    const pairs = done.length > 1 ? copyingPairs() : [];

    doc.title(title);
    doc.small('Generated ' + when(Date.now()) + (user ? ' by ' + user : '') + ' · Handwritten Theory Grader · Engine: Adelani Super Intelligent Agents');
    if (one) doc.para({ text: one.status === 'confirmed' ? 'The marks in this report were suggested by the tool and confirmed by the examiner.' : 'This script has not been confirmed by the examiner yet: the marks are provisional.', color: 'grey' });
    else doc.para([{ text: 'Every mark in this report was suggested by the tool and ', color: 'grey' }, { text: conf.length === done.length && done.length ? 'confirmed by the examiner.' : 'is final only for scripts marked "confirmed".', color: 'grey' }]);

    // 1. How the marking was set up
    doc.heading('1. How the marking was set up', 1);
    const mem = state.memoryStats && state.memoryStats.course ? state.memoryStats : null;
    doc.fields([
      ['Course', course || 'not set'],
      ['Rubric', rubric.questions.length + ' question part(s) in ' + rubric.groups.length + ' question(s); maximum ' + fmtMark(maxT) + ' marks' + (rubric.answerAny ? '; candidates answer any ' + rubric.answerAny + ' (best ' + rubric.answerAny + ' count)' : '')],
      ['Reading of handwriting', READER_NAMES[state.settings.engine] || state.settings.engine],
      ['Sorting answers into questions', serverAI && state.settings.aiMap !== false ? 'By the agents (student numbering first, content where numbers are missing)' : 'By the question numbers written by the student'],
      ['Marking method', METHOD_NAMES[state.settings.method] || state.settings.method],
      aiOn ? ['Marking mode', modeName(state.settings.markMode)] : null,
      state.settings.method === 'formula3' ? ['Formula weights', 'w₁ (similarity C) ' + fmt(state.settings.w1) + ', w₂ (rubric points K) ' + fmt(state.settings.w2) + ', w₃ (accuracy A) ' + fmt(state.settings.w3) + (state.settings.capInaccurate ? '; accuracy safeguard on' : '')] : null,
      state.settings.method === 'formula' ? ['Formula settings', 'w ' + fmt(state.settings.w) + ', keyword threshold θ ' + fmt(state.settings.theta) + ', τ ' + fmt(state.settings.tau)] : null,
      ['Rounding', 'Marks rounded to ' + (state.settings.step || 'no') + ' step'],
      ['Pass mark', state.settings.passPct + '% (' + fmtMark(state.settings.passPct / 100 * maxT) + ' marks); scripts within ' + state.settings.bandPct + '% are flagged for full re-marking'],
      aiOn ? ['Second look at the handwriting', state.settings.imageCheck ? 'On (uncertain answers and near-pass scripts)' : 'Off'] : null,
      aiOn ? ['Learning from examiners', learning() ? 'On for ' + course + (mem ? ' (' + mem.total + ' decisions remembered: ' + mem.corrected + ' corrections, ' + mem.accepted + ' agreements)' : '') : 'Off'] : null
    ].filter(Boolean));

    if (!one) {
    // 2. Summary
    doc.heading('2. Summary of results', 1);
    const pcts = done.map(x => totals.get(x.id).final / (totals.get(x.id).max || 1));
    const passes = done.filter(x => totals.get(x.id).pass).length;
    let procAll = 0;
    all.forEach(x => { procAll += x.procMs || 0; });
    let flaggedQ = 0, answeredQ = 0, changedQ = 0, reviewedQ = 0;
    done.forEach(x => rubric.questions.forEach(q => {
      const a = x.answers[q.id];
      if (!a || !a.result || !(a.text || '').trim()) return;
      answeredQ++;
      if (a.result.confidence !== 'green') flaggedQ++;
      if (a.status !== 'pending') { reviewedQ++; if (Math.abs(effective(a) - a.originalSuggested) > 1e-9) changedQ++; }
    }));
    doc.fields([
      ['Scripts uploaded', String(all.length)],
      ['Processed', done.length + (all.length - done.length ? ' (' + (all.length - done.length) + ' not yet processed)' : '')],
      ['Confirmed by the examiner', conf.length + ' of ' + done.length],
      ['Mean score', done.length ? pct(S.mean(pcts), 1) : '–'],
      ['Median score', done.length ? pct(S.median(pcts), 1) : '–'],
      ['Highest / lowest', done.length ? pct(Math.max(...pcts), 0) + ' / ' + pct(Math.min(...pcts), 0) : '–'],
      ['Pass rate', done.length ? passes + ' of ' + done.length + ' (' + pct(passes / done.length, 0) + ')' : '–'],
      ['Near the pass mark (re-mark in full)', String(done.filter(x => totals.get(x.id).nearPass).length)],
      ['Answers flagged for checking (amber/red)', answeredQ ? flaggedQ + ' of ' + answeredQ + ' (' + pct(flaggedQ / answeredQ, 0) + ')' : '–'],
      ['Marks changed by the examiner', reviewedQ ? changedQ + ' of ' + reviewedQ + ' reviewed answers (' + pct(changedQ / reviewedQ, 0) + ')' : '–'],
      ['Possible copying', pairs.length ? pairs.length + ' pair(s) of answers (see section 6)' : 'None found'],
      ['Processing time', procAll ? (procAll / 60000).toFixed(1) + ' min in total' : '–']
    ]);
    if (done.length) {
      const bands = [[0, 40], [40, 50], [50, 60], [60, 70], [70, 80], [80, 101]];
      doc.para({ text: 'Score distribution', bold: true }, { keepNext: true });
      doc.table([['Score band'].concat(bands.map(b => b[1] > 100 ? b[0] + '–100%' : b[0] + '–' + (b[1] - 1) + '%')),
        ['Students'].concat(bands.map(b => String(pcts.filter(v => v * 100 >= b[0] - 1e-9 && v * 100 < b[1] - 1e-9).length)))], { header: true });
    }

    // 3. All students
    doc.heading('3. Results for all students', 1);
    const resRows = [['#', 'Student', 'Total', '%', 'Decision', 'Status', 'Flags']];
    all.forEach((x, i) => {
      const t = totals.get(x.id);
      if (!t) { resRows.push([String(i + 1), x.name, '–', '–', '–', { text: 'not processed', color: 'grey' }, x.pages.some(p => p.error) ? 'page reading failed' : '']); return; }
      const fl = [];
      if (t.nearPass) fl.push('near pass mark');
      if (t.dropped.length) fl.push('not counted: ' + t.dropped.map(n => 'Q' + n).join(', '));
      if (pairs.some(pr => pr.a.script === x.id || pr.b.script === x.id)) fl.push('possible copying');
      const reds = rubric.questions.filter(q => x.answers[q.id] && x.answers[q.id].result && x.answers[q.id].result.confidence === 'red' && (x.answers[q.id].text || '').trim()).length;
      if (reds) fl.push(reds + ' red');
      resRows.push([String(i + 1), x.name, fmtMark(t.final) + ' / ' + fmtMark(t.max), pct(t.final / t.max, 0),
        { text: t.pass ? 'Pass' : 'Fail', bold: true, color: t.pass ? 'green' : 'red' },
        { text: x.status === 'confirmed' ? 'Confirmed' : 'Awaiting review', color: x.status === 'confirmed' ? 'green' : 'amber' }, fl.join('; ')]);
    });
    doc.table(resRows, { header: true, widths: [0.05, 0.22, 0.12, 0.07, 0.09, 0.15, 0.3] });

    // 4. Performance across questions
    if (done.length) {
      doc.heading('4. Performance across the questions', 1);
      const P = performance(done);
      const perfSection = (A, what) => {
        doc.para([{ text: 'Overall: ', bold: true }, 'students scored ' + pct(A.overall, 0) + ' of the available marks on the ' + what + ' they attempted. ' + spreadLine(A)]);
        doc.para({ text: 'Relatively good performance (mean 60% or more)', bold: true, color: 'green' }, { keepNext: true, spaceAfter: 20 });
        if (A.good.length) doc.bullets(A.good.map(perfLine));
        else doc.para('No ' + what.replace(/s$/, '') + ' reached a 60% mean.' + (A.relGood.length ? ' Relative to the rest: ' + A.relGood.map(r => r.label + ' ' + pct(r.meanPct, 0) + ' (+' + Math.round(r.vsOverall * 100) + ' points vs overall)').join('; ') + '.' : ''));
        doc.para({ text: 'Serious difficulty (mean below 40%)', bold: true, color: 'red' }, { keepNext: true, spaceAfter: 20 });
        if (A.difficulty.length) doc.bullets(A.difficulty.map(r => perfLine(r) + (r.misses.length ? '. ' + missLine(r) : '')));
        else doc.para('No ' + what.replace(/s$/, '') + ' fell below a 40% mean.' + (A.relPoor.length ? ' Relative to the rest: ' + A.relPoor.map(r => r.label + ' ' + pct(r.meanPct, 0) + ' (' + Math.round(r.vsOverall * 100) + ' points vs overall)').join('; ') + '.' : ''));
        if (A.moderate.length) doc.para([{ text: 'Moderate (40–59%): ', bold: true }, A.moderate.map(r => r.label + ' ' + pct(r.meanPct, 0)).join(', ')]);
        doc.table([['Question', 'Max', 'Attempted', 'Mean %', '95% range', '≥ half', 'Zero', 'vs overall', 'Band']].concat(A.rows.map(r => {
          const b = r.n ? BAND[r.band] : ['Not attempted', 'grey'];
          return [r.label + (r.title && what === 'question parts' ? ' ' + r.title.slice(0, 45) : ''), fmtMark(r.max), r.n + ' (' + pct(r.attemptRate, 0) + ')',
            { text: r.n ? pct(r.meanPct, 0) : '–', bold: true }, r.ci ? pct(r.ci[0], 0) + '–' + pct(r.ci[1], 0) : '–', r.n ? pct(r.halfShare, 0) : '–', r.n ? pct(r.zeroShare, 0) : '–',
            isFinite(r.vsOverall) ? (r.vsOverall > 0 ? '+' : '') + Math.round(r.vsOverall * 100) : '–', { text: b[0], color: b[1], bold: true }];
        })), { header: true, widths: what === 'question parts' ? [0.3, 0.06, 0.12, 0.08, 0.12, 0.08, 0.07, 0.08, 0.09] : [0.2, 0.08, 0.14, 0.1, 0.14, 0.1, 0.08, 0.1, 0.06] });
      };
      doc.heading('4.1 By main question', 2);
      perfSection(P.groups, 'questions');
      doc.heading('4.2 By question part', 2);
      perfSection(P.parts, 'question parts');
      doc.small('Mean % is the average final mark as a share of the maximum, over the students who attempted it. For a main question, parts a student skipped count as zero. The 95% range shows how certain each mean is; "vs overall" is the difference in percentage points from the overall mean.' + (done.length < 6 ? ' With fewer than 6 scripts every question is classed.' : ' A question needs 3 or more answers to be classed.'));
      doc.heading('4.3 Examiner checks by question', 2);
      const qRows = [['Question', 'Answered', 'Changed by examiner', 'Flagged for checking']];
      rubric.questions.forEach(q => {
        const as = done.map(x => x.answers[q.id]).filter(answered);
        qRows.push([q.label, as.length + ' / ' + done.length, String(as.filter(a => a.status !== 'pending' && Math.abs(effective(a) - a.originalSuggested) > 1e-9).length), String(as.filter(a => a.result.confidence !== 'green').length)]);
      });
      doc.table(qRows, { header: true, widths: [0.3, 0.2, 0.25, 0.25] });
    }

    // 5. Agreement
    doc.heading('5. Agreement between the tool and the examiners', 1);
    const ag = agreementStats();
    if (!ag.n) doc.para('No confirmed scripts yet, so agreement cannot be measured.');
    else doc.fields([
      ['Answers compared', ag.n + ' (from ' + ag.seen + ' confirmed script' + (ag.seen === 1 ? '' : 's') + ')'],
      ['Exactly the examiner\'s mark', pct(ag.exact / ag.n, 0)],
      ['Within 1 mark of the examiner', pct(ag.within1 / ag.n, 0) + ' (target 90% or more)'],
      ['Mean difference per answer', fmt(ag.absSum / ag.n, 2) + ' marks'],
      ['Pass/fail decision agreed', ag.pfAgree + ' of ' + ag.pf + ' (' + pct(ag.pfAgree / ag.pf, 0) + ')'],
      ['Answers checked against the handwriting', String(ag.imgs)],
      ['Processing time per script (median)', ag.procs.length ? S.median(ag.procs).toFixed(1) + ' min' : '–']
    ]);
    doc.small('The suggested mark compared here is the tool\'s first suggestion, before any correction of the text. For a formal evaluation, double-mark a sample of scripts independently and use the Evaluation tab.');

    // 6. Copying
    doc.heading('6. Possible copying between students', 1);
    if (!pairs.length) doc.para(done.length > 1 ? 'No pairs of answers shared unusually long identical passages.' : 'Needs at least two processed scripts.');
    else {
      doc.table([['Question', 'Students', 'Shared wording', 'Level', 'Identical passage']].concat(pairs.map(pr => {
        const q = qById(pr.qid);
        return [q ? q.label : pr.qid, pr.a.scriptName + ' and ' + pr.b.scriptName, Math.round(pr.containment * 100) + '% (' + pr.longestRun + ' words in a row)',
          { text: pr.level === 'likely' ? 'Likely copied' : 'Possible', color: pr.level === 'likely' ? 'red' : 'amber', bold: true }, '"' + String(pr.passage).slice(0, 200) + (String(pr.passage).length > 200 ? '…' : '') + '"'];
      })), { header: true, widths: [0.09, 0.22, 0.17, 0.12, 0.4] });
      doc.small('Shared wording is evidence to look into, not proof: model answers, set texts and common phrasing can also produce matches.');
    }

    }

    // 7. Each student (2. in a single-student report)
    doc.heading(one ? '2. Student report' : '7. Student reports', 1);
    doc.small((one ? 'Pages' : 'One section per student: pages') + ', how they were read and sorted, every answer with its mark and the reasons for it, the examiner\'s decisions and a log of each processing step.');
    for (let i = 0; i < all.length; i++) {
      const x = all[i];
      if (onProgress) onProgress(i, all.length);
      const t = totals.get(x.id);
      doc.heading('Student: ' + x.name, 2, { pageBreakBefore: !one });
      const engines = Array.from(new Set(x.pages.map(p => p.ocr && engineName(p.ocr.engine)).filter(Boolean))).join(', ');
      const imgN = t ? rubric.questions.filter(q => x.answers[q.id] && x.answers[q.id].ai && x.answers[q.id].ai.withImages).length : 0;
      doc.fields([
        ['Status', x.status === 'confirmed' ? 'Confirmed by the examiner ' + when(x.confirmedAt) : x.status === 'review' ? 'Marked, awaiting the examiner\'s review' : 'Not processed yet'],
        t ? ['Final total', fmtMark(t.final) + ' / ' + fmtMark(t.max) + ' (' + pct(t.final / t.max, 0) + ') — ' + (t.pass ? 'PASS' : 'FAIL')] : null,
        t ? ['Suggested by the tool', fmtMark(t.suggested) + ' / ' + fmtMark(t.max) + (t.nearPass ? ' — near the pass mark: re-mark in full' : '')] : null,
        t && rubric.answerAny ? ['Questions counted', t.counted.map(n => 'Q' + n).join(', ') + (t.dropped.length ? ' (not counted: ' + t.dropped.map(n => 'Q' + n).join(', ') + ')' : '')] : null,
        ['Pages', x.pages.length + (engines ? ', read by ' + engines : '')],
        t ? ['Answers sorted', x.mappedBy === 'agents' ? 'By the agents' : 'By the question numbers'] : null,
        imgN ? ['Second look at the handwriting', imgN + ' answer(s)'] : null,
        x.timeMs ? ['Examiner\'s review time', mmss(x.timeMs)] : null,
        x.procMs ? ['Processing time', (x.procMs / 60000).toFixed(1) + ' min'] : null,
        x.learnt ? ['Taught to the agents', x.learnt.count + ' decision(s) on ' + when(x.learnt.at)] : null
      ].filter(Boolean));

      doc.heading('Pages and reading', 3);
      doc.table([['Page', 'Read by', 'Handwriting', 'Recognisable words', 'Notes']].concat(x.pages.map((p, pi) => {
        const o = p.ocr;
        const notes = [];
        if (p.error) notes.push('Error: ' + p.error);
        if (o) {
          if (o.flipped) notes.push('upside down, turned');
          else if (o.layout && Math.abs(o.layout.rotate || 0) > 45) notes.push('sideways, turned');
          if (o.fixes && o.fixes.length) notes.push(o.fixes.length + ' misread word(s) repaired: ' + o.fixes.slice(0, 5).map(f => f.from + ' → ' + f.to).join(', '));
          if (o.contextWords && o.contextWords.length) notes.push('recognised from course vocabulary: ' + o.contextWords.slice(0, 6).join(', '));
          if (o.notes) notes.push(o.notes);
        }
        if (p.assign && p.assign !== 'auto') notes.push('assigned by hand to ' + ((qById(p.assign) || {}).label || p.assign));
        return [String(pi + 1), o ? engineName(o.engine) : '–', o && o.legibility ? o.legibility : '–', o ? pct(o.dictRatio, 0) : '–', notes.join('; ')];
      })), { header: true, widths: [0.07, 0.2, 0.12, 0.15, 0.46] });
      if (withImages) {
        for (let pi = 0; pi < x.pages.length; pi++) {
          try {
            const im = await pageJpeg(x.pages[pi], 1000);
            if (im) doc.image(im.bytes, im.w, im.h, 9, x.name + ' — page ' + (pi + 1));
          } catch (e) { /* image missing: skip */ }
        }
      }
      if (x.mappedBy === 'agents' && x.aiMap && x.aiMap.notes && x.aiMap.notes.length) { doc.para({ text: 'Notes from sorting the answers', bold: true }, { keepNext: true }); doc.bullets(x.aiMap.notes); }
      if (t && (x.unassigned || '').trim()) { doc.para({ text: 'Text not assigned to any question', bold: true }, { keepNext: true }); doc.para({ text: x.unassigned.slice(0, 3000), color: 'grey' }, { shade: 'F4F5F7' }); }

      if (t) {
        doc.heading('Marks', 3);
        const conf3 = { green: ['Confident', 'green'], amber: ['Check', 'amber'], red: ['Check carefully', 'red'] };
        const answeredQs = rubric.questions.filter(q => x.answers[q.id] && x.answers[q.id].result && (x.answers[q.id].text || '').trim());
        doc.table([['Question', 'Max', 'Suggested', 'Final', 'Examiner', 'Flag']].concat(answeredQs.map(q => {
          const a = x.answers[q.id];
          const changed = a.status !== 'pending' && Math.abs(effective(a) - a.originalSuggested) > 1e-9;
          const c = conf3[a.result.confidence] || ['–', 'grey'];
          return [q.label, fmtMark(q.max), fmtMark(a.originalSuggested), { text: fmtMark(effective(a)), bold: true },
            a.status === 'pending' ? { text: 'not reviewed', color: 'grey' } : changed ? { text: 'changed' + (a.reason ? ' (' + ({ text: 'text corrected', judgement: 'judgement', other: 'other' }[a.reason] || a.reason) + ')' : ''), color: 'blue' } : { text: 'accepted', color: 'green' },
            { text: c[0], color: c[1] }];
        })), { header: true, widths: [0.14, 0.08, 0.13, 0.1, 0.33, 0.22] });
        const missing = rubric.questions.filter(q => !answeredQs.includes(q)).map(q => q.label);
        if (missing.length) doc.small('No answer found for: ' + missing.join(', ') + '.');
        if (answeredQs.length) {
          const cls = performance(done).parts.rows;
          const desc = q => { const a = x.answers[q.id], c = cls.find(r => r.id === q.id); return q.label + ' ' + pct(effective(a) / q.max, 0) + (c && c.n > 1 ? ' (class mean ' + pct(c.meanPct, 0) + ')' : ''); };
          const strong = answeredQs.filter(q => effective(x.answers[q.id]) / q.max >= 0.6 - 1e-9);
          const weak = answeredQs.filter(q => effective(x.answers[q.id]) / q.max < 0.4 - 1e-9);
          doc.heading('Strengths and difficulties', 3);
          doc.para([{ text: 'Good performance (60% or more): ', bold: true, color: 'green' }, strong.length ? strong.map(desc).join('; ') : 'none']);
          doc.para([{ text: 'Serious difficulty (below 40%): ', bold: true, color: 'red' }, weak.length ? weak.map(desc).join('; ') : 'none']);
          const mid = answeredQs.filter(q => !strong.includes(q) && !weak.includes(q));
          if (mid.length) doc.para([{ text: 'Moderate (40–59%): ', bold: true }, mid.map(desc).join('; ')]);
        }

        for (const q of answeredQs) {
          const a = x.answers[q.id], r = a.result;
          const ai = a.ai && a.ai.key === aiKey(a.text, q) ? a.ai : (a.ai || null);
          doc.heading(q.label + (q.title ? ' — ' + q.title : '') + '   ·   ' + fmtMark(effective(a)) + ' / ' + fmtMark(q.max), 3);
          doc.para({ text: 'Student\'s answer' + (a.readable && a.text === a.readable ? ' (readable version)' : ''), bold: true, size: 9 }, { keepNext: true, spaceAfter: 20 });
          doc.para({ text: a.text.slice(0, 6000) }, { shade: 'F4F5F7' });
          if (a.verbatim && a.verbatim !== a.text) doc.small('Exactly as written: ' + a.verbatim.slice(0, 3000));
          if (a.textEdited) doc.small('The examiner corrected the recognised text before the final mark.');
          const how = [];
          if (r.calc) how.push(['How the mark was reached', 'Method ' + fmtMark(r.calc.method || 0) + ' / ' + fmtMark(r.calc.stepsTotal) + ' + final answer ' + fmtMark(r.calc.answer || 0) + ' / ' + fmtMark(r.calc.answerMarks) + ' = ' + fmtMark(r.suggested) +
            (r.calc.check.available ? '; answer check: ' + r.calc.check.details.map(d => (d.label ? d.label + ' ' : '') + 'expected ' + d.expected + ', found ' + (d.found || '—') + (d.ok ? ' ✓' : ' ✗')).join('; ') : '')]);
          else if (r.three && r.method === 'formula3') how.push(['How the mark was reached', 'S = ' + fmtMark(q.max) + ' × [' + r.three.weights.map(w => fmt(w, 2)).join(', ') + ' · (C ' + fmt(r.three.C) + ', K ' + fmt(r.three.K) + ', A ' + fmt(r.three.A) + ')] = ' + fmt(r.three.raw) + ' → ' + fmtMark(r.three.suggested) + (r.three.capped ? ' (capped: mostly inaccurate)' : '')]);
          else how.push(['How the mark was reached', (r.method === 'ai' ? 'Agents\' examiner mark ' : 'Formula: similarity ' + fmt(r.cosine) + ', keyword coverage ' + (r.coverage === null ? 'n/a' : fmt(r.coverage)) + ' → ') + fmtMark(r.suggested)]);
          if (ai) how.push(['Agents\' examiner mark', fmtMark(ai.mark) + ' / ' + fmtMark(q.max) + ' · ' + ai.confidence + ' confidence · ' + modeName(ai.mode) + ' marking' +
            (ai.withImages ? ' · checked against the handwriting' : '') + (ai.precedentsUsed ? ' · guided by ' + ai.precedentsUsed + ' earlier examiner decision(s)' : '')]);
          if (r.matched && r.matched.length && !r.calc) how.push(['Rubric keywords found', r.matched.map(m => m.keyword).join(', ')]);
          if (r.missed && r.missed.length && !r.calc) how.push(['Rubric keywords missing', r.missed.map(m => m.keywords[0]).join(', ')]);
          const changed = a.status !== 'pending' && Math.abs(effective(a) - a.originalSuggested) > 1e-9;
          how.push(['Examiner\'s decision', a.status === 'pending' ? 'Not reviewed individually' + (x.status === 'confirmed' ? ' (accepted when the script was confirmed)' : '') :
            changed ? 'Changed ' + fmtMark(a.originalSuggested) + ' → ' + fmtMark(effective(a)) + (a.reason ? ' — ' + ({ text: 'recognised text corrected', judgement: 'different judgement of quality', other: 'other reason' }[a.reason] || a.reason) : '') + (a.note ? '; note: "' + a.note + '"' : '') :
              'Accepted the suggested mark']);
          doc.fields(how);
          if (ai && ai.criteria && ai.criteria.length) doc.table([['Rubric point', 'Marks', 'Evidence in the answer']].concat(ai.criteria.map(c => [c.point, fmtMark(c.awarded) + ' / ' + fmtMark(c.available), c.evidence])), { header: true, widths: [0.36, 0.12, 0.52] });
          if (ai && ai.rationale) doc.para([{ text: 'Reasoning: ', bold: true }, ai.rationale]);
          if (ai && ai.inaccuracies && ai.inaccuracies.length) { doc.para({ text: 'Inaccuracies found', bold: true }, { keepNext: true, spaceAfter: 20 }); doc.bullets(ai.inaccuracies); }
          if (ai && ai.readingNotes && ai.readingNotes.length) { doc.para({ text: 'How unclear words were read', bold: true }, { keepNext: true, spaceAfter: 20 }); doc.bullets(ai.readingNotes); }
          if (r.reasons && r.reasons.length) { doc.para({ text: 'Flags for the examiner', bold: true }, { keepNext: true, spaceAfter: 20 }); doc.bullets(r.reasons); }
          const cp = pairs.filter(pr => pr.qid === q.id && (pr.a.script === x.id || pr.b.script === x.id));
          if (cp.length) doc.para({ text: 'Possible copying: ' + cp.map(pr => (pr.a.script === x.id ? pr.b : pr.a).scriptName + ' (' + Math.round(pr.containment * 100) + '%, ' + pr.level + ')').join('; '), color: 'red' });
          if (ai && ai.feedback) doc.para([{ text: 'Feedback for the student: ', bold: true }, ai.feedback]);
          if (a.aiError) doc.para({ text: 'Marking by the agents failed: ' + a.aiError, color: 'red' });
        }
      }

      doc.heading('Processing log', 3);
      const log = (x.log || []).slice();
      if (!log.length) doc.small('No steps were logged for this script (it was processed before logging was added, or not yet processed).');
      else doc.table([['Time', 'What happened']].concat(log.map(e => [when(e.t), e.m])), { header: true, widths: [0.22, 0.78], size: 8.5 });
    }

    // Appendix
    doc.heading('Appendix: the rubric used', 1, { pageBreakBefore: true });
    doc.para({ text: state.rubricText || '', mono: true, size: 8 });
    return doc.toBytes();
  }

  // Fill the "Report for" list: all students, or one student.
  function fillReportWho() {
    const sel = $('reportWho');
    if (!sel) return;
    const keep = sel.value;
    sel.replaceChildren(el('option', { value: '', text: 'All students (' + state.scripts.length + ')' }),
      ...state.scripts.map(x => el('option', { value: x.id, text: x.name + (x.status === 'confirmed' ? ' ✓' : x.status === 'review' ? '' : ' (not processed)') })));
    sel.value = state.scripts.some(x => x.id === keep) ? keep : '';
  }

  async function downloadReport(onlyId) {
    if (!state.scripts.length) { toast('Upload and process scripts first.'); return; }
    const one = onlyId ? state.scripts.find(x => x.id === onlyId) : null;
    const btns = ['reportBtn', 'reportBtn2', 'reportOneBtn'].map($).filter(Boolean);
    btns.forEach(b => { b.disabled = true; b.dataset.label = b.textContent; b.textContent = 'Preparing report…'; });
    timerPause();
    try {
      const bytes = await buildReport(!!($('reportImages') && $('reportImages').checked), (i, n) => { if (n > 1) btns.forEach(b => { b.textContent = 'Preparing report… ' + (i + 1) + '/' + n; }); }, one ? one.id : null);
      const course = String(state.settings.course || '').replace(/[^0-9A-Za-z]+/g, '');
      const who = one ? '-' + (String(one.name).replace(/[^0-9A-Za-z_-]+/g, '') || 'student') : '';
      const name = (one ? 'Student-report' : 'Marking-report') + (course ? '-' + course : '') + who + '-' + new Date().toISOString().slice(0, 10) + '.docx';
      const url = URL.createObjectURL(new Blob([bytes], { type: window.GraderDocx.MIME }));
      const link = el('a', { href: url, download: name });
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      toast('Report downloaded: ' + name);
    } catch (e) {
      console.error(e);
      toast('Could not create the report: ' + e.message, 7000);
    } finally {
      btns.forEach(b => { b.disabled = false; b.textContent = b.dataset.label || 'Download report (Word)'; });
      timerResume();
    }
  }

  function wideCsv() {
    const qs = rubric.questions;
    const rows = [['script'].concat(qs.map(q => q.label), ['total', 'max_total', 'percent', 'decision', 'questions_counted', 'remark_near_pass', 'status', 'marking_minutes'])];
    reviewable().forEach(s => {
      const t = scriptTotals(s);
      rows.push([s.name].concat(qs.map(q => s.answers[q.id] ? effective(s.answers[q.id]) : ''),
        [t.final, t.max, fmt(100 * t.final / t.max, 1), t.pass ? 'pass' : 'fail', t.counted.map(n => 'Q' + n).join(' '), t.nearPass ? 1 : 0, s.status, s.timeMs ? fmt(s.timeMs / 60000, 2) : '']));
    });
    return E.toCsv(rows);
  }

  function blobToDataUrl(b) {
    return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });
  }

  async function exportSession() {
    timerPause();
    const out = { app: 'hwgrader', version: 1, exported: new Date().toISOString(), state: state };
    if ($('includeImages').checked) {
      out.images = {};
      for (const s of state.scripts) for (const p of s.pages) {
        const b = await ST.getBlob(p.id);
        if (b) out.images[p.id] = await blobToDataUrl(b);
      }
    }
    download('grading-session-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify(out), 'application/json');
    timerResume();
  }

  async function importSession(file) {
    try {
      const j = JSON.parse(await file.text());
      if (j.app !== 'hwgrader' || !j.state) throw new Error('not a grading session file');
      if (state.scripts.length && !confirm('Replace the current session (' + state.scripts.length + ' scripts) with the loaded one?')) return;
      timerPause();
      if (j.images) for (const id in j.images) { const b = await (await fetch(j.images[id])).blob(); await ST.putBlob(id, b); }
      state = j.state;
      state.settings = Object.assign(clone(DEFAULT_SETTINGS), state.settings || {});
      state.settings.pp = Object.assign({}, P.DEFAULTS, state.settings.pp || {});
      state.cerPairs = state.cerPairs || [];
      urlCache.forEach(u => URL.revokeObjectURL(u));
      urlCache.clear();
      $('rubricText').value = state.rubricText;
      applyRubric();
      loadSettingsUI();
      save();
      renderAll();
      toast('Session loaded' + (j.images ? ' with page images.' : '. Page images were not included; marks and text are available.'));
    } catch (e) {
      toast('Could not load session: ' + e.message, 6000);
    }
  }

  // ------------------------------------------------------------ evaluation tab

  function evalFromSession(finalAsRef) {
    const rows = [['script', 'question', 'max', 'tool', 'reference', 'examiner1', 'examiner2']];
    const existing = E.readMarks($('evalCsv').value);
    const prior = new Map();
    existing.rows.forEach(r => prior.set(r.script + '|' + r.question, r));
    let n = 0;
    reviewable().forEach(s => {
      if (finalAsRef && s.status !== 'confirmed') return;
      rubric.questions.forEach(q => {
        const a = s.answers[q.id];
        if (!a || !a.result) return;
        const p = prior.get(s.name + '|' + q.label);
        rows.push([s.name, q.label, q.max, a.originalSuggested,
          finalAsRef ? effective(a) : (p && p.reference !== null && !p.adjudicated && p.e1 === null ? p.reference : ''),
          p && p.e1 !== null ? p.e1 : '', p && p.e2 !== null ? p.e2 : '']);
        n++;
      });
    });
    if (!n) { toast(finalAsRef ? 'Confirm some scripts first.' : 'No processed scripts in this session.'); return; }
    $('evalCsv').value = E.toCsv(rows);
    state.evalCsv = $('evalCsv').value;
    save();
    toast(finalAsRef ? 'Filled ' + n + ' responses: tool = unedited suggestion, reference = examiner-confirmed mark.' : 'Filled ' + n + ' tool marks. Add the examiners\' marks in the reference (or examiner1/examiner2) column.');
  }

  function baPlot(points, loa, bias) {
    const W = 520, H = 260, m = { l: 44, r: 12, t: 12, b: 34 };
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]).concat(loa, [0]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs) || 1;
    const yAbs = Math.max(0.5, ...ys.map(Math.abs)) * 1.15;
    const sx = x => m.l + (x - x0) / ((x1 - x0) || 1) * (W - m.l - m.r);
    const sy = y => m.t + (yAbs - y) / (2 * yAbs) * (H - m.t - m.b);
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('class', 'plot');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Bland–Altman plot of tool minus reference against their mean');
    svg.style.width = '100%';
    svg.style.maxWidth = W + 'px';
    const add = (tag, attrs, text) => { const n = document.createElementNS(ns, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (text !== undefined) n.textContent = text; svg.append(n); return n; };
    add('line', { x1: m.l, x2: W - m.r, y1: sy(0), y2: sy(0), class: 'axis' });
    add('line', { x1: m.l, x2: m.l, y1: m.t, y2: H - m.b, class: 'axis' });
    add('line', { x1: m.l, x2: W - m.r, y1: sy(bias), y2: sy(bias), class: 'bias' });
    loa.forEach(v => add('line', { x1: m.l, x2: W - m.r, y1: sy(v), y2: sy(v), class: 'loa' }));
    add('text', { x: W - m.r, y: sy(bias) - 4, 'text-anchor': 'end' }, 'bias ' + fmt(bias));
    add('text', { x: W - m.r, y: sy(loa[1]) - 4, 'text-anchor': 'end' }, '+1.96 SD ' + fmt(loa[1]));
    add('text', { x: W - m.r, y: sy(loa[0]) + 13, 'text-anchor': 'end' }, '−1.96 SD ' + fmt(loa[0]));
    const jitter = {};
    points.forEach(p => {
      const k = p[0] + '|' + p[1];
      jitter[k] = (jitter[k] || 0) + 1;
      add('circle', { cx: sx(p[0]) + (jitter[k] - 1) * 3, cy: sy(p[1]), r: 3.5, class: 'pt' });
    });
    [-yAbs / 1.15, 0, yAbs / 1.15].forEach(v => add('text', { x: m.l - 6, y: sy(v) + 4, 'text-anchor': 'end' }, fmt(v, 1)));
    [x0, (x0 + x1) / 2, x1].forEach(v => add('text', { x: sx(v), y: H - m.b + 16, 'text-anchor': 'middle' }, fmt(v, 1)));
    add('text', { x: (m.l + W - m.r) / 2, y: H - 4, 'text-anchor': 'middle' }, 'Mean of tool and reference (marks)');
    return svg;
  }

  function cmTable(cm, title) {
    return el('div', null, el('h3', { text: title }),
      el('table', { class: 'cm' },
        el('tr', null, el('th', { text: '' }), el('th', { text: 'Reference: Pass' }), el('th', { text: 'Reference: Fail' }), el('th', { text: 'Total' })),
        el('tr', null, el('th', { text: 'Tool: Pass' }), el('td', { class: 'ok', text: 'True pass ' + cm.tp }), el('td', { class: 'bad', text: 'False pass ' + cm.fp }), el('td', { text: cm.tp + cm.fp })),
        el('tr', null, el('th', { text: 'Tool: Fail' }), el('td', { class: 'bad', text: 'False fail ' + cm.fn }), el('td', { class: 'ok', text: 'True fail ' + cm.tn }), el('td', { text: cm.fn + cm.tn })),
        el('tr', null, el('th', { text: 'Total' }), el('td', { text: cm.tp + cm.fn }), el('td', { text: cm.fp + cm.tn }), el('td', { text: cm.n }))));
  }

  function runEvaluation() {
    const out = $('evalOut');
    out.innerHTML = '';
    state.evalCsv = $('evalCsv').value;
    save();
    const data = E.readMarks($('evalCsv').value);
    if (data.errors.length) out.append(el('div', { class: 'notice ' + (data.rows.length ? 'warn' : 'err') }, el('ul', null, data.errors.slice(0, 8).map(e => el('li', { text: e })), data.errors.length > 8 ? el('li', { text: '… ' + (data.errors.length - 8) + ' more' }) : null)));
    if (data.rows.length < 3) { out.append(el('p', { class: 'muted', text: 'At least 3 complete rows are needed.' })); return; }
    const B = Math.max(0, Math.min(10000, parseInt($('evalB').value, 10) || 0));
    const passPct = parseFloat($('evalPass').value) || 50;
    out.append(el('p', { class: 'muted small', text: 'Computing…' }));
    setTimeout(() => {
      const R = E.evaluate(data.rows, data.hasBaseline, { passPct: passPct, B: B });
      out.innerHTML = '';
      if (data.errors.length) out.append(el('div', { class: 'notice warn', text: data.errors.length + ' row(s) skipped.' }));
      const t = R.tool, h = R.human;
      out.append(el('p', { class: 'small muted', text: t.n + ' responses from ' + t.scripts + ' scripts. Confidence intervals: cluster bootstrap over scripts (' + B + ' resamples); proportions: exact Clopper–Pearson. Marks treated as ordinal in steps of ' + t.step + ' for QWK.' }));

      out.append(el('h3', { text: 'Pre-specified acceptance criteria' }),
        el('div', { class: 'table-wrap' }, el('table', { class: 'data' },
          el('tr', null, el('th', { text: 'Criterion' }), el('th', { text: 'Observed' }), el('th', { text: 'Met?' })),
          R.criteria.map(c => el('tr', null, el('td', { text: c.name }), el('td', { text: c.value }), el('td', { class: c.met ? 'crit-yes' : 'crit-no', text: c.met ? 'Yes' : 'No' }))))));

      const row = (label, tv, hv) => el('tr', null, el('td', { text: label }), el('td', { class: 'num', text: tv }), h ? el('td', { class: 'num', text: hv }) : null);
      out.append(el('h3', { text: 'Agreement with the reference standard', style: 'margin-top:16px' }),
        el('div', { class: 'table-wrap' }, el('table', { class: 'data' },
          el('tr', null, el('th', { text: 'Metric' }), el('th', { class: 'num', text: 'Tool vs reference' }), h ? el('th', { class: 'num', text: 'Examiner 1 vs Examiner 2' }) : null),
          row('MAE, marks (95% CI)', fmt(t.mae) + ' ' + ci(t.maeCI), h && fmt(h.mae) + ' ' + ci(h.maeCI)),
          row('MAE, % of max. mark', fmt(t.maePct, 1), h && fmt(h.maePct, 1)),
          row('RMSE, marks', fmt(t.rmse), h && fmt(h.rmse)),
          row('Mean difference (bias), marks', fmt(t.bias), h && fmt(h.bias)),
          row('Standardised mean difference', fmt(t.smd), h && fmt(h.smd)),
          row('Bland–Altman 95% limits, marks', fmt(t.loa[0]) + ' to ' + fmt(t.loa[1]), h && fmt(h.loa[0]) + ' to ' + fmt(h.loa[1])),
          row('QWK (95% CI)', fmt(t.qwk) + ' ' + ci(t.qwkCI), h && fmt(h.qwk) + ' ' + ci(h.qwkCI)),
          row('ICC(2,1) absolute agreement (95% CI)', fmt(t.icc) + ' ' + ci(t.iccCI), h && fmt(h.icc) + ' ' + ci(h.iccCI)),
          row("Spearman's ρ, script totals (95% CI)", fmt(t.rho) + ' ' + ci(t.rhoCI), h && fmt(h.rho) + ' ' + ci(h.rhoCI)))),
        el('h3', { text: 'Bland–Altman plot (tool − reference)', style: 'margin-top:16px' }), baPlot(t.points, t.loa, t.bias));

      const d = R.decisions;
      out.append(el('div', { class: 'grid2', style: 'margin-top:16px' },
        cmTable(d.script.cm, 'Pass/fail — script level (pass mark ' + passPct + '%)'),
        cmTable(d.response.cm, 'Pass/fail — response level (' + passPct + '% of each question)')));
      const ixRow = (name, formula, a, b) => el('tr', null, el('td', { text: name }), el('td', { class: 'mono small', text: formula }), el('td', { class: 'num', text: a }), el('td', { class: 'num', text: b }));
      const pv = x => fmt(x.value) + ' ' + ci(x.ci);
      const si = d.script.ix, ri = d.response.ix;
      out.append(el('h3', { text: 'Classification indices', style: 'margin-top:16px' }),
        el('div', { class: 'table-wrap' }, el('table', { class: 'data' },
          el('tr', null, el('th', { text: 'Index' }), el('th', { text: 'Formula' }), el('th', { class: 'num', text: 'Script level (95% CI)' }), el('th', { class: 'num', text: 'Response level (95% CI)' })),
          ixRow('Accuracy', '(TP+TN)/N', pv(si.accuracy), pv(ri.accuracy)),
          ixRow('Sensitivity (pass recall)', 'TP/(TP+FN)', pv(si.sensitivity), pv(ri.sensitivity)),
          ixRow('Specificity (fail recall)', 'TN/(TN+FP)', pv(si.specificity), pv(ri.specificity)),
          ixRow('Positive predictive value', 'TP/(TP+FP)', pv(si.ppv), pv(ri.ppv)),
          ixRow('Negative predictive value', 'TN/(TN+FN)', pv(si.npv), pv(ri.npv)),
          ixRow('F1 score', '2TP/(2TP+FP+FN)', fmt(si.f1), fmt(ri.f1)),
          ixRow("Cohen's κ", '(po−pe)/(1−pe)', pv(si.kappa), pv(ri.kappa)),
          ixRow("McNemar's test (continuity-corrected)", '(|FP−FN|−1)²/(FP+FN)', 'χ² = ' + fmt(si.mcnemar.chi2) + ', p = ' + fmt(si.mcnemar.p, 3), 'χ² = ' + fmt(ri.mcnemar.chi2) + ', p = ' + fmt(ri.mcnemar.p, 3)))));

      out.append(el('h3', { text: 'Distribution of absolute errors per response', style: 'margin-top:16px' }),
        el('div', { class: 'table-wrap' }, el('table', { class: 'data' },
          el('tr', null, el('th', { text: 'Absolute error (marks)' }), el('th', { class: 'num', text: 'Responses, n' }), el('th', { class: 'num', text: '% of responses' }), el('th', { class: 'num', text: 'Cumulative %' })),
          t.bands.map(b => el('tr', null, el('td', { text: b.label }), el('td', { class: 'num', text: b.n }), el('td', { class: 'num', text: fmt(b.pct, 1) }), el('td', { class: 'num', text: fmt(b.cumPct, 1) }))),
          el('tr', null, el('td', { text: 'Total' }), el('td', { class: 'num', text: t.n }), el('td', { class: 'num', text: '100' }), el('td', { text: '' })))));

      const near = t.totals.filter(x => Math.abs(x.b - passPct / 100 * x.max) <= state.settings.bandPct / 100 * x.max + 1e-9);
      const mis = t.totals.filter(x => (x.a >= passPct / 100 * x.max - 1e-9) !== (x.b >= passPct / 100 * x.max - 1e-9));
      if (mis.length) out.append(el('p', { class: 'small', text: 'Misclassified scripts: ' + mis.map(x => x.script + ' (tool ' + fmtMark(x.a) + ', reference ' + fmtMark(x.b) + ')').join('; ') + '. ' + mis.filter(x => near.includes(x)).length + ' of ' + mis.length + ' lie inside the re-mark band.' }));
      out.append(el('div', { class: 'row', style: 'margin-top:10px' }, el('button', { class: 'btn small', onclick: () => download('agreement-report.json', JSON.stringify(R, (k, v) => (k === 'points' || k === 'abs') ? undefined : v, 2), 'application/json') }, 'Download results (.json)')));
    }, 20);
  }

  function renderCer() {
    const out = $('cerOut');
    out.innerHTML = '';
    const pairs = state.cerPairs;
    if (!pairs.length) { out.append(el('p', { class: 'small muted', text: 'No pairs yet.' })); return; }
    const groups = new Map();
    pairs.forEach(p => { const k = p.label || '(unlabelled)'; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(p); });
    const pooled = list => {
      let ce = 0, cn = 0, we = 0, wn = 0;
      list.forEach(p => { const r = S.errorRates(p.ref, p.hyp); ce += r.cer * r.chars; cn += r.chars; we += r.wer * r.words; wn += r.words; });
      return { cer: cn ? ce / cn : NaN, wer: wn ? we / wn : NaN, words: wn };
    };
    const tbody = [];
    groups.forEach((list, label) => {
      const r = pooled(list);
      const clusters = list.map(p => [p]);
      const cerCI = list.length > 2 ? S.clusterBootstrap(clusters, rs => pooled(rs).cer, 1000, 3) : null;
      const werCI = list.length > 2 ? S.clusterBootstrap(clusters, rs => pooled(rs).wer, 1000, 4) : null;
      tbody.push(el('tr', null, el('td', { text: label }), el('td', { class: 'num', text: list.length }), el('td', { class: 'num', text: r.words }),
        el('td', { class: 'num', text: fmt(r.cer * 100, 1) + (cerCI ? ' (' + fmt(cerCI[0] * 100, 1) + '–' + fmt(cerCI[1] * 100, 1) + ')' : '') }),
        el('td', { class: 'num', text: fmt(r.wer * 100, 1) + (werCI ? ' (' + fmt(werCI[0] * 100, 1) + '–' + fmt(werCI[1] * 100, 1) + ')' : '') })));
    });
    out.append(el('div', { class: 'table-wrap' }, el('table', { class: 'data' },
      el('tr', null, el('th', { text: 'OCR configuration' }), el('th', { class: 'num', text: 'Pairs' }), el('th', { class: 'num', text: 'Words' }), el('th', { class: 'num', text: 'CER % (95% CI)' }), el('th', { class: 'num', text: 'WER % (95% CI)' })),
      tbody)), el('p', { class: 'small muted', text: 'Rates are pooled (total edits ÷ total characters or words). Intervals use a bootstrap over pairs when there are at least 3.' }));
  }

  function refreshCerSource() {
    const sel = $('cerFromSession');
    sel.innerHTML = '';
    sel.append(el('option', { value: '', text: 'Fill OCR output from a session response…' }));
    reviewable().forEach(s => rubric.questions.forEach(q => { if (s.answers[q.id]) sel.append(el('option', { value: s.id + '|' + q.id, text: s.name + ' — ' + q.label })); }));
  }

  function runTimes() {
    const out = $('timeOut');
    out.innerHTML = '';
    state.timeCsv = $('timeCsv').value;
    save();
    const t = E.parseCsv($('timeCsv').value);
    if (t.length < 2) { out.append(el('p', { class: 'muted small', text: 'Paste a CSV with a header row.' })); return; }
    const head = t[0].map(x => x.trim().toLowerCase());
    const hi = head.indexOf('hand_minutes'), ti = head.indexOf('tool_minutes');
    if (hi < 0 || ti < 0) { out.append(el('div', { class: 'notice err', text: 'Columns hand_minutes and tool_minutes are required.' })); return; }
    const hand = [], tool = [];
    t.slice(1).forEach(r => { const a = parseFloat(r[hi]), b = parseFloat(r[ti]); if (isFinite(a) && isFinite(b)) { hand.push(a); tool.push(b); } });
    if (hand.length < 2) { out.append(el('p', { class: 'muted small', text: 'Need at least 2 scripts timed under both conditions.' })); return; }
    const w = S.wilcoxon(hand, tool);
    const iqr = a => fmt(S.quantile(a, 0.25), 1) + '–' + fmt(S.quantile(a, 0.75), 1);
    out.append(el('table', { class: 'data' },
      el('tr', null, el('th', { text: 'Condition' }), el('th', { class: 'num', text: 'Median min/script' }), el('th', { class: 'num', text: 'IQR' })),
      el('tr', null, el('td', { text: 'By hand' }), el('td', { class: 'num', text: fmt(S.median(hand), 1) }), el('td', { class: 'num', text: iqr(hand) })),
      el('tr', null, el('td', { text: 'With tool (incl. review)' }), el('td', { class: 'num', text: fmt(S.median(tool), 1) }), el('td', { class: 'num', text: iqr(tool) }))),
      el('p', { class: 'small', text: 'Wilcoxon signed-rank: n = ' + w.n + ', z = ' + fmt(w.z) + ', p ' + (w.p < 0.001 ? '< 0.001' : '= ' + fmt(w.p, 3)) + '. Median reduction ' + pct(1 - S.median(tool) / S.median(hand), 0) + '.' }));
  }

  function renderOverrides() {
    let reviewed = 0, changed = 0, txt = 0, flagged = 0;
    reviewable().forEach(s => rubric.questions.forEach(q => {
      const a = s.answers[q.id];
      if (!a || !a.result || a.status === 'pending') return;
      reviewed++;
      if (Math.abs(effective(a) - a.originalSuggested) > 1e-9) {
        changed++;
        if ((a.reason || (a.textEdited ? 'text' : 'judgement')) === 'text') txt++;
        if (a.result.confidence !== 'green') flagged++;
      }
    }));
    const out = $('overrideOut');
    out.innerHTML = '';
    out.append(el('h3', { text: 'Override rate (this session)' }),
      reviewed ? el('p', { class: 'small', text: 'Examiners changed ' + changed + ' of ' + reviewed + ' reviewed marks (' + pct(changed / reviewed) + '). ' +
        (changed ? pct(txt / changed) + ' followed correction of the recognised text and ' + pct(1 - txt / changed) + ' reflected a different judgement; ' + pct(flagged / changed) + ' of changes were on amber or red questions.' : '') })
        : el('p', { class: 'small muted', text: 'No reviewed marks yet.' }));
  }

  /** How closely the tool's suggestions matched the examiners' confirmed marks, with cost and time. */
  /** Tool suggestions against the examiners' confirmed marks, plus AI cost and time (confirmed scripts). */
  function agreementStats() {
    const conf = state.scripts.filter(s => s.status === 'confirmed');
    let n = 0, exact = 0, within1 = 0, absSum = 0, pf = 0, pfAgree = 0, seen = 0, imgs = 0;
    const costs = [], procs = [];
    conf.forEach(s => {
      rubric.questions.forEach(q => {
        const a = s.answers[q.id];
        if (!a || !a.result || !(a.text || '').trim()) return;
        n++;
        const d = Math.abs(effective(a) - a.originalSuggested);
        absSum += d;
        if (d < 1e-9) exact++;
        if (d <= 1 + 1e-9) within1++;
        if (a.ai && a.ai.withImages) imgs++;
      });
      const t = scriptTotals(s);
      pf++;
      if ((t.tool >= t.passMark - 1e-9) === t.pass) pfAgree++;
      if (s.cost && s.cost.calls) costs.push(s.cost.usd);
      if (s.procMs) procs.push(s.procMs / 60000);
      seen++;
    });
    return { n, exact, within1, absSum, pf, pfAgree, seen, imgs, costs, procs };
  }

  function renderAgreement() {
    const out = $('agreementOut');
    if (!out) return;
    out.innerHTML = '';
    const { n, exact, within1, absSum, pf, pfAgree, seen, imgs, costs, procs } = agreementStats();
    const row = (k, v, note) => el('tr', null, el('td', { text: k }), el('td', { class: 'num' }, el('strong', { text: v })), el('td', { class: 'small muted', text: note || '' }));
    out.append(el('h3', { text: 'Agents and tool against the examiners (this session)' }));
    if (!n) { out.append(el('p', { class: 'small muted', text: 'Confirm some marked scripts on the Review tab to see how often the examiners agreed with the suggested marks.' })); return; }
    out.append(el('table', null,
      el('tr', null, el('th', { text: 'Measure' }), el('th', { class: 'num', text: 'Value' }), el('th', { text: '' })),
      row('Answers compared', String(n), seen + ' confirmed script' + (seen === 1 ? '' : 's')),
      row('Exactly the examiner\'s mark', pct(exact / n, 0)),
      row('Within 1 mark of the examiner', pct(within1 / n, 0), 'target: 90% or more'),
      row('Mean difference per answer', fmt(absSum / n, 2) + ' marks'),
      row('Pass/fail decision agreed', pfAgree + ' of ' + pf + ' (' + pct(pfAgree / pf, 0) + ')', 'tool total vs examiner total'),
      row('Answers checked against the handwriting', String(imgs), 'second look by the agents'),
      row('AI cost per script', costs.length ? 'US$' + S.mean(costs).toFixed(3) : '–', costs.length ? 'mean of ' + costs.length + '; estimate from token use' : 'no AI calls recorded'),
      row('Processing time per script', procs.length ? S.median(procs).toFixed(1) + ' min' : '–', 'reading, sorting and marking (median)')));
    out.append(el('p', { class: 'small muted', text: 'For a formal check, have the lecturer double-mark about 20 scripts without looking at the suggestions, enter those marks in the reference column below and run the full analysis.' }));
  }

  function renderEvaluation() {
    renderAgreement();
    if (!$('evalCsv').value && state.evalCsv) $('evalCsv').value = state.evalCsv;
    if (!$('timeCsv').value && state.timeCsv) $('timeCsv').value = state.timeCsv;
    $('evalPass').value = state.settings.passPct;
    refreshCerSource();
    renderCer();
    renderOverrides();
  }

  // ------------------------------------------------------------ settings tab

  const bindings = [
    ['setW', 'w', 'num'], ['setTheta', 'theta', 'num'], ['setTau', 'tau', 'num'], ['setStep', 'step', 'num'],
    ['setStop', 'removeStopwords', 'bool'], ['setStem', 'stem', 'bool'], ['setPass', 'passPct', 'num'], ['setBand', 'bandPct', 'num'],
    ['setSeg', 'segMode', 'str'], ['setSubs', 'subs', 'str'], ['setEngine', 'engine', 'str'], ['setOcrEngine', 'ocrSpaceEngine', 'str'],
    ['setMethod', 'method', 'str'], ['setReadable', 'readable', 'bool'],
    ['setW1', 'w1', 'num'], ['setW2', 'w2', 'num'], ['setW3', 'w3', 'num'], ['setCap', 'capInaccurate', 'bool'], ['setSpell', 'spellFix', 'bool'], ['setAiMap', 'aiMap', 'bool'],
    ['setMarkMode', 'markMode', 'str'], ['setCourse', 'course', 'str'], ['setLearn', 'learn', 'bool'], ['setImageCheck', 'imageCheck', 'bool']
  ];
  const ppBindings = [['ppEnabled', 'enabled', 'bool'], ['ppRotate', 'autoRotate', 'bool'], ['ppFlatten', 'flatten', 'bool'], ['ppRules', 'eraseRules', 'bool'], ['ppPitch', 'targetPitch', 'num'], ['ppInk', 'inkOnly', 'bool'], ['ppLines', 'removeLines', 'bool'], ['ppMedian', 'median', 'num'], ['ppContrast', 'contrast', 'num'], ['ppSharpen', 'sharpen', 'num'], ['ppBinarize', 'binarize', 'str'], ['ppClosing', 'closing', 'num']];

  function engineOptions() {
    const sel = $('setEngine');
    const opt = v => sel.querySelector('option[value="' + v + '"]');
    if (SRV.enabled) {
      // Hosted: the server's AI reader replaces browser-side keys.
      ['claude', 'ocrspace'].forEach(v => { const o = opt(v); if (o) o.remove(); });
      if (serverAI && !opt('server')) sel.insertBefore(el('option', { value: 'server', text: 'Adelani Super Intelligent Agents (best for cursive and joined-up writing)' }), sel.firstChild);
      const best = opt('best');
      if (best) { if (serverAI) best.textContent = 'Best of Adelani Super Intelligent Agents + Tesseract'; else best.remove(); }
    }
  }

  function loadSettingsUI() {
    engineOptions();
    bindings.forEach(([id, k, t]) => { const n = $(id); if (t === 'bool') n.checked = !!state.settings[k]; else n.value = state.settings[k]; });
    ppBindings.forEach(([id, k, t]) => { const n = $(id); if (t === 'bool') n.checked = !!state.settings.pp[k]; else n.value = state.settings.pp[k]; });
    $('setKey').value = apiKey;
    $('setClaudeKey').value = claudeKey;
    renderKeyStatus();
    $('ppContrastV').textContent = fmt(state.settings.pp.contrast);
    $('ppSharpenV').textContent = fmt(state.settings.pp.sharpen, 1);
    renderMemory();
  }

  function renderKeyStatus() {
    const show = (statusId, btnId, key) => {
      const saved = !!key && ST.getPref(statusId === 'claudeKeyStatus' ? 'claudeKey' : 'ocrspaceKey', '') === key;
      $(statusId).textContent = !key ? 'No key entered.' : saved ? '✓ Key saved on this device. You won\'t be asked again.' : 'Key in use for this session (this browser blocks saving it).';
      $(statusId).style.color = key ? 'var(--green)' : '';
      $(btnId).classList.toggle('hidden', !key);
    };
    show('claudeKeyStatus', 'forgetClaudeKey', claudeKey);
    show('ocrKeyStatus', 'forgetOcrKey', apiKey);
  }

  let rescoreTimer = null;
  function bindSettings() {
    bindings.forEach(([id, k, t]) => {
      $(id).addEventListener(t === 'str' && id === 'setSubs' ? 'input' : 'change', e => {
        const n = e.target;
        let v = t === 'bool' ? n.checked : t === 'num' ? parseFloat(n.value) : n.value;
        if (t === 'num' && !isFinite(v)) { n.value = state.settings[k]; return; }
        state.settings[k] = v;
        if (k === 'engine') renderPrivacy();
        if (k === 'course') { state.settings.course = String(v).trim().slice(0, 40); renderMemory(); }
        if (k === 'markMode') toast(modeName(v) + ' marking. Answers already marked by the agents need re-marking: use "Mark all with AI" on the Review tab.', 6000);
        save();
        clearTimeout(rescoreTimer);
        rescoreTimer = setTimeout(() => { applyRubric(); save(); }, 300);
      });
    });
    ppBindings.forEach(([id, k, t]) => {
      $(id).addEventListener(t === 'num' && /Contrast|Sharpen/.test(id) ? 'input' : 'change', e => {
        const n = e.target;
        state.settings.pp[k] = t === 'bool' ? n.checked : t === 'num' ? parseFloat(n.value) : n.value;
        $('ppContrastV').textContent = fmt(state.settings.pp.contrast);
        $('ppSharpenV').textContent = fmt(state.settings.pp.sharpen, 1);
        renderPrivacy();
        save();
      });
    });
    // Keys are saved automatically in this browser (localStorage) as soon as they are entered,
    // so the examiner is not asked again on this device. "Forget key" removes them.
    const saveKey = (input, pref, set) => {
      let t = null;
      const commit = () => { const v = input.value.trim(); set(v); ST.setPref(pref, v || null); renderKeyStatus(); renderPrivacy(); };
      input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(commit, 400); });
      input.addEventListener('change', commit);
    };
    saveKey($('setClaudeKey'), 'claudeKey', v => { claudeKey = v; });
    saveKey($('setKey'), 'ocrspaceKey', v => { apiKey = v; });
    $('forgetClaudeKey').addEventListener('click', () => {
      if (!confirm('Remove the Anthropic API key from this device?')) return;
      claudeKey = ''; $('setClaudeKey').value = ''; ST.setPref('claudeKey', null); renderKeyStatus(); renderPrivacy();
    });
    $('forgetOcrKey').addEventListener('click', () => {
      if (!confirm('Remove the OCR.space API key from this device?')) return;
      apiKey = ''; $('setKey').value = ''; ST.setPref('ocrspaceKey', null); renderKeyStatus(); renderPrivacy();
    });
    $('memoryDelete').addEventListener('click', async () => {
      if (!courseSet()) return;
      const all = SRV.user && SRV.user.role === 'superadmin';
      if (!confirm((all ? 'Delete everything the agents learnt for ' : 'Delete the decisions you taught the agents for ') + state.settings.course + '? This cannot be undone.')) return;
      try { await SRV.api('memory/delete', { course: state.settings.course }); toast('Course memory deleted.'); } catch (e) { toast('Could not delete: ' + e.message, 6000); }
      renderMemory();
    });
    $('resetSettings').addEventListener('click', () => {
      if (!confirm('Restore all scoring, OCR and preprocessing settings to their defaults?')) return;
      state.settings = clone(DEFAULT_SETTINGS);
      loadSettingsUI();
      applyRubric();
      renderPrivacy();
      save();
    });
    $('warmTesseract').addEventListener('click', async () => {
      $('warmStatus').textContent = 'Loading…';
      try {
        await O.getTesseract();
        const st = O.engineStatus();
        $('warmStatus').textContent = 'Ready (' + (st.tesseractLocal ? 'bundled copy' : 'from CDN') + ').';
      } catch (e) { $('warmStatus').textContent = 'Failed: ' + e.message; }
    });
    $('ppPreviewBtn').addEventListener('click', async () => {
      const v = $('ppPreviewPage').value;
      if (!v) { toast('Choose a page first.'); return; }
      const [sid, pid] = v.split('|');
      const s = state.scripts.find(x => x.id === sid);
      const p = s && s.pages.find(x => x.id === pid);
      const b = p && await ST.getBlob(p.id);
      if (!b) return;
      const c = await O.blobToCanvas(b, p.rotation, 1600);
      const pc = P.processCanvas(c, state.settings.pp);
      const box = $('ppPreview');
      box.innerHTML = '';
      const a = el('img', { src: c.toDataURL('image/jpeg', 0.85), alt: 'Original', style: 'width:100%;background:#fff' });
      const bimg = el('img', { src: pc.toDataURL('image/jpeg', 0.85), alt: 'Processed', style: 'width:100%;background:#fff' });
      box.append(el('div', null, el('div', { class: 'small muted', text: 'Original' }), a), el('div', null, el('div', { class: 'small muted', text: 'Processed' }), bimg));
    });
  }

  function refreshPreviewPages() {
    const sel = $('ppPreviewPage');
    const cur = sel.value;
    sel.innerHTML = '';
    sel.append(el('option', { value: '', text: 'Preview on page…' }));
    state.scripts.forEach(s => s.pages.forEach((p, i) => sel.append(el('option', { value: s.id + '|' + p.id, text: s.name + ' — page ' + (i + 1), selected: cur === s.id + '|' + p.id }))));
  }

  // ------------------------------------------------------------ users (super admin)

  function showTempPassword(box, email, pw) {
    box.innerHTML = '';
    box.append(el('div', { class: 'notice info' },
      el('div', null, 'Temporary password for ', el('strong', { text: email }), ' (shown only now; they must change it at first sign-in):'),
      el('div', { class: 'row', style: 'margin-top:6px' }, el('span', { class: 'temp-pw', text: pw }),
        el('button', { class: 'btn small', type: 'button', onclick: () => { navigator.clipboard && navigator.clipboard.writeText(pw).then(() => toast('Copied.')); } }, 'Copy'))));
  }

  async function createUser(e) {
    e.preventDefault();
    const box = $('newUserResult');
    box.innerHTML = '';
    try {
      const r = await SRV.api('admin/users', {
        email: $('nuEmail').value, name: $('nuName').value, role: $('nuRole').value,
        monthlyPageLimit: $('nuLimit').value, password: $('nuPassword').value || undefined
      });
      if (r.temporaryPassword) showTempPassword(box, r.user.email, r.temporaryPassword);
      else box.append(el('div', { class: 'notice info', text: 'Account created for ' + r.user.email + ' with the password you entered. They must change it at first sign-in.' }));
      ['nuEmail', 'nuName', 'nuPassword'].forEach(id => { $(id).value = ''; });
      $('nuLimit').value = 0;
      renderUsers();
    } catch (err) {
      if (!(SRV.handleAuthError && SRV.handleAuthError(err))) box.append(el('div', { class: 'notice err', text: err.message }));
    }
  }

  async function renderUsers() {
    const table = $('usersTable');
    if (!SRV.enabled || !SRV.user || SRV.user.role !== 'superadmin') { table.innerHTML = ''; return; }
    let data;
    try { data = await SRV.api('admin/users'); } catch (err) { if (!(SRV.handleAuthError && SRV.handleAuthError(err))) toast(err.message); return; }
    table.innerHTML = '';
    table.append(el('thead', null, el('tr', null, ['Name', 'E-mail', 'Role', 'Status', 'AI pages this month', 'Monthly page limit', 'Last sign-in', 'Actions'].map(h => el('th', { text: h })))));
    const body = el('tbody');
    const act = async (u, patch, confirmText) => {
      if (confirmText && !confirm(confirmText)) return;
      try {
        const r = await SRV.api('admin/users/' + u.id, patch, 'PATCH');
        if (r.temporaryPassword) showTempPassword($('newUserResult'), u.email, r.temporaryPassword);
        renderUsers();
      } catch (err) { toast(err.message, 6000); }
    };
    data.users.forEach(u => {
      const me = u.id === SRV.user.id;
      const limit = el('input', { type: 'number', min: 0, value: u.monthlyPageLimit, style: 'width:80px', 'aria-label': 'Monthly page limit for ' + u.email,
        onchange: e => act(u, { monthlyPageLimit: e.target.value }) });
      const role = el('select', { 'aria-label': 'Role for ' + u.email, onchange: e => act(u, { role: e.target.value }, 'Change ' + u.email + ' to ' + e.target.value + '?') },
        el('option', { value: 'lecturer', text: 'Lecturer', selected: u.role === 'lecturer' }), el('option', { value: 'superadmin', text: 'Super admin', selected: u.role === 'superadmin' }));
      body.append(el('tr', null,
        el('td', { text: u.name + (me ? ' (you)' : '') }), el('td', { text: u.email }), el('td', null, role),
        el('td', null, el('span', { class: 'badge ' + (u.disabled ? 'red' : u.mustChangePassword ? 'amber' : 'green'), text: u.disabled ? 'Disabled' : u.mustChangePassword ? 'Must change password' : 'Active' })),
        el('td', { class: 'num', text: u.pagesThisMonth }), el('td', null, limit),
        el('td', { class: 'small', text: u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : 'never' }),
        el('td', null, el('div', { class: 'row' },
          el('button', { class: 'btn small', type: 'button', onclick: () => act(u, { resetPassword: true }, 'Reset the password for ' + u.email + '? They will be signed out and get a new temporary password.') }, 'Reset password'),
          me ? null : el('button', { class: 'btn small', type: 'button', onclick: () => act(u, { disabled: !u.disabled }, (u.disabled ? 'Enable ' : 'Disable ') + u.email + '?') }, u.disabled ? 'Enable' : 'Disable'),
          me ? null : el('button', { class: 'btn small danger', type: 'button', onclick: async () => {
            if (!confirm('Delete the account ' + u.email + '? This cannot be undone. Their marking data stays only in their own browser.')) return;
            try { await SRV.api('admin/users/' + u.id, undefined, 'DELETE'); renderUsers(); } catch (err) { toast(err.message, 6000); }
          } }, 'Delete')))));
    });
    table.append(body);
  }

  // ------------------------------------------------------------ tabs & wiring

  function switchTab(name) {
    if (currentTab === 'review' && name !== 'review') timerPause();
    currentTab = name;
    document.querySelectorAll('nav.tabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
    document.querySelectorAll('section.tab').forEach(s => s.classList.toggle('active', s.id === 'tab-' + name));
    if (name === 'rubric') renderRubric();
    if (name === 'scripts') renderScripts();
    if (name === 'review') renderReview();
    if (name === 'results') renderResults();
    if (name === 'evaluation') renderEvaluation();
    if (name === 'settings') refreshPreviewPages();
    if (name === 'users') renderUsers();
    try { sessionStorage.setItem('hwgrader.tab', name); } catch (e) { /* ignore */ }
  }

  function renderAll() {
    renderPrivacy();
    updateCounts();
    switchTab(currentTab);
  }

  function wire() {
    document.querySelectorAll('nav.tabs button').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));

    // rubric
    const rt = $('rubricText');
    rt.value = state.rubricText;
    let rtTimer = null;
    rt.addEventListener('input', () => {
      clearTimeout(rtTimer);
      rtTimer = setTimeout(() => { state.rubricText = rt.value; applyRubric(); renderRubric(); save(); }, 300);
    });
    $('rubricSample').addEventListener('click', () => {
      if (rt.value.trim() && rt.value !== SAMPLE_RUBRIC && !confirm('Replace the current rubric with the sample?')) return;
      rt.value = state.rubricText = SAMPLE_RUBRIC;
      applyRubric(); renderRubric(); save();
    });
    $('rubricImport').addEventListener('change', async e => {
      const f = e.target.files[0];
      if (!f) return;
      rt.value = state.rubricText = await f.text();
      e.target.value = '';
      applyRubric(); renderRubric(); save();
    });
    $('rubricExport').addEventListener('click', () => download('rubric.txt', rt.value));
    $('refineBtn').addEventListener('click', refineFromMemory);
    $('guideImport').addEventListener('change', async e => {
      const f = e.target.files[0];
      e.target.value = '';
      if (!f) return;
      if (f.size > 12 * 1024 * 1024) { toast('That file is larger than 12 MB. Use a smaller PDF or photo.'); return; }
      const msgs = $('rubricMessages');
      msgs.innerHTML = '';
      msgs.append(el('div', { class: 'notice info', text: 'Reading "' + f.name + '" and building the rubric… this can take up to a minute.' }));
      try {
        let mediaType = f.type || '';
        if (!mediaType && /\.docx$/i.test(f.name)) mediaType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        if (!mediaType && /\.txt$/i.test(f.name)) mediaType = 'text/plain';
        let body;
        if (/^image\//.test(mediaType) && !/^image\/(jpeg|png|webp)$/.test(mediaType)) {
          // e.g. HEIC from iPhones: convert to JPEG in the browser first.
          const c = await O.blobToCanvas(f, 0, 2400);
          body = { file: c.toDataURL('image/jpeg', 0.9).split(',')[1], mediaType: 'image/jpeg', filename: f.name };
        } else {
          const dataUrl = await blobToDataUrl(f);
          body = { file: dataUrl.split(',')[1], mediaType: mediaType, filename: f.name };
        }
        const r = await SRV.api('ai/rubric', body);
        msgs.innerHTML = '';
        if (!r.questions) { msgs.append(el('div', { class: 'notice err', text: 'No prose questions were found in that document.' })); renderRubric(); return; }
        if (rt.value.trim() && !confirm('Replace the current rubric with the ' + r.questions + ' question(s) read from "' + f.name + '"?')) { renderRubric(); return; }
        rt.value = state.rubricText = r.rubricText;
        applyRubric(); renderRubric(); save();
        state.rubricSuggestions = (r.suggestions || []).map(sg => Object.assign({}, sg, { status: 'pending' }));
        save(); renderRubric();
        if (r.warnings && r.warnings.length) $('rubricMessages').prepend(el('div', { class: 'notice warn' }, el('strong', { text: 'Check these points from the marking guide:' }), el('ul', null, r.warnings.map(w => el('li', { text: w })))));
        toast('Rubric created from the marking guide' + (state.rubricSuggestions.length ? ', with ' + state.rubricSuggestions.length + ' suggestion(s) to review' : '') + '. Check each question before marking.', 6000);
      } catch (err) {
        if (SRV.handleAuthError && SRV.handleAuthError(err)) return;
        msgs.innerHTML = '';
        msgs.append(el('div', { class: 'notice err', text: 'Could not read the marking guide: ' + err.message }));
      }
    });

    // uploads
    $('fileInput').addEventListener('change', e => { addFiles(e.target.files); e.target.value = ''; });
    const dz = $('dropzone');
    ['dragenter', 'dragover'].forEach(t => dz.addEventListener(t, e => { e.preventDefault(); dz.classList.add('drag'); }));
    ['dragleave', 'drop'].forEach(t => dz.addEventListener(t, e => { e.preventDefault(); dz.classList.remove('drag'); }));
    dz.addEventListener('drop', e => addFiles(e.dataTransfer.files));
    $('demoBtn').addEventListener('click', addDemoScript);
    $('cameraInput').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; newCameraScript(f); });
    if (O.LOW_MEMORY) document.documentElement.classList.add('touch');
    $('processAllBtn').addEventListener('click', () => {
      const todo = state.scripts.filter(s => s.status === 'new' || s.status === 'processing');
      if (!todo.length) { toast('Nothing pending. Use "Re-run OCR" on a script to process it again.'); return; }
      processScripts(todo, false);
    });
    $('stopBtn').addEventListener('click', () => { stopRequested = true; $('stopBtn').disabled = true; setProgress(0, 'Stopping after the current page…'); });

    // review
    $('scriptSelect').addEventListener('change', e => { timerPause(); state.selectedId = e.target.value; viewer.pageIdx = 0; save(); renderReview(); });
    $('prevScript').addEventListener('click', () => moveScript(-1));
    $('nextScript').addEventListener('click', () => moveScript(1));
    $('showProcessed').addEventListener('change', () => { const s = selected(); if (s) renderViewer(s); });
    $('zoomIn').addEventListener('click', () => { viewer.zoom = Math.min(4, viewer.zoom * 1.25); $('stageImg').style.width = viewer.zoom * 100 + '%'; });
    $('zoomOut').addEventListener('click', () => { viewer.zoom = Math.max(0.5, viewer.zoom / 1.25); $('stageImg').style.width = viewer.zoom * 100 + '%'; });
    $('unassignedText').addEventListener('input', e => { const s = selected(); if (s) { s.unassigned = e.target.value; save(); } });
    $('resegmentBtn').addEventListener('click', () => {
      const s = selected();
      if (!s || !confirm('Rebuild every answer from the page OCR text? Text edits and marks for this script will be lost.')) return;
      s.aiMap = null;
      compileScript(s); save(); renderReview();
      remapAndCompile(s);
    });
    $('aiMarkAllBtn').addEventListener('click', async () => {
      const s = selected();
      if (!s) return;
      const btn = $('aiMarkAllBtn');
      btn.disabled = true;
      btn.textContent = 'Marking…';
      try { await aiMarkScript(s, (q, k, second) => { btn.textContent = (second ? 'Checking handwriting ' : 'Marked ') + k + '…'; }); logMarking(s); } catch (e) { toast('AI marking stopped: ' + e.message, 6000); }
      btn.disabled = false;
      btn.textContent = 'Mark all with AI';
      save();
      renderReview();
    });
    $('acceptAllBtn').addEventListener('click', () => {
      const s = selected();
      if (!s) return;
      let n = 0;
      rubric.questions.forEach(q => { const a = s.answers[q.id]; if (a && a.status === 'pending' && a.result.confidence === 'green') { a.final = a.result.suggested; a.status = 'accepted'; n++; } });
      save(); renderReview();
      toast(n ? 'Accepted ' + n + ' green suggestion(s).' : 'No pending green questions.');
    });
    $('confirmBtn').addEventListener('click', () => {
      const s = selected();
      if (!s) return;
      if (s.status === 'confirmed') { s.status = 'review'; s.confirmedAt = null; logEv(s, 'Reopened by the examiner.'); save(); renderReview(); return; }
      const pending = rubric.questions.filter(q => s.answers[q.id] && s.answers[q.id].status === 'pending');
      if (pending.length && !confirm(pending.length + ' question(s) have not been reviewed (' + pending.map(q => q.label).join(', ') + '). Accept their suggested marks and confirm?')) return;
      if (scriptTotals(s).nearPass && !confirm('This script is near the pass mark and should be re-marked in full. Confirm anyway?')) return;
      // Only decisions the examiner made count as lessons; marks accepted unseen here do not.
      const examined = rubric.questions.filter(q => s.answers[q.id] && s.answers[q.id].status !== 'pending');
      pending.forEach(q => { const a = s.answers[q.id]; a.final = a.result.suggested; a.status = 'accepted'; });
      rubric.questions.forEach(q => {
        const a = s.answers[q.id];
        if (a && !a.reason && Math.abs(effective(a) - a.originalSuggested) > 1e-9) a.reason = a.textEdited ? 'text' : 'judgement';
      });
      timerPause();
      s.status = 'confirmed';
      s.confirmedAt = Date.now();
      {
        const t = scriptTotals(s);
        const pendingAnswered = pending.filter(q => (s.answers[q.id].text || '').trim()).length;
        const changedQs = rubric.questions.filter(q => { const a = s.answers[q.id]; return a && a.result && Math.abs(effective(a) - a.originalSuggested) > 1e-9; });
        logEv(s, 'Confirmed by the examiner: ' + fmtMark(t.final) + ' / ' + fmtMark(t.max) + ' (' + (t.pass ? 'pass' : 'fail') + '); ' +
          (changedQs.length ? 'marks changed for ' + changedQs.map(q => q.label).join(', ') : 'all suggested marks kept') +
          (pendingAnswered ? '; ' + pendingAnswered + ' answered question(s) accepted without individual review' : '') + '.');
      }
      save();
      learnFrom(s, examined);
      const next = reviewable().find(x => x.status === 'review');
      if (next) { state.selectedId = next.id; viewer.pageIdx = 0; toast('Confirmed. Next: ' + next.name); }
      else toast('Script confirmed. All processed scripts are confirmed.');
      renderReview();
      window.scrollTo(0, 0);
    });
    document.addEventListener('keydown', e => {
      if (currentTab !== 'review' || !e.altKey) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); moveScript(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); moveScript(1); }
    });

    // results
    $('exportCsvLong').addEventListener('click', () => download('marks-per-question.csv', longCsv(), 'text/csv'));
    $('exportCsvWide').addEventListener('click', () => download('marks-per-script.csv', wideCsv(), 'text/csv'));
    $('exportJson').addEventListener('click', exportSession);
    $('reportBtn').addEventListener('click', () => downloadReport($('reportWho').value || null));
    $('reportBtn2').addEventListener('click', () => downloadReport(null));
    $('reportOneBtn').addEventListener('click', () => { if (state.selectedId) downloadReport(state.selectedId); else toast('Choose a script first.'); });
    $('reportWho').addEventListener('focus', fillReportWho);
    $('perfLevel').addEventListener('change', renderPerformance);
    $('printBtn').addEventListener('click', () => window.print());
    $('newUserForm').addEventListener('submit', createUser);
    $('refreshUsers').addEventListener('click', renderUsers);
    $('importJson').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) importSession(f); });
    $('clearAll').addEventListener('click', async () => {
      if (!confirm('Delete all scripts, page images and marks from this browser? Export first if you need them.')) return;
      timerPause();
      await ST.clearBlobs();
      urlCache.forEach(u => URL.revokeObjectURL(u));
      urlCache.clear();
      state.scripts = [];
      state.selectedId = null;
      save();
      renderAll();
      toast('Cleared.');
    });

    // evaluation
    $('evalFromSession').addEventListener('click', () => evalFromSession(false));
    $('evalFinalAsRef').addEventListener('click', () => evalFromSession(true));
    $('evalImport').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (f) { $('evalCsv').value = await f.text(); state.evalCsv = $('evalCsv').value; save(); } });
    $('evalTemplate').addEventListener('click', () => download('agreement-template.csv', 'script,question,max,tool,reference,examiner1,examiner2,examiner3\nS01,Q1,5,3.5,,4,3.5,\n', 'text/csv'));
    $('evalRun').addEventListener('click', runEvaluation);
    $('cerFromSession').addEventListener('change', e => {
      const [sid, qid] = e.target.value.split('|');
      const s = state.scripts.find(x => x.id === sid);
      if (s && s.answers[qid]) $('cerHyp').value = s.answers[qid].ocrText;
    });
    $('cerAdd').addEventListener('click', () => {
      const ref = $('cerRef').value.trim(), hyp = $('cerHyp').value.trim();
      if (!ref) { toast('Enter the ground-truth transcription.'); return; }
      state.cerPairs.push({ ref: ref, hyp: hyp, label: $('cerLabel').value.trim() });
      $('cerRef').value = ''; $('cerHyp').value = '';
      save(); renderCer();
    });
    $('cerClear').addEventListener('click', () => { if (confirm('Remove all OCR accuracy pairs?')) { state.cerPairs = []; save(); renderCer(); } });
    $('timeFromSession').addEventListener('click', () => {
      timerPause();
      const prior = new Map();
      const t = E.parseCsv($('timeCsv').value);
      if (t.length > 1) {
        const head = t[0].map(x => x.trim().toLowerCase());
        const hi = head.indexOf('hand_minutes');
        t.slice(1).forEach(r => prior.set(r[0], hi >= 0 ? r[hi] : ''));
      }
      const rows = [['script', 'hand_minutes', 'tool_minutes']];
      state.scripts.filter(s => s.status === 'confirmed').forEach(s => rows.push([s.name, prior.get(s.name) || '', fmt(s.timeMs / 60000, 2)]));
      if (rows.length === 1) { toast('Confirm some scripts first; marking time is recorded while you review.'); return; }
      $('timeCsv').value = E.toCsv(rows);
      state.timeCsv = $('timeCsv').value;
      save();
      timerResume();
    });
    $('timeRun').addEventListener('click', runTimes);

    // misc
    $('modalClose').addEventListener('click', () => $('modal').classList.add('hidden'));
    $('modal').addEventListener('click', e => { if (e.target.id === 'modal') $('modal').classList.add('hidden'); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') $('modal').classList.add('hidden'); });
    $('themeBtn').addEventListener('click', () => {
      const root = document.documentElement;
      const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
      root.dataset.theme = dark ? 'light' : 'dark';
      ST.setPref('theme', root.dataset.theme);
    });
    const th = ST.getPref('theme', null);
    if (th) document.documentElement.dataset.theme = th;
    window.addEventListener('online', renderPrivacy);
    window.addEventListener('offline', renderPrivacy);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') timerResume(); else timerPause(); });
    window.addEventListener('beforeunload', () => { timerPause(); ST.saveState(state); });
    setInterval(timerDisplay, 1000);

    bindSettings();
    loadSettingsUI();
  }

  // ------------------------------------------------------------ start

  wire();
  // Scripts that were mid-OCR when the page closed go back to "not processed".
  state.scripts.forEach(s => { if (s.status === 'processing') s.status = 'new'; });
  applyRubric();
  let startTab = 'rubric';
  try { startTab = sessionStorage.getItem('hwgrader.tab') || (state.scripts.length ? 'scripts' : 'rubric'); } catch (e) { /* ignore */ }
  const startBtn = document.querySelector('nav.tabs button[data-tab="' + startTab + '"]');
  if (!startBtn || startBtn.classList.contains('hidden')) startTab = 'rubric';
  currentTab = startTab;
  renderAll();

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('sw.js').catch(err => console.warn('Service worker not registered:', err));
  }
  if (location.protocol === 'file:') {
    toast('Opened from disk: OCR may be blocked. Serve this folder over HTTP (see Help).', 8000);
  }

  // Exposed for automated tests and debugging.
  window.__grader = { get state() { return state; }, get rubric() { return rubric; }, processScripts: processScripts, switchTab: switchTab };
})();
