// The drawings for Mi ciclo: the four seasons of a cycle with your character living in them, a little drop (Gotita) and pictures
// for how you feel, and what's in a care package. All flat shapes in the app's own colours.

// ── Gotita ──────────────────────────────────────────────────────
// A plain drop, no face (Shuen's choice), as big as the bleeding is heavy. How you feel gets a little picture of its own, never a drop.
const K = '#1E1E1E', L = `stroke="${K}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
const SIZE = { no: .88, spot: .5, light: .7, medium: .88, heavy: 1.08 };
const star = (x, y, r, c) => `<path d="M${x} ${y - r}Q${x + r * .18} ${y - r * .18} ${x + r} ${y}Q${x + r * .18} ${y + r * .18} ${x} ${y + r}Q${x - r * .18} ${y + r * .18} ${x - r} ${y}Q${x - r * .18} ${y - r * .18} ${x} ${y - r}Z" fill="${c}"/>`;
const tear = (x, y, k) => `<path d="M0-16C0-16-11-3-11 5A11 11 0 0 0 11 5C11-3 0-16 0-16Z" fill="#6FB3E0" transform="translate(${x} ${y}) scale(${k})"/>`;
const SIGN = {
  moody: '<circle cx="39" cy="22" r="13" fill="#F2B84B"/><path d="M17 49a11 11 0 0 1-1-22 15 15 0 0 1 28-1 11.500 11.500 0 0 1 0 23z" fill="#8E99A8"/>',
  irritable: '<path d="M31 5c3 10 17 15 17 31a18 18 0 0 1-36 0c0-8 5-12 7-18 3 2 5 5 5 8 5-5 8-12 7-21z" fill="#E8743B"/><path d="M31 29c1 6 8 8 8 16a9 9 0 0 1-18 0c0-6 7-9 10-16z" fill="#F7C948"/>',
  weepy: tear(22, 25, 1.1) + tear(42, 42, .8),
  anxious: '<path d="M7 34c5-24 36-28 40-9 3 16-25 23-29 9-3-12 19-17 22-5 2 9-13 11-13 3 0-9 19-4 26 13" stroke="#9B86C9" stroke-width="4.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  cramps: '<path d="M35 4L13 34h14l-5 22 25-32H32z" fill="#F2B84B" stroke="#F2B84B" stroke-width="3" stroke-linejoin="round"/>',
  tired: '<rect x="5" y="17" width="45" height="27" rx="8" fill="none" stroke="#8E99A8" stroke-width="4.500"/><path d="M55 26v9" stroke="#8E99A8" stroke-width="5" stroke-linecap="round"/><rect x="12" y="24" width="8" height="13" rx="2.500" fill="#E8743B"/>',
  headache: star(23, 35, 19, '#F2B84B') + star(45, 17, 12, '#E8743B') + star(48, 45, 8, '#F2B84B'),
  back: '<g transform="rotate(-35 30 30)"><rect x="3" y="19" width="54" height="22" rx="11" fill="#E2B27C"/><rect x="20" y="19" width="20" height="22" fill="#F3DDBB"/><g fill="#C08A50"><circle cx="26" cy="26" r="1.700"/><circle cx="34" cy="26" r="1.700"/><circle cx="26" cy="34" r="1.700"/><circle cx="34" cy="34" r="1.700"/></g></g>',
  bloated: '<path d="M30 47q-6 5 0 11" stroke="#8E99A8" stroke-width="2.600" fill="none" stroke-linecap="round"/><path d="M30 42l-5 7h10z" fill="#3FA7B5"/><ellipse cx="30" cy="24" rx="19" ry="21" fill="#5DBFC9"/><path d="M19 21q1-8 8-10" stroke="#fff" stroke-width="3.500" fill="none" stroke-linecap="round" opacity=".7"/>',
  tender: '<path d="M13 8v16M47 8v16" stroke="#D9609F" stroke-width="3.500" stroke-linecap="round"/><path d="M6 31q0-6 7-9 10 2 17 11 7-9 17-11 7 3 7 9a12.500 12.500 0 0 1-24 5 12.500 12.500 0 0 1-24-5z" fill="#F98DCB"/>',
  skin: '<rect x="7" y="7" width="46" height="46" rx="16" fill="#F0C3A0"/><g fill="#E0705F"><circle cx="21" cy="23" r="5"/><circle cx="39" cy="31" r="6"/><circle cx="23" cy="41" r="3.500"/></g><g fill="#fff"><circle cx="21" cy="22" r="1.700"/><circle cx="39" cy="30" r="2"/></g>',
  nausea: '<path d="M31 31c-3-4 5-7 7-1 3 9-12 13-16 4-5-13 12-22 22-13 13 12 1 32-16 30C13 49 5 37 8 23" stroke="#8FB04E" stroke-width="5" fill="none" stroke-linecap="round"/>',
  cravings: '<circle cx="30" cy="30" r="23" fill="#C98B4E"/><g fill="#5C3222"><circle cx="21" cy="21" r="4"/><circle cx="37" cy="19" r="3"/><circle cx="41" cy="33" r="4"/><circle cx="27" cy="35" r="3.500"/><circle cx="18" cy="38" r="2.500"/><circle cx="33" cy="45" r="3"/></g>',
  sleep: '<path d="M33 7a24 24 0 1 0 21 32A20 20 0 0 1 33 7z" fill="#E9C65A"/>' + star(46, 17, 8, '#E9C65A'),
  love: '<path d="M30 52C6 36 5 23 9 16c5-9 17-8 21 2 4-10 16-11 21-2 4 7 3 20-21 36z" fill="#F060A8"/>',
  good: `<g stroke="#F2B84B" stroke-width="5" stroke-linecap="round">${[...Array(8)].map((_, i) => `<path d="M30 9V4" transform="rotate(${i * 45} 30 30)"/>`).join('')}</g><circle cx="30" cy="30" r="14" fill="#F2B84B"/>`,
};
export function gotita(key) {
  const k = SIZE[key];
  return `<svg class="gota ${key === 'no' ? 'dry' : ''}" viewBox="0 0 60 60" aria-hidden="true">${SIGN[key] || `<path class="gota-b" d="M30 6C30 6 11 26 11 39A19 19 0 0 0 49 39C49 26 30 6 30 6Z" transform="translate(30 58) scale(${k || 1}) translate(-30 -58)"/>`}</svg>`;
}

// ── The seasons ─────────────────────────────────────────────────
export const SEASONS = {
  winter: { says: ['Hoy no existo', 'Soy un burrito', 'Manta. Ya.', 'Cinco minutos más', '¿Quién pidió esto?', 'De aquí no me muevo'] },
  spring: { says: ['¡He vuelto!', '¿Salimos?', 'Hoy sí que sí', 'Huele a flores', 'Me apetece todo'] },
  summer: { says: ['Estoy guapísima', '¿Playa?', 'Mírame', 'Qué calor… ¿o soy yo?', 'Hoy ligo contigo'] },
  autumn: { says: ['Chocolate. Ahora.', 'No estoy llorando', 'Todo me molesta menos tú', 'Abrázame, pero sin tocar', '¿Eso es una croqueta?'] },
};
const flower = (x, y, k, c, stem = 0) => `${stem ? `<path d="M${x} ${y}v${stem}" stroke="#5F8F55" stroke-width="4" stroke-linecap="round"/>` : ''}<g transform="translate(${x} ${y}) scale(${k})">${[0, 72, 144, 216, 288].map((a) => `<circle cy="-7" r="5.500" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="4.500" fill="#F7C948"/></g>`;
const leaf = (x, y, r, c, i) => `<g class="cy-fall" style="animation-delay:${-i * 1.300}s"><path d="M${x} ${y}q9-9 18 0q-9 9-18 0z" fill="${c}" transform="rotate(${r} ${x + 9} ${y})"/></g>`;
const ANY = {
  winter: { back: () => `<rect width="200" height="200" fill="#B9CFE0"/><path d="M0 150Q50 130 100 146T200 138V200H0Z" fill="#F4F8FA"/>${[[24, 0], [58, 3], [96, 1], [134, 4], [168, 2], [184, 5]].map(([x, i]) => `<circle class="cy-fall" cx="${x}" cy="20" r="3.500" fill="#fff" style="animation-delay:${-i * 1.100}s"/>`).join('')}`,
    behind: (k) => `<path d="${k === 'arch' ? 'M42 200V122C42 86 66 66 100 66S158 86 158 122V200Z' : 'M18 200V146C18 108 54 90 100 90S182 108 182 146V200Z'}" fill="#B8392F"/>`,
    front: () => `<path d="M6 200V176Q30 160 54 170Q78 178 100 172Q124 164 148 171Q176 162 194 176V200Z" fill="#CF4A3E"/><path d="M34 166v34M78 175v25M122 167v33M164 168v32M8 188H192" stroke="#F3C9BC" stroke-width="4" opacity=".65"/>
      <g class="cy-hug" transform="translate(140 138) rotate(8)"><rect x="8" y="-10" width="14" height="12" rx="3" fill="#8FA8BE"/><rect width="30" height="42" rx="11" fill="#F7C948"/><path d="M7 18q3-4 6 0M17 18q3-4 6 0M12 25q3 3 6 0" stroke="${K}" stroke-width="2.200" fill="none" stroke-linecap="round"/></g>` },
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
  bolsa: { name: 'Hot water bottle', says: 'te manda una bolsita de agua caliente 🧡', art: `<rect x="23" y="4" width="14" height="11" rx="3" fill="#8FA8BE"/><rect x="13" y="13" width="34" height="43" rx="12" fill="#F7C948"/><path d="M21 32q3-4 6 0M33 32q3-4 6 0M26 40q4 4 8 0" ${L}/>` },
  choco: { name: 'Chocolate', says: 'te manda chocolate 🍫', art: '<g transform="rotate(-8 30 30)"><rect x="13" y="5" width="34" height="42" rx="4" fill="#6B3E26"/><path d="M13 19H47M30 5V32" stroke="#8A5637" stroke-width="2.500"/><path d="M10 30l5 3 5-3 5 3 5-3 5 3 5-3 5 3 5-3V56H10Z" fill="#E0482F"/><path d="M30 38c-3-5-10-1-5 5l5 5 5-5c5-6-2-10-5-5z" fill="#fff"/></g>' },
  mimos: { name: 'Cuddles', says: 'te manda mimos 🧸', art: `<circle cx="17" cy="15" r="8" fill="#B9824F"/><circle cx="43" cy="15" r="8" fill="#B9824F"/><circle cx="30" cy="30" r="21" fill="#C99561"/><ellipse cx="30" cy="38" rx="10" ry="8" fill="#F3DDBB"/><circle cx="22" cy="27" r="2.700" fill="${K}"/><circle cx="38" cy="27" r="2.700" fill="${K}"/><path d="M27 34h6l-3 3zM26 41q4 4 8 0" ${L}/>` },
  peli: { name: 'Film and blanket', says: 'te manda peli y mantita 🍿', art: '<g fill="#FBEBB8"><circle cx="19" cy="19" r="8"/><circle cx="31" cy="13" r="9"/><circle cx="42" cy="19" r="8"/></g><path d="M10 22H50L45 56H15Z" fill="#fff"/><path d="M10 22h8l3 34h-6zM26 22h8l-1 34h-6zM42 22h8l-5 34h-6z" fill="#E0482F"/>' },
};
export const giftArt = (k) => `<svg viewBox="0 0 60 60" aria-hidden="true">${GIFTS[k].art}</svg>`;
export const giftOf = (msg) => Object.keys(GIFTS).find((k) => GIFTS[k].says === msg);
