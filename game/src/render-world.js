// TIDELIGHT VALE — illustrated world rendering: sea, river, roads, fields,
// houses, market stalls, windmill, shrine, lighthouse, people and scooter.
// Large shapes and saturated colour so every frame reads at a glance.
import { WORLD, LANDMARKS, ROADS, RIVER, HOUSES, STALLS, TREES, FLOWERS, SHELLS } from './world-data.js';

export function roundedPanel(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}
export function labelPlate(ctx, text, x, y, colour) {
  ctx.font = 'bold 17px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 22;
  roundedPanel(ctx, x - w / 2, y - 15, w, 30, 15, 'rgba(16,34,46,0.82)');
  ctx.strokeStyle = colour; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 15, w, 30, 15); ctx.stroke();
  ctx.fillStyle = '#fff7e6'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
}

function drawTerrain(ctx, cam, t, dusk) {
  const g = ctx.createLinearGradient(0, 0, 0, WORLD.h);
  g.addColorStop(0, dusk ? '#7a9a5b' : '#8fbf6f');
  g.addColorStop(0.55, dusk ? '#6d9455' : '#7db35f');
  g.addColorStop(1, dusk ? '#5d8550' : '#6da356');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, WORLD.w, WORLD.h);
  // Field patches east of the river, meadow west.
  const fields = [[1420, 180, 420, 260, '#a8c66c'], [1880, 560, 420, 300, '#d9b45b'],
    [1420, 1120, 500, 220, '#94bd63'], [120, 180, 460, 300, '#86b862'], [620, 1120, 420, 220, '#d9b45b']];
  for (const [x, y, w, h, c] of fields) {
    ctx.fillStyle = c; ctx.globalAlpha = 0.55;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 46); ctx.fill();
    ctx.globalAlpha = 0.25; ctx.strokeStyle = '#4c7238'; ctx.lineWidth = 3;
    for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(x + 14, y + (h / 6) * i); ctx.lineTo(x + w - 14, y + (h / 6) * i); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  // Sea along the south-west shore by Port Sable.
  const sea = ctx.createLinearGradient(0, 1160, 0, WORLD.h);
  sea.addColorStop(0, '#3d9db8'); sea.addColorStop(1, '#1d6f8e');
  ctx.fillStyle = sea;
  ctx.beginPath();
  ctx.moveTo(-40, 1210);
  ctx.bezierCurveTo(260, 1140, 480, 1260, 760, 1210);
  ctx.lineTo(760, WORLD.h + 40); ctx.lineTo(-40, WORLD.h + 40); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 4;
  for (let i = 0; i < 7; i++) {
    const y = 1235 + i * 24, off = Math.sin(t * 1.4 + i) * 14;
    ctx.beginPath(); ctx.moveTo(20 + off, y); ctx.quadraticCurveTo(180 + off, y - 9, 340 + off, y); ctx.stroke();
  }
  // Sandy shore.
  ctx.strokeStyle = '#eed9a3'; ctx.lineWidth = 20;
  ctx.beginPath(); ctx.moveTo(-40, 1204);
  ctx.bezierCurveTo(260, 1134, 480, 1254, 760, 1204); ctx.stroke();
}

function drawRiverAndBridge(ctx, t) {
  const { x, halfWidth, bridgeY, bridgeHalf } = RIVER;
  const g = ctx.createLinearGradient(x - halfWidth, 0, x + halfWidth, 0);
  g.addColorStop(0, '#2e86a8'); g.addColorStop(0.5, '#4fb3cf'); g.addColorStop(1, '#2e86a8');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - halfWidth, -40);
  ctx.bezierCurveTo(x - halfWidth - 50, 380, x - halfWidth + 40, 900, x - halfWidth - 20, WORLD.h + 40);
  ctx.lineTo(x + halfWidth + 30, WORLD.h + 40);
  ctx.bezierCurveTo(x + halfWidth - 30, 900, x + halfWidth + 50, 380, x + halfWidth, -40);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 3;
  for (let i = 0; i < 16; i++) {
    const y = 40 + i * 88, off = Math.sin(t * 2 + i * 1.7) * 18;
    ctx.beginPath(); ctx.moveTo(x - 44 + off, y); ctx.quadraticCurveTo(x + off, y - 8, x + 44 + off, y); ctx.stroke();
  }
  // Stone Bridge: arched deck, parapets, lamps.
  ctx.fillStyle = '#9a8f7d';
  ctx.beginPath(); ctx.roundRect(x - halfWidth - 70, bridgeY - bridgeHalf, (halfWidth + 70) * 2, bridgeHalf * 2, 18); ctx.fill();
  ctx.fillStyle = '#b8ab93';
  ctx.beginPath(); ctx.roundRect(x - halfWidth - 70, bridgeY - bridgeHalf + 16, (halfWidth + 70) * 2, bridgeHalf * 2 - 32, 12); ctx.fill();
  ctx.strokeStyle = '#7c7160'; ctx.lineWidth = 3;
  for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(x + i * 34, bridgeY - bridgeHalf + 18); ctx.lineTo(x + i * 34, bridgeY + bridgeHalf - 18); ctx.stroke(); }
  ctx.fillStyle = '#6e6353';
  ctx.fillRect(x - halfWidth - 70, bridgeY - bridgeHalf, (halfWidth + 70) * 2, 13);
  ctx.fillRect(x - halfWidth - 70, bridgeY + bridgeHalf - 13, (halfWidth + 70) * 2, 13);
  for (const dx of [-120, 0, 120]) for (const dy of [-bridgeHalf + 6, bridgeHalf - 6]) {
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x + dx, bridgeY + dy, 7, 0, 7); ctx.fill();
    ctx.strokeStyle = '#5b5142'; ctx.lineWidth = 2; ctx.stroke();
  }
}

function drawRoads(ctx) {
  for (const road of ROADS) {
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(road[0][0], road[0][1]);
    for (const [x, y] of road.slice(1)) ctx.lineTo(x, y);
    ctx.stroke();
    ctx.strokeStyle = '#e3c98f'; ctx.lineWidth = 24;
    ctx.beginPath(); ctx.moveTo(road[0][0], road[0][1]);
    for (const [x, y] of road.slice(1)) ctx.lineTo(x, y);
    ctx.stroke();
  }
}

function drawHouse(ctx, [x, y, w, h, roof]) {
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h + 8, w / 2, 12, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#fdf3dd'; ctx.fillRect(x, y + h * 0.32, w, h * 0.68);
  ctx.fillStyle = roof;
  ctx.beginPath(); ctx.moveTo(x - 10, y + h * 0.38); ctx.lineTo(x + w / 2, y - 16); ctx.lineTo(x + w + 10, y + h * 0.38); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6b4a2f'; ctx.fillRect(x + w / 2 - 11, y + h - 34, 22, 34);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(x + 14, y + h * 0.48, 18, 18); ctx.fillRect(x + w - 32, y + h * 0.48, 18, 18);
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 2;
  ctx.strokeRect(x + 14, y + h * 0.48, 18, 18); ctx.strokeRect(x + w - 32, y + h * 0.48, 18, 18);
}

function drawStall(ctx, [x, y, colour]) {
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(x - 42, y, 84, 34);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#fff7e6' : colour;
    ctx.beginPath();
    ctx.moveTo(x - 50 + i * 17, y + 4); ctx.lineTo(x - 42 + i * 17, y - 30); ctx.lineTo(x - 25 + i * 17, y - 30); ctx.lineTo(x - 33 + i * 17, y + 4);
    ctx.closePath(); ctx.fill();
  }
  const goods = ['#e4572e', '#f2b04e', '#8bc34a', '#c8553d', '#ffd166'];
  goods.forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x - 30 + i * 15, y + 16, 7, 0, 7); ctx.fill(); });
}

function drawLandmarkArt(ctx, t, state) {
  // Harbour: jetty + boats.
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(120, 1160, 300, 26);
  for (let i = 0; i < 8; i++) ctx.fillRect(132 + i * 38, 1180, 10, 34);
  for (const [bx, by, c] of [[210, 1250, '#c8553d'], [380, 1290, '#588b8b']]) {
    const bob = Math.sin(t * 1.6 + bx) * 4;
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.moveTo(bx - 52, by + bob); ctx.lineTo(bx + 52, by + bob); ctx.lineTo(bx + 34, by + 26 + bob); ctx.lineTo(bx - 34, by + 26 + bob); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(bx, by + bob); ctx.lineTo(bx, by - 58 + bob); ctx.stroke();
    ctx.fillStyle = '#fff7e6';
    ctx.beginPath(); ctx.moveTo(bx, by - 58 + bob); ctx.lineTo(bx + 40, by - 6 + bob); ctx.lineTo(bx, by - 6 + bob); ctx.closePath(); ctx.fill();
  }
  // Windmill Farm.
  const mx = 1620, my = 1020;
  ctx.fillStyle = '#fdf3dd';
  ctx.beginPath(); ctx.moveTo(mx - 34, my + 60); ctx.lineTo(mx - 18, my - 80); ctx.lineTo(mx + 18, my - 80); ctx.lineTo(mx + 34, my + 60); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c8553d';
  ctx.beginPath(); ctx.moveTo(mx - 26, my - 78); ctx.lineTo(mx, my - 118); ctx.lineTo(mx + 26, my - 78); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.translate(mx, my - 72); ctx.rotate(t * 0.7);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#fff7e6'; ctx.fillRect(6, -11, 74, 22);
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3; ctx.strokeRect(6, -11, 74, 22);
  }
  ctx.restore();
  ctx.fillStyle = '#6b4a2f'; ctx.fillRect(mx - 12, my + 22, 24, 38);
  // Pine Shrine: torii gate + lanterns.
  const sx = 900, sy = 330;
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(sx - 70, sy - 78, 140, 16); ctx.fillRect(sx - 52, sy - 44, 104, 11);
  ctx.fillRect(sx - 52, sy - 78, 15, 110); ctx.fillRect(sx + 37, sy - 78, 15, 110);
  for (const dx of [-105, 105]) {
    ctx.fillStyle = '#9a8f7d'; ctx.fillRect(sx + dx - 10, sy - 6, 20, 42);
    ctx.fillStyle = '#ffd166'; ctx.fillRect(sx + dx - 13, sy - 26, 26, 22);
  }
  if (state.catHere) drawCat(ctx, sx + 46, sy + 52, t);
  // Lighthouse on its hill, beam when lit or at dusk.
  const lx = 2050, ly = 300;
  ctx.fillStyle = '#7fae5f';
  ctx.beginPath(); ctx.ellipse(lx, ly + 130, 300, 120, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#8fbf6f';
  ctx.beginPath(); ctx.ellipse(lx, ly + 105, 230, 92, 0, 0, 7); ctx.fill();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#fff7e6' : '#c0392b';
    const wTop = 30 - i * 2, wBot = 34 - i * 2, yTop = ly - 128 + i * 42;
    ctx.beginPath();
    ctx.moveTo(lx - wBot, yTop + 42); ctx.lineTo(lx - wTop, yTop); ctx.lineTo(lx + wTop, yTop); ctx.lineTo(lx + wBot, yTop + 42);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#2b3a42'; ctx.fillRect(lx - 26, ly - 158, 52, 32);
  ctx.fillStyle = state.beaconLit ? '#ffe98a' : '#9fb6bd';
  ctx.fillRect(lx - 18, ly - 152, 36, 20);
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.moveTo(lx - 32, ly - 158); ctx.lineTo(lx, ly - 192); ctx.lineTo(lx + 32, ly - 158); ctx.closePath(); ctx.fill();
  if (state.beaconLit || state.dusk) {
    const a = Math.sin(t * 0.55) * 0.55 - 0.25;
    const grad = ctx.createRadialGradient(lx, ly - 142, 8, lx, ly - 142, 560);
    grad.addColorStop(0, 'rgba(255,233,138,0.75)'); grad.addColorStop(1, 'rgba(255,233,138,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(lx, ly - 142);
    ctx.lineTo(lx + Math.cos(a - 0.13) * 560, ly - 142 + Math.sin(a - 0.13) * 560);
    ctx.lineTo(lx + Math.cos(a + 0.13) * 560, ly - 142 + Math.sin(a + 0.13) * 560);
    ctx.closePath(); ctx.fill();
  }
}

export function drawCat(ctx, x, y, t) {
  const wag = Math.sin(t * 6) * 6;
  ctx.fillStyle = '#f2a65a';
  ctx.beginPath(); ctx.ellipse(x, y, 17, 11, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 16, y - 7, 10, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 9, y - 15); ctx.lineTo(x + 12, y - 24); ctx.lineTo(x + 16, y - 15); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 18, y - 15); ctx.lineTo(x + 22, y - 24); ctx.lineTo(x + 25, y - 14); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#f2a65a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 16, y - 2); ctx.quadraticCurveTo(x - 30, y - 14 + wag, x - 26, y - 26 + wag); ctx.stroke();
  ctx.fillStyle = '#2b3a42';
  ctx.beginPath(); ctx.arc(x + 19, y - 8, 1.8, 0, 7); ctx.fill();
}

export function drawPerson(ctx, x, y, colour, t, moving, facing, scarf) {
  const bob = moving ? Math.abs(Math.sin(t * 11)) * 5 : Math.sin(t * 2 + x) * 1.2;
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(x, y + 24, 17, 6, 0, 0, 7); ctx.fill();
  const swing = moving ? Math.sin(t * 11) * 9 : 0;
  ctx.strokeStyle = '#34495e'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 5, y + 8 - bob); ctx.lineTo(x - 6 + swing, y + 23); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 5, y + 8 - bob); ctx.lineTo(x + 6 - swing, y + 23); ctx.stroke();
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.roundRect(x - 13, y - 18 - bob, 26, 30, 10); ctx.fill();
  ctx.strokeStyle = colour; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x - 12, y - 10 - bob); ctx.lineTo(x - 18, y + 4 - bob + swing * 0.6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 12, y - 10 - bob); ctx.lineTo(x + 18, y + 4 - bob - swing * 0.6); ctx.stroke();
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(x, y - 30 - bob, 12, 0, 7); ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.beginPath(); ctx.arc(x, y - 34 - bob, 12, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 12, y - 36 - bob, 24, 5);
  if (scarf) {
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(x - 11, y - 20 - bob, 22, 7);
    const flutter = Math.sin(t * 7) * 4;
    ctx.beginPath();
    ctx.moveTo(x - facing * 8, y - 16 - bob);
    ctx.lineTo(x - facing * 30, y - 8 - bob + flutter);
    ctx.lineTo(x - facing * 28, y + 2 - bob + flutter);
    ctx.lineTo(x - facing * 8, y - 8 - bob);
    ctx.closePath(); ctx.fill();
  }
}

export function drawScooter(ctx, x, y, angle, t, riding) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(0, 14, 34, 8, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#2b3a42';
  ctx.beginPath(); ctx.arc(-24, 10, 11, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(26, 10, 11, 0, 7); ctx.fill();
  ctx.fillStyle = '#dfe6ea';
  ctx.beginPath(); ctx.arc(-24, 10, 4.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(26, 10, 4.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.roundRect(-30, -8, 48, 17, 8); ctx.fill();
  ctx.beginPath(); ctx.roundRect(14, -24, 13, 30, 6); ctx.fill();
  ctx.fillStyle = '#7a1f16'; ctx.fillRect(-26, -15, 30, 9);
  ctx.fillStyle = '#ffe98a'; ctx.beginPath(); ctx.arc(29, -18, 5.5, 0, 7); ctx.fill();
  ctx.strokeStyle = '#2b3a42'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(18, -24); ctx.lineTo(10, -34); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, -34); ctx.lineTo(18, -34); ctx.stroke();
  if (riding && Math.sin(t * 30) > 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.arc(-38, 6, 5, 0, 7); ctx.fill();
  }
  ctx.restore();
}

export function drawWorld(ctx, cam, state) {
  const t = state.time;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawTerrain(ctx, cam, t, state.dusk);
  drawRoads(ctx);
  drawRiverAndBridge(ctx, t);
  for (const f of FLOWERS) {
    if (f.x < cam.x - 20 || f.x > cam.x + 1300 || f.y < cam.y - 20 || f.y > cam.y + 500) continue;
    ctx.fillStyle = ['#ffd166', '#f6a5c0', '#ffffff'][Math.floor(f.r * 10) % 3];
    ctx.beginPath(); ctx.arc(f.x, f.y, 3.2 * f.r, 0, 7); ctx.fill();
  }
  for (const shell of SHELLS) {
    if (shell.taken) continue;
    const pulse = 1 + Math.sin(t * 4 + shell.id) * 0.18;
    ctx.fillStyle = '#fff3f8';
    ctx.beginPath(); ctx.arc(shell.x, shell.y, 10 * pulse, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#e88bb0'; ctx.lineWidth = 2.5;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(shell.x, shell.y); ctx.lineTo(shell.x + i * 5, shell.y - 9 * pulse); ctx.stroke(); }
  }
  drawLandmarkArt(ctx, t, state);
  for (const house of HOUSES) drawHouse(ctx, house);
  for (const stall of STALLS) drawStall(ctx, stall);
  const sortedTrees = TREES.filter((tr) => tr.x > cam.x - 60 && tr.x < cam.x + 1340 && tr.y > cam.y - 90 && tr.y < cam.y + 560);
  for (const tr of sortedTrees) {
    ctx.fillStyle = '#6b4a2f'; ctx.fillRect(tr.x - 4, tr.y, 8, 22 * tr.r);
    ctx.fillStyle = tr.r > 1.15 ? '#3f7a44' : '#4c8a4f';
    ctx.beginPath(); ctx.arc(tr.x, tr.y - 16 * tr.r, 24 * tr.r, 0, 7); ctx.fill();
    ctx.fillStyle = '#5da05f';
    ctx.beginPath(); ctx.arc(tr.x - 9 * tr.r, tr.y - 26 * tr.r, 15 * tr.r, 0, 7); ctx.fill();
  }
  // Objective beacon: a pillar of light the eye can follow across the vale.
  if (state.objective && !state.won) {
    const { x, y } = state.objective;
    const grad = ctx.createLinearGradient(0, y - 260, 0, y);
    grad.addColorStop(0, 'rgba(255,209,102,0)');
    grad.addColorStop(1, 'rgba(255,209,102,0.55)');
    ctx.fillStyle = grad;
    ctx.fillRect(x - 15, y - 260, 30, 260);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
    const rr = 34 + Math.sin(t * 4) * 7;
    ctx.beginPath(); ctx.ellipse(x, y + 16, rr, rr * 0.36, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 30px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('★', x, y - 96 + Math.sin(t * 3) * 7);
  }
  for (const npc of state.npcs) {
    drawPerson(ctx, npc.x, npc.y, npc.colour, t + npc.phase, npc.moving, npc.facing, false);
    ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(16,34,46,0.75)';
    const w = ctx.measureText(npc.name).width + 14;
    ctx.beginPath(); ctx.roundRect(npc.x - w / 2, npc.y - 72, w, 21, 10); ctx.fill();
    ctx.fillStyle = '#fff7e6'; ctx.fillText(npc.name, npc.x, npc.y - 57);
  }
  if (!state.riding) drawScooter(ctx, state.scooter.x, state.scooter.y, state.scooter.angle, t, false);
  if (state.riding) {
    drawScooter(ctx, state.player.x, state.player.y + 8, state.player.angle, t, true);
    drawPerson(ctx, state.player.x, state.player.y - 14, '#1d7a8c', t, false, state.player.facing, true);
    if (state.carryingCat) drawCat(ctx, state.player.x - 30, state.player.y - 26, t);
  } else {
    drawPerson(ctx, state.player.x, state.player.y, '#1d7a8c', t, state.player.moving, state.player.facing, true);
    if (state.carryingCat) drawCat(ctx, state.player.x + 24, state.player.y - 6, t);
  }
  for (const lm of LANDMARKS) {
    if (lm.x < cam.x - 160 || lm.x > cam.x + 1440 || lm.y < cam.y - 120 || lm.y > cam.y + 620) continue;
    labelPlate(ctx, `${lm.icon} ${lm.name}`, lm.x, lm.y - 116, lm.colour);
  }
  ctx.restore();
  if (state.dusk) {
    const g = ctx.createLinearGradient(0, 0, 0, 480);
    g.addColorStop(0, 'rgba(38,32,84,0.34)');
    g.addColorStop(0.6, 'rgba(214,110,64,0.20)');
    g.addColorStop(1, 'rgba(38,32,84,0.26)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 480);
  }
  if (state.raining) {
    ctx.strokeStyle = 'rgba(190,225,245,0.65)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = 0; i < 90; i++) {
      const x = ((i * 173 + t * 620) % 1320) - 20;
      const y = ((i * 97 + t * 880) % 520) - 20;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 20); ctx.stroke();
    }
  }
}
