// TIDELIGHT VALE — open-world courier adventure. Cross one illustrated
// valley on foot or by scooter: deliver a parcel, rescue a cat, light the
// lighthouse. Keyboard + mouse, static files, no network.
import { WORLD, VIEW, LANDMARKS, landmarkById, TASKS, NPCS, SHELLS, HOUSES, RIVER } from './world-data.js';
import { drawWorld } from './render-world.js';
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
  riding: false, speed: 0,
  taskIndex: 0, taskStage: 'go-from', tasksDone: 0,
  coins: 0, shellsFound: 0, carryingCat: false, catHere: false,
  beaconLit: false, dusk: false, raining: false, won: false,
  showMap: false, showHelp: false, paused: false,
  dialogue: '', dialogueUntil: 0, prompt: '',
  npcs: NPCS.map((n, i) => {
    const home = landmarkById(n.home);
    return { ...n, x: home.x + 60, y: home.y + 40, hx: home.x + 60, hy: home.y + 40,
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

function blocked(x, y) {
  if (x < 36 || y < 36 || x > WORLD.w - 36 || y > WORLD.h - 36) return true;
  // River: cross at the Stone Bridge or wade the farm shallows.
  if (Math.abs(x - RIVER.x) < RIVER.halfWidth - 6) {
    const onBridge = Math.abs(y - RIVER.bridgeY) < RIVER.bridgeHalf;
    const inShallows = Math.abs(y - RIVER.shallowY) < RIVER.shallowHalf;
    if (!onBridge && !inShallows) return true;
    if (inShallows && state.riding) return true;
  }
  // Sea.
  if (y > 1195 && x < 740) return true;
  for (const [hx, hy, hw, hh] of HOUSES) {
    if (x > hx - 8 && x < hx + hw + 8 && y > hy + 6 && y < hy + hh + 8) return true;
  }
  return false;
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
    if (task.id === 'rescue') state.carryingCat = false;
    completeTask();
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
  const base = state.riding ? 430 : (run ? 275 : 185);
  state.speed = len > 0 ? (state.riding ? 58 : 0) : 0;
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
  // Shells.
  for (const shell of SHELLS) {
    if (!shell.taken && dist(state.player, shell) < 42) {
      shell.taken = true;
      state.shellsFound += 1;
      state.coins += 5;
      sfx.shell();
      say(`🐚 Tide shell ${state.shellsFound}/12! (+5 coins)`, 3);
    }
  }
  // Prompt.
  state.prompt = '';
  if (!state.won) {
    if (state.riding) state.prompt = 'E — park scooter';
    else if (state.objective && dist(state.player, state.objective) < 180) state.prompt = 'E — talk / finish here ★';
    else if (dist(state.player, state.scooter) < 95) state.prompt = 'E — ride the scooter 🛵';
    else if (nearestNpc()) state.prompt = `E — talk to ${nearestNpc().name}`;
  }
}

function camera() {
  return {
    x: Math.max(0, Math.min(WORLD.w - VIEW.w, state.player.x - VIEW.w / 2)),
    y: Math.max(0, Math.min(WORLD.h - VIEW.h, state.player.y - VIEW.h / 2)),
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
    opening() {
      state.player.x = 380; state.player.y = 1020; state.player.angle = -0.4; state.player.facing = 1;
      state.scooter = { x: 475, y: 1052, angle: 0.15 };
      say('Old Fen: "Morning, courier! Mara at Market Square has a parcel."', 99);
    },
    market() {
      state.taskStage = 'go-to'; state.coins = 30; state.shellsFound = 3;
      SHELLS.slice(0, 3).forEach((s) => { s.taken = true; });
      state.player.x = 760; state.player.y = 905; state.player.moving = true; state.player.angle = 0.2;
      state.scooter = { x: 580, y: 925, angle: -0.2 };
      say('Parcel in your satchel! Follow the gold route to Windmill Farm 📦', 99);
    },
    bridge() {
      state.taskIndex = 2; state.taskStage = 'go-to'; state.tasksDone = 2;
      state.coins = 85; state.shellsFound = 7;
      SHELLS.slice(0, 7).forEach((s) => { s.taken = true; });
      state.riding = true; state.speed = 58;
      state.player.x = 1250; state.player.y = 760; state.player.angle = 0.12; state.player.facing = 1;
      state.dusk = true;
      say('Bram: "Ships need that light tonight. Ride, courier, ride!"', 99);
    },
    win() {
      state.taskIndex = 2; state.tasksDone = 3; state.coins = 135; state.shellsFound = 9;
      SHELLS.slice(0, 9).forEach((s) => { s.taken = true; });
      state.beaconLit = true; state.dusk = true; state.won = true; state.winTime = '11:42';
      state.riding = true; state.speed = 0;
      state.player.x = 2010; state.player.y = 380; state.player.angle = -0.7;
      state.dialogue = '';
      state.showMap = true;
    },
  };
  if (poses[name]) poses[name]();
  state.time = 12.5;
  update(0);
  state.time = 12.5;
  if (name === 'bridge') state.speed = 58;
  frame();
}

function runTests() {
  const results = [];
  const check = (name, ok) => results.push(`${ok ? 'ok' : 'FAIL'} ${name}`);
  check('six landmarks', LANDMARKS.length === 6);
  check('three chained tasks', TASKS.length === 3 && TASKS[0].to === 'farm' && TASKS[2].to === 'lighthouse');
  check('twelve shells', SHELLS.length === 12);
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
  state.taskStage = 'go-to';
  state.player.x = 2050; state.player.y = 300; interact();
  check('beacon lit and won', state.won === true && state.beaconLit === true);
  check('coins paid', state.coins === 75);
  // Movement + vehicle.
  state.won = false;
  state.player.x = 700; state.player.y = 920; state.scooter = { x: 720, y: 920, angle: 0 };
  interact();
  check('scooter mounts', state.riding === true);
  keys.add('d'); update(0.5); keys.delete('d');
  check('scooter crosses ground fast', state.player.x > 880);
  interact();
  check('scooter parks', state.riding === false);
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
