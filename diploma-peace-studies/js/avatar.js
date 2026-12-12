/* =====================================================================
   Presenter avatar ("Baraka") — an animated, lip-synced SVG presenter.
   Used whenever no recorded human-avatar video clip exists for a slide.
   Exposes window.Presenter
   ===================================================================== */
(function () {
  const SVG = `
<svg viewBox="0 0 400 500" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Course presenter Baraka">
  <style>
    .ink{stroke:#160c07;stroke-width:3.2;stroke-linejoin:round;stroke-linecap:round}
    .ink2{stroke:#160c07;stroke-width:2;stroke-linejoin:round;stroke-linecap:round;fill:none}
    .nss{vector-effect:non-scaling-stroke}
  </style>
  <defs>
    <clipPath id="pMouthClip"><ellipse class="p-clip" cx="200" cy="268" rx="20" ry="12"/></clipPath>
  </defs>

  <g class="p-body"><g transform="translate(200 -121) scale(1.08 1.242) translate(-200 0)">
    <!-- neck with hard cel shadow under the jaw -->
    <path class="ink nss" d="M172 286 L170 374 Q200 396 230 374 L228 286 Z" fill="#6b3d22"/>
    <path d="M172 288 L228 288 L228 330 Q200 346 172 326 Z" fill="#45230f"/>
    <!-- tan trench coat -->
    <path class="ink nss" d="M8 500 C16 418 88 382 200 376 C312 382 384 418 392 500 Z" fill="#b08a5e"/>
    <path d="M8 500 C14 440 50 408 96 394 L140 500 Z" fill="#8a6a44"/>
    <path d="M300 420 C340 432 372 456 386 500 L330 500 Z" fill="#c9a273"/>
    <!-- dark waistcoat -->
    <path class="ink nss" d="M146 384 L170 500 L230 500 L254 384 Q200 400 146 384 Z" fill="#2b2e35"/>
    <path d="M146 384 L170 500 L186 500 L162 392 Z" fill="#1c1e23"/>
    <!-- white shirt, collar and tie -->
    <path class="ink nss" d="M164 382 L200 452 L236 382 Q200 398 164 382 Z" fill="#ecebe5"/>
    <path class="ink nss" d="M195 414 L205 414 L211 452 L200 462 L189 452 Z" fill="#6b4426"/>
    <path d="M192 428 L208 420 M191 442 L209 432 M193 455 L208 446" stroke="#c9a273" stroke-width="3" stroke-linecap="round"/>
    <path class="ink nss" d="M191 400 L209 400 L205 415 L195 415 Z" fill="#7a4e2c"/>
    <path class="ink nss" d="M166 378 L196 400 L184 424 L158 392 Z" fill="#f7f6f1"/>
    <path class="ink nss" d="M234 378 L204 400 L216 424 L242 392 Z" fill="#f7f6f1"/>
    <circle class="ink nss" cx="200" cy="474" r="3.5" fill="#9aa0aa"/><circle class="ink nss" cx="200" cy="492" r="3.5" fill="#9aa0aa"/>
    <!-- coat collar and wide lapels -->
    <path class="ink nss" d="M152 384 L156 346 Q172 356 176 378 Z" fill="#c19a6b"/>
    <path class="ink nss" d="M248 384 L244 346 Q228 356 224 378 Z" fill="#a98256"/>
    <path class="ink nss" d="M150 382 L94 400 L120 448 L100 464 L150 500 L172 500 L154 430 Z" fill="#c19a6b"/>
    <path class="ink nss" d="M250 382 L306 400 L280 448 L300 464 L250 500 L228 500 L246 430 Z" fill="#a98256"/>
    <path class="ink2 nss" d="M60 470 Q70 440 96 424 M340 470 Q330 440 304 424 M116 476 L126 500 M284 476 L274 500"/>
  </g></g>

  <g class="p-head">
    <!-- short tapered hair (back) -->
    <ellipse class="ink" cx="200" cy="178" rx="86" ry="88" fill="#1a110c"/>
    <!-- ears -->
    <path class="ink" d="M126 196 C108 194 108 234 126 236 Z" fill="#5c321b"/>
    <path class="ink" d="M274 196 C292 194 292 234 274 236 Z" fill="#6b3d22"/>
    <path class="ink2" d="M121 206 Q115 215 121 226 M279 206 Q285 215 279 226"/>
    <!-- face: squarer jaw, flat base + hard cel shadow (light from the right) -->
    <path d="M124 186 C124 118 276 118 276 186 C276 250 258 296 222 308 Q200 314 178 308 C142 296 124 250 124 186 Z" fill="#6b3d22"/>
    <path d="M126 188 C126 250 144 294 182 308 Q192 311 198 311 C172 292 160 262 158 230 C156 208 150 196 142 184 Z" fill="#4a2614"/>
    <path d="M246 150 C262 170 266 196 262 226 C270 210 272 186 266 168 Z" fill="#8a5434"/>
    <path d="M234 236 C246 234 256 230 260 224 C258 240 250 250 238 252 Z" fill="#8a5434"/>
    <!-- short beard / stubble along the jaw and chin -->
    <path d="M130 228 C134 268 158 300 186 309 Q200 313 214 309 C242 300 266 268 270 228 C262 262 246 286 222 294 Q200 300 178 294 C154 286 138 262 130 228 Z" fill="#1a0e08" opacity=".55"/>
    <path d="M182 292 Q200 300 218 292 Q216 304 200 306 Q184 304 182 292 Z" fill="#1a0e08" opacity=".5"/>
    <path class="ink" d="M124 186 C124 118 276 118 276 186 C276 250 258 296 222 308 Q200 314 178 308 C142 296 124 250 124 186 Z" fill="none"/>
    <!-- hair: short coily top with a side part, faded sides -->
    <path class="ink" d="M120 188 C112 120 156 84 204 84 C254 84 290 118 280 188 C276 162 268 146 256 136 C234 128 212 130 194 124 C172 122 146 138 128 188 Z" fill="#1a110c"/>
    <path d="M128 186 C126 168 128 156 134 146 L140 160 C136 168 132 176 128 186 Z M272 186 C274 168 272 156 266 146 L260 160 C264 168 268 176 272 186 Z" fill="#3a2a22"/>
    <path d="M150 116 q4 -5 8 0 M168 104 q4 -5 8 0 M188 98 q4 -5 8 0 M208 96 q4 -5 8 0 M228 100 q4 -5 8 0 M246 110 q4 -5 8 0 M160 126 q4 -5 8 0 M178 114 q4 -5 8 0 M198 110 q4 -5 8 0 M218 110 q4 -5 8 0 M238 120 q4 -5 8 0 M258 126 q4 -5 8 0" stroke="#5a3d2e" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M172 92 C196 86 226 88 250 100" stroke="#8a6650" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".7"/>
    <path d="M166 124 C170 112 178 102 190 96" stroke="#3b2a22" stroke-width="3" fill="none" stroke-linecap="round"/>
    <!-- brows -->
    <path class="p-brow" d="M144 168 Q164 156 188 162 L187 168 Q165 163 146 174 Z" fill="#0e0806" stroke="#0e0806" stroke-width="1.5" stroke-linejoin="round"/>
    <path class="p-brow" d="M212 162 Q236 156 256 168 L254 174 Q235 163 213 168 Z" fill="#0e0806" stroke="#0e0806" stroke-width="1.5" stroke-linejoin="round"/>
    <!-- eyes -->
    <g class="p-eye">
      <path d="M154 193 Q167 183 181 192 Q167 200 154 193 Z" fill="#f4efe6"/>
      <g class="p-iris"><circle cx="167" cy="192" r="6" fill="#2b170b"/><circle cx="167" cy="192" r="2.8" fill="#050302"/><circle cx="169.3" cy="189.8" r="1.7" fill="#fff"/></g>
      <path d="M150 193 Q167 178 185 191" stroke="#070403" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <path d="M150 193 L146 190" stroke="#070403" stroke-width="2.4" stroke-linecap="round"/>
    </g>
    <g class="p-eye">
      <path d="M219 192 Q233 183 246 193 Q233 200 219 192 Z" fill="#f4efe6"/>
      <g class="p-iris"><circle cx="233" cy="192" r="6" fill="#2b170b"/><circle cx="233" cy="192" r="2.8" fill="#050302"/><circle cx="235.3" cy="189.8" r="1.7" fill="#fff"/></g>
      <path d="M215 191 Q233 178 250 193" stroke="#070403" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <path d="M250 193 L254 190" stroke="#070403" stroke-width="2.4" stroke-linecap="round"/>
    </g>
    <!-- glasses -->
    <rect x="145" y="177" width="45" height="29" rx="8" fill="#ffffff" fill-opacity=".07" stroke="#0b0b0d" stroke-width="4.5"/>
    <rect x="210" y="177" width="45" height="29" rx="8" fill="#ffffff" fill-opacity=".07" stroke="#0b0b0d" stroke-width="4.5"/>
    <path d="M190 189 Q200 184 210 189 M145 186 L127 194 M255 186 L273 194" stroke="#0b0b0d" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M232 181 L240 181 M220 199 L236 183" stroke="#fff" stroke-width="2" opacity=".35" stroke-linecap="round"/>
    <!-- nose -->
    <path d="M198 204 Q194 224 186 234 Q192 240 198 240 Z" fill="#4a2614"/>
    <path class="ink2" d="M198 204 Q195 222 186 234"/>
    <path class="ink2" d="M184 236 Q186 243 194 242 M216 236 Q214 243 206 242"/>
    <ellipse cx="193" cy="239" rx="3" ry="1.9" fill="#1c0e06"/>
    <ellipse cx="207" cy="239" rx="3" ry="1.9" fill="#1c0e06"/>
    <!-- moustache -->
    <path d="M176 258 Q188 246 200 251 Q212 246 224 258 Q212 254 200 256 Q188 254 176 258 Z" fill="#120a06"/>
    <!-- mouth -->
    <g class="p-mouth">
      <ellipse class="p-inner" cx="200" cy="267" rx="18" ry="1" fill="#250a0a"/>
      <g clip-path="url(#pMouthClip)">
        <rect class="p-teeth" x="183" y="261" width="34" height="6" rx="2" fill="#f7f7f5" opacity="0"/>
        <ellipse class="p-tongue" cx="200" cy="281" rx="11" ry="5" fill="#a5484f" opacity="0"/>
      </g>
      <path class="p-upper" d="M175 265 Q187 253 200 258 Q213 253 225 265 Q200 269 175 265 Z" fill="#4a201b" stroke="#160c07" stroke-width="2" stroke-linejoin="round"/>
      <g class="p-lower">
        <path d="M176 266 Q200 289 224 266 Q200 271 176 266 Z" fill="#6a2e27" stroke="#160c07" stroke-width="2" stroke-linejoin="round"/>
        <path d="M194 276 Q202 278 210 275" stroke="#c98a7a" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>
        <path d="M188 290 Q200 294 212 290" stroke="#4a2614" stroke-width="3" fill="none" stroke-linecap="round"/>
      </g>
    </g>
  </g>
</svg>`;

  /* ---------------- viseme helpers ---------------- */
  // o = mouth opening 0..1, w = width (1 normal, <1 rounded, >1 spread), t = teeth, g = tongue
  const V = {
    rest: { o: 0.04, w: 1, t: 0, g: 0 }, pause: { o: 0, w: 1, t: 0, g: 0 },
    MBP: { o: 0, w: 0.96, t: 0, g: 0 }, FV: { o: 0.12, w: 1.02, t: 1, g: 0 },
    A: { o: 0.95, w: 1.02, t: 1, g: 0 }, E: { o: 0.5, w: 1.14, t: 1, g: 0 },
    O: { o: 0.72, w: 0.74, t: 0, g: 0 }, U: { o: 0.4, w: 0.6, t: 0, g: 0 },
    C: { o: 0.27, w: 1.05, t: 1, g: 0 }, L: { o: 0.34, w: 1.02, t: 1, g: 1 },
    CH: { o: 0.3, w: 0.82, t: 1, g: 0 }, R: { o: 0.3, w: 0.84, t: 0, g: 0 },
  };
  const DIGIT = ['zeero', 'wun', 'too', 'three', 'for', 'faiv', 'siks', 'seven', 'eit', 'nain'];
  function buildVisemes(text) {
    const segs = []; let u = 0;
    const push = (i, v, d) => { segs.push({ i, v, u0: u, u1: u + d }); u += d; };
    const s = String(text);
    for (let i = 0; i < s.length; i++) {
      const c = s[i], lc = c.toLowerCase(), nx = (s[i + 1] || '').toLowerCase(), pv = (s[i - 1] || '').toLowerCase();
      if (/[0-9]/.test(c)) { // digits are spoken as words
        for (const ch of DIGIT[+c]) push(i, /[aeiou]/.test(ch) ? (ch === 'o' ? V.O : ch === 'a' ? V.A : V.E) : /[fv]/.test(ch) ? V.FV : V.C, /[aeiou]/.test(ch) ? 1 : 0.8);
        continue;
      }
      if (/\s/.test(c)) { push(i, V.rest, 0.55); continue; }
      if (/[.!?]/.test(c)) { push(i, V.pause, 0.8); continue; }
      if (/[,;:–—]/.test(c)) { push(i, V.pause, 1.6); continue; }
      if (c === '-') { push(i, V.rest, 0.55); continue; }
      if (!/[a-zà-ÿ]/i.test(c)) continue;                 // quotes, brackets, apostrophes
      if (lc === pv) { push(i, segs.length ? segs[segs.length - 1].v : V.C, 0.3); continue; } // double letters
      if (lc === 'h' && /[tscpw]/.test(pv)) continue;               // th, sh, ch, ph, wh handled on first letter
      if (lc === 'e' && !/[a-z]/.test(nx) && /[a-z]{3}$/.test(s.slice(Math.max(0, i - 3), i).toLowerCase()) && !/[aeiouy]/.test(pv)) { push(i, V.rest, 0.2); continue; } // silent final e
      let v, d = 0.8;
      if ('a'.includes(lc)) { v = V.A; d = 1; }
      else if ('ei'.includes(lc) || (lc === 'y' && !/[aeiou]/.test(nx))) { v = V.E; d = 1; }
      else if (lc === 'o') { v = nx === 'o' || nx === 'u' ? V.U : V.O; d = 1; }
      else if (lc === 'u') { v = V.U; d = 1; }
      else if ('mbp'.includes(lc)) { v = lc === 'p' && nx === 'h' ? V.FV : V.MBP; d = 0.7; }
      else if ('fv'.includes(lc)) v = V.FV;
      else if (lc === 'w' || lc === 'q') { v = V.U; d = 0.75; }
      else if (lc === 'r') v = V.R;
      else if (lc === 'l' || (lc === 't' && nx === 'h')) v = V.L;
      else if ((lc === 's' || lc === 'c') && nx === 'h' || lc === 'j') v = V.CH;
      else v = V.C;
      push(i, v, d);
    }
    if (!segs.length) push(0, V.rest, 1);
    return segs;
  }
  function segAt(segs, u) { let lo = 0, hi = segs.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (segs[m].u0 <= u) lo = m; else hi = m - 1; } return segs[lo]; }
  function unitAt(segs, ci) { for (const s of segs) if (s.i >= ci) return s.u0; return segs.length ? segs[segs.length - 1].u1 : 0; }
  function nextWordStart(text, ci) { const m = /\S*\s+/y; m.lastIndex = ci; const r = m.exec(text); return r ? ci + r[0].length : text.length; }

  class Presenter {
    constructor(el, opts = {}) {
      el.innerHTML = SVG;
      if (opts.fit === 'slice') el.querySelector('svg').setAttribute('preserveAspectRatio', 'xMidYMax slice');
      el.classList.add('presenter');
      const q = (s) => el.querySelector(s);
      this.inner = q('.p-inner'); this.teeth = q('.p-teeth'); this.tongue = q('.p-tongue');
      this.lower = q('.p-lower'); this.upper = q('.p-upper');
      this.head = q('.p-head'); this.body = q('.p-body');
      this.eyes = [...el.querySelectorAll('.p-eye')];
      this.irises = [...el.querySelectorAll('.p-iris')];
      this.brows = [...el.querySelectorAll('.p-brow')];
      this.mouth = q('.p-mouth'); this.clip = q('.p-clip');
      this.open = 0; this.wide = 1; this.speaking = false; this.rate = 1;
      this.tl = null; this.onChar = null; this.lastCi = -1;
      this.speedK = parseFloat(localStorage.getItem('presenter-speedk') || '1') || 1;
      this.blinkT = 0; this.nextBlink = performance.now() + 2000; this.alive = true;
      this.gaze = { x: 0, y: 0, tx: 0, ty: 0, next: 0 };
      this.frame = this.frame.bind(this);
      requestAnimationFrame(this.frame);
    }
    destroy() { this.alive = false; }
    setSpeaking(on) { this.speaking = on; if (!on) this.tl = null; }

    /* ------------------------------------------------------------------
       Lip-sync. Each sentence is turned into a timeline of mouth shapes
       (visemes), one per letter, so the mouth follows the written words.
       The timeline starts when the voice starts (start()), re-anchors on
       every spoken word reported by the voice (boundary()), and learns the
       voice's real speed so it stays in step even for voices that give no
       word events.
       ------------------------------------------------------------------ */
    speak(text, wpm) {
      const segs = buildVisemes(text);
      const units = segs.length ? segs[segs.length - 1].u1 : 1;
      const words = (text.match(/\S+/g) || []).length || 1;
      const ms = (words / ((wpm || 140) * this.rate)) * 60000;            // expected duration
      this.tl = { text, segs, units, msPU: ms / units, t0: 0, u0: 0, started: false, bounds: 0, lastB: null, cap: Infinity };
      this.speaking = true;
    }
    start() { const tl = this.tl; if (!tl) return; tl.started = true; tl.t0 = performance.now(); tl.u0 = 0; tl.startT = tl.t0; }
    boundary(ci) {
      const tl = this.tl; if (!tl) return;
      const now = performance.now(); if (!tl.started) this.start();
      const u = unitAt(tl.segs, ci);
      if (tl.lastB && ci > tl.lastB.ci) {                                  // learn the real speed
        const du = u - tl.lastB.u, dt = now - tl.lastB.t;
        if (du > 0.5 && dt > 40) { const k = Math.min(2, Math.max(0.5, dt / (du * tl.msPU * this.speedK))); this.learn(k, 0.15); }
      }
      tl.lastB = { ci, u, t: now }; tl.bounds++;
      tl.t0 = now; tl.u0 = u;
      tl.cap = unitAt(tl.segs, nextWordStart(tl.text, ci));                // wait here for the next word
    }
    end() {
      const tl = this.tl;
      if (tl && tl.started && !tl.bounds) {                               // no word events: learn from total time
        const dt = performance.now() - tl.startT, exp = tl.units * tl.msPU * this.speedK;
        if (dt > 400) this.learn(Math.min(2, Math.max(0.5, dt / exp)), 0.5);
      }
      this.tl = null;
    }
    learn(k, a) { this.speedK = Math.min(2.5, Math.max(0.4, this.speedK * (1 - a + a * k))); try { localStorage.setItem('presenter-speedk', this.speedK.toFixed(3)); } catch (e) { } }
    /** Compatibility: a spoken word without a character index. */
    word() { }
    /** Current position in the sentence as a character index (or -1). */
    charPos() { return this.lastCi; }

    frame(t) {
      if (!this.alive) return;
      // ---- mouth target from the viseme timeline
      let tgO = 0, tgW = 1, teeth = 0, tongue = 0, snap = false;
      const tl = this.tl;
      if (tl && tl.started) {
        let u = tl.u0 + (t - tl.t0) / (tl.msPU * this.speedK);
        if (u > tl.cap) u = tl.cap;
        if (u > tl.units) u = tl.units;
        const s = segAt(tl.segs, u);
        if (s) {
          const k = (u - s.u0) / Math.max(0.0001, s.u1 - s.u0);
          const v = s.v; tgO = v.o * (0.75 + 0.25 * Math.sin(Math.min(1, k) * Math.PI)); tgW = v.w; teeth = v.t; tongue = v.g; snap = v.o === 0;
          if (s.i !== this.lastCi) { this.lastCi = s.i; this.onChar && this.onChar(s.i); }
        }
      }
      const f = snap ? 0.6 : 0.42;
      this.open += (tgO - this.open) * f; this.wide += (tgW - this.wide) * 0.35;
      const o = this.open, w = this.wide;
      this.mouth.setAttribute('transform', `translate(200 267) scale(${w.toFixed(3)} 1) translate(-200 -267)`);
      const ry = 1.2 + o * 12.5 + (teeth ? 1.6 : 0);
      this.inner.setAttribute('ry', ry.toFixed(2));
      this.inner.setAttribute('cy', (266.8 + o * 5).toFixed(2));
      this.inner.setAttribute('rx', (17 - o * 1.5).toFixed(2));
      this.clip.setAttribute('cy', (266.8 + o * 5).toFixed(2)); this.clip.setAttribute('ry', (ry + 0.5).toFixed(2));
      this.lower.setAttribute('transform', `translate(0 ${(o * 13 + (teeth && o < 0.2 ? 1.4 : 0)).toFixed(2)})`);
      this.upper.setAttribute('transform', `translate(0 ${(-o * 1.6).toFixed(2)})`);
      this.teeth.setAttribute('y', (265.6 - o * 1.6).toFixed(2)); this.teeth.setAttribute('height', (3.4 + o * 2.4).toFixed(2));
      this.teeth.setAttribute('opacity', o > 0.3 || (teeth && o > 0.05) ? 0.97 : 0);
      this.tongue.setAttribute('opacity', (o > 0.55 || (tongue && o > 0.15)) ? 0.9 : 0); this.tongue.setAttribute('cy', (279 + o * 6 - (tongue ? 4 : 0)).toFixed(2));

      // ---- blink
      if (t > this.nextBlink) { this.blinkT = t; this.nextBlink = t + 2600 + Math.random() * 3200; }
      const bk = (t - this.blinkT) / 160;
      const lid = bk >= 0 && bk <= 1 ? Math.sin(bk * Math.PI) : 0;
      this.eyes.forEach((e) => e.setAttribute('transform', `translate(0 192) scale(1 ${(1 - lid * 0.92).toFixed(3)}) translate(0 -192)`));
      // ---- gaze
      if (t > this.gaze.next) { this.gaze.tx = (Math.random() - 0.5) * 4; this.gaze.ty = (Math.random() - 0.5) * 2; this.gaze.next = t + 1500 + Math.random() * 2500; if (this.speaking && Math.random() < .6) { this.gaze.tx = 0; this.gaze.ty = 0; } }
      this.gaze.x += (this.gaze.tx - this.gaze.x) * 0.1; this.gaze.y += (this.gaze.ty - this.gaze.y) * 0.1;
      this.irises.forEach((ir) => ir.setAttribute('transform', `translate(${this.gaze.x.toFixed(2)} ${this.gaze.y.toFixed(2)})`));
      // ---- head & body motion
      const sp = this.speaking ? 1 : 0.35;
      const rot = Math.sin(t / 1100) * 1.6 * sp + Math.sin(t / 470) * 0.5 * sp;
      const ty = Math.sin(t / 760) * 1.6 * sp + o * 1.2;
      this.head.setAttribute('transform', `rotate(${rot.toFixed(2)} 200 300) translate(0 ${ty.toFixed(2)})`);
      const br = Math.sin(t / 1400) * 0.006;
      this.body.setAttribute('transform', `translate(200 500) scale(${1 + br} ${1 + br * 1.5}) translate(-200 -500)`);
      const lift = this.speaking ? Math.max(0, Math.sin(t / 900)) * 2.5 : 0;
      this.brows.forEach((b) => b.setAttribute('transform', `translate(0 ${(-lift).toFixed(2)})`));
      requestAnimationFrame(this.frame);
    }
  }
  window.Presenter = Presenter;
})();
