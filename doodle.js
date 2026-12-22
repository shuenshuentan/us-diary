// Doodles: a drawing pad that works with a finger on iPhone and the Apple Pencil on iPad,
// a canvas you draw on together live, and a helper that shows any drawing as crisp SVG.
//
// A drawing is a list of strokes on a 1000 × 1000 square, whatever the screen size:
//   { id, c: '#RRGGBB', w: width, p: [x0, y0, x1, y1, …], a: author id (live canvas only) }

export const INKS = ['#1E1E1E', '#F98DCB', '#E4473F', '#F2CF63', '#8E9C4C', '#7FB2E5', '#B0815A', '#FFFFFF'];
export const SIZES = [7, 14, 28];
const SIZE = 1000;
const MAX_POINTS = 2500;
const FILL_N = 500, FILL_K = SIZE / FILL_N;   // the paint bucket works on a 500 × 500 grid

// Things to name for Dibújalo when nobody has an idea.
export const PROMPTS = [
  'our first date', 'your dream date', 'me, as an animal', 'you, as an animal', 'our future home',
  'a dumpling with feelings', 'the other one asleep', 'your favourite food', 'where we should travel next',
  'a cat in love', 'our song, as a picture', 'a dragon who loves tea', 'the moon on a date', 'a very tired spider',
  'breakfast in bed', 'a rainy day together', 'your happy place', 'a snowman in summer', 'us in 50 years',
  'a ghost who is shy', 'a picnic', 'the best kiss', 'a sloth at the gym', 'our dream dog', 'the beach at sunset',
  'a cupcake hugging a coffee', 'what I look like when I’m hungry', 'a penguin wedding', 'a hot air balloon',
  'the sound of rain', 'the first thing you notice about me', 'a cactus that wants a hug', 'a superhero for couples',
  'a fancy dinner', 'a lazy Sunday', 'a pizza with a face', 'a cloud with a crush',
  'your favourite memory of us', 'a tiny house in the woods', 'a robot falling in love', 'a sleepy moon',
  'what we’ll do this weekend', 'a dog driving a car', 'a mermaid at the supermarket', 'my hair in the morning',
];
// Simple things for the live challenges: quick to draw together.
export const SIMPLE_PROMPTS = [
  'a cat', 'a dog', 'a house', 'a tree', 'a flower', 'the sun', 'a fish', 'a heart', 'a pizza', 'a car',
  'a cloud', 'a star', 'a boat', 'an apple', 'a cake', 'a bird', 'a snowman', 'a rainbow', 'a moon', 'a cup of coffee',
  'an ice cream', 'a butterfly', 'a bunny', 'a duck', 'a mushroom', 'a frog', 'a banana', 'a balloon', 'a turtle', 'a dumpling',
  'a bike', 'a cactus', 'a penguin', 'a strawberry', 'a ghost', 'a pig', 'a bee', 'a snail', 'a whale', 'a robot',
];
// A random idea, never one in `used` (a single idea or a list) while fresh ones are left.
export const randomPrompt = (used = '', list = PROMPTS) => {
  const seen = new Set((Array.isArray(used) ? used : [used]).map((x) => String(x || '').toLowerCase()));
  let pool = list.filter((p) => !seen.has(p.toLowerCase()));
  if (!pool.length) pool = list.filter((p) => p.toLowerCase() !== String(Array.isArray(used) ? used[0] : used).toLowerCase());
  return pool[Math.floor(Math.random() * pool.length)];
};

// The twists a challenge can come with.
const TWISTS = {
  speed: { emoji: '⏱', name: 'Speed round', how: 'One minute, then the pens stop' },
  turns: { emoji: '🔁', name: 'Line by line', how: 'Take turns, one line each' },
  colour: { emoji: '🎨', name: 'One colour each', how: 'You each get one colour, no swapping' },
};
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`);
const okColor = (c) => (/^#[0-9a-f]{6}$/i.test(c) ? c : '#1E1E1E');
const okWidth = (w) => Math.min(60, Math.max(2, Number(w) || 12));
const okPoints = (p) => (Array.isArray(p) ? p.slice(0, MAX_POINTS * 2).map((v) => Math.round(Number(v)) || 0) : []);
// Pencil pressure, one value 0–100 per point (only for lines drawn with the Apple Pencil).
const okPressure = (q, n) => (Array.isArray(q) && q.length === n ? q.map((v) => Math.max(0, Math.min(100, Math.round(Number(v)) || 0))) : null);
// Anything read from the database or another phone gets cleaned before it's drawn.
// A fill (the paint bucket) is the area it covered, as rows of runs on a 500 × 500 grid: f = [y, x0, x1, y, x0, x1, …].
const MAX_FILL = 60000;
const okFill = (f) => (Array.isArray(f) && f.length % 3 === 0 && f.length <= MAX_FILL ? f.map((v) => Math.max(0, Math.min(FILL_N, Math.round(Number(v)) || 0))) : null);
export const cleanStroke = (s) => {
  const p = okPoints(s?.p), q = okPressure(s?.q, p.length >> 1), f = okFill(s?.f);
  return { id: String(s?.id || uid()).slice(0, 40), c: okColor(s?.c), w: okWidth(s?.w), p, ...(q ? { q } : {}), ...(f ? { f } : {}), ...(s?.a ? { a: String(s.a) } : {}) };
};
export const cleanStrokes = (list) => (Array.isArray(list) ? list.map(cleanStroke).filter((s) => s.p.length >= 2) : []);

// How thick the line is at a point: pressing harder with the Pencil makes it fuller, like Procreate's ink.
const widthAt = (s, i) => (s.q ? s.w * (0.72 + 0.4 * Math.min(1, s.q[Math.min(i, s.q.length - 1)] / 100)) : s.w);

// A line is drawn as small pieces: a straight start, a curve through each point (from midpoint to midpoint,
// like a pen), and a straight end. Each piece can have its own thickness, so the Pencil's pressure shows.
// piece(s, i) for i = 0 … n-1 gives [x0, y0, cx, cy, x1, y1] (cx null for a straight piece).
function piece(s, i) {
  const p = s.p, n = p.length >> 1;
  const mid = (a) => [(p[2 * a] + p[2 * a + 2]) / 2, (p[2 * a + 1] + p[2 * a + 3]) / 2];
  if (i === 0) { const [mx, my] = mid(0); return [p[0], p[1], null, null, mx, my]; }
  if (i === n - 1) { const [mx, my] = mid(n - 2); return [mx, my, null, null, p[2 * n - 2], p[2 * n - 1]]; }
  const [ax, ay] = mid(i - 1), [bx, by] = mid(i);
  return [ax, ay, p[2 * i], p[2 * i + 1], bx, by];
}
function drawPieces(ctx, s, from, to) {
  const n = s.p.length >> 1;
  if (!n) return;
  ctx.strokeStyle = s.c;
  if (n === 1) { ctx.lineWidth = widthAt(s, 0); ctx.beginPath(); ctx.moveTo(s.p[0], s.p[1]); ctx.lineTo(s.p[0] + .1, s.p[1]); ctx.stroke(); return; }
  if (!s.q) ctx.lineWidth = s.w, ctx.beginPath();
  for (let i = from; i < to; i++) {
    const [x0, y0, cx, cy, x1, y1] = piece(s, i);
    if (s.q) { ctx.lineWidth = widthAt(s, i); ctx.beginPath(); }
    ctx.moveTo(x0, y0);
    if (cx == null) ctx.lineTo(x1, y1); else ctx.quadraticCurveTo(cx, cy, x1, y1);
    if (s.q) ctx.stroke();
  }
  if (!s.q) ctx.stroke();
}
function drawFill(ctx, s) {
  ctx.fillStyle = s.c;
  ctx.beginPath();
  for (let i = 0; i < s.f.length; i += 3) ctx.rect(s.f[i + 1] * FILL_K, s.f[i] * FILL_K, (s.f[i + 2] - s.f[i + 1] + 1) * FILL_K, FILL_K + .6);
  ctx.fill();
}
const drawStroke = (ctx, s) => (s.f ? drawFill(ctx, s) : drawPieces(ctx, s, 0, Math.max(1, s.p.length >> 1)));
// Fills sit under the lines (in the order they were made), so a line always stays crisp over the colour inside it.
const layered = (list) => [...list.filter((s) => s.f), ...list.filter((s) => !s.f)];
// The paint bucket: fill the patch of colour under (x, y) on the drawing so far, like Procreate's ColorDrop.
// The edge of the fill spreads one step under the lines around it, so no white rim shows against them.
function bucket(strokes, x, y, color) {
  const c = document.createElement('canvas'); c.width = c.height = FILL_N;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, FILL_N, FILL_N);
  ctx.setTransform(1 / FILL_K, 0, 0, 1 / FILL_K, 0, 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const s of layered(strokes)) drawStroke(ctx, s);
  const px = ctx.getImageData(0, 0, FILL_N, FILL_N).data;
  c.width = c.height = 0;
  const sx = Math.min(FILL_N - 1, Math.floor(x / FILL_K)), sy = Math.min(FILL_N - 1, Math.floor(y / FILL_K)), o = (sy * FILL_N + sx) * 4;
  const [r0, g0, b0] = [px[o], px[o + 1], px[o + 2]];
  const want = parseInt(color.slice(1), 16);
  if (Math.abs(r0 - (want >> 16)) + Math.abs(g0 - ((want >> 8) & 255)) + Math.abs(b0 - (want & 255)) < 30) return null;   // already that colour
  const same = (i) => { const k = i * 4; return Math.abs(px[k] - r0) + Math.abs(px[k + 1] - g0) + Math.abs(px[k + 2] - b0) < 90; };
  const inn = new Uint8Array(FILL_N * FILL_N), stack = [sy * FILL_N + sx];
  inn[stack[0]] = 1;
  while (stack.length) {
    const i = stack.pop(), xx = i % FILL_N;
    for (const j of [xx > 0 ? i - 1 : -1, xx < FILL_N - 1 ? i + 1 : -1, i - FILL_N, i + FILL_N]) {
      if (j < 0 || j >= inn.length || inn[j] || !same(j)) continue;
      inn[j] = 1; stack.push(j);
    }
  }
  // spread one step under the edges
  const out = inn.slice();
  for (let i = 0; i < inn.length; i++) {
    if (inn[i]) continue;
    const xx = i % FILL_N;
    if ((xx > 0 && inn[i - 1]) || (xx < FILL_N - 1 && inn[i + 1]) || inn[i - FILL_N] || inn[i + FILL_N]) out[i] = 1;
  }
  const f = [];
  for (let yy = 0; yy < FILL_N; yy++) {
    let start = -1;
    for (let xx = 0; xx <= FILL_N; xx++) {
      const on = xx < FILL_N && out[yy * FILL_N + xx];
      if (on && start < 0) start = xx;
      else if (!on && start >= 0) { f.push(yy, start, xx - 1); start = -1; }
    }
  }
  return f.length && f.length <= MAX_FILL ? f : null;
}

export function strokesSvg(strokes, cls = '') {
  const paths = layered(cleanStrokes(strokes)).map((s) => {
    if (s.f) {
      let d = '';
      for (let i = 0; i < s.f.length; i += 3) d += `M${s.f[i + 1] * FILL_K} ${s.f[i] * FILL_K}h${(s.f[i + 2] - s.f[i + 1] + 1) * FILL_K}v${FILL_K + .6}h${-(s.f[i + 2] - s.f[i + 1] + 1) * FILL_K}z`;
      return `<path d="${d}" fill="${s.c}" stroke="none"/>`;
    }
    const n = s.p.length >> 1;
    // Pieces of about the same thickness share one path, so even long Pencil lines stay light.
    const groups = new Map();
    for (let i = 0; i < Math.max(1, n); i++) {
      const w = n === 1 ? widthAt(s, 0) : Math.round(widthAt(s, i) * 2) / 2;
      const [x0, y0, cx, cy, x1, y1] = n === 1 ? [s.p[0], s.p[1], null, null, s.p[0] + .1, s.p[1]] : piece(s, i);
      const r = (v) => Math.round(v * 10) / 10;
      groups.set(w, (groups.get(w) || '') + `M${r(x0)} ${r(y0)}${cx == null ? `L${r(x1)} ${r(y1)}` : `Q${r(cx)} ${r(cy)} ${r(x1)} ${r(y1)}`}`);
    }
    return [...groups].map(([w, d]) => `<path d="${d}" stroke="${s.c}" stroke-width="${w}"/>`).join('');
  }).join('');
  return `<svg class="doodle-svg ${cls}" viewBox="0 0 ${SIZE} ${SIZE}" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

// Drawings in lists (Home, Dibujitos) are shown as a picture made once and kept, not as live vector shapes:
// a Pencil line can be hundreds of small pieces, and scrolling past many of those made the page lag.
const pictures = new Map();
const PIC = 640;
function pictureOf(id, strokes) {
  const key = `${id}:${Array.isArray(strokes) ? strokes.length : 0}`;
  if (pictures.has(key)) return pictures.get(key);
  const c = document.createElement('canvas');
  c.width = c.height = PIC;
  const ctx = c.getContext('2d');
  ctx.setTransform(PIC / SIZE, 0, 0, PIC / SIZE, 0, 0);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const s of layered(cleanStrokes(strokes))) drawStroke(ctx, s);
  // A short blob: address instead of the picture's data itself, so redrawing the page stays cheap.
  const bin = atob(c.toDataURL('image/png').split(',')[1]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([bytes], { type: 'image/png' }));
  c.width = c.height = 0;
  if (pictures.size > 300) { const [k, old] = pictures.entries().next().value; pictures.delete(k); URL.revokeObjectURL(old); }
  pictures.set(key, url);
  return url;
}
export const doodleImg = (d, alt = '') => `<img class="doodle-img" src="${pictureOf(d.id, d.strokes)}" alt="${alt}" decoding="async" draggable="false">`;

// Distance from a point to the segment a–b, for the eraser.
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
  const t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}
function hits(s, x, y, r) {
  if (s.f) {
    const gy = Math.floor(y / FILL_K), gx = Math.floor(x / FILL_K);
    for (let i = 0; i < s.f.length; i += 3) if (s.f[i] === gy && s.f[i + 1] <= gx && gx <= s.f[i + 2]) return true;
    return false;
  }
  const p = s.p, n = p.length >> 1, reach = r + s.w / 2;
  if (n === 1) return Math.hypot(x - p[0], y - p[1]) < reach;
  for (let i = 0; i < n - 1; i++) if (segDist(x, y, p[2 * i], p[2 * i + 1], p[2 * i + 2], p[2 * i + 3]) < reach) return true;
  return false;
}

// ── The drawing surface ─────────────────────────────────────────
// Draws with a finger, a mouse or the Apple Pencil. Built the way drawing apps like Procreate feel:
// - every Pencil sample is used (up to 240 a second, not just one per screen refresh),
// - pressure changes the thickness, smoothed so it doesn't wobble, and the first touch borrows the next reading
//   (the Pencil's very first pressure value is often 0),
// - the line runs a little ahead of the Pencil tip, guessed from where it's heading, so it feels glued to the tip,
// - the line being drawn is added to its own layer piece by piece instead of redrawn whole every frame,
// - nothing can leave the page stuck: a lost lift or a new touch always ends the old line.
// Once the Pencil has touched the page (remembered on this device), fingers and palms stop drawing, so a resting hand
// doesn't leave marks. Before that, a big contact or a second contact counts as a palm, and a mark a palm made just
// before the Pencil came down is taken away.
class Pad {
  constructor(canvas, hooks = {}) {
    this.cv = canvas; this.ctx = canvas.getContext('2d', { desynchronized: true });
    this.cache = document.createElement('canvas'); this.cctx = this.cache.getContext('2d');   // finished lines
    this.live = document.createElement('canvas'); this.lctx = this.live.getContext('2d');     // the line being drawn
    this.hooks = hooks;
    this.strokes = [];
    this.remote = new Map();   // the other person's lines while they're still drawing them
    this.mine = null;          // { stroke, pointerId, type, done: pieces already on the live layer }
    this.pred = null;          // where the tip is heading
    this.color = INKS[0]; this.width = SIZES[1]; this.tool = 'pen';
    // Once a Pencil has drawn on this iPad, it's remembered, so a palm is ignored from the very first line next time too
    this.penSeen = (() => { try { return localStorage.getItem('us-pencil') === '1'; } catch { return false; } })();
    this.fingers = 0;          // fingers (not the Pencil) on the screen right now
    this.lastTouch = null;     // the last line a finger drew, and when it ended
    this.raf = 0;
    const on = (t, f) => canvas.addEventListener(t, f, { passive: false });
    on('pointerdown', (e) => this.down(e));
    on('pointermove', (e) => this.move(e));
    on('pointerup', (e) => this.up(e));
    on('pointercancel', (e) => this.up(e, true));
    on('lostpointercapture', (e) => this.up(e));
    // Stop iOS from scrolling, zooming, showing the magnifier or treating the Pencil as Scribble handwriting
    // (Scribble can swallow the start of a line unless touch moves are cancelled).
    const count = (e) => { this.fingers = [...e.touches].filter((t) => t.touchType !== 'stylus').length; };
    on('touchstart', (e) => { e.preventDefault(); count(e); });
    on('touchmove', (e) => e.preventDefault());
    on('touchend', count); on('touchcancel', count);
    on('contextmenu', (e) => e.preventDefault());
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);
  }
  destroy() { this.ro.disconnect(); cancelAnimationFrame(this.raf); }
  resize() {
    const r = this.cv.getBoundingClientRect();
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (this.cv.width === w && this.cv.height === h) return;
    for (const c of [this.cv, this.cache, this.live]) { c.width = w; c.height = h; }
    this.rect = null;
    this.redraw();
    if (this.mine?.stroke) { this.mine.done = 0; this.inkLive(); }
  }
  prep(ctx) {
    const k = this.cv.width / SIZE;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  }
  wipe(ctx, c) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height); }
  redraw() {
    this.wipe(this.cctx, this.cache);
    this.prep(this.cctx);
    for (const s of layered(this.strokes)) drawStroke(this.cctx, s);
    this.frame();
  }
  // Add the new finished pieces of the line being drawn to its layer (the last piece waits for the next point).
  inkLive() {
    const m = this.mine;
    if (!m?.stroke) return;
    const n = m.stroke.p.length >> 1;
    if (!m.done) { this.wipe(this.lctx, this.live); }
    if (n - 1 > m.done) { this.prep(this.lctx); drawPieces(this.lctx, m.stroke, m.done, n - 1); m.done = n - 1; }
  }
  frame() {
    if (this.raf) return;
    this.raf = requestAnimationFrame(() => {
      this.raf = 0;
      const { ctx } = this;
      this.wipe(ctx, this.cv);
      ctx.drawImage(this.cache, 0, 0);
      const s = this.mine?.stroke;
      if (s) ctx.drawImage(this.live, 0, 0);
      this.prep(ctx);
      for (const r of this.remote.values()) drawStroke(ctx, r);
      if (s) {
        const n = s.p.length >> 1;
        if (n === 1) drawStroke(ctx, s); else drawPieces(ctx, s, n - 1, n);   // the open end
        if (this.pred && n > 1) {
          ctx.strokeStyle = s.c; ctx.lineWidth = widthAt(s, n - 1);
          ctx.beginPath(); ctx.moveTo(s.p[2 * n - 2], s.p[2 * n - 1]); ctx.lineTo(this.pred[0], this.pred[1]); ctx.stroke();
        }
      }
    });
  }
  point(e) {
    const r = this.rect || (this.rect = this.cv.getBoundingClientRect());
    return [
      Math.round(Math.max(0, Math.min(SIZE, ((e.clientX - r.left) / r.width) * SIZE))),
      Math.round(Math.max(0, Math.min(SIZE, ((e.clientY - r.top) / r.height) * SIZE))),
    ];
  }
  pressure(ev, m) {
    if (m.type !== 'pen') return null;
    const raw = ev.pressure > 0 ? ev.pressure : null;
    if (raw == null) return m.lastQ ?? null;
    // Pressure is kept as 0–100 from the first sample, so the line looks the same while drawing and after the lift.
    // Smoothed strongly, so the thickness eases rather than blotting.
    const v = raw * 100;
    m.lastQ = m.lastQ == null ? v : m.lastQ * 0.8 + v * 0.2;
    return Math.round(m.lastQ);
  }
  // End whatever line is open, keeping it (a lifted Pencil) or dropping it (a palm).
  finish(keep) {
    const m = this.mine;
    this.mine = null; this.pred = null;
    if (!m || m.erasing) { this.frame(); return; }
    if (!keep) { this.frame(); return; }
    const s = m.stroke;
    if (s.q && s.q.some((v) => v == null)) { const first = s.q.find((v) => v != null) ?? 50; s.q = s.q.map((v) => v ?? first); }
    this.strokes.push(s);
    this.lastTouch = m.type === 'touch' ? { id: s.id, at: performance.now() } : null;
    drawStroke(this.cctx, s);
    this.frame();
    this.hooks.onEnd?.(s);
    this.hooks.onChange?.();
  }
  down(e) {
    e.preventDefault();
    this.rect = this.cv.getBoundingClientRect();
    if (e.pointerType === 'pen') {
      if (!this.penSeen) { this.penSeen = true; try { localStorage.setItem('us-pencil', '1'); } catch {} }
      if (this.mine) this.finish(this.mine.type === 'pen');   // a palm landed first (drop it), or a lift we never heard about
      // A palm that touched down just before the Pencil and already lifted: take its mark away again
      const lt = this.lastTouch; this.lastTouch = null;
      if (lt && performance.now() - lt.at < 600 && this.strokes.some((x) => x.id === lt.id)) {
        if (this.hooks.onPalm) this.hooks.onPalm(lt.id); else this.remove([lt.id]);
      }
    } else if (e.pointerType === 'touch') {
      if (this.penSeen) return;
      // A palm: a big contact patch, or more than one finger down at once. Drop the line it started and ignore it.
      const palm = e.width > 60 || e.height > 60 || this.fingers > 1 || (this.fingers === 1 && this.mine?.type === 'touch');
      if (palm) { if (this.mine?.type === 'touch') this.finish(false); return; }
      if (this.mine) this.finish(true);
    } else if (this.mine) this.finish(true);
    if (e.button > 0) return;
    if (this.hooks.canDraw && !this.hooks.canDraw()) { this.hooks.onBlocked?.(); return; }
    try { this.cv.setPointerCapture(e.pointerId); } catch {}
    const [x, y] = this.point(e);
    if (this.tool === 'eraser') { this.mine = { pointerId: e.pointerId, type: e.pointerType, erasing: true }; this.erase(x, y); return; }
    if (this.tool === 'fill') { this.fill(x, y); return; }
    const m = { pointerId: e.pointerId, type: e.pointerType, done: 0, lastQ: null };
    const q = this.pressure(e, m);
    m.stroke = { id: uid(), c: this.color, w: this.width, p: [x, y], ...(m.type === 'pen' ? { q: [q] } : {}) };
    this.mine = m;
    this.wipe(this.lctx, this.live);
    this.hooks.onStart?.(m.stroke);
    this.frame();
  }
  move(e) {
    const m = this.mine;
    if (!m || e.pointerId !== m.pointerId) return;
    e.preventDefault();
    // A Pencil hovering (iPad Pro) after a lift we never heard about: end the line.
    if (m.type === 'pen' && e.buttons === 0) { this.finish(true); return; }
    let evs = e.getCoalescedEvents?.() || [];
    if (!evs.length) evs = [e];
    for (const ev of evs) {
      const [x, y] = this.point(ev);
      if (m.erasing) { this.erase(x, y); continue; }
      const s = m.stroke, p = s.p, lx = p[p.length - 2], ly = p[p.length - 1];
      const q = this.pressure(ev, m);
      if (s.q && s.q[s.q.length - 1] == null && q != null) s.q = s.q.map((v) => v ?? q);   // the first reading was empty
      if (Math.hypot(x - lx, y - ly) < 1.2) continue;
      if (p.length >= MAX_POINTS * 2) { this.carryOn(m); continue; }
      p.push(x, y); if (s.q) s.q.push(q);
      this.hooks.onPoint?.(s, x, y);
    }
    if (m.stroke) {
      // Run the line a little ahead of the tip: the browser's own guess where it has one, else from the last move.
      const pr = e.getPredictedEvents?.() || [];
      const p = m.stroke.p, n = p.length >> 1;
      if (pr.length) this.pred = this.point(pr[pr.length - 1]);
      else if (n > 2) {
        const dx = p[2 * n - 2] - p[2 * n - 4], dy = p[2 * n - 1] - p[2 * n - 3], d = Math.hypot(dx, dy), k = Math.min(1, 24 / (d || 1));
        this.pred = d > 1 ? [p[2 * n - 2] + dx * k, p[2 * n - 1] + dy * k] : null;
      }
      this.inkLive();
    }
    this.frame();
  }
  // A very long line (thousands of Pencil samples) is ended and carried straight on as a new line from the same
  // spot, so it never stops drawing however long you keep going.
  carryOn(m) {
    const s = m.stroke, n = s.p.length >> 1;
    const lastQ = s.q ? s.q[s.q.length - 1] : null, lx = s.p[2 * n - 2], ly = s.p[2 * n - 1];
    const { pointerId, type } = m, keepQ = m.lastQ;
    this.finish(true);
    const next = { pointerId, type, done: 0, lastQ: keepQ };
    next.stroke = { id: uid(), c: s.c, w: s.w, p: [lx, ly], ...(s.q ? { q: [lastQ] } : {}) };
    this.mine = next;
    this.wipe(this.lctx, this.live);
    this.hooks.onStart?.(next.stroke);
  }
  up(e, cancelled = false) {
    const m = this.mine;
    if (!m || e.pointerId !== m.pointerId) return;
    if (m.erasing) { this.mine = null; return; }
    // A cancelled finger after the Pencil has been used is a palm: drop it. Anything else is kept.
    this.finish(!(cancelled && m.type === 'touch' && this.penSeen));
  }
  fill(x, y) {
    const f = bucket(this.strokes, x, y, this.color);
    if (!f) return;
    const s = { id: uid(), c: this.color, w: 2, p: [x, y], f };
    this.strokes.push(s);
    this.redraw();
    this.hooks.onEnd?.(s);
    this.hooks.onChange?.();
  }
  erase(x, y) {
    const gone = this.strokes.filter((s) => hits(s, x, y, 14));
    if (!gone.length) return;
    const ids = new Set(gone.map((s) => s.id));
    this.strokes = this.strokes.filter((s) => !ids.has(s.id));
    this.redraw();
    this.hooks.onErase?.([...ids]);
    this.hooks.onChange?.();
  }
  set(strokes) { this.strokes = strokes; this.redraw(); this.hooks.onChange?.(); }
  add(s) { if (this.strokes.some((x) => x.id === s.id)) return; this.strokes.push(s); if (s.f) this.redraw(); else { this.prep(this.cctx); drawStroke(this.cctx, s); this.frame(); } this.hooks.onChange?.(); }
  remove(ids) { const set = new Set(ids); this.strokes = this.strokes.filter((s) => !set.has(s.id)); this.redraw(); this.hooks.onChange?.(); }
  undo(filter = () => true) {
    for (let i = this.strokes.length - 1; i >= 0; i--) {
      if (!filter(this.strokes[i])) continue;
      const [s] = this.strokes.splice(i, 1);
      this.redraw(); this.hooks.onChange?.();
      return s;
    }
    return null;
  }
}

// ── The full-screen drawing page ────────────────────────────────
const X_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const REDO_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/></svg>';
const UNDO_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>';
const FILL_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(40 10 11.5)"><path d="M3.8 8.5h12.4l-1.4 10.2a2 2 0 0 1-2 1.7H7.2a2 2 0 0 1-2-1.7z" fill="currentColor" fill-opacity=".18"/><path d="M6.2 8.5a3.8 3.8 0 0 1 7.6 0"/></g><path d="M20.4 14c0 1.7 1.7 3.1 1.7 4.6a1.7 1.7 0 0 1-3.4 0c0-1.5 1.7-2.9 1.7-4.6z" fill="currentColor" stroke="none"/></svg>';
const ERASER_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 20h12"/><path d="M4.5 15.5 14 6a2.1 2.1 0 0 1 3 0l2 2a2.1 2.1 0 0 1 0 3L10.5 19H8z"/><path d="m9 11 5 5"/></svg>';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let openOne = null;
export const padOpen = () => !!openOne;

// opts: { title, sub, action, draftKey, live, extraTools, onDone(strokes), onClose() }
export function openPad(opts) {
  openOne?.close();
  const root = document.createElement('div');
  root.className = `dpad ${opts.live ? 'dpad-live' : ''}`;
  root.innerHTML = `
    <div class="dpad-in">
      <header class="dpad-head">
        <button class="dpad-x" aria-label="Close">${X_ICON}</button>
        <div class="dpad-title"><b>${esc(opts.title)}</b><small class="dpad-sub">${opts.sub || ''}</small></div>
        <button class="dpad-go" disabled>${esc(opts.action || 'Send')}</button>
      </header>
      <div class="dpad-banner" hidden></div>
      <div class="dpad-paper"><div class="dpad-sheet">
        <canvas></canvas>
        <div class="dpad-offer" hidden></div>
        <span class="dpad-hint">Draw with your finger or Apple Pencil</span>
        <span class="dpad-them" hidden></span>
      </div></div>
      <div class="dpad-tools">
        <div class="dpad-inks">${INKS.map((c, i) => `<button class="dpad-ink ${i === 0 ? 'on' : ''}" data-c="${c}" style="--c:${c}" aria-label="Colour ${i + 1}"></button>`).join('')}</div>
        <div class="dpad-row">
          <div class="dpad-sizes">${SIZES.map((w, i) => `<button class="dpad-size ${i === 1 ? 'on' : ''}" data-w="${w}" aria-label="${['Thin', 'Medium', 'Thick'][i]} line"><i style="--w:${6 + i * 6}px"></i></button>`).join('')}</div>
          <button class="dpad-tool dpad-fill" aria-label="Fill" aria-pressed="false">${FILL_ICON}</button>
          <button class="dpad-tool dpad-eraser" aria-label="Eraser" aria-pressed="false">${ERASER_ICON}</button>
          <button class="dpad-tool dpad-undo" aria-label="Undo">${UNDO_ICON}</button>
          <button class="dpad-tool dpad-redo" aria-label="Redo" disabled>${REDO_ICON}</button>
          ${opts.extraTools || ''}
        </div>
      </div>
    </div>`;
  document.body.appendChild(root);
  document.body.classList.add('dpad-open');

  const $ = (s) => root.querySelector(s);
  const go = $('.dpad-go'), hint = $('.dpad-hint');
  const draftKey = opts.draftKey ? `us-doodle-draft-${opts.draftKey}` : null;
  const sync = () => {
    const any = pad.strokes.length > 0;
    if (!opts.live) go.disabled = !any;
    hint.hidden = any || touched;
  };
  // The hint goes away the moment a finger or the Pencil touches the page.
  let touched = false;
  $('canvas').addEventListener('pointerdown', () => { touched = true; hint.hidden = true; });
  // Redo: what undo took away, newest last. Drawing something new clears it, like any drawing app.
  const undone = [];
  const redoBtn = () => $('.dpad-redo');
  const pad = new Pad($('canvas'), {
    ...opts.hooks,
    onEnd: (st) => { undone.length = 0; redoBtn().disabled = true; opts.hooks?.onEnd?.(st); },
    onChange: () => {
      sync();
      if (draftKey) { try { localStorage.setItem(draftKey, JSON.stringify(pad.strokes)); } catch {} }
      opts.hooks?.onChange?.();
    },
  });
  if (opts.live) go.disabled = false;
  if (draftKey) {
    try { const saved = cleanStrokes(JSON.parse(localStorage.getItem(draftKey) || '[]')); if (saved.length) pad.set(saved); } catch {}
  }
  sync();

  root.querySelectorAll('.dpad-ink').forEach((b) => b.addEventListener('click', () => {
    root.querySelectorAll('.dpad-ink').forEach((x) => x.classList.toggle('on', x === b));
    pad.color = b.dataset.c; if (pad.tool !== 'fill') setTool('pen');
  }));
  root.querySelectorAll('.dpad-size').forEach((b) => b.addEventListener('click', () => {
    root.querySelectorAll('.dpad-size').forEach((x) => x.classList.toggle('on', x === b));
    pad.width = Number(b.dataset.w); setTool('pen');
  }));
  const eraser = $('.dpad-eraser'), filler = $('.dpad-fill');
  const setTool = (t) => {
    pad.tool = t;
    for (const [b, k] of [[eraser, 'eraser'], [filler, 'fill']]) { b.classList.toggle('on', t === k); b.setAttribute('aria-pressed', String(t === k)); }
    root.classList.toggle('erasing', t === 'eraser'); root.classList.toggle('filling', t === 'fill');
  };
  eraser.addEventListener('click', () => setTool(pad.tool === 'eraser' ? 'pen' : 'eraser'));
  filler.addEventListener('click', () => setTool(pad.tool === 'fill' ? 'pen' : 'fill'));
  $('.dpad-undo').addEventListener('click', () => {
    const s = opts.onUndo ? opts.onUndo(pad) : pad.undo();
    if (s) { undone.push(s); redoBtn().disabled = false; }
  });
  $('.dpad-redo').addEventListener('click', () => {
    const s = undone.pop();
    if (s) { pad.set([...pad.strokes, s]); opts.onRedo?.(s); }
    redoBtn().disabled = !undone.length;
  });

  const ctl = {
    root, pad,
    setSub(html) { $('.dpad-sub').innerHTML = html; },
    clearDraft() { if (draftKey) localStorage.removeItem(draftKey); },
    busy(on) { go.disabled = on || (!opts.live && !pad.strokes.length); },
    close() {
      if (openOne !== ctl) return;
      openOne = null;
      pad.destroy(); root.remove();
      document.body.classList.remove('dpad-open');
      opts.onClose?.();
    },
  };
  $('.dpad-x').addEventListener('click', () => ctl.close());
  go.addEventListener('click', async () => {
    if (go.disabled) return;
    ctl.busy(true);
    try { await opts.onDone?.(pad.strokes.map(({ id, c, w, p, q, f }) => ({ id, c, w, p, ...(q ? { q } : {}), ...(f ? { f } : {}) })), ctl); }
    finally { if (openOne === ctl) ctl.busy(false); }
  });
  openOne = ctl;
  return ctl;
}

// A drawing shown full screen, from the feed or a notification.
export function openViewer({ title, sub, strokes, actions = [] }) {
  openOne?.close();
  const root = document.createElement('div');
  root.className = 'dpad dpad-view';
  root.innerHTML = `
    <div class="dpad-in">
      <header class="dpad-head">
        <button class="dpad-x" aria-label="Close">${X_ICON}</button>
        <div class="dpad-title"><b>${esc(title)}</b><small>${sub || ''}</small></div>
        <span></span>
      </header>
      <div class="dpad-paper"><div class="dpad-sheet">${strokesSvg(strokes)}</div></div>
      <div class="dpad-acts">${actions.map((a, i) => `<button class="${a.cls || 'btn'}" data-i="${i}">${a.label}</button>`).join('')}</div>
    </div>`;
  document.body.appendChild(root);
  document.body.classList.add('dpad-open');
  const ctl = {
    root,
    close() {
      if (openOne !== ctl) return;
      openOne = null; root.remove(); document.body.classList.remove('dpad-open');
    },
  };
  root.querySelector('.dpad-x').addEventListener('click', () => ctl.close());
  root.querySelectorAll('.dpad-acts button').forEach((b) => b.addEventListener('click', () => actions[Number(b.dataset.i)].run(ctl)));
  openOne = ctl;
  return ctl;
}

// ── Drawing together, live ──────────────────────────────────────
// Lines travel between the two phones over a Supabase Realtime channel as they're drawn,
// and every finished line is kept in the live_strokes table so the canvas is still there next time.
let live = null;   // { ch, me, handlers, partnerHere }
export const partnerDrawing = () => !!live?.partnerHere;

export function connectLive(sb, me, onPresence) {
  if (live) return;
  const ch = sb.channel('doodle-live', { config: { broadcast: { self: false }, presence: { key: me.id } } });
  live = { ch, me, handlers: null, partnerHere: false };
  const h = (ev) => ({ payload }) => live.handlers?.[ev]?.(payload);
  ch.on('broadcast', { event: 'pt' }, h('pt'))
    .on('broadcast', { event: 'end' }, h('end'))
    .on('broadcast', { event: 'del' }, h('del'))
    .on('broadcast', { event: 'clear' }, h('clear'))
    .on('broadcast', { event: 'chal' }, h('chal'))
    .on('presence', { event: 'sync' }, () => {
      const here = Object.keys(ch.presenceState()).some((k) => k !== me.id);
      if (here === live.partnerHere) return;
      live.partnerHere = here;
      live.handlers?.presence?.(here);
      onPresence?.(here);
    })
    .subscribe();
}

// opts: { sb, me, partnerName, onSave(strokes), onInvite() }
export async function openLive({ sb, me, partnerName, onSave, onInvite }) {
  if (!live) connectLive(sb, me);
  const { ch } = live;
  const send = (event, payload) => ch.send({ type: 'broadcast', event, payload }).catch(() => {});
  const status = (here) => here
    ? `<span class="dpad-dot"></span>${esc(partnerName)} is drawing with you right now ✏️`
    : `${esc(partnerName)} isn’t here yet · <button class="dpad-invite">Invite ${esc(partnerName)}</button>`;

  // Points of the line being drawn go out in small batches, about 20 times a second.
  let pending = null, flushT = 0;
  const flush = () => {
    flushT = 0;
    if (!pending) return;
    send('pt', pending); pending = null;
  };
  const q100 = (v) => (v == null ? 50 : Math.round(v));
  const queue = (s, pts, first, qs) => {
    if (!pending || pending.id !== s.id) { flush(); pending = { id: s.id, c: s.c, w: s.w, p: [], ...(s.q ? { q: [] } : {}), first }; }
    pending.p.push(...pts);
    if (pending.q) pending.q.push(...(qs || []).map(q100));
    if (!flushT) flushT = setTimeout(flush, 50);
  };

  const ctl = openPad({
    live: true,
    title: 'Dibujemos juntos',
    sub: status(live.partnerHere),
    action: 'Save to diary',
    extraTools: '<button class="dpad-tool dpad-clear">Clear</button><button class="dpad-tool dpad-chal">🎲 Challenge</button>',
    hooks: {
      canDraw: () => canDraw(),
      onBlocked: () => { banner.classList.remove('nudge'); void banner.offsetWidth; banner.classList.add('nudge'); },
      onChange: () => showChal(),
      onStart: (s) => { s.a = me.id; queue(s, s.p.slice(), true, s.q); },
      onPoint: (s, x, y) => queue(s, [x, y], false, s.q ? [s.q[s.q.length - 1]] : null),
      onEnd: (s) => {
        flush(); send('end', s);
        sb.from('live_strokes').insert({ id: s.id, stroke: s }).then(({ error }) => error && console.error(error));
      },
      onErase: (ids) => { send('del', { ids }); sb.from('live_strokes').delete().in('id', ids).then(() => {}); },
      onPalm: (id) => { pad.remove([id]); send('del', { ids: [id] }); sb.from('live_strokes').delete().eq('id', id).then(() => {}); },
    },
    onUndo: (pad) => {
      const s = pad.undo((x) => !x.a || x.a === me.id);
      if (s) { send('del', { ids: [s.id] }); sb.from('live_strokes').delete().eq('id', s.id).then(() => {}); }
      return s;
    },
    onRedo: (s) => { send('end', s); sb.from('live_strokes').insert({ id: s.id, stroke: s }).then(() => {}); },
    onDone: async (strokes, c) => { if (strokes.length) await onSave(strokes, c); },
    onClose: () => { live.handlers = null; clearInterval(tick); ch.untrack().catch(() => {}); },
  });
  const { pad, root } = ctl;
  const them = root.querySelector('.dpad-them');
  them.textContent = `✏️ ${partnerName}`;
  let themT = 0;
  const showThem = (x, y) => {
    them.hidden = false;
    them.style.left = `${x / 10}%`; them.style.top = `${y / 10}%`;
    them.classList.toggle('flip', x > 650);
    clearTimeout(themT); themT = setTimeout(() => (them.hidden = true), 1600);
  };
  // ── Challenges: a random thing to draw together, with a twist ──
  const banner = root.querySelector('.dpad-banner'), offer = root.querySelector('.dpad-offer');
  let chal = null, tick = 0, draft = null;
  const myColour = () => chal?.colours?.[me.id] || chal?.colours?.other;
  const turnOk = () => {
    if (pad.remote.size) return false;
    const last = pad.strokes[pad.strokes.length - 1];
    return !last || last.a !== me.id;
  };
  const canDraw = () => {
    if (!chal) return true;
    if (chal.mode === 'speed') return Date.now() < chal.end;
    if (chal.mode === 'turns') return turnOk();
    return true;
  };
  const mmss = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
  function showChal() {
    root.classList.toggle('chal-colour', chal?.mode === 'colour');
    if (!chal) { banner.hidden = true; clearInterval(tick); tick = 0; return; }
    if (chal.mode === 'colour' && myColour()) {
      pad.color = myColour(); if (pad.tool === 'eraser') root.querySelector('.dpad-eraser').click();
    }
    const rule = TWISTS[chal.mode];
    let state = '';
    if (chal.mode === 'speed') {
      const left = chal.end - Date.now();
      state = left > 0 ? `<b class="dpad-clock ${left < 10000 ? 'hurry' : ''}">⏱ ${mmss(left)}</b>` : '<b>Time’s up! Save it to keep it ✨</b>';
      if (left > 0 && !tick) tick = setInterval(showChal, 250);
      if (left <= 0) { clearInterval(tick); tick = 0; }
    } else if (chal.mode === 'turns') {
      state = turnOk() ? '<b>Your turn: one line</b>' : `<b>${esc(partnerName)}’s turn</b>`;
    } else {
      state = `<b>Your colour <i class="dpad-swatch" style="--c:${myColour()}"></i></b>`;
    }
    banner.hidden = false;
    banner.innerHTML = `<span class="dpad-chal-t"><small>Draw together · ${rule.name}</small>${esc(chal.prompt)}</span>${state}`;
  }
  function applyChal(c) {
    if (!c || !c.prompt || !TWISTS[c.mode]) { chal = null; showChal(); return; }
    chal = { prompt: String(c.prompt).slice(0, 120), mode: c.mode, end: Number(c.end) || 0, colours: c.colours || {} };
    showChal();
  }
  function roll() {
    const modes = Object.keys(TWISTS);
    const mode = modes[Math.floor(Math.random() * modes.length)];
    const cs = INKS.filter((c) => c !== '#1E1E1E' && c !== '#FFFFFF').sort(() => Math.random() - .5);
    draft = { prompt: randomPrompt(draft?.prompt || chal?.prompt, SIMPLE_PROMPTS), mode, colours: { [me.id]: cs[0], other: cs[1] } };
    offer.hidden = false;
    offer.innerHTML = `
      <small>Draw together</small>
      <b>${esc(draft.prompt)}</b>
      <span class="dpad-twist">${TWISTS[mode].emoji} ${TWISTS[mode].name}<small>${TWISTS[mode].how}</small></span>
      ${pad.strokes.length ? '<small class="dpad-fresh">Starts a fresh page</small>' : ''}
      <span class="dpad-offer-b"><button class="dpad-tool dpad-reroll">🎲 Another</button><button class="dpad-go dpad-start">Start</button></span>
      <button class="dpad-offer-x" aria-label="Never mind">${X_ICON}</button>`;
  }
  function wipe() {
    pad.remote.clear(); pad.set([]);
    return sb.from('live_strokes').delete().not('id', 'is', null).then(() => {});
  }
  async function start() {
    const c = { ...draft, end: draft.mode === 'speed' ? Date.now() + 60000 : 0 };
    offer.hidden = true; draft = null;
    const wiped = wipe(); send('clear', {});
    applyChal(c); send('chal', c);
    // Kept on the canvas too, so it's still there when the other one opens it later
    await wiped;
    sb.from('live_strokes').insert({ id: 'challenge', stroke: { chal: c } }).then(() => {});
  }

  root.addEventListener('click', (e) => {
    if (e.target.closest('.dpad-chal, .dpad-reroll')) roll();
    if (e.target.closest('.dpad-offer-x')) { offer.hidden = true; draft = null; }
    if (e.target.closest('.dpad-start')) start();
    if (e.target.closest('.dpad-invite')) { onInvite(); ctl.setSub(`Invite sent. Waiting for ${esc(partnerName)}…`); }
    if (e.target.closest('.dpad-clear')) {
      if (!pad.strokes.length && !chal) return;
      wipe(); send('clear', {}); applyChal(null);
    }
  });

  live.handlers = {
    presence: (here) => ctl.setSub(status(here)),
    pt: (d) => {
      const s = cleanStroke(d);
      const cur = pad.remote.get(s.id);
      if (cur) {
        cur.p.push(...s.p);
        if (cur.q && s.q) cur.q.push(...s.q); else delete cur.q;
      } else pad.remote.set(s.id, s);
      const p = pad.remote.get(s.id).p;
      if (p.length) showThem(p[p.length - 2], p[p.length - 1]);
      pad.frame();
    },
    end: (d) => { const s = cleanStroke(d); pad.remote.delete(s.id); if (s.p.length >= 2) pad.add(s); else pad.frame(); },
    del: (d) => { if (Array.isArray(d?.ids)) pad.remove(d.ids.map(String)); },
    clear: () => { pad.remote.clear(); pad.set([]); applyChal(null); },
    chal: (c) => applyChal(c),
  };
  ch.track({ name: me.name, at: Date.now() }).catch(() => {});

  // What's already on the canvas from before
  const { data, error } = await sb.from('live_strokes').select('id,author,stroke').order('created_at', { ascending: true }).limit(3000);
  if (!error && data) {
    const c = data.find((r) => r.id === 'challenge');
    if (c) applyChal(c.stroke?.chal);
    const known = new Set(pad.strokes.map((s) => s.id));
    const saved = cleanStrokes(data.map((r) => ({ ...r.stroke, id: r.id, a: r.author }))).filter((s) => !known.has(s.id));
    if (saved.length) pad.set([...saved, ...pad.strokes]);
  }
  return ctl;
}
