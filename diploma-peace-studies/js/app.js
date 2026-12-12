/* =====================================================================
   Diploma e-learning engine
   Routes:
     #/                     programme home (years, semesters, courses)
     #/programme            programme information (outcomes, assessment, progression)
     #/course/DCR-51101     course page (official specification + lessons)
     #/unit/:id             lesson player     #/quiz/:id   unit quiz
     #/sim/:code            course simulation #/exam/:code course exam
     #/results              results record    #/statement/:code  statement of completion
     #/reset
   ===================================================================== */
(function () {
  'use strict';
  const P = window.PROGRAMME, S = P.settings, SPECS = window.COURSE_SPECS, L = window.LESSONS;
  const VIDEOS = window.VIDEO_MANIFEST || {};
  const app = document.getElementById('app');
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const COLORS = ['#f97316', '#3b82f6', '#22c55e', '#ec4899', '#8b5cf6', '#14b8a6', '#f59e0b', '#ef4444', '#0ea5e9', '#a855f7'];

  /* ---------------- data ---------------- */
  const slug = (code) => code.replace(' ', '-');
  const unslug = (s) => decodeURIComponent(s || '').replace('-', ' ');
  SPECS.forEach((c, i) => {
    c.color = COLORS[i % COLORS.length];
    c.lessons = L[c.code] || null;
    if (c.lessons) c.lessons.units.forEach((u, k) => { u.course = c; u.index = k; });
  });
  const spec = (code) => SPECS.find((c) => c.code === code);
  const allUnits = () => SPECS.flatMap((c) => (c.lessons ? c.lessons.units : []));
  const unitById = (id) => allUnits().find((u) => u.id === id);
  const words = (t) => (String(t).match(/\S+/g) || []).length;
  const unitMinutes = (u) => u.slides.reduce((a, s) => a + words(s.say), 0) / S.wordsPerMinute;
  const fmtMin = (m) => { const s = Math.round(m * 60); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const MAXW = 22; // longest chunk sent to the voice in one go (Chrome cuts off utterances after ~15 s)
  const splitLong = (x) => {
    if (words(x) <= MAXW) return [x];
    const parts = x.split(/(?<=[,;:])\s+/); const out = []; let cur = '';
    for (const p of parts) { if (cur && words(cur + ' ' + p) > MAXW) { out.push(cur); cur = p; } else cur = cur ? cur + ' ' + p : p; }
    if (cur) out.push(cur);
    return out;
  };
  const sentences = (t) => (String(t).match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g) || [t]).map((x) => x.trim()).filter(Boolean).flatMap(splitLong);
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const shuffleOptions = (q) => { const idx = shuffle(q.options.map((_, i) => i)); return { ...q, options: idx.map((i) => q.options[i]), answer: idx.indexOf(q.answer) }; };
  const semName = (y, s) => `Year ${y === 1 ? 'One' : 'Two'} – Semester ${s === 1 ? 'I' : 'II'}`;

  /* ---------------- progress ---------------- */
  const KEY = 'dcrps-progress-v1';
  const store = {
    d: (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })(),
    save() { localStorage.setItem(KEY, JSON.stringify(this.d)); updateOverall(); },
    get(kind, id) { this.d[kind] = this.d[kind] || {}; return (this.d[kind][id] = this.d[kind][id] || {}); },
  };
  const passed = (u) => (store.get('units', u.id).best ?? -1) >= S.passMark;
  const unlocked = (u) => !S.sequentialUnits || u.index === 0 || passed(u.course.lessons.units[u.index - 1]);
  const courseUnitsDone = (c) => !!c.lessons && c.lessons.units.every(passed);
  function courseRecord(c) {
    if (!c.lessons) return null;
    const us = c.lessons.units, n = us.length;
    const avg = us.reduce((a, u) => a + (store.get('units', u.id).best || 0), 0) / n;
    const sim = store.get('sims', c.code).best;
    const exam = store.get('exams', c.code).best;
    return {
      done: us.filter(passed).length, n,
      tests: Math.round(avg * 10) / 100,                        // out of 10
      cases: sim != null ? Math.round(sim * 5) / 100 : null,      // out of 5
      exam, examMarks: exam != null ? Math.round(exam * 50) / 100 : null, // out of 50
      complete: us.every(passed) && sim != null && (exam ?? 0) >= S.passMark,
    };
  }
  function updateOverall() {
    const list = allUnits();
    const p = list.length ? Math.round((list.filter(passed).length / list.length) * 100) : 0;
    $('#opFill').style.width = p + '%'; $('#opText').textContent = p + '%';
  }

  /* ---------------- voice ---------------- */
  const TTS = {
    supported: 'speechSynthesis' in window, voices: [], voice: null, token: 0,
    rate: parseFloat(localStorage.getItem('dcrps-rate') || '1'),
    load() {
      if (!this.supported) return;
      const pick = () => {
        this.voices = speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang));
        const saved = localStorage.getItem('dcrps-voice');
        this.voice = this.voices.find((v) => v.name === saved) || this.best();
        document.dispatchEvent(new Event('voices'));
      };
      pick(); speechSynthesis.onvoiceschanged = pick;
    },
    match(v) { const n = v.name.toLowerCase(); if (S.voiceGender === 'male' && n.includes('female')) return false; return S.voiceHints.some((h) => n.includes(h)); },
    best() {
      for (const p of S.preferredVoices) { const v = this.voices.find((x) => x.name.toLowerCase().includes(p.toLowerCase())); if (v) return v; }
      return this.voices.find((v) => this.match(v) && /en-GB/i.test(v.lang)) || this.voices.find((v) => this.match(v)) || this.voices[0] || null;
    },
    sorted() { return this.voices.slice().sort((a, b) => (this.match(b) - this.match(a)) || a.name.localeCompare(b.name)); },
    /** Speak a list of chunks back-to-back with no gaps: every chunk is queued in the
        speech engine at once, so the engine runs them continuously.
        cb: onStart(k), onBoundary(k, charIndex), onEnd(k), onDone() */
    speakQueue(chunks, cb = {}) {
      const tk = ++this.token; clearTimeout(this._t); clearInterval(this._dog);
      const est = (x) => (words(x) / (S.wordsPerMinute * this.rate)) * 60000;
      if (!this.supported || !this.voices.length) {                       // silent fallback: timed captions
        const step = (k) => { if (tk !== this.token) return; if (k >= chunks.length) return cb.onDone && cb.onDone();
          cb.onStart && cb.onStart(k); this._t = setTimeout(() => { if (tk !== this.token) return; cb.onEnd && cb.onEnd(k); step(k + 1); }, est(chunks[k])); };
        return step(0);
      }
      speechSynthesis.cancel();
      let cur = -1, done = false, idle = 0; const t0 = performance.now();
      const finishFrom = (k) => { // advance (used by the watchdog if the engine drops an end event)
        if (done || tk !== this.token) return;
        for (let j = Math.max(k, 0); j < chunks.length; j++) if (j > cur) { cur = j; cb.onStart && cb.onStart(j); cb.onEnd && cb.onEnd(j); }
        done = true; clearInterval(this._dog); cb.onDone && cb.onDone();
      };
      this.queue = chunks.map((text, k) => {
        const u = new SpeechSynthesisUtterance(text);
        if (this.voice) { u.voice = this.voice; u.lang = this.voice.lang; } else u.lang = 'en-GB';
        u.rate = this.rate; u.pitch = S.voicePitch || 1;
        u.onstart = () => { if (tk !== this.token) return; cur = k; idle = 0; cb.onStart && cb.onStart(k); };
        u.onboundary = (e) => { if (tk !== this.token || (e.name && e.name !== 'word')) return; if (cur !== k) { cur = k; cb.onStart && cb.onStart(k); } cb.onBoundary && cb.onBoundary(k, e.charIndex); };
        u.onend = () => { if (tk !== this.token) return; cb.onEnd && cb.onEnd(k); if (k === chunks.length - 1 && !done) { done = true; clearInterval(this._dog); cb.onDone && cb.onDone(); } };
        u.onerror = (e) => { if (tk !== this.token || e.error === 'interrupted' || e.error === 'canceled') return; if (k === chunks.length - 1) finishFrom(k); };
        return u;
      });
      // queue everything at once (a short delay after cancel() avoids a Chrome bug that drops the first utterance)
      this._t = setTimeout(() => { if (tk !== this.token) return; this.queue.forEach((u) => speechSynthesis.speak(u)); if (speechSynthesis.paused) speechSynthesis.resume(); }, 30);
      // watchdog: if the engine goes silent without reporting the end, carry on instead of freezing
      this._dog = setInterval(() => {
        if (tk !== this.token) return clearInterval(this._dog);
        if (!speechSynthesis.speaking && !speechSynthesis.pending && performance.now() - t0 > 1500) { if (++idle >= 3) finishFrom(cur + 1); } else idle = 0;
      }, 400);
    },
    stop() { this.token++; clearTimeout(this._t); clearInterval(this._dog); if (this.supported) speechSynthesis.cancel(); this.queue = []; },
  };
  TTS.load();

  /* ---------------- slides ---------------- */
  const PAL = ['#f97316', '#3b82f6', '#22c55e', '#ec4899', '#8b5cf6', '#14b8a6', '#f59e0b', '#ef4444'];
  const col = (i, it) => (it && it.c) || PAL[i % PAL.length];
  function slideHTML(s, c, u, i) {
    const k = `<div class="s-kicker">${esc(c.code)} · Unit ${u.index + 1} · Slide ${i + 1}</div>`;
    const h = s.title ? `<h2>${esc(s.title)}</h2>` : '';
    const deco = '<div class="deco"></div><div class="deco2"></div>';
    switch (s.type) {
      case 'title':
        return `<div class="slide s-title">${deco}<div class="big-icon rv">${s.icon || '🕊️'}</div>
          <div class="s-kicker">${esc(c.code)} · ${esc(c.title)}</div><h2 class="rv">${esc(s.title)}</h2>${s.text ? `<p class="rv">${esc(s.text)}</p>` : ''}</div>`;
      case 'cards':
        return `<div class="slide">${deco}${k}${h}<div class="cards">${s.items.map((it, j) => `<div class="card-i rv" style="--c:${col(j, it)}"><div class="ic">${it.icon || '•'}</div><h4>${esc(it.h)}</h4><p>${esc(it.t)}</p></div>`).join('')}</div></div>`;
      case 'process':
        return `<div class="slide">${deco}${k}${h}<div class="process">${s.steps.map((it, j) => `<div class="step rv" style="--c:${col(j, it)}"><div class="n">${j + 1}</div><h4>${esc(it.h)}</h4><p>${esc(it.t || '')}</p></div>`).join('')}</div></div>`;
      case 'stats':
        return `<div class="slide">${deco}${k}${h}<div class="stats">${s.items.map((it, j) => `<div class="stat rv" style="--c:${col(j, it)}"><div class="n">${esc(it.n)}</div><p>${esc(it.t)}</p></div>`).join('')}</div>${s.note ? `<p class="muted rv" style="font-size:.8rem">${esc(s.note)}</p>` : ''}</div>`;
      case 'compare':
        return `<div class="slide">${deco}${k}${h}<div class="compare"><div class="col l rv"><h4>${esc(s.left.h)}</h4><ul>${s.left.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div><div class="col r rv"><h4>${esc(s.right.h)}</h4><ul>${s.right.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></div></div>`;
      case 'cycle': {
        const n = s.items.length;
        return `<div class="slide">${deco}${k}${h}<div class="cycle"><div class="hub">${esc(s.hub || '')}</div>${s.items.map((it, j) => { const a = (j / n) * 2 * Math.PI - Math.PI / 2; return `<div class="node rv" style="--c:${col(j, it)};left:${50 + Math.cos(a) * 36}%;top:${50 + Math.sin(a) * 40}%"><b>${esc(it.h)}</b>${esc(it.t || '')}</div>`; }).join('')}</div></div>`;
      }
      case 'funnel':
        return `<div class="slide">${deco}${k}${h}<div class="funnel">${s.items.map((it, j) => `<div class="lvl rv" style="--c:${col(j, it)};width:${100 - j * (60 / s.items.length)}%">${esc(it.h)}<small>${esc(it.t || '')}</small></div>`).join('')}</div></div>`;
      case 'quote':
        return `<div class="slide">${deco}${k}<div class="quote"><blockquote class="rv">“${esc(s.quote)}”</blockquote><cite class="rv">— ${esc(s.by || '')}</cite></div></div>`;
      case 'scene':
        return `<div class="slide">${k}${h}${window.Scenes.build(s)}</div>`;
      default:
        return `<div class="slide">${deco}${k}${h || '<h2>Key takeaways</h2>'}<ul class="summary">${(s.items || []).map((x) => `<li class="rv">${esc(x)}</li>`).join('')}</ul></div>`;
    }
  }

  /* ---------------- views ---------------- */
  let cleanup = null;
  const setMod = (c) => document.documentElement.style.setProperty('--mod', c);

  function courseCard(c) {
    const r = courseRecord(c);
    const tag = c.code.startsWith('INT') ? '<span class="tag int">Workplace placement</span>' : c.lessons ? '<span class="tag live">Video lessons available</span>' : '<span class="tag dev">Lessons in development</span>';
    return `<a class="c-card" href="#/course/${slug(c.code)}" style="--mod:${c.color}"><div class="b">
      <span class="code">${esc(c.code)}</span><h4>${esc(c.title)}</h4>
      <span class="meta">${c.hours.CU} credit units · ${c.hours.NH} notional hours</span>${tag}
      ${r ? `<div class="progress"><span style="width:${Math.round((r.done / r.n) * 100)}%;background:${c.color}"></span></div><small class="muted">${r.done}/${r.n} units passed</small>` : ''}
    </div></a>`;
  }

  function viewHome() {
    const live = SPECS.filter((c) => c.lessons);
    const mins = allUnits().reduce((a, u) => a + unitMinutes(u), 0);
    const next = allUnits().find((u) => !passed(u));
    app.innerHTML = `
      <section class="hero">
        <div>
          <span class="kicker">${esc(P.award)} · ${esc(P.level)} · ${esc(P.approach)}</span>
          <h1>${esc(P.title)}</h1>
          <p>${esc(P.overview[0])}</p>
          <div class="hero-stats">
            <div><strong>2</strong>Years</div><div><strong>4</strong>Semesters</div>
            <div><strong>${P.courseUnits}</strong>Course units</div><div><strong>${P.credits}</strong>Credit units</div>
          </div>
          ${next ? `<a class="btn accent" href="#/unit/${next.id}">▶ ${store.d.units ? 'Continue learning' : 'Start learning'}</a>` : ''}
          <a class="btn ghost" style="color:#fff;border-color:#fff;margin-left:8px" href="#/programme">Programme information</a>
        </div>
        <div class="hero-avatar"><div class="presenter" id="heroAvatar"></div><div class="nameplate"><b>${esc(P.presenter.name)}</b>${esc(P.presenter.role)}</div></div>
      </section>
      <div class="banner note">📚 <strong>${live.length} of ${SPECS.length} course units</strong> have video lessons so far (${allUnits().length} units, about ${Math.round(mins)} minutes of teaching). Every course page already shows its full official specification; lessons for the remaining courses are being added semester by semester.</div>
      <h2 class="section-title">How you learn</h2>
      <div class="how">
        <div><div class="ic">🎬</div><h3>Short video units</h3><p class="muted">Every subtopic of the curriculum is a video unit of 5 minutes or less, taught by ${esc(P.presenter.name)} with infographic slides and captions.</p></div>
        <div><div class="ic">🎭</div><h3>Real-life scenes</h3><p class="muted">Animated role-plays of mediation, community meetings, negotiations and field work.</p></div>
        <div><div class="ic">📝</div><h3>Unit quizzes</h3><p class="muted">A graded quiz after each unit. Two-thirds mastery (${S.passMark}%) unlocks the next unit.</p></div>
        <div><div class="ic">🕹️</div><h3>Case simulations</h3><p class="muted">Each course has an interactive case where you make the practitioner’s decisions.</p></div>
        <div><div class="ic">🏁</div><h3>Course exams</h3><p class="muted">An online end-of-course exam, and a results record that follows the curriculum’s assessment scheme.</p></div>
      </div>
      ${[1, 2].map((y) => `<section class="year-block"><h2>Year ${y === 1 ? 'One' : 'Two'}</h2>
        ${[1, 2].map((s) => {
          const cs = SPECS.filter((c) => c.year === y && c.semester === s);
          const cu = cs.reduce((a, c) => a + c.hours.CU, 0);
          return `<div class="sem-head"><h3>Semester ${s === 1 ? 'I' : 'II'}</h3><small>${cs.length} course units · ${cu} credit units</small></div><div class="course-grid">${cs.map(courseCard).join('')}</div>`;
        }).join('')}</section>`).join('')}`;
    const pr = new window.Presenter($('#heroAvatar'));
    cleanup = () => pr.destroy();
  }

  function viewProgramme() {
    const A = P.assessment;
    app.innerHTML = `
      <section class="mod-head" style="--mod:#1d4ed8"><div class="breadcrumb"><a href="#/">Programme</a> › Information</div>
        <h1>${esc(P.title)}</h1><p>${esc(P.award)} · ${esc(P.level)} · ${esc(P.duration)} · ${P.credits} credit units · ${P.notionalHours.toLocaleString()} notional hours</p></section>
      <div class="jump"><a href="#ov">Overview</a><a href="#dm">Competency domains</a><a href="#lo">Learning outcomes</a><a href="#cs">Structure</a><a href="#as">Assessment</a><a href="#pr">Progression</a><a href="#cm">Community engagement</a><a href="#ca">Careers</a></div>
      <div class="box" id="ov"><h3>Overview</h3>${P.overview.map((p) => `<p>${esc(p)}</p>`).join('')}<p><strong>What you will study:</strong> ${esc(P.study)}</p></div>
      <h2 class="section-title" id="dm">Competency domains</h2>
      <div class="cards" style="display:grid">${P.domains.map((d, i) => `<div class="card-i" style="--c:${COLORS[i]}"><h4>${esc(d.h)}</h4><p>${esc(d.t)}</p></div>`).join('')}</div>
      <h2 class="section-title" id="lo">Programme learning outcomes</h2>
      <div class="box"><ol>${P.outcomes.map((o) => `<li>${esc(o)}</li>`).join('')}</ol></div>
      <div class="info-grid" style="margin-top:16px">
        <div class="box"><h3>Knowledge</h3><ul>${P.competencies.knowledge.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <div class="box"><h3>Skills</h3><ul>${P.competencies.skills.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <div class="box"><h3>Attitudes and values</h3><ul>${P.competencies.values.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
      </div>
      <h2 class="section-title" id="cs">Curriculum structure</h2>
      ${[1, 2].map((y) => [1, 2].map((s) => { const cs = SPECS.filter((c) => c.year === y && c.semester === s); const t = (k) => cs.reduce((a, c) => a + c.hours[k], 0);
        return `<div class="box" style="margin-bottom:14px"><h3>${semName(y, s)}</h3><table class="t"><tr><th>Code</th><th>Course unit</th><th class="n">DH</th><th class="n">SH</th><th class="n">AH</th><th class="n">OH</th><th class="n">NH</th><th class="n">CU</th></tr>
        ${cs.map((c) => `<tr><td>${esc(c.code)}</td><td><a href="#/course/${slug(c.code)}">${esc(c.title)}</a></td>${['DH', 'SH', 'AH', 'OH', 'NH', 'CU'].map((k) => `<td class="n">${c.hours[k]}</td>`).join('')}</tr>`).join('')}
        <tr><th></th><th>Total</th>${['DH', 'SH', 'AH', 'OH', 'NH', 'CU'].map((k) => `<th class="n">${t(k)}</th>`).join('')}</tr></table></div>`; }).join('')).join('')}
      <p class="muted" style="font-size:.85rem">DH directed hours · SH self-study hours · AH assessment hours · OH other (community and placement) hours · NH notional hours · CU credit units (1 CU = 10 NH).</p>
      <h2 class="section-title" id="as">Assessment</h2>
      <div class="info-grid">
        <div class="box"><h3>Formative assessment (minimum 50%)</h3><table class="t">${A.formative.map(([a, b]) => `<tr><td>${esc(a)}</td><td class="n">${b}</td></tr>`).join('')}<tr><th>Total</th><th class="n">50</th></tr></table></div>
        <div class="box"><h3>Summative assessment (maximum 50%)</h3><ul>${A.summative.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><p>${esc(A.threshold)}</p></div>
        <div class="box"><h3>Competence determination</h3><p>${esc(A.competent)}</p></div>
        <div class="box"><h3>Internship assessment (100 marks)</h3><table class="t">${A.internship.map(([a, b]) => `<tr><td>${esc(a)}</td><td class="n">${b}</td></tr>`).join('')}</table></div>
      </div>
      <h2 class="section-title" id="pr">Progression and award</h2>
      <div class="info-grid"><div class="box"><h3>Progression rules</h3><ul>${P.progression.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <div class="box"><h3>Classification of the award</h3><table class="t"><tr><th>Class</th><th>CGPA</th></tr>${P.classification.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</table><p class="muted">${esc(P.gpa)}</p></div></div>
      <h2 class="section-title" id="cm">Community engagement</h2>
      <div class="box"><p>${esc(P.community.text)}</p><table class="t"><tr><th>Semester</th><th>Key community activity</th><th>Assessment</th><th>Competency level</th></tr>${P.community.matrix.map((r) => `<tr>${r.map((x) => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</table></div>
      <h2 class="section-title" id="ca">Careers and pathways</h2>
      <div class="info-grid"><div class="box"><h3>Career roles</h3><ul>${P.careers.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <div class="box"><h3>Pathways</h3><ul>${P.pathways.map((x) => `<li><strong>${esc(x.h)}:</strong> ${esc(x.t)}</li>`).join('')}</ul></div></div>`;
  }

  function viewCourse(code) {
    const c = spec(code);
    if (!c) return viewHome();
    setMod(c.color);
    const r = courseRecord(c);
    const byTopic = (ti) => (c.lessons ? c.lessons.units.filter((u) => u.topic === ti) : []);
    const unitRow = (u) => {
      const st = store.get('units', u.id), ok = unlocked(u);
      const status = passed(u) ? `<span class="pill ok">Passed · ${st.best}%</span>` : st.best != null ? `<span class="pill bad">Best ${st.best}% · retake</span>` : '<span class="pill">Not started</span>';
      return `<div class="unit-row"><div class="badge">${u.index + 1}</div><div class="info"><strong>${esc(u.title)}</strong><div class="meta">🎬 ${fmtMin(unitMinutes(u))} min · ${u.slides.length} slides · 📝 ${u.quiz.length}-question quiz</div></div>${status}
        ${ok ? `<a class="btn small" href="#/unit/${u.id}">▶ Watch</a><a class="btn small ghost" href="#/quiz/${u.id}">Quiz</a>` : '<span class="lock">🔒 Pass the previous unit</span>'}</div>`;
    };
    app.innerHTML = `
      <section class="mod-head" style="--mod:${c.color}">
        <div class="breadcrumb"><a href="#/">Programme</a> › ${semName(c.year, c.semester)}</div>
        <div style="font-weight:800;letter-spacing:.08em">${esc(c.code)}</div>
        <h1>${esc(c.title)}</h1>
        <p>${c.hours.CU} credit units · ${c.hours.NH} notional hours (DH ${c.hours.DH} · SH ${c.hours.SH} · AH ${c.hours.AH} · OH ${c.hours.OH})</p>
      </section>
      <div class="jump"><a href="#cd">Description</a><a href="#cc">Competences & outcomes</a><a href="#cl">Content & lessons</a><a href="#ca">Assessment</a><a href="#cr">Resources & reading</a></div>
      ${c.lessons ? '' : c.code.startsWith('INT') ? '<div class="banner note">🏢 This is the supervised workplace placement. It is completed in a host organisation and assessed with the internship scheme below.</div>' : '<div class="banner dev">🛠️ Video lessons for this course unit are in development. The full official specification is below.</div>'}
      <div class="info-grid" id="cd">
        <div class="box"><h3>Course description</h3>${c.description.map((p) => `<p>${esc(p)}</p>`).join('')}
          ${c.abilities.length ? `<p><strong>The course develops the learner’s ability to:</strong></p><ul>${c.abilities.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>
        <div class="box" id="cc"><h3>Course competences</h3><ul>${c.competences.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
          <h3 style="margin-top:16px">Learning outcomes</h3><ol>${c.outcomes.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>
      </div>
      <h2 class="section-title" id="cl">Detailed course content${c.lessons ? ' and video lessons' : ''}</h2>
      <div style="--mod:${c.color}">${c.topics.map((t, ti) => `<div class="topic"><header><span>${ti + 1}. ${esc(t.title)}</span><small class="muted">${t.hours} hours</small></header>
        ${c.lessons && byTopic(ti).length ? byTopic(ti).map(unitRow).join('') : `<ul style="margin:10px 18px 14px">${t.subtopics.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`}</div>`).join('')}
      ${c.lessons ? `
        <div class="unit-row"><div class="badge" style="background:#7c3aed">🎭</div><div class="info"><strong>Case simulation: ${esc(c.lessons.simulation.title)}</strong><div class="meta">Counts towards case study analysis (5%)</div></div>
          ${store.get('sims', c.code).best != null ? `<span class="pill sim">Best ${store.get('sims', c.code).best}%</span>` : '<span class="pill">Not attempted</span>'}
          ${courseUnitsDone(c) ? `<a class="btn small" style="background:#7c3aed" href="#/sim/${slug(c.code)}">Start</a>` : '<span class="lock">🔒 Pass all units first</span>'}</div>
        <div class="unit-row" style="margin-top:10px"><div class="badge" style="background:#0b1f3a">🏁</div><div class="info"><strong>End-of-course examination</strong><div class="meta">${S.examQuestions} questions · pass mark ${S.passMark}% (33/50)</div></div>
          ${store.get('exams', c.code).best != null ? `<span class="pill ${store.get('exams', c.code).best >= S.passMark ? 'ok' : 'bad'}">Best ${store.get('exams', c.code).best}%</span>` : '<span class="pill">Not attempted</span>'}
          ${courseUnitsDone(c) ? `<a class="btn small accent" href="#/exam/${slug(c.code)}">Sit exam</a>` : '<span class="lock">🔒 Pass all units first</span>'}</div>` : ''}
      </div>
      <h2 class="section-title" id="ca">Assessment</h2>
      <div class="info-grid">
        ${c.code.startsWith('INT') ? `<div class="box"><h3>Internship assessment (100 marks)</h3><table class="t">${P.assessment.internship.map(([a, b]) => `<tr><td>${esc(a)}</td><td class="n">${b}</td></tr>`).join('')}</table></div>` : `
        <div class="box"><h3>Formative assessment (minimum 50%)</h3><table class="t"><tr><th>Component</th><th class="n">Weight</th>${r ? '<th class="n">Online record</th>' : ''}</tr>
          ${c.formative.map((f) => { const lab = f.split('—')[0].trim(); const w = (f.match(/(\d+)%/) || [])[1];
            let rec = ''; if (r) { if (/test|quiz/i.test(lab)) rec = `${r.tests.toFixed(1)} / 10`; else if (/case/i.test(lab)) rec = r.cases != null ? `${r.cases.toFixed(1)} / 5` : '—'; else rec = '<span class="muted">Facilitator</span>'; }
            return `<tr><td>${esc(lab)}</td><td class="n">${w || ''}%</td>${r ? `<td class="n">${rec}</td>` : ''}</tr>`; }).join('')}</table></div>
        <div class="box"><h3>Summative assessment (maximum 50%)</h3><ul>${c.summative.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
          ${r ? `<p><strong>Online exam:</strong> ${r.exam != null ? `${r.exam}% (${r.examMarks.toFixed(1)} / 50)` : 'not attempted'}</p>` : ''}
          <p class="muted" style="font-size:.88rem">${esc(P.assessment.threshold)}</p></div>`}
      </div>
      ${r && r.complete ? `<div class="row-actions" style="justify-content:center"><a class="btn accent" href="#/statement/${slug(c.code)}">📄 Statement of online completion</a></div>` : ''}
      <h2 class="section-title" id="cr">Learning resources and reading list</h2>
      <div class="info-grid"><div class="box"><h3>Learning and teaching resources</h3><p>${esc(c.resources)}</p><h3>Delivery</h3><ul>${c.delivery.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <div class="box"><h3>Reading list</h3><ol>${c.readings.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div></div>
      <div class="row-actions">${(() => { const i = SPECS.indexOf(c); return `${i > 0 ? `<a class="btn ghost" href="#/course/${slug(SPECS[i - 1].code)}">← ${esc(SPECS[i - 1].code)}</a>` : '<span></span>'}${i < SPECS.length - 1 ? `<a class="btn" href="#/course/${slug(SPECS[i + 1].code)}">${esc(SPECS[i + 1].code)} →</a>` : ''}`; })()}</div>`;
  }

  /* ---------------- lesson player ---------------- */
  function viewUnit(id) {
    const u = unitById(id);
    if (!u) return viewHome();
    const c = u.course;
    if (!unlocked(u)) { location.hash = '#/course/' + slug(c.code); return; }
    setMod(c.color);
    const units = c.lessons.units, nextU = units[u.index + 1];
    app.innerHTML = `
      <div class="player-wrap" style="--mod:${c.color}">
        <div class="unit-meta"><div><div class="breadcrumb muted"><a href="#/">Programme</a> › <a href="#/course/${slug(c.code)}">${esc(c.code)} ${esc(c.title)}</a> › ${esc(c.topics[u.topic].title)}</div>
          <h1>Unit ${u.index + 1}: ${esc(u.title)}</h1></div><span class="pill">🎬 ${fmtMin(unitMinutes(u))} min</span></div>
        <div class="player" id="player">
          <div class="stage" id="stage"></div>
          <div class="side"><div class="presenter" id="presenter"></div><span class="live" id="live">● SPEAKING</span>
            <div class="nameplate"><b>${esc(P.presenter.name)}</b>${esc(P.presenter.role)}</div></div>
          <div class="captions" id="captions"></div>
          <button class="big-play" id="bigPlay"><div><span>▶</span><em>Play unit</em></div></button>
        </div>
        <div class="controls">
          <button class="ctl" id="prev" title="Previous slide (←)">⏮</button><button class="ctl primary" id="play">▶ Play</button><button class="ctl" id="next" title="Next slide (→)">⏭</button><button class="ctl" id="replay" title="Replay slide">↻</button>
          <div class="dots" id="dots"></div><div class="grow"></div>
          <label class="muted" style="font-size:.85rem">Voice <select id="voice"></select></label>
          <label class="muted" style="font-size:.85rem">Speed <select id="rate">${[0.85, 0.9, 1, 1.1, 1.25].map((r) => `<option value="${r}" ${r === TTS.rate ? 'selected' : ''}>${r}×</option>`).join('')}</select></label>
          <button class="ctl" id="cc">CC</button><button class="ctl" id="tr">Transcript</button>
          <a class="btn small accent" href="#/quiz/${u.id}">Take quiz →</a>
        </div>
        <div class="transcript" id="transcript" hidden><h3>Transcript</h3>${u.slides.map((s, i) => `<p><strong>Slide ${i + 1}${s.title ? ' — ' + esc(s.title) : ''}.</strong> ${esc(s.say)}</p>`).join('')}</div>
      </div>`;
    const presenterEl = $('#presenter');
    const avatar = new window.Presenter(presenterEl, { fit: 'slice' });
    avatar.rate = TTS.rate;
    const st = { idx: 0, playing: false, sent: [], si: 0, cc: localStorage.getItem('dcrps-cc') !== 'off', video: null, lastLine: -1 };
    const stage = $('#stage'), caps = $('#captions');
    const fillVoices = () => {
      const sel = $('#voice'); if (!sel) return;
      if (!TTS.voices.length) { sel.innerHTML = '<option>Default voice</option>'; return; }
      const mark = S.voiceGender === 'male' ? '♂ ' : '♀ ';
      sel.innerHTML = TTS.sorted().map((v) => `<option value="${esc(v.name)}" ${TTS.voice && v.name === TTS.voice.name ? 'selected' : ''}>${TTS.match(v) ? mark : ''}${esc(v.name)} (${v.lang})</option>`).join('');
    };
    fillVoices(); document.addEventListener('voices', fillVoices);
    $('#dots').innerHTML = u.slides.map((_, i) => `<button data-i="${i}" title="Slide ${i + 1}"></button>`).join('');

    function render(i, all) {
      st.idx = i; stage.innerHTML = slideHTML(u.slides[i], c, u, i);
      $$('#dots button').forEach((b, j) => b.classList.toggle('on', j === i));
      revealUpTo(all ? Infinity : 0); caps.innerHTML = '';
    }
    function revealUpTo(k) {
      const s = u.slides[st.idx];
      const items = $$('.rv', stage).filter((e) => !e.closest('.scene'));
      const n = Math.max(1, sentences(s.say).length);
      items.forEach((el, j) => { if (k >= Math.floor((j * n) / Math.max(1, items.length))) el.classList.add('on'); });
      if (s.type === 'scene') {
        const root = $('.scene', stage);
        if (k === Infinity) window.Scenes.showAll(root, s);
        else { const lead = Math.min(1, n - 1); const li = Math.floor(((k - lead) * s.lines.length) / Math.max(1, n - lead));
          if (k >= lead && li !== st.lastLine) { st.lastLine = li; window.Scenes.show(root, s, Math.min(li, s.lines.length - 1)); } }
      }
    }
    const setCaption = (t) => {
      if (!st.cc || !t) { caps.innerHTML = ''; return; }
      let html = '', m; const re = /\S+/g; while ((m = re.exec(t))) html += `<i data-c="${m.index}" data-e="${m.index + m[0].length}">${esc(m[0])}</i> `;
      caps.innerHTML = `<span>${html.trim()}</span>`;
    };
    const markWord = (ci) => { let hit = null; caps.querySelectorAll('i').forEach((w) => { const on = !hit && ci >= +w.dataset.c && ci <= +w.dataset.e; w.classList.toggle('now', on); if (on) hit = w; }); };
    avatar.onChar = (ci) => markWord(ci);
    const setPlaying = (on) => { st.playing = on; $('#play').textContent = on ? '⏸ Pause' : '▶ Play'; $('#bigPlay').hidden = true; $('#live').classList.toggle('on', on); };
    const clipFor = (i) => { const v = VIDEOS[u.id]; return v && v[i] ? v[i] : null; };
    const stopVideo = () => { if (st.video) { st.video.pause(); st.video.remove(); st.video = null; } };
    function playClip(src) {
      stopVideo();
      const v = document.createElement('video'); v.src = src; v.playsInline = true; v.playbackRate = TTS.rate;
      presenterEl.appendChild(v); st.video = v;
      v.ontimeupdate = () => { if (!v.duration) return; const k = Math.floor((v.currentTime / v.duration) * st.sent.length); if (k !== st.si) { st.si = k; revealUpTo(k); setCaption(st.sent[Math.min(k, st.sent.length - 1)]); } };
      v.onended = slideDone; v.onerror = () => { stopVideo(); speakFrom(0); };
      v.play().catch(() => { stopVideo(); speakFrom(0); });
    }
    function playSlide(i) {
      render(i, false); st.sent = sentences(u.slides[i].say); st.si = 0; st.lastLine = -1;
      setPlaying(true); revealUpTo(0); setCaption(st.sent[0]);
      const clip = clipFor(i); clip ? playClip(clip) : speakFrom(0);
    }
    function speakFrom(k) {
      if (!st.playing) return;
      if (k >= st.sent.length) return slideDone();
      const chunks = st.sent.slice(k);
      st.si = k; revealUpTo(k); setCaption(st.sent[k]); avatar.setSpeaking(true);
      TTS.speakQueue(chunks, {
        onStart: (j) => { const i = k + j; st.si = i; revealUpTo(i); setCaption(st.sent[i]); avatar.setSpeaking(true); avatar.speak(st.sent[i], S.wordsPerMinute); avatar.start(); },
        onBoundary: (j, ci) => avatar.boundary(ci),
        onEnd: () => avatar.end(),
        onDone: () => { avatar.setSpeaking(false); slideDone(); },
      });
    }
    function slideDone() {
      avatar.setSpeaking(false); setCaption(''); revealUpTo(Infinity);
      if (st.idx < u.slides.length - 1) setTimeout(() => st.playing && playSlide(st.idx + 1), 200); else finish();
    }
    function finish() {
      setPlaying(false); stopVideo(); store.get('units', u.id).watched = true; store.save();
      const card = document.createElement('div'); card.className = 'end-card';
      card.innerHTML = `<div style="font-size:3rem">🎉</div><h2>Unit complete!</h2><p>Check your understanding: ${u.quiz.length} questions, ${S.passMark}% to pass.</p>
        <div><a class="btn accent" href="#/quiz/${u.id}">Take the quiz →</a> <button class="btn ghost" style="color:#fff;border-color:#fff" id="rewatch">↻ Watch again</button></div>`;
      $('#player').appendChild(card); $('#rewatch').onclick = () => { card.remove(); playSlide(0); };
    }
    const pause = () => { setPlaying(false); TTS.stop(); avatar.setSpeaking(false); if (st.video) st.video.pause(); };
    const resume = () => { setPlaying(true); if (st.video) return st.video.play(); if (!st.sent.length) return playSlide(st.idx); speakFrom(st.si); };
    function go(i) {
      if (i < 0 || i >= u.slides.length) return;
      $('.end-card') && $('.end-card').remove(); $('#bigPlay').hidden = true;
      TTS.stop(); stopVideo(); avatar.setSpeaking(false);
      if (st.playing) playSlide(i); else { render(i, true); st.sent = []; }
    }
    $('#bigPlay').onclick = () => playSlide(st.idx);
    $('#play').onclick = () => (st.playing ? pause() : resume());
    $('#prev').onclick = () => go(st.idx - 1); $('#next').onclick = () => go(st.idx + 1);
    $('#replay').onclick = () => { TTS.stop(); stopVideo(); playSlide(st.idx); };
    $('#dots').onclick = (e) => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); };
    $('#voice').onchange = (e) => { TTS.voice = TTS.voices.find((v) => v.name === e.target.value) || TTS.voice; localStorage.setItem('dcrps-voice', TTS.voice ? TTS.voice.name : ''); if (st.playing) { TTS.stop(); speakFrom(st.si); } };
    $('#rate').onchange = (e) => { TTS.rate = parseFloat(e.target.value); avatar.rate = TTS.rate; localStorage.setItem('dcrps-rate', TTS.rate); if (st.video) st.video.playbackRate = TTS.rate; else if (st.playing) { TTS.stop(); speakFrom(st.si); } };
    $('#cc').onclick = () => { st.cc = !st.cc; localStorage.setItem('dcrps-cc', st.cc ? 'on' : 'off'); $('#cc').style.opacity = st.cc ? 1 : 0.5; setCaption(st.cc ? st.sent[st.si] : ''); };
    $('#cc').style.opacity = st.cc ? 1 : 0.5;
    $('#tr').onclick = () => { const t = $('#transcript'); t.hidden = !t.hidden; };
    const onKey = (e) => {
      if (/input|select|textarea/i.test(e.target.tagName)) return;
      if (e.code === 'Space') { e.preventDefault(); $('#bigPlay').hidden ? $('#play').click() : $('#bigPlay').click(); }
      if (e.key === 'ArrowRight') go(st.idx + 1); if (e.key === 'ArrowLeft') go(st.idx - 1);
    };
    document.addEventListener('keydown', onKey);
    render(0, true);
    cleanup = () => { TTS.stop(); stopVideo(); avatar.destroy(); document.removeEventListener('keydown', onKey); document.removeEventListener('voices', fillVoices); };
  }

  /* ---------------- quizzes and exams ---------------- */
  function runQuiz({ title, back, questions, instant, color, onDone, actions }) {
    let i = 0; const ans = [];
    const draw = () => {
      const q = questions[i];
      app.innerHTML = `<div class="panel" style="--mod:${color}"><div class="breadcrumb muted">${back}</div><h2>${esc(title)}</h2>
        <div class="q-progress">${questions.map((_, j) => `<span class="${j < ans.length ? (instant ? (ans[j].ok ? 'right' : 'wrong') : 'done') : ''}"></span>`).join('')}</div>
        <p class="muted">Question ${i + 1} of ${questions.length}</p><div class="question">${esc(q.q)}</div>
        <div class="options">${q.options.map((o, j) => `<button class="opt" data-j="${j}"><span class="k">${'ABCDE'[j]}</span><span>${esc(o)}</span></button>`).join('')}</div>
        <div id="fb"></div><div class="row-actions"><span></span><button class="btn" id="nextQ" disabled>${i === questions.length - 1 ? 'See results' : 'Next question →'}</button></div></div>`;
      $$('.opt').forEach((b) => (b.onclick = () => {
        const j = +b.dataset.j, ok = j === q.answer; ans[i] = { j, ok };
        $$('.opt').forEach((x) => (x.disabled = true));
        if (instant) { b.classList.add(ok ? 'correct' : 'wrong'); $$('.opt')[q.answer].classList.add('correct');
          $('#fb').innerHTML = `<div class="feedback ${ok ? 'ok' : 'bad'}"><strong>${ok ? '✅ Correct!' : '❌ Not quite.'}</strong> ${esc(q.explain || '')}</div>`;
        } else b.classList.add('picked');
        $('#nextQ').disabled = false;
      }));
      $('#nextQ').onclick = () => { if (i < questions.length - 1) { i++; draw(); } else results(); };
    };
    const results = () => {
      const right = ans.filter((a) => a.ok).length, pct = Math.round((right / questions.length) * 100), ok = pct >= S.passMark;
      onDone(pct);
      app.innerHTML = `<div class="panel center" style="--mod:${color}"><div class="breadcrumb muted">${back}</div>
        <h2>${ok ? '🎉 Competent: well done!' : 'Not yet competent: review and try again'}</h2>
        <div class="score-ring" style="--p:${pct};--ring:${ok ? '#16a34a' : '#dc2626'}"><div>${pct}%</div></div>
        <p>You answered <strong>${right} of ${questions.length}</strong> correctly. Pass mark: ${S.passMark}% (two-thirds mastery).</p>
        <div class="row-actions" style="justify-content:center">${actions(ok)}</div>
        <div class="review" style="text-align:left"><h3>Review your answers</h3>${questions.map((qq, j) => `<div class="ri ${ans[j].ok ? 'ok' : 'bad'}"><strong>${j + 1}. ${esc(qq.q)}</strong><br>Your answer: ${esc(qq.options[ans[j].j])} ${ans[j].ok ? '✅' : `❌<br>Correct answer: <strong>${esc(qq.options[qq.answer])}</strong>`}${qq.explain ? `<br><span class="muted">${esc(qq.explain)}</span>` : ''}</div>`).join('')}</div></div>`;
    };
    draw();
  }

  function viewQuiz(id) {
    const u = unitById(id);
    if (!u) return viewHome();
    const c = u.course;
    if (!unlocked(u)) { location.hash = '#/course/' + slug(c.code); return; }
    const nextU = c.lessons.units[u.index + 1];
    runQuiz({
      title: `Unit ${u.index + 1} quiz: ${u.title}`, color: c.color, instant: true,
      back: `<a href="#/">Programme</a> › <a href="#/course/${slug(c.code)}">${esc(c.code)}</a> › Quiz`,
      questions: S.shuffleOptions ? u.quiz.map(shuffleOptions) : u.quiz,
      onDone: (pct) => { const r = store.get('units', u.id); r.best = Math.max(r.best ?? 0, pct); r.attempts = (r.attempts || 0) + 1; r.watched = true; store.save(); },
      actions: (ok) => `<a class="btn ghost" href="#/quiz/${u.id}">↻ Retake</a> <a class="btn ghost" href="#/unit/${u.id}">Rewatch</a> ${ok ? (nextU ? `<a class="btn ok" href="#/unit/${nextU.id}">Next unit →</a>` : `<a class="btn" style="background:#7c3aed" href="#/sim/${slug(c.code)}">🎭 Case simulation →</a>`) : ''}`,
    });
  }

  function viewExam(code) {
    const c = spec(code);
    if (!c || !c.lessons) return viewHome();
    if (!courseUnitsDone(c)) { location.hash = '#/course/' + slug(c.code); return; }
    const pool = shuffle(c.lessons.units.flatMap((u) => u.quiz).concat(c.lessons.exam || [])).slice(0, S.examQuestions).map(shuffleOptions);
    app.innerHTML = `<div class="panel center" style="--mod:${c.color}"><div style="font-size:3rem">🏁</div><h2>${esc(c.code)} End-of-course examination</h2>
      <p>${pool.length} questions drawn from the whole course. Answers are revealed at the end. Pass mark ${S.passMark}% (33/50).</p>
      <p class="muted">Best so far: ${store.get('exams', c.code).best != null ? store.get('exams', c.code).best + '%' : 'not attempted'}</p><button class="btn accent" id="go">Start examination</button></div>`;
    $('#go').onclick = () => runQuiz({
      title: `${c.code} examination`, color: c.color, instant: false, questions: pool,
      back: `<a href="#/">Programme</a> › <a href="#/course/${slug(c.code)}">${esc(c.code)}</a> › Examination`,
      onDone: (pct) => { const r = store.get('exams', c.code); r.best = Math.max(r.best ?? 0, pct); store.save(); },
      actions: (ok) => ok ? `<a class="btn ok" href="#/course/${slug(c.code)}">Back to course</a> ${courseRecord(c).complete ? `<a class="btn accent" href="#/statement/${slug(c.code)}">📄 Statement</a>` : ''}` : `<a class="btn" href="#/exam/${slug(c.code)}">↻ Try again</a>`,
    });
  }

  function viewSim(code) {
    const c = spec(code);
    if (!c || !c.lessons) return viewHome();
    if (!courseUnitsDone(c)) { location.hash = '#/course/' + slug(c.code); return; }
    setMod(c.color);
    const sim = c.lessons.simulation; let node = sim.start, score = 0, max = 0;
    app.innerHTML = `<div class="panel" style="--mod:${c.color}"><div class="breadcrumb muted"><a href="#/">Programme</a> › <a href="#/course/${slug(c.code)}">${esc(c.code)}</a> › Case simulation</div>
      <div class="sim-head"><div class="cust">${sim.customer.emoji || '🧑🏾'}</div><div><h2 style="margin:0">🎭 ${esc(sim.title)}</h2><div class="muted">${esc(sim.customer.name)}, ${esc(sim.customer.role)}</div></div></div>
      <div class="sim-brief"><strong>Your brief:</strong> ${esc(sim.brief)}</div><div class="chat" id="chat"></div><div id="choices" class="options"></div></div>`;
    const chat = $('#chat'), box = $('#choices');
    const add = (cls, who, text) => { const d = document.createElement('div'); d.className = 'msg ' + cls; d.innerHTML = (who ? `<span class="who">${esc(who)}</span>` : '') + esc(text); chat.appendChild(d); chat.scrollTop = chat.scrollHeight; return d; };
    const step = () => {
      const n = sim.nodes[node];
      if (n.say) add('cust', sim.customer.name, n.say);
      if (n.end) return end(n);
      max += Math.max(...n.choices.map((x) => x.score));
      box.innerHTML = '<p class="muted" style="margin:0">What do you do?</p>' + n.choices.map((x, j) => `<button class="opt" data-j="${j}"><span class="k">${'ABC'[j]}</span><span>${esc(x.text)}</span></button>`).join('');
      $$('.opt', box).forEach((b) => (b.onclick = () => {
        const ch = n.choices[+b.dataset.j]; score += ch.score; box.innerHTML = ''; add('rep', 'You', ch.text);
        const best = Math.max(...n.choices.map((x) => x.score));
        setTimeout(() => { const f = add('coach feedback ' + (ch.score === best ? 'ok' : ch.score > 0 ? 'mid' : 'bad'), 'Facilitator ' + P.presenter.name, ch.feedback); f.classList.add('feedback'); setTimeout(() => { node = ch.next; step(); }, 900); }, 500);
      }));
    };
    const end = (n) => {
      const pct = max ? Math.round((score / max) * 100) : 100;
      const r = store.get('sims', c.code); r.best = Math.max(r.best ?? 0, pct); store.save();
      box.innerHTML = `<div class="center"><div class="score-ring" style="--p:${pct};--ring:${pct >= 66 ? '#16a34a' : pct >= 40 ? '#f59e0b' : '#dc2626'}"><div>${pct}%</div></div>
        <h3>${n.outcome === 'win' ? '🕊️ Constructive outcome' : n.outcome === 'partial' ? '🤝 Partial progress' : '⚠️ Situation worsened'}</h3><p>${esc(n.debrief || '')}</p>
        <div class="row-actions" style="justify-content:center"><a class="btn ghost" href="#/sim/${slug(c.code)}">↻ Try again</a><a class="btn accent" href="#/exam/${slug(c.code)}">🏁 Course exam →</a></div></div>`;
    };
    step();
  }

  /* ---------------- results and statements ---------------- */
  function viewResults() {
    app.innerHTML = `<div class="box"><h2 style="margin-top:0">My results record</h2>
      <p class="muted">Online components recorded in this browser. Practical/field assignments, projects, portfolio and participation are assessed by your facilitator, and the official end-of-semester examination is administered by the institution.</p>
      ${[1, 2].map((y) => [1, 2].map((s) => `<h3>${semName(y, s)}</h3><table class="t res"><colgroup><col style="width:10%"><col style="width:33%"><col style="width:5%"><col style="width:10%"><col style="width:9%"><col style="width:8%"><col style="width:10%"><col style="width:15%"></colgroup><tr><th>Code</th><th>Course unit</th><th class="n">CU</th><th class="n">Units passed</th><th class="n">Tests /10</th><th class="n">Case /5</th><th class="n">Online exam</th><th>Status</th></tr>
        ${SPECS.filter((c) => c.year === y && c.semester === s).map((c) => { const r = courseRecord(c);
          return `<tr><td>${esc(c.code)}</td><td><a href="#/course/${slug(c.code)}">${esc(c.title)}</a></td><td class="n">${c.hours.CU}</td>
          ${r ? `<td class="n">${r.done}/${r.n}</td><td class="n">${r.tests.toFixed(1)}</td><td class="n">${r.cases != null ? r.cases.toFixed(1) : '—'}</td><td class="n">${r.exam != null ? r.exam + '%' : '—'}</td><td>${r.complete ? '<span class="status-ok">Online components complete</span>' : '<span class="status-no">In progress</span>'}</td>`
            : `<td class="muted" colspan="4" style="text-align:center">${c.code.startsWith('INT') ? 'Workplace placement' : 'Lessons in development'}</td><td>—</td>`}</tr>`; }).join('')}</table>`).join('')).join('')}</div>`;
  }

  function viewStatement(code) {
    const c = spec(code); const r = c && courseRecord(c);
    if (!r || !r.complete) { location.hash = '#/course/' + (c ? slug(c.code) : ''); return; }
    const k = store.get('statements', c.code);
    if (!k.id) { k.id = 'DCR-' + Date.now().toString(36).toUpperCase(); k.date = new Date().toISOString(); store.save(); }
    const draw = () => {
      app.innerHTML = `<div class="cert-wrap"><div class="panel no-print" style="max-width:none;margin-bottom:20px"><strong>Your name:</strong>
        <div class="field"><input id="nm" value="${esc(store.d.name || '')}" placeholder="Full name"><button class="btn" id="saveNm">Update</button><button class="btn accent" onclick="window.print()">🖨 Print / Save as PDF</button></div></div>
        <div class="certificate"><div class="muted" style="letter-spacing:.2em;text-transform:uppercase">${esc(P.title)}</div>
        <h1 style="font-size:2.2rem">Statement of Online Course Completion</h1><p>This is to state that</p><div class="name">${esc(store.d.name || 'Your Name')}</div>
        <p>has completed the online learning components of<br><strong>${esc(c.code)}: ${esc(c.title)}</strong> (${c.hours.CU} credit units)<br>
        passing all ${r.n} video units, completing the case simulation (${r.cases.toFixed(1)}/5) and the online examination (${r.exam}%).</p>
        <p class="muted" style="font-size:.85rem">This statement records online learning only. Facilitator-assessed components and the official examination determine the final course result.</p>
        <div class="seal">DONE</div><div class="cert-meta"><span>Date: ${new Date(k.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span><span>Ref: ${k.id}</span></div></div></div>`;
      $('#saveNm').onclick = () => { store.d.name = $('#nm').value.trim(); store.save(); draw(); };
    };
    draw();
  }

  /* ---------------- router ---------------- */
  function route() {
    if (cleanup) { try { cleanup(); } catch (e) { /* ignore */ } cleanup = null; }
    TTS.stop(); setMod('#f97316');
    const [, view, id] = (location.hash || '#/').split('/');
    switch (view) {
      case 'programme': viewProgramme(); break;
      case 'course': viewCourse(unslug(id)); break;
      case 'unit': viewUnit(id); break;
      case 'quiz': viewQuiz(id); break;
      case 'sim': viewSim(unslug(id)); break;
      case 'exam': viewExam(unslug(id)); break;
      case 'results': viewResults(); break;
      case 'statement': viewStatement(unslug(id)); break;
      case 'reset': if (confirm('Reset all your progress and scores in this browser?')) { localStorage.removeItem(KEY); store.d = {}; updateOverall(); } location.hash = '#/'; return;
      default: viewHome();
    }
    window.scrollTo(0, 0); app.focus({ preventScroll: true });
  }
  // in-page section links (#ov, #cd ...) scroll instead of routing
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').startsWith('#/')) return;
    e.preventDefault();
    const t = document.getElementById(a.getAttribute('href').slice(1));
    if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  window.addEventListener('hashchange', route);
  updateOverall(); route();
})();
