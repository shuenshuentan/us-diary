// Two simple flat characters, one each. Each has a fixed colour; the mood lives in the eyes.
// 'arch' = Shuen (a tall rounded arch with round glasses), 'cloud' = Claudia (a puffy cloud).
// Both have flat bottoms so they can peek up from the edge of a card or the screen.

export const MOODS = [
  { key: 'neutral', label: 'Neutral' },
  { key: 'happy', label: 'Happy' },
  { key: 'excited', label: 'Excited' },
  { key: 'horny', label: 'Horny' },
  { key: 'tired', label: 'Tired' },
  { key: 'hungry', label: 'Hungry' },
  { key: 'stressed', label: 'Stressed' },
  { key: 'sad', label: 'Sad' },
  { key: 'grumpy', label: 'Grumpy' },
  { key: 'disconnected', label: 'Disconnected' },
  { key: 'space', label: 'Need space' },
];
// Ideas for more moods; any of these can be moved into MOODS above.
export const MORE_MOODS = [
  { key: 'missing', label: 'Missing you' },
  { key: 'cuddly', label: 'Cuddly' },
  { key: 'hangry', label: 'Hangry' },
  { key: 'busy', label: 'Busy' },
  { key: 'sick', label: 'Unwell' },
];
export const moodOf = (key) => [...MOODS, ...MORE_MOODS].find((m) => m.key === key);
export const COLORS = { arch: '#8E9C4C', cloud: '#F98DCB' };

const K = '#1E1E1E';
// A circle as a path (counter-clockwise, so overlapping shapes join up).
const circ = (cx, cy, r) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
const box = (x1, y1, x2, y2) => `M${x1} ${y1} V${y2} H${x2} V${y1} Z`;

// Head outlines in a 200 × 200 box; y=200 is the bottom edge.
// `wide` versions fill the full width so they can run edge to edge on a page.
export function headPath(kind, wide = false) {
  if (kind === 'cloud') {
    // Smooth outlines: round bumps joined by small rounded dips (made with cloudgen/gen.py).
    return wide
      ? 'M-32 200 L-32 132 A42 42 0 0 1 17.3 90.6 A6 6 0 0 0 24.3 85.4 A42 42 0 0 1 88.6 54.6 A6 6 0 0 0 96.7 53.1 A46 46 0 0 1 179.9 76.8 A6 6 0 0 0 186.7 82.4 A40 40 0 0 1 232 122 L232 200 Z'
      : 'M28 200 A20 20 0 0 1 8 180 A22 22 0 0 1 17.9 161.6 A5 5 0 0 0 19.8 155.6 A26 26 0 0 1 41.7 120.1 A5 5 0 0 0 46.3 114.5 A38 38 0 0 1 106.5 79.4 A5 5 0 0 0 112.9 79.1 A34 34 0 0 1 169.7 108.8 A5 5 0 0 0 172.7 114.1 A28 28 0 0 1 186.2 154.1 A5 5 0 0 0 187.4 160.6 A22 22 0 0 1 196 178 A22 22 0 0 1 174 200 Z';
  }
  return wide
    ? 'M0 200 V112 C0 56 44 26 100 26 C156 26 200 56 200 112 V200 Z'
    : 'M38 200 V106 C38 68 66 42 100 42 C134 42 162 68 162 106 V200 Z';
}
// Where the eyes sit on each head.
export const EYES = { cloud: [[80, 152], [124, 152]], arch: [[74, 120], [126, 120]] };

function eyes(kind, mood) {
  const [[lx, ly], [rx, ry]] = EYES[kind] || EYES.arch;
  const specs = kind === 'arch';
  const r = 16;   // the same eye size for both characters
  const round = (x, y, dx = 0, dy = 0, pr = r / 2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + dx}" cy="${y + dy}" r="${pr}" fill="${K}"/>`;
  const arc = (x, y) => `<path d="M${x - 12} ${y + 4} Q${x} ${y - 10} ${x + 12} ${y + 4}" stroke="${K}" stroke-width="5.5" stroke-linecap="round" fill="none"/>`;
  const lid = (x, y, dy = 4) => `<path d="M${x - r} ${y} A${r} ${r} 0 0 0 ${x + r} ${y} Z" fill="#fff"/><circle cx="${x}" cy="${y + dy}" r="7" fill="${K}" clip-path="url(#lid${++clipN})"/><clipPath id="lid${clipN}"><path d="M${x - r} ${y} A${r} ${r} 0 0 0 ${x + r} ${y} Z"/></clipPath><path d="M${x - r - 1} ${y} H${x + r + 1}" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`;
  // Tired: heavy lids that droop down towards the outer corners (a flat lid reads as cross), pupils low.
  const sleepy = (x, y, out) => {
    const lo = y + 6, hi = y - 1, [ya, yb] = out < 0 ? [lo, hi] : [hi, lo], id = `sl${++clipN}`;
    return `<clipPath id="${id}"><path d="M${x - r - 2} ${ya} L${x + r + 2} ${yb} V${y + r + 2} H${x - r - 2} Z"/></clipPath>` +
      `<g clip-path="url(#${id})"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + out * 1.5}" cy="${y + 9}" r="6.5" fill="${K}"/></g>` +
      `<path d="M${x - r - 1} ${ya} L${x + r + 1} ${yb}" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`;
  };
  const soft = (x, y) => `<path d="M${x - 11} ${y - 2} Q${x} ${y + 8} ${x + 11} ${y - 2}" stroke="${K}" stroke-width="5.5" stroke-linecap="round" fill="none"/>`;
  const by = specs ? 32 : 26;
  const brow = (x, y, tilt) => `<path d="M${x - 12} ${y - by + tilt} L${x + 12} ${y - by - tilt}" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`;
  const half = (x, y, dx = 0) => `<path d="M${x - r} ${y} A${r} ${r} 0 0 0 ${x + r} ${y} Z" fill="#fff"/><circle cx="${x + dx}" cy="${y + 4}" r="7" fill="${K}" clip-path="url(#hf${++clipN})"/><clipPath id="hf${clipN}"><path d="M${x - r} ${y} A${r} ${r} 0 0 0 ${x + r} ${y} Z"/></clipPath><path d="M${x - r - 1} ${y} H${x + r + 1}" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`;
  const shut = (x, y) => `<path d="M${x - 12} ${y} H${x + 12}" stroke="${K}" stroke-width="5.5" stroke-linecap="round"/>`;
  const cheek = (x, y) => `<ellipse cx="${x}" cy="${y + (specs ? 28 : 22)}" rx="10" ry="6" fill="#FF5FA2" opacity=".4"/>`;
  let out;
  switch (mood) {
    case 'happy': out = arc(lx, ly) + arc(rx, ry); break;
    case 'loved': out = arc(lx, ly) + arc(rx, ry) + cheek(lx - 6, ly) + cheek(rx + 6, ry); break;
    case 'calm': out = soft(lx, ly) + soft(rx, ry); break;
    case 'excited': out = round(lx, ly, 0, -3, r * .6) + round(rx, ry, 0, -3, r * .6) + `<circle cx="${lx + 3}" cy="${ly - 7}" r="3" fill="#fff"/><circle cx="${rx + 3}" cy="${ry - 7}" r="3" fill="#fff"/>`; break;
    case 'silly': out = round(lx, ly, -5, -5) + round(rx, ry, 5, 5); break;
    case 'tired': out = sleepy(lx, ly, -1) + sleepy(rx, ry, 1); break;
    case 'stressed': out = round(lx, ly, 0, 0, 4) + round(rx, ry, 0, 0, 4) + brow(lx, ly, -3) + brow(rx, ry, 3); break;
    case 'down': out = round(lx, ly, 0, 7) + round(rx, ry, 0, 7); break;   // looking down at something below
    case 'sad': out = round(lx, ly, -2, 5) + round(rx, ry, 2, 5) + brow(lx, ly, 4) + brow(rx, ry, -4); break;
    case 'horny': out = half(lx, ly, 6) + half(rx, ry, 6) + `<path d="M${rx - 12} ${ry - by - 6} Q${rx} ${ry - by - 14} ${rx + 12} ${ry - by - 6}" stroke="${K}" stroke-width="5" stroke-linecap="round" fill="none"/>` + cheek(lx - 6, ly) + cheek(rx + 6, ry); break;
    case 'missing': out = round(lx, ly, 0, -4, r * .62) + round(rx, ry, 0, -4, r * .62) + `<circle cx="${lx + 3}" cy="${ly - 8}" r="3" fill="#fff"/><circle cx="${rx + 3}" cy="${ry - 8}" r="3" fill="#fff"/>` + brow(lx, ly, 4) + brow(rx, ry, -4); break;
    case 'cuddly': out = arc(lx, ly) + arc(rx, ry) + cheek(lx - 6, ly) + cheek(rx + 6, ry); break;
    // Big shiny hopeful eyes, looking up and over at the food floating by (or, as a pair, down into the bowl between you).
    case 'hungry': case 'hungry-l': case 'hungry-r': {
      const [dx, dy] = mood === 'hungry' ? [-6, 1] : [mood === 'hungry-l' ? -4 : 4, 4];
      out = round(lx, ly, dx, dy, r * .62) + round(rx, ry, dx, dy, r * .62) + `<circle cx="${lx + dx + 3}" cy="${ly + dy - 4}" r="3" fill="#fff"/><circle cx="${rx + dx + 3}" cy="${ry + dy - 4}" r="3" fill="#fff"/>`;
      break;
    }
    case 'hangry': out = round(lx, ly, 0, 2) + round(rx, ry, 0, 2) + brow(lx, ly, -6) + brow(rx, ry, 6); break;
    case 'space': out = shut(lx, ly) + shut(rx, ry); break;
    case 'disconnected': out = round(lx, ly, -6, 3) + round(rx, ry, -6, 3) + brow(lx, ly, 0) + brow(rx, ry, 0); break;   // gazing off, a bit far away
    case 'busy': out = round(lx, ly, 7, 0) + round(rx, ry, 7, 0) + brow(lx, ly, 0) + brow(rx, ry, 0); break;
    case 'meh': out = half(lx, ly, 0) + half(rx, ry, 0); break;   // flat, unimpressed half-lids
    case 'cross': out = half(lx, ly, 0) + half(rx, ry, 0) + brow(lx, ly + 3, -7) + brow(rx, ry + 3, 7) + `<ellipse cx="${lx - 6}" cy="${ly + (specs ? 28 : 22)}" rx="11" ry="6" fill="#E0482F" opacity=".35"/><ellipse cx="${rx + 6}" cy="${ry + (specs ? 28 : 22)}" rx="11" ry="6" fill="#E0482F" opacity=".35"/>`; break;
    case 'grumpy': out = half(lx, ly, 0) + half(rx, ry, 0) + brow(lx, ly, -2) + brow(rx, ry, 2); break;
    case 'sick': out = shut(lx, ly) + shut(rx, ry) + `<ellipse cx="${lx - 6}" cy="${ly + (specs ? 28 : 22)}" rx="10" ry="6" fill="#9CC45A" opacity=".55"/><ellipse cx="${rx + 6}" cy="${ry + (specs ? 28 : 22)}" rx="10" ry="6" fill="#9CC45A" opacity=".55"/>`; break;
    case 'lookr': out = round(lx, ly, 7, 1) + round(rx, ry, 7, 1); break;    // looking across at each other
    case 'lookl': out = round(lx, ly, -7, 1) + round(rx, ry, -7, 1); break;
    case 'peekup': out = round(lx, ly, 0, -7) + round(rx, ry, 0, -7); break;
    case 'peek': out = round(lx, ly, -7, 1) + round(rx, ry, -7, 1); break;
    default: out = round(lx, ly) + round(rx, ry);
  }
  return out + glasses(kind);
}
// Round glasses: two frames, a bridge and little arms reaching to the sides of the head.
function glasses(kind) {
  if (kind !== 'arch') return '';
  const [[lx, ly], [rx, ry]] = EYES.arch;
  const R = 22;
  return `<g fill="none" stroke="${K}" stroke-width="5.5" stroke-linecap="round">
    <circle cx="${lx}" cy="${ly}" r="${R}"/><circle cx="${rx}" cy="${ry}" r="${R}"/>
    <path d="M${lx + R} ${ly - 3} Q100 ${ly - 10} ${rx - R} ${ry - 3}"/>
    <path d="M${lx - R} ${ly - 4} L${lx - R - 16} ${ly - 8}"/><path d="M${rx + R} ${ry - 4} L${rx + R + 16} ${ry - 8}"/></g>`;
}

// Tap a character over and over and it slowly gets fed up. One face that can sit anywhere between calm and cross,
// so the eyes and brows can glide from one to the other instead of swapping:
// t = 0 open eyes, 1 lids half down (unimpressed), 2 brows in (grumpy), 3 brows steep and red cheeks (cross).
// shut = 0..1 closes the eyes for a blink.
let clipN = 0;
export function annoyFace(kind, t, shut = 0) {
  const [[lx, ly], [rx, ry]] = EYES[kind] || EYES.arch;
  const specs = kind === 'arch', r = 16, by = specs ? 32 : 26;
  const cl = (v) => Math.max(0, Math.min(1, v));
  const lid = cl(t), drop = Math.max(lid, shut) * r, low = r * (1 - .88 * shut);
  const eye = (x, y) => {
    // The lid's edge line fades out as the lid lifts, so no line sweeps up across the eye.
    const yl = y - r + Math.max(drop, .05), c = Math.sqrt(Math.max(0, r * r - (yl - y) ** 2)), id = `af${++clipN}`;
    // The white of the eye below the lid: the top of the circle down to the lid, and a bottom that flattens when shutting.
    const seg = `M${x - c} ${yl} A${r} ${r} 0 0 0 ${x - r} ${y} A${r} ${low} 0 0 0 ${x + r} ${y} A${r} ${r} 0 0 0 ${x + c} ${yl} Z`;
    return `<clipPath id="${id}"><path d="${seg}"/></clipPath><path d="${seg}" fill="#fff"/>` +
      `<circle cx="${x}" cy="${y + 4 * lid}" r="${8 - lid}" fill="${K}" clip-path="url(#${id})"/>` +
      (drop > .3 ? `<path d="M${x - c - 1} ${yl} H${x + c + 1}" stroke="${K}" stroke-width="5" stroke-linecap="round" opacity="${Math.max(cl(lid * 2.5 - 1.3), cl(shut * 3))}"/>` : '');
  };
  const b = cl(t - 1), tilt = 2 * b + 5 * cl(t - 2), dy = 3 * cl(t - 2) - 8 * (1 - b);
  const brow = (x, y, tl) => `<path d="M${x - 12} ${y - by + dy + tl} L${x + 12} ${y - by + dy - tl}" stroke="${K}" stroke-width="5" stroke-linecap="round" opacity="${b}"/>`;
  const red = .35 * cl(t - 2);
  const cheek = (x, y) => `<ellipse cx="${x}" cy="${y + (specs ? 28 : 22)}" rx="11" ry="6" fill="#E0482F" opacity="${red}"/>`;
  return eye(lx, ly) + eye(rx, ry) + (b ? brow(lx, ly, -tilt) + brow(rx, ry, tilt) : '') + (red ? cheek(lx - 6, ly) + cheek(rx + 6, ry) : '') + glasses(kind);
}

// A character peeking up: head only, flat bottom.
export function character(kind, mood, { label = '' } = {}) {
  return `<svg class="ch ch-${kind}" viewBox="0 0 200 200" role="img" aria-label="${label}">
    <g class="ch-bob"><path d="${headPath(kind)}" fill="${COLORS[kind] || COLORS.arch}"/><g class="ch-eyes">${eyes(kind, mood)}</g></g></svg>`;
}

// The app's mark: both of you, side by side.
export function mark() {
  return `<svg class="mark" viewBox="0 0 330 200" aria-hidden="true">
    <path d="${headPath('arch')}" fill="${COLORS.arch}"/><g>${eyes('arch', 'none')}</g>
    <g transform="translate(130 0)"><path d="${headPath('cloud')}" fill="${COLORS.cloud}"/><g>${eyes('cloud', 'none')}</g></g></svg>`;
}

// Just the eyes, for placing on a big character body.
// The arch fills the page like a big head: its sides and the glasses' arms run just past the screen edges.
export const BEING_VIEW = { cloud: '0 30 200 150', arch: '41 30 118 150' };
export const BEING_EYES_VIEW = BEING_VIEW;
// The cloud page shows the whole 200-wide cloud, while the arch page zooms in on its 118-wide head,
// so the cloud's eyes are drawn bigger to match the arch's on screen.
const BEING_EYE_ZOOM = { cloud: 200 / 118 };
export function eyesOnly(kind, mood, viewBox = '0 0 200 200', { zoom = viewBox === BEING_VIEW[kind] ? BEING_EYE_ZOOM[kind] || 1 : 1 } = {}) {
  const [[lx, ly], [rx, ry]] = EYES[kind] || EYES.arch;
  const cx = (lx + rx) / 2, cy = (ly + ry) / 2;
  const t = zoom === 1 ? '' : ` transform="translate(${cx} ${cy - 16}) scale(${zoom}) translate(${-cx} ${-cy})"`;   // and nudged up so the cheeks clear the add box
  return `<svg class="ch-eyes-only" viewBox="${viewBox}" aria-hidden="true"><g${t}><g class="ch-eyes">${eyes(kind, mood)}</g></g></svg>`;
}
