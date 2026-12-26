// TIDELIGHT VALE — illustrated world rendering: five biomes (pine forest
// NW, market town centre, golden fields E, rocky lighthouse hill NE, sandy
// coast S), sea and river, landmarks, waystone beacons, people, scooter
// and sailboat. Large shapes and saturated colour so frames read at once.
import { WORLD, VIEW, LANDMARKS, ROADS, RIVER, HOUSES, STALLS, TREES, FLOWERS, SHELLS,
  PINES, ROCKS, HAY, WAYSTONES, shoreY } from './world-data.js';

export function roundedPanel(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}
// Keep a world label plate fully inside the camera view, with a clear
// margin from both edges: labels at the frame edge slide inward
// instead of clipping or touching the border.
export function clampLabelX(x, w, camX) {
  return Math.max(camX + w / 2 + 18, Math.min(camX + VIEW.w - w / 2 - 18, x));
}
export function labelPlate(ctx, text, x, y, colour, cam) {
  ctx.font = 'bold 17px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 22;
  if (cam) {
    x = clampLabelX(x, w, cam.x);
    y = Math.max(cam.y + 20, Math.min(cam.y + VIEW.h - 20, y));
  }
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
  // Biome ground: dark pinewood NW, rocky hill NE, market plaza centre.
  ctx.fillStyle = dusk ? '#4c7247' : '#5d8f52';
  ctx.beginPath(); ctx.ellipse(520, 300, 560, 300, 0, 0, 7); ctx.fill();
  ctx.fillStyle = dusk ? '#7d8578' : '#98a08d';
  ctx.beginPath(); ctx.ellipse(2080, 330, 400, 300, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#a9b39a';
  ctx.beginPath(); ctx.ellipse(2080, 300, 300, 215, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#d8c49a';
  ctx.beginPath(); ctx.ellipse(760, 885, 265, 165, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(138,90,51,0.5)'; ctx.lineWidth = 4;
  for (const rr of [90, 160, 230]) {
    ctx.beginPath(); ctx.ellipse(760, 885, rr, rr * 0.62, 0, 0, 7); ctx.stroke();
  }
  // Golden crop stripes in the eastern fields.
  ctx.strokeStyle = 'rgba(154,116,20,0.55)'; ctx.lineWidth = 7;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath(); ctx.moveTo(1900 + i * 46, 575); ctx.lineTo(1860 + i * 46, 845); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1460 + i * 52, 1135); ctx.lineTo(1440 + i * 52, 1325); ctx.stroke();
  }
  // Sea: harbour bay by Port Sable, then the sandy south coast. The
  // waterline is shoreY() from world-data — the same line the sailboat
  // and walker collision use.
  const sea = ctx.createLinearGradient(0, 1150, 0, WORLD.h);
  sea.addColorStop(0, '#3d9db8'); sea.addColorStop(1, '#1d6f8e');
  ctx.fillStyle = sea;
  ctx.beginPath();
  ctx.moveTo(-40, shoreY(0));
  for (let x = 0; x <= WORLD.w; x += 60) ctx.lineTo(x, shoreY(x));
  ctx.lineTo(WORLD.w + 40, WORLD.h + 40); ctx.lineTo(-40, WORLD.h + 40);
  ctx.closePath(); ctx.fill();
  // Sandy shore band along the waterline.
  ctx.strokeStyle = '#eed9a3'; ctx.lineWidth = 26; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-40, shoreY(0) - 8);
  for (let x = 0; x <= WORLD.w; x += 60) ctx.lineTo(x, shoreY(x) - 8);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4;
  for (let i = 0; i < 12; i++) {
    const x = 40 + i * 200, y = shoreY(x) + 42 + (i % 3) * 30;
    const off = Math.sin(t * 1.4 + i) * 14;
    if (y > WORLD.h - 24) continue;
    ctx.beginPath(); ctx.moveTo(x + off, y); ctx.quadraticCurveTo(x + 80 + off, y - 9, x + 160 + off, y); ctx.stroke();
  }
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
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath(); ctx.ellipse(x + 4, y + 38, 50, 10, 0, 0, 7); ctx.fill();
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
  for (const [bx, by, c] of [[130, 1330, '#588b8b'], [725, 1345, '#7d5ba6']]) {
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
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(lx + 8, ly + 92, 52, 13, 0, 0, 7); ctx.fill();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#fff7e6' : '#c0392b';
    const wTop = 25 - i * 1.6, wBot = 29 - i * 1.6, yTop = ly - 128 + i * 42;
    ctx.beginPath();
    ctx.moveTo(lx - wBot, yTop + 42); ctx.lineTo(lx - wTop, yTop); ctx.lineTo(lx + wTop, yTop); ctx.lineTo(lx + wBot, yTop + 42);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#2b3a42'; ctx.fillRect(lx - 26, ly - 158, 52, 32);
  ctx.fillStyle = state.beaconLit ? '#ffe98a' : '#9fb6bd';
  ctx.fillRect(lx - 18, ly - 152, 36, 20);
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.moveTo(lx - 27, ly - 158); ctx.lineTo(lx, ly - 192); ctx.lineTo(lx + 27, ly - 158); ctx.closePath(); ctx.fill();
  if (state.beaconLit || state.dusk) {
    const a = t * 0.3; // the beam sweeps the whole vale
    const grad = ctx.createRadialGradient(lx, ly - 142, 8, lx, ly - 142, 780);
    grad.addColorStop(0, 'rgba(255,238,160,0.98)');
    grad.addColorStop(0.5, 'rgba(255,224,120,0.72)');
    grad.addColorStop(1, 'rgba(255,233,138,0.06)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(lx, ly - 142);
    ctx.lineTo(lx + Math.cos(a - 0.19) * 780, ly - 142 + Math.sin(a - 0.19) * 780);
    ctx.lineTo(lx + Math.cos(a + 0.19) * 780, ly - 142 + Math.sin(a + 0.19) * 780);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,246,190,0.65)';
    ctx.beginPath(); ctx.moveTo(lx, ly - 142);
    ctx.lineTo(lx + Math.cos(a - 0.08) * 780, ly - 142 + Math.sin(a - 0.08) * 780);
    ctx.lineTo(lx + Math.cos(a + 0.08) * 780, ly - 142 + Math.sin(a + 0.08) * 780);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,243,176,0.85)';
    ctx.beginPath(); ctx.arc(lx, ly - 142, 17, 0, 7); ctx.fill();
  }
}

export function drawCat(ctx, x, y, t, scale = 1, shadow = true) {
  const wag = Math.sin(t * 6) * 6;
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.translate(-x, -y);
  if (shadow) {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.ellipse(x + 2, y + 13, 22, 6, 0, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#f2a65a';
  ctx.beginPath(); ctx.ellipse(x, y, 17, 11, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 16, y - 7, 10, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 9, y - 15); ctx.lineTo(x + 12, y - 24); ctx.lineTo(x + 16, y - 15); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 18, y - 15); ctx.lineTo(x + 22, y - 24); ctx.lineTo(x + 25, y - 14); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#f2a65a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 16, y - 2); ctx.quadraticCurveTo(x - 30, y - 14 + wag, x - 26, y - 26 + wag); ctx.stroke();
  ctx.fillStyle = '#2b3a42';
  ctx.beginPath(); ctx.arc(x + 19, y - 8, 1.8, 0, 7); ctx.fill();
  // Cream chest + tail stripes so Miso reads at screenshot size.
  ctx.fillStyle = '#fff3e0';
  ctx.beginPath(); ctx.ellipse(x + 10, y + 3, 8, 6, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#c96f2e'; ctx.lineWidth = 3;
  for (const dx of [-8, 0, 7]) {
    ctx.beginPath(); ctx.moveTo(x + dx, y - 9); ctx.lineTo(x + dx + 2, y + 4); ctx.stroke();
  }
  ctx.restore();
}

export function drawPerson(ctx, x, y, colour, t, moving, facing, scarf, armsUp = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1.32, 1.32); ctx.translate(-x, -y);
  const bob = moving ? Math.abs(Math.sin(t * 11)) * 5 : Math.sin(t * 2 + x) * 1.2;
  if (!armsUp) { // airborne courier: the glider's ground shadow does this
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.ellipse(x + 3, y + 25, 19, 6.5, 0, 0, 7); ctx.fill();
  }
  const swing = moving ? Math.sin(t * 11) * 9 : 0;
  ctx.strokeStyle = '#34495e'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 5, y + 8 - bob); ctx.lineTo(x - 6 + swing, y + 23); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 5, y + 8 - bob); ctx.lineTo(x + 6 - swing, y + 23); ctx.stroke();
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.roundRect(x - 13, y - 18 - bob, 26, 30, 10); ctx.fill();
  ctx.strokeStyle = colour; ctx.lineWidth = 7;
  if (armsUp) {
    // Hanging from the glider bar: both arms reach up to the harness.
    ctx.beginPath(); ctx.moveTo(x - 12, y - 12 - bob); ctx.lineTo(x - 17, y - 34 - bob); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 12, y - 12 - bob); ctx.lineTo(x + 17, y - 34 - bob); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(x - 12, y - 10 - bob); ctx.lineTo(x - 18, y + 4 - bob + swing * 0.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 12, y - 10 - bob); ctx.lineTo(x + 18, y + 4 - bob - swing * 0.6); ctx.stroke();
  }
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
  ctx.restore();
}

export function drawScooter(ctx, x, y, angle, t, riding) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(1.3, 1.3);
  // Contact shadow under both wheels: the scooter sits on the ground.
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath(); ctx.ellipse(2, 20, 40, 8, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(-24, 20, 15, 5, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(26, 20, 15, 5, 0, 0, 7); ctx.fill();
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


// Seated rider: bent legs to the footboard, arms forward to the bars —
// never standing through the scooter.
export function drawRider(ctx, x, y, colour, t, facing, scarf) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1.32, 1.32); ctx.translate(-x, -y);
  const bob = Math.sin(t * 9) * 0.8;
  ctx.strokeStyle = '#34495e'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const dy of [0, 5]) {
    ctx.beginPath();
    ctx.moveTo(x - 3, y + 4 + dy - bob);
    ctx.lineTo(x + facing * 17, y + 12 + dy - bob);
    ctx.lineTo(x + facing * 15, y + 27 + dy - bob);
    ctx.stroke();
  }
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.roundRect(x - 13, y - 20 - bob, 26, 30, 10); ctx.fill();
  ctx.strokeStyle = colour; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + facing * 8, y - 12 - bob);
  ctx.lineTo(x + facing * 27, y - 4 - bob); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - facing * 8, y - 10 - bob);
  ctx.lineTo(x + facing * 22, y + 1 - bob); ctx.stroke();
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(x, y - 32 - bob, 12, 0, 7); ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.beginPath(); ctx.arc(x, y - 36 - bob, 12, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 12, y - 38 - bob, 24, 5);
  if (scarf) {
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(x - 11, y - 22 - bob, 22, 7);
    const flutter = Math.sin(t * 8) * 4;
    ctx.beginPath();
    ctx.moveTo(x - facing * 8, y - 18 - bob);
    ctx.lineTo(x - facing * 34, y - 10 - bob + flutter);
    ctx.lineTo(x - facing * 32, y - bob + flutter);
    ctx.lineTo(x - facing * 8, y - 10 - bob);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// Thermal glider: a broad striped wing the courier hangs beneath. Parked
// on the shrine hill until launched; in flight it lifts well clear of
// the ground and its big soft shadow runs on the ground far below, so
// a frame reads as flying, never standing on the deck.
export const GLIDER_LIFT = 86;
export function drawGlider(ctx, x, y, angle, t, flying) {
  const lift = flying ? GLIDER_LIFT + Math.sin(t * 2.2) * 4 : 0;
  // Ground shadow: offset down-sun, wing-shaped, unmistakably below.
  ctx.fillStyle = flying ? 'rgba(0,0,0,0.36)' : 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(x + (flying ? 96 : 0), y + (flying ? 86 : 18), flying ? 118 : 78, flying ? 15 : 11, 0, 0, 7);
  ctx.fill();
  if (flying) {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath(); ctx.ellipse(x + 96, y + 86, 144, 20, 0, 0, 7); ctx.fill();
  }
  ctx.save(); ctx.translate(x, y - lift); ctx.rotate(flying ? angle * 0.35 : angle);
  const sway = flying ? Math.sin(t * 2.2) * 6 : 0;
  const stripes = ['#e4572e', '#f2b04e', '#fff7e6', '#588b8b', '#fff7e6', '#f2b04e', '#e4572e'];
  stripes.forEach((c, i) => {
    const x0 = -140 + i * 40;
    const edge = 14 + Math.abs(i - 3) * 7 + sway * (i - 3) / 3;
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x0, edge);
    ctx.quadraticCurveTo(x0 + 20, -64 + Math.abs(i - 3) * 5, x0 + 40, edge);
    ctx.quadraticCurveTo(x0 + 20, 2, x0, edge);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,61,36,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  });
  ctx.strokeStyle = '#5a3d24'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-140, 34); ctx.quadraticCurveTo(0, -72, 140, 34); ctx.stroke();
  // Harness lines converge to the bar the courier hangs from.
  ctx.lineWidth = 3;
  for (const dx of [-96, -48, 48, 96]) {
    ctx.beginPath(); ctx.moveTo(dx, -4 + Math.abs(dx) * 0.22); ctx.lineTo(0, 58); ctx.stroke();
  }
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath(); ctx.roundRect(-22, 54, 44, 10, 5); ctx.fill();
  ctx.restore();
}

// The player's sailboat: big white sail, red hull, courier at the tiller
// when sailing. Parked at the Port Sable jetty until boarded with E.
export function drawBoat(ctx, x, y, angle, t, sailing) {
  const bob = Math.sin(t * 1.8 + x * 0.01) * 3.5;
  ctx.save(); ctx.translate(x, y + bob); ctx.rotate(angle);
  ctx.fillStyle = 'rgba(10,50,70,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 26, 66, 13, 0, 0, 7); ctx.fill();
  if (sailing) {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const dy of [-12, 10]) {
      ctx.beginPath(); ctx.moveTo(-58, 18 + dy * 0.4);
      ctx.quadraticCurveTo(-105, 22 + dy, -150, 16 + dy * 1.6); ctx.stroke();
    }
  }
  ctx.fillStyle = '#b03a2a';
  ctx.beginPath();
  ctx.moveTo(-62, 2); ctx.lineTo(66, 2); ctx.lineTo(44, 30); ctx.lineTo(-42, 30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(-62, -6, 128, 10);
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(2, -4); ctx.lineTo(2, -104); ctx.stroke();
  const billow = sailing ? 16 : 6;
  ctx.fillStyle = '#fff7e6';
  ctx.beginPath();
  ctx.moveTo(6, -102);
  ctx.quadraticCurveTo(52 + billow, -58, 8, -12);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#d8c49a'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#f2b04e';
  ctx.beginPath();
  ctx.moveTo(-2, -96);
  ctx.quadraticCurveTo(-38 - billow * 0.6, -56, -4, -14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.moveTo(2, -104); ctx.lineTo(30, -97); ctx.lineTo(2, -90); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// District waystone beacons: grey stone, dark crystal until lit, then a
// gold flame and light pillar visible across the district.
export function drawWaystones(ctx, cam, state) {
  const t = state.time;
  for (const ws of WAYSTONES) {
    if (ws.x < cam.x - 90 || ws.x > cam.x + 1370 || ws.y < cam.y - 160 || ws.y > cam.y + 600) continue;
    const lit = state.litWaystones.includes(ws.id);
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath(); ctx.ellipse(ws.x, ws.y + 26, 30, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#8d8578';
    ctx.beginPath();
    ctx.moveTo(ws.x - 20, ws.y + 26); ctx.lineTo(ws.x - 13, ws.y - 44);
    ctx.lineTo(ws.x + 13, ws.y - 44); ctx.lineTo(ws.x + 20, ws.y + 26);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6e675c'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = lit ? '#ffe98a' : '#4a5a63';
    ctx.beginPath();
    ctx.moveTo(ws.x, ws.y - 78); ctx.lineTo(ws.x + 13, ws.y - 52);
    ctx.lineTo(ws.x, ws.y - 34); ctx.lineTo(ws.x - 13, ws.y - 52);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = ws.colour; ctx.lineWidth = 3; ctx.stroke();
    if (lit) {
      const grad = ctx.createLinearGradient(0, ws.y - 190, 0, ws.y - 50);
      grad.addColorStop(0, 'rgba(255,209,102,0)');
      grad.addColorStop(1, 'rgba(255,209,102,0.5)');
      ctx.fillStyle = grad; ctx.fillRect(ws.x - 9, ws.y - 190, 18, 140);
      const fl = Math.sin(t * 9 + ws.x) * 3;
      ctx.fillStyle = '#ffb703';
      ctx.beginPath(); ctx.ellipse(ws.x, ws.y - 88 + fl * 0.4, 8, 15 + fl, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath(); ctx.ellipse(ws.x, ws.y - 84, 4, 8, 0, 0, 7); ctx.fill();
    }
  }
}

// Waystone name plates, drawn in the final label pass so trees and
// rooftops never cover them; clamped fully inside the frame.
export function drawWaystoneLabels(ctx, cam, state) {
  ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'center';
  for (const ws of WAYSTONES) {
    if (ws.x < cam.x - 40 || ws.x > cam.x + VIEW.w + 40
      || ws.y < cam.y - 60 || ws.y > cam.y + VIEW.h - 6) continue;
    const lit = state.litWaystones.includes(ws.id);
    const label = lit ? `◆ ${ws.name} · lit` : `◆ ${ws.name}`;
    const w = ctx.measureText(label).width + 16;
    const lx = clampLabelX(ws.x, w, cam.x);
    const ly = Math.max(cam.y + 8, Math.min(cam.y + VIEW.h - 28, ws.y + 34));
    ctx.fillStyle = 'rgba(16,34,46,0.82)';
    ctx.beginPath(); ctx.roundRect(lx - w / 2, ly, w, 22, 11); ctx.fill();
    ctx.fillStyle = lit ? '#ffd166' : '#fff7e6';
    ctx.fillText(label, lx, ly + 15);
  }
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
  // Biome scatter: hay bales E, rocks NE, pines NW.
  for (const hb of HAY) {
    if (hb.x < cam.x - 40 || hb.x > cam.x + 1320 || hb.y < cam.y - 40 || hb.y > cam.y + 520) continue;
    ctx.fillStyle = '#e3b94e';
    ctx.beginPath(); ctx.arc(hb.x, hb.y, 17 * hb.r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#b98a1f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(hb.x, hb.y, 10 * hb.r, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(hb.x, hb.y, 4.5 * hb.r, 0, 7); ctx.stroke();
  }
  for (const rk of ROCKS) {
    if (rk.x < cam.x - 40 || rk.x > cam.x + 1320 || rk.y < cam.y - 40 || rk.y > cam.y + 520) continue;
    ctx.fillStyle = '#7d8578';
    ctx.beginPath();
    ctx.moveTo(rk.x - 20 * rk.r, rk.y + 10 * rk.r);
    ctx.lineTo(rk.x - 8 * rk.r, rk.y - 16 * rk.r);
    ctx.lineTo(rk.x + 12 * rk.r, rk.y - 12 * rk.r);
    ctx.lineTo(rk.x + 21 * rk.r, rk.y + 10 * rk.r);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#98a08d';
    ctx.beginPath();
    ctx.moveTo(rk.x - 8 * rk.r, rk.y - 16 * rk.r);
    ctx.lineTo(rk.x + 12 * rk.r, rk.y - 12 * rk.r);
    ctx.lineTo(rk.x + 2 * rk.r, rk.y + 6 * rk.r);
    ctx.closePath(); ctx.fill();
  }
  drawLandmarkArt(ctx, t, state);
  drawWaystones(ctx, cam, state);
  for (const house of HOUSES) drawHouse(ctx, house);
  for (const stall of STALLS) drawStall(ctx, stall);
  for (const pn of PINES) {
    if (pn.x < cam.x - 60 || pn.x > cam.x + 1340 || pn.y < cam.y - 110 || pn.y > cam.y + 570) continue;
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath(); ctx.ellipse(pn.x + 8, pn.y + 24 * pn.r, 26 * pn.r, 7 * pn.r, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#5a3d24'; ctx.fillRect(pn.x - 4, pn.y + 6, 8, 20 * pn.r);
    for (let tier = 0; tier < 3; tier++) {
      const wTier = (34 - tier * 8) * pn.r, yTier = pn.y + 10 - tier * 24 * pn.r;
      ctx.fillStyle = ['#2e5d3a', '#35704a', '#3f8557'][tier];
      ctx.beginPath();
      ctx.moveTo(pn.x - wTier, yTier);
      ctx.lineTo(pn.x, yTier - 42 * pn.r);
      ctx.lineTo(pn.x + wTier, yTier);
      ctx.closePath(); ctx.fill();
    }
  }
  const sortedTrees = TREES.filter((tr) => tr.x > cam.x - 60 && tr.x < cam.x + 1340 && tr.y > cam.y - 90 && tr.y < cam.y + 560);
  for (const tr of sortedTrees) {
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath(); ctx.ellipse(tr.x + 9, tr.y + 22 * tr.r, 26 * tr.r, 7 * tr.r, 0, 0, 7); ctx.fill();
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
    if (npc.x < cam.x - 50 || npc.x > cam.x + VIEW.w + 50
      || npc.y < cam.y - 30 || npc.y > cam.y + VIEW.h + 30) continue;
    drawPerson(ctx, npc.x, npc.y, npc.colour, t + npc.phase, npc.moving, npc.facing, false);
    // No name plate where the minimap HUD sits — it would only hide.
    if (npc.x - cam.x > 925 && npc.y - 80 - cam.y < 228) continue;
    ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(16,34,46,0.75)';
    const w = ctx.measureText(npc.name).width + 14;
    const lx = clampLabelX(npc.x, w, cam.x);
    ctx.beginPath(); ctx.roundRect(lx - w / 2, npc.y - 80, w, 21, 10); ctx.fill();
    ctx.fillStyle = '#fff7e6'; ctx.fillText(npc.name, lx, npc.y - 65);
  }
  if (!state.riding) drawScooter(ctx, state.scooter.x, state.scooter.y, state.scooter.angle, t, false);
  if (!state.sailing) drawBoat(ctx, state.boat.x, state.boat.y, state.boat.angle, t, false);
  if (!state.gliding) drawGlider(ctx, state.glider.x, state.glider.y, state.glider.angle, t, false);
  if (state.gliding) {
    // Wing high, courier hanging beneath it on the harness bar, ground
    // shadow far below on the deck/river — flying, not standing.
    drawGlider(ctx, state.player.x, state.player.y, state.player.angle, t, true);
    const hangY = state.player.y - GLIDER_LIFT + 92;
    drawPerson(ctx, state.player.x, hangY, '#1d7a8c', t, false, state.player.facing, true, true);
    if (state.carryingCat) drawCat(ctx, state.player.x + 44, hangY + 18, t, 1.15, false);
    else if (state.companion) {
      // Miso rides in the harness pouch beside the courier.
      ctx.fillStyle = '#7d5ba6';
      ctx.beginPath(); ctx.roundRect(state.player.x + 34, hangY + 6, 52, 30, 12); ctx.fill();
      ctx.strokeStyle = '#5a3d24'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(state.player.x + 48, hangY + 8); ctx.lineTo(state.player.x + 8, hangY - 34); ctx.stroke();
      drawCat(ctx, state.player.x + 60, hangY + 8, t, 1.25, false);
    }
  } else if (state.sailing) {
    drawBoat(ctx, state.player.x, state.player.y, state.player.angle, t, true);
    drawPerson(ctx, state.player.x - Math.cos(state.player.angle) * 26,
      state.player.y - 18 - Math.sin(state.player.angle) * 10, '#1d7a8c', t, false, state.player.facing, true);
    if (state.carryingCat) drawCat(ctx, state.player.x + 34, state.player.y - 22, t, 1.15, false);
    else if (state.companion) drawCat(ctx, state.cat.x, state.cat.y, t, 1.25, false);
  } else if (state.riding) {
    drawScooter(ctx, state.player.x, state.player.y + 8, state.player.angle, t, true);
    drawRider(ctx, state.player.x - 4, state.player.y - 12, '#1d7a8c', t, state.player.facing, true);
    if (state.carryingCat) drawCat(ctx, state.player.x - 30, state.player.y - 26, t, 1.15, false);
    else if (state.companion) drawCat(ctx, state.cat.x, state.cat.y, t, 1.35);
  } else {
    drawPerson(ctx, state.player.x, state.player.y, '#1d7a8c', t, state.player.moving, state.player.facing, true);
    if (state.carryingCat) drawCat(ctx, state.player.x + 24, state.player.y - 6, t, 1.15);
    else if (state.companion) drawCat(ctx, state.cat.x, state.cat.y, t, 1.35);
  }
  // Miso's name plate, so the companion reads at a glance.
  if (state.companion && !state.carryingCat) {
    const cx = state.gliding ? state.player.x + 60 : state.cat.x;
    const cy = state.gliding ? state.player.y - GLIDER_LIFT + 92 + 8 : state.cat.y;
    if (cx > cam.x + 30 && cx < cam.x + VIEW.w - 30 && cy > cam.y + 44 && cy < cam.y + VIEW.h - 10) {
      ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'center';
      const label = '🐱 Miso';
      const w = ctx.measureText(label).width + 16;
      const lx = clampLabelX(cx, w, cam.x);
      ctx.fillStyle = 'rgba(16,34,46,0.82)';
      ctx.beginPath(); ctx.roundRect(lx - w / 2, cy - 52, w, 22, 11); ctx.fill();
      ctx.fillStyle = '#ffd9a8'; ctx.fillText(label, lx, cy - 37);
    }
  }
  drawWaystoneLabels(ctx, cam, state);
  for (const lm of LANDMARKS) {
    const lx = lm.x + (lm.wx || 0), ly = lm.y - 116 + (lm.wy || 0);
    if (lx < cam.x - 130 || lx > cam.x + VIEW.w + 130
      || ly < cam.y + 10 || ly > cam.y + VIEW.h - 12) continue;
    labelPlate(ctx, `${lm.icon} ${lm.name}`, lx, ly, lm.colour, cam);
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
