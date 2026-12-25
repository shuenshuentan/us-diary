// Mood scenes: each mood changes the whole box on Home, not just the eyes.
// The weather around the character, how they move, a prop or two, and what they do when you tap them.
// When you're both in the same mood, the box shows the two of you together in a little scene.
import { character, COLORS } from './characters.js';

const INK = '#1E1E1E';
const HEART_D = 'M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z';
export const SCENE_MOODS = ['neutral', 'happy', 'excited', 'horny', 'tired', 'stressed', 'sad', 'grumpy', 'disconnected', 'space', 'hungry'];

// The app redraws often, so the "random" bits (rain, confetti) come from a fixed seed and stay put.
let seed = 1;
const reseed = (s) => { seed = s; };
const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); };

const heart = (c = '#FF5FA2', s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}"><path d="${HEART_D}" fill="${c}"/></svg>`;
const spark = (c, s = 18) => `<svg viewBox="-10 -10 20 20" width="${s}" height="${s}"><path d="M0 -10C0 -3 3 0 10 0C3 0 0 3 0 10C0 3 -3 0 -10 0C-3 0 0 -3 0 -10Z" fill="${c}"/></svg>`;
const drop = (c = '#7FB2E5', s = 14) => `<svg viewBox="-10 -12 20 22" width="${s}" height="${s * 1.1}"><path d="M0 -10C7 -1 7 7 0 7C-7 7 -7 -1 0 -10Z" fill="${c}"/></svg>`;
const cloudShape = (fill, w = 110) => `<svg viewBox="0 0 110 60" width="${w}"><path d="M20 56c-12 0-18-8-15-17 3-8 11-10 16-8 1-12 12-21 25-19 9 1 15 7 17 13 4-4 11-5 17-2 7 4 9 11 7 16 9 0 15 6 14 12-1 4-4 5-8 5z" fill="${fill}"/></svg>`;
const sadCloud = (c = '#93A3B5') => `<svg viewBox="0 0 120 64"><path d="M22 58 A18 18 0 0 1 18 22 A24 24 0 0 1 62 12 A20 20 0 0 1 98 26 A16 16 0 0 1 102 58 Z" fill="${c}"/></svg>`;
const rainAll = (n = 34) => `<div class="mz-rain">${[...Array(n)].map(() => `<i style="left:${rnd(0, 100).toFixed(1)}%;animation-duration:${rnd(1.5, 2.2).toFixed(2)}s;animation-delay:${-rnd(0, 2.2).toFixed(2)}s"></i>`).join('')}</div>`;
const twinkles = (spots, c, sz = (i) => 9 + (i % 3) * 3) => spots.map(([t, l], i) => `<span class="mz-twinkle" style="top:${t}px;left:${l}%;animation-delay:${-(i * .4).toFixed(1)}s">${spark(c, sz(i))}</span>`).join('');

// A tangled knot: a pen going round and round, never quite the same loop twice.
function scribble() {
  let d = '', a = 0;
  const R = [[50, 22], [34, 14], [46, 24], [28, 18], [52, 16], [38, 22], [44, 12], [30, 20], [48, 20], [36, 15], [42, 23], [26, 13]];
  R.forEach(([rx, ry], i) => { for (let k = 0; k < 6; k++) { a += 1.25; const x = 60 + Math.cos(a) * rx + (i % 3 - 1) * 4, y = 32 + Math.sin(a) * ry; d += (d ? ' L' : 'M') + `${x.toFixed(1)} ${y.toFixed(1)}`; } });
  return `<svg viewBox="0 0 120 76"><path class="mz-knot" d="${d}" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path class="mz-bolt" d="M66 56l-6 8h7l-5 9" stroke="#E0482F" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
// A spiky thundercloud, with its own grumpy face on the big one.
const grumpCloud = (faced = true) => `<svg viewBox="0 0 120 92"><path class="mz-gc" d="M10 52 L16 34 L26 40 L32 18 L44 30 L54 8 L64 28 L78 12 L84 32 L98 22 L100 40 L112 40 L110 54 Q60 62 10 52Z" stroke-width="8" stroke-linejoin="round"/>` +
  (faced ? `<path d="M40 40 A8 8 0 0 0 56 40Z M66 40 A8 8 0 0 0 82 40Z" fill="#fff"/><circle cx="48" cy="43" r="3.5" fill="${INK}"/><circle cx="74" cy="43" r="3.5" fill="${INK}"/><path d="M38 32 L56 37 M84 32 L66 37" stroke="#F3EEE6" stroke-width="3.5" stroke-linecap="round"/>` : '') +
  `<path class="mz-bolt" d="M60 62l-8 13h9l-6 13" stroke="#F2CF63" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const flower = (c, h, d) => `<svg class="mz-flower" style="height:${h}px;animation-delay:${d}s" viewBox="0 0 30 ${h}"><path d="M15 ${h} C13 ${h * .6} 17 ${h * .4} 15 14" stroke="#5E8A3A" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M15 ${h * .7} C22 ${h * .6} 26 ${h * .66} 24 ${h * .72} C20 ${h * .76} 17 ${h * .74} 15 ${h * .7}Z" fill="#5E8A3A"/>${[...Array(5)].map((_, i) => `<ellipse cx="15" cy="6" rx="5" ry="7.5" fill="${c}" transform="rotate(${i * 72} 15 13)"/>`).join('')}<circle cx="15" cy="13" r="4.5" fill="#F2B84B"/></svg>`;
const cactus = () => `<div class="mz-cactus"><svg viewBox="0 0 70 100"><g class="mz-cbody"><path d="M26 70 V22 a9 9 0 0 1 18 0 V70Z" fill="#6E9A4A"/><path d="M26 48 H18 a6 6 0 0 1 -6 -6 V30 a5 5 0 0 1 10 0 V40 H26Z" fill="#6E9A4A"/><path d="M44 40 H50 V26 a5 5 0 0 1 10 0 V38 a8 8 0 0 1 -8 8 H44Z" fill="#6E9A4A"/>` +
  `<path d="M28 34 L33 37 M42 34 L37 37" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><circle cx="32" cy="41" r="2" fill="${INK}"/><circle cx="38" cy="41" r="2" fill="${INK}"/><path d="M32 50 Q35 47 38 50" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>` +
  `${[[30, 28], [40, 56], [15, 34], [56, 30], [31, 62]].map(([x, y]) => `<path d="M${x} ${y} l-3 -2" stroke="#F3EEE6" stroke-width="1.5" stroke-linecap="round"/>`).join('')}</g>` +
  `<path d="M14 70 H56 L52 98 H18Z" fill="#D9825B"/><rect x="11" y="66" width="48" height="10" rx="3" fill="#C26E48"/></svg></div>`;
const wifi = `<svg class="mz-wifi" viewBox="0 0 60 48"><path d="M10 22a28 28 0 0 1 40 0M17 29a18 18 0 0 1 26 0" stroke="#8FA8BE" stroke-width="4.5" fill="none" stroke-linecap="round"/><circle cx="30" cy="37" r="3.5" fill="#8FA8BE"/><path d="M14 8l32 34" stroke="#E46A72" stroke-width="4.5" stroke-linecap="round"/></svg>`;
// The z's float up and wander (already on their way when the box appears, so none waits frozen), each one leaning a different way (dir -1 drifts left overall, 1 right).
const zz = (cls = '', dir = -1, lag = 0) => `<div class="mz-zz ${cls}">${[0, 1, 2].map((i) => `<span style="animation-delay:${-(i * 1 + lag).toFixed(2)}s;font-size:${16 + i * 6}px;--zx:${dir * (24 + i * 10)}px;--zw:${(i % 2 ? 1 : -1) * 12}px">z</span>`).join('')}</div>`;
const sun = `<svg class="mz-sun" viewBox="0 0 120 120"><g class="mz-rays">${[...Array(12)].map((_, i) => `<rect x="57" y="0" width="6" height="18" rx="3" fill="#F2B84B" transform="rotate(${i * 30} 60 60)"/>`).join('')}</g><circle cx="60" cy="60" r="30" fill="#F7C948"/></svg>`;
const moon = `<svg class="mz-moon" viewBox="0 0 44 44"><path d="M30 4A20 20 0 1 0 40 32 16 16 0 0 1 30 4Z" fill="#F4E3A1"/></svg>`;

// Hungry: little daydreams of food bobbing about, drawn flat like the cookie (and the bowl you share when you're both hungry).
const FOOD = {
  ramen: `<svg viewBox="0 0 60 50"><path d="M38 4 L52 20 M44 2 L56 18" stroke="#8B5E34" stroke-width="3" stroke-linecap="round"/><path d="M12 20 q4 -6 8 0 t8 0 t8 0 t8 0" stroke="#F4D98A" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="22" cy="18" rx="7" ry="5" fill="#fff"/><circle cx="22" cy="18" r="3" fill="#F2B84B"/><path d="M5 21 H55 C55 37 44 46 30 46 C16 46 5 37 5 21Z" fill="#E46A72"/><path d="M12 30 H48" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="5 4" opacity=".7"/></svg>`,
  croissant: `<svg viewBox="0 0 60 44"><path d="M4 30 C2 22 8 16 14 18 L20 34 C12 38 6 36 4 30Z M56 30 C58 22 52 16 46 18 L40 34 C48 38 54 36 56 30Z" fill="#D48F48"/><path d="M13 15 C16 9 22 8 25 10 L27 36 C22 37 19 36 16 34Z M47 15 C44 9 38 8 35 10 L33 36 C38 37 41 36 44 34Z" fill="#E7A95E"/><path d="M24 8 C27 4 33 4 36 8 L34 37 C31 38 29 38 26 37Z" fill="#F0BE73"/><path d="M15 20 L20 33 M45 20 L40 33 M25 11 L26.5 35 M35 11 L33.5 35" stroke="#B8742F" stroke-width="1.6" stroke-linecap="round" opacity=".6"/></svg>`,
  coffee: `<svg viewBox="0 0 54 50"><path d="M16 4 q-4 5 0 9 M26 2 q-4 5 0 9" stroke="#B48A55" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M38 24 h4 a8 8 0 0 1 0 16 h-5" stroke="#8FA8BE" stroke-width="5" fill="none"/><path d="M4 18 H40 V34 C40 42 33 47 22 47 C11 47 4 42 4 34Z" fill="#8FA8BE"/><ellipse cx="22" cy="18" rx="18" ry="4.5" fill="#6B4226"/></svg>`,
  pizza: `<svg viewBox="0 0 50 56"><path d="M7 10 Q25 3 43 10 L25 53Z" fill="#F2CF63"/><path d="M5 9 Q25 0 45 9" stroke="#D9952B" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="20" cy="19" r="4.5" fill="#E0482F"/><circle cx="31" cy="25" r="4" fill="#E0482F"/><circle cx="24" cy="35" r="3.5" fill="#E0482F"/></svg>`,
  onigiri: `<svg viewBox="0 0 54 50"><path d="M27 3 C34 3 52 34 50 41 C48 48 6 48 4 41 C2 34 20 3 27 3Z" fill="#fff" stroke="#CDBB9E" stroke-width="3"/><rect x="17" y="30" width="20" height="17" rx="2" fill="#2F3B33"/></svg>`,
  donut: `<svg viewBox="0 0 50 50"><path d="M25 3a22 22 0 1 0 .01 0Z M25 18a7 7 0 1 1 -.01 0Z" fill="#DCA567" fill-rule="evenodd"/><path d="M25 7 q5 -1 8 2 q5 1 6 6 q4 4 2 9 q1 6 -4 9 q-3 5 -9 4 q-5 2 -9 -2 q-6 -1 -7 -7 q-3 -4 0 -9 q0 -6 6 -8 q3 -4 7 -4Z M25 18a7 7 0 1 1 -.01 0Z" fill="#F98DCB" fill-rule="evenodd"/>${[[17, 13, 30, '#fff'], [33, 14, -40, '#F2CF63'], [37, 30, 60, '#8FA8BE'], [15, 32, -20, '#F2CF63'], [26, 38, 10, '#fff']].map(([x, y, a, c]) => `<rect x="${x - 3}" y="${y - 1}" width="6" height="2.2" rx="1.1" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`).join('')}</svg>`,
};
// A little menu card for her to look over, a pen ring hopping from dish to dish while she makes up her mind.
const MENU = [['croissant', 'Croissant'], ['pizza', 'Pizza'], ['onigiri', 'Onigiri'], ['coffee', 'Coffee']];
const munchies = () => `<div class="mz-menu"><b>Menú</b><ul>${MENU.map(([f, n]) => `<li><span>${FOOD[f]}</span>${n}</li>`).join('')}</ul>` +
  `<svg class="mz-pick" viewBox="0 0 90 24"><g stroke="#E0482F" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M78 2.5 C60 0.8 34 2.6 16 5.5 C6 7.4 2.2 11.5 4.6 16 C7.5 20.5 24 22.8 44 22 C62 21.4 80 19.6 85 14.6 C88.6 10.6 84 6.6 72 4.6 C60 2.8 42 4.4 30 7.2 C24 8.6 20 10 18.5 11" stroke-width="2.2"/><path d="M86.5 13 C87.5 9.5 85 7.5 80 6" stroke-width="1.4" opacity=".75"/></g></svg></div>`;
const bigBowl = `<div class="mz-bowl"><div class="mz-wisps">${[0, 1, 2].map((i) => `<svg viewBox="0 0 20 60" style="animation-delay:${-(i * 1.1).toFixed(1)}s"><path d="M10 58 C2 46 18 38 10 26 C2 14 16 8 10 2" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`).join('')}</div>` +
  `<svg viewBox="0 0 170 92"><path d="M112 6 L150 50 M124 2 L160 44" stroke="#8B5E34" stroke-width="5" stroke-linecap="round"/>` +
  `<path d="M24 40 q6 -9 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0" stroke="#F4D98A" stroke-width="6" fill="none" stroke-linecap="round"/>` +
  `<ellipse cx="52" cy="36" rx="13" ry="9" fill="#fff"/><circle cx="52" cy="36" r="5.5" fill="#F2B84B"/><rect x="74" y="18" width="20" height="22" rx="2" fill="#2F3B33" transform="rotate(-8 84 29)"/>` +
  `<circle cx="112" cy="36" r="10" fill="#fff"/><path d="M112 36 m-5 0 a5 5 0 1 1 5 5 a3 3 0 1 1 -3 -3" stroke="#F98DCB" stroke-width="2.5" fill="none" stroke-linecap="round"/>` +
  `<path d="M6 42 H164 C164 72 132 90 85 90 C38 90 6 72 6 42Z" fill="#E46A72"/><path d="M26 60 H144" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="8 7" opacity=".7"/></svg></div>`;

// What each mood puts behind and in front of the character.
const SCENES = {
  neutral: { back: () => `<div class="mz-drift">${cloudShape('rgba(255,255,255,.75)', 124)}</div>` },
  happy: { back: () => sun + twinkles([[16, 46], [62, 58], [30, 74], [96, 50]], '#F2B84B', (i) => 14 + i * 2) + `<div class="mz-garden">${flower('#fff', 46, 0)}${flower('#8FA8BE', 62, -.8)}${flower('#fff', 38, -1.6)}${flower('#F7C948', 54, -2.2)}</div>` },
  excited: { back: () => `<div class="mz-confetti">${[...Array(18)].map((_, i) => `<i style="left:${rnd(0, 100).toFixed(1)}%;background:${['#F98DCB', '#F2B84B', '#8FA8BE', '#8E9C4C', '#E0482F'][i % 5]};--sx:${rnd(-30, 30).toFixed(0)}px;animation-duration:${rnd(2.4, 4).toFixed(2)}s;animation-delay:${-rnd(0, 4).toFixed(2)}s"></i>`).join('')}</div>` },
  horny: {
    back: () => `<div class="mz-steamup">${[...Array(9)].map(() => { const z = rnd(30, 80).toFixed(0); return `<i style="left:${rnd(-5, 95).toFixed(1)}%;bottom:${rnd(-50, -10).toFixed(0)}px;width:${z}px;height:${z}px;animation-duration:${rnd(4, 8).toFixed(2)}s;animation-delay:${-rnd(0, 8).toFixed(2)}s"></i>`; }).join('')}</div>`,
    front: () => `<div class="mz-fog"></div>`,
  },
  tired: { back: () => moon + twinkles([[24, 30], [60, 72], [14, 84], [96, 40], [40, 92], [120, 60]], '#F4E3A1'), front: () => zz() },
  stressed: { back: () => `<div class="mz-scribble">${scribble()}</div><span class="mz-drip">${drop('#7FB2E5', 14)}</span>` },
  sad: { back: () => `<div class="mz-rc" style="left:36%;top:-14px;width:120px">${sadCloud()}</div><div class="mz-rc" style="right:-20px;top:-22px;width:150px">${sadCloud('#8696A9')}</div><div class="mz-rc" style="left:-30px;top:-30px;width:110px">${sadCloud('#A3B1C0')}</div>` + rainAll() },
  grumpy: { back: () => `<div class="mz-grumble">${grumpCloud()}</div>` + cactus(), front: () => `<div class="mz-steam">${[0, 1, 2].map((i) => `<i style="left:${i * 14}px;--sx:${(i - 1) * 14}px;animation-delay:${-(i * .08).toFixed(2)}s"></i>`).join('')}</div>` },
  disconnected: { back: () => `<div class="mz-static"></div>`, front: () => wifi },
  space: { back: () => `<div class="mz-bubble"></div>` },
  hungry: { back: () => munchies() },
};

// Little things worn on the head, drawn in the character's own 200 × 200 space so they move with it.
const TOP = { arch: [100, 43], cloud: [80, 78] };
export function wear(kind, mood) {
  const [x, y] = TOP[kind] || TOP.arch;
  if (mood === 'tired') return `<g transform="translate(${x - 2} ${y + 4}) rotate(-8)"><path d="M-22 2 C-20 -26 6 -40 32 -30 C44 -25 48 -12 44 0 C38 -16 22 -18 22 2 Z" fill="#8F7CC4"/><rect x="-25" y="-4" width="50" height="11" rx="5.5" fill="#fff"/><circle cx="44" cy="2" r="7" fill="#fff"/></g>`;
  // Hungry: a tummy rumble now and then, little shake lines either side of them (CSS times them with the shake).
  if (mood === 'hungry') {
    const [l, r, y] = kind === 'arch' ? [30, 170, 128] : [10, 192, 160];
    const mark = (x, s) => `<path d="M${x} ${y - 11} Q${x - 6 * s} ${y} ${x} ${y + 11}"/><path d="M${x - 9 * s} ${y - 16} Q${x - 18 * s} ${y} ${x - 9 * s} ${y + 16}"/>`;
    return `<g class="mz-tum" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round">${mark(l, 1)}${mark(r, -1)}</g>`;
  }
  if (mood === 'space') {
    const [l, r, cy, top] = kind === 'arch' ? [38, 162, 112, 22] : [20, 188, 160, 46];
    return `<path d="M${l} ${cy - 10} C${l} ${top} ${r} ${top} ${r} ${cy - 10}" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="${l - 11}" y="${cy - 20}" width="22" height="40" rx="10" fill="${INK}"/><rect x="${r - 11}" y="${cy - 20}" width="22" height="40" rx="10" fill="${INK}"/><rect x="${l - 6}" y="${cy - 13}" width="12" height="26" rx="6" fill="#F98DCB"/><rect x="${r - 6}" y="${cy - 13}" width="12" height="26" rx="6" fill="#F98DCB"/>`;
  }
  return '';
}
// A character with whatever the mood has them wearing.
export const dressed = (kind, mood, face = mood, label = '') => character(kind, face, { label }).replace(/<\/svg>\s*$/, `${wear(kind, mood)}</svg>`);

// The box's layers for one person's mood. Returns '' parts for no mood.
export function scene(mood) {
  const s = SCENES[mood];
  if (!s) return { back: '', front: '' };
  reseed(SCENE_MOODS.indexOf(mood) * 977 + 13);
  return { back: s.back ? s.back() : '', front: s.front ? s.front() : '' };
}

// ── both in the same mood ──
const blanket = `<svg class="mz-blanket" viewBox="0 0 410 110"><path d="M10 40 Q30 18 80 26 Q140 6 200 22 Q270 4 330 20 Q380 10 405 36 L410 110 L0 110 Z" fill="#B9A8E0"/><path d="M10 40 Q30 18 80 26 Q140 6 200 22 Q270 4 330 20 Q380 10 405 36" stroke="#8F7CC4" stroke-width="5" fill="none" stroke-linecap="round"/>${[...Array(7)].map((_, i) => `<circle cx="${40 + i * 55}" cy="${66 + (i % 2) * 16}" r="6" fill="#fff" opacity=".7"/>`).join('')}<path d="M0 60 Q205 50 410 62" stroke="#8F7CC4" stroke-width="3" stroke-dasharray="8 8" fill="none"/></svg>`;
const umbrella = `<svg class="mz-umbrella" viewBox="0 0 240 190"><path d="M120 22 V172 Q120 184 108 184 Q98 184 98 174" stroke="#3B3B3B" stroke-width="5" fill="none" stroke-linecap="round"/>` +
  `<path d="M8 82 C14 40 62 18 120 18 C178 18 226 40 232 82 Q214 68 194 82 Q176 66 157 82 Q139 66 120 82 Q101 66 83 82 Q64 66 46 82 Q26 68 8 82Z" fill="#F2B84B"/>` +
  `<path d="M120 18 C96 34 84 60 83 82 M120 18 C144 34 156 60 157 82 M120 18 C70 26 46 54 46 82 M120 18 C170 26 194 54 194 82" stroke="#D9952B" stroke-width="2.5" fill="none"/><circle cx="120" cy="16" r="5" fill="#3B3B3B"/></svg>`;
const can = (x, y, face) => `<g transform="translate(${x} ${y})"><rect x="-13" y="-11" width="26" height="22" rx="3" fill="#C3C8CE"/><rect x="-13" y="-11" width="5" height="22" rx="2" fill="#9AA1A9"/><rect x="8" y="-11" width="5" height="22" rx="2" fill="#9AA1A9"/><ellipse cx="${face * 13}" cy="0" rx="4" ry="11" fill="#6E757D"/></g>`;
const cans = `<svg class="mz-cans" viewBox="0 0 110 90"><path d="M43 26 Q62 90 82 62" stroke="#B48A55" stroke-width="2.2" fill="none" stroke-linecap="round"/>${can(32, 24, -1)}${can(95, 60, 1)}</svg>`;
const bunting = () => `<svg class="mz-bunting" viewBox="0 0 400 40" preserveAspectRatio="none"><path d="M-4 0 Q200 30 404 0" stroke="${INK}" stroke-width="1.5" fill="none" opacity=".5"/>${[...Array(10)].map((_, i) => { const x = 20 + i * 38, y = 4 + 26 * Math.sin(Math.PI * x / 400) * .5; return `<path d="M${x - 9} ${y} L${x + 9} ${y} L${x} ${y + 16}Z" fill="${['#F98DCB', '#F2B84B', '#8FA8BE', '#8E9C4C'][i % 4]}"/>`; }).join('')}</svg>`;
const dnd = `<div class="mz-dnd"><svg viewBox="0 0 90 120"><circle cx="45" cy="8" r="4" fill="#3B3B3B"/><path d="M45 8 L20 40 M45 8 L70 40" stroke="#3B3B3B" stroke-width="2"/><rect x="6" y="38" width="78" height="76" rx="10" fill="#fff"/><text x="45" y="66" text-anchor="middle" font-family="Figtree" font-weight="900" font-size="14" fill="#E0482F">DO NOT</text><text x="45" y="84" text-anchor="middle" font-family="Figtree" font-weight="900" font-size="14" fill="#E0482F">DISTURB</text><path d="M10 3c1-1 2-2 2-3.5A3.5 3.5 0 0 0 8.5 -4c-1 0-2 .5-2.5 1.2-.5-.7-1.5-1.2-2.5-1.2A3.5 3.5 0 0 0 0 -.5c0 1.5 1 2.5 2 3.5l4 4z" transform="translate(39 96)" fill="#FF5FA2"/></svg></div>`;
const puff = `<div class="mz-puff"><svg viewBox="0 0 320 210">${[[160, 110, 80], [90, 120, 60], [230, 118, 62], [120, 70, 56], [200, 72, 58], [160, 50, 50], [50, 150, 40], [270, 150, 42], [160, 160, 60]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</svg><span class="mz-puff-say"></span></div>`;

// faceA is Shuen's arch on the left, faceB Claudia's cloud on the right.
const PAIRS = {
  tired: { faceA: 'space', faceB: 'space', lean: true, back: () => SCENES.tired.back(), front: () => blanket + zz('mz-zz-a', -.6) + zz('mz-zz-b', .8, .5) },
  happy: { back: () => SCENES.happy.back() },
  excited: { alt: true, back: () => bunting() + SCENES.excited.back() },
  sad: { lean: true, back: () => rainAll(40) + umbrella },
  grumpy: { faceA: 'away-l', faceB: 'away-r', back: () => `<div class="mz-grumble mz-g1">${grumpCloud()}</div><div class="mz-grumble mz-g2">${grumpCloud(false)}</div><div class="mz-grumble mz-g3">${grumpCloud(false)}</div>` },
  stressed: { back: () => puff },
  neutral: { faceA: 'look-r', faceB: 'look-l', back: () => SCENES.neutral.back() },
  disconnected: { faceA: 'look-r', faceB: 'look-l', apart: true, back: () => SCENES.disconnected.back(), front: () => cans },
  space: { apart: true, back: () => `<div class="mz-bubble mz-b1"></div><div class="mz-bubble mz-b2"></div>`, front: () => `<span class="mz-mini-heart">${heart('#FF5FA2', 26)}</span>` },
  hungry: { faceA: 'hungry-r', faceB: 'hungry-l', front: () => bigBowl },
  horny: { back: () => `<div class="mz-rise">${[...Array(7)].map(() => `<i style="left:${rnd(45, 95).toFixed(1)}%;--sx:${rnd(-30, 30).toFixed(0)}px;animation-duration:${rnd(3.5, 6).toFixed(2)}s;animation-delay:${-rnd(0, 6).toFixed(2)}s">${heart('#FF5FA2', rnd(14, 24).toFixed(0))}</i>`).join('')}</div>`, front: () => dnd },
};
// Pupils moved to one side, built from the real eye shapes.
const shiftPupils = (svg, dx) => svg.replace(/<circle cx="([\d.]+)" cy="([\d.]+)" r="8"/g, (m, x, y) => `<circle cx="${+x + dx}" cy="${y}" r="8"`);
function pairFace(kind, f, mood, label) {
  if (f === 'look-l') return character(kind, 'peek', { label });
  if (f === 'look-r') return shiftPupils(character(kind, 'peek', { label }), 14);
  if (f === 'away-l' || f === 'away-r') return shiftPupils(character(kind, 'hangry', { label }), f === 'away-l' ? -7 : 7);
  return dressed(kind, mood, f || mood, label);
}
export function pairScene(mood) {
  const p = PAIRS[mood];
  if (!p) return null;
  reseed(SCENE_MOODS.indexOf(mood) * 131 + 7);
  return {
    back: p.back ? p.back() : '', front: p.front ? p.front() : '',
    cls: `${p.apart ? 'mz-apart' : ''} ${p.alt ? 'mz-alt' : ''} ${p.lean ? 'mz-lean' : ''}`,
    face: (kind, label) => pairFace(kind, kind === 'arch' ? p.faceA : p.faceB, mood, label),
  };
}

// ── tapping a character ──
// At first, each mood has its own reaction. Keep tapping and the usual getting-annoyed takes over.
export const MOOD_TAP = {
  happy: { move: 'mz-giggle', fx: 'sparks' },
  excited: { move: 'mz-wiggle', fx: 'confetti' },
  horny: { move: 'mz-shimmy', fx: 'hearts', redraw: true },
  tired: { move: 'mz-yawn', face: 'space' },
  stressed: { move: 'mz-eep', fx: 'sweat' },
  sad: { move: 'mz-sniffle', fx: 'tear' },
  grumpy: { move: 'mz-huff', fx: 'steam', face: 'cross' },
  disconnected: { move: 'mz-huh', face: 'peekup' },
  space: { move: 'mz-duck' },
  hungry: { move: 'mz-tummy', fx: 'food' },
};
const MOVES = Object.values(MOOD_TAP).map((t) => t.move);
function bits(box, x, y, kind) {
  const add = (html, cls, style) => { const e = document.createElement('span'); e.className = `mz-p ${cls}`; e.innerHTML = html; Object.assign(e.style, style); box.append(e); setTimeout(() => e.remove(), 1300); };
  const burst = (mk, n = 6) => { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() * 2.4 - 1.2), d = 40 + Math.random() * 40; add(mk(i), 'mz-pop', { left: `${x}px`, top: `${y}px`, '--dx': `${Math.cos(a) * d}px`, '--dy': `${Math.sin(a) * d}px`, '--rot': `${Math.random() * 180 - 90}deg` }); } };
  if (kind === 'hearts') burst(() => heart('#FF5FA2', 14 + Math.random() * 8));
  if (kind === 'sparks') burst((i) => spark(i % 2 ? '#F98DCB' : '#F2B84B', 12 + Math.random() * 8), 7);
  if (kind === 'confetti') burst((i) => `<i style="display:block;width:8px;height:12px;border-radius:2px;background:${['#F98DCB', '#F2B84B', '#8FA8BE', '#8E9C4C', '#E0482F'][i % 5]}"></i>`, 14);
  if (kind === 'food') burst((i) => `<span style="display:block;width:${24 + (i % 2) * 6}px">${FOOD[['pizza', 'donut', 'onigiri', 'croissant'][i % 4]]}</span>`, 4);
  if (kind === 'sweat') add(drop('#7FB2E5', 16), 'mz-fall', { left: `${x + 30}px`, top: `${y - 10}px` });
  if (kind === 'tear') add(drop('#7FB2E5', 14), 'mz-fall', { left: `${x - 20}px`, top: `${y + 20}px` });
  if (kind === 'steam') burst(() => `<i style="display:block;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.9)"></i>`, 4);
}
// Swap the eyes for a moment (only while they aren't busy getting annoyed).
// A face that should outlast a redraw (her smile while she eats your cookie): the app puts it back after each one.
let held = [];
const holdFace = (kind, face, ms) => { held = held.filter((h) => h.kind !== kind && h.until > Date.now()).concat({ kind, face, until: Date.now() + ms }); };
export function keepFace(root) {
  held = held.filter((h) => h.until > Date.now());
  for (const h of held) {
    const ch = root.querySelector(`.panel-top .panel-char[data-kind="${h.kind}"]`);
    if (ch) blinkFace(ch, h.kind, h.face, h.until - Date.now());
  }
}
function blinkFace(ch, kind, face, ms = 1400) {
  const g = ch.querySelector('.ch-eyes');
  if (!g || g.dataset.calm != null) return;
  const was = g.innerHTML;
  const tmp = document.createElement('div'); tmp.innerHTML = character(kind, face);
  const eyes = tmp.querySelector('.ch-eyes'); if (!eyes) return;
  g.innerHTML = eyes.innerHTML;
  setTimeout(() => { if (g.isConnected && g.dataset.calm == null) g.innerHTML = was; }, ms);
}
// Same mood, and both of you get poked at once (one finger on each): you both get cross, huff and fume.
const FUME = `<svg viewBox="0 0 24 24" width="26" height="26"><path d="M9 3v4a2 2 0 0 1-2 2H3M15 3v4a2 2 0 0 0 2 2h4M9 21v-4a2 2 0 0 0-2-2H3M15 21v-4a2 2 0 0 1 2-2h4" stroke="#E0482F" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
export function bothCross(box) {
  const r = box.getBoundingClientRect();
  box.querySelectorAll('.panel-char').forEach((ch, i) => {
    const kind = ch.dataset.kind;
    ch.classList.remove(...MOVES, 'mz-fume'); void ch.offsetWidth; ch.classList.add('mz-fume');
    ch.addEventListener('animationend', () => ch.classList.remove('mz-fume'), { once: true });
    blinkFace(ch, kind, 'cross', 2200); holdFace(kind, 'cross', 2200);
    const c = ch.getBoundingClientRect(), x = (c.left + c.right) / 2 - r.left - 20, y = Math.max(40, c.top - r.top + 50);
    bits(box, x, y, 'steam');
    setTimeout(() => bits(box, x, y, 'steam'), 600);
    const f = document.createElement('span'); f.className = 'mz-p mz-vein'; f.innerHTML = FUME;
    f.style.cssText = `left:${x + (i ? 44 : -4)}px;top:${y - 26}px`; box.append(f); setTimeout(() => f.remove(), 2200);
  });
}
// Returns true when the mood had its own reaction.
export function moodTap(ch, mood, kind) {
  const t = MOOD_TAP[mood];
  const box = ch.closest('.panel-top');
  if (!t || !box) return false;
  ch.classList.remove(...MOVES); void ch.offsetWidth; ch.classList.add(t.move);
  ch.addEventListener('animationend', () => ch.classList.remove(t.move), { once: true });
  if (t.face) blinkFace(ch, kind, t.face);
  const r = box.getBoundingClientRect(), c = ch.getBoundingClientRect();
  if (t.fx) bits(box, (c.left + c.right) / 2 - r.left - 20, Math.max(40, c.top - r.top + 50), t.fx);
  if (t.redraw) fogT0 = performance.now();
  return true;
}

// ── horny: the box steams up like a shower door, and a little arm draws a heart in the fog ──
let fogT0 = performance.now(), fogN = 0, fogOn = null;
function heartPath(x, y, w) {
  const k = w / 110, P = (px, py) => `${(x + px * k).toFixed(1)} ${(y + py * k).toFixed(1)}`;
  return `M${P(55, 100)} C${P(10, 70)} ${P(0, 40)} ${P(15, 22)} C${P(30, 4)} ${P(50, 12)} ${P(55, 30)} C${P(60, 12)} ${P(80, 4)} ${P(95, 22)} C${P(110, 40)} ${P(100, 70)} ${P(55, 100)}`;
}
export function setupFog(root) {
  const wrap = root.querySelector('.panel-top .mz-fog');
  if (!wrap) { fogOn = null; return; }
  const box = wrap.closest('.panel-top'), chr = box.querySelector('.panel-char');
  const W = box.clientWidth, H = box.clientHeight, n = ++fogN;
  if (!chr || !W) return;
  const kind = chr.dataset.kind || 'cloud', b = box.getBoundingClientRect(), r = chr.getBoundingClientRect();
  const sx = r.left - b.left + r.width * (kind === 'arch' ? .2 : .1), sy = r.top - b.top + r.height * (kind === 'arch' ? .72 : .8);
  const hw = Math.min(104, W * .3), hx = Math.max(16, Math.min(W * .3, sx - hw - 10)), hy = Math.max(80, H * .43);
  box.style.setProperty('--heart-x', `${hx + hw * .5}px`); box.style.setProperty('--heart-y', `${hy + hw * .47}px`);   // Cucharita's moon sits inside the heart
  const col = COLORS[kind] || COLORS.cloud;
  wrap.innerHTML = `<svg width="${W}" height="${H}" aria-hidden="true"><defs><mask id="mzfm${n}"><rect width="${W}" height="${H}" fill="#fff"/><path class="mz-hp" d="${heartPath(hx, hy, hw)}" stroke="#000" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/></mask><filter id="mzfb${n}"><feGaussianBlur stdDeviation="14"/></filter></defs>
    <g mask="url(#mzfm${n})"><rect class="mz-fogfill" width="${W}" height="${H}"/><g filter="url(#mzfb${n})" class="mz-fogblobs">${[...Array(10)].map((_, i) => `<circle cx="${(i * 97) % W}" cy="${(i * 53) % H}" r="${20 + (i * 7) % 30}"/>`).join('')}</g></g>
    <path class="mz-arm" stroke="${col}" stroke-width="11" fill="none" stroke-linecap="round"/><circle class="mz-tip" r="7.5" fill="${col}"/></svg>`;
  const svg = wrap.firstChild, hp = svg.querySelector('.mz-hp');
  const L = hp.getTotalLength(); hp.style.strokeDasharray = L;
  fogOn = { hp, L, arm: svg.querySelector('.mz-arm'), tip: svg.querySelector('.mz-tip'), chr, sx, sy };
  if (!fogFrame.running) { fogFrame.running = true; requestAnimationFrame(fogFrame); }
}
const CYCLE = 10000, ease = (v) => v < 0 ? 0 : v > 1 ? 1 : v * v * (3 - 2 * v);
const still = matchMedia('(prefers-reduced-motion: reduce)');
function fogFrame(now) {
  const f = fogOn;
  if (!f || !f.hp.isConnected) { fogFrame.running = false; return; }
  // reach out (0–.04), draw (.04–.28), pull back (.28–.34), then the steam takes it back (.62–.9)
  const t = still.matches ? .5 : (now - fogT0) % CYCLE / CYCLE;
  const draw = still.matches ? 1 : ease((t - .04) / .24), reach = still.matches ? 0 : t < .04 ? ease(t / .04) : t < .28 ? 1 : 1 - ease((t - .28) / .06);
  f.hp.style.strokeDashoffset = f.L * (1 - draw);
  f.hp.style.opacity = t < .62 ? 1 : 1 - ease((t - .62) / .28);
  const p = f.hp.getPointAtLength(Math.max(.01, draw) * f.L);
  const tx = f.sx + (p.x - f.sx) * reach, ty = f.sy + (p.y - f.sy) * reach;
  f.tip.setAttribute('cx', tx); f.tip.setAttribute('cy', ty);
  f.tip.style.opacity = f.arm.style.opacity = reach > .02 ? 1 : 0;
  f.arm.setAttribute('d', `M${f.sx} ${f.sy} Q${(f.sx + tx) / 2} ${Math.max(f.sy, ty) + 24} ${tx} ${ty}`);
  const svg = f.chr.querySelector('svg.ch'); if (svg) svg.style.rotate = `${reach * (-4 + Math.sin(draw * Math.PI * 4) * 2)}deg`;
  requestAnimationFrame(fogFrame);
}

// ── a hug or a snack for the other person ──
export const HUG = 'sent you a hug 🤗', SNACK = 'sent you a snack 🍪';
const arms = (col) => `<svg viewBox="0 0 230 120"><path d="M6 120 C0 60 40 40 70 64 C84 76 80 92 66 92 C52 92 50 78 40 80 C28 84 30 110 34 120Z" fill="${col}"/><path d="M224 120 C230 60 190 40 160 64 C146 76 150 92 164 92 C178 92 180 78 190 80 C202 84 200 110 196 120Z" fill="${col}"/></svg>`;
// A baked cookie, drawn flat like the rest of the box: golden dough, a darker rim, a few light flecks
// (like the dashes on the cactus) and chocolate chips.
const FLECKS = [[14, 22, -30], [24, 40, 20], [33, 29, 60], [41, 19, -10], [30, 21, 80], [16, 36, 40], [42, 39, -50]];
const COOKIE = `<circle cx="27" cy="27" r="24" fill="#C98E52"/><circle cx="26" cy="26" r="21" fill="#DCA567"/>${FLECKS.map(([x, y, a]) => `<rect x="${x - 2.2}" y="${y - .8}" width="4.4" height="1.6" rx=".8" fill="#F3D3A0" transform="rotate(${a} ${x} ${y})"/>`).join('')}${[[18, 18, 3.6], [34, 22, 3.2], [22, 34, 3.8], [37, 36, 3], [29, 13, 2.8], [40, 30, 2.2], [15, 28, 2.4]].map(([x, y, r]) => `<path d="M${x - r} ${y} q${r * .3} ${-r * 1.1} ${r} ${-r} q${r * .9} ${r * .1} ${r} ${r} q${-r * .2} ${r * .9} ${-r} ${r * .9} q${-r * .9} 0 ${-r} ${-r * .9}z" fill="#5A321A"/>`).join('')}`;
// Each chomp takes round bites out of it, from the top right, until the last chunk goes.
const BITES = [[[50, 6, 11], [56, 22, 10]], [[36, 10, 12], [44, 30, 12], [56, 40, 10]], [[22, 22, 14], [30, 40, 14], [14, 44, 10], [12, 8, 10]], [[0, 27, 30], [27, 54, 30]]];
const eat = (box, el, m, start, step = 400) => BITES.forEach((_, i) => setTimeout(() => {
  if (i === BITES.length - 1) { el.remove(); crumbs(box, m.x, m.y + 10); return; }
  el.innerHTML = cookie(i + 1); el.classList.remove('mz-chomp'); void el.offsetWidth; el.classList.add('mz-chomp'); crumbs(box, m.x, m.y + 10);
}, start + i * step));
let biteN = 0;
const cookie = (bites = 0) => { const id = `mzbite${++biteN}`; return `<svg viewBox="0 0 54 54"><defs><mask id="${id}"><rect width="54" height="54" fill="#fff"/>${BITES.slice(0, bites).flat().map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#000"/>`).join('')}</mask></defs><g mask="url(#${id})">${COOKIE}</g></svg>`; };
const crumbs = (box, x, y) => { for (let i = 0; i < 5; i++) { const e = document.createElement('span'); e.className = 'mz-p mz-crumb'; e.style.cssText = `left:${x + Math.random() * 30 - 15}px;top:${y}px;--dx:${Math.random() * 40 - 20}px;--dy:${30 + Math.random() * 30}px`; box.append(e); setTimeout(() => e.remove(), 900); } };
// Where her mouth would be: just under her eyes, kept inside the box.
const mouth = (ch, b) => {
  const e = (ch.querySelector('.ch-eyes') || ch).getBoundingClientRect();
  if (b.bottom - e.bottom > 60) return { x: (e.left + e.right) / 2 - b.left, y: e.bottom - b.top + 22 };
  // No room under her eyes (they sit near the bottom of the box, as when you're both in it): the cookie goes
  // beside her face instead, on her outer side, so it never covers her eyes or the other one's face.
  let y = Math.max(34, Math.min(b.height - 34, (e.top + e.bottom) / 2 - b.top));
  if (!ch.classList.contains('mz-b')) return { x: Math.max(30, e.left - b.left - 30), y, beside: true };
  // On the right of a pair there's little room past her eyes: tuck it against the box edge, up on her cheek if need be.
  const x = Math.min(b.width - 32, e.right - b.left + 30);
  if (x - 28 < e.right - b.left) y = Math.max(34, e.top - b.top - 22);
  return { x, y, beside: true };
};
// Plays on her character in the Home mood box when you send one.
// fromKind is whoever is sending it, so the arms are their colour.
export function playCare(panel, ch, type, fromKind, kind) {
  if (!panel || !ch) return;
  // The app redraws the page often, so the hug plays on a see-through layer laid over the box, not inside it.
  const pb = panel.getBoundingClientRect(), r = ch.getBoundingClientRect();
  const box = document.createElement('div'); box.className = 'mz-stage';
  box.style.cssText = `left:${pb.left + scrollX}px;top:${pb.top + scrollY}px;width:${pb.width}px;height:${pb.height}px`;
  document.body.append(box); setTimeout(() => box.remove(), 3000);
  const b = box.getBoundingClientRect();
  if (type === 'hug') {
    const a = document.createElement('div'); a.className = 'mz-arms';
    a.style.cssText = `left:${r.left - b.left + r.width * .08}px;width:${r.width * .84}px;bottom:${b.bottom - r.bottom + r.height * .05}px`;
    a.innerHTML = arms(COLORS[fromKind] || COLORS.arch);
    box.append(a); setTimeout(() => a.remove(), 2700);
    setTimeout(() => { blinkFace(ch, kind, 'loved'); bits(box, (r.left + r.right) / 2 - b.left - 20, Math.max(40, r.top - b.top + 50), 'hearts'); }, 400);
  } else {
    // You toss it in from your side of the box; she catches it and eats it, chomp by chomp.
    const m = mouth(ch, b), s = document.createElement('div'); s.className = 'mz-snack';
    s.style.cssText = `left:${m.x - 29}px;top:${m.y - 29}px;--fx:${29 - m.x}px;--fy:${b.height - m.y}px`;
    s.innerHTML = cookie(); box.append(s); setTimeout(() => s.remove(), 2600);
    setTimeout(() => { holdFace(kind, 'happy', 1900); blinkFace(ch, kind, 'happy', 1900); }, 700);
    eat(box, s, m, 900);
    setTimeout(() => { bits(box, m.x - 20, m.y - 40, 'hearts'); ch.classList.remove(...MOVES); void ch.offsetWidth; ch.classList.add('mz-giggle'); ch.addEventListener('animationend', () => ch.classList.remove('mz-giggle'), { once: true }); }, 2000);
  }
}
// One arrives for you: it plays on her, right in the mood box. Her own arms (a shade darker, so they show
// against her) give the air a squeeze, or she holds a cookie out and it comes your way.
const shade = (hex, k = .78) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
export function careFrom(panel, ch, type, kind) {
  if (!panel || !ch) return;
  const pb = panel.getBoundingClientRect(), r = ch.getBoundingClientRect();
  const box = document.createElement('div'); box.className = 'mz-stage';
  box.style.cssText = `left:${pb.left + scrollX}px;top:${pb.top + scrollY}px;width:${pb.width}px;height:${pb.height}px`;
  document.body.append(box); setTimeout(() => box.remove(), 3000);
  const b = box.getBoundingClientRect(), cx = (r.left + r.right) / 2 - b.left;
  if (type === 'hug') {
    const a = document.createElement('div'); a.className = 'mz-arms mz-arms-air';
    a.style.cssText = `left:${r.left - b.left + r.width * .05}px;width:${r.width * .9}px;bottom:${b.bottom - r.bottom + r.height * .02}px`;
    a.innerHTML = arms(shade(COLORS[kind] || COLORS.cloud));
    box.append(a); setTimeout(() => a.remove(), 2700);
    holdFace(kind, 'loved', 1800); blinkFace(ch, kind, 'loved', 1800);
    setTimeout(() => bits(box, cx - 20, Math.max(40, r.top - b.top + 50), 'hearts'), 500);
  } else {
    // She pops one up in front of her, gives it a wiggle for you, and you eat it, chomp by chomp.
    const m = mouth(ch, b), o = document.createElement('div'); o.className = 'mz-offer';
    const at = m.beside ? m : { x: Math.max(30, m.x - 50), y: Math.max(34, Math.min(m.y - 16, b.height - 40)) };
    o.style.cssText = `left:${at.x - 31}px;top:${at.y - 31}px`;
    o.innerHTML = cookie(); box.append(o);
    eat(box, o, at, 1300);
    holdFace(kind, 'happy', 2700); blinkFace(ch, kind, 'happy', 2700);
  }
}

// Tapping her bubble is a hint, not a send: she leans in towards you (her arms opening wide, for a hug)
// while the bubble says to hold her. Holding her is what sends it.
export function careHint(panel, ch, type, kind) {
  if (!panel || !ch) return;
  ch.classList.remove('mz-askme'); void ch.offsetWidth; ch.classList.add('mz-askme');
  ch.addEventListener('animationend', () => ch.classList.remove('mz-askme'), { once: true });
  if (type !== 'hug') return;
  const pb = panel.getBoundingClientRect(), r = ch.getBoundingClientRect();
  const box = document.createElement('div'); box.className = 'mz-stage';
  box.style.cssText = `left:${pb.left + scrollX}px;top:${pb.top + scrollY}px;width:${pb.width}px;height:${pb.height}px`;
  document.body.append(box); setTimeout(() => box.remove(), 1800);
  const b = box.getBoundingClientRect(), a = document.createElement('div'); a.className = 'mz-arms mz-arms-open';
  a.style.cssText = `left:${r.left - b.left + r.width * .05}px;width:${r.width * .9}px;bottom:${b.bottom - r.bottom + r.height * .02}px`;
  a.innerHTML = arms(shade(COLORS[kind] || COLORS.cloud));
  box.append(a);
}

// Her "¿Un abrazo?" / "¿Un snack?" bubble sits on top of her head with its tail pointing down into her,
// wherever she stands (alone or in a pair, iPhone or iPad), so it reads as her asking.
export function placeAsk(root) {
  const ask = root.querySelector('.panel-top .mz-ask');
  if (!ask) return;
  const box = ask.closest('.panel-top'), ch = box.querySelector(`.panel-char[data-kind="${ask.dataset.kind}"]`) || box.querySelector('.panel-char');
  const svg = ch?.querySelector('svg');
  if (!svg) return;
  const b = box.getBoundingClientRect(), s = (svg.querySelector('.ch-bob') || svg).getBoundingClientRect(), e = (ch.querySelector('.ch-eyes') || svg).getBoundingClientRect();   // her drawn shape, not the svg's empty margin
  const w = ask.offsetWidth, h = ask.offsetHeight;
  const tx = Math.min(b.width - 24, Math.max(24, (e.left + e.right) / 2 - b.left - 26));   // just left of her eyes' middle
  const ty = Math.max(h + 22, s.top - b.top + 16);                                            // a little way into the top of her head
  let left = Math.max(10, Math.min(b.width - w - 10, tx - w * .45));
  let top = Math.max(8, ty - h - 18);
  // Step aside from anything with a face or a shape worth seeing (the grumpy storm cloud, the sun, the moon): to the
  // left if that's clear of her name, or else just below it, still sitting on her head.
  const rel = (el) => { const p = el.getBoundingClientRect ? el.getBoundingClientRect() : el; return { l: p.left - b.left, t: p.top - b.top, r: p.right - b.left, btm: p.bottom - b.top }; };
  const hits = (x, y, o) => x + w > o.l && x < o.r && y + h > o.t && y < o.btm;
  const props = [...box.querySelectorAll('.mz-grumble, .mz-sun, .mz-moon')].map((k) => rel(k.querySelector('.mz-gc') || k));   // the cloud itself, not its bolt
  const words = [...box.querySelectorAll('.panel-name, .panel-sub')].map((el) => { const r = document.createRange(); r.selectNodeContents(el); return rel(r.getBoundingClientRect()); });   // the words, not the whole line
  const blocked = props.filter((o) => hits(left, top, o));
  if (blocked.length) {
    const sx = Math.max(10, Math.min(...blocked.map((o) => o.l)) - w - 6);
    if (![...props, ...words].some((o) => hits(sx, top, o))) left = sx;
    else top = Math.min(b.height - h - 30, e.top - b.top - h - 22, Math.max(...blocked.map((o) => o.btm)) + 2);   // but never down over her brows
  }
  ask.style.cssText = `left:${left}px;top:${top}px;right:auto;--tail:${Math.max(14, Math.min(w - 26, tx - left - 9))}px`;
}
