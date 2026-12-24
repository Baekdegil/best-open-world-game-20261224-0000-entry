// TIDELIGHT VALE — HUD: task banner, minimap with live route, full map,
// dialogue, help and the win panel. The map is drawn from world-data, so
// it always matches the world the player crosses.
import { WORLD, LANDMARKS, ROADS, RIVER } from './world-data.js';
import { roundedPanel } from './render-world.js';

function drawMapShape(ctx, x, y, w, h, state, big) {
  const sx = (wx) => x + (wx / WORLD.w) * w;
  const sy = (wy) => y + (wy / WORLD.h) * h;
  roundedPanel(ctx, x - 6, y - 6, w + 12, h + 12, 14, 'rgba(13,30,42,0.88)');
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 9); ctx.clip();
  ctx.fillStyle = '#79ad5c'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#2e86a8';
  ctx.beginPath();
  ctx.moveTo(x, sy(1210)); ctx.bezierCurveTo(sx(260), sy(1140), sx(480), sy(1260), sx(760), sy(1210));
  ctx.lineTo(sx(760), y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4fb3cf'; ctx.lineWidth = Math.max(5, w * 0.035); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(sx(RIVER.x), y); ctx.lineTo(sx(RIVER.x), y + h); ctx.stroke();
  ctx.strokeStyle = '#e3c98f'; ctx.lineWidth = Math.max(2.5, w * 0.011);
  for (const road of ROADS) {
    ctx.beginPath(); ctx.moveTo(sx(road[0][0]), sy(road[0][1]));
    for (const [rx, ry] of road.slice(1)) ctx.lineTo(sx(rx), sy(ry));
    ctx.stroke();
  }
  // Route: dashed gold line from the player to the objective.
  if (state.objective && !state.won) {
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = big ? 5 : 3.5;
    ctx.setLineDash([9, 7]); ctx.lineDashOffset = -state.time * 26;
    ctx.beginPath();
    ctx.moveTo(sx(state.player.x), sy(state.player.y));
    const mx = (state.player.x + state.objective.x) / 2;
    ctx.quadraticCurveTo(sx(mx), sy(Math.min(state.player.y, state.objective.y) - 130),
      sx(state.objective.x), sy(state.objective.y));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffd166';
    ctx.font = `bold ${big ? 30 : 20}px system-ui, sans-serif`; ctx.textAlign = 'center';
    ctx.fillText('★', sx(state.objective.x), sy(state.objective.y) - 8);
  }
  for (const lm of LANDMARKS) {
    ctx.fillStyle = lm.colour;
    ctx.beginPath(); ctx.arc(sx(lm.x), sy(lm.y), big ? 10 : 6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#10222e'; ctx.lineWidth = 2; ctx.stroke();
    if (big) {
      ctx.font = 'bold 19px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#10222e';
      ctx.fillText(`${lm.icon} ${lm.name}`, sx(lm.x), sy(lm.y) - 16);
    }
  }
  // Player arrow.
  ctx.save();
  ctx.translate(sx(state.player.x), sy(state.player.y));
  ctx.rotate(state.player.angle);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(big ? 15 : 10, 0); ctx.lineTo(-8, -7); ctx.lineTo(-8, 7); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#10222e'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,247,230,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 9); ctx.stroke();
}

export function drawHud(ctx, state) {
  const task = state.task;
  // Title + task banner, top-left.
  roundedPanel(ctx, 16, 14, 560, 96, 16, 'rgba(13,30,42,0.86)');
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(16, 14, 560, 96, 16); ctx.stroke();
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffd166';
  ctx.font = '900 27px system-ui, sans-serif';
  ctx.fillText('TIDELIGHT VALE', 34, 47);
  ctx.fillStyle = '#fff7e6';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText(state.won ? '★ THE BEACON BURNS — VALE SAVED' : task.title, 34, 74);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#cfe3ec';
  ctx.fillText(state.won ? 'Every ship is safe. Free-roam the vale!' : task.brief, 34, 97);
  // Progress pills under the banner.
  const pills = [
    `🪙 ${state.coins} coins`,
    `🐚 ${state.shellsFound}/12 shells`,
    `✓ ${state.tasksDone}/3 tasks`,
    state.riding ? `🛵 ${Math.round(state.speed)} km/h` : '🚶 on foot',
    state.dusk ? '🌆 dusk' : '☀️ day',
  ];
  let px = 16;
  ctx.font = 'bold 16px system-ui, sans-serif';
  for (const pill of pills) {
    const w = ctx.measureText(pill).width + 26;
    roundedPanel(ctx, px, 120, w, 32, 16, 'rgba(13,30,42,0.82)');
    ctx.fillStyle = '#fff7e6'; ctx.fillText(pill, px + 13, 142);
    px += w + 9;
  }
  // Minimap, top-right, with route.
  drawMapShape(ctx, 1280 - 316, 20, 296, 173, state, false);
  ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillStyle = '#fff7e6';
  ctx.fillText('MAP · M for full map', 1280 - 168, 214);
  // Controls strip, bottom-left.
  roundedPanel(ctx, 16, 480 - 46, 640, 34, 17, 'rgba(13,30,42,0.78)');
  ctx.font = 'bold 15.5px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillStyle = '#fff7e6';
  ctx.fillText('WASD / arrows move · Shift run · E talk / ride scooter · M map · N dusk · H help', 32, 480 - 24);
  // Interact prompt.
  if (state.prompt && !state.won) {
    ctx.font = 'bold 19px system-ui, sans-serif';
    const w = ctx.measureText(state.prompt).width + 36;
    roundedPanel(ctx, 640 - w / 2, 392, w, 40, 20, '#ffd166');
    ctx.fillStyle = '#10222e'; ctx.textAlign = 'center';
    ctx.fillText(state.prompt, 640, 419);
  }
  // Dialogue / toast.
  if (state.dialogue) {
    roundedPanel(ctx, 290, 330, 700, 56, 16, 'rgba(255,247,230,0.96)');
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(290, 330, 700, 56, 16); ctx.stroke();
    ctx.fillStyle = '#2b3a42'; ctx.font = 'bold 18.5px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(state.dialogue, 640, 365);
  }
}

export function drawFullMap(ctx, state) {
  ctx.fillStyle = 'rgba(8,20,30,0.72)';
  ctx.fillRect(0, 0, 1280, 480);
  ctx.fillStyle = '#fff7e6'; ctx.textAlign = 'center';
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillText('🗺  TIDELIGHT VALE — THE WHOLE VALLEY', 640, 44);
  drawMapShape(ctx, 150, 62, 980, 372, state, true);
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('Gold dashes: your route · ★ objective · M or Esc to close', 640, 462);
}

export function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(8,20,30,0.72)';
  ctx.fillRect(0, 0, 1280, 480);
  roundedPanel(ctx, 330, 62, 620, 356, 20, 'rgba(255,247,230,0.98)');
  ctx.fillStyle = '#10222e'; ctx.textAlign = 'center';
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillText('HOW TO CROSS THE VALE', 640, 112);
  ctx.font = '19px system-ui, sans-serif'; ctx.textAlign = 'left';
  const lines = [
    '🚶  WASD / arrow keys — walk the whole valley',
    '🏃  Shift — run      🖱  hold mouse — walk toward it',
    '🛵  E by the red scooter — ride it (E again to park)',
    '💬  E by a person — talk, take and finish tasks',
    '🗺  M — full map with your gold route to the ★',
    '🌆  N — dusk      🌧  T — rain      P — pause',
    '🐚  12 tide shells hide across the vale. Find them!',
    '★  Finish 3 tasks: parcel → lost cat → light the beacon.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 386, 156 + i * 33));
}

export function drawWin(ctx, state) {
  ctx.fillStyle = 'rgba(8,20,30,0.18)';
  ctx.fillRect(0, 0, 1280, 480);
  roundedPanel(ctx, 315, 92, 650, 296, 24, 'rgba(13,30,42,0.94)');
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(315, 92, 650, 296, 24); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = '52px system-ui, sans-serif';
  ctx.fillText('🗼✨', 640, 168);
  ctx.fillStyle = '#ffd166';
  ctx.font = '900 42px system-ui, sans-serif';
  ctx.fillText('THE TIDELIGHT BURNS!', 640, 224);
  ctx.fillStyle = '#fff7e6';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('Parcel delivered · Miso home · Beacon lit', 640, 262);
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText(`🪙 ${state.coins} coins    🐚 ${state.shellsFound}/12 tide shells    ⏱ ${state.winTime}`, 640, 300);
  ctx.fillStyle = '#cfe3ec';
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText('You crossed the whole vale — on foot and by scooter.', 640, 334);
  ctx.fillText('Press R to play again, or keep exploring for shells.', 640, 360);
}
