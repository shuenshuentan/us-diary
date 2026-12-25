// Nose on the glass: press your own character against the screen to say "I miss you".
// Next time the other one opens the app, that character is squished on their screen until they pull it in for a hug.
import { headPath, COLORS, EYES, character } from './characters.js';
const other = (k) => (k === 'arch' ? 'cloud' : 'arch');
const DARK = { arch: '#6F7B36', cloud: '#E468B0' }, PALE = { arch: '#B4BF7E', cloud: '#FFBBE2' };
const INK = { arch: '#4D5722', cloud: '#B03A80' };
// Claudia keeps exactly the outline she has everywhere else in the app, resting on the bottom of the screen, so she has no
// extra body. Shuen's sides run on down below the screen.
const BODY = { arch: 'M38 180H162V300H38Z', cloud: '' }, HEAD = { arch: headPath('arch'), cloud: headPath('cloud') };
const specsOf = (k) => (k === 'arch' ? character(k, 'neutral').match(/<g fill="none" stroke="#1E1E1E"[\s\S]*?<\/g>/)[0] : '');
const faceOf = (k, m) => character(k, m).match(/<g class="ch-eyes">([\s\S]*)<\/g><\/g><\/svg>/)[1];
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Eyes that can look around and blink: wide, shiny and a bit worried.
function eyes(k) {
  const by = k === 'arch' ? 33 : 27;
  const one = ([x, y], s) => `<g class="ng-eye" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="17" fill="#fff"/><g class="ng-pup"><circle cx="${x}" cy="${y}" r="10" fill="#1E1E1E"/><circle cx="${x + 3.5}" cy="${y - 4}" r="3.2" fill="#fff"/></g></g>
    <path class="ng-brow" d="M${x - 11} ${y - by + 4 * s}Q${x} ${y - by - 4} ${x + 11} ${y - by - 4 * s}" fill="none" stroke="#1E1E1E" stroke-width="5" stroke-linecap="round"/>`;
  return one(EYES[k][0], 1) + one(EYES[k][1], -1) + specsOf(k);
}
// Little fingers, flat on the glass: a left hand (the right one is mirrored). The paler part is what touches.
const FINGERS = 'M-14 6C-16 0 -20 -9 -17 -13C-14 -17 -9 -14 -7 -9C-8 -15 -8 -23 -2 -23C4 -23 5 -15 4 -9C6 -15 9 -20 13 -18C18 -15 14 -7 13 -1C17 -4 23 -4 24 1C25 7 17 9 13 13C8 20 -10 21 -14 6Z';
const at = (x, y, r, side) => `translate(${x} ${y}) ${side === 'r' ? 'scale(-1 1)' : ''} rotate(${side === 'r' ? -r : r})`;
const hand = (k, x, y, r, side) => `<g transform="${at(x, y, r, side)}"><g class="ng-hand ${side}"><path d="${FINGERS}" fill="${DARK[k]}" stroke="${DARK[k]}" stroke-width="7" stroke-linejoin="round"/><path d="${FINGERS}" fill="${PALE[k]}" transform="scale(.84)"/></g></g>`;
// What touches the glass: a soft, flat face spreads against it almost to its edges, so the pale part follows the
// character's own outline with a rim of body curving away around it, the same way the hands do.
const patch = (k) => (k === 'arch' ? `<path d="M51 300V108C51 77 73 56 100 56C127 56 149 77 149 108V300Z"/>` : `<g transform="translate(102 204) scale(.86) translate(-102 -200)"><path d="${HEAD.cloud}"/></g>`);
const LIFT = { arch: 0, cloud: -25 };   // her face sits higher here, to leave room for the breath under it
const HANDS = { arch: [[34, 177, -16], [166, 177, 16]], cloud: [[29, 175, -16], [175, 175, 16]] };
const FOG = { arch: [100, 180], cloud: [102, 169] };   // where the mouth would be

// Breath on a cold mirror: an uneven, patchy haze with soft ragged edges.
// Painted once into a picture, so nothing heavy runs while it breathes.
let mist = null;
const steam = () => { for (const _ of brew()); return mist; };
function* brew() {
  if (mist) return;
  const W = 560, H = 400, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), im = g.createImageData(W, H);
  const h = (x, y, n) => { const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v); };
  const noise = (x, y, n) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h(i, j, n) * (1 - a) + h(i + 1, j, n) * a) * (1 - b) + (h(i, j + 1, n) * (1 - a) + h(i + 1, j + 1, n) * a) * b; };
  const step = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let y = 0; y < H; y++) { if (y % 16 === 15) yield; for (let x = 0; x < W; x++) {
    const big = noise(x / 95, y / 95, 1) * .6 + noise(x / 42, y / 42, 2) * .3 + noise(x / 17, y / 17, 3) * .1;
    const dx = (x - W / 2) / (W * .47), dy = (y - H * .46) / (H * (y > H * .46 ? .52 : .43)), d = Math.hypot(dx, dy) + (big - .5) * .8;
    let a = (1 - step(.5, 1.04, d)) * (.86 + .14 * noise(x / 30, y / 30, 5) - .1 * noise(x / 3, y / 3, 6)) * step(16, 84, y);
    const i = (y * W + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = a * 255;
  } }
  g.putImageData(im, 0, 0);
  mist = cv;
}
const LINES = { 'Te extraño': ['Te', 'extraño'], 'Te echo de menos': ['Te echo', 'de menos'] };
const sizeOf = (words) => (words.length > 11 ? 18 : 20);
// Writing on a steamed mirror isn't ink. A fingertip wipes the fog away, so the letters are clear, wet glass with the
// face showing through, and the water it pushed aside sits as a pale ridge along the edges. Where enough of it pools
// at the foot of a stroke, it lets go and slides down in one smooth run. All it leaves is a soft clear trail in the fog: no colour of its own,
// and nothing to see where there's no fog to clear.
// [letter on the second line, how far it runs, how wide]
const DRIPS = { 'Te extraño': [[1, 17, 1], [4, 7, .8], [6, 12, .9]], 'Te echo de menos': [[0, 11, .9], [3, 17, 1], [7, 7, .8]] };
const FW = 156, FH = 106, Q = 6;   // the fogged patch, in drawing units, and how finely it's painted
const blank = (read) => { const c = document.createElement('canvas'); c.width = FW * Q; c.height = FH * Q; const g = c.getContext('2d', { willReadFrequently: !!read }); g.scale(Q, Q); return g; };
const wipe = (g) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, FW * Q, FH * Q); g.restore(); };
const lay = (g, c, dx = 0, dy = 0) => g.drawImage(c.canvas || c, dx, dy, FW, FH);
// How a hand writes each of these letters: pen strokes in order, down the middle of the real lettering (hundredths of
// the letter height, baseline at 0). Every speck of a letter
// clears at the moment the round of the fingertip first reaches it.
const N_BODY = [[5, -35], [10, -18], [18, -5], [19, -20], [24, -34], [34, -38], [43, -30], [48, -14], [49, -3]];
const PEN = {
  T: [[[2, -66], [30, -65], [55, -67], [75, -69]], [[45, -66], [46, -40], [50, -18], [53, -3]]],
  e: [[[14, -22], [24, -24], [33, -32], [35, -44], [27, -53], [16, -49], [8, -37], [6, -22], [12, -9], [25, -4], [38, -5], [49, -8]]],
  x: [[[3, -47], [18, -34], [34, -20], [46, -6]], [[35, -50], [25, -38], [20, -26], [20, -2]]],
  t: [[[26, -76], [26, -58], [31, -42], [32, -25], [38, -3]], [[1, -49], [25, -47], [45, -44], [60, -47]]],
  r: [[[5, -43], [13, -20], [24, -4], [22, -18], [24, -32], [33, -43], [42, -42], [44, -37]]],
  a: [[[44, -48], [30, -53], [16, -43], [7, -25], [9, -10], [20, -6], [33, -11], [44, -24], [46, -44], [48, -22], [53, -3]]],
  n: [N_BODY], ñ: [N_BODY, [[4, -52], [6, -66], [14, -74], [23, -68], [32, -57], [42, -56], [49, -62], [51, -75]]],
  o: [[[34, -44], [20, -38], [7, -22], [8, -8], [20, -4], [34, -12], [43, -28], [41, -41], [32, -45]]],
  c: [[[33, -48], [22, -51], [10, -43], [5, -28], [8, -12], [20, -5], [32, -9], [40, -18]]],
  h: [[[9, -70], [9, -50], [6, -30], [7, -12], [11, -3], [12, -16], [18, -29], [28, -32], [38, -27], [42, -14], [40, -2]]],
  d: [[[39, -36], [22, -30], [6, -16], [6, -5], [20, -4], [36, -12], [41, -25], [40, -40], [38, -73], [42, -40], [46, -2]]],
  m: [[[3, -43], [10, -20], [18, -4], [20, -20], [25, -33], [31, -36], [38, -26], [44, -12], [48, -10], [54, -25], [64, -39], [72, -30], [77, -15], [79, -4]]],
  s: [[[31, -63], [18, -56], [7, -44], [9, -33], [20, -29], [36, -30], [41, -24], [34, -12], [24, -3]]],
};
const WRITE_FROM = .65, WRITE_FOR = { 'Te extraño': 2.8, 'Te echo de menos': 3.5 }, writtenBy = (words) => WRITE_FROM + WRITE_FOR[words];
const rounded = (p) => { for (let n = 0; n < 2; n++) { const q = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const [a, b] = p[i], [c, d] = p[i + 1]; q.push([a * .75 + c * .25, b * .75 + d * .25], [a * .25 + c * .75, b * .25 + d * .75]); } q.push(p[p.length - 1]); p = q; } return p; };
let fogPx = null; const fogged = () => { if (!fogPx) { const g = blank(true); lay(g, steam()); fogPx = g.getImageData(0, 0, FW * Q, FH * Q).data; } return fogPx; };
const ready = new Map();   // the slow part (painting the finished lettering) is done ahead and kept
// Painted in small slices when there's time (readyGlass), or all at once if it's needed right now.
const painting = new Map();
function prepare(k, words, ms = 0) {
  const key = k + words; if (ready.has(key)) return ready.get(key);
  if (!painting.has(key)) painting.set(key, layers(k, words));
  const job = painting.get(key), until = performance.now() + ms;
  for (;;) { const { done, value } = job.next(); if (done) { painting.delete(key); ready.set(key, value); return value; } if (ms && performance.now() > until) return null; }
}
function* layers(k, words) {
  const size = sizeOf(words), cx = FW / 2, base = [44, 65], lines = LINES[words], font = `${size}px "Gloria Hallelujah"`;
  const cut = blank(true), ridge = blank(true), tint = blank(), under = blank(), over = blank(), width = [];
  const text = (g, i, w) => { g.font = font; g.lineJoin = g.lineCap = 'round'; g.textAlign = 'left'; const x = cx - width[i] / 2; if (w) { g.lineWidth = w; g.strokeText(lines[i], x, base[i]); } g.fillText(lines[i], x, base[i]); };
  cut.font = font; lines.forEach((t, i) => { width[i] = cut.measureText(t).width; });
  // the lowest wiped point of a letter, read off the lettering itself
  const foot = (n) => {
    const g = blank(true); g.font = font; const x0 = cx - width[1] / 2 + g.measureText(lines[1].slice(0, n)).width; g.fillText(lines[1][n], x0, base[1]);
    const d = g.getImageData(0, 0, FW * Q, FH * Q).data; for (let y = FH * Q - 1; y > 0; y--) for (let x = 0; x < FW * Q; x++) if (d[(y * FW * Q + x) * 4 + 3] > 128) { let e = x; while (d[(y * FW * Q + e) * 4 + 3] > 128) e++; return [(x + e) / 2 / Q, y / Q]; }
    return [x0, base[1]];
  };
  const runs = []; for (const [n, far, w] of DRIPS[words]) { const [x, y] = foot(n); runs.push({ x, y: y + .65, far, w, i: runs.length }); yield; }
  // The steam with the finished letters wiped out of it, and the wet look that goes back on top, painted once up front.
  // Each frame after that only uncovers more of them and draws the drops, so it stays smooth on a phone.
  yield* brew(); yield;
  {
    cut.fillStyle = cut.strokeStyle = '#000'; ridge.fillStyle = ridge.strokeStyle = '#fff'; lines.forEach((_, i) => { text(ridge, i, 3.1); text(cut, i, 1.5); });
    lay(under, steam()); under.globalAlpha = .6; lay(under, ridge); under.globalAlpha = 1; under.globalCompositeOperation = 'destination-out'; lay(under, cut); under.globalCompositeOperation = 'source-over';
    // wet glass: a touch deeper than the skin behind it, deepest along the top edge where the ridge shades it
    const paint = (dx, dy, a) => { wipe(tint); tint.globalCompositeOperation = 'source-over'; lay(tint, cut); if (dx || dy) { tint.globalCompositeOperation = 'destination-out'; lay(tint, cut, dx, dy); } tint.globalCompositeOperation = 'source-in'; tint.fillStyle = INK[k]; tint.fillRect(0, 0, FW, FH); tint.globalCompositeOperation = 'source-over'; over.globalAlpha = a; lay(over, tint); over.globalAlpha = 1; };
    paint(0, 0, .74); paint(.35, .55, .5);
  }
  yield;
  // The path of the fingertip through every letter, with the moment it reaches each point: it eases into a stroke, slows
  // through the bends, picks up along the straights, and hops to the next stroke in proportion to how far that is.
  const pen = [], ends = []; let clock = 0, was = null, stroke = 0;
  lines.forEach((t, l) => [...t].forEach((ch, n) => {
    if (ch === ' ') return; const x0 = cx - width[l] / 2 + cut.measureText(t.slice(0, n)).width;
    for (const p of PEN[ch]) {
      const raw = rounded(p).map(([x, y]) => [x0 + x * size / 100, base[l] + y * size / 100]), pts = [raw[0]], step = .4; let spare = 0;
      for (let i = 1; i < raw.length; i++) { const [ax, ay] = raw[i - 1], [bx, by] = raw[i], d = Math.hypot(bx - ax, by - ay); let v = step - spare; for (; v <= d; v += step) pts.push([ax + (bx - ax) * v / d, ay + (by - ay) * v / d]); spare = d - (v - step); }
      if (was) clock += 2.2 + Math.min(12, Math.hypot(raw[0][0] - was[0], raw[0][1] - was[1])) * .22; const N = pts.length - 1, turn = pts.map((_, i) => { const a = pts[Math.max(0, i - 4)], b = pts[i], c = pts[Math.min(N, i + 4)], d = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]); return i && i < N ? Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) : 0; });
      pts.forEach(([x, y], i) => {
        let bend = 0, c = 0; for (let m = Math.max(0, i - 5); m <= Math.min(N, i + 5); m++) { bend += turn[m]; c++; } bend /= c;
        const near = Math.min(i, N - i) * step, slow = (1 + .75 * Math.min(1.6, bend)) * (1 + .9 * Math.exp(-near / 1.1)); clock += i ? step * slow : 0; pen.push([x, y, clock, l * 100 + n, stroke]);
      });
      was = raw[raw.length - 1]; stroke++;
    }
    if (l) ends[n] = clock;
  }));
  yield; const pace = WRITE_FOR[words] / clock;
  const W = FW * Q, H = FH * Q, px = ridge.getImageData(0, 0, W, H).data, found = [], cells = new Map(), C = 4;
  pen.forEach((q, i) => { const key = Math.floor(q[0] / C) + ',' + Math.floor(q[1] / C); cells.has(key) ? cells.get(key).push(i) : cells.set(key, [i]); });
  // how wide the letter is around each point of the pen, ignoring the bulge where two strokes cross
  const ink = cut.getImageData(0, 0, W, H).data, half = pen.map(([x, y]) => { let least = 3; for (let n = 0; n < 16; n++) { const c = Math.cos(n * Math.PI / 8), t = Math.sin(n * Math.PI / 8); let v = .2; while (v < least && ink[(Math.round((y + t * v) * Q) * W + Math.round((x + c * v) * Q)) * 4 + 3] > 128) v += .1; least = v; } return least; });
  const strokes = {}; pen.forEach((q, i) => (strokes[q[4]] ||= []).push(half[i])); for (const v of Object.values(strokes)) v.sort((a, b) => a - b);
  const even = pen.map((q, i) => { const v = strokes[q[4]]; return Math.max(v[v.length >> 2], Math.min(half[i], v[v.length >> 1])); });
  const wide = pen.map((q, i) => { let sum = 0, c = 0; for (let m = i - 9; m <= i + 9; m++) if (pen[m]?.[4] === q[4]) { const w = 10 - Math.abs(m - i); sum += even[m] * w; c += w; } return sum / c + .1; });   // changes gradually, so the edge has no steps
  for (let y = 0; y < H; y++) { if (y % 4 === 0) yield; for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3]) {
    const X = (x + .5) / Q, Y = (y + .5) / Q, a = Math.floor(X / C), b = Math.floor(Y / C), near = []; let best = 1e9, own = -1;
    for (let v = b - 1; v <= b + 1; v++) for (let u = a - 1; u <= a + 1; u++) for (const i of cells.get(u + ',' + v) || []) { const d = Math.hypot(pen[i][0] - X, pen[i][1] - Y); near.push([i, d]); if (d < best) { best = d; own = pen[i][3]; } }
    // it belongs to the closest letter, and clears the first time that letter's stroke passes over it
    let cost = 1e9, hit = -1; for (const [i, d] of near) if (pen[i][3] === own) { const c = Math.max(0, d - wide[i]) + pen[i][2] * .004; if (c < cost) { cost = c; hit = i; } }
    if (hit >= 0) found.push([WRITE_FROM + pen[hit][2] * pace, y * W + x]);
  } }
  yield;
  found.sort((p, q) => p[0] - q[0]); const when = Float32Array.from(found, (p) => p[0]), spot = Uint32Array.from(found, (p) => p[1]); yield;
  // each speck's colour once it's clear, so writing only ever touches the few specks under the fingertip
  const full = blank(true); lay(full, under); lay(full, over); const fin = full.getImageData(0, 0, W, H).data, clear = new Uint8Array(spot.length * 4); spot.forEach((n, i) => { for (let c = 0; c < 4; c++) clear[i * 4 + c] = fin[n * 4 + c]; });
  const letGo = [.55, .8, .45]; runs.forEach((r, i) => { r.at = WRITE_FROM + ends[DRIPS[words][i][0]] * pace + letGo[i]; });
  return { when, spot, clear, runs };
}
function writer(k, words, canvas) {
  const out = canvas.getContext('2d'), { when, spot, clear, runs } = prepare(k, words), W = FW * Q, page = blank(), fog = fogged(), img = new ImageData(new Uint8ClampedArray(fog), W, FH * Q); let first = 0; page.putImageData(img, 0, 0);
  const end = writtenBy(words);
  const bend = (r, v) => Math.sin(v * .55 + r.i * 2.3) * .28 * Math.min(1, v / 3) + Math.sin(v * .21 + r.i) * .5 * Math.min(1, v / 5);
  // gathers, lets go, gains speed and eases off as it runs out of water: one unbroken curve
  const slide = (q) => { const e = Math.pow(q, 1.35); return e * e * e * (e * (6 * e - 15) + 10); };
  const soft = (q) => { q = Math.min(1, q); return q * q * (3 - 2 * q); };
  const track = (g, r, len, grow) => {
    const pts = [], add = (v) => pts.push([r.x + bend(r, v), r.y + v, 1 + .7 * Math.exp(-v / 1.6) + .12 * Math.sin(v * 1.3 + r.i)]); for (let v = 0; v < len; v += .5) add(v); add(len);
    // soft edges: a few passes, each narrower and clearer
    g.save(); g.beginPath(); g.rect(0, r.y, FW, FH); g.clip();   // from the foot of the letter down
    for (const [half, a] of [[1.15, .3], [.85, .4], [.55, .6]]) { g.globalAlpha = a; g.beginPath(); pts.forEach(([x, y, h], i) => g[i ? 'lineTo' : 'moveTo'](x - h * half * r.w * grow, y)); for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i][0] + pts[i][2] * half * r.w * grow, pts[i][1]); g.closePath(); g.fill(); }
    const [x, y] = pts[pts.length - 1]; g.globalAlpha = .9; g.beginPath(); g.ellipse(x, y, 1.05 * r.w * grow, 1.45 * r.w * grow, 0, 0, 7); g.fill(); g.restore(); return [x, y];
  };
  // move the fingertip on: clear whatever it has reached since the last frame, each speck fading over a few hundredths of a second
  const FADE = .05, write = (T) => {
    let x0 = W, x1 = -1, y0 = FH * Q, y1 = -1, i = first;
    for (; i < when.length && when[i] < T; i++) { const m = Math.min(1, (T - when[i]) / FADE), n = spot[i], x = n % W, y = (n - x) / W, p = n * 4, c = i * 4, a0 = fog[p + 3] * (1 - m), a1 = clear[c + 3] * m, a = a0 + a1 || 1;
      img.data[p] = (fog[p] * a0 + clear[c] * a1) / a; img.data[p + 1] = (fog[p + 1] * a0 + clear[c + 1] * a1) / a; img.data[p + 2] = (fog[p + 2] * a0 + clear[c + 2] * a1) / a; img.data[p + 3] = a;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    while (first < i && T - when[first] >= FADE) first++;
    if (x1 >= 0) page.putImageData(img, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  };
  return (ms, quick) => {
    const T = ms / 1000, tips = []; write(T);
    out.setTransform(Q, 0, 0, Q, 0, 0); out.globalAlpha = 1; out.globalCompositeOperation = 'source-over'; out.clearRect(0, 0, FW, FH); lay(out, page);
    out.globalCompositeOperation = 'destination-out'; out.fillStyle = '#000';
    for (const r of runs) { const q = Math.min(1, (T - r.at) / (quick ? 1.9 : 3.2)); if (q > 0) tips.push([...track(out, r, r.far * slide(q), soft(q * 4)), r]); }
    out.globalCompositeOperation = 'source-over';
    // a trail starts as wet as the letter it left and dries paler; the drop at its end is clear water with a glint
    for (const [x, y, r] of tips) {
      const end = Math.min(5, y - r.y), g = out.createLinearGradient(0, r.y, 0, r.y + 5), c = INK[k]; g.addColorStop(0, c + 'BD'); g.addColorStop(.35, c + '55'); g.addColorStop(1, c + '00');
      out.fillStyle = g; out.beginPath(); for (let v = 0; v <= end; v += .4) out.lineTo(r.x + bend(r, v) - r.w * (.75 + .6 * Math.exp(-v)), r.y + v); for (let v = end; v >= 0; v -= .4) out.lineTo(r.x + bend(r, v) + r.w * (.75 + .6 * Math.exp(-v)), r.y + v); out.closePath(); out.fill();
      out.lineCap = 'round'; out.strokeStyle = '#fff'; out.globalAlpha = .85 * soft(Math.max(0, y - r.y - 1) / 2); out.lineWidth = .4; out.beginPath(); out.ellipse(x, y, .7 * r.w, 1.05 * r.w, 0, Math.PI * .15, Math.PI * .6); out.stroke(); out.globalAlpha = 1;
    }
    return T < end + 4.2;
  };
}
// Starts the breath and the writing once they've stuck.
function breathe(s, k, words) {
  document.body.classList.add('ng-on'); const draw = s.write, quick = s.classList.contains('ng-send'), t0 = performance.now();
  if (calm()) return void draw(1e5);
  const f = (t) => { if (s.isConnected && s.classList.contains('ng-stuck') && draw(Math.max(0, t - t0), quick)) requestAnimationFrame(f); }; draw(0); requestAnimationFrame(f);
}
function figure(k, words) {
  const [hl, hr] = HANDS[k], [fx, fy] = FOG[k], [fcx, fcy] = [fx, EYES[k][0][1] + LIFT[k]];
  return `<svg class="ng-svg" viewBox="0 0 200 200" aria-hidden="true">
    <g class="ng-squish" style="transform-origin:${fcx}px ${k === 'cloud' ? 200 : fcy + 20}px">
      <path class="ng-body" d="${BODY[k]}" fill="${COLORS[k]}"/><path d="${HEAD[k]}" fill="${COLORS[k]}"/>
      <g class="ng-patch" fill="${PALE[k]}" style="transform-origin:${fcx}px ${fcy}px">${patch(k)}</g>
      <g transform="translate(0 ${LIFT[k]})"><g class="ng-face">${eyes(k)}</g></g>
    </g>
  </svg><canvas class="ng-fog" width="${FW * Q}" height="${FH * Q}" style="left:${(fx - FW / 2) / 2}%;top:${(fy - 46) / 2}%;width:${FW / 2}%;height:${FH / 2}%"></canvas>
  <svg class="ng-svg ng-front" viewBox="0 0 200 200" aria-hidden="true">
    <g class="ng-hands">${hand(k, ...hl, 'l')}${hand(k, ...hr, 'r')}</g>
  </svg>`;
}
const HEART = 'M12 21C5 15.5 2 12 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 4-3 7.500-10 13Z';
function hearts(stage, n = 7) {
  for (let i = 0; i < n; i++) {
    const h = document.createElement('i'); h.className = 'ng-heart'; const a = (i / (n - 1) - .5) * 2;
    h.style.cssText = `--dx:${a * 130}px;--dy:${-150 - (1 - Math.abs(a)) * 90}px;--s:${18 + (i * 7) % 16}px;animation-delay:${i % 3 * 90}ms`;
    h.innerHTML = `<svg viewBox="0 0 24 24"><path d="${HEART}" fill="${['#FF5FA2', '#E0482F', '#F98DCB'][i % 3]}"/></svg>`;
    stage.append(h); setTimeout(() => h.remove(), 1900);
  }
}
// Arms are part of the body: same colour, thick at the shoulder, starting inside it and reaching round the other one,
// with the little-finger hand holding on at their far side. Drawn along a curve, so they can really reach out.
const ARMS = { cloud: { c: [[226, 212], [186, 220], [134, 217], [98, 206]], w: [19, 19] }, arch: { c: [[128, 238], [190, 243], [264, 243], [308, 215]], w: [30, 20] } };
function armAt(k, t) {
  const { c, w } = ARMS[k], N = 22, up = [], down = []; let end;
  for (let i = 0; i <= N; i++) {
    const u = i / N * t, v = 1 - u, b = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u], d = [-3 * v * v, 3 * v * v - 6 * v * u, 6 * v * u - 3 * u * u, 3 * u * u];
    const p = (m, a) => c.reduce((n, q, j) => n + q[a] * m[j], 0), x = p(b, 0), y = p(b, 1), dx = p(d, 0), dy = p(d, 1), l = Math.hypot(dx, dy);
    const half = (w[1] + (w[0] - w[1]) * Math.pow(1 - u, 2.4)) / 2; up.push([x - dy / l * half, y + dx / l * half]); down.unshift([x + dy / l * half, y - dx / l * half]); end = [x, y, Math.atan2(dy, dx) * 180 / Math.PI];
  }
  return { d: 'M' + [...up, ...down].map((q) => q.map((n) => n.toFixed(1)).join(' ')).join('L') + 'Z', hand: `translate(${end[0]} ${end[1]}) rotate(${end[2] + 90}) scale(${k === 'arch' ? .74 : -.74} .74)` };
}
function reach(svg) {
  const t0 = performance.now(), set = (k, t) => { const a = armAt(k, t), g = svg.querySelector('.ng-arm.' + k); g.style.visibility = t > .02 ? 'visible' : 'hidden'; g.firstChild.setAttribute('d', a.d); g.lastChild.setAttribute('transform', a.hand); };
  const ease = (q) => { q = Math.max(0, Math.min(1, q)); return 1 - Math.pow(1 - q, 3); };
  const f = (now) => { const ms = calm() ? 1e4 : now - t0; for (const [k, from] of [['cloud', 700], ['arch', 780]]) set(k, ms < from ? 0 : .08 + .92 * ease((ms - from) / 520));   // no arms until their bodies are there to grow from
    if (ms < 1300 && svg.isConnected) requestAnimationFrame(f); };
  f(t0);
}
function hugScene() {
  const who = (k, x, y, up = 0, size = 1) => `<g transform="translate(${x} ${y}) scale(${size})"><path d="${BODY[k]}" fill="${COLORS[k]}"/><path d="${HEAD[k]}" fill="${COLORS[k]}"/><g transform="translate(0 ${-up})">${faceOf(k, 'loved')}</g></g>`;
  const arm = (k) => `<g class="ng-arm ${k}" fill="${COLORS[k]}" stroke="${COLORS[k]}" stroke-linejoin="round"><path/><path d="${FINGERS}" stroke-width="3"/></g>`;
  return `<svg class="ng-hug" viewBox="16 0 352 242" aria-hidden="true"><g class="ng-pair">
    <g class="ng-hc"><g class="ng-hc-in">${who('cloud', 172, 70, 31, .92)}</g></g><g class="ng-ha"><g class="ng-hc-in">${who('arch', 20, 46, 4)}</g></g>
    ${arm('arch')}${arm('cloud')}
  </g></svg>`;
}

// What the app hands over in setupGlass: who you are (me), what they're called (name), whether you can send right now
// (can), which words are next (words) and what to do as it's sent (send) and once your character has gone (sent).
let app = null, stage = null, busy = false;
const font = () => document.fonts.load('30px "Gloria Hallelujah"', 'Teñ').catch(() => {});
export const glassBusy = () => busy;
function open(k, words, cls) {
  stage?.remove(); stage = document.createElement('div'); stage.className = `ng ng-${k} ${cls}`;
  stage.innerHTML = `<div class="ng-pane"></div><div class="ng-blur"></div><div class="ng-ch">${figure(k, words)}</div>`;
  document.body.append(stage); stage.write = writer(k, words, stage.querySelector('canvas')); return stage;
}
const shut = () => { stage?.remove(); stage = null; busy = false; document.body.classList.remove('ng-out', 'ng-on'); };

// ── theirs: squished on the screen, looking for you ──
// onHug runs the moment they're pulled in.
export async function showGlass(from, words, onHug) {
  if (busy) return; busy = true; unhint(); await font(); prepare(from, words);
  const s = open(from, words, 'ng-arrive'), name = app.name(from);
  s.setAttribute('role', 'button'); s.tabIndex = 0; s.setAttribute('aria-label', `${words}. ${name} is pressed against your screen. Tap to pull them in for a hug`);
  const tip = document.createElement('p'); tip.className = 'ng-tip'; tip.textContent = `Tap to pull ${name} in`; s.append(tip);
  await wait(calm() ? 50 : 980); if (stage !== s) return;
  s.classList.add('ng-stuck'); breathe(s, from, words); navigator.vibrate?.(25);
  let done = false;
  const hug = async () => {
    if (done || !s.isConnected) return; done = true; s.classList.add('ng-taken'); navigator.vibrate?.([15, 60, 30]); onHug?.();
    s.classList.remove('ng-stuck'); s.classList.add('ng-pop');
    await wait(calm() ? 100 : 480); if (stage !== s) return;
    s.insertAdjacentHTML('beforeend', hugScene()); s.classList.add('ng-hugging'); reach(s.querySelector('.ng-hug'));
    await wait(900); if (stage !== s) return; hearts(s); navigator.vibrate?.(40);
    await wait(2300); if (stage !== s) return; s.classList.add('ng-bye');   // a slow sway, then you both sink away together
    await wait(760); if (stage === s) shut();
  };
  await wait(350); if (stage !== s) return;
  s.addEventListener('click', hug); s.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hug(); } });
}

// ── yours: hold your own character in "My mood": it ducks out of its tile and comes up from the bottom of the screen ──
let held = null, skipClick = 0;
// One smooth move, handed to the browser to run on its own, so a busy moment in the app can't make it stutter.
function slideIn(h) {
  const low = `translateY(${h.drop}px)`, how = { duration: 900, easing: 'cubic-bezier(.25,1.12,.4,1)', fill: 'both' };
  h.moves = [h.ch.animate(calm() ? { opacity: [0, 1] } : { transform: [low, 'translateY(0px)'] }, how), h.stage.querySelector('.ng-pane').animate({ opacity: [0, 1] }, { ...how, easing: 'ease-out' })];
}
function slideOut(h) { return h.ch.animate(calm() ? { opacity: [1, 0] } : { transform: ['translateY(0px)', `translateY(${h.drop}px)`] }, { duration: 560, easing: 'cubic-bezier(.5,-.12,.75,.5)', fill: 'forwards' }); }
document.addEventListener('pointerdown', (ev) => {
  const tile = ev.target.closest?.('.t-mood'); if (!tile || busy || ev.button || !app?.can()) return;
  const h = held = { x: ev.clientX, y: ev.clientY, id: ev.pointerId };
  // a plain tap still opens the mood picker; nothing moves until you've clearly held on
  h.t = setTimeout(() => {
    if (held !== h) return; busy = true; unhint(); skipClick = Date.now() + 60000;
    h.k = app.me(); h.words = app.words();
    h.stage = open(h.k, h.words, 'ng-send'); h.ch = h.stage.querySelector('.ng-ch');
    const b = h.ch.getBoundingClientRect(); h.drop = innerHeight - b.top - b.height * (h.k === 'arch' ? .18 : .31);   // just out of sight
    document.body.classList.add('ng-out'); slideIn(h); h.moves[0].onfinish = () => { if (!h.over && stage === h.stage) stick(h); };
  }, 260);
});
function stick(h) { h.stuck = performance.now(); h.stage.classList.add('ng-stuck'); breathe(h.stage, h.k, h.words); navigator.vibrate?.(25); h.going = app.send(h.words); }
async function letGo() {
  const h = held; if (!h) return; held = null; clearTimeout(h.t); if (!h.stage) return; h.over = true; skipClick = Date.now() + 400;
  if (!h.stuck) { h.moves[0].onfinish = () => { if (stage === h.stage) shut(); }; for (const m of h.moves) { m.updatePlaybackRate(-2.2); m.play(); } return; }
  await wait(Math.max(0, writtenBy(h.words) * 1000 + 1700 - (performance.now() - h.stuck))); if (stage !== h.stage) return;   // long enough to read it
  h.stage.classList.remove('ng-stuck'); h.stage.classList.add('ng-off');
  slideOut(h).onfinish = () => { document.body.classList.remove('ng-out'); if (stage === h.stage) shut(); app.sent(h.going); };
  h.moves[1].updatePlaybackRate(-1.6); h.moves[1].play();
}
addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo); addEventListener('blur', letGo);
addEventListener('pointermove', (ev) => { if (held && !held.stage && Math.hypot(ev.clientX - held.x, ev.clientY - held.y) > 10) { clearTimeout(held.t); held = null; } });
document.addEventListener('touchmove', (ev) => { if (held?.stage) ev.preventDefault(); }, { passive: false });
document.addEventListener('click', (ev) => { if (Date.now() < skipClick && !ev.target.closest('.ng')) { skipClick = 0; ev.preventDefault(); ev.stopPropagation(); } }, true);
document.addEventListener('contextmenu', (ev) => { if (ev.target.closest('.t-mood, .ng')) ev.preventDefault(); });

// The hint: until you've sent your first one, your character tells you about it a moment after Home opens, then lets you be.
let hintT = 0;
export function glassHint() {
  clearTimeout(hintT); hintT = setTimeout(() => {
    if (busy || !app.can()) return;
    document.documentElement.style.setProperty('--ng-hint', `"Hold me if you\\a miss ${app.name(other(app.me())).replace(/["\\]/g, '')}"`);
    document.body.classList.add('ng-tell'); hintT = setTimeout(unhint, 5500);
  }, 1100);
}
export const unhint = () => { clearTimeout(hintT); document.body.classList.remove('ng-tell'); };
// Painted ahead, so the hold itself never waits for it.
export const readyGlass = () => font().then(function more() { if (!busy && !prepare(app.me(), app.words(), 8)) setTimeout(more, 24); });
// Already pulled in on their other device: let this one go.
export const dropGlass = () => { if (stage?.classList.contains('ng-arrive') && !stage.classList.contains('ng-taken')) shut(); };
export function setupGlass(a) { app = a; }
