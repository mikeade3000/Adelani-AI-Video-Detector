/* =====================================================================
   Foundational Sales Academy — application engine
   Hash routes:
     #/                 course home
     #/module/:id       module overview
     #/unit/:id         lesson player (slides + presenter + captions)
     #/quiz/:id         unit quiz
     #/sim/:moduleId    module role-play simulation
     #/exam             final exam
     #/certificate      certificate
     #/reset            reset progress
   ===================================================================== */
(function () {
  'use strict';
  const C = window.COURSE;
  const S = C.settings;
  const VIDEOS = window.VIDEO_MANIFEST || {};
  const app = document.getElementById('app');
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------------- data helpers ---------------- */
  C.modules.forEach((m, mi) => {
    m.index = mi;
    m.units.forEach((u, ui) => { u.module = m; u.index = ui; });
  });
  const allUnits = () => C.modules.flatMap((m) => m.units);
  const unitById = (id) => allUnits().find((u) => u.id === id);
  const modById = (id) => C.modules.find((m) => m.id === id);
  const words = (t) => (String(t).match(/\S+/g) || []).length;
  const unitWords = (u) => u.slides.reduce((a, s) => a + words(s.say), 0);
  const unitMinutes = (u) => unitWords(u) / S.wordsPerMinute;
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

  /* ---------------- progress store ---------------- */
  const KEY = 'fsa-progress-v1';
  const store = {
    d: (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })(),
    save() { localStorage.setItem(KEY, JSON.stringify(this.d)); updateOverall(); },
    unit(id) { this.d.units = this.d.units || {}; return (this.d.units[id] = this.d.units[id] || {}); },
    sim(id) { this.d.sims = this.d.sims || {}; return (this.d.sims[id] = this.d.sims[id] || {}); },
  };
  const passed = (u) => (store.unit(u.id).best ?? -1) >= S.passMark;
  const watched = (u) => !!store.unit(u.id).watched;
  function unlocked(u) {
    if (!S.sequential) return true;
    const list = allUnits();
    const i = list.indexOf(u);
    return i === 0 || passed(list[i - 1]);
  }
  const simUnlocked = (m) => !S.sequential || m.units.every(passed);
  const modProgress = (m) => {
    const parts = m.units.length + (m.simulation ? 1 : 0);
    const done = m.units.filter(passed).length + (m.simulation && store.sim(m.id).best != null ? 1 : 0);
    return Math.round((done / parts) * 100);
  };
  const courseComplete = () => allUnits().every(passed);
  function updateOverall() {
    const list = allUnits();
    const p = Math.round((list.filter(passed).length / list.length) * 100);
    $('#opFill').style.width = p + '%';
    $('#opText').textContent = p + '%';
  }

  /* ---------------- Text-to-speech (presenter voice, see settings.voiceGender) ---------------- */
  const TTS = {
    supported: 'speechSynthesis' in window,
    voices: [], voice: null, rate: parseFloat(localStorage.getItem('fsa-rate') || '1'),
    token: 0,
    load() {
      if (!this.supported) return;
      const pick = () => {
        this.voices = speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang));
        const saved = localStorage.getItem('fsa-voice-' + (S.voiceGender || 'f'));
        this.voice = this.voices.find((v) => v.name === saved) || this.best();
        document.dispatchEvent(new Event('voices'));
      };
      pick();
      speechSynthesis.onvoiceschanged = pick;
    },
    isFemale(v) { const n = v.name.toLowerCase(); if (S.voiceGender === 'male' && n.includes('female')) return false; return S.voiceHints.some((h) => n.includes(h)); },
    best() {
      for (const pref of S.preferredVoices) {
        const v = this.voices.find((x) => x.name.toLowerCase().includes(pref.toLowerCase()));
        if (v) return v;
      }
      return this.voices.find((v) => this.isFemale(v) && /en-GB/i.test(v.lang)) || this.voices.find((v) => this.isFemale(v)) ||
        this.voices.find((v) => /en-GB/i.test(v.lang)) || this.voices[0] || null;
    },
    sorted() { return this.voices.slice().sort((a, b) => (this.isFemale(b) - this.isFemale(a)) || a.name.localeCompare(b.name)); },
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
    stop() { this.token++; clearTimeout(this._t); clearTimeout(this._timer); clearInterval(this._dog); if (this.supported) speechSynthesis.cancel(); this.queue = []; },
  };
  TTS.load();

  /* ---------------- Slide renderers ---------------- */
  const PALETTE = ['#f97316', '#3b82f6', '#22c55e', '#ec4899', '#8b5cf6', '#14b8a6', '#f59e0b', '#ef4444'];
  const col = (i, item) => (item && item.c) || PALETTE[i % PALETTE.length];

  function slideHTML(s, m, u, i) {
    const k = `<div class="s-kicker">Module ${m.index + 1} · Unit ${u.index + 1} · Slide ${i + 1}</div>`;
    const h = s.title ? `<h2>${esc(s.title)}</h2>` : '';
    const deco = '<div class="deco"></div><div class="deco2"></div>';
    switch (s.type) {
      case 'title':
        return `<div class="slide s-title">${deco}<div class="big-icon rv">${s.icon || m.icon}</div>
          <div class="s-kicker">Module ${m.index + 1} · Unit ${u.index + 1}</div><h2 class="rv">${esc(s.title)}</h2>
          ${s.text ? `<p class="rv">${esc(s.text)}</p>` : ''}</div>`;
      case 'cards':
        return `<div class="slide">${deco}${k}${h}<div class="cards">${s.items.map((it, j) =>
          `<div class="card-i rv" style="--c:${col(j, it)}"><div class="ic">${it.icon || '•'}</div><h4>${esc(it.h)}</h4><p>${esc(it.t)}</p></div>`).join('')}</div></div>`;
      case 'process':
        return `<div class="slide">${deco}${k}${h}<div class="process">${s.steps.map((it, j) =>
          `<div class="step rv" style="--c:${col(j, it)}"><div class="n">${j + 1}</div><h4>${esc(it.h)}</h4><p>${esc(it.t || '')}</p></div>`).join('')}</div></div>`;
      case 'stats':
        return `<div class="slide">${deco}${k}${h}<div class="stats">${s.items.map((it, j) =>
          `<div class="stat rv" style="--c:${col(j, it)}"><div class="n">${esc(it.n)}</div><p>${esc(it.t)}</p></div>`).join('')}</div>
          ${s.note ? `<p class="muted rv" style="font-size:.8rem">${esc(s.note)}</p>` : ''}</div>`;
      case 'compare':
        return `<div class="slide">${deco}${k}${h}<div class="compare">
          <div class="col l rv"><h4>${esc(s.left.h)}</h4><ul>${s.left.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
          <div class="col r rv"><h4>${esc(s.right.h)}</h4><ul>${s.right.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></div></div>`;
      case 'cycle': {
        const n = s.items.length;
        return `<div class="slide">${deco}${k}${h}<div class="cycle"><div class="hub">${esc(s.hub || m.title)}</div>${s.items.map((it, j) => {
          const a = (j / n) * 2 * Math.PI - Math.PI / 2;
          return `<div class="node rv" style="--c:${col(j, it)};left:${50 + Math.cos(a) * 36}%;top:${50 + Math.sin(a) * 40}%"><b>${esc(it.h)}</b>${esc(it.t || '')}</div>`;
        }).join('')}</div></div>`;
      }
      case 'funnel':
        return `<div class="slide">${deco}${k}${h}<div class="funnel">${s.items.map((it, j) =>
          `<div class="lvl rv" style="--c:${col(j, it)};width:${100 - j * (60 / s.items.length)}%">${esc(it.h)}<small>${esc(it.t || '')}</small></div>`).join('')}</div></div>`;
      case 'quote':
        return `<div class="slide">${deco}${k}<div class="quote"><blockquote class="rv">“${esc(s.quote)}”</blockquote><cite class="rv">— ${esc(s.by || '')}</cite></div></div>`;
      case 'scene':
        return `<div class="slide">${k}${h}${window.Scenes.build(s)}</div>`;
      case 'summary':
      default:
        return `<div class="slide">${deco}${k}${h || '<h2>Key takeaways</h2>'}<ul class="summary">${(s.items || []).map((x) => `<li class="rv">${esc(x)}</li>`).join('')}</ul></div>`;
    }
  }

  /* ---------------- Views ---------------- */
  function viewHome() {
    const total = allUnits().length;
    const mins = allUnits().reduce((a, u) => a + unitMinutes(u), 0);
    const next = allUnits().find((u) => !passed(u)) || allUnits()[0];
    app.innerHTML = `
      <section class="hero">
        <div>
          <span class="kicker">${esc(C.provider)} · ${esc(C.level)}</span>
          <h1>${esc(C.title)}</h1>
          <p>${esc(C.tagline)}</p>
          <div class="hero-stats">
            <div><strong>${C.modules.length}</strong>Modules</div>
            <div><strong>${total}</strong>Video units</div>
            <div><strong>${C.modules.filter((m) => m.simulation).length}</strong>Role-play sims</div>
            <div><strong>${Math.round(mins)} min</strong>Of teaching</div>
          </div>
          <a class="btn accent" href="#/unit/${next.id}">${store.d.units ? '▶ Continue learning' : '▶ Start the programme'}</a>
          <a class="btn ghost" style="color:#fff;border-color:#fff;margin-left:8px" href="#/module/${C.modules[0].id}">View syllabus</a>
        </div>
        <div class="hero-avatar"><div class="presenter" id="heroAvatar"></div>
          <div class="nameplate"><b>${esc(C.presenter.name)}</b>${esc(C.presenter.role)}</div></div>
      </section>

      <h2 class="section-title">What you will be able to do</h2>
      <ul class="outcomes">${C.outcomes.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>

      <h2 class="section-title">How the programme works</h2>
      <div class="how">
        <div><div class="ic">🎬</div><h3>Short video units</h3><p class="muted">Each unit is under 5 minutes, presented by ${esc(C.presenter.name)} with colourful infographic slides and captions.</p></div>
        <div><div class="ic">🎭</div><h3>Real-life scenes</h3><p class="muted">Watch animated role-plays of real sales situations: shops, offices, phone calls and markets.</p></div>
        <div><div class="ic">📝</div><h3>Graded quizzes</h3><p class="muted">Every unit ends with a quiz. Score ${S.passMark}% or more to unlock the next unit.</p></div>
        <div><div class="ic">🕹️</div><h3>Simulations</h3><p class="muted">Each module closes with an interactive role-play where you choose what to say and get scored.</p></div>
        <div><div class="ic">🏆</div><h3>Certificate</h3><p class="muted">Pass every unit and the final exam to download your certificate of completion.</p></div>
      </div>

      <h2 class="section-title">Course modules</h2>
      <div class="modules-grid">${C.modules.map((m) => {
        const p = modProgress(m);
        const mm = m.units.reduce((a, u) => a + unitMinutes(u), 0);
        return `<a class="mod-card" href="#/module/${m.id}" style="--mod:${m.color}">
          <div class="band"><span class="icon">${m.icon}</span><div class="num">Module ${m.index + 1}</div><h3>${esc(m.title)}</h3></div>
          <div class="body"><p class="muted" style="margin:0">${esc(m.subtitle)}</p>
          <div class="meta muted" style="font-size:.85rem">${m.units.length} units · ${Math.round(mm)} min · ${m.simulation ? 'Simulation' : ''}</div>
          <div class="progress"><span style="width:${p}%"></span></div><small class="muted">${p}% complete</small></div></a>`;
      }).join('')}</div>`;
    const pr = new window.Presenter($('#heroAvatar'));
    cleanup = () => pr.destroy();
  }

  function viewModule(id) {
    const m = modById(id);
    if (!m) return viewHome();
    document.documentElement.style.setProperty('--mod', m.color);
    const simBest = store.sim(m.id).best;
    app.innerHTML = `
      <section class="mod-head" style="--mod:${m.color}">
        <div class="breadcrumb"><a href="#/">Course</a> › Module ${m.index + 1}</div>
        <div style="font-size:2.6rem">${m.icon}</div>
        <h1>${esc(m.title)}</h1><p style="max-width:760px;opacity:.95">${esc(m.subtitle)}</p>
      </section>
      <h2 class="section-title">Learning outcomes</h2>
      <ul class="outcomes">${m.outcomes.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>
      <h2 class="section-title">Units</h2>
      <div class="unit-list" style="--mod:${m.color}">
        ${m.units.map((u) => {
          const st = store.unit(u.id), ok = unlocked(u);
          const status = passed(u) ? `<span class="pill ok">Passed · ${st.best}%</span>` : st.best != null ? `<span class="pill bad">Best ${st.best}% · retake</span>` : watched(u) ? '<span class="pill">Watched · quiz pending</span>' : '<span class="pill">Not started</span>';
          return `<div class="unit-row"><div class="badge">${m.index + 1}.${u.index + 1}</div>
            <div class="info"><strong>${esc(u.title)}</strong><div class="meta">🎬 ${fmtMin(unitMinutes(u))} min video · ${u.slides.length} slides · 📝 ${u.quiz.length}-question quiz</div></div>
            ${status}
            ${ok ? `<a class="btn small" href="#/unit/${u.id}">▶ Watch</a><a class="btn small ghost" href="#/quiz/${u.id}">Quiz</a>` : '<span class="lock">🔒 Pass the previous quiz</span>'}
          </div>`;
        }).join('')}
        ${m.simulation ? `<div class="unit-row"><div class="badge" style="background:#7c3aed">🎭</div>
          <div class="info"><strong>Simulation: ${esc(m.simulation.title)}</strong><div class="meta">Interactive role-play · choose your responses · scored by the coach</div></div>
          ${simBest != null ? `<span class="pill sim">Best ${simBest}%</span>` : '<span class="pill">Not attempted</span>'}
          ${simUnlocked(m) ? `<a class="btn small" style="background:#7c3aed" href="#/sim/${m.id}">Start simulation</a>` : '<span class="lock">🔒 Pass all unit quizzes first</span>'}</div>` : ''}
      </div>
      <div class="row-actions">
        ${m.index > 0 ? `<a class="btn ghost" href="#/module/${C.modules[m.index - 1].id}">← Previous module</a>` : '<span></span>'}
        ${m.index < C.modules.length - 1 ? `<a class="btn" href="#/module/${C.modules[m.index + 1].id}">Next module →</a>` : '<a class="btn accent" href="#/exam">Final exam →</a>'}
      </div>`;
  }

  /* ---------------- Lesson player ---------------- */
  let cleanup = null;
  function viewUnit(id) {
    const u = unitById(id);
    if (!u) return viewHome();
    if (!unlocked(u)) { location.hash = '#/module/' + u.module.id; return; }
    const m = u.module;
    document.documentElement.style.setProperty('--mod', m.color);
    app.innerHTML = `
      <div class="player-wrap" style="--mod:${m.color}">
        <div class="unit-meta">
          <div><div class="breadcrumb muted"><a href="#/">Course</a> › <a href="#/module/${m.id}">Module ${m.index + 1}: ${esc(m.title)}</a></div>
          <h1>Unit ${m.index + 1}.${u.index + 1} — ${esc(u.title)}</h1></div>
          <span class="pill">🎬 ${fmtMin(unitMinutes(u))} min</span>
        </div>
        <div class="player" id="player">
          <div class="stage" id="stage"></div>
          <div class="side"><div class="presenter" id="presenter"></div><span class="live" id="live">● SPEAKING</span>
            <div class="nameplate"><b>${esc(C.presenter.name)}</b>${esc(C.presenter.role)}</div></div>
          <div class="captions" id="captions"></div>
          <button class="big-play" id="bigPlay"><div><span>▶</span><em>Play unit</em></div></button>
        </div>
        <div class="controls">
          <button class="ctl" id="prev" title="Previous slide (←)">⏮</button>
          <button class="ctl primary" id="play" title="Play / pause (space)">▶ Play</button>
          <button class="ctl" id="next" title="Next slide (→)">⏭</button>
          <button class="ctl" id="replay" title="Replay this slide">↻</button>
          <div class="dots" id="dots"></div>
          <div class="grow"></div>
          <label class="muted" style="font-size:.85rem">Voice <select id="voice"></select></label>
          <label class="muted" style="font-size:.85rem">Speed <select id="rate">${[0.85, 0.9, 1, 1.1, 1.25].map((r) => `<option value="${r}" ${r === TTS.rate ? 'selected' : ''}>${r}×</option>`).join('')}</select></label>
          <button class="ctl" id="cc" title="Captions">CC</button>
          <button class="ctl" id="tr">Transcript</button>
          <a class="btn small accent" href="#/quiz/${u.id}">Take quiz →</a>
        </div>
        <div class="transcript" id="transcript" hidden>
          <h3>Transcript</h3>${u.slides.map((s, i) => `<p><strong>Slide ${i + 1}${s.title ? ' — ' + esc(s.title) : ''}.</strong> ${esc(s.say)}</p>`).join('')}
        </div>
      </div>`;

    const presenterEl = $('#presenter');
    const avatar = new window.Presenter(presenterEl, { fit: 'slice' });
    avatar.rate = TTS.rate;
    const st = { idx: 0, playing: false, sent: [], si: 0, cc: localStorage.getItem('fsa-cc') !== 'off', video: null };
    const stage = $('#stage'), caps = $('#captions');

    // voice selector
    const fillVoices = () => {
      const sel = $('#voice'); if (!sel) return;
      if (!TTS.voices.length) { sel.innerHTML = '<option>Default voice</option>'; return; }
      sel.innerHTML = TTS.sorted().map((v) => `<option value="${esc(v.name)}" ${TTS.voice && v.name === TTS.voice.name ? 'selected' : ''}>${TTS.isFemale(v) ? (S.voiceGender === 'male' ? '♂ ' : '♀ ') : ''}${esc(v.name)} (${v.lang})</option>`).join('');
    };
    fillVoices();
    document.addEventListener('voices', fillVoices);

    $('#dots').innerHTML = u.slides.map((_, i) => `<button data-i="${i}" title="Slide ${i + 1}"></button>`).join('');

    function render(i, revealAll) {
      st.idx = i;
      const s = u.slides[i];
      stage.innerHTML = slideHTML(s, m, u, i);
      $$('#dots button').forEach((b, j) => b.classList.toggle('on', j === i));
      if (revealAll) revealUpTo(Infinity); else revealUpTo(0);
      caps.innerHTML = '';
    }
    function revealUpTo(sentenceIdx) {
      const s = u.slides[st.idx];
      const items = $$('.rv', stage).filter((e) => !e.closest('.scene'));
      const S_ = Math.max(1, sentences(s.say).length);
      items.forEach((el, j) => {
        const at = Math.floor((j * S_) / Math.max(1, items.length));
        if (sentenceIdx >= at) el.classList.add('on');
      });
      if (s.type === 'scene') {
        const root = $('.scene', stage);
        if (sentenceIdx === Infinity) window.Scenes.showAll(root, s);
        else {
          const n = s.lines.length;
          // the narration introduces the scene first, then lines play across the remaining sentences
          const lead = Math.min(1, S_ - 1);
          const k = Math.floor(((sentenceIdx - lead) * n) / Math.max(1, S_ - lead));
          if (sentenceIdx >= lead && k !== st.lastLine) { st.lastLine = k; window.Scenes.show(root, s, Math.min(k, n - 1)); }
        }
      }
    }
    const setCaption = (t) => {
      if (!st.cc || !t) { caps.innerHTML = ''; return; }
      let html = '', m; const re = /\S+/g; while ((m = re.exec(t))) html += `<i data-c="${m.index}" data-e="${m.index + m[0].length}">${esc(m[0])}</i> `;
      caps.innerHTML = `<span>${html.trim()}</span>`;
    };
    const markWord = (ci) => { let hit = null; caps.querySelectorAll('i').forEach((w) => { const on = !hit && ci >= +w.dataset.c && ci <= +w.dataset.e; w.classList.toggle('now', on); if (on) hit = w; }); };
    avatar.onChar = (ci) => markWord(ci);
    function setPlaying(on) {
      st.playing = on;
      $('#play').textContent = on ? '⏸ Pause' : '▶ Play';
      $('#bigPlay').hidden = true;
      $('#live').classList.toggle('on', on);
    }

    /* video clip mode (human avatar MP4) */
    function clipFor(i) { const v = VIDEOS[u.id]; return v && v[i] ? v[i] : null; }
    function stopVideo() {
      if (st.video) { st.video.pause(); st.video.remove(); st.video = null; }
    }
    function playClip(src) {
      stopVideo();
      const v = document.createElement('video');
      v.src = src; v.playsInline = true; v.playbackRate = TTS.rate;
      presenterEl.appendChild(v); st.video = v;
      const sent = st.sent;
      v.ontimeupdate = () => {
        if (!v.duration) return;
        const k = Math.floor((v.currentTime / v.duration) * sent.length);
        if (k !== st.si) { st.si = k; revealUpTo(k); setCaption(sent[Math.min(k, sent.length - 1)]); }
      };
      v.onended = () => slideDone();
      v.onerror = () => { stopVideo(); speakFrom(0); };
      v.play().catch(() => { stopVideo(); speakFrom(0); });
    }

    function playSlide(i) {
      render(i, false);
      st.sent = sentences(u.slides[i].say); st.si = 0; st.lastLine = -1;
      setPlaying(true);
      revealUpTo(0); setCaption(st.sent[0]);
      const clip = clipFor(i);
      if (clip) playClip(clip); else speakFrom(0);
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
      avatar.setSpeaking(false); setCaption('');
      revealUpTo(Infinity);
      if (st.idx < u.slides.length - 1) { setTimeout(() => st.playing && playSlide(st.idx + 1), 200); }
      else finish();
    }
    function finish() {
      setPlaying(false); stopVideo();
      store.unit(u.id).watched = true; store.save();
      const card = document.createElement('div');
      card.className = 'end-card';
      card.innerHTML = `<div style="font-size:3rem">🎉</div><h2>Unit complete!</h2><p>Now check your understanding with a ${u.quiz.length}-question quiz. You need ${S.passMark}% to pass.</p>
        <div><a class="btn accent" href="#/quiz/${u.id}">Take the quiz →</a> <button class="btn ghost" style="color:#fff;border-color:#fff" id="rewatch">↻ Watch again</button></div>`;
      $('#player').appendChild(card);
      $('#rewatch').onclick = () => { card.remove(); playSlide(0); };
    }
    function pause() { setPlaying(false); TTS.stop(); avatar.setSpeaking(false); if (st.video) st.video.pause(); }
    function resume() {
      setPlaying(true);
      if (st.video) { st.video.play(); return; }
      if (!st.sent.length) return playSlide(st.idx);
      speakFrom(st.si);
    }
    function go(i) {
      if (i < 0 || i >= u.slides.length) return;
      $('.end-card') && $('.end-card').remove();
      $('#bigPlay').hidden = true;
      TTS.stop(); stopVideo(); avatar.setSpeaking(false);
      if (st.playing) playSlide(i); else { render(i, true); st.sent = []; }
      if (i === u.slides.length - 1 && !st.playing) { store.unit(u.id).watched = true; store.save(); }
    }

    $('#bigPlay').onclick = () => playSlide(st.idx);
    $('#play').onclick = () => (st.playing ? pause() : resume());
    $('#prev').onclick = () => go(st.idx - 1);
    $('#next').onclick = () => go(st.idx + 1);
    $('#replay').onclick = () => { TTS.stop(); stopVideo(); playSlide(st.idx); };
    $('#dots').onclick = (e) => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); };
    $('#voice').onchange = (e) => {
      TTS.voice = TTS.voices.find((v) => v.name === e.target.value) || TTS.voice;
      localStorage.setItem('fsa-voice-' + (S.voiceGender || 'f'), TTS.voice ? TTS.voice.name : '');
      if (st.playing) { TTS.stop(); speakFrom(st.si); }
    };
    $('#rate').onchange = (e) => {
      TTS.rate = parseFloat(e.target.value); avatar.rate = TTS.rate; localStorage.setItem('fsa-rate', TTS.rate);
      if (st.video) st.video.playbackRate = TTS.rate;
      else if (st.playing) { TTS.stop(); speakFrom(st.si); }
    };
    $('#cc').onclick = () => { st.cc = !st.cc; localStorage.setItem('fsa-cc', st.cc ? 'on' : 'off'); $('#cc').style.opacity = st.cc ? 1 : 0.5; if (!st.cc) setCaption(''); else setCaption(st.sent[st.si]); };
    $('#cc').style.opacity = st.cc ? 1 : 0.5;
    $('#tr').onclick = () => { const t = $('#transcript'); t.hidden = !t.hidden; };
    const onKey = (e) => {
      if (/input|select|textarea/i.test(e.target.tagName)) return;
      if (e.code === 'Space') { e.preventDefault(); $('#bigPlay').hidden ? $('#play').click() : $('#bigPlay').click(); }
      if (e.key === 'ArrowRight') go(st.idx + 1);
      if (e.key === 'ArrowLeft') go(st.idx - 1);
    };
    document.addEventListener('keydown', onKey);
    render(0, true);

    cleanup = () => {
      TTS.stop(); stopVideo(); avatar.destroy();
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('voices', fillVoices);
    };
  }

  /* ---------------- Quiz engine (unit quiz + final exam) ---------------- */
  function runQuiz({ title, back, questions, instant, onDone, color }) {
    let i = 0; const answers = [];
    const q = () => questions[i];
    const draw = () => {
      const item = q();
      app.innerHTML = `<div class="panel" style="--mod:${color}">
        <div class="breadcrumb muted">${back}</div>
        <h2>${esc(title)}</h2>
        <div class="q-progress">${questions.map((_, j) => `<span class="${j < answers.length ? (instant ? (answers[j].ok ? 'right' : 'wrong') : 'done') : ''}"></span>`).join('')}</div>
        <p class="muted">Question ${i + 1} of ${questions.length}</p>
        <div class="question">${esc(item.q)}</div>
        <div class="options">${item.options.map((o, j) => `<button class="opt" data-j="${j}"><span class="k">${'ABCDE'[j]}</span><span>${esc(o)}</span></button>`).join('')}</div>
        <div id="fb"></div>
        <div class="row-actions"><span></span><button class="btn" id="nextQ" disabled>${i === questions.length - 1 ? 'See results' : 'Next question →'}</button></div>
      </div>`;
      $$('.opt').forEach((b) => (b.onclick = () => {
        const j = +b.dataset.j, ok = j === item.answer;
        answers[i] = { j, ok };
        $$('.opt').forEach((x) => (x.disabled = true));
        if (instant) {
          b.classList.add(ok ? 'correct' : 'wrong');
          $$('.opt')[item.answer].classList.add('correct');
          $('#fb').innerHTML = `<div class="feedback ${ok ? 'ok' : 'bad'}"><strong>${ok ? '✅ Correct!' : '❌ Not quite.'}</strong> ${esc(item.explain || '')}</div>`;
        } else b.classList.add('picked');
        $('#nextQ').disabled = false;
      }));
      $('#nextQ').onclick = () => { if (i < questions.length - 1) { i++; draw(); } else results(); };
    };
    const results = () => {
      const right = answers.filter((a) => a.ok).length;
      const pct = Math.round((right / questions.length) * 100);
      const ok = pct >= S.passMark;
      onDone(pct);
      app.innerHTML = `<div class="panel center" style="--mod:${color}">
        <div class="breadcrumb muted">${back}</div>
        <h2>${ok ? '🎉 Well done, you passed!' : 'Keep going, you can do this!'}</h2>
        <div class="score-ring" style="--p:${pct};--ring:${ok ? '#16a34a' : '#dc2626'}"><div>${pct}%</div></div>
        <p>You answered <strong>${right} of ${questions.length}</strong> correctly. Pass mark: ${S.passMark}%.</p>
        <div id="resActions" class="row-actions" style="justify-content:center"></div>
        <div class="review" style="text-align:left"><h3>Review your answers</h3>${questions.map((qq, j) => `
          <div class="ri ${answers[j].ok ? 'ok' : 'bad'}"><strong>${j + 1}. ${esc(qq.q)}</strong><br>
          Your answer: ${esc(qq.options[answers[j].j])} ${answers[j].ok ? '✅' : `❌<br>Correct answer: <strong>${esc(qq.options[qq.answer])}</strong>`}
          ${qq.explain ? `<br><span class="muted">${esc(qq.explain)}</span>` : ''}</div>`).join('')}</div>
      </div>`;
      return { ok, pct };
    };
    draw();
    return { setActions: (html) => { const a = $('#resActions'); if (a) a.innerHTML = html; } };
  }

  function viewQuiz(id) {
    const u = unitById(id);
    if (!u) return viewHome();
    if (!unlocked(u)) { location.hash = '#/module/' + u.module.id; return; }
    const m = u.module;
    const list = allUnits(); const nextU = list[list.indexOf(u) + 1];
    const questions = (S.shuffleOptions ? u.quiz.map(shuffleOptions) : u.quiz);
    runQuiz({
      title: `Unit ${m.index + 1}.${u.index + 1} quiz: ${u.title}`,
      back: `<a href="#/">Course</a> › <a href="#/module/${m.id}">Module ${m.index + 1}</a> › Quiz`,
      questions, instant: true, color: m.color,
      onDone: (pct) => {
        const rec = store.unit(u.id);
        rec.best = Math.max(rec.best ?? 0, pct); rec.last = pct; rec.attempts = (rec.attempts || 0) + 1; rec.watched = true;
        store.save();
        setTimeout(() => {
          const ok = pct >= S.passMark;
          const lastInMod = u.index === m.units.length - 1;
          let nextBtn = '';
          if (ok) {
            if (lastInMod && m.simulation) nextBtn = `<a class="btn" style="background:#7c3aed" href="#/sim/${m.id}">🎭 Module simulation →</a>`;
            else if (nextU) nextBtn = `<a class="btn ok" href="#/unit/${nextU.id}">Next unit →</a>`;
            else nextBtn = '<a class="btn accent" href="#/exam">Final exam →</a>';
          }
          document.querySelector('#resActions').innerHTML = `<a class="btn ghost" href="#/quiz/${u.id}">↻ Retake quiz</a> <a class="btn ghost" href="#/unit/${u.id}">Rewatch unit</a> ${nextBtn}`;
        });
      },
    });
  }
  function shuffleOptions(q) {
    const idx = shuffle(q.options.map((_, i) => i));
    return { ...q, options: idx.map((i) => q.options[i]), answer: idx.indexOf(q.answer) };
  }

  function viewExam() {
    if (S.sequential && !courseComplete()) {
      app.innerHTML = `<div class="panel center"><h2>🔒 Final exam locked</h2><p>Pass every unit quiz to unlock the final exam.</p>
        <p class="muted">${allUnits().filter(passed).length} of ${allUnits().length} unit quizzes passed.</p><a class="btn" href="#/">Back to course</a></div>`;
      return;
    }
    const pool = shuffle(allUnits().flatMap((u) => u.quiz)).slice(0, S.examQuestions).map(shuffleOptions);
    app.innerHTML = `<div class="panel center"><div style="font-size:3rem">🏁</div><h2>Final Exam</h2>
      <p>${pool.length} questions drawn from every module. Answers are revealed at the end. Pass mark ${S.passMark}%.</p>
      <p class="muted">Best score so far: ${store.d.exam != null ? store.d.exam + '%' : 'not attempted'}</p>
      <button class="btn accent" id="go">Start exam</button></div>`;
    $('#go').onclick = () => runQuiz({
      title: 'Final Exam', back: '<a href="#/">Course</a> › Final exam', questions: pool, instant: false, color: '#0b1f3a',
      onDone: (pct) => {
        store.d.exam = Math.max(store.d.exam ?? 0, pct); store.save();
        setTimeout(() => {
          $('#resActions').innerHTML = pct >= S.passMark ? '<a class="btn accent" href="#/certificate">🏆 Get your certificate</a>' : '<a class="btn" href="#/exam">↻ Try again</a>';
        });
      },
    });
  }

  /* ---------------- Simulation engine ---------------- */
  function viewSim(id) {
    const m = modById(id);
    if (!m || !m.simulation) return viewHome();
    if (!simUnlocked(m)) { location.hash = '#/module/' + m.id; return; }
    const sim = m.simulation;
    let node = sim.start, score = 0, max = 0;
    app.innerHTML = `<div class="panel" style="--mod:${m.color}">
      <div class="breadcrumb muted"><a href="#/">Course</a> › <a href="#/module/${m.id}">Module ${m.index + 1}</a> › Simulation</div>
      <div class="sim-head"><div class="cust">${sim.customer.emoji || '🧑🏾‍💼'}</div>
        <div><h2 style="margin:0">🎭 ${esc(sim.title)}</h2><div class="muted">You are speaking with <strong>${esc(sim.customer.name)}</strong>, ${esc(sim.customer.role)}</div></div></div>
      <div class="sim-brief"><strong>Your brief:</strong> ${esc(sim.brief)}</div>
      <div class="chat" id="chat"></div>
      <div id="choices" class="options"></div>
    </div>`;
    const chat = $('#chat'), box = $('#choices');
    const add = (cls, who, text) => { const d = document.createElement('div'); d.className = 'msg ' + cls; d.innerHTML = (who ? `<span class="who">${esc(who)}</span>` : '') + esc(text); chat.appendChild(d); chat.scrollTop = chat.scrollHeight; return d; };
    const step = () => {
      const n = sim.nodes[node];
      if (n.say) add('cust', sim.customer.name, n.say);
      if (n.end) return end(n);
      max += Math.max(...n.choices.map((c) => c.score));
      box.innerHTML = '<p class="muted" style="margin:0">How do you respond?</p>' + n.choices.map((c, j) => `<button class="opt" data-j="${j}"><span class="k">${'ABC'[j]}</span><span>${esc(c.text)}</span></button>`).join('');
      $$('.opt', box).forEach((b) => (b.onclick = () => {
        const c = n.choices[+b.dataset.j];
        score += c.score; box.innerHTML = '';
        add('rep', 'You', c.text);
        const best = Math.max(...n.choices.map((x) => x.score));
        const cls = c.score === best ? 'ok' : c.score > 0 ? 'mid' : 'bad';
        setTimeout(() => {
          const f = add('coach feedback ' + cls, 'Coach ' + C.presenter.name, c.feedback);
          f.classList.add('feedback');
          setTimeout(() => { node = c.next; step(); }, 900);
        }, 500);
      }));
    };
    const end = (n) => {
      const pct = max ? Math.round((score / max) * 100) : 100;
      const rec = store.sim(m.id); rec.best = Math.max(rec.best ?? 0, pct); store.save();
      const nextM = C.modules[m.index + 1];
      box.innerHTML = `<div class="center"><div class="score-ring" style="--p:${pct};--ring:${pct >= 70 ? '#16a34a' : pct >= 40 ? '#f59e0b' : '#dc2626'}"><div>${pct}%</div></div>
        <h3>${n.outcome === 'win' ? '🏆 Deal won!' : n.outcome === 'partial' ? '🤝 Progress made' : '📉 Opportunity lost'}</h3>
        <p>${esc(n.debrief || '')}</p>
        <div class="row-actions" style="justify-content:center"><a class="btn ghost" href="#/sim/${m.id}">↻ Try again</a>
        ${nextM ? `<a class="btn ok" href="#/module/${nextM.id}">Next module →</a>` : '<a class="btn accent" href="#/exam">Final exam →</a>'}</div></div>`;
    };
    step();
  }

  /* ---------------- Certificate ---------------- */
  function viewCert() {
    const eligible = courseComplete() && (store.d.exam ?? 0) >= S.passMark;
    if (!eligible) {
      app.innerHTML = `<div class="panel center"><div style="font-size:3rem">🏆</div><h2>Certificate of Completion</h2>
        <p>To earn your certificate: pass all ${allUnits().length} unit quizzes and the final exam (${S.passMark}%+).</p>
        <p class="muted">Units passed: ${allUnits().filter(passed).length}/${allUnits().length} · Final exam best: ${store.d.exam != null ? store.d.exam + '%' : '—'}</p>
        <a class="btn" href="#/">Back to course</a></div>`;
      return;
    }
    if (!store.d.certId) { store.d.certId = 'FSP-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase(); store.d.certDate = new Date().toISOString(); store.save(); }
    const avg = Math.round(allUnits().reduce((a, u) => a + store.unit(u.id).best, 0) / allUnits().length);
    const draw = () => {
      const name = store.d.name || 'Your Name';
      app.innerHTML = `<div class="cert-wrap">
        <div class="panel no-print" style="max-width:none;margin-bottom:20px"><strong>Your name as it should appear:</strong>
          <div class="field"><input id="nm" value="${esc(store.d.name || '')}" placeholder="Full name"><button class="btn" id="saveNm">Update</button><button class="btn accent" onclick="window.print()">🖨 Print / Save as PDF</button></div></div>
        <div class="certificate">
          <div class="muted" style="letter-spacing:.2em;text-transform:uppercase">${esc(C.provider)}</div>
          <h1>Certificate of Completion</h1>
          <p>This certifies that</p>
          <div class="name">${esc(name)}</div>
          <p>has successfully completed the <strong>${esc(C.title)}</strong>,<br>covering ${C.modules.length} modules and ${allUnits().length} assessed units, with an average unit score of <strong>${avg}%</strong> and a final exam score of <strong>${store.d.exam}%</strong>.</p>
          <div class="seal">PASSED</div>
          <div class="cert-meta"><span>Date: ${new Date(store.d.certDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span><span>Certificate ID: ${store.d.certId}</span></div>
        </div></div>`;
      $('#saveNm').onclick = () => { store.d.name = $('#nm').value.trim(); store.save(); draw(); };
    };
    draw();
  }

  /* ---------------- Router ---------------- */
  function route() {
    if (cleanup) { try { cleanup(); } catch (e) { /* ignore */ } cleanup = null; }
    TTS.stop();
    document.documentElement.style.setProperty('--mod', '#f97316');
    const [, view, id] = (location.hash || '#/').split('/');
    switch (view) {
      case 'module': viewModule(id); break;
      case 'unit': viewUnit(id); break;
      case 'quiz': viewQuiz(id); break;
      case 'sim': viewSim(id); break;
      case 'exam': viewExam(); break;
      case 'certificate': viewCert(); break;
      case 'reset':
        if (confirm('Reset all progress, scores and your certificate in this browser?')) { localStorage.removeItem(KEY); store.d = {}; updateOverall(); }
        location.hash = '#/'; return;
      default: viewHome();
    }
    window.scrollTo(0, 0);
    app.focus({ preventScroll: true });
  }
  window.addEventListener('hashchange', route);
  updateOverall();
  route();
})();
