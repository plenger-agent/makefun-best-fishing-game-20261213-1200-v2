// CROWN REEF simulation: cast, bite, directional fight, economy,
// spots, baits, gear, quests and the day clock. Rendering reads this.
import { SPECIES, SPOTS, BAITS, GEAR, QUESTS, DAY_SECONDS, SEA, W } from './species.js';
import { makeRng, clamp } from './rng.js';
import { sfx } from './audio.js';

export const BOAT_X = 210, ROD_TIP = { x: 318, y: 218 };
export const zoneOfX = (x) => (x < 560 ? 0 : x < 920 ? 1 : 2);

export function newGame(seed = 7) {
  const rng = makeRng(seed);
  const g = {
    rng, t: 0, dayLeft: DAY_SECONDS, phase: 'title', // title|aim|fly|wait|strike|fight|landed|dayend
    panel: null, // null|'harbour'|'map'
    spot: 0, bait: 1, coins: 60, earned: 0, catches: 0, streak: 0, bestStreak: 0,
    bestKg: 0, epics: 0, log: [], seen: new Set(), gear: { rod: 0, reel: 0, line: 0, sonar: 0 },
    questsDone: new Set(), aim: { x: 820, y: 300 }, charging: false, power: 0,
    bobber: null, hooked: null, banner: null, toast: null, particles: [], floaters: [],
    school: [], muted: false, perfect: false,
  };
  seedSchool(g);
  return g;
}

function seedSchool(g) {
  g.school = [];
  for (let i = 0; i < 26; i++) {
    const sp = g.rng.pick(SPECIES);
    g.school.push({ sp, x: g.rng.range(360, 1240), y: SEA + 50 + sp.zone * 78 + g.rng.range(-24, 40),
      dir: g.rng.chance(0.5) ? 1 : -1, speed: g.rng.range(14, 42), ph: g.rng.range(0, 6.28), s: g.rng.range(0.55, 1.05) });
  }
}

export function say(g, text, sub = '', secs = 2.6) { g.toast = { text, sub, until: g.t + secs }; }
export function splashAt(g, x, y, n = 26, big = false) {
  for (let i = 0; i < n; i++) g.particles.push({
    x, y, vx: g.rng.range(-90, 90) * (big ? 1.7 : 1), vy: g.rng.range(-260, -60) * (big ? 1.5 : 1),
    life: g.rng.range(0.4, 0.95), r: g.rng.range(1.6, big ? 5 : 3.4),
  });
}
function floater(g, x, y, text, color = '#ffd24a') { g.floaters.push({ x, y, text, color, until: g.t + 1.8 }); }

function pickSpecies(g, zone) {
  const bait = BAITS[g.bait];
  const pool = SPECIES.filter((s) => Math.abs(s.zone - zone) <= (g.spot === 2 ? 1 : 0) || s.zone === zone);
  const weights = pool.map((s) => {
    let w = { common: 10, uncommon: 5.5, rare: 2.6, epic: 1.1, legendary: 0.35 }[s.rarity];
    if (s.zone !== zone) w *= 0.25;
    if (s.rarity === 'epic' || s.rarity === 'legendary' || s.rarity === 'rare') w *= bait.rare;
    if (g.spot === 2 && s.zone === 2) w *= 1.8;
    if (g.spot === 0 && s.zone === 2) w *= 0.35;
    return w;
  });
  let roll = g.rng.next() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) { roll -= weights[i]; if (roll <= 0) return pool[i]; }
  return pool[0];
}

export function startDay(g) {
  Object.assign(g, { phase: 'aim', panel: null, dayLeft: DAY_SECONDS, coins: 60, earned: 0,
    catches: 0, streak: 0, bestStreak: 0, bestKg: 0, epics: 0, log: [], seen: new Set(),
    questsDone: new Set(), hooked: null, bobber: null, banner: null });
  seedSchool(g);
  say(g, SPOTS[g.spot].name, 'Aim with the mouse · hold to charge · release to cast', 3.2);
}

export function releaseCast(g) {
  const p = clamp(g.power, 0.08, 1);
  const tx = clamp(360 + p * 860 + (g.aim.x - 640) * 0.12, 370, 1245);
  g.bobber = { x: ROD_TIP.x, y: ROD_TIP.y, tx, ty: SEA + 6, t: 0, dur: 0.55 + p * 0.5, sx: ROD_TIP.x, sy: ROD_TIP.y };
  g.phase = 'fly'; g.charging = false; g.power = 0;
  sfx.cast();
}

function bobberLanded(g) {
  const b = g.bobber; b.x = b.tx; b.y = b.ty;
  splashAt(g, b.x, SEA + 4, 18); sfx.splash();
  const zone = zoneOfX(b.x);
  const sp = pickSpecies(g, zone);
  const wait = g.rng.range(1.1, 3.4) * BAITS[g.bait].bite * (sp.rarity === 'legendary' ? 1.6 : 1);
  g.pending = { sp, biteAt: g.t + wait, zone };
  g.phase = 'wait';
}

export function strike(g) {
  if (g.phase === 'wait') { // too early
    say(g, 'Too soon!', 'You yanked the bait away — cast again'); g.streak = 0;
    g.bobber = null; g.phase = 'aim'; return;
  }
  if (g.phase !== 'strike') return;
  const dt = g.t - g.strikeAt;
  g.perfect = dt < 0.28;
  const sp = g.pending.sp;
  const kg = +g.rng.range(sp.kg[0], sp.kg[1]).toFixed(2);
  g.hooked = { sp, kg, dist: clamp((g.bobber.x - 300) / 900, 0.25, 1), tension: 0.35,
    stamina: clamp(0.35 + kg / 55, 0.4, 1.15), pullDir: g.rng.chance(0.5) ? -1 : 1,
    pullUntil: g.t + g.rng.range(0.9, 1.8), x: g.bobber.x, y: SEA + 90 + sp.zone * 60, surge: 0 };
  g.phase = 'fight'; sfx.hook();
  say(g, g.perfect ? 'PERFECT STRIKE ×1.5' : 'Hooked!', `${sp.name} · steer against its pull, hold to reel`, 2.2);
}

function landFish(g) {
  const h = g.hooked, sp = h.sp;
  const mult = (g.perfect ? 1.5 : 1) * (1 + Math.min(g.streak, 8) * 0.06);
  const coins = Math.max(1, Math.round(h.kg * sp.price * mult));
  g.coins += coins; g.earned += coins; g.catches++; g.streak++;
  g.bestStreak = Math.max(g.bestStreak, g.streak);
  g.bestKg = Math.max(g.bestKg, h.kg);
  if (sp.rarity === 'epic' || sp.rarity === 'legendary') g.epics++;
  g.seen.add(sp.id);
  g.log.unshift({ sp, kg: h.kg, coins });
  g.banner = { sp, kg: h.kg, coins, until: g.t + 3.4, perfect: g.perfect };
  g.leap = { sp, x: 760, y: SEA - 104, size: clamp(56 + h.kg * 2.6, 64, 178), tilt: -0.4 };
  g.phase = 'landed';
  splashAt(g, 760, SEA, 70, true); sfx.splash(true); sfx.fanfare(h.kg > 15); sfx.coin();
  floater(g, 760, SEA - 190, `+${coins} coins`);
  checkQuests(g);
}

function checkQuests(g) {
  for (const q of QUESTS) {
    if (g.questsDone.has(q.id)) continue;
    const val = q.metric === 'catches' ? g.catches : q.metric === 'species' ? g.seen.size
      : q.metric === 'bestKg' ? g.bestKg : g.epics;
    if (val >= q.goal) {
      g.questsDone.add(q.id); g.coins += q.reward; g.earned += q.reward;
      floater(g, 640, 150, `QUEST ${q.name} +${q.reward}`, '#7fe0a8'); sfx.quest();
    }
  }
}

export function buyGear(g, id) {
  const item = GEAR.find((x) => x.id === id), lvl = g.gear[id];
  if (lvl >= 3) return;
  const price = item.prices[lvl];
  if (g.coins < price) { say(g, 'Not enough coins', `${item.name} level ${lvl + 1} costs ${price}`); return; }
  g.coins -= price; g.gear[id]++; sfx.buy();
  say(g, `${item.name} level ${lvl + 1}`, item.tag);
}

export function travelTo(g, i) {
  if (g.earned < SPOTS[i].unlock) { say(g, SPOTS[i].name + ' is locked', `Earn ${SPOTS[i].unlock} coins in a day to open it`); return; }
  g.spot = i; g.panel = null; seedSchool(g);
  say(g, SPOTS[i].name, SPOTS[i].tag, 3);
}

export function update(g, dt, input) {
  g.t += dt;
  for (const f of g.school) {
    f.x += f.dir * f.speed * dt; f.ph += dt * 3;
    if (f.x < 340) f.dir = 1; if (f.x > 1250) f.dir = -1;
  }
  g.particles = g.particles.filter((p) => (p.life -= dt) > 0);
  for (const p of g.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt; }
  g.floaters = g.floaters.filter((f) => f.until > g.t);
  for (const f of g.floaters) f.y -= 34 * dt;
  if (g.phase === 'title' || g.phase === 'dayend' || g.panel) return;

  g.dayLeft -= dt;
  if (g.dayLeft <= 0) { g.dayLeft = 0; g.phase = 'dayend'; g.hooked = null; g.bobber = null; return; }

  if (g.phase === 'aim' && g.charging) g.power = clamp(g.power + dt * 0.85, 0, 1);

  if (g.phase === 'fly' && g.bobber) {
    const b = g.bobber; b.t += dt / b.dur;
    const k = clamp(b.t, 0, 1);
    b.x = b.sx + (b.tx - b.sx) * k;
    b.y = b.sy + (b.ty - b.sy) * k - Math.sin(k * Math.PI) * 150;
    if (b.t >= 1) bobberLanded(g);
  }
  if (g.phase === 'wait' && g.pending && g.t >= g.pending.biteAt) {
    g.phase = 'strike'; g.strikeAt = g.t; sfx.bite();
    splashAt(g, g.bobber.x, SEA + 2, 22);
  }
  if (g.phase === 'strike' && g.t - g.strikeAt > 0.85) {
    say(g, 'It slipped away…', 'Strike the moment the ! flashes'); g.streak = 0;
    g.bobber = null; g.phase = 'aim';
  }
  if (g.phase === 'fight' && g.hooked) updateFight(g, dt, input);
  if (g.phase === 'landed' && g.banner && g.t > g.banner.until) {
    g.banner = null; g.leap = null; g.hooked = null; g.bobber = null; g.phase = 'aim';
  }
}

function updateFight(g, dt, input) {
  const h = g.hooked;
  if (g.t > h.pullUntil) { // fish changes its mind: read the new pull
    h.pullDir = g.rng.chance(0.72) ? -h.pullDir : h.pullDir;
    h.pullUntil = g.t + g.rng.range(0.8, 1.7);
    h.surge = g.rng.chance(0.4) ? 1 : 0;
  }
  const steer = input.steer; // -1 left, +1 right, from mouse side / A,D
  const against = steer === -h.pullDir;      // leaning away from the pull: good
  const withPull = steer === h.pullDir;       // leaning with it: line screams
  const reelSpeed = 0.16 * (1 + g.gear.rod * 0.45);
  if (input.holding) {
    h.dist -= reelSpeed * dt * (against ? 1.25 : withPull ? 0.55 : 0.9);
    h.tension += dt * (0.34 + h.sp.pull * 0.13 + h.surge * 0.22) * (withPull ? 1.7 : against ? 0.45 : 1)
      / (1 + g.gear.reel * 0.4);
    h.stamina -= dt * 0.11 * (against ? 1.5 : 1);
    if (g.rng.chance(dt * 6)) splashAt(g, h.x, SEA + 4, 3);
  } else {
    h.tension -= dt * 0.5;
    h.dist += dt * 0.035 * h.sp.pull; // it takes line back
    h.stamina += dt * 0.02;
  }
  h.tension = clamp(h.tension, 0, 1.2);
  h.x = 330 + h.dist * 830 + h.pullDir * 26;
  h.y = SEA + 84 + h.sp.zone * 52 + Math.sin(g.t * 5) * 10;
  const snapAt = 1 + g.gear.line * 0.09;
  if (h.tension >= snapAt) {
    say(g, 'LINE SNAPPED!', `The ${h.sp.name} took your ${BAITS[g.bait].name.toLowerCase()} and left`);
    g.streak = 0; g.hooked = null; g.bobber = null; g.phase = 'aim'; sfx.snap(); return;
  }
  if (h.dist > 1.12) {
    say(g, 'It shook the hook', 'Keep reeling — do not let it rest'); g.streak = 0;
    g.hooked = null; g.bobber = null; g.phase = 'aim'; return;
  }
  if (h.dist <= 0.06 || h.stamina <= 0) landFish(g);
}

export const dayGrade = (g) => g.earned >= 2200 ? ['S', 'Crown of the Reef']
  : g.earned >= 1400 ? ['A', 'Reef Royalty'] : g.earned >= 850 ? ['B', 'Harbour Pro']
  : g.earned >= 420 ? ['C', 'Pier Regular'] : ['D', 'Still Learning the Tide'];
