// Deterministic screenshot staging: ?shot=cover|fight|harbour|map&seed=7
// Each scene is the real simulation state, posed at its best moment.
import { SPECIES, SEA } from './species.js';
import { splashAt } from './state.js';

const byId = (id) => SPECIES.find((s) => s.id === id);

function richDay(g) {
  g.coins = 1240; g.earned = 1680; g.catches = 14; g.streak = 6; g.bestStreak = 8;
  g.bestKg = 42.5; g.epics = 2; g.dayLeft = 96; g.bait = 2;
  g.gear = { rod: 2, reel: 1, line: 2, sonar: 1 };
  const rows = [['sail', 42.5, 2168], ['tuna', 18.4, 552], ['trevally', 11.2, 269],
    ['snapper', 6.4, 166], ['turtle', 7.8, 312], ['parrot', 3.1, 68],
    ['bass', 4.6, 83], ['bream', 2.1, 29]];
  g.log = rows.map(([id, kg, coins]) => ({ sp: byId(id), kg, coins }));
  g.seen = new Set([...rows.map(([id]) => id), 'sprat', 'needle']);
  g.questsDone = new Set(['q1', 'q3']);
}

export function stageShot(g, name) {
  richDay(g);
  if (name === 'cover') {
    // The landing moment: crown sailfish airborne, line taut, banner up.
    g.phase = 'landed'; g.spot = 0;
    g.banner = { sp: byId('sail'), kg: 42.5, coins: 2168, until: g.t + 99, perfect: true };
    g.leap = { sp: byId('sail'), x: 800, y: SEA - 92, size: 152, tilt: -0.38 };
    splashAt(g, 800, SEA + 4, 90, true);
    splashAt(g, 670, SEA + 4, 40, true);
  } else if (name === 'fight') {
    g.phase = 'fight'; g.spot = 2; g.dayLeft = 132;
    g.hooked = { sp: byId('levi'), kg: 58.0, dist: 0.62, tension: 0.58, stamina: 0.55,
      pullDir: 1, pullUntil: g.t + 99, x: 845, y: SEA + 150, surge: 1 };
    g.bobber = { x: 845, y: SEA + 6 };
    splashAt(g, 845, SEA + 4, 46, true);
    g.toast = { text: 'SURGE — lean LEFT, ease the reel!', sub: 'Old Crown Leviathan · 58.0 kg', until: g.t + 99 };
  } else if (name === 'harbour') {
    g.phase = 'aim'; g.panel = 'harbour';
  } else if (name === 'map') {
    g.phase = 'aim'; g.panel = 'map'; g.earned = 1680;
  }
  return g;
}
