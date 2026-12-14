// CROWN REEF interface: HUD chips, fight gauge, catch banner,
// harbour log + shop + quests, spot map, title and day-end panels.
import { W, H, SEA, SPOTS, BAITS, GEAR, QUESTS, RARITY_COLOR, SPECIES } from './species.js';
import { rr, text, drawFish } from './scene.js';
import { dayGrade } from './state.js';
import { clamp } from './rng.js';

const PANEL = 'rgba(8,34,52,0.93)', EDGE = 'rgba(255,210,74,0.55)';
function chip(ctx, x, y, w, label, value, color = '#fff') {
  ctx.fillStyle = 'rgba(8,34,52,0.82)'; rr(ctx, x, y, w, 52, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1.6; ctx.stroke();
  text(ctx, label, x + 14, y + 15, 13, '#9fd4e8', 'left', 800);
  text(ctx, value, x + 14, y + 37, 23, color, 'left', 900);
}

export function drawHud(ctx, g) {
  chip(ctx, 16, 14, 128, 'COINS', String(g.coins), '#ffd24a');
  chip(ctx, 154, 14, 118, 'CATCHES', String(g.catches));
  chip(ctx, 282, 14, 142, 'BEST CATCH', g.bestKg ? g.bestKg.toFixed(1) + ' kg' : '—');
  chip(ctx, 434, 14, 150, 'STREAK', g.streak > 1 ? `×${g.streak} combo` : '—', '#7fe0a8');
  // day clock
  const mm = Math.floor(g.dayLeft / 60), ss = String(Math.floor(g.dayLeft % 60)).padStart(2, '0');
  ctx.fillStyle = 'rgba(8,34,52,0.82)'; rr(ctx, W - 300, 14, 284, 52, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.stroke();
  text(ctx, SPOTS[g.spot].name.toUpperCase(), W - 284, 29, 13, '#9fd4e8', 'left', 800);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; rr(ctx, W - 284, 42, 196, 10, 5); ctx.fill();
  ctx.fillStyle = g.dayLeft < 30 ? '#ff7a5c' : '#ffd24a';
  rr(ctx, W - 284, 42, 196 * clamp(g.dayLeft / 240, 0, 1), 10, 5); ctx.fill();
  text(ctx, `${mm}:${ss}`, W - 34, 41, 26, g.dayLeft < 30 ? '#ff9a7a' : '#fff', 'right', 900);
  // bait chips bottom-left: gear that changes the cast, visible
  BAITS.forEach((b, i) => {
    const x = 16 + i * 176, y = H - 58, on = g.bait === i;
    ctx.fillStyle = on ? 'rgba(255,210,74,0.92)' : 'rgba(8,34,52,0.82)';
    rr(ctx, x, y, 166, 44, 11); ctx.fill();
    text(ctx, `${b.key}  ${b.name}`, x + 83, y + 15, 16, on ? '#26303c' : '#fff', 'center', 900);
    text(ctx, b.tag, x + 83, y + 33, 11.5, on ? '#5c4a10' : '#9fd4e8', 'center', 700);
  });
  text(ctx, 'L harbour · M spot map · 1-3 bait · A/D steer', W - 18, H - 34, 15,
    'rgba(230,246,255,0.85)', 'right', 700);
  if (g.toast && g.t < g.toast.until) {
    ctx.fillStyle = 'rgba(8,34,52,0.88)';
    const w = Math.max(420, g.toast.text.length * 16 + 70, (g.toast.sub || '').length * 10 + 70);
    rr(ctx, (W - w) / 2, 80, w, g.toast.sub ? 66 : 46, 14); ctx.fill();
    ctx.strokeStyle = EDGE; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, g.toast.text, W / 2, g.toast.sub ? 103 : 103, 25, '#fff', 'center', 900);
    if (g.toast.sub) text(ctx, g.toast.sub, W / 2, 130, 16, '#bfe6f5', 'center', 700);
  }
  for (const f of g.floaters) text(ctx, f.text, f.x, f.y, 30, f.color, 'center', 900);
}

export function drawPower(ctx, g) {
  if (!g.charging) return;
  const x = 470, y = 120, w = 340;
  ctx.fillStyle = 'rgba(8,34,52,0.85)'; rr(ctx, x, y, w, 44, 12); ctx.fill();
  text(ctx, 'CAST POWER', x + 16, y + 22, 15, '#9fd4e8', 'left', 800);
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; rr(ctx, x + 128, y + 13, w - 146, 18, 9); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7fe0a8'); grad.addColorStop(0.7, '#ffd24a'); grad.addColorStop(1, '#ff7a5c');
  ctx.fillStyle = grad; rr(ctx, x + 128, y + 13, (w - 146) * g.power, 18, 9); ctx.fill();
}

export function drawFightGauge(ctx, g) {
  const h = g.hooked; if (!h) return;
  const x = 340, y = H - 148, w = 600;
  ctx.fillStyle = PANEL; rr(ctx, x, y, w, 92, 16); ctx.fill();
  ctx.strokeStyle = EDGE; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, h.sp.name.toUpperCase(), x + 22, y + 24, 20, '#fff', 'left', 900);
  text(ctx, `${h.kg.toFixed(1)} kg · ${h.sp.rarity.toUpperCase()}`, x + w - 22, y + 24, 18,
    RARITY_COLOR[h.sp.rarity], 'right', 900);
  // pull direction: the read-the-fish mechanic, huge arrow in the middle
  const dir = h.pullDir;
  ctx.fillStyle = h.surge ? '#ff7a5c' : '#ffd24a';
  const ax = x + w / 2;
  ctx.beginPath();
  ctx.moveTo(ax + dir * 40, y + 24); ctx.lineTo(ax - dir * 22, y + 6); ctx.lineTo(ax - dir * 22, y + 42);
  ctx.closePath(); ctx.fill();
  if (h.surge) text(ctx, 'SURGE', ax, y + 24, 13, '#26303c', 'center', 900);
  // tension bar with green band
  const bx = x + 22, bw = w - 44, by = y + 46;
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; rr(ctx, bx, by, bw, 20, 10); ctx.fill();
  ctx.fillStyle = 'rgba(127,224,168,0.55)'; rr(ctx, bx + bw * 0.18, by, bw * 0.5, 20, 10); ctx.fill();
  ctx.fillStyle = 'rgba(255,90,70,0.75)'; rr(ctx, bx + bw * 0.86, by, bw * 0.14, 20, 10); ctx.fill();
  const nx = bx + bw * clamp(h.tension, 0, 1);
  ctx.fillStyle = h.tension > 0.82 ? '#ff5a46' : '#fff';
  rr(ctx, nx - 6, by - 5, 12, 30, 6); ctx.fill();
  text(ctx, 'LINE TENSION — hold to reel · release to cool · red snaps', x + w / 2, y + 80, 14.5,
    '#bfe6f5', 'center', 700);
  // stamina pips
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = h.stamina > i / 10 ? '#6fc3ff' : 'rgba(255,255,255,0.15)';
    ctx.beginPath(); ctx.arc(x + w - 24 - i * 17, y + 80, 5.5, 0, 7); ctx.fill();
  }
}

export function drawBanner(ctx, g) {
  const b = g.banner; if (!b) return;
  const w = 640, x = (W - w) / 2, y = 86;
  ctx.fillStyle = PANEL; rr(ctx, x, y, w, 96, 18); ctx.fill();
  ctx.strokeStyle = RARITY_COLOR[b.sp.rarity]; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, b.perfect ? 'PERFECT CATCH!' : 'CAUGHT!', W / 2, y + 30, 34, '#ffd24a', 'center', 900);
  text(ctx, `${b.sp.name} · ${b.kg.toFixed(1)} kg · +${b.coins} coins`, W / 2, y + 68, 24, '#fff', 'center', 800);
}

export function drawTitle(ctx, g) {
  ctx.fillStyle = 'rgba(6,30,48,0.35)'; ctx.fillRect(0, 0, W, H);
  text(ctx, 'CROWN REEF', W / 2, 128, 92, '#fff7dd', 'center', 900);
  text(ctx, 'three spots · twelve species · one crown to catch', W / 2, 186, 26, '#dff4ff', 'center', 800);
  const rows = [
    ['CAST', 'Aim, hold to charge, release — zone decides the fish'],
    ['STRIKE', 'The ! flashes: click fast, perfect pays ×1.5'],
    ['FIGHT', 'Read its pull, lean away, hold to reel, mind the red'],
    ['HARBOUR', 'Log every catch, finish quests, buy better gear'],
  ];
  ctx.fillStyle = PANEL; rr(ctx, 300, 228, 680, 212, 18); ctx.fill();
  ctx.strokeStyle = EDGE; ctx.lineWidth = 2; ctx.stroke();
  rows.forEach(([k, v], i) => {
    text(ctx, k, 336, 268 + i * 46, 21, '#ffd24a', 'left', 900);
    text(ctx, v, 486, 268 + i * 46, 19, '#eaf6ff', 'left', 700);
  });
  ctx.fillStyle = '#e4572e'; rr(ctx, 470, 472, 340, 64, 16); ctx.fill();
  text(ctx, 'CLICK TO FISH', W / 2, 505, 30, '#fff', 'center', 900);
}

export function drawHarbour(ctx, g) {
  ctx.fillStyle = 'rgba(6,30,48,0.55)'; ctx.fillRect(0, 0, W, H);
  const x = 70, y = 56, w = W - 140, h = H - 112;
  ctx.fillStyle = PANEL; rr(ctx, x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = EDGE; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, 'CATCH LOG & HARBOUR', x + 34, y + 42, 36, '#fff', 'left', 900);
  text(ctx, `${g.coins} coins · day worth ${g.earned}`, x + w - 34, y + 42, 25, '#ffd24a', 'right', 900);
  // log rows
  const rows = g.log.slice(0, 8);
  if (!rows.length) text(ctx, 'No catches yet — the reef is waiting.', x + 34, y + 110, 20, '#bfe6f5');
  rows.forEach((r, i) => {
    const ry = y + 92 + i * 44;
    drawFish(ctx, r.sp, x + 66, ry, 30, 1);
    text(ctx, r.sp.name, x + 122, ry, 20, '#fff', 'left', 800);
    text(ctx, r.kg.toFixed(2) + ' kg', x + 330, ry, 18, '#bfe6f5', 'left', 700);
    text(ctx, '+' + r.coins, x + 470, ry, 20, '#ffd24a', 'right', 900);
  });
  text(ctx, `SPECIES ${g.seen.size}/12 · QUESTS`, x + 34, y + h - 92, 18, '#9fd4e8', 'left', 900);
  // quests under the log
  QUESTS.forEach((q, i) => {
    const done = g.questsDone.has(q.id);
    const qx = x + 34 + (i % 2) * 252, qy = y + h - 64 + Math.floor(i / 2) * 24;
    text(ctx, `${done ? '✓' : '○'} ${q.name} +${q.reward}`, qx, qy, 15,
      done ? '#7fe0a8' : '#cfe3ee', 'left', 800);
  });
  // gear shop right
  GEAR.forEach((item, i) => {
    const gx = x + 540, gy = y + 84 + i * 104, gw = w - 574, lvl = g.gear[item.id];
    ctx.fillStyle = 'rgba(255,255,255,0.07)'; rr(ctx, gx, gy, gw, 92, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.stroke();
    text(ctx, item.name, gx + 20, gy + 26, 23, '#fff', 'left', 900);
    text(ctx, lvl >= 3 ? 'MAX' : item.prices[lvl] + ' coins', gx + gw - 20, gy + 26, 21, '#ffd24a', 'right', 900);
    for (let p = 0; p < 3; p++) {
      ctx.fillStyle = p < lvl ? '#ffd24a' : 'rgba(255,255,255,0.2)';
      ctx.beginPath(); ctx.arc(gx + 28 + p * 24, gy + 58, 8, 0, 7); ctx.fill();
    }
    text(ctx, item.tag + (lvl < 3 ? ' · click to buy' : ''), gx + 112, gy + 58, 16.5, '#bfe6f5', 'left', 700);
  });
  text(ctx, 'L or click outside to return to the boat', W / 2, y + h - 16, 15, '#9fd4e8', 'center', 700);
  return GEAR.map((item, i) => ({ id: item.id, x: x + 540, y: y + 84 + i * 104, w: w - 574, h: 92 }));
}

export function drawMap(ctx, g) {
  ctx.fillStyle = 'rgba(6,30,48,0.55)'; ctx.fillRect(0, 0, W, H);
  const x = 90, y = 84, w = W - 180, h = 470;
  ctx.fillStyle = PANEL; rr(ctx, x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = EDGE; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, 'CHOOSE YOUR SPOT', W / 2, y + 48, 38, '#fff', 'center', 900);
  text(ctx, 'spots and times matter — deeper water, heavier fish', W / 2, y + 88, 19, '#bfe6f5', 'center', 700);
  const rects = SPOTS.map((spot, i) => {
    const cx = x + 36 + i * ((w - 72) / 3), cw = (w - 72) / 3 - 18, cy = y + 122, ch = 300;
    const locked = g.earned < spot.unlock, here = g.spot === i;
    const grad = ctx.createLinearGradient(0, cy, 0, cy + ch);
    grad.addColorStop(0, spot.sky[0]); grad.addColorStop(0.52, spot.sky[1]);
    grad.addColorStop(0.53, spot.sea[0]); grad.addColorStop(1, spot.sea[1]);
    ctx.fillStyle = grad; rr(ctx, cx, cy, cw, ch, 16); ctx.fill();
    ctx.strokeStyle = here ? '#ffd24a' : 'rgba(255,255,255,0.35)'; ctx.lineWidth = here ? 4 : 2; ctx.stroke();
    // sun + sample fish silhouettes per spot
    ctx.fillStyle = '#fff3c4'; ctx.beginPath();
    ctx.arc(cx + cw * (0.25 + spot.sun * 0.5), cy + 52 + spot.sun * 60, 24, 0, 7); ctx.fill();
    const samples = [[0, 1, 2], [4, 5, 7], [8, 9, 11]][i];
    samples.forEach((si, k) =>
      drawFish(ctx, SPECIES[si], cx + cw / 2, cy + 168 + k * 34, 38 - k * 5, k % 2 ? -1 : 1));
    text(ctx, spot.name, cx + cw / 2, cy + ch - 66, 25, '#fff', 'center', 900);
    text(ctx, locked ? `LOCKED · earn ${spot.unlock}` : here ? 'YOU ARE HERE' : 'CLICK TO SAIL',
      cx + cw / 2, cy + ch - 32, 17, locked ? '#ffb59a' : '#ffd24a', 'center', 900);
    return { i, x: cx, y: cy, w: cw, h: ch };
  });
  SPOTS.forEach((spot, i) => text(ctx, spot.tag, x + 36 + i * ((w - 72) / 3) + ((w - 72) / 3 - 18) / 2,
    y + h - 26, 15.5, '#bfe6f5', 'center', 700));
  return rects;
}
export function drawDayEnd(ctx, g) {
  ctx.fillStyle = 'rgba(6,30,48,0.45)'; ctx.fillRect(0, 0, W, H);
  const [grade, title] = dayGrade(g);
  const x = 320, y = 92, w = 640, h = 470;
  ctx.fillStyle = PANEL; rr(ctx, x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = EDGE; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, 'THE TIDE TURNS', W / 2, y + 54, 44, '#fff', 'center', 900);
  ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x + 150, y + 190, 74, 0, 7); ctx.stroke();
  text(ctx, grade, x + 150, y + 192, 84, '#ffd24a', 'center', 900);
  text(ctx, title, x + 150, y + 296, 21, '#fff', 'center', 800);
  const rows = [['Coins earned', g.earned], ['Fish caught', g.catches],
    ['Best streak', g.bestStreak], ['Species found', `${g.seen.size} / 12`],
    ['Quests done', `${g.questsDone.size} / 4`]];
  rows.forEach(([k, v], i) => {
    text(ctx, k, x + 300, y + 140 + i * 52, 22, '#bfe6f5', 'left', 700);
    text(ctx, String(v), x + w - 44, y + 140 + i * 52, 28, '#fff', 'right', 900);
  });
  if (g.log[0]) {
    const best = [...g.log].sort((a, b) => b.kg - a.kg)[0];
    drawFish(ctx, best.sp, x + 150, y + 356, 58, 1);
    text(ctx, `prize fish: ${best.sp.name} · ${best.kg.toFixed(1)} kg`, x + 300, y + 356, 20, '#ffd24a', 'left', 800);
  }
  ctx.fillStyle = '#e4572e'; rr(ctx, 470, y + h - 84, 340, 58, 15); ctx.fill();
  text(ctx, 'FISH ANOTHER DAY', W / 2, y + h - 54, 25, '#fff', 'center', 900);
}
