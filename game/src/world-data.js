// TIDELIGHT VALE — world data: one crossable valley, six named landmarks,
// three chained tasks, twelve tide shells. Everything the map draws comes
// from these tables, so the map always matches the world.
export const WORLD = { w: 2400, h: 1400 };
export const VIEW = { w: 1280, h: 480 };

export const LANDMARKS = [
  { id: 'harbour',    name: 'Port Sable',        x: 300,  y: 1080, icon: '⚓', colour: '#f2b04e' },
  { id: 'market',     name: 'Market Square',     x: 760,  y: 880,  icon: '⛺', colour: '#e4572e' },
  { id: 'bridge',     name: 'Stone Bridge',      x: 1250, y: 760,  icon: '🌉', colour: '#7fb5b5' },
  { id: 'farm',       name: 'Windmill Farm',     x: 1620, y: 1020, icon: '🌾', colour: '#8bc34a' },
  { id: 'shrine',     name: 'Pine Shrine',       x: 900,  y: 330,  icon: '⛩', colour: '#5e8c61' },
  { id: 'lighthouse', name: 'Tidelight Lighthouse', x: 2050, y: 300, icon: '🗼', colour: '#ffd166' },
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
    done: 'Bram: "Miso! You hero. Now — the Tidelight has gone dark…"' },
  { id: 'beacon', title: 'TASK 3 · LIGHT THE TIDELIGHT', from: 'farm', to: 'lighthouse',
    brief: 'Cross the vale and light the Tidelight beacon before the storm',
    talk: 'Bram: "Ships need that light tonight. Ride, courier, ride!"',
    done: 'The Tidelight burns again — every ship in the vale is safe.' },
];

export const NPCS = [
  { name: 'Mara',   home: 'market',  colour: '#e4572e', line: 'Fresh plums! And a parcel that needs legs.' },
  { name: 'Bram',   home: 'farm',    colour: '#8bc34a', line: 'Wind\u2019s turning. So is my mill, mostly.' },
  { name: 'Old Fen', home: 'harbour', colour: '#f2b04e', line: 'Tide shells wash up where the gulls argue.' },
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
  .filter((t) => Math.abs(t.x - RIVER.x) > 130 && LANDMARKS.every((l) => Math.hypot(t.x - l.x, t.y - l.y) > 150));
export const FLOWERS = scatter(220, 987654, 40, 2360, 40, 1360)
  .filter((f) => Math.abs(f.x - RIVER.x) > 100);
