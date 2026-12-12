/* =====================================================================
   Presenter avatar ("Amara") — an animated, lip-synced SVG presenter.
   Used whenever no recorded human-avatar video clip exists for a slide.
   Exposes window.Presenter
   ===================================================================== */
(function () {
  const SVG = `
<svg viewBox="0 0 400 500" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Course presenter Amara">
  <defs>
    <radialGradient id="pSkin" cx="45%" cy="40%" r="65%">
      <stop offset="0" stop-color="#b07850"/><stop offset=".6" stop-color="#8f5c3b"/><stop offset="1" stop-color="#6e4329"/>
    </radialGradient>
    <linearGradient id="pNeck" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#6a4027"/><stop offset="1" stop-color="#875536"/>
    </linearGradient>
    <linearGradient id="pBlazer" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1f3f8f"/><stop offset="1" stop-color="#0e1f4f"/>
    </linearGradient>
    <linearGradient id="pHair" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2a1a14"/><stop offset="1" stop-color="#0d0807"/>
    </linearGradient>
    <radialGradient id="pBlush" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#c0504d" stop-opacity=".35"/><stop offset="1" stop-color="#c0504d" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="pMouthClip"><ellipse cx="200" cy="268" rx="19" ry="11"/></clipPath>
  </defs>

  <g class="p-body">
    <!-- torso -->
    <path d="M30 500 C40 412 105 382 200 374 C295 382 360 412 370 500 Z" fill="url(#pBlazer)"/>
    <path d="M200 374 L162 380 L200 470 L238 380 Z" fill="#f8fafc"/>
    <path d="M200 470 L150 384 L120 400 L170 500 Z" fill="#183477"/>
    <path d="M200 470 L250 384 L280 400 L230 500 Z" fill="#183477"/>
    <circle cx="200" cy="482" r="4" fill="#d4a017"/>
    <!-- badge -->
    <g transform="translate(262 430) rotate(-4)">
      <rect width="66" height="26" rx="5" fill="#fff"/>
      <rect width="66" height="7" rx="3" fill="#f97316"/>
      <text x="33" y="20" font-size="9" font-family="Inter,Arial" font-weight="700" text-anchor="middle" fill="#0b1f3a">AMARA</text>
    </g>
    <!-- neck -->
    <path d="M176 290 L176 372 Q200 392 224 372 L224 290 Z" fill="url(#pNeck)"/>
    <path d="M168 372 Q200 398 232 372" stroke="#d4a017" stroke-width="2" fill="none"/>
    <circle cx="200" cy="391" r="4" fill="#d4a017"/>
  </g>

  <g class="p-head">
    <!-- hair back + bun -->
    <ellipse cx="200" cy="178" rx="100" ry="104" fill="url(#pHair)"/>
    <circle cx="200" cy="70" r="44" fill="url(#pHair)"/>
    <path d="M160 74 Q200 52 240 74" stroke="#3b2a22" stroke-width="3" fill="none" opacity=".6"/>
    <!-- ears -->
    <ellipse cx="121" cy="214" rx="11" ry="20" fill="#7e4d31"/>
    <ellipse cx="279" cy="214" rx="11" ry="20" fill="#7e4d31"/>
    <!-- face -->
    <path d="M122 190 C122 118 278 118 278 190 C278 262 246 306 200 310 C154 306 122 262 122 190 Z" fill="url(#pSkin)"/>
    <ellipse cx="160" cy="238" rx="20" ry="13" fill="url(#pBlush)"/>
    <ellipse cx="240" cy="238" rx="20" ry="13" fill="url(#pBlush)"/>
    <!-- front hair -->
    <path d="M118 188 C112 108 168 84 206 86 C250 88 292 116 284 188 C276 146 250 124 214 118 C190 132 150 140 118 188 Z" fill="url(#pHair)"/>
    <path d="M214 118 C232 126 262 140 278 170" stroke="#3b2a22" stroke-width="2" fill="none" opacity=".5"/>
    <!-- brows -->
    <path class="p-brow" d="M148 170 Q166 160 186 166" stroke="#1a100c" stroke-width="5" stroke-linecap="round" fill="none"/>
    <path class="p-brow" d="M214 166 Q234 160 252 170" stroke="#1a100c" stroke-width="5" stroke-linecap="round" fill="none"/>
    <!-- eyes -->
    <g class="p-eye">
      <ellipse cx="167" cy="192" rx="14" ry="8" fill="#fbf7f2"/>
      <g class="p-iris"><circle cx="167" cy="192" r="6.5" fill="#3a2214"/><circle cx="167" cy="192" r="3" fill="#0b0605"/><circle cx="169.5" cy="189.5" r="1.8" fill="#fff"/></g>
      <path class="p-lid" d="M152 192 Q167 176 182 192 Q167 186 152 192 Z" fill="#8a5838"/>
      <path d="M152 192 Q167 181 182 191" stroke="#120a07" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    </g>
    <g class="p-eye">
      <ellipse cx="233" cy="192" rx="14" ry="8" fill="#fbf7f2"/>
      <g class="p-iris"><circle cx="233" cy="192" r="6.5" fill="#3a2214"/><circle cx="233" cy="192" r="3" fill="#0b0605"/><circle cx="235.5" cy="189.5" r="1.8" fill="#fff"/></g>
      <path class="p-lid" d="M218 192 Q233 176 248 192 Q233 186 218 192 Z" fill="#8a5838"/>
      <path d="M218 191 Q233 181 248 192" stroke="#120a07" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    </g>
    <!-- nose -->
    <path d="M200 198 Q197 224 189 236 Q200 243 211 236 Q203 224 200 198" fill="#7a4a2d" opacity=".55"/>
    <path d="M189 236 Q194 240 198 238 M202 238 Q206 240 211 236" stroke="#4f2e1b" stroke-width="2" fill="none" stroke-linecap="round"/>
    <!-- mouth -->
    <g class="p-mouth">
      <ellipse class="p-inner" cx="200" cy="267" rx="17" ry="1" fill="#3a1212"/>
      <g clip-path="url(#pMouthClip)">
        <rect class="p-teeth" x="184" y="261" width="32" height="6" rx="2" fill="#fafafa" opacity="0"/>
        <ellipse class="p-tongue" cx="200" cy="280" rx="11" ry="5" fill="#b4535a" opacity="0"/>
      </g>
      <path class="p-upper" d="M178 265 Q189 256 200 260 Q211 256 222 265 Q200 268 178 265 Z" fill="#7d3a3c"/>
      <path class="p-lower" d="M179 266 Q200 284 221 266 Q200 271 179 266 Z" fill="#94474a"/>
    </g>
    <!-- headset (ICT presenter) -->
    <path d="M112 206 C104 54 296 54 288 206" stroke="#2b2f3a" stroke-width="7" fill="none" stroke-linecap="round"/>
    <rect x="102" y="192" width="22" height="38" rx="9" fill="#2b2f3a"/>
    <rect x="276" y="192" width="22" height="38" rx="9" fill="#2b2f3a"/>
    <rect x="279" y="200" width="6" height="22" rx="3" fill="#f97316"/>
    <path d="M114 226 Q124 286 170 284" stroke="#2b2f3a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <ellipse cx="173" cy="284" rx="7" ry="5" fill="#1e2129"/>
  </g>
</svg>`;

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
      this.open = 0; this.speaking = false; this.pulses = []; this.lastWord = 0; this.rate = 1;
      this.blinkT = 0; this.nextBlink = performance.now() + 2000; this.alive = true;
      this.gaze = { x: 0, y: 0, tx: 0, ty: 0, next: 0 };
      this.frame = this.frame.bind(this);
      requestAnimationFrame(this.frame);
    }
    destroy() { this.alive = false; }
    setSpeaking(on) { this.speaking = on; if (!on) this.pulses = []; else this.lastWord = 0; this.speakStart = performance.now(); }
    /** Called on each spoken word (from speech boundary events). */
    word(text) {
      const now = performance.now();
      const syl = Math.max(1, Math.min(5, ((text || 'a').match(/[aeiouy]+/gi) || []).length));
      let t = Math.max(now, this.pulses.length ? this.pulses[this.pulses.length - 1].end : now);
      const d = 165 / this.rate;
      for (let i = 0; i < syl; i++) {
        this.pulses.push({ start: t, end: t + d, amp: 0.5 + Math.random() * 0.5 });
        t += d;
      }
      this.lastWord = now;
    }
    frame(t) {
      if (!this.alive) return;
      // ---- mouth target
      let target = 0;
      if (this.speaking) {
        while (this.pulses.length && this.pulses[0].end < t) this.pulses.shift();
        const p = this.pulses[0];
        if (p && p.start <= t) {
          const k = (t - p.start) / (p.end - p.start);
          target = Math.sin(k * Math.PI) * p.amp;
        } else if (!this.lastWord || t - this.lastWord > 700) {
          // procedural fallback when the voice gives no word events
          const a = Math.abs(Math.sin(t * 0.019 * this.rate)) * (0.55 + 0.45 * Math.sin(t * 0.0047));
          const gap = Math.sin(t * 0.0021) > 0.85 ? 0.1 : 1;
          target = Math.max(0, a) * gap;
        }
      }
      this.open += (target - this.open) * 0.38;
      const o = this.open;
      this.inner.setAttribute('ry', (1 + o * 9).toFixed(2));
      this.inner.setAttribute('cy', (266.5 + o * 3.5).toFixed(2));
      this.inner.setAttribute('rx', (17 - o * 2).toFixed(2));
      this.lower.setAttribute('transform', `translate(0 ${(o * 9).toFixed(2)})`);
      this.upper.setAttribute('transform', `translate(0 ${(-o * 1.2).toFixed(2)})`);
      this.teeth.setAttribute('opacity', o > 0.22 ? 0.95 : 0);
      this.tongue.setAttribute('opacity', o > 0.5 ? 0.9 : 0);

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
