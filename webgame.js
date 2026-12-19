import { headPath, COLORS, EYES } from './characters.js';

// Easter egg: web swing. Tap the logo 3 times fast to open it.
// Hold anywhere to shoot a web up and ahead and swing on it; let go to fly. Grab hearts, don't fall into the street.

const BEST_KEY = 'us-webswing-best';
const GRAV = 1500;          // px/s²
const HEART_PTS = 5;
const TOWERS = ['#E8262B', '#FFD93B', '#2E6FC7', '#F2F2F2', '#E8262B', '#7A4FD6'];   // comic primaries

export function startWebGame({ kind = 'arch' } = {}) {
  if (document.querySelector('.webgame')) return;
  const root = document.createElement('div');
  root.className = 'webgame';
  root.innerHTML = `
    <canvas></canvas>
    <div class="wg-hud"><span class="wg-score">0</span><span class="wg-best"></span></div>
    <button class="wg-x" aria-label="Close game"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    <div class="wg-msg"></div>`;
  document.body.appendChild(root);
  document.body.classList.add('wg-open');

  const cv = root.querySelector('canvas');
  const ctx = cv.getContext('2d');
  const scoreEl = root.querySelector('.wg-score');
  const bestEl = root.querySelector('.wg-best');
  const msg = root.querySelector('.wg-msg');
  const hero = new Image();
  // The hero: the character's whole body (the app only ever shows the top half), with superhero lenses for eyes.
  // Both get a flat bottom with softly rounded corners.
  const [[lx, ly], [rx, ry]] = EYES[kind] || EYES.arch;
  const body = kind === 'cloud'
    ? headPath('cloud').replace('M28 200 A20 20 0 0 1 8 180', 'M42 214 A34 34 0 0 1 8 180').replace(' A22 22 0 0 1 174 200 Z', ' L196 180 A34 34 0 0 1 162 214 Z')
    : 'M38 194 V106 C38 68 66 42 100 42 C134 42 162 68 162 106 V194 Q162 214 142 214 H58 Q38 214 38 194 Z';
  // Thin web lines over the suit: spokes from between the eyes, joined by sagging rings
  const cx = (lx + rx) / 2, cy = ly - 6;
  const spokes = 16, ang = (k) => (k / spokes) * Math.PI * 2;
  const pt = (k, r) => [cx + Math.cos(ang(k)) * r, cy + Math.sin(ang(k)) * r];
  let web = '';
  for (let k = 0; k < spokes; k++) { const [x, y] = pt(k, 260); web += `M${cx} ${cy} L${x.toFixed(1)} ${y.toFixed(1)} `; }
  for (const r of [26, 50, 76, 104, 134]) {
    for (let k = 0; k < spokes; k++) {
      const [x1, y1] = pt(k, r), [x2, y2] = pt(k + 1, r);
      const mid = (ang(k) + ang(k + 1)) / 2, sag = r * 0.86;
      web += `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${(cx + Math.cos(mid) * sag).toFixed(1)} ${(cy + Math.sin(mid) * sag).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)} `;
    }
  }
  const lens = 'M15 6 C10 -12 -8 -22 -26 -24 C-32 -4 -22 18 -3 18 C10 18 17 14 15 6 Z';
  const heroSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 22 224 224">
    <defs><clipPath id="suit"><path d="${body}"/></clipPath></defs>
    <path d="${body}" fill="#111" stroke="#111" stroke-width="14" stroke-linejoin="round"/>
    <path d="${body}" fill="${COLORS[kind] || COLORS.arch}"/>
    <path d="${web}" clip-path="url(#suit)" fill="none" stroke="#111" stroke-opacity=".38" stroke-width="2.2" stroke-linecap="round"/>
    <g fill="#fff" stroke="#111" stroke-width="7" stroke-linejoin="round">
      <path d="${lens}" transform="translate(${lx} ${ly}) scale(1.18)"/>
      <path d="${lens}" transform="translate(${rx} ${ry}) scale(-1.18 1.18)"/></g></svg>`;
  hero.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(heroSvg);

  let W = 0, H = 0, dpr = 1;
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = root.clientWidth; H = root.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  window.addEventListener('resize', size);

  let best = Number(localStorage.getItem(BEST_KEY) || 0);
  let mode = 'ready';        // ready → play → over
  let pops = [], spiders = [], nextSpiderX;
  let p, rope, hearts, buildings, camX, score, bonus, last, raf, holding = false, nextHeartX, nextBuildX;
  const R = 22;              // hero radius

  function reset() {
    p = { x: 80, y: H * 0.45, vx: 260, vy: -80, spin: 0 };
    rope = null; hearts = []; buildings = []; camX = 0; score = 0; bonus = 0;
    nextHeartX = 400; nextBuildX = -40; pops = []; spiders = []; nextSpiderX = 900;
    while (nextBuildX < W * 2) addBuilding();
    while (nextHeartX < W * 2) addHeart();
  }
  function addSpider() {
    spiders.push({ x: nextSpiderX, y: H * (0.2 + Math.random() * 0.35), got: false, t: Math.random() * 6 });
    nextSpiderX += 500 + Math.random() * 500;
  }
  function addBuilding() {
    const w = 70 + Math.random() * 90;
    const h = H * (0.25 + Math.random() * 0.4);
    buildings.push({ x: nextBuildX, w, h, seed: Math.random() * 1000, c: TOWERS[Math.floor(Math.random() * TOWERS.length)] });
    nextBuildX += w + 6 + Math.random() * 18;
  }
  function addHeart() {
    hearts.push({ x: nextHeartX, y: H * (0.25 + Math.random() * 0.4), got: false, t: Math.random() * 6 });
    nextHeartX += 160 + Math.random() * 220;
  }

  function shoot() {
    // Web goes up and ahead to the "sky line" near the top of the screen.
    const ax = p.x + Math.max(120, W * 0.32) + Math.max(0, p.vx) * 0.12;
    const ay = H * 0.08;
    const len = Math.hypot(ax - p.x, ay - p.y);
    rope = { x: ax, y: ay, len: Math.max(60, len * 0.92) };
    pops.push({ x: p.x + 10, y: p.y - 34, t: 0, text: Math.random() < 0.5 ? '¡THWIP!' : 'THWIP!' });
  }

  function step(dt) {
    p.vy += GRAV * dt;
    if (rope) p.vx += 40 * dt;          // a little push while swinging keeps it lively
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (rope) {
      const dx = p.x - rope.x, dy = p.y - rope.y, d = Math.hypot(dx, dy);
      if (d > rope.len) {
        const nx = dx / d, ny = dy / d;
        p.x = rope.x + nx * rope.len; p.y = rope.y + ny * rope.len;
        const radial = p.vx * nx + p.vy * ny;
        if (radial > 0) { p.vx -= radial * nx; p.vy -= radial * ny; }
      }
    }
    if (p.y < R) { p.y = R; p.vy = Math.max(0, p.vy); }
    p.spin += (p.vx / 600) * dt * (rope ? 0.3 : 1);

    // Camera follows; keep the hero about a third in from the left.
    camX += ((p.x - W * 0.33) - camX) * Math.min(1, dt * 6);
    while (nextBuildX < camX + W * 2) addBuilding();
    while (nextHeartX < camX + W * 2) addHeart();
    while (nextSpiderX < camX + W * 2) addSpider();
    spiders = spiders.filter((sp) => sp.x > camX - 100);
    for (const sp of spiders) {
      sp.t += dt;
      if (!sp.got && Math.hypot(sp.x - p.x, sp.y + Math.sin(sp.t * 2) * 12 - p.y) < R + 14) { sp.got = true; bonus += 10; navigator.vibrate?.(20); pops.push({ x: sp.x, y: sp.y - 20, t: 0, text: '+10' }); }
    }
    pops = pops.filter((q) => (q.t += dt) < 0.7);
    buildings = buildings.filter((b) => b.x + b.w > camX - 100);
    hearts = hearts.filter((h) => h.x > camX - 100);

    for (const h of hearts) {
      h.t += dt;
      if (!h.got && Math.hypot(h.x - p.x, h.y - p.y) < R + 16) { h.got = true; bonus += HEART_PTS; navigator.vibrate?.(15); }
    }
    score = Math.max(score, Math.floor(p.x / 40) + bonus);
    scoreEl.textContent = score;

    if (p.y > H + R) over();
  }

  // Comic book look: flat primary colors, thick black outlines, halftone dots
  const INK = '#111';
  let dots;
  function halftone(color, bg, step = 9, r = 2.2) {
    const c = document.createElement('canvas'); c.width = c.height = step * 2;
    const x = c.getContext('2d');
    x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.fillStyle = color;
    for (const [cx, cy] of [[step / 2, step / 2], [step * 1.5, step * 1.5]]) { x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); }
    return ctx.createPattern(c, 'repeat');
  }
  function burst(x, y, rad, fill) {
    ctx.beginPath();
    for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, rr = k % 2 ? rad * 0.62 : rad; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.75); }
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  }
  function draw() {
    dots ||= { sky: halftone('#7CC6F2', '#A9DDFB', 10, 2.6), far: halftone('#2E6FC7', '#3F86DB', 8, 2) };
    // Sky with halftone dots
    ctx.fillStyle = dots.sky; ctx.fillRect(0, 0, W, H);
    // Far skyline (parallax), blue dots
    ctx.fillStyle = dots.far; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    for (let i = -1; i < W / 50 + 2; i++) {
      const wx = i * 50 - ((camX * 0.3) % 50);
      const hh = 70 + ((Math.floor((i + Math.floor(camX * 0.3 / 50)) * 9301 + 49297) % 233280) / 233280) * 100;
      ctx.fillRect(wx, H - hh - 40, 46, hh + 40); ctx.strokeRect(wx, H - hh - 40, 46, hh + 44);
    }
    ctx.save(); ctx.translate(-camX, 0);
    // Near buildings: bold color, black outline, outlined windows
    for (const b of buildings) {
      ctx.fillStyle = b.c; ctx.fillRect(b.x, H - b.h, b.w, b.h + 10);
      ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(b.x, H - b.h, b.w, b.h + 10);
      ctx.fillStyle = INK; ctx.fillRect(b.x - 4, H - b.h - 8, b.w + 8, 10);      // roof ledge
      let s = b.seed; ctx.lineWidth = 2;
      for (let wy = H - b.h + 18; wy < H - 14; wy += 24) for (let wx = b.x + 10; wx < b.x + b.w - 16; wx += 20) {
        s = (s * 9301 + 49297) % 233280;
        ctx.fillStyle = s / 233280 > 0.6 ? '#FFF6B8' : '#fff';
        ctx.fillRect(wx, wy, 10, 12); ctx.strokeRect(wx, wy, 10, 12);
      }
    }
    // Hearts
    for (const h of hearts) if (!h.got) heart(h.x, h.y + Math.sin(h.t * 3) * 5, 13, '#E8262B');
    // Spiders dangling on threads (+10)
    for (const sp of spiders) if (!sp.got) {
      const sy = sp.y + Math.sin(sp.t * 2) * 12;
      ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(sp.x, 0); ctx.lineTo(sp.x, sy); ctx.stroke();
      spider(sp.x, sy);
    }
    // Web: white line with a black outline, and a splat where it sticks
    if (rope) {
      ctx.lineCap = 'round';
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(rope.x, rope.y); ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(rope.x, rope.y); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      for (let a = 0; a < 8; a++) { const an = a / 8 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(rope.x, rope.y); ctx.lineTo(rope.x + Math.cos(an) * 12, rope.y + Math.sin(an) * 12); ctx.stroke(); }
    }
    // Hero
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(rope ? Math.atan2(rope.x - p.x, p.y - rope.y) * 0.6 : p.spin);
    if (hero.complete && hero.naturalWidth) ctx.drawImage(hero, -R * 1.5, -R * 1.5, R * 3, R * 3);
    else { ctx.fillStyle = '#F98DCB'; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    // THWIP! pops in a yellow burst
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const q of pops) {
      const k = Math.min(1, q.t / 0.12), y = q.y - q.t * 24;
      ctx.globalAlpha = q.t > 0.5 ? 1 - (q.t - 0.5) / 0.2 : 1;
      ctx.save(); ctx.translate(q.x, y); ctx.rotate(-0.12); ctx.scale(k, k);
      const plus = q.text.startsWith('+');
      burst(0, 0, plus ? 34 : 64, plus ? '#fff' : '#FFD93B');
      ctx.font = `900 ${plus ? 15 : 17}px Figtree, system-ui, sans-serif`;
      ctx.fillStyle = plus ? '#E8262B' : INK; ctx.fillText(q.text, 0, 1);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    // Fade the dots out into plain sky towards the top, so the screen edge doesn't cut them off
    // On the iPad the sky blends slowly into white over the top half instead.
    const pad = document.body.classList.contains('pad'), fh = pad ? H * 0.5 : 170;
    const fade = ctx.createLinearGradient(0, 0, 0, fh);
    if (pad) { fade.addColorStop(0, '#FFFFFF'); fade.addColorStop(0.3, 'rgba(236,246,253,.9)'); fade.addColorStop(0.65, 'rgba(200,232,252,.5)'); fade.addColorStop(1, 'rgba(169,221,251,0)'); }
    else { fade.addColorStop(0, '#A9DDFB'); fade.addColorStop(0.35, 'rgba(169,221,251,.85)'); fade.addColorStop(1, 'rgba(169,221,251,0)'); }
    ctx.fillStyle = fade; ctx.fillRect(0, 0, W, fh);
    // Street
    ctx.fillStyle = INK; ctx.fillRect(0, H - 6, W, 6);
  }
  function spider(x, y) {
    ctx.strokeStyle = '#111'; ctx.lineWidth = 2;
    for (let i = -1.5; i <= 1.5; i++) for (const sd of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(x, y + i * 3); ctx.quadraticCurveTo(x + sd * 10, y + i * 5 - 6, x + sd * 14, y + i * 6 + 4); ctx.stroke();
    }
    ctx.fillStyle = '#2E6FC7'; ctx.beginPath(); ctx.ellipse(x, y, 7, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillRect(x - 3, y - 4, 2, 2); ctx.fillRect(x + 1, y - 4, 2, 2);
  }
  function heart(x, y, s, c) {
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(x, y + s * 0.9);
    ctx.bezierCurveTo(x - s * 1.6, y - s * 0.1, x - s * 0.7, y - s * 1.3, x, y - s * 0.45);
    ctx.bezierCurveTo(x + s * 0.7, y - s * 1.3, x + s * 1.6, y - s * 0.1, x, y + s * 0.9);
    ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#111'; ctx.stroke();
  }

  function loop(t) {
    const dt = Math.min(0.033, (t - (last || t)) / 1000); last = t;
    if (mode === 'play') step(dt);
    else if (mode === 'ready') { p.y = H * 0.45 + Math.sin(t / 300) * 6; }
    draw();
    raf = requestAnimationFrame(loop);
  }

  function show(html) { msg.innerHTML = html; msg.hidden = !html; }
  function ready() {
    mode = 'ready'; reset(); scoreEl.textContent = '0';
    bestEl.textContent = best ? `Best ${best}` : '';
    show(`<b>WEB SWING!</b><span>Hold to shoot a web and swing.<br>Let go to fly. Grab hearts (+5)<br>and catch spiders (+10)!</span><em>Tap to start</em>`);
  }
  function over() {
    mode = 'over'; rope = null; holding = false;
    const isBest = score > best;
    if (isBest) { best = score; localStorage.setItem(BEST_KEY, String(best)); }
    bestEl.textContent = `Best ${best}`;
    navigator.vibrate?.([30, 40, 30]);
    show(`<b>${isBest ? '¡NUEVO RÉCORD!' : '¡AY, CASI!'}</b><span>${score} points</span><em>Tap to play again</em>`);
    overAt = performance.now();
  }
  let overAt = 0;

  function down(e) {
    if (e.target.closest('.wg-x')) return;
    e.preventDefault();
    if (mode === 'ready') { mode = 'play'; show(''); holding = true; shoot(); return; }
    if (mode === 'over') { if (performance.now() - overAt > 500) ready(); return; }
    holding = true; shoot();
  }
  function up() { holding = false; rope = null; }
  // iOS: stop the page from pulling down, bouncing or zooming while you tap and hold
  const block = (e) => { if (!e.target.closest('.wg-x')) e.preventDefault(); };
  root.addEventListener('touchstart', block, { passive: false });
  root.addEventListener('touchmove', block, { passive: false });
  root.addEventListener('pointerdown', down);
  root.addEventListener('pointerup', up);
  root.addEventListener('pointercancel', up);

  function close() {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', size);
    document.body.classList.remove('wg-open');
    root.remove();
  }
  const x = root.querySelector('.wg-x');
  x.addEventListener('click', close);
  x.addEventListener('touchend', (e) => { e.preventDefault(); close(); });

  ready();
  raf = requestAnimationFrame(loop);
}
