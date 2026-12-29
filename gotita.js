// The drawings for Mi ciclo: the four seasons of a cycle with your character living in them, a little drop (Gotita) that acts out
// how you feel, and what's in a care package. All flat shapes in the app's own colours.

// ── Gotita ──────────────────────────────────────────────────────
const K = '#1E1E1E', L = `stroke="${K}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
const two = (f) => f(23) + f(37);
const EYE = {
  dot: two((x) => `<circle cx="${x}" cy="38" r="2.7" fill="${K}"/>`), shut: two((x) => `<path d="M${x - 4} 37q4 4 8 0" ${L}/>`), happy: two((x) => `<path d="M${x - 4} 39q4-6 8 0" ${L}/>`),
  squint: `<path d="M19 34l6 4-6 4M41 34l-6 4 6 4" ${L}/>`, flat: two((x) => `<path d="M${x - 4} 36h8" ${L}/><path d="M${x - 2.500} 37.500a2.500 2.500 0 0 0 5 0z" fill="${K}"/>`), cross: `<path d="M18 32l8 4M42 32l-8 4" ${L}/>${two((x) => `<circle cx="${x}" cy="39" r="2.500" fill="${K}"/>`)}`,
  big: two((x) => `<circle cx="${x}" cy="38" r="5.500" fill="#fff"/><circle cx="${x}" cy="38.500" r="3.600" fill="${K}"/><circle cx="${x + 1.300}" cy="37" r="1.200" fill="#fff"/>`), dizzy: two((x) => `<path d="M${x} 38a1.500 1.500 0 1 1 1.500 1.700a3.300 3.300 0 1 1 1.800-4.700" ${L}/>`),
  cool: `<path d="M15 34h30M17 34h11v4a5 5 0 0 1-11 0zM32 34h11v4a5 5 0 0 1-11 0z" fill="${K}" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>`,
};
const MOUTH = {
  smile: `<path d="M26 45q4 4 8 0" ${L}/>`, grin: `<path d="M24 44h12a6 6 0 0 1-12 0z" fill="${K}"/>`, flat: `<path d="M27 47h6" ${L}/>`, sad: `<path d="M26 48q4-4 8 0" ${L}/>`, wavy: `<path d="M23 47l3.500-3 3.500 3 3.500-3 3.500 3" ${L}/>`,
  oh: `<ellipse cx="30" cy="47" rx="3" ry="3.600" fill="${K}"/>`, wail: `<path d="M23 51a7 7 0 0 1 14 0z" fill="${K}"/>`, yum: `<path d="M24 44q6 5 12 0" ${L}/><path d="M31 46h5v3a2.500 2.500 0 0 1-5 0z" fill="#F98DCB"/>`,
};
const tears = '<path d="M20 43q-4 6-1 8t4-1zM40 43q4 6 1 8t-4-1z" fill="#8CC4E8"/>', bolt = '<path d="M50 4l-7 9h5l-4 8 10-11h-5l4-6z" fill="#F2B84B"/>';
const zed = '<path d="M43 9h7l-7 8h7M52 2h5l-5 6h5" stroke="#7D8FA3" stroke-width="2.600" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
const FACE = {
  no: ['shut', 'smile', zed], spot: ['dot', 'smile'], light: ['happy', 'smile'], medium: ['dot', 'flat'], heavy: ['squint', 'wail', tears],
  cramps: ['squint', 'wavy', bolt], tired: ['shut', 'oh', zed], headache: ['dizzy', 'wavy', '<path d="M46 6v8M42 10h8M10 10v6M7 13h6" stroke="#F2B84B" stroke-width="3" stroke-linecap="round"/>'], back: ['flat', 'sad', '<rect x="39" y="45" width="19" height="9" rx="4.500" fill="#F3DDBB" stroke="#C9A878" stroke-width="1.500" transform="rotate(-24 48 49)"/><path d="M46 51l5-3" stroke="#C9A878" stroke-width="2.500"/>'],
  bloated: ['dot', 'oh', '', 1.24], tender: ['big', 'sad', '<path d="M10 12l3 3 3-3M44 12l3 3 3-3" stroke="#F98DCB" stroke-width="3.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'], skin: ['flat', 'flat', '<g fill="#FFE3DA" stroke="#A92C22" stroke-width="1.500"><circle cx="17" cy="46" r="2.400"/><circle cx="42" cy="47" r="2.400"/><circle cx="31" cy="25" r="2.400"/></g>'],
  cravings: ['big', 'yum', '<g transform="translate(47 47)"><circle r="8.500" fill="#C98B4E"/><circle cx="-3" cy="-2" r="1.700" fill="#5C3222"/><circle cx="3" cy="1" r="1.700" fill="#5C3222"/><circle cx="-1.500" cy="4" r="1.500" fill="#5C3222"/></g>'],
  moody: ['cross', 'sad', '<path d="M38 13a5 5 0 0 1 2-9 7 7 0 0 1 13 1 4.500 4.500 0 0 1 0 8z" fill="#7D8794"/>'], weepy: ['big', 'sad', tears], irritable: ['cross', 'wavy', '<g class="gota-fume" fill="#B9C1CB"><circle cx="7" cy="22" r="4"/><circle cx="3" cy="14" r="2.500"/><circle cx="53" cy="22" r="4"/><circle cx="57" cy="14" r="2.500"/></g>'], anxious: ['big', 'wavy', '<path d="M46 14q-5 7 0 9t2-9z" fill="#8CC4E8"/>'],
  nausea: ['dizzy', 'oh', '<path d="M14 42a16 16 0 0 0 6 11M46 42a16 16 0 0 1-6 11" stroke="#9DB95A" stroke-width="5" stroke-linecap="round" fill="none"/>'], love: ['happy', 'grin', '<path d="M48 8c-3-5-10-1-5 5l5 5 5-5c5-6-2-10-5-5z" fill="#F060A8"/>'], sleep: ['flat', 'wavy', '<path d="M50 3a8 8 0 1 0 6 12 7 7 0 0 1-6-12z" fill="#E9C65A"/>'], good: ['cool', 'grin', '<path d="M49 5l1.700 4.300L55 11l-4.300 1.700L49 17l-1.700-4.300L43 11l4.300-1.700z" fill="#F2B84B"/>'],
};
const SIZE = { spot: .56, light: .74, medium: .88, heavy: 1.05 };
export function gotita(key, cls = '') {
  const [e, m, more = '', wide = 1] = FACE[key] || FACE.light, k = SIZE[key] || 1;
  return `<svg class="gota ${key === 'no' ? 'dry' : ''} ${cls}" viewBox="0 0 60 60" aria-hidden="true"><g transform="translate(30 58) scale(${k}) translate(-30 -58)"><path class="gota-b" d="M30 6C30 6 11 26 11 39A19 19 0 0 0 49 39C49 26 30 6 30 6Z" transform="translate(30 0) scale(${wide} 1) translate(-30 0)"/>${EYE[e]}${MOUTH[m]}${more}</g></svg>`;
}

// ── The seasons ─────────────────────────────────────────────────
export const SEASONS = {
  winter: { name: 'Invierno', mode: 'Blanket season', says: ['Hoy no existo', 'Soy un burrito', 'Manta. Ya.', 'Cinco minutos más', '¿Quién pidió esto?', 'De aquí no me muevo'] },
  spring: { name: 'Primavera', mode: 'Everything’s waking up', says: ['¡He vuelto!', '¿Salimos?', 'Hoy sí que sí', 'Huele a flores', 'Me apetece todo'] },
  summer: { name: 'Verano', mode: 'Main character energy', says: ['Estoy guapísima', '¿Playa?', 'Mírame', 'Qué calor… ¿o soy yo?', 'Hoy ligo contigo'] },
  autumn: { name: 'Otoño', mode: 'Chocolate season', says: ['Chocolate. Ahora.', 'No estoy llorando', 'Todo me molesta menos tú', 'Abrázame, pero sin tocar', '¿Eso es una croqueta?'] },
};
const flower = (x, y, k, c, stem = 0) => `${stem ? `<path d="M${x} ${y}v${stem}" stroke="#5F8F55" stroke-width="4" stroke-linecap="round"/>` : ''}<g transform="translate(${x} ${y}) scale(${k})">${[0, 72, 144, 216, 288].map((a) => `<circle cy="-7" r="5.500" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="4.500" fill="#F7C948"/></g>`;
const leaf = (x, y, r, c, i) => `<g class="cy-fall" style="animation-delay:${-i * 1.300}s"><path d="M${x} ${y}q9-9 18 0q-9 9-18 0z" fill="${c}" transform="rotate(${r} ${x + 9} ${y})"/></g>`;
const ANY = {
  winter: { back: () => `<rect width="200" height="200" fill="#B9CFE0"/><path d="M0 150Q50 130 100 146T200 138V200H0Z" fill="#F4F8FA"/>${[[24, 0], [58, 3], [96, 1], [134, 4], [168, 2], [184, 5]].map(([x, i]) => `<circle class="cy-fall" cx="${x}" cy="20" r="3.500" fill="#fff" style="animation-delay:${-i * 1.100}s"/>`).join('')}`,
    behind: (k) => `<path d="${k === 'arch' ? 'M42 200V122C42 86 66 66 100 66S158 86 158 122V200Z' : 'M18 200V146C18 108 54 90 100 90S182 108 182 146V200Z'}" fill="#B8392F"/>`,
    front: () => `<path d="M6 200V176Q30 160 54 170Q78 178 100 172Q124 164 148 171Q176 162 194 176V200Z" fill="#CF4A3E"/><path d="M34 166v34M78 175v25M122 167v33M164 168v32M8 188H192" stroke="#F3C9BC" stroke-width="4" opacity=".65"/>
      <g class="cy-hug" transform="translate(140 138) rotate(8)"><rect x="8" y="-10" width="14" height="12" rx="3" fill="#8FA8BE"/><rect width="30" height="42" rx="11" fill="#F98DCB"/><path d="M7 18q3-4 6 0M17 18q3-4 6 0M12 25q3 3 6 0" stroke="${K}" stroke-width="2.200" fill="none" stroke-linecap="round"/></g>` },
  spring: { back: () => `<rect width="200" height="200" fill="#CDE9DB"/><circle cx="152" cy="52" r="17" fill="#F7D154"/><path d="M0 146Q60 112 118 140T200 128V200H0Z" fill="#A9CF7E"/>${flower(28, 134, .9, '#F98DCB', 30)}${flower(174, 124, .8, '#fff', 34)}`,
    behind: () => '', front: (k) => `<path d="M0 184Q60 170 110 182T200 178V200H0Z" fill="#86B85C"/>${flower(52, 172, .9, '#fff', 20)}${flower(148, 170, 1.100, '#F98DCB', 20)}${flower(172, 176, .8, '#F7C948', 16)}${flower(k === 'arch' ? 124 : 128, k === 'arch' ? 86 : 104, 1.200, '#FF9A76')}<g class="cy-flit"><g transform="translate(46 74)"><path d="M0 0C-12-14-20-4-12 4C-20 10-8 18 0 4C8 18 20 10 12 4C20-4 12-14 0 0Z" fill="#9B86C9"/><path d="M0-3V9" stroke="${K}" stroke-width="2.500" stroke-linecap="round"/></g></g>` },
  summer: { back: () => `<rect width="200" height="200" fill="#FFE39B"/><g class="cy-sun">${[...Array(10)].map((_, i) => `<rect x="47" y="14" width="6" height="12" rx="3" fill="#F2994A" transform="rotate(${i * 36} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="18" fill="#F2994A"/></g><path d="M0 142H200V200H0Z" fill="#5DBFC9"/><path d="M120 156h26M22 160h22" stroke="#BFECEB" stroke-width="4" stroke-linecap="round"/>`,
    behind: () => '<ellipse cx="100" cy="170" rx="76" ry="18" fill="#D9609F"/>', front: () => `<path d="M20 168A80 23 0 0 0 180 168A80 32 0 0 1 180 178A80 26 0 0 1 20 178Z" fill="none"/><path d="M26 170A74 18 0 0 0 174 170" stroke="#F98DCB" stroke-width="19" fill="none" stroke-linecap="round"/><path d="M26 170A74 18 0 0 0 174 170" stroke="#fff" stroke-width="19" fill="none" stroke-dasharray="20 30" stroke-dashoffset="-16"/><path class="cy-wave" d="M-20 190q15-9 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0V206H-20Z" fill="#3FA7B5"/>` },
  autumn: { back: () => `<rect width="200" height="200" fill="#F6D2A2"/><path d="M0 150Q70 118 130 142T200 134V200H0Z" fill="#D98B4C"/><path d="M168 150V92" stroke="#7A4A2E" stroke-width="7" stroke-linecap="round"/><circle cx="168" cy="80" r="25" fill="#E0633A"/><circle cx="150" cy="94" r="15" fill="#F2A33C"/>${leaf(24, 26, 20, '#E0633A', 0)}${leaf(60, 14, -30, '#F2A33C', 2)}${leaf(112, 20, 50, '#C9482F', 4)}`,
    behind: () => '', front: (k) => `<path d="M0 186Q60 172 110 184T200 180V200H0Z" fill="#B96A35"/><path d="M0 0q9-9 18 0q-9 9-18 0z" fill="#E0633A" transform="translate(${k === 'arch' ? 92 : 96} ${k === 'arch' ? 82 : 104}) rotate(-24)"/>
      <g transform="translate(136 150)"><path class="cy-steam" d="M9-5q-5-6 0-11t0-11M19-5q-5-6 0-11t0-11" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M26 6h5a7 7 0 0 1 0 14h-5" stroke="#3E5870" stroke-width="5" fill="none"/><path d="M0 0H28V22a7 7 0 0 1-7 7H7a7 7 0 0 1-7-7Z" fill="#3E5870"/><path d="M0 0H28V5H0Z" fill="#6B3E26"/><circle cx="9" cy="2" r="4" fill="#fff"/><circle cx="18" cy="2" r="4" fill="#F9C9E2"/></g>
      <g transform="translate(34 160) rotate(-12)"><rect width="32" height="24" rx="3" fill="#6B3E26"/><path d="M0 12H32M11 0V24M21 0V24" stroke="#8A5637" stroke-width="2"/><path d="M-2 14H34V27H-2Z" fill="#E0482F"/></g>` },
};
const sv = (inner, cls = '') => `<svg class="${cls}" viewBox="0 0 200 200" aria-hidden="true">${inner}</svg>`;
export const scenery = (s, kind, char) => `<span class="cy-scene">${sv(ANY[s].back() + ANY[s].behind(kind))}<span class="cy-me">${char}</span>${sv(ANY[s].front(kind))}</span>`;

// ── The care package ────────────────────────────────────────────
// Each goes as a little note, so it also arrives on the phone. The words are how the app recognises them afterwards.
export const GIFTS = {
  bolsa: { name: 'Hot water bottle', says: 'te manda una bolsita de agua caliente 🧡', art: `<rect x="23" y="4" width="14" height="11" rx="3" fill="#8FA8BE"/><rect x="13" y="13" width="34" height="43" rx="12" fill="#E0633A"/><path d="M21 32q3-4 6 0M33 32q3-4 6 0M26 40q4 4 8 0" ${L}/>` },
  choco: { name: 'Chocolate', says: 'te manda chocolate 🍫', art: '<g transform="rotate(-8 30 30)"><rect x="13" y="5" width="34" height="42" rx="4" fill="#6B3E26"/><path d="M13 19H47M30 5V32" stroke="#8A5637" stroke-width="2.500"/><path d="M10 30l5 3 5-3 5 3 5-3 5 3 5-3 5 3 5-3V56H10Z" fill="#E0482F"/><path d="M30 38c-3-5-10-1-5 5l5 5 5-5c5-6-2-10-5-5z" fill="#fff"/></g>' },
  mimos: { name: 'Cuddles', says: 'te manda mimos 🧸', art: `<circle cx="17" cy="15" r="8" fill="#B9824F"/><circle cx="43" cy="15" r="8" fill="#B9824F"/><circle cx="30" cy="30" r="21" fill="#C99561"/><ellipse cx="30" cy="38" rx="10" ry="8" fill="#F3DDBB"/><circle cx="22" cy="27" r="2.700" fill="${K}"/><circle cx="38" cy="27" r="2.700" fill="${K}"/><path d="M27 34h6l-3 3zM26 41q4 4 8 0" ${L}/>` },
  peli: { name: 'Film and blanket', says: 'te manda peli y mantita 🍿', art: '<g fill="#FBEBB8"><circle cx="19" cy="19" r="8"/><circle cx="31" cy="13" r="9"/><circle cx="42" cy="19" r="8"/></g><path d="M10 22H50L45 56H15Z" fill="#fff"/><path d="M10 22h8l3 34h-6zM26 22h8l-1 34h-6zM42 22h8l-5 34h-6z" fill="#E0482F"/>' },
};
export const giftArt = (k) => `<svg viewBox="0 0 60 60" aria-hidden="true">${GIFTS[k].art}</svg>`;
export const giftOf = (msg) => Object.keys(GIFTS).find((k) => GIFTS[k].says === msg);
