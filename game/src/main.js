// CROWN REEF entry: canvas loop, mouse + keyboard input, panel clicks.
import { W, H, SEA } from './species.js';
import { newGame, update, startDay, releaseCast, strike, buyGear, travelTo, ROD_TIP } from './state.js';
import { drawScene, drawLine, drawBobber, drawFish, drawParticles, text } from './scene.js';
import { drawHud, drawPower, drawFightGauge, drawBanner, drawTitle, drawHarbour, drawMap, drawDayEnd } from './hud.js';
import { stageShot } from './staging.js';
import { ensureAudio, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const g = newGame(Number(params.get('seed') || 7));
if (params.get('shot')) stageShot(g, params.get('shot'));

const input = { holding: false, steer: 0, mx: 820, my: 300 };
const keys = new Set();
let gearRects = [], spotRects = [];

function fit() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  canvas.style.width = W * s + 'px'; canvas.style.height = H * s + 'px';
}
addEventListener('resize', fit); fit();

function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
}
canvas.addEventListener('pointermove', (e) => {
  const p = toGame(e); input.mx = p.x; input.my = p.y; g.aim = p;
});
canvas.addEventListener('pointerdown', (e) => {
  ensureAudio();
  const p = toGame(e); input.mx = p.x; input.my = p.y;
  if (g.panel === 'harbour') {
    const hit = gearRects.find((r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h);
    if (hit) buyGear(g, hit.id); else g.panel = null;
    return;
  }
  if (g.panel === 'map') {
    const hit = spotRects.find((r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h);
    if (hit) travelTo(g, hit.i); else g.panel = null;
    return;
  }
  input.holding = true;
  if (g.phase === 'title' || g.phase === 'dayend') { startDay(g); return; }
  if (g.phase === 'aim') { g.charging = true; g.power = 0; }
  else if (g.phase === 'wait' || g.phase === 'strike') strike(g);
});
addEventListener('pointerup', () => {
  if (g.phase === 'aim' && g.charging) releaseCast(g);
  input.holding = false;
});
addEventListener('keydown', (e) => {
  ensureAudio();
  const k = e.key.toLowerCase(); keys.add(k);
  if (k === '1' || k === '2' || k === '3') g.bait = Number(k) - 1;
  if (k === 'l') g.panel = g.panel === 'harbour' ? null : 'harbour';
  if (k === 'm') g.panel = g.panel === 'map' ? null : 'map';
  if (k === 'n') g.muted = toggleMute();
  if (k === ' ' || k === 'spacebar') {
    e.preventDefault();
    if (g.phase === 'title' || g.phase === 'dayend') startDay(g);
    else if (g.phase === 'aim' && !g.charging) { g.charging = true; g.power = 0; input.holding = true; }
    else if (g.phase === 'wait' || g.phase === 'strike') strike(g);
    else input.holding = true;
  }
});
addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase(); keys.delete(k);
  if (k === ' ') { if (g.phase === 'aim' && g.charging) releaseCast(g); input.holding = false; }
});

function steerOf() {
  if (keys.has('a') || keys.has('arrowleft')) return -1;
  if (keys.has('d') || keys.has('arrowright')) return 1;
  if (g.phase === 'fight') return input.mx < W / 2 ? -1 : 1;
  return 0;
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000 || 0.016);
  frame.last = now;
  input.steer = steerOf();
  update(g, dt, input);
  draw();
  statusEl.textContent = g.toast && g.t < g.toast.until ? g.toast.text : '';
}

function draw() {
  drawScene(ctx, g);
  // aim guide while charging
  if (g.phase === 'aim') {
    const tx = Math.min(1245, 360 + Math.max(g.power, 0.25) * 860);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.setLineDash([4, 10]); ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(ROD_TIP.x, ROD_TIP.y);
    ctx.quadraticCurveTo((ROD_TIP.x + tx) / 2, ROD_TIP.y - 190, tx, SEA + 6); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255,210,74,0.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(tx, SEA + 8, 34, 9, 0, 0, 7); ctx.stroke();
  }
  if (g.bobber && ['fly', 'wait', 'strike'].includes(g.phase)) {
    drawLine(ctx, g, g.bobber.x, g.bobber.y, g.phase === 'fly' ? 0.2 : 0.45);
    drawBobber(ctx, g.bobber.x, g.bobber.y, g.phase === 'strike');
    if (g.phase === 'strike') {
      const pulse = 1 + Math.sin(g.t * 18) * 0.18;
      text(ctx, '!', g.bobber.x, SEA - 74, 76 * pulse, '#ffd24a', 'center', 900);
      text(ctx, 'STRIKE!', g.bobber.x, SEA - 128, 26, '#fff', 'center', 900);
    }
  }
  if (g.phase === 'fight' && g.hooked) {
    const h = g.hooked;
    drawFish(ctx, h.sp, h.x, h.y, 62 + h.kg * 1.1, h.pullDir, h.pullDir * 0.14);
    drawLine(ctx, g, h.x + h.pullDir * (62 + h.kg * 1.1) * 0.9, h.y - 8, 0.95);
  }
  if (g.phase === 'landed' && g.leap) {
    const L = g.leap;
    drawFish(ctx, L.sp, L.x, L.y, L.size, 1, L.tilt);
    drawLine(ctx, g, L.x + L.size * 1.72, L.y - L.size * 0.42, 1);
  }
  drawParticles(ctx, g);
  drawHud(ctx, g);
  drawPower(ctx, g);
  if (g.phase === 'fight') drawFightGauge(ctx, g);
  if (g.phase === 'landed') drawBanner(ctx, g);
  if (g.phase === 'title') drawTitle(ctx, g);
  if (g.phase === 'dayend') drawDayEnd(ctx, g);
  if (g.panel === 'harbour') gearRects = drawHarbour(ctx, g);
  if (g.panel === 'map') spotRects = drawMap(ctx, g);
}
requestAnimationFrame(frame);
