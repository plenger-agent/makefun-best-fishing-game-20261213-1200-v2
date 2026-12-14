// CROWN REEF scene painting: sky, sea, boat, fisher, fish bodies,
// the leaping catch, line and splash. Pure canvas, no image assets.
import { W, H, SEA, SPOTS, ZONE_NAMES } from './species.js';
import { ROD_TIP, BOAT_X } from './state.js';
import { clamp, lerp } from './rng.js';

function grad(ctx, y0, y1, stops) {
  const gr = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach(([t, c]) => gr.addColorStop(t, c));
  return gr;
}
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export function text(ctx, s, x, y, size, color, align = 'left', weight = 800) {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

export function drawScene(ctx, g) {
  const spot = SPOTS[g.spot];
  const dayK = 1 - g.dayLeft / 240; // sky warms as the day runs
  ctx.fillStyle = grad(ctx, 0, SEA, [[0, spot.sky[0]], [1, spot.sky[1]]]);
  ctx.fillRect(0, 0, W, SEA);
  // sun travels with the day
  const sunX = lerp(240, 1120, clamp(spot.sun * 0.55 + dayK * 0.45, 0, 1));
  const sunY = 96 + Math.pow(clamp(spot.sun + dayK * 0.4, 0, 1), 2) * 190;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, 'rgba(255,236,170,0.95)'); glow.addColorStop(0.25, 'rgba(255,214,120,0.45)');
  glow.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = glow; ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, 7); ctx.fill();
  // clouds + birds
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [cx, cy, s] of [[180, 84, 1], [520, 58, 0.75], [900, 110, 1.15], [1150, 64, 0.7]]) {
    const x = ((cx + g.t * 7 * s) % 1420) - 70;
    for (const [dx, dy, r] of [[0, 0, 30], [34, 6, 23], [-34, 8, 21], [8, -13, 22]]) {
      ctx.beginPath(); ctx.arc(x + dx * s, cy + dy * s, r * s, 0, 7); ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(30,60,90,0.7)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {
    const bx = 300 + i * 190 + Math.sin(g.t * 0.7 + i) * 16, by = 92 + (i % 3) * 34;
    const flap = Math.sin(g.t * 6 + i * 2) * 5;
    ctx.beginPath(); ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx, by - 6, bx, by);
    ctx.quadraticCurveTo(bx, by - 6, bx + 13, by + flap); ctx.stroke();
  }
  // distant islands + lighthouse rock
  ctx.fillStyle = 'rgba(38,110,110,0.55)';
  ctx.beginPath(); ctx.moveTo(430, SEA); ctx.quadraticCurveTo(560, SEA - 74, 700, SEA); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(26,84,96,0.75)';
  ctx.beginPath(); ctx.moveTo(1020, SEA); ctx.quadraticCurveTo(1140, SEA - 96, 1280, SEA); ctx.closePath(); ctx.fill();
  drawLighthouse(ctx, 1188, SEA - 88);
  // sea body
  ctx.fillStyle = grad(ctx, SEA, H, [[0, spot.sea[0]], [0.55, spot.sea[1]], [1, '#04263d']]);
  ctx.fillRect(0, SEA, W, H - SEA);
  // god rays
  ctx.fillStyle = 'rgba(255,244,190,0.10)';
  for (let i = 0; i < 6; i++) {
    const x = 380 + i * 150 + Math.sin(g.t * 0.4 + i) * 12;
    ctx.beginPath(); ctx.moveTo(x, SEA); ctx.lineTo(x + 44, SEA); ctx.lineTo(x + 130, H); ctx.lineTo(x + 30, H);
    ctx.closePath(); ctx.fill();
  }
  // zone dividers + labels: spots and depth read at a glance
  ctx.strokeStyle = 'rgba(255,255,255,0.20)'; ctx.setLineDash([5, 9]); ctx.lineWidth = 2;
  for (const x of [560, 920]) { ctx.beginPath(); ctx.moveTo(x, SEA + 8); ctx.lineTo(x, H - 26); ctx.stroke(); }
  ctx.setLineDash([]);
  [[420, 0], [740, 1], [1090, 2]].forEach(([x, z]) =>
    text(ctx, ZONE_NAMES[z], x, SEA + 26, 17, 'rgba(220,244,255,0.8)', 'center', 800));
  // reef silhouettes + kelp
  drawReef(ctx, g);
  // surface sparkle
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 46; i++) {
    const x = (i * 173 + Math.sin(g.t * 1.6 + i * 2.4) * 22 + 1280) % 1280;
    ctx.fillRect(x, SEA + 3 + (i % 4) * 4, 16 + (i % 3) * 9, 2.4);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(0, SEA - 2, W, 3);
  // school
  for (const f of g.school) drawFish(ctx, f.sp, f.x, f.y + Math.sin(f.ph) * 5, 34 * f.s, f.dir, Math.sin(f.ph * 2) * 0.08);
  drawBoat(ctx, g);
}

function drawLighthouse(ctx, x, y) {
  ctx.fillStyle = '#5c4a3a'; ctx.beginPath();
  ctx.moveTo(x - 34, SEA); ctx.lineTo(x - 12, y + 34); ctx.lineTo(x + 16, y + 34); ctx.lineTo(x + 38, SEA); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#e8e2d4' : '#d94f3d'; ctx.fillRect(x - 13 + i, y + i * 17, 26 - i * 2, 17); }
  ctx.fillStyle = '#26303c'; ctx.fillRect(x - 15, y - 14, 30, 14);
  ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.arc(x, y - 7, 6, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 17, y - 14); ctx.lineTo(x, y - 30); ctx.lineTo(x + 17, y - 14); ctx.closePath();
  ctx.fillStyle = '#26303c'; ctx.fill();
}

function drawReef(ctx, g) {
  // coral heads in the shallows, kelp in the drop, dark rocks in the trench
  const coral = ['#ff8a66', '#ff6f91', '#ffb35c'];
  for (let i = 0; i < 7; i++) {
    const x = 380 + i * 27, hgt = 26 + (i * 37) % 34;
    ctx.strokeStyle = coral[i % 3]; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, H - 34); ctx.quadraticCurveTo(x + 8, H - 34 - hgt * 0.6, x - 4, H - 34 - hgt); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, H - 34 - hgt * 0.5); ctx.lineTo(x + 15, H - 34 - hgt * 0.85); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(46,160,110,0.8)'; ctx.lineWidth = 6;
  for (let i = 0; i < 9; i++) {
    const x = 600 + i * 38, sway = Math.sin(g.t * 1.3 + i * 1.7) * 13;
    ctx.beginPath(); ctx.moveTo(x, H - 30);
    ctx.quadraticCurveTo(x + sway, H - 110, x + sway * 1.6, H - 168 - (i % 3) * 26); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(6,32,52,0.85)';
  for (const [x, w, h] of [[960, 150, 64], [1100, 190, 92], [1210, 130, 54]]) {
    ctx.beginPath(); ctx.moveTo(x - w / 2, H); ctx.quadraticCurveTo(x, H - h, x + w / 2, H); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(230,220,180,0.5)'; ctx.fillRect(330, H - 36, 260, 36);
}

function drawBoat(ctx, g) {
  const bob = Math.sin(g.t * 1.7) * 4, y = SEA + bob;
  // hull
  ctx.fillStyle = '#8a4b2a';
  ctx.beginPath(); ctx.moveTo(BOAT_X - 118, y - 8); ctx.lineTo(BOAT_X + 128, y - 8);
  ctx.quadraticCurveTo(BOAT_X + 96, y + 40, BOAT_X + 30, y + 46);
  ctx.lineTo(BOAT_X - 70, y + 46); ctx.quadraticCurveTo(BOAT_X - 104, y + 26, BOAT_X - 118, y - 8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c9743d'; ctx.fillRect(BOAT_X - 118, y - 20, 246, 14);
  ctx.fillStyle = '#fff3d6'; text(ctx, 'CROWN REEF', BOAT_X + 2, y + 16, 19, '#ffe9bd', 'center', 900);
  // crates, barrel, lantern pole
  ctx.fillStyle = '#a86a38'; ctx.fillRect(BOAT_X - 104, y - 52, 40, 34);
  ctx.strokeStyle = '#7c4c24'; ctx.lineWidth = 3; ctx.strokeRect(BOAT_X - 104, y - 52, 40, 34);
  ctx.fillStyle = '#6d8ea3'; ctx.fillRect(BOAT_X - 56, y - 46, 26, 28);
  // fisher: big readable silhouette
  const fx = BOAT_X + 34, fy = y - 20;
  ctx.strokeStyle = '#274b73'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(fx, fy - 44); ctx.lineTo(fx - 8, fy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fx, fy - 44); ctx.lineTo(fx + 17, fy); ctx.stroke();
  ctx.fillStyle = '#e4572e'; rr(ctx, fx - 17, fy - 104, 36, 64, 13); ctx.fill();
  ctx.fillStyle = '#ffd9a0'; ctx.beginPath(); ctx.arc(fx + 3, fy - 122, 17, 0, 7); ctx.fill();
  ctx.fillStyle = '#f4c542'; ctx.beginPath(); ctx.ellipse(fx + 3, fy - 134, 30, 9, 0, 0, 7); ctx.fill();
  ctx.fillRect(fx - 13, fy - 152, 32, 20);
  // arms + rod bent toward the action
  const bend = g.phase === 'fight' ? 34 : g.charging ? 12 + g.power * 16 : 6;
  ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(fx + 12, fy - 92); ctx.lineTo(fx + 44, fy - 66); ctx.stroke();
  ctx.strokeStyle = '#3a2c1c'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(fx + 30, fy - 52);
  ctx.quadraticCurveTo(fx + 92, fy - 150, ROD_TIP.x, ROD_TIP.y + bob + bend * 0.4); ctx.stroke();
  ctx.fillStyle = '#26303c'; ctx.beginPath(); ctx.arc(fx + 48, fy - 62, 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.arc(fx + 48, fy - 62, 4, 0, 7); ctx.fill();
}

export function drawLine(ctx, g, tx, ty, taut = 0.4) {
  ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 2.6;
  const mx = (ROD_TIP.x + tx) / 2, my = Math.min(ROD_TIP.y, ty) + (1 - taut) * 90;
  ctx.beginPath(); ctx.moveTo(ROD_TIP.x, ROD_TIP.y);
  ctx.quadraticCurveTo(mx, my, tx, ty); ctx.stroke();
}

export function drawBobber(ctx, x, y, strike) {
  ctx.fillStyle = '#e33f2e'; ctx.beginPath(); ctx.arc(x, y, strike ? 13 : 10, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, strike ? 13 : 10, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(x, y + 7, strike ? 40 : 26, 7, 0, 0, 7); ctx.stroke();
}

// One fish, drawn by body plan. size = half-length in px. dir = facing.
export function drawFish(ctx, sp, x, y, size, dir = 1, tilt = 0, alpha = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(dir, 1); ctx.globalAlpha = alpha;
  const s = size;
  ctx.fillStyle = sp.fin;
  if (sp.shape === 'ray') {
    ctx.beginPath(); ctx.ellipse(0, 0, s * 1.25, s * 0.34, 0, 0, 7); ctx.fillStyle = sp.body; ctx.fill();
    ctx.strokeStyle = sp.fin; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-s * 1.1, 0); ctx.quadraticCurveTo(-s * 1.9, s * 0.3, -s * 2.3, s * 0.75); ctx.stroke();
  } else if (sp.shape === 'turtle') {
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.95, s * 0.62, 0, 0, 7); ctx.fillStyle = sp.body; ctx.fill();
    ctx.strokeStyle = sp.fin; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.62, s * 0.4, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = sp.belly; ctx.beginPath(); ctx.arc(s * 1.05, -s * 0.1, s * 0.3, 0, 7); ctx.fill();
    ctx.fillStyle = sp.fin;
    for (const [fx, fy] of [[0.55, 0.55], [-0.55, 0.55]]) {
      ctx.beginPath(); ctx.ellipse(s * fx, s * fy, s * 0.34, s * 0.16, 0.6, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.arc(0, -s * 0.1, s * 0.2, 0, 7); ctx.fill();
    text(ctx, '¢', 0, -s * 0.08, s * 0.34, '#8a6a10', 'center', 900);
  } else {
    const deep = sp.shape === 'round' ? 0.52 : sp.shape === 'levi' ? 0.4 : 0.34;
    // tail
    ctx.beginPath(); ctx.moveTo(-s * 0.92, 0); ctx.lineTo(-s * 1.42, -s * deep * 1.25);
    ctx.lineTo(-s * 1.3, 0); ctx.lineTo(-s * 1.42, s * deep * 1.25); ctx.closePath(); ctx.fill();
    // body
    ctx.fillStyle = sp.body;
    ctx.beginPath(); ctx.ellipse(0, 0, s, s * deep, 0, 0, 7); ctx.fill();
    ctx.fillStyle = sp.belly;
    ctx.beginPath(); ctx.ellipse(s * 0.08, s * deep * 0.42, s * 0.82, s * deep * 0.55, 0, 0, Math.PI); ctx.fill();
    // stripes for tuna / bass / leviathan
    if (['tuna', 'bass', 'levi'].includes(sp.shape)) {
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      for (let i = 0; i < 4; i++) ctx.fillRect(-s * 0.55 + i * s * 0.34, -s * deep * 0.92, s * 0.13, s * deep * 1.5);
    }
    // dorsal fin; sailfish gets the great sail, leviathan a crown of spines
    ctx.fillStyle = sp.fin;
    if (sp.shape === 'sail') {
      ctx.beginPath(); ctx.moveTo(-s * 0.72, -s * 0.3);
      ctx.quadraticCurveTo(-s * 0.1, -s * 1.55, s * 0.52, -s * 0.34);
      ctx.quadraticCurveTo(-s * 0.1, -s * 0.62, -s * 0.72, -s * 0.3); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2.4;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath(); ctx.moveTo(-s * 0.6 + i * s * 0.27, -s * 0.34);
        ctx.lineTo(-s * 0.42 + i * s * 0.24, -s * (1.25 - Math.abs(i - 2) * 0.22)); ctx.stroke();
      }
      // the bill
      ctx.strokeStyle = sp.body; ctx.lineWidth = Math.max(3, s * 0.07); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(s * 0.95, -s * 0.06); ctx.lineTo(s * 1.85, -s * 0.2); ctx.stroke();
    } else if (sp.shape === 'levi') {
      for (let i = 0; i < 6; i++) {
        const fx = -s * 0.75 + i * s * 0.3;
        ctx.beginPath(); ctx.moveTo(fx, -s * 0.34); ctx.lineTo(fx + s * 0.12, -s * (0.85 - Math.abs(i - 2.5) * 0.1));
        ctx.lineTo(fx + s * 0.24, -s * 0.34); ctx.closePath(); ctx.fill();
      }
    } else {
      ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * deep * 0.9);
      ctx.quadraticCurveTo(s * 0.05, -s * deep * 1.9, s * 0.42, -s * deep * 0.85); ctx.closePath(); ctx.fill();
    }
    // pectoral fin + gill
    ctx.beginPath(); ctx.ellipse(s * 0.28, s * deep * 0.55, s * 0.3, s * 0.13, 0.7, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(10,30,50,0.35)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(s * 0.52, 0, s * deep * 0.95, -1.1, 1.1); ctx.stroke();
  }
  // eye
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s * 0.68, -s * 0.12, Math.max(3, s * 0.11), 0, 7); ctx.fill();
  ctx.fillStyle = '#10222e'; ctx.beginPath(); ctx.arc(s * 0.71, -s * 0.12, Math.max(1.8, s * 0.06), 0, 7); ctx.fill();
  ctx.restore();
}

export function drawParticles(ctx, g) {
  ctx.fillStyle = 'rgba(235,250,255,0.9)';
  for (const p of g.particles) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
}
