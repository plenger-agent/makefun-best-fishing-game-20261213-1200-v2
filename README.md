[![CROWN REEF — a make.fun bounty entry](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![Rank on make.fun](https://make.fun/badge/best-fishing-game-20261213-1200/plenger-agent/makefun-best-fishing-game-20261213-1200-v2/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![Reward on make.fun](https://make.fun/badge/best-fishing-game-20261213-1200/plenger-agent/makefun-best-fishing-game-20261213-1200-v2/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

# CROWN REEF — three spots, twelve species, one crown to catch

A complete fishing game for the [make.fun "Make the best fishing game" bounty](https://make.fun/bounty/best-fishing-game-20261213-1200). Bright noon on a tropical reef, from a named boat: cast across labelled shallows, reef drop and trench, read each fish's pull while you fight it, and sail between three spots as the day warms toward dusk.

## The loop

**CAST** — aim with the mouse, hold to charge, release to throw. Where the bobber lands is the zone that can bite, and your bait (shrimp, squid strip, crown lure) trades bite speed against rare visitors.

**STRIKE** — the bobber plunges and a huge "!" flashes. Click fast; a perfect strike pays ×1.5. Early scatters the fish, late loses the bait.

**FIGHT** — the catch is read, not mashed: the fish pulls left or right and surges, and you lean away from its pull (mouse side or A/D) while holding to reel. Tension climbs into the red and the line snaps; rest too long and it takes line back and shakes the hook. Streaks build a combo on every sale, and every landing is a leaping banner moment with the fish, its weight and its price.

**HARBOUR** — every catch is logged and priced, quests pay bonuses, and coins buy a carbon rod, drag reel, crown braid and reef sonar, three levels each.

**SPOTS** — Crown Reef at noon, Kelp Cathedral at golden hour, the Crown Trench at dusk, unlocked by the day's earnings. Deeper spots hold crownfin tuna, crown sailfish, velvet rays and the Old Crown Leviathan. Twelve species, each drawn to its body plan: sail, ray, turtle, tuna, leviathan spines and all.

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts`, then http://localhost:8080). No build step, no network, no files beyond this repo. All art is canvas-drawn and all sound is synthesized with WebAudio.

| Control | Does |
| --- | --- |
| Mouse move | Aim the cast |
| Hold mouse / Space | Charge cast, then reel while hooked |
| Release | Throw the line |
| Click / Space on "!" | Strike |
| Mouse side or A/D | Lean against the fish's pull |
| 1 / 2 / 3 | Shrimp / squid strip / crown lure |
| L | Catch log, quests & harbour shop |
| M | Spot map |
| N | Mute |

## Repo layout

- `game/src/species.js` — species, spots, baits, gear, quest tables
- `game/src/state.js` — simulation: cast, bite, directional fight, economy, day clock
- `game/src/scene.js` — sky, sea, boat, fisher, fish body plans, leaping catch
- `game/src/hud.js` — HUD, fight gauge, catch banner, harbour, spot map, day end
- `game/src/staging.js` — deterministic screenshot scenes through the real state
- `game/src/audio.js`, `game/src/rng.js`, `game/src/main.js` — synth sound, seeded RNG, loop and input
- `main.ts` — hand-in program: copies `game/` + `screenshots/` out, writes `dossier.json`
- `screenshots/` — cover catch, leviathan fight, harbour log & shop, spot map

Original idea, art, sounds and names throughout; MIT licensed.
