/* =====================================================================
   Presenter avatar ("Baraka") — an animated, lip-synced 3D-style SVG presenter.
   Used whenever no recorded human-avatar video clip exists for a slide.
   Exposes window.Presenter
   ===================================================================== */
(function () {
  const SVG = `
<svg viewBox="0 70 400 910" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Course presenter Baraka">
  <defs>
    <clipPath id="pMouthClip"><ellipse class="p-clip" cx="200" cy="268" rx="20" ry="12"/></clipPath>
    <!-- soft 3D shading -->
    <radialGradient id="gSkin" cx="0.4" cy="0.34" r="0.75">
      <stop offset="0" stop-color="#9a6141"/><stop offset="0.55" stop-color="#7a4a2e"/><stop offset="1" stop-color="#4e2c19"/>
    </radialGradient>
    <radialGradient id="gSkin2" cx="0.4" cy="0.3" r="0.8">
      <stop offset="0" stop-color="#8f5a3b"/><stop offset="1" stop-color="#55311c"/>
    </radialGradient>
    <linearGradient id="gNeck" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4a2918"/><stop offset="0.55" stop-color="#6e4129"/><stop offset="1" stop-color="#7a4a2e"/>
    </linearGradient>
    <radialGradient id="gHair" cx="0.42" cy="0.28" r="0.8">
      <stop offset="0" stop-color="#3b302c"/><stop offset="0.45" stop-color="#1b1513"/><stop offset="1" stop-color="#0b0807"/>
    </radialGradient>
    <linearGradient id="gBeard" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1a110c" stop-opacity="0"/><stop offset="0.4" stop-color="#1a110c" stop-opacity=".32"/><stop offset="1" stop-color="#120b08" stop-opacity=".6"/>
    </linearGradient>
    <radialGradient id="gSclera" cx="0.45" cy="0.4" r="0.7">
      <stop offset="0" stop-color="#ffffff"/><stop offset="0.8" stop-color="#eef0f3"/><stop offset="1" stop-color="#cfd3da"/>
    </radialGradient>
    <radialGradient id="gIris" cx="0.45" cy="0.4" r="0.65">
      <stop offset="0" stop-color="#8a5a32"/><stop offset="0.6" stop-color="#5a3519"/><stop offset="1" stop-color="#2a170a"/>
    </radialGradient>
    <linearGradient id="gShirt" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#1b3a9e"/><stop offset="0.35" stop-color="#2f5fd8"/><stop offset="0.6" stop-color="#2652c4"/><stop offset="1" stop-color="#152f82"/>
    </linearGradient>
    <linearGradient id="gSleeve" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#16328c"/><stop offset="0.5" stop-color="#2a58cf"/><stop offset="1" stop-color="#1a3a9c"/>
    </linearGradient>
    <linearGradient id="gPants" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#cfd5de"/><stop offset="0.3" stop-color="#f7f8fa"/><stop offset="0.55" stop-color="#eceff3"/><stop offset="0.75" stop-color="#f8f9fb"/><stop offset="1" stop-color="#c9d0da"/>
    </linearGradient>
    <linearGradient id="gBook" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3a3f4b"/><stop offset="0.5" stop-color="#1d2129"/><stop offset="1" stop-color="#0d0f14"/>
    </linearGradient>
    <linearGradient id="gShoe" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5a3a24"/><stop offset="1" stop-color="#2b1a0f"/>
    </linearGradient>
    <radialGradient id="gShadow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#1e293b" stop-opacity=".35"/><stop offset="1" stop-color="#1e293b" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="gLens" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity=".35"/><stop offset="0.45" stop-color="#ffffff" stop-opacity=".04"/><stop offset="1" stop-color="#ffffff" stop-opacity=".12"/>
    </linearGradient>
  </defs>

  <!-- floor shadow -->
  <ellipse cx="200" cy="962" rx="120" ry="16" fill="url(#gShadow)"/>

  <!-- legs (static) -->
  <g class="p-legs">
    <path d="M136 590 L264 590 L268 700 L252 930 L206 930 L201 690 L199 690 L194 930 L148 930 L132 700 Z" fill="url(#gPants)"/>
    <path d="M200 640 L200 930" stroke="#b9c1cc" stroke-width="2" opacity=".7"/>
    <path d="M170 700 Q172 820 168 928 M232 700 Q229 820 232 928" stroke="#d7dce3" stroke-width="2" fill="none" opacity=".8"/>
    <!-- shoes -->
    <path d="M146 924 L196 924 Q200 940 197 952 L130 952 Q126 936 146 924 Z" fill="url(#gShoe)"/>
    <path d="M204 924 L254 924 Q274 936 270 952 L203 952 Q200 940 204 924 Z" fill="url(#gShoe)"/>
    <path d="M136 946 L194 946 M206 946 L266 946" stroke="#1a0f08" stroke-width="5" stroke-linecap="round"/>
    <path d="M150 930 Q160 927 172 929 M226 929 Q238 927 250 930" stroke="#8a6448" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/>
  </g>

  <!-- upper body (breathes) -->
  <g class="p-body">
    <!-- neck -->
    <path d="M176 280 L174 350 Q200 366 226 350 L224 280 Z" fill="url(#gNeck)"/>
    <!-- torso -->
    <path d="M118 372 Q122 346 160 336 L184 330 L200 352 L216 330 L240 336 Q278 346 282 372 L276 600 Q200 612 124 600 Z" fill="url(#gShirt)"/>
    <!-- shirt shading and placket -->
    <path d="M200 352 L200 598" stroke="#173a9b" stroke-width="3"/>
    <circle cx="206" cy="384" r="3" fill="#e5e7eb"/><circle cx="206" cy="560" r="3" fill="#e5e7eb"/>
    <path d="M124 600 Q200 612 276 600 L276 588 Q200 600 124 588 Z" fill="#0f246a" opacity=".35"/>
    <!-- belt -->
    <path d="M128 586 Q200 598 272 586 L272 604 Q200 616 128 604 Z" fill="#3b2416"/>
    <rect x="190" y="590" width="20" height="16" rx="3" fill="#c9a24a" stroke="#7a5a1c" stroke-width="1.5"/>
    <!-- collar -->
    <path d="M184 330 L200 352 L178 374 L166 338 Z" fill="#2a56cc" stroke="#163890" stroke-width="2" stroke-linejoin="round"/>
    <path d="M216 330 L200 352 L222 374 L234 338 Z" fill="#2a56cc" stroke="#163890" stroke-width="2" stroke-linejoin="round"/>
    <path d="M186 334 L200 352 L214 334 Q200 346 186 334 Z" fill="#5a331f"/>

    <!-- left arm (viewer's left), upper part -->
    <path d="M120 374 Q100 400 104 470 Q106 500 120 516 L150 506 Q138 470 144 410 Z" fill="url(#gSleeve)"/>
    <!-- right arm (viewer's right), upper part -->
    <path d="M280 374 Q300 400 296 470 Q294 500 280 516 L250 506 Q262 470 256 410 Z" fill="url(#gSleeve)"/>

    <!-- book held against the chest -->
    <g transform="rotate(-8 205 470)">
      <rect x="152" y="392" width="112" height="150" rx="8" fill="url(#gBook)"/>
      <rect x="258" y="398" width="10" height="138" rx="3" fill="#e8e1cf"/>
      <path d="M260 404 L260 530 M264 404 L264 530" stroke="#c9bfa6" stroke-width="1"/>
      <rect x="152" y="392" width="14" height="150" rx="6" fill="#0a0c10" opacity=".55"/>
      <path d="M176 410 L246 410" stroke="#ffffff" stroke-opacity=".18" stroke-width="3" stroke-linecap="round"/>
      <path d="M172 400 Q210 394 252 400" stroke="#ffffff" stroke-opacity=".22" stroke-width="2" fill="none"/>
    </g>

    <!-- forearm holding the book (stays) -->
    <path d="M118 500 Q132 528 176 520 L214 504 L218 478 L170 486 Q146 492 148 500 Z" fill="url(#gSleeve)"/>
    <path d="M206 478 L222 474 L224 506 L208 510 Z" fill="#1a3a9c"/>
    <path d="M220 470 Q240 462 252 470 Q262 476 258 486 Q256 494 244 496 L222 502 Z" fill="url(#gSkin2)"/>
    <path d="M232 470 Q244 466 252 474 M234 480 Q246 476 256 482 M232 490 Q244 488 252 492" stroke="#3e2213" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>
    <!-- gesturing forearm: rotates at the elbow -->
    <g class="p-farm">
      <circle cx="268" cy="506" r="15" fill="#1f45b0"/>
      <path d="M282 504 Q270 530 236 518 L206 508 L214 486 L246 494 Q262 498 252 496 Z" fill="url(#gSleeve)"/>
      <path d="M214 486 L200 482 L196 512 L210 512 Z" fill="#1a3a9c"/>
      <g class="p-hand-hold">
        <path d="M198 486 Q182 480 170 488 Q162 496 168 506 Q174 514 186 512 L200 508 Z" fill="url(#gSkin2)"/>
        <path d="M186 486 Q176 486 170 494 M188 496 Q178 496 172 503" stroke="#3e2213" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>
      </g>
      <!-- open palm, drawn upright for a 78 degree raise -->
      <g class="p-hand-open" opacity="0"><g transform="rotate(-90 203 497) translate(203 497) scale(1.3) translate(-203 -497)">
        <rect x="191" y="446" width="6" height="32" rx="3" fill="#8a5538" stroke="#4a2816" stroke-width=".8"/>
        <rect x="198" y="440" width="6" height="38" rx="3" fill="#8f593a" stroke="#4a2816" stroke-width=".8"/>
        <rect x="205" y="442" width="6" height="36" rx="3" fill="#8a5538" stroke="#4a2816" stroke-width=".8"/>
        <rect x="212" y="450" width="5.5" height="28" rx="2.8" fill="#83502f" stroke="#4a2816" stroke-width=".8"/>
        <path d="M190 474 Q197 466 204 468 Q212 466 218 473 Q219 488 212 497 L196 497 Q189 488 190 474 Z" fill="url(#gSkin2)"/>
        <path d="M192 486 Q181 478 178 466 Q177 461 182 462 Q187 468 196 474 Z" fill="#8a5538"/>
        <path d="M196 480 Q204 484 212 478 M198 488 Q205 490 211 487" stroke="#3e2213" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".6"/>
        <path d="M193 448 Q194 445 196 448 M200 442 Q201 439 203 442 M207 444 Q208 441 210 444" stroke="#d9a58a" stroke-width="1.2" fill="none" opacity=".6"/>
      </g></g>
      <rect x="200" y="480" width="9" height="26" rx="3" fill="#2b2b2b"/>
    </g>
  </g>

  <!-- head (turns and nods); drawn in its own coordinates, scaled around the neck -->
  <g class="p-head"><g transform="translate(200 300) scale(0.86) translate(-200 -300)">
    <!-- ears -->
    <ellipse cx="98" cy="208" rx="15" ry="24" fill="#6e4129"/><ellipse cx="100" cy="208" rx="8" ry="14" fill="#4f2c19"/>
    <ellipse cx="302" cy="208" rx="15" ry="24" fill="#6e4129"/><ellipse cx="300" cy="208" rx="8" ry="14" fill="#4f2c19"/>
    <!-- face -->
    <path d="M200 84 C264 84 302 128 302 194 C302 252 282 292 242 307 C228 313 214 316 200 316 C186 316 172 313 158 307 C118 292 98 252 98 194 C98 128 136 84 200 84 Z" fill="url(#gSkin)"/>
    <!-- soft highlights for a 3D look -->
    <ellipse cx="160" cy="140" rx="34" ry="18" fill="#ffffff" opacity=".07"/>
    <ellipse cx="200" cy="232" rx="9" ry="14" fill="#ffffff" opacity=".06"/>
    <ellipse cx="140" cy="250" rx="20" ry="13" fill="#b5654a" opacity=".13"/>
    <ellipse cx="260" cy="250" rx="20" ry="13" fill="#b5654a" opacity=".13"/>
    <!-- short beard and jaw shading -->
    <path d="M106 236 C112 284 150 312 200 314 C250 312 288 284 294 236 C290 270 270 296 238 300 C226 286 214 282 200 284 C186 282 174 286 162 300 C130 296 110 270 106 236 Z" fill="url(#gBeard)"/>
    <!-- hair: short, rounded with soft sheen -->
    <path d="M98 196 C88 112 140 60 202 60 C266 60 314 110 302 196 C298 166 288 140 272 126 C252 112 226 116 202 114 C178 116 150 110 130 126 C112 140 102 166 98 196 Z" fill="url(#gHair)"/>
    <path d="M128 92 Q170 68 222 72" stroke="#5a4a44" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/>
    <g fill="#2a211e" opacity=".8">
      <circle cx="150" cy="86" r="5"/><circle cx="172" cy="76" r="5"/><circle cx="196" cy="72" r="5"/><circle cx="220" cy="74" r="5"/><circle cx="244" cy="82" r="5"/><circle cx="264" cy="94" r="5"/><circle cx="136" cy="100" r="5"/>
    </g>
    <!-- eyebrows -->
    <path class="p-brow" d="M130 160 Q156 144 184 154 Q186 162 180 162 Q156 156 134 168 Z" fill="#120b08"/>
    <path class="p-brow" d="M270 160 Q244 144 216 154 Q214 162 220 162 Q244 156 266 168 Z" fill="#120b08"/>
    <!-- eyes (blink scales these groups around y=192) -->
    <g class="p-eye">
      <ellipse cx="160" cy="194" rx="22" ry="24" fill="url(#gSclera)"/>
      <g class="p-iris"><circle cx="162" cy="196" r="14" fill="url(#gIris)"/><circle cx="162" cy="196" r="7" fill="#120804"/><circle cx="167" cy="190" r="4.2" fill="#fff"/><circle cx="157" cy="202" r="1.8" fill="#fff" opacity=".8"/></g>
      <path d="M137 190 Q160 164 184 188" stroke="#120b08" stroke-width="5" fill="none" stroke-linecap="round"/>
    </g>
    <g class="p-eye">
      <ellipse cx="240" cy="194" rx="22" ry="24" fill="url(#gSclera)"/>
      <g class="p-iris"><circle cx="238" cy="196" r="14" fill="url(#gIris)"/><circle cx="238" cy="196" r="7" fill="#120804"/><circle cx="243" cy="190" r="4.2" fill="#fff"/><circle cx="233" cy="202" r="1.8" fill="#fff" opacity=".8"/></g>
      <path d="M216 188 Q240 164 263 190" stroke="#120b08" stroke-width="5" fill="none" stroke-linecap="round"/>
    </g>
    <!-- nose -->
    <path d="M200 206 Q193 228 188 238 Q192 248 200 248 Q208 248 212 238 Q207 228 200 206 Z" fill="#5c3420" opacity=".45"/>
    <ellipse cx="198" cy="236" rx="6" ry="4" fill="#ffffff" opacity=".08"/>
    <path d="M186 240 Q190 248 196 246 M214 240 Q210 248 204 246" stroke="#3a1f10" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <!-- glasses -->
    <g fill="url(#gLens)" stroke="#121212" stroke-width="5">
      <rect x="126" y="164" width="68" height="60" rx="26"/>
      <rect x="206" y="164" width="68" height="60" rx="26"/>
    </g>
    <path d="M194 186 Q200 180 206 186" stroke="#121212" stroke-width="4.5" fill="none"/>
    <path d="M126 184 L102 180 M274 184 L298 180" stroke="#121212" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M138 174 Q146 168 156 168" stroke="#fff" stroke-width="3" opacity=".55" fill="none" stroke-linecap="round"/>
    <path d="M218 174 Q226 168 236 168" stroke="#fff" stroke-width="3" opacity=".55" fill="none" stroke-linecap="round"/>
    <!-- moustache (trim) -->
    <path d="M176 258 Q188 248 200 252 Q212 248 224 258 Q212 255 200 256 Q188 255 176 258 Z" fill="#140c08" opacity=".9"/>
    <!-- smile corners -->
    <path d="M172 262 Q168 268 172 274 M228 262 Q232 268 228 274" stroke="#3a1f10" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/>
    <!-- mouth -->
    <g class="p-mouth">
      <ellipse class="p-inner" cx="200" cy="267" rx="18" ry="1" fill="#2a0c0c"/>
      <g clip-path="url(#pMouthClip)">
        <rect class="p-teeth" x="183" y="261" width="34" height="6" rx="2" fill="#f7f7f5" opacity="0"/>
        <ellipse class="p-tongue" cx="200" cy="281" rx="11" ry="5" fill="#b0505a" opacity="0"/>
      </g>
      <path class="p-upper" d="M176 265 Q188 256 200 260 Q212 256 224 265 Q200 269 176 265 Z" fill="#5a2a20"/>
      <g class="p-lower">
        <path d="M177 266 Q200 286 223 266 Q200 271 177 266 Z" fill="#7a3a2e"/>
        <path d="M193 274 Q201 277 209 274" stroke="#b07a6a" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>
      </g>
    </g>
  </g></g>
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
      // framing: full body in tall spaces, head and shoulders in wide ones
      const svg = el.querySelector('svg');
      const frameTo = () => {
        const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
        if (r.height / r.width >= 1.45) { svg.setAttribute('viewBox', '0 62 400 990'); svg.setAttribute('preserveAspectRatio', 'xMidYMin meet'); }
        else { svg.setAttribute('viewBox', '40 66 320 ' + Math.round(Math.max(420, Math.min(560, 320 * r.height / r.width)))); svg.setAttribute('preserveAspectRatio', 'xMidYMin meet'); }
      };
      frameTo(); if (window.ResizeObserver) { this.ro = new ResizeObserver(frameTo); this.ro.observe(el); }
      el.classList.add('presenter');
      const q = (s) => el.querySelector(s);
      this.inner = q('.p-inner'); this.teeth = q('.p-teeth'); this.tongue = q('.p-tongue');
      this.lower = q('.p-lower'); this.upper = q('.p-upper');
      this.head = q('.p-head'); this.body = q('.p-body');
      this.eyes = [...el.querySelectorAll('.p-eye')];
      this.irises = [...el.querySelectorAll('.p-iris')];
      this.brows = [...el.querySelectorAll('.p-brow')];
      this.mouth = q('.p-mouth'); this.clip = q('.p-clip');
      this.farm = q('.p-farm'); this.handHold = q('.p-hand-hold'); this.handOpen = q('.p-hand-open');
      this.gest = { a: 0, target: 0, until: 0, next: 0 };
      this.open = 0; this.wide = 1; this.speaking = false; this.rate = 1;
      this.tl = null; this.onChar = null; this.lastCi = -1;
      this.speedK = parseFloat(localStorage.getItem('presenter-speedk') || '1') || 1;
      this.blinkT = 0; this.nextBlink = performance.now() + 2000; this.alive = true;
      this.gaze = { x: 0, y: 0, tx: 0, ty: 0, next: 0 };
      this.frame = this.frame.bind(this);
      requestAnimationFrame(this.frame);
    }
    destroy() { this.alive = false; if (this.ro) this.ro.disconnect(); }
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
      // ---- hand gestures while speaking: raise an open palm, beat with the speech, return to the book
      if (this.farm) {
        const g = this.gest;
        if (this.speaking) {
          if (!g.next) g.next = t + 500 + Math.random() * 700;
          if (g.target === 0 && t > g.next) { g.target = 80 + Math.random() * 25; g.until = t + 1300 + Math.random() * 1700; }
          else if (g.target && t > g.until) { g.target = 0; g.next = t + 1400 + Math.random() * 2600; }
        } else { g.target = 0; g.next = 0; }
        g.a += (g.target - g.a) * (g.target ? 0.075 : 0.06);
        const beat = g.a > 20 ? o * 7 + Math.sin(t / 190) * 2.2 : 0;
        const ang = g.a - beat;
        this.farm.setAttribute('transform', `rotate(${ang.toFixed(2)} 268 506)`);
        const k = Math.min(1, Math.max(0, (g.a - 22) / 18));
        this.handHold.setAttribute('opacity', (1 - k).toFixed(2)); this.handOpen.setAttribute('opacity', k.toFixed(2));
      }
      // breathing: the chest rises around the waist and the head rides on it
      const br = Math.sin(t / 1400) * 0.006;
      this.body.setAttribute('transform', `translate(200 600) scale(${1 + br} ${1 + br * 1.5}) translate(-200 -600)`);
      const lift0 = -300 * br * 1.5;
      this.head.setAttribute('transform', `translate(0 ${lift0.toFixed(2)}) rotate(${rot.toFixed(2)} 200 300) translate(0 ${ty.toFixed(2)})`);
      const lift = this.speaking ? Math.max(0, Math.sin(t / 900)) * 2.5 : 0;
      this.brows.forEach((b) => b.setAttribute('transform', `translate(0 ${(-lift).toFixed(2)})`));
      requestAnimationFrame(this.frame);
    }
  }
  window.Presenter = Presenter;
})();
