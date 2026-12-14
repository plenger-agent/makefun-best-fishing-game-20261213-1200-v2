// CROWN REEF data tables: species, spots, baits, gear, quests.
// Every name here is invented for this game; the tables are the tuning.

export const W = 1280, H = 720, SEA = 392; // canvas size, waterline y

// shape: body plan the renderer draws. zone: 0 shallows, 1 reef drop, 2 trench.
// pull: how hard it fights sideways. price: coins per kilo.
export const SPECIES = [
  { id:'sprat',   name:'Sun Sprat',      shape:'dart',  zone:0, kg:[0.2,0.7],  price:9,   pull:0.4, rarity:'common',   body:'#f2b04a', fin:'#d97c2b', belly:'#ffe3ae' },
  { id:'bream',   name:'Coral Bream',    shape:'round', zone:0, kg:[0.8,2.4],  price:14,  pull:0.6, rarity:'common',   body:'#e8734a', fin:'#b94a2e', belly:'#ffd9b8' },
  { id:'parrot',  name:'Parrot Wrasse',  shape:'round', zone:0, kg:[1.2,3.6],  price:22,  pull:0.8, rarity:'uncommon', body:'#2fbfa5', fin:'#177e8c', belly:'#c8f4e2' },
  { id:'needle',  name:'Glass Needlefish',shape:'dart', zone:0, kg:[0.5,1.4],  price:30,  pull:1.0, rarity:'uncommon', body:'#9fd8e8', fin:'#4a90b8', belly:'#eaf7fb' },
  { id:'bass',    name:'Reef Bass',      shape:'bass',  zone:1, kg:[2.0,5.5],  price:18,  pull:1.0, rarity:'common',   body:'#5d8a4a', fin:'#3a5c2e', belly:'#dce8c4' },
  { id:'snapper', name:'Emperor Snapper',shape:'bass',  zone:1, kg:[2.6,7.0],  price:26,  pull:1.2, rarity:'uncommon', body:'#c94f6d', fin:'#8c2f47', belly:'#f6d3da' },
  { id:'trevally',name:'Giant Trevally', shape:'bass',  zone:1, kg:[5.0,14.0], price:24,  pull:1.7, rarity:'rare',     body:'#7d8fa3', fin:'#4c5d70', belly:'#e2eaf2' },
  { id:'turtle',  name:'Coin Turtle',    shape:'turtle',zone:1, kg:[4.0,9.0],  price:40,  pull:0.7, rarity:'rare',     body:'#4a7d5c', fin:'#2e5238', belly:'#e8dfae' },
  { id:'tuna',    name:'Crownfin Tuna',  shape:'tuna',  zone:2, kg:[8.0,22.0], price:30,  pull:1.9, rarity:'rare',     body:'#2e5f8a', fin:'#173d5c', belly:'#d7e6f2' },
  { id:'sail',    name:'Crown Sailfish', shape:'sail',  zone:2, kg:[18.0,46.0],price:34,  pull:2.4, rarity:'epic',     body:'#2456a8', fin:'#7a3fa0', belly:'#e8eefc' },
  { id:'ray',     name:'Velvet Ray',     shape:'ray',   zone:2, kg:[6.0,16.0], price:38,  pull:1.4, rarity:'epic',     body:'#4a4a72', fin:'#2c2c48', belly:'#cfcfe4' },
  { id:'levi',    name:'Old Crown Leviathan',shape:'levi',zone:2,kg:[38.0,72.0],price:60,  pull:3.0, rarity:'legendary',body:'#173d3a', fin:'#c9a227', belly:'#b8d8c8' },
];

export const SPOTS = [
  { id:'reef',   name:'Crown Reef',   tag:'Noon shallows · sprat, bream, parrot wrasse', unlock:0,
    sky:['#7fd4f2','#c8f0fb'], sea:['#1b9db8','#0b5d7d'], sun:0.18 },
  { id:'kelp',   name:'Kelp Cathedral',tag:'Golden hour · bass, snapper, coin turtles', unlock:300,
    sky:['#f7b267','#fde3b8'], sea:['#1a8a7d','#0a4d4d'], sun:0.55 },
  { id:'trench', name:'The Crown Trench',tag:'Dusk deep · tuna, sailfish, the Leviathan', unlock:900,
    sky:['#3a4a8c','#c96f4a'], sea:['#14456e','#071f38'], sun:0.86 },
];

export const BAITS = [
  { id:'shrimp', name:'Shrimp',      key:'1', tag:'fast bites, small fish',  bite:0.65, rare:0.6 },
  { id:'squid',  name:'Squid Strip', key:'2', tag:'balanced all round',      bite:1.0,  rare:1.0 },
  { id:'crown',  name:'Crown Lure',  key:'3', tag:'slow, draws the giants',  bite:1.5,  rare:2.2 },
];

export const GEAR = [
  { id:'rod',   name:'Carbon Rod',    tag:'reel 45% faster',        prices:[180, 420, 900] },
  { id:'reel',  name:'Drag Reel',     tag:'tension climbs slower',  prices:[160, 380, 820] },
  { id:'line',  name:'Crown Braid',   tag:'survive hotter tension', prices:[150, 350, 760] },
  { id:'sonar', name:'Reef Sonar',    tag:'see deep silhouettes',   prices:[140, 320, 700] },
];

export const QUESTS = [
  { id:'q1', name:'First Haul',      tag:'Land 5 fish',                 goal:5,  reward:120, metric:'catches' },
  { id:'q2', name:'Reef Regular',    tag:'Find 8 species',              goal:8,  reward:300, metric:'species' },
  { id:'q3', name:'Heavy Hands',     tag:'Land a fish over 20 kg',      goal:20, reward:450, metric:'bestKg' },
  { id:'q4', name:'Crown Hunter',    tag:'Land an epic or legendary',   goal:1,  reward:600, metric:'epics' },
];

export const RARITY_COLOR = { common:'#cfe3ee', uncommon:'#7fe0a8', rare:'#6fc3ff', epic:'#d99aff', legendary:'#ffd24a' };
export const ZONE_NAMES = ['SHALLOWS', 'REEF DROP', 'THE TRENCH'];
export const DAY_SECONDS = 240;
