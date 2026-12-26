// TIDELIGHT VALE — world data: one crossable valley, six named landmarks,
// five districts, three chained tasks, three vehicles (scooter, sailboat
// and thermal glider), five district waystone beacons and twelve tide
// shells. Everything the
// atlas map draws comes from these tables, so the map matches the world.
export const WORLD = { w: 2400, h: 1400 };
export const VIEW = { w: 1280, h: 480 };

export const LANDMARKS = [
  { id: 'harbour',    name: 'Port Sable',        x: 300,  y: 1080, icon: '⚓', colour: '#f2b04e', lx: 0, ly: -18, wy: 185 },
  { id: 'market',     name: 'Market Square',     x: 760,  y: 880,  icon: '⛺', colour: '#e4572e', lx: -6, ly: -18 },
  { id: 'bridge',     name: 'Stone Bridge',      x: 1250, y: 760,  icon: '🌉', colour: '#7fb5b5', lx: 0, ly: -20, wx: -178, wy: 46 },
  { id: 'farm',       name: 'Windmill Farm',     x: 1620, y: 1020, icon: '🌾', colour: '#8bc34a', lx: 10, ly: 30 },
  { id: 'shrine',     name: 'Pine Shrine',       x: 900,  y: 330,  icon: '⛩', colour: '#5e8c61', lx: 34, ly: -14 },
  { id: 'lighthouse', name: 'Tidelight Lighthouse', x: 2050, y: 300, icon: '🗼', colour: '#ffd166', lx: -52, ly: -16, wx: -122 },
];
export const landmarkById = (id) => LANDMARKS.find((l) => l.id === id);

// Roads the route line follows: harbour -> market -> bridge -> farm,
// market -> shrine, farm -> lighthouse hill.
export const ROADS = [
  [[300, 1080], [520, 1010], [760, 880]],
  [[760, 880], [1010, 830], [1250, 760], [1450, 880], [1620, 1020]],
  [[760, 880], [830, 610], [900, 330]],
  [[1620, 1020], [1830, 760], [1960, 520], [2050, 300]],
  [[1250, 760], [1500, 560], [1830, 760]],
];

// The river runs north-south; the Stone Bridge is the dry crossing,
// the shallows by the farm are the wet shortcut.
export const RIVER = { x: 1250, halfWidth: 85, bridgeY: 760, bridgeHalf: 62, shallowY: 1180, shallowHalf: 55 };

export const TASKS = [
  { id: 'deliver', title: 'TASK 1 · THE PARCEL', from: 'market', to: 'farm',
    brief: 'Carry Mara\u2019s parcel from Market Square to Windmill Farm',
    talk: 'Mara: "Flour for the miller — mind the river road, courier!"',
    done: 'Miller Bram: "Still warm! Take these coins, and hear me —"' },
  { id: 'rescue', title: 'TASK 2 · THE LOST CAT', from: 'farm', to: 'farm',
    brief: 'Find Bram\u2019s cat Miso at the Pine Shrine and bring her home',
    talk: 'Bram: "Miso chased a moth to the Pine Shrine. Bring her home!"',
    done: 'Bram: "Miso! You hero — she travels with you now, and sniffs out shells. The Tidelight has gone dark…"' },
  { id: 'beacon', title: 'TASK 3 · LIGHT THE TIDELIGHT', from: 'farm', to: 'lighthouse',
    brief: 'Cross the vale and light the Tidelight beacon before the storm',
    talk: 'Bram: "Ships need that light tonight. Ride, courier, ride!"',
    done: 'The Tidelight burns again — every ship in the vale is safe.' },
];

export const NPCS = [
  { name: 'Mara',   home: 'market',  colour: '#e4572e', line: 'Fresh plums! And a parcel that needs legs.' },
  { name: 'Bram',   home: 'farm',    colour: '#8bc34a', line: 'Wind\u2019s turning. So is my mill, mostly.' },
  // Old Fen keeps to the jetty west of the harbour, clear of the HUD.
  { name: 'Old Fen', home: 'harbour', dx: -160, dy: 65, colour: '#f2b04e', line: 'Tide shells wash up where the gulls argue.' },
  { name: 'Suki',   home: 'shrine',  colour: '#5e8c61', line: 'The pines keep every secret you whisper.' },
  { name: 'Pip',    home: 'bridge',  colour: '#7fb5b5', line: 'I counted the bridge stones. Twice. 214!' },
  { name: 'Wren',   home: 'lighthouse', colour: '#ffd166', line: 'Keeper\u2019s knees, keeper\u2019s stairs. Worth it.' },
];

export const SHELLS = [
  [210, 930], [430, 1180], [640, 760], [980, 980], [1120, 430], [1330, 1010],
  [1500, 700], [1760, 1150], [1900, 880], [2180, 520], [700, 260], [2050, 1240],
].map(([x, y], i) => ({ id: i, x, y, taken: false }));

export const HOUSES = [
  // x, y, w, h, roof colour — harbour row, market ring, farm cottages
  [150, 980, 110, 80, '#c8553d'], [300, 940, 100, 76, '#588b8b'], [450, 990, 104, 78, '#e0a458'],
  [610, 770, 96, 72, '#c8553d'], [880, 770, 96, 72, '#7d5ba6'], [620, 990, 100, 74, '#588b8b'],
  [900, 985, 100, 74, '#e0a458'], [1520, 930, 104, 78, '#c8553d'], [1730, 940, 98, 74, '#588b8b'],
  [1960, 1010, 102, 76, '#7d5ba6'], [2150, 760, 100, 74, '#e0a458'], [420, 420, 100, 74, '#5e8c61'],
];

export const STALLS = [
  [665, 845, '#e4572e'], [760, 820, '#f2b04e'], [855, 845, '#588b8b'],
  [690, 945, '#7d5ba6'], [830, 945, '#e4572e'],
];

// Deterministic scatter (no Math.random): trees, flowers, rocks by formula.
export function scatter(count, seed, minX, maxX, minY, maxY) {
  const out = [];
  let s = seed >>> 0;
  const next = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < count; i++) out.push({ x: minX + next() * (maxX - minX), y: minY + next() * (maxY - minY), r: 0.6 + next() * 0.9 });
  return out;
}
export const TREES = scatter(150, 1234567, 60, 2340, 60, 1340)
  .filter((t) => Math.abs(t.x - RIVER.x) > 130 && t.y < shoreY(t.x) - 16
    && !(t.x < 1080 && t.y < 560)
    && LANDMARKS.every((l) => Math.hypot(t.x - l.x, t.y - l.y) > 150));
export const FLOWERS = scatter(220, 987654, 40, 2360, 40, 1360)
  .filter((f) => Math.abs(f.x - RIVER.x) > 100 && f.y < shoreY(f.x) - 8);
// Pine forest NW, rocks on the lighthouse hill NE, hay bales in the
// golden fields E — the biome scatter each district is recognised by.
export const PINES = scatter(130, 555001, 50, 1090, 45, 560)
  .filter((t) => Math.abs(t.x - RIVER.x) > 130
    && LANDMARKS.every((l) => Math.hypot(t.x - l.x, t.y - l.y) > 130));
export const ROCKS = scatter(46, 777003, 1720, 2360, 70, 640)
  .filter((r) => LANDMARKS.every((l) => Math.hypot(r.x - l.x, r.y - l.y) > 120));
export const HAY = scatter(26, 999007, 1450, 2330, 820, 1210)
  .filter((r) => Math.abs(r.x - RIVER.x) > 150 && r.y < shoreY(r.x) - 30
    && LANDMARKS.every((l) => Math.hypot(r.x - l.x, r.y - l.y) > 130));

// Five districts, each with its own biome colours on the ground and the
// atlas: pine forest NW, market town centre, golden fields E, rocky
// lighthouse hill NE and the sandy coast S.
export const DISTRICTS = [
  { id: 'pinewood', name: 'PINEWOOD FOREST', x: 480, y: 215, colour: '#2e5d3a' },
  { id: 'market-town', name: 'MARKET TOWN', x: 700, y: 660, colour: '#8a4b2a' },
  { id: 'golden-fields', name: 'GOLDEN FIELDS', x: 2020, y: 1000, colour: '#9a7414' },
  { id: 'lighthouse-hill', name: 'LIGHTHOUSE HILL', x: 2080, y: 560, colour: '#5c665f' },
  { id: 'sandy-coast', name: 'SANDY COAST', x: 705, y: 1175, colour: '#8a6d2f' },
];

// One waystone beacon per district: walk up and press E to light it.
// Lit state lives in game state (state.litWaystones), not here.
export const WAYSTONES = [
  { id: 'pinewood', name: 'Pinewood Waystone', district: 'Pinewood Forest', x: 620, y: 470, colour: '#5e8c61' },
  { id: 'market-town', name: 'Market Town Waystone', district: 'Market Town', x: 690, y: 700, colour: '#e4572e' },
  { id: 'golden-fields', name: 'Golden Fields Waystone', district: 'Golden Fields', x: 1850, y: 905, colour: '#d9a51f' },
  { id: 'lighthouse-hill', name: 'Lighthouse Hill Waystone', district: 'Lighthouse Hill', x: 1885, y: 445, colour: '#7d8a84' },
  { id: 'sandy-coast', name: 'Sandy Coast Waystone', district: 'Sandy Coast', x: 505, y: 1105, colour: '#e0a458' },
];

// The south shore: a harbour bay by Port Sable, then a sandy coast running
// the whole width of the vale. shoreY is the waterline the terrain draws,
// so the sailboat's water and the walker's land always agree.
export function shoreY(x) {
  const bay = 72 * Math.exp(-(((x - 300) / 310) ** 2));
  return 1252 - bay + 14 * Math.sin(x / 620);
}
export const isSea = (x, y) => y > shoreY(x) + 20 && x > 40 && x < WORLD.w - 40 && y < WORLD.h - 34;
export const BOAT_START = { x: 335, y: 1252, angle: 0.1 };
// The thermal glider waits on the Pine Shrine hill: E launches, it flies
// over river, sea and rooftops, and E lands it on clear ground only.
export const GLIDER_START = { x: 822, y: 428, angle: 0.35 };
