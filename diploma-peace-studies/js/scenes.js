/* =====================================================================
   Scenes — animated "real-life" role-play clips shown inside slides.
   A scene slide has: setting, rep {name}, cust {name}, lines:[{who, text, action}]
   Lines appear in sync with the narration; each line can trigger an action
   (walk, nod, shake-hands, wave, point, think, happy, phone, sign, chart,
   product, laptop, money).
   ===================================================================== */
(function () {
  const W = 800, H = 400;

  const SETTINGS = {
    office: () => `
      <rect width="${W}" height="${H}" fill="#e8eef8"/>
      <rect y="300" width="${W}" height="100" fill="#c9b49a"/>
      <rect x="300" y="40" width="200" height="140" rx="6" fill="#bfdbfe" stroke="#fff" stroke-width="8"/>
      <path d="M300 110 H500 M400 40 V180" stroke="#fff" stroke-width="6"/>
      <rect x="60" y="60" width="90" height="60" rx="4" fill="#fde68a"/><rect x="70" y="72" width="70" height="6" fill="#f59e0b"/><rect x="70" y="86" width="50" height="6" fill="#f59e0b"/>
      <rect x="250" y="250" width="300" height="20" rx="4" fill="#7c5a3a"/><rect x="270" y="270" width="16" height="70" fill="#6b4a2e"/><rect x="514" y="270" width="16" height="70" fill="#6b4a2e"/>
      <rect x="380" y="222" width="60" height="28" rx="3" fill="#334155"/><rect x="405" y="250" width="10" height="4" fill="#334155"/>
      <circle cx="700" cy="250" r="30" fill="#22c55e"/><rect x="690" y="270" width="20" height="40" fill="#92400e"/>`,
    shop: () => `
      <rect width="${W}" height="${H}" fill="#fff7ed"/>
      <rect y="300" width="${W}" height="100" fill="#e7d3b5"/>
      ${[60, 140, 220].map(y => `<rect x="40" y="${y}" width="720" height="8" fill="#b45309"/>`).join('')}
      ${Array.from({ length: 18 }, (_, i) => `<rect x="${60 + (i % 9) * 80}" y="${i < 9 ? 22 : 102}" width="44" height="38" rx="4" fill="${['#f97316', '#3b82f6', '#22c55e', '#ec4899', '#8b5cf6', '#f59e0b'][i % 6]}"/>`).join('')}
      <rect x="300" y="240" width="200" height="70" rx="6" fill="#92400e"/><rect x="300" y="236" width="200" height="10" rx="4" fill="#78350f"/>
      <text x="400" y="282" font-size="18" font-family="Inter,Arial" font-weight="800" text-anchor="middle" fill="#fde68a">OPEN</text>`,
    phone: () => `
      <rect width="${W / 2}" height="${H}" fill="#e0e7ff"/><rect x="${W / 2}" width="${W / 2}" height="${H}" fill="#fce7f3"/>
      <rect y="310" width="${W}" height="90" fill="#cbd5e1"/>
      <line x1="${W / 2}" y1="0" x2="${W / 2}" y2="${H}" stroke="#fff" stroke-width="8"/>
      <text x="200" y="40" font-size="16" font-family="Inter,Arial" font-weight="700" text-anchor="middle" fill="#3730a3">SALES DESK</text>
      <text x="600" y="40" font-size="16" font-family="Inter,Arial" font-weight="700" text-anchor="middle" fill="#9d174d">CUSTOMER'S OFFICE</text>
      <rect x="110" y="262" width="200" height="16" rx="4" fill="#475569"/><rect x="170" y="226" width="70" height="36" rx="4" fill="#1e293b"/>
      <rect x="490" y="262" width="200" height="16" rx="4" fill="#9f1239"/>`,
    cafe: () => `
      <rect width="${W}" height="${H}" fill="#fef3c7"/>
      <rect y="300" width="${W}" height="100" fill="#a16207"/>
      ${[100, 300, 500, 700].map(x => `<circle cx="${x}" cy="40" r="14" fill="#fbbf24"/><line x1="${x}" y1="0" x2="${x}" y2="26" stroke="#78350f" stroke-width="3"/>`).join('')}
      <rect x="40" y="90" width="180" height="110" rx="10" fill="#fff" opacity=".7"/><text x="130" y="130" font-size="16" font-family="Inter" font-weight="800" text-anchor="middle" fill="#78350f">KAHAWA</text><text x="130" y="155" font-size="12" font-family="Inter" text-anchor="middle" fill="#92400e">Chai · Coffee · Mandazi</text>
      <ellipse cx="400" cy="262" rx="120" ry="16" fill="#78350f"/><rect x="392" y="262" width="16" height="70" fill="#78350f"/>
      <rect x="370" y="240" width="18" height="20" rx="3" fill="#fff"/><rect x="414" y="240" width="18" height="20" rx="3" fill="#fff"/>`,
    market: () => `
      <rect width="${W}" height="${H}" fill="#bae6fd"/>
      <circle cx="700" cy="60" r="34" fill="#fde047"/>
      <rect y="300" width="${W}" height="100" fill="#d6b88d"/>
      <path d="M260 120 L400 70 L540 120 Z" fill="#ef4444"/><path d="M260 120 L540 120 L540 130 L260 130 Z" fill="#b91c1c"/>
      <rect x="280" y="130" width="10" height="170" fill="#78350f"/><rect x="510" y="130" width="10" height="170" fill="#78350f"/>
      <rect x="290" y="230" width="220" height="60" fill="#a16207"/>
      ${[310, 350, 390, 430, 470].map((x, i) => `<circle cx="${x}" cy="222" r="14" fill="${['#f97316', '#22c55e', '#facc15', '#ef4444', '#84cc16'][i]}"/>`).join('')}`,
    online: () => `
      <rect width="${W}" height="${H}" fill="#0f172a"/>
      <rect x="30" y="30" width="360" height="300" rx="14" fill="#1e293b"/><rect x="410" y="30" width="360" height="300" rx="14" fill="#1e293b"/>
      <rect x="30" y="345" width="740" height="40" rx="10" fill="#1e293b"/>
      ${[330, 380, 430, 480].map((x, i) => `<circle cx="${x}" cy="365" r="12" fill="${i === 3 ? '#ef4444' : '#334155'}"/>`).join('')}
      <rect x="40" y="300" width="90" height="20" rx="5" fill="rgba(0,0,0,.5)"/><rect x="420" y="300" width="90" height="20" rx="5" fill="rgba(0,0,0,.5)"/>`,
  };

  function actor(o) {
    const skin = o.skin || '#8d5a3b', shirt = o.shirt || '#1e40af', pants = o.pants || '#1f2937', hair = o.hair || '#1a1110';
    const hairShape = o.female
      ? `<ellipse cx="0" cy="-196" rx="34" ry="32" fill="${hair}"/><circle cx="0" cy="-232" r="16" fill="${hair}"/>`
      : `<path d="M-28 -200 Q-28 -232 0 -232 Q28 -232 28 -200 Q14 -214 0 -212 Q-14 -214 -28 -200 Z" fill="${hair}"/>`;
    const lower = o.female
      ? `<path d="M-30 -90 L30 -90 L38 -20 L-38 -20 Z" fill="${pants}"/><rect x="-22" y="-22" width="12" height="22" fill="${skin}"/><rect x="10" y="-22" width="12" height="22" fill="${skin}"/>`
      : `<rect x="-26" y="-92" width="22" height="92" rx="6" fill="${pants}"/><rect x="4" y="-92" width="22" height="92" rx="6" fill="${pants}"/>`;
    return `
      <g class="actor" data-who="${o.who}">
        <ellipse cx="0" cy="2" rx="46" ry="7" fill="rgba(0,0,0,.15)"/>
        ${lower}
        <rect x="-30" y="2" width="26" height="8" rx="4" fill="#111"/><rect x="4" y="2" width="26" height="8" rx="4" fill="#111"/>
        <rect class="arm back" x="-44" y="-158" width="16" height="72" rx="8" fill="${shirt}" />
        <path d="M-34 -96 L-38 -150 Q-38 -168 -18 -170 L18 -170 Q38 -168 38 -150 L34 -96 Z" fill="${shirt}"/>
        <path d="M-10 -170 L0 -150 L10 -170 Z" fill="#fff"/>
        <rect x="-8" y="-182" width="16" height="16" fill="${skin}"/>
        <g class="head">
          ${hairShape}
          <ellipse cx="0" cy="-200" rx="26" ry="29" fill="${skin}"/>
          <path d="M-26 -206 Q-24 -232 0 -232 Q24 -232 26 -206 Q14 -222 0 -220 Q-14 -222 -26 -206 Z" fill="${hair}"/>
          <circle cx="-9" cy="-202" r="3" fill="#111"/><circle cx="9" cy="-202" r="3" fill="#111"/>
          <path d="M-9 -186 Q0 -179 9 -186" stroke="#5b2121" stroke-width="3" fill="none" stroke-linecap="round"/>
          ${o.glasses ? '<circle cx="-9" cy="-202" r="8" fill="none" stroke="#111" stroke-width="2"/><circle cx="9" cy="-202" r="8" fill="none" stroke="#111" stroke-width="2"/><line x1="-1" y1="-202" x2="1" y2="-202" stroke="#111" stroke-width="2"/>' : ''}
        </g>
        <g class="arm front"><rect x="28" y="-160" width="16" height="74" rx="8" fill="${shirt}"/><circle cx="36" cy="-84" r="9" fill="${skin}"/></g>
        ${o.badge ? `<rect x="12" y="-150" width="18" height="12" rx="2" fill="#fff"/><rect x="12" y="-150" width="18" height="4" fill="#f97316"/>` : ''}
      </g>`;
  }

  const PROPS = (side) => {
    const x = side === 'rep' ? 330 : 470;
    return {
      phone: `<g class="prop" data-prop="phone"><g class="ring" style="transform-origin:${x}px 150px;transform-box:view-box"><rect x="${x - 14}" y="130" width="28" height="48" rx="6" fill="#111"/><rect x="${x - 10}" y="136" width="20" height="32" rx="2" fill="#38bdf8"/></g></g>`,
      sign: `<g class="prop" data-prop="sign"><rect x="360" y="200" width="80" height="54" rx="3" fill="#fff" stroke="#cbd5e1" stroke-width="2"/><path d="M372 214 H428 M372 226 H420 M372 240 Q390 230 400 242 T428 238" stroke="#1e40af" stroke-width="3" fill="none"/></g>`,
      chart: `<g class="prop" data-prop="chart"><rect x="330" y="70" width="140" height="110" rx="8" fill="#fff" stroke="#e2e8f0" stroke-width="3"/>${[0, 1, 2, 3].map(i => `<rect x="${350 + i * 28}" y="${160 - (i + 1) * 20}" width="18" height="${(i + 1) * 20}" fill="${['#f97316', '#ec4899', '#8b5cf6', '#22c55e'][i]}"/>`).join('')}<path d="M346 150 L380 128 L408 120 L452 84" stroke="#0b1f3a" stroke-width="3" fill="none"/></g>`,
      product: `<g class="prop" data-prop="product"><rect x="372" y="196" width="56" height="50" rx="6" fill="#f97316"/><rect x="372" y="212" width="56" height="8" fill="#fff"/><text x="400" y="240" font-size="12" font-family="Inter" font-weight="800" text-anchor="middle" fill="#fff">NEW</text></g>`,
      laptop: `<g class="prop" data-prop="laptop"><rect x="350" y="200" width="100" height="62" rx="5" fill="#334155"/><rect x="356" y="206" width="88" height="50" fill="#38bdf8"/><rect x="340" y="262" width="120" height="8" rx="3" fill="#475569"/></g>`,
      money: `<g class="prop" data-prop="money"><rect x="${x - 26}" y="120" width="52" height="30" rx="4" fill="#22c55e"/><text x="${x}" y="141" font-size="14" font-family="Inter" font-weight="800" text-anchor="middle" fill="#fff">KES</text></g>`,
    };
  };

  function build(slide) {
    const s = (SETTINGS[slide.setting] || SETTINGS.office)();
    const rep = Object.assign({ who: 'rep', female: true, skin: '#7e4d31', shirt: '#1e40af', pants: '#0f172a', badge: true }, slide.repLook || {});
    const cust = Object.assign({ who: 'cust', female: false, skin: '#a8714a', shirt: '#be185d', pants: '#374151', glasses: true }, slide.custLook || {});
    const pr = Object.assign({}, PROPS('rep'));
    const pc = PROPS('cust');
    const props = Object.values(pr).join('') + pc.phone.replace('data-prop="phone"', 'data-prop="phone-cust"') + pc.money.replace('data-prop="money"', 'data-prop="money-cust"');
    const repX = slide.setting === 'online' ? 210 : 230, custX = slide.setting === 'online' ? 590 : 570;
    const y = slide.setting === 'online' ? 360 : 340;
    const sc = slide.setting === 'online' ? 0.85 : 1;
    return `
      <div class="scene">
        <span class="rec">ROLE-PLAY · LIVE</span>
        <svg class="bg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
          ${s}
          <g transform="translate(${repX} ${y}) scale(${sc})">${actor(rep)}</g>
          <g transform="translate(${custX} ${y}) scale(${-sc} ${sc})">${actor(cust)}</g>
          ${props}
        </svg>
        <div class="bubble rep rv" data-b="rep" style="top:6%"><b>${slide.rep?.name || 'Sales rep'}</b><span></span></div>
        <div class="bubble cust rv" data-b="cust" style="top:6%"><b>${slide.cust?.name || 'Customer'}</b><span></span></div>
      </div>`;
  }

  const PROP_ACTIONS = { phone: 1, sign: 1, chart: 1, product: 1, laptop: 1, money: 1 };

  /** show line i of the scene (and everything before it) */
  function show(root, slide, i) {
    const lines = slide.lines || [];
    if (!lines.length) return;
    i = Math.min(i, lines.length - 1);
    const line = lines[i];
    const b = root.querySelector(`.bubble[data-b="${line.who}"]`);
    if (b) {
      b.querySelector('span').textContent = line.text;
      b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
    }
    const act = root.querySelector(`.actor[data-who="${line.who}"]`);
    if (act && line.action && !PROP_ACTIONS[line.action]) {
      act.setAttribute('class', 'actor'); void act.getBoundingClientRect();
      act.setAttribute('class', 'actor act-' + line.action);
    }
    // props accumulate up to line i
    root.querySelectorAll('.prop').forEach(p => p.classList.remove('on'));
    for (let k = 0; k <= i; k++) {
      const a = lines[k].action;
      if (PROP_ACTIONS[a]) {
        const name = (a === 'phone' || a === 'money') && lines[k].who === 'cust' ? a + '-cust' : a;
        const p = root.querySelector(`.prop[data-prop="${name}"]`);
        if (p) p.classList.add('on');
      }
    }
  }

  function showAll(root, slide) {
    const lines = slide.lines || [];
    // show the last line of each speaker
    let lastRep = -1, lastCust = -1;
    lines.forEach((l, k) => { if (l.who === 'rep') lastRep = k; else lastCust = k; });
    [lastRep, lastCust].filter(k => k >= 0).sort((a, b) => a - b).forEach(k => show(root, slide, k));
  }

  window.Scenes = { build, show, showAll };
})();
