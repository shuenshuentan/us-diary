// Easter egg: web swing. Tap the logo 5 times fast to open it.
// Hold anywhere to shoot a web up and ahead and swing on it; let go to fly. Grab hearts, don't fall into the street.

const BEST_KEY = 'us-webswing-best';
const GRAV = 1500;          // px/s²
const HEART_PTS = 5;

export function startWebGame({ charSvg }) {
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
  hero.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(charSvg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));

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
  let p, rope, hearts, buildings, camX, score, bonus, last, raf, holding = false, nextHeartX, nextBuildX;
  const R = 22;              // hero radius

  function reset() {
    p = { x: 80, y: H * 0.45, vx: 260, vy: -80, spin: 0 };
    rope = null; hearts = []; buildings = []; camX = 0; score = 0; bonus = 0;
    nextHeartX = 400; nextBuildX = -40;
    while (nextBuildX < W * 2) addBuilding();
    while (nextHeartX < W * 2) addHeart();
  }
  function addBuilding() {
    const w = 70 + Math.random() * 90;
    const h = H * (0.25 + Math.random() * 0.4);
    buildings.push({ x: nextBuildX, w, h, seed: Math.random() * 1000 });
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

  function draw() {
    // Night sky
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1B2340'); g.addColorStop(1, '#3B3F6B');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // Moon and far skyline (parallax)
    ctx.fillStyle = '#F6E3A0'; ctx.beginPath(); ctx.arc(W * 0.78, H * 0.16, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2A3157';
    for (let i = -1; i < W / 50 + 2; i++) {
      const wx = i * 50 - ((camX * 0.3) % 50);
      const hh = 60 + ((Math.floor((i + Math.floor(camX * 0.3 / 50)) * 9301 + 49297) % 233280) / 233280) * 90;
      ctx.fillRect(wx, H - hh - 40, 46, hh + 40);
    }
    ctx.save(); ctx.translate(-camX, 0);
    // Near buildings with lit windows
    for (const b of buildings) {
      ctx.fillStyle = '#121833'; ctx.fillRect(b.x, H - b.h, b.w, b.h);
      ctx.fillStyle = '#F6E3A0';
      let s = b.seed;
      for (let wy = H - b.h + 14; wy < H - 14; wy += 22) for (let wx = b.x + 10; wx < b.x + b.w - 14; wx += 18) {
        s = (s * 9301 + 49297) % 233280;
        if (s / 233280 > 0.55) ctx.fillRect(wx, wy, 8, 10);
      }
    }
    // Hearts
    for (const h of hearts) if (!h.got) heart(h.x, h.y + Math.sin(h.t * 3) * 5, 13, '#F98DCB');
    // Web
    if (rope) {
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(rope.x, rope.y); ctx.stroke();
      ctx.lineWidth = 1.2;     // a tiny splat where it sticks
      for (let a = 0; a < 6; a++) { ctx.beginPath(); ctx.moveTo(rope.x, rope.y); ctx.lineTo(rope.x + Math.cos(a) * 9, rope.y + Math.sin(a) * 9); ctx.stroke(); }
    }
    // Hero
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(rope ? Math.atan2(rope.x - p.x, p.y - rope.y) * 0.6 : p.spin);
    if (hero.complete && hero.naturalWidth) ctx.drawImage(hero, -R * 1.5, -R * 1.5, R * 3, R * 3);
    else { ctx.fillStyle = '#F98DCB'; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    ctx.restore();
    // Street
    ctx.fillStyle = '#0B0F22'; ctx.fillRect(0, H - 6, W, 6);
  }
  function heart(x, y, s, c) {
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(x, y + s * 0.9);
    ctx.bezierCurveTo(x - s * 1.6, y - s * 0.1, x - s * 0.7, y - s * 1.3, x, y - s * 0.45);
    ctx.bezierCurveTo(x + s * 0.7, y - s * 1.3, x + s * 1.6, y - s * 0.1, x, y + s * 0.9);
    ctx.fill();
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
    show(`<b>Web swing</b><span>Hold to shoot a web and swing.<br>Let go to fly. Grab the hearts!</span><em>Tap to start</em>`);
  }
  function over() {
    mode = 'over'; rope = null; holding = false;
    const isBest = score > best;
    if (isBest) { best = score; localStorage.setItem(BEST_KEY, String(best)); }
    bestEl.textContent = `Best ${best}`;
    navigator.vibrate?.([30, 40, 30]);
    show(`<b>${isBest ? '¡Nuevo récord!' : '¡Ay, casi!'}</b><span>${score} points</span><em>Tap to play again</em>`);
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
  root.addEventListener('pointerdown', down);
  root.addEventListener('pointerup', up);
  root.addEventListener('pointercancel', up);

  function close() {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', size);
    document.body.classList.remove('wg-open');
    root.remove();
  }
  root.querySelector('.wg-x').addEventListener('click', close);

  ready();
  raf = requestAnimationFrame(loop);
}
