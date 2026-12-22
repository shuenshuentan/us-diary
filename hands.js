// Dame la mano: a secret for when you're both in the app at once. Press and hold the character peeking in from the
// edge; when you both hold the screen you see each other's thumb, your characters take hands, and the longer you
// stay the closer they lean. Nothing is stored: thumbs travel over the same live channel as "Here now".
import { character, COLORS } from './characters.js';

const HEART = 'M50 88C22 68 4 51 4 30 4 15 15 4 29 4c9 0 16 5 21 12C55 9 62 4 71 4c14 0 25 11 25 26 0 21-18 38-46 58Z';
const lerp = (a, b, t) => a + (b - a) * t;
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const SEND_MS = 80;        // how often a moving thumb is sent
const ALIVE_MS = 1000;     // and at least this often while the page is open
const LOST_MS = 3500;      // no word for this long: the connection dropped, so the hand is gone
const IDLE_S = 12;         // nobody holding for this long: it closes by itself

let o = null;              // the open page
const her = { open: false, on: false, x: .5, y: .5, at: 0 };
let waitT = 0, onWait = () => {};

export const handsOpen = () => !!o;
export const handWaiting = () => her.open && !o;
export function setupHands(changed) { onWait = changed; }

// Their thumb, as shares of the screen so an iPhone and an iPad line up.
export function handsMsg(m) {
  if (!m) return;
  const was = her.open, n = (v) => (Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : .5);
  Object.assign(her, { open: !!m.open, on: !!m.open && !!m.on, at: Date.now() });
  if (her.on) { her.x = n(m.x); her.y = n(m.y); }
  clearTimeout(waitT);
  if (her.open) waitT = setTimeout(handsLost, LOST_MS);
  if (was !== her.open) onWait();
}
// They closed the app or the connection dropped.
export function handsLost() {
  clearTimeout(waitT);
  const was = her.open;
  her.open = her.on = false;
  if (was) onWait();
}

// opts: me and them ({ kind, name }), send(message), gone() (are they off the app), closed(seconds held together).
// `from` is the pointer already down on the peeking character, so that same press carries on as your thumb.
export function openHands(opts, from) {
  if (o) return;
  const { me, them } = opts, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = document.createElement('div');
  el.className = 'hands';
  el.tabIndex = 0;
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', `Hold ${them.name}’s hand. Press and hold anywhere, or hold the space bar.`);
  el.innerHTML = `<div class="hd-warm"></div><div class="hd-glow"></div><div class="hd-floor"></div>
    <div class="hd-say" aria-live="polite"><b></b></div><div class="hd-sub"></div>
    <div class="hd-pal"></div><div class="hd-pal"></div><svg class="hd-arms" aria-hidden="true"></svg>
    <div class="hd-ring"></div><i class="hd-thumb" style="--c:${COLORS[me.kind]}"></i><i class="hd-thumb" style="--c:${COLORS[them.kind]}"></i>
    <svg class="hd-heart" viewBox="0 0 100 92" aria-hidden="true"><path fill="#FF5FA2" d="${HEART}"/></svg>
    <button class="hd-btn hd-snd" aria-pressed="false" aria-label="Heartbeat sound"><svg class="ic" viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4z"/><path class="on" d="M15 9.5a4 4 0 0 1 0 5M17.8 7a8 8 0 0 1 0 10"/><path class="off" d="m16 9.5 5 5m0-5-5 5"/></svg></button>
    <button class="hd-btn hd-x" aria-label="Close"><svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`;
  document.body.appendChild(el);
  const $ = (s) => el.querySelector(s), [palA, palC] = el.querySelectorAll('.hd-pal'), [thMe, thHer] = el.querySelectorAll('.hd-thumb');
  const arms = $('.hd-arms'), ring = $('.hd-ring'), one = $('.hd-heart'), warmEl = $('.hd-warm'), glowEl = $('.hd-glow'), say = $('.hd-say b'), sub = $('.hd-sub');
  const S = { on: false, id: null, tx: 0, ty: 0, x: 0, y: 0, hx: 0, hy: 0, hers: false, near: 0, warm: 0, ra: 0, rc: 0, run: 0, last: 0, total: 0, idle: 0, away: 0, beatAt: 0, faces: ['', ''] };
  const W = () => el.clientWidth, H = () => el.clientHeight;

  // ── telling them ──
  let sentAt = 0, dirty = true;
  const tell = (open = true) => {
    sentAt = performance.now(); dirty = false;
    opts.send({ open, on: open && S.on, x: +(S.tx / W()).toFixed(3), y: +(S.ty / H()).toFixed(3) });
  };

  // ── your thumb (one finger; any others are ignored) ──
  const press = (id, x, y) => { Object.assign(S, { on: true, id, tx: x, ty: y, x, y, last: 0 }); if (!her.on) S.run = 0; tell(); };
  const lift = () => { if (!S.on) return; S.on = false; S.id = null; tell(); };
  const grab = (id) => { try { el.setPointerCapture(id); } catch {} };
  el.addEventListener('pointerdown', (e) => {
    if (S.on || e.button > 0 || e.target.closest('button')) return;
    grab(e.pointerId); press(e.pointerId, e.clientX, e.clientY);
  });
  const move = (e) => { if (S.on && e.pointerId === S.id) { S.tx = e.clientX; S.ty = e.clientY; dirty = true; } };
  const up = (e) => { if (S.on && e.pointerId === S.id) lift(); };
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  el.addEventListener('touchstart', (e) => { if (!e.target.closest('button')) e.preventDefault(); }, { passive: false });   // no magnifier or scrolling
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
    else if (e.key === ' ' && e.target === el) { e.preventDefault(); if (!e.repeat && !S.on) press('key', W() / 2, H() * .4); }
    else if (e.key === 'Tab') { const f = [el, ...el.querySelectorAll('button')], i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus(); }
  });
  el.addEventListener('keyup', (e) => { if (e.key === ' ' && S.id === 'key') lift(); });

  // ── heartbeat ──
  let ac = null, sound = false;
  const thump = (at, f, v) => {
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.frequency.setValueAtTime(f, at); osc.frequency.exponentialRampToValueAtTime(38, at + .14);
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(v, at + .015); g.gain.exponentialRampToValueAtTime(.0001, at + .2);
    osc.connect(g).connect(ac.destination); osc.start(at); osc.stop(at + .22);
  };
  const lubdub = () => { if (sound && ac) { thump(ac.currentTime + .01, 120, .8); thump(ac.currentTime + .2, 95, .55); } navigator.vibrate?.([20, 120, 14]); };
  $('.hd-snd').addEventListener('click', () => {
    sound = !sound; $('.hd-snd').setAttribute('aria-pressed', sound);
    try { if (sound) { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); lubdub(); } } catch { sound = false; }
  });
  const heartFly = (x, y) => {
    const h = document.createElement('span');
    h.className = 'hd-fly';
    h.style.cssText = `left:${x + (Math.random() - .5) * 60}px;top:${y}px;--dx:${(Math.random() - .5) * 130}px;--r:${(Math.random() - .5) * 50}deg`;
    h.innerHTML = `<svg viewBox="0 0 100 92"><path d="${HEART}" fill="${Math.random() < .5 ? '#FF5FA2' : '#E0482F'}"/></svg>`;
    el.appendChild(h); setTimeout(() => h.remove(), 2300);
  };

  const words = (both) => {
    const t = `Holding hands · ${clock(S.run)}`;
    if (both) return [S.near > .97 ? 'Así, cerquita' : S.near > .45 ? 'No me sueltes' : 'Ahí estás', t];
    if (S.away) return ['Se fue un ratito', `${them.name} left the app`];
    if (S.on) return ['Esperando su mano…', her.open ? `${them.name} is here` : `${them.name} can see your hand waiting`];
    if (S.last > 1) return ['Todavía te siento', `You held hands for ${clock(S.last)}`];
    return her.on ? ['Dame la mano', `${them.name} is holding. Put your thumb down`] : ['Pon tu dedo aquí', 'Hold anywhere on the screen'];
  };
  const face = (i, box, p, mood) => { if (S.faces[i] !== mood) { S.faces[i] = mood; box.innerHTML = character(p.kind, mood, { label: p.name }); } };
  // The arch always stands on the left and the cloud on the right, like the logo.
  const [A, C] = me.kind === 'arch' ? [me, them] : [them, me];

  let raf = 0, prev = performance.now();
  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (t - prev) / 1000), now = t / 1000; prev = t;
    const w = W(), h = H(), both = S.on && her.on, ease = (k) => 1 - Math.exp(-dt * k);
    if (t - sentAt > (dirty && S.on ? SEND_MS : ALIVE_MS)) tell();
    S.x = lerp(S.x, S.tx, ease(30)); S.y = lerp(S.y, S.ty, ease(30));
    if (her.on && !S.hers) { S.hx = her.x * w; S.hy = her.y * h; }
    S.hers = her.on;
    S.hx = lerp(S.hx, her.x * w, ease(14)); S.hy = lerp(S.hy, her.y * h, ease(14));
    if (both) { S.run += dt; S.total += dt; S.last = 0; } else if (S.run) { S.last = S.run; S.run = 0; }
    S.away = opts.gone() ? S.away + dt : 0;
    S.idle = S.on || her.on ? 0 : S.idle + dt;
    if (S.away > 3.5 || S.idle > IDLE_S) return close();

    const touch = both && Math.hypot(S.x - S.hx, S.y - S.hy) < 70;
    S.near = Math.max(0, Math.min(1, S.near + (both ? dt / (touch ? 7 : 14) : -dt / 2.4)));
    S.warm = lerp(S.warm, both ? .45 + .55 * S.near : 0, ease(1.6));
    const aOn = A === me ? S.on : her.on, cOn = C === me ? S.on : her.on;
    S.ra = lerp(S.ra, both ? 1 : aOn ? .35 : 0, ease(4)); S.rc = lerp(S.rc, both ? 1 : cOn ? .35 : 0, ease(4));

    // The beat quickens as you get closer.
    if (both && now - S.beatAt > lerp(1.15, .74, S.near)) { S.beatAt = now; lubdub(); if (touch && !calm) heartFly((S.x + S.hx) / 2, (S.y + S.hy) / 2 - 20); }
    const b = now - S.beatAt, bump = (from, len) => (b > from && b < from + len ? Math.sin((b - from) / len * Math.PI) : 0);
    const pulse = both && !calm ? bump(0, .16) + .6 * bump(.2, .18) : 0;

    // From the edges of the screen until their heads rest together.
    const floor = parseFloat(getComputedStyle(palA).bottom) || 0;
    const s = Math.min(w * .5, h * .4, 300), M = w / 2, e = S.near * S.near * (3 - 2 * S.near);
    const far = Math.min(w - 1.12 * s, 2.2 * s), mid = Math.min(far, .62 * s), gap = lerp(lerp(far, mid, Math.min(S.ra, S.rc)), -.07 * s, e);
    const ax = M - .81 * s - gap / 2, cx = M - .04 * s + gap / 2, up1 = 1 + pulse * .018;
    palA.style.width = palC.style.width = `${s}px`;
    palA.style.transform = `translate(${ax}px,0) rotate(${7 * e}deg) scale(${up1})`;
    palC.style.transform = `translate(${cx}px,0) rotate(${-7 * e}deg) scale(${up1})`;
    const mood = (look) => (both ? (S.near > .97 ? 'calm' : S.near > .45 ? 'loved' : 'happy') : S.last > 1 ? 'loved' : look);
    face(0, palA, A, mood('lookr')); face(1, palC, C, mood('lookl'));
    (A === me ? palC : palA).style.opacity = S.away ? .35 : 1;

    // Little arms that reach out and hold on, each hand over the other's side.
    const y = h - floor - .17 * s, aw = .11 * s, sa = ax + .74 * s, sc = cx + .13 * s;
    const ha = lerp(sa, M + .045 * s, S.ra), hc = lerp(sc, M - .045 * s, S.rc);
    const mitt = (x, yy, col) => `<circle cx="${x}" cy="${yy}" r="${aw * .78}" fill="${col}"/>`;
    const arm = (x1, x2, r, col, dy) => (r < .02 ? '' : `<path d="M${x1} ${y} Q${(x1 + x2) / 2} ${y + .1 * s * r * (1 - e)} ${x2} ${y - dy}" fill="none" stroke="${col}" stroke-width="${aw}" stroke-linecap="round"/>${mitt(x2, y - dy, col)}`);
    arms.innerHTML = arm(sa, ha, S.ra, COLORS[A.kind], 0) + arm(sc, hc, S.rc, COLORS[C.kind], .03 * s) + (S.ra < .02 ? '' : mitt(ha, y, COLORS[A.kind]));

    warmEl.style.opacity = S.warm; glowEl.style.opacity = S.warm * S.near * (.8 + pulse * .2);
    thMe.style.opacity = touch ? .35 : S.on ? 1 : 0; thHer.style.opacity = touch ? .35 : her.on ? 1 : 0;
    const wob = calm ? 0 : .04 * Math.sin(now * 3);
    thMe.style.transform = `translate(${S.x}px,${S.y}px) scale(${1 + pulse * .12 + wob})`;
    thHer.style.transform = `translate(${S.hx}px,${S.hy}px) scale(${1 + pulse * .12 - wob})`;
    // Once your thumbs meet they become one heart, big enough to see around a fingertip.
    const mx = (S.x + S.hx) / 2, my = (S.y + S.hy) / 2, rt = Math.min(1, b / .8);
    one.style.opacity = touch ? 1 : 0; one.style.transform = `translate(${mx}px,${my}px) scale(${1 + pulse * .16})`;
    ring.style.opacity = touch && !calm ? (1 - rt) * .7 : 0; ring.style.transform = `translate(${mx}px,${my}px) scale(${.5 + rt * 1.3})`;
    const [l1, l2] = words(both);
    if (say.textContent !== l1) say.textContent = l1;
    if (sub.textContent !== l2) sub.textContent = l2;
  }

  const hidden = () => { if (document.hidden) close(); };
  document.addEventListener('visibilitychange', hidden);
  function close() {
    if (!o) return;
    cancelAnimationFrame(raf);
    tell(false);
    window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
    document.removeEventListener('visibilitychange', hidden);
    ac?.close?.().catch?.(() => {});
    o = null;
    el.classList.add('out'); setTimeout(() => el.remove(), 260);
    opts.closed(S.total);
    onWait();
  }
  $('.hd-x').addEventListener('click', close);
  o = { close };
  el.focus({ preventScroll: true });
  onWait();
  if (from) { grab(from.id); press(from.id, from.x, from.y); } else tell();
  raf = requestAnimationFrame(frame);
}
