/* =====================================================================
   Presenter avatar ("Amara") — an animated, lip-synced SVG presenter.
   Used whenever no recorded human-avatar video clip exists for a slide.
   Exposes window.Presenter
   ===================================================================== */
(function () {
  const SVG = `
<svg viewBox="0 0 400 500" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Course presenter Amara">
  <defs>
    <radialGradient id="pSkin" cx="46%" cy="38%" r="68%">
      <stop offset="0" stop-color="#7d4b2c"/><stop offset=".55" stop-color="#5f3720"/><stop offset="1" stop-color="#432513"/>
    </radialGradient>
    <linearGradient id="pNeck" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3c2011"/><stop offset=".35" stop-color="#55301b"/><stop offset="1" stop-color="#5f3720"/>
    </linearGradient>
    <linearGradient id="pBlazer" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2b2b31"/><stop offset="1" stop-color="#0c0c0f"/>
    </linearGradient>
    <linearGradient id="pLapel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#34343b"/><stop offset="1" stop-color="#141418"/>
    </linearGradient>
    <linearGradient id="pHair" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#231712"/><stop offset="1" stop-color="#070505"/>
    </linearGradient>
    <radialGradient id="pGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="pShade" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#1c0d05" stop-opacity=".45"/><stop offset="1" stop-color="#1c0d05" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="pMouthClip"><ellipse cx="200" cy="268" rx="20" ry="12"/></clipPath>
  </defs>

  <g class="p-body"><g transform="translate(200 -121) scale(1.08 1.242) translate(-200 0)">
    <!-- neck -->
    <path d="M177 288 L175 374 Q200 396 225 374 L223 288 Z" fill="url(#pNeck)"/>
    <ellipse cx="200" cy="300" rx="30" ry="14" fill="url(#pShade)"/>
    <!-- blazer -->
    <path d="M8 500 C16 418 88 382 200 376 C312 382 384 418 392 500 Z" fill="url(#pBlazer)"/>
    <!-- black round-neck top -->
    <path d="M154 382 Q200 414 246 382 L266 500 L134 500 Z" fill="#121215"/>
    <path d="M158 384 Q200 412 242 384" stroke="#26262c" stroke-width="3" fill="none"/>
    <!-- notched lapels -->
    <path d="M154 380 L108 400 L132 438 L116 452 L172 500 L192 500 L150 418 Z" fill="url(#pLapel)" stroke="#3a3a42" stroke-width="1.5"/>
    <path d="M246 380 L292 400 L268 438 L284 452 L228 500 L208 500 L250 418 Z" fill="url(#pLapel)" stroke="#3a3a42" stroke-width="1.5"/>
    <path d="M60 470 Q70 440 96 424" stroke="#2f2f36" stroke-width="2" fill="none"/>
    <path d="M340 470 Q330 440 304 424" stroke="#2f2f36" stroke-width="2" fill="none"/>
  </g></g>

  <g class="p-head">
    <!-- short hair (back) -->
    <ellipse cx="200" cy="176" rx="90" ry="94" fill="url(#pHair)"/>
    <!-- ears + earrings -->
    <ellipse cx="124" cy="214" rx="10" ry="19" fill="#4e2b17"/>
    <ellipse cx="276" cy="214" rx="10" ry="19" fill="#4e2b17"/>
    <path d="M123 232 L123 242" stroke="#cfd5dd" stroke-width="1.6"/><circle cx="123" cy="246" r="3.6" fill="#e6eaf0"/>
    <path d="M277 232 L277 242" stroke="#cfd5dd" stroke-width="1.6"/><circle cx="277" cy="246" r="3.6" fill="#e6eaf0"/>
    <!-- face -->
    <path d="M125 188 C125 120 275 120 275 188 C275 258 246 304 200 308 C154 304 125 258 125 188 Z" fill="url(#pSkin)"/>
    <path d="M128 214 C132 262 160 298 200 306 C168 292 146 262 140 222 Z" fill="#2a1408" opacity=".22"/>
    <path d="M272 214 C268 262 240 298 200 306 C232 292 254 262 260 222 Z" fill="#2a1408" opacity=".22"/>
    <ellipse cx="200" cy="150" rx="44" ry="20" fill="url(#pGlow)"/>
    <ellipse cx="160" cy="236" rx="20" ry="12" fill="url(#pGlow)"/>
    <ellipse cx="240" cy="236" rx="20" ry="12" fill="url(#pGlow)"/>
    <!-- short side-swept pixie fringe -->
    <path d="M120 198 C108 118 160 80 206 82 C258 84 296 122 281 198 C277 170 270 150 258 138 C236 150 204 148 178 128 C162 146 140 164 127 198 Z" fill="url(#pHair)"/>
    <path d="M178 128 C196 120 224 112 250 122 M190 104 C214 98 244 104 266 124 M150 120 C160 104 178 94 198 92" stroke="#3b2a22" stroke-width="2" fill="none" opacity=".55" stroke-linecap="round"/>
    <!-- brows -->
    <path class="p-brow" d="M147 170 Q164 158 186 165" stroke="#0e0806" stroke-width="4.2" stroke-linecap="round" fill="none"/>
    <path class="p-brow" d="M214 165 Q236 158 253 170" stroke="#0e0806" stroke-width="4.2" stroke-linecap="round" fill="none"/>
    <!-- eyelid creases -->
    <path d="M153 185 Q167 177 182 184" stroke="#2c170b" stroke-width="1.6" fill="none" opacity=".7"/>
    <path d="M218 184 Q233 177 247 185" stroke="#2c170b" stroke-width="1.6" fill="none" opacity=".7"/>
    <!-- eyes -->
    <g class="p-eye">
      <path d="M153 193 Q167 182 182 192 Q167 201 153 193 Z" fill="#f6f1ea"/>
      <g class="p-iris"><circle cx="167" cy="192" r="6.4" fill="#2a160b"/><circle cx="167" cy="192" r="3" fill="#060303"/><circle cx="169.4" cy="189.6" r="1.7" fill="#fff"/></g>
      <path d="M151 193 Q167 179 184 191" stroke="#070403" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M155 196 Q167 202 180 195" stroke="#2c170b" stroke-width="1" fill="none" opacity=".6"/>
    </g>
    <g class="p-eye">
      <path d="M218 192 Q233 182 247 193 Q233 201 218 192 Z" fill="#f6f1ea"/>
      <g class="p-iris"><circle cx="233" cy="192" r="6.4" fill="#2a160b"/><circle cx="233" cy="192" r="3" fill="#060303"/><circle cx="235.4" cy="189.6" r="1.7" fill="#fff"/></g>
      <path d="M216 191 Q233 179 249 193" stroke="#070403" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M220 195 Q233 202 245 196" stroke="#2c170b" stroke-width="1" fill="none" opacity=".6"/>
    </g>
    <!-- nose -->
    <path d="M200 196 Q196 222 185 234 Q189 243 200 243 Q211 243 215 234 Q204 222 200 196" fill="#3a1f0f" opacity=".32"/>
    <ellipse cx="200" cy="232" rx="7" ry="4" fill="url(#pGlow)"/>
    <ellipse cx="192" cy="238" rx="3.4" ry="2.2" fill="#22110a"/>
    <ellipse cx="208" cy="238" rx="3.4" ry="2.2" fill="#22110a"/>
    <path d="M184 234 Q182 241 189 242 M216 234 Q218 241 211 242" stroke="#2a150b" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <!-- mouth -->
    <g class="p-mouth">
      <ellipse class="p-inner" cx="200" cy="267" rx="18" ry="1" fill="#2a0c0c"/>
      <g clip-path="url(#pMouthClip)">
        <rect class="p-teeth" x="183" y="261" width="34" height="6" rx="2" fill="#f7f7f5" opacity="0"/>
        <ellipse class="p-tongue" cx="200" cy="281" rx="11" ry="5" fill="#a5484f" opacity="0"/>
      </g>
      <path class="p-upper" d="M175 265 Q187 253 200 258 Q213 253 225 265 Q200 270 175 265 Z" fill="#4f2420"/>
      <g class="p-lower">
        <path d="M176 266 Q200 289 224 266 Q200 272 176 266 Z" fill="#663029"/>
        <ellipse cx="200" cy="274" rx="8" ry="2.2" fill="#fff" opacity=".12"/>
      </g>
    </g>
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
