/* =====================================================================
   Presenter avatar ("Amara") — an animated, lip-synced SVG presenter.
   Used whenever no recorded human-avatar video clip exists for a slide.
   Exposes window.Presenter
   ===================================================================== */
(function () {
  const SVG = `
<svg viewBox="0 0 400 500" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Course presenter Amara">
  <style>
    .ink{stroke:#160c07;stroke-width:3.2;stroke-linejoin:round;stroke-linecap:round}
    .ink2{stroke:#160c07;stroke-width:2;stroke-linejoin:round;stroke-linecap:round;fill:none}
    .nss{vector-effect:non-scaling-stroke}
  </style>
  <defs>
    <clipPath id="pMouthClip"><ellipse cx="200" cy="268" rx="20" ry="12"/></clipPath>
  </defs>

  <g class="p-body"><g transform="translate(200 -121) scale(1.08 1.242) translate(-200 0)">
    <!-- neck with hard cel shadow under the jaw -->
    <path class="ink nss" d="M176 286 L174 374 Q200 394 226 374 L224 286 Z" fill="#6b3d22"/>
    <path d="M176 288 L224 288 L224 326 Q200 342 176 322 Z" fill="#45230f"/>
    <!-- blazer -->
    <path class="ink nss" d="M8 500 C16 418 88 382 200 376 C312 382 384 418 392 500 Z" fill="#26282f"/>
    <path d="M8 500 C14 440 50 408 96 394 L140 500 Z" fill="#17181d"/>
    <path d="M300 420 C340 432 372 456 386 500 L330 500 Z" fill="#33363f"/>
    <!-- white shirt and collar -->
    <path class="ink nss" d="M164 382 L200 470 L236 382 Q200 398 164 382 Z" fill="#ecebe5"/>
    <path d="M200 470 L190 446 L200 420 L210 446 Z" fill="#cfcec7"/>
    <path class="ink nss" d="M166 378 L200 404 L184 424 L158 392 Z" fill="#f7f6f1"/>
    <path class="ink nss" d="M234 378 L200 404 L216 424 L242 392 Z" fill="#f7f6f1"/>
    <!-- notched lapels -->
    <path class="ink nss" d="M156 382 L110 400 L134 438 L118 452 L174 500 L194 500 L158 420 Z" fill="#30333b"/>
    <path class="ink nss" d="M244 382 L290 400 L266 438 L282 452 L226 500 L206 500 L242 420 Z" fill="#30333b"/>
    <path class="ink2 nss" d="M62 470 Q72 440 98 424 M338 470 Q328 440 302 424 M120 470 L132 500 M276 476 L268 500"/>
    <circle class="ink nss" cx="200" cy="488" r="4" fill="#9aa0aa"/>
  </g></g>

  <g class="p-head">
    <!-- short hair (back) -->
    <ellipse class="ink" cx="200" cy="176" rx="90" ry="94" fill="#1c120d"/>
    <!-- ears + earrings -->
    <path class="ink" d="M126 198 C110 196 110 232 126 234 Z" fill="#5c321b"/>
    <path class="ink" d="M274 198 C290 196 290 232 274 234 Z" fill="#6b3d22"/>
    <path d="M123 234 L123 242" stroke="#cfd5dd" stroke-width="1.8"/><circle class="ink2" cx="123" cy="246" r="3.8" fill="#e8ecf2"/>
    <path d="M277 234 L277 242" stroke="#cfd5dd" stroke-width="1.8"/><circle class="ink2" cx="277" cy="246" r="3.8" fill="#e8ecf2"/>
    <!-- face: flat base + hard-edged cel shadow (light from the right) -->
    <path d="M125 188 C125 120 275 120 275 188 C275 258 246 304 200 308 C154 304 125 258 125 188 Z" fill="#6b3d22"/>
    <path d="M127 190 C127 252 154 298 198 307 C174 292 160 264 158 232 C156 210 150 198 142 186 Z" fill="#4a2614"/>
    <path d="M246 150 C262 170 266 196 262 226 C270 210 272 186 266 168 Z" fill="#8a5434"/>
    <path d="M232 238 C244 236 254 232 258 226 C256 242 248 252 236 254 Z" fill="#8a5434"/>
    <path class="ink" d="M125 188 C125 120 275 120 275 188 C275 258 246 304 200 308 C154 304 125 258 125 188 Z" fill="none"/>
    <!-- short side-swept fringe in chunky locks -->
    <path class="ink" d="M120 198 C108 118 160 80 206 82 C258 84 296 122 281 198 C277 170 270 150 258 138 C246 150 226 150 210 142 C200 152 186 150 178 128 C162 146 140 164 127 198 Z" fill="#1c120d"/>
    <path d="M178 128 C196 116 226 110 252 124 M188 102 C214 94 246 102 268 126 M150 118 C160 102 178 92 200 90 M226 92 C246 96 264 108 276 128" stroke="#5a3d2e" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M196 98 C214 94 232 98 246 108" stroke="#8a6650" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>
    <path class="ink2" d="M210 142 C214 128 228 118 240 116 M178 128 C172 116 174 104 184 96"/>
    <!-- brows -->
    <path class="p-brow" d="M146 168 Q164 155 187 163 L186 167 Q165 161 148 172 Z" fill="#0e0806" stroke="#0e0806" stroke-width="1.5" stroke-linejoin="round"/>
    <path class="p-brow" d="M213 163 Q236 155 254 168 L252 172 Q235 161 214 167 Z" fill="#0e0806" stroke="#0e0806" stroke-width="1.5" stroke-linejoin="round"/>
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
