// TIDELIGHT VALE — open-world courier adventure. Cross one illustrated
// valley on foot, by scooter, sailboat or thermal glider: deliver a
// parcel, rescue Miso the cat (she then travels with you and sniffs
// out tide shells), light five district waystones and the lighthouse.
// Keyboard + mouse, static files, no network.
import { WORLD, VIEW, LANDMARKS, DISTRICTS, WAYSTONES, BOAT_START, GLIDER_START, isSea, shoreY,
  landmarkById, TASKS, NPCS, SHELLS, HOUSES, RIVER } from './world-data.js';
import { drawWorld, clampLabelX } from './render-world.js';
import { drawHud, drawFullMap, drawHelp, drawWin } from './render-hud.js';
import { sfx, toggleMute } from './audio-synth.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const TEST = params.get('test') === '1';

const state = {
  time: 0, startedAt: performance.now(), winTime: '',
  player: { x: 360, y: 1040, angle: -0.5, facing: 1, moving: false },
  scooter: { x: 700, y: 920, angle: 0.3 },
  boat: { ...BOAT_START },
  glider: { ...GLIDER_START },
  riding: false, sailing: false, gliding: false, speed: 0,
  litWaystones: [],
  taskIndex: 0, taskStage: 'go-from', tasksDone: 0,
  coins: 0, shellsFound: 0, carryingCat: false, catHere: false,
  // After the rescue Miso stays as companion: she trails the courier
  // (pouch on the glider, deck on the boat, scampering beside the
  // scooter) and her nose points at the nearest tide shell.
  companion: false, cat: { x: 1620, y: 1070, facing: 1, moving: false },
  beaconLit: false, dusk: false, raining: false, won: false,
  showMap: false, showHelp: false, paused: false,
  dialogue: '', dialogueUntil: 0, prompt: '',
  npcs: NPCS.map((n, i) => {
    const home = landmarkById(n.home);
    const hx = home.x + (n.dx ?? 60), hy = home.y + (n.dy ?? 40);
    return { ...n, x: hx, y: hy, hx, hy,
      phase: i * 1.7, moving: false, facing: 1 };
  }),
  get task() { return TASKS[Math.min(this.taskIndex, TASKS.length - 1)]; },
  get objective() {
    if (this.won) return null;
    const task = this.task;
    if (task.id === 'rescue' && this.taskStage === 'go-to' && !this.carryingCat) return landmarkById('shrine');
    const id = this.taskStage === 'go-from' ? task.from : task.to;
    return landmarkById(id);
  },
};

function say(text, seconds = 4.5) {
  state.dialogue = text;
  state.dialogueUntil = state.time + seconds;
}
function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

// Miso's nose: nearest uncollected tide shell, its compass direction
// from the courier and distance in metres (2 world units = 1 m, the
// same scale the quest-log route distance uses).
const COMPASS = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'];
export function nearestShellInfo(from = state.player) {
  let best = null, bestD = Infinity;
  for (const shell of SHELLS) {
    if (shell.taken) continue;
    const d = dist(from, shell);
    if (d < bestD) { bestD = d; best = shell; }
  }
  if (!best) return null;
  const angle = Math.atan2(best.y - from.y, best.x - from.x);
  const dir = COMPASS[Math.round(angle / (Math.PI / 4)) & 7];
  return { shell: best, metres: Math.round(bestD / 2), dir };
}
state.nearestShellInfo = nearestShellInfo;

// Companion follow: Miso keeps station beside/behind the courier at a
// trot, faster when the courier rides or sails, and scampers to catch
// up (never lags off-screen) after a long glide or ride.
function updateCompanion(dt) {
  if (!state.companion) { state.cat.moving = false; return; }
  const p = state.player;
  const back = state.riding ? 86 : 62, side = state.riding ? 44 : 34;
  const tx = p.x - Math.cos(p.angle) * back - Math.sin(p.angle) * side * p.facing;
  const ty = p.y - Math.sin(p.angle) * back + Math.cos(p.angle) * side * p.facing
    + (state.riding ? 30 : 18);
  const d = Math.hypot(tx - state.cat.x, ty - state.cat.y);
  state.cat.moving = d > 10;
  if (d > 380) { state.cat.x = tx; state.cat.y = ty; return; }
  if (d <= 6 || dt <= 0) return;
  const speed = state.gliding || state.sailing ? 560 : state.riding ? 520 : 330;
  const step = Math.min(d, speed * dt * (d > 150 ? 1.6 : 1));
  state.cat.facing = tx >= state.cat.x ? 1 : -1;
  state.cat.x += ((tx - state.cat.x) / d) * step;
  state.cat.y += ((ty - state.cat.y) / d) * step;
}

// Collision by travel mode: feet wade shallows, the scooter cannot, and
// the sailboat floats only on the sea — never on land.
function blockedAt(x, y, mode) {
  if (mode === 'boat') return !isSea(x, y);
  // The glider flies over river, sea and rooftops — only the vale edge
  // stops it. Landing is checked separately, on clear ground only.
  if (mode === 'glider') return x < 60 || y < 70 || x > WORLD.w - 60 || y > WORLD.h - 60;
  if (x < 36 || y < 36 || x > WORLD.w - 36 || y > WORLD.h - 36) return true;
  // River: cross at the Stone Bridge or wade the farm shallows.
  if (Math.abs(x - RIVER.x) < RIVER.halfWidth - 6) {
    const onBridge = Math.abs(y - RIVER.bridgeY) < RIVER.bridgeHalf;
    const inShallows = Math.abs(y - RIVER.shallowY) < RIVER.shallowHalf;
    if (!onBridge && !inShallows) return true;
    if (inShallows && mode === 'scooter') return true;
  }
  // Sea and sandy shore: the waterline from world-data.
  if (y > shoreY(x) + 12) return true;
  for (const [hx, hy, hw, hh] of HOUSES) {
    if (x > hx - 8 && x < hx + hw + 8 && y > hy + 6 && y < hy + hh + 8) return true;
  }
  return false;
}
function blocked(x, y) {
  return blockedAt(x, y, state.gliding ? 'glider' : state.sailing ? 'boat' : state.riding ? 'scooter' : 'foot');
}
function nearestWaystone() {
  let best = null, bestD = 92;
  for (const ws of WAYSTONES) {
    if (state.litWaystones.includes(ws.id)) continue;
    const d = dist(state.player, ws);
    if (d < bestD) { bestD = d; best = ws; }
  }
  return best;
}

const keys = new Set();
let mouseDown = false, mouseX = 0, mouseY = 0;
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  keys.add(k);
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (k === 'e') interact();
  if (k === 'm') state.showMap = !state.showMap;
  if (k === 'h') state.showHelp = !state.showHelp;
  if (k === 'p') state.paused = !state.paused;
  if (k === 'n') state.dusk = !state.dusk;
  if (k === 't') state.raining = !state.raining;
  if (k === 'q') say(toggleMute() ? 'Sound off' : 'Sound on', 2);
  if (k === 'escape') { state.showMap = false; state.showHelp = false; }
  if (k === 'r' && state.won) location.reload();
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('pointerdown', (e) => { mouseDown = true; setMouse(e); });
addEventListener('pointerup', () => { mouseDown = false; });
canvas.addEventListener('pointermove', setMouse);
function setMouse(e) {
  const r = canvas.getBoundingClientRect();
  mouseX = ((e.clientX - r.left) / r.width) * VIEW.w;
  mouseY = ((e.clientY - r.top) / r.height) * VIEW.h;
}

function nearestNpc() {
  let best = null, bestD = 110;
  for (const npc of state.npcs) {
    const d = dist(state.player, npc);
    if (d < bestD) { bestD = d; best = npc; }
  }
  return best;
}

function completeTask() {
  const task = state.task;
  state.tasksDone += 1;
  state.coins += 25;
  sfx.task();
  if (task.id === 'beacon') {
    state.beaconLit = true;
    state.dusk = true;
    state.won = true;
    const secs = Math.round((performance.now() - state.startedAt) / 1000);
    state.winTime = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    sfx.beacon();
    say(task.done, 7);
    return;
  }
  say(`${task.done}  (+25 coins)`, 6);
  state.taskIndex += 1;
  state.taskStage = 'go-from';
  if (state.task.id === 'rescue') state.catHere = true;
}

function interact() {
  if (state.won) return;
  const p = state.player;
  if (state.gliding) {
    if (blockedAt(p.x, p.y, 'foot')) {
      say('No landing here — glide on to clear ground, courier.', 3.5);
      return;
    }
    state.gliding = false;
    state.glider = { x: p.x, y: p.y, angle: p.angle };
    say('🪂 Landed. The vale is yours on foot, too.', 3);
    return;
  }
  if (state.sailing) {
    // Step ashore only near the shore; deep water keeps you aboard.
    if (p.y - shoreY(p.x) > 195) {
      say('Too far from shore — sail in toward the jetty or the sand.', 3.5);
      return;
    }
    for (const dy of [72, 98, 126, 156, 190]) {
      for (const dx of [0, -64, 64, -128, 128]) {
        const lx = p.x + dx, ly = p.y - dy;
        if (ly < shoreY(lx) - 6 && !blockedAt(lx, ly, 'foot')) {
          state.boat = { x: p.x, y: p.y, angle: p.angle };
          state.sailing = false;
          p.x = lx; p.y = ly;
          say('⛵ Boat moored. The vale is yours on foot, too.', 3);
          return;
        }
      }
    }
    say('No landing here — sail along to clearer sand.', 3.5);
    return;
  }
  if (state.riding) {
    state.riding = false;
    state.scooter = { x: p.x, y: p.y + 16, angle: p.angle };
    p.x += 34;
    say('Scooter parked. The vale is yours on foot, too.', 3);
    return;
  }
  const task = state.task;
  const from = landmarkById(task.from), to = landmarkById(task.to);
  if (task.id === 'rescue' && state.taskStage === 'go-to' && !state.carryingCat) {
    if (dist(p, landmarkById('shrine')) < 150) {
      state.carryingCat = true;
      state.catHere = false;
      sfx.meow();
      say('Miso found! She rides in your scarf. Take her to Windmill Farm 🐱', 5);
      return;
    }
  }
  if (state.taskStage === 'go-from' && dist(p, from) < 170) {
    state.taskStage = 'go-to';
    sfx.talk();
    say(task.talk, 6);
    if (task.id === 'deliver') say('Parcel in your satchel! Follow the gold route to Windmill Farm 📦', 5);
    return;
  }
  if (state.taskStage === 'go-to' && dist(p, to) < 180) {
    if (task.id === 'rescue' && !state.carryingCat) {
      say('Bram: "No Miso yet? She\u2019s at the Pine Shrine, north-west!"', 5);
      return;
    }
    if (task.id === 'rescue') {
      // Miso is home — and chooses the courier: companion from here on.
      state.carryingCat = false;
      state.companion = true;
      state.cat.x = p.x - 62; state.cat.y = p.y + 34;
    }
    completeTask();
    return;
  }
  const waystone = nearestWaystone();
  if (waystone) {
    state.litWaystones.push(waystone.id);
    state.coins += 10;
    sfx.waystone();
    say(`◆ ${waystone.name} lit! ${state.litWaystones.length}/5 waystones (+10 coins)`, 4.5);
    return;
  }
  if (dist(p, state.glider) < 100) {
    state.gliding = true;
    p.x = state.glider.x; p.y = state.glider.y; p.angle = state.glider.angle;
    sfx.sail();
    say('🪂 Thermal glider! WASD to fly the vale, E to land on clear ground.', 4);
    return;
  }
  if (dist(p, state.boat) < 128) {
    state.sailing = true;
    p.x = state.boat.x; p.y = state.boat.y; p.angle = state.boat.angle;
    sfx.sail();
    say('⛵ Sailboat! WASD to sail the coast, E near shore to step ashore.', 4);
    return;
  }
  if (dist(p, state.scooter) < 95) {
    state.riding = true;
    say('🛵 Scooter! WASD to ride, E to park. Mind the shallows.', 3.5);
    return;
  }
  const npc = nearestNpc();
  if (npc) { sfx.talk(); say(`${npc.name}: "${npc.line}"`, 4.5); }
}

function update(dt) {
  state.time += dt;
  if (state.dialogue && state.time > state.dialogueUntil) state.dialogue = '';
  // NPC routines: gentle loops around home.
  for (const npc of state.npcs) {
    const a = state.time * 0.22 + npc.phase;
    const nx = npc.hx + Math.cos(a) * 74, ny = npc.hy + Math.sin(a * 1.3) * 46;
    npc.moving = Math.hypot(nx - npc.x, ny - npc.y) > 0.4;
    npc.facing = nx >= npc.x ? 1 : -1;
    npc.x = nx; npc.y = ny;
  }
  if (state.paused || state.showMap || state.showHelp) { state.player.moving = false; return; }
  let dx = 0, dy = 0;
  if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
  if (keys.has('d') || keys.has('arrowright')) dx += 1;
  if (keys.has('w') || keys.has('arrowup')) dy -= 1;
  if (keys.has('s') || keys.has('arrowdown')) dy += 1;
  const cam = camera();
  if (mouseDown && dx === 0 && dy === 0) {
    const tx = cam.x + mouseX, ty = cam.y + mouseY;
    const d = Math.hypot(tx - state.player.x, ty - state.player.y);
    if (d > 26) { dx = (tx - state.player.x) / d; dy = (ty - state.player.y) / d; }
  }
  const len = Math.hypot(dx, dy);
  state.player.moving = len > 0;
  const run = keys.has('shift');
  const base = state.gliding ? 395 : state.sailing ? 330 : state.riding ? 430 : (run ? 275 : 185);
  state.speed = len > 0 ? (state.gliding ? 46 : state.sailing ? 17 : state.riding ? 58 : 0) : 0;
  if (len > 0) {
    dx /= len; dy /= len;
    state.player.angle = Math.atan2(dy, dx);
    if (dx !== 0) state.player.facing = dx > 0 ? 1 : -1;
    const nx = state.player.x + dx * base * dt;
    const ny = state.player.y + dy * base * dt;
    if (!blocked(nx, state.player.y)) state.player.x = nx;
    if (!blocked(state.player.x, ny)) state.player.y = ny;
    if (state.riding && Math.floor(state.time * 9) !== Math.floor((state.time - dt) * 9)) sfx.engine();
  }
  // Shells (gathered on the ground, never from the air).
  for (const shell of SHELLS) {
    if (state.gliding) break;
    if (!shell.taken && dist(state.player, shell) < 42) {
      shell.taken = true;
      state.shellsFound += 1;
      state.coins += 5;
      sfx.shell();
      say(`🐚 Tide shell ${state.shellsFound}/12! (+5 coins)`, 3);
    }
  }
  updateCompanion(dt);
  // Prompt.
  state.prompt = '';
  if (!state.won) {
    if (state.gliding) state.prompt = 'E — land the glider (clear ground)';
    else if (state.sailing) state.prompt = 'E — step ashore (near the shore)';
    else if (state.riding) state.prompt = 'E — park scooter';
    else if (state.objective && dist(state.player, state.objective) < 180) state.prompt = 'E — talk / finish here ★';
    else if (nearestWaystone()) state.prompt = `E — light the ${nearestWaystone().name} ◆`;
    else if (dist(state.player, state.glider) < 100) state.prompt = 'E — launch the thermal glider 🪂';
    else if (dist(state.player, state.boat) < 128) state.prompt = 'E — board the sailboat ⛵';
    else if (dist(state.player, state.scooter) < 95) state.prompt = 'E — ride the scooter 🛵';
    else if (nearestNpc()) state.prompt = `E — talk to ${nearestNpc().name}`;
  }
}

function camera() {
  // Trailing camera: at vehicle speed the camera lags behind the
  // heading, so the courier flies/rides in the leading half of the
  // frame with the ground already crossed — and the shadow — visible
  // behind, clear of the top-left HUD.
  const trail = state.gliding ? 112 : (state.riding || state.sailing) ? 52 : 0;
  const lx = Math.cos(state.player.angle) * trail;
  const ly = Math.sin(state.player.angle) * trail * 0.4;
  return {
    x: Math.max(0, Math.min(WORLD.w - VIEW.w, state.player.x - VIEW.w / 2 - lx)),
    y: Math.max(0, Math.min(WORLD.h - VIEW.h, state.player.y - VIEW.h / 2 - ly)),
  };
}

function frame() {
  drawWorld(ctx, camera(), state);
  drawHud(ctx, state);
  if (state.showMap) drawFullMap(ctx, state);
  if (state.showHelp) drawHelp(ctx);
  if (state.won) drawWin(ctx, state);
  if (state.paused) {
    ctx.fillStyle = 'rgba(8,20,30,0.55)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.fillStyle = '#fff7e6'; ctx.font = '900 44px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('⏸ PAUSED — P to resume', 640, 250);
  }
}

// Deterministic screenshot states: real gameplay states, posed by query.
function poseShot(name) {
  const poses = {
    atlas() {
      // Whole-panel parchment atlas mid-task: route, districts, legend.
      state.taskStage = 'go-to'; state.coins = 50; state.shellsFound = 3;
      SHELLS.slice(0, 3).forEach((sh) => { sh.taken = true; });
      state.litWaystones = ['sandy-coast', 'market-town'];
      state.player.x = 760; state.player.y = 905; state.player.angle = 0.2; state.player.facing = 1;
      state.scooter = { x: 640, y: 945, angle: -0.2 };
      state.dialogue = '';
      state.showMap = true;
    },
    harbour() {
      // Sailing the bay off Port Sable, task 1 route on the minimap.
      state.coins = 25; state.shellsFound = 2;
      SHELLS.slice(0, 2).forEach((sh) => { sh.taken = true; });
      state.litWaystones = ['sandy-coast'];
      state.sailing = true; state.speed = 17;
      state.player.x = 295; state.player.y = 1292; state.player.angle = 0.04; state.player.facing = 1;
      state.boat = { x: 295, y: 1292, angle: 0.04 };
      state.scooter = { x: 648, y: 1188, angle: 0 };
      say('Old Fen: "Sail the coast, courier — Mara has a parcel!"', 99);
    },
    bridge() {
      // Gliding high over the Stone Bridge at dusk in the rain, Miso in
      // the harness pouch, task 3 route on the minimap and quest log;
      // Pip, who counts its stones, on the deck far below.
      state.taskIndex = 2; state.taskStage = 'go-to'; state.tasksDone = 2;
      state.coins = 115; state.shellsFound = 7;
      SHELLS.slice(0, 7).forEach((sh) => { sh.taken = true; });
      state.litWaystones = ['sandy-coast', 'market-town', 'golden-fields'];
      state.companion = true;
      state.gliding = true; state.speed = 46;
      state.player.x = 1246; state.player.y = 716; state.player.angle = 0.06; state.player.facing = 1;
      state.glider = { x: 1246, y: 716, angle: 0.06 };
      state.cat.x = 1306; state.cat.y = 730;
      state.scooter = { x: 1090, y: 905, angle: -0.25 };
      state.dusk = true; state.raining = true;
      say('Pip: "214 stones — and you are flying over them!"', 99);
    },
    win() {
      state.taskIndex = 2; state.tasksDone = 3; state.coins = 170; state.shellsFound = 9;
      SHELLS.slice(0, 9).forEach((sh) => { sh.taken = true; });
      state.litWaystones = WAYSTONES.map((ws) => ws.id);
      state.beaconLit = true; state.dusk = true; state.won = true; state.winTime = '14:26';
      state.companion = true;
      state.riding = true; state.speed = 0;
      // Scooter flat on the hill road, Miso beside it on the ground,
      // the whole lighthouse clear of the minimap, beam sweeping left.
      state.player.x = 1862; state.player.y = 330; state.player.angle = 0.04; state.player.facing = 1;
      state.cat.x = 1772; state.cat.y = 372;
      state.dialogue = '';
      state.showMap = false;
    },
  };
  if (poses[name]) poses[name]();
  // Per-shot clock: NPC loops, rain and the lighthouse beam land clear
  // of the HUD in each frame.
  const shotTime = { win: 51.0, bridge: 26.0 }[name] ?? 12.5;
  state.time = shotTime;
  update(0);
  state.time = shotTime;
  if (name === 'bridge') state.speed = 46;
  if (name === 'harbour') state.speed = 17;
  frame();
}

function runTests() {
  const results = [];
  const check = (name, ok) => results.push(`${ok ? 'ok' : 'FAIL'} ${name}`);
  check('six landmarks', LANDMARKS.length === 6);
  check('three chained tasks', TASKS.length === 3 && TASKS[0].to === 'farm' && TASKS[2].to === 'lighthouse');
  check('twelve shells', SHELLS.length === 12);
  check('five districts', DISTRICTS.length === 5);
  check('five waystones, one per district', WAYSTONES.length === 5
    && DISTRICTS.every((d) => WAYSTONES.some((ws) => ws.id === d.id)));
  check('boat starts on the sea', isSea(state.boat.x, state.boat.y) === true);
  check('river blocks walking', blocked(RIVER.x, 300) === true);
  check('bridge crosses river', blocked(RIVER.x, RIVER.bridgeY) === false);
  check('shallows wadeable on foot', blocked(RIVER.x, RIVER.shallowY) === false);
  state.riding = true;
  check('shallows block scooter', blocked(RIVER.x, RIVER.shallowY) === true);
  state.riding = false;
  check('sea blocks', blocked(300, 1300) === true);
  check('objective starts at market', state.objective.id === 'market');
  state.player.x = 760; state.player.y = 880; interact();
  check('parcel collected', state.taskStage === 'go-to');
  state.player.x = 1620; state.player.y = 1020; interact();
  check('parcel delivered, task 2 opens', state.tasksDone === 1 && state.task.id === 'rescue' && state.catHere);
  state.taskStage = 'go-to';
  state.player.x = 900; state.player.y = 330; interact();
  check('cat rescued', state.carryingCat === true);
  state.player.x = 1620; state.player.y = 1020; interact();
  check('cat home, task 3 opens', state.tasksDone === 2 && state.task.id === 'beacon');
  check('Miso stays as companion after the rescue', state.companion === true && state.carryingCat === false);
  // Companion follow + shell sniff (real logic, quest log reads this).
  state.player.x = 1620; state.player.y = 1020; state.player.angle = 0; state.player.facing = 1;
  state.cat.x = 1200; state.cat.y = 1020;
  for (let i = 0; i < 40; i++) updateCompanion(0.05);
  check('companion trails to beside the courier', Math.hypot(state.cat.x - state.player.x, state.cat.y - state.player.y) < 130
    && state.cat.x < state.player.x);
  state.cat.x = 300; state.cat.y = 300;
  updateCompanion(0.016);
  check('companion scampers back after a long glide', Math.hypot(state.cat.x - state.player.x, state.cat.y - state.player.y) < 160);
  const sniff = nearestShellInfo({ x: 1620, y: 1020 });
  check('Miso sniffs the nearest shell with direction and distance',
    sniff !== null && sniff.shell.x === 1760 && sniff.shell.y === 1150
    && sniff.dir === 'SE' && sniff.metres === Math.round(Math.hypot(140, 130) / 2));
  SHELLS.forEach((sh) => { sh.taken = true; });
  check('sniff reports none left when every shell is found', nearestShellInfo() === null);
  SHELLS.forEach((sh) => { sh.taken = false; });
  state.taskStage = 'go-to';
  state.player.x = 2050; state.player.y = 300; interact();
  check('beacon lit and won', state.won === true && state.beaconLit === true);
  check('coins paid', state.coins === 75);
  // Waystone: lights once, pays once.
  state.won = false;
  const coinsBefore = state.coins;
  state.player.x = WAYSTONES[1].x; state.player.y = WAYSTONES[1].y;
  interact();
  check('waystone lights', state.litWaystones.length === 1 && state.coins === coinsBefore + 10);
  interact();
  check('waystone does not relight', state.litWaystones.length === 1 && state.coins === coinsBefore + 10);
  // Movement + vehicles.
  state.player.x = 700; state.player.y = 920; state.scooter = { x: 720, y: 920, angle: 0 };
  interact();
  check('scooter mounts', state.riding === true);
  keys.add('d'); update(0.5); keys.delete('d');
  check('scooter crosses ground fast', state.player.x > 880);
  interact();
  check('scooter parks', state.riding === false);
  // Sailboat: board at the jetty, sail the sea, never onto land, step ashore.
  state.player.x = 335; state.player.y = 1155;
  interact();
  check('boat boards at jetty', state.sailing === true && isSea(state.player.x, state.player.y));
  keys.add('d'); for (let i = 0; i < 12; i++) update(0.05); keys.delete('d');
  check('boat sails east on the sea', state.player.x > 480 && isSea(state.player.x, state.player.y));
  check('boat cannot be on land', blockedAt(state.player.x, 900, 'boat') === true
    && blockedAt(state.player.x, state.player.y, 'boat') === false);
  const seaY = state.player.y;
  keys.add('w'); for (let i = 0; i < 30; i++) update(0.05); keys.delete('w');
  check('boat stops at the shore', state.player.y <= seaY && isSea(state.player.x, state.player.y)
    && blockedAt(state.player.x, state.player.y - 34, 'boat') === true);
  interact();
  check('steps ashore, boat moored', state.sailing === false
    && !isSea(state.player.x, state.player.y) && isSea(state.boat.x, state.boat.y));
  check('walker still blocked by sea', blocked(300, 1300) === true);
  // Thermal glider: launches at the shrine, flies over river and sea,
  // refuses to land on water, lands on clear ground and stays parked.
  check('glider starts by the shrine', Math.hypot(state.glider.x - 900, state.glider.y - 330) < 160);
  check('glider flies over river and sea', blockedAt(RIVER.x, 300, 'glider') === false
    && blockedAt(300, 1300, 'glider') === false && blockedAt(10, 300, 'glider') === true);
  state.player.x = state.glider.x; state.player.y = state.glider.y;
  interact();
  check('glider launches', state.gliding === true);
  state.player.x = 300; state.player.y = 1300;
  interact();
  check('glider will not land on the sea', state.gliding === true);
  state.player.x = 1500; state.player.y = 560;
  keys.add('d'); for (let i = 0; i < 10; i++) update(0.05); keys.delete('d');
  check('glider crosses ground fast', state.player.x > 1650);
  interact();
  check('glider lands and parks', state.gliding === false
    && state.glider.x === state.player.x && state.glider.y === state.player.y);
  check('labels clamp inside the frame with margin', clampLabelX(20, 200, 610) === 728
    && clampLabelX(5000, 200, 610) === 610 + 1280 - 118
    && clampLabelX(690, 200, 606) - 100 - 606 === 18);
  const failed = results.filter((r) => r.startsWith('FAIL'));
  const summary = failed.length ? `TEST FAIL ${failed.length}/${results.length}` : `TEST PASS ${results.length}/${results.length}`;
  document.title = summary;
  document.body.dataset.test = summary;
  document.body.dataset.details = results.join('; ');
  frame();
}

if (TEST) {
  runTests();
} else if (SHOT) {
  poseShot(SHOT);
} else {
  say('Old Fen: "Morning, courier! Mara at Market Square has a parcel."', 6);
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    frame();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
