// TIDELIGHT VALE — HUD: counted-scope task banner, minimap with landmark
// icons and live route, full parchment atlas map with labelled districts,
// landmarks and legend, dialogue, help and the side win panel. Every map
// is drawn from world-data, so it always matches the world crossed.
import { WORLD, LANDMARKS, DISTRICTS, WAYSTONES, ROADS, RIVER, TASKS, shoreY } from './world-data.js';
import { roundedPanel } from './render-world.js';

const SCOPE = '6 landmarks · 3 tasks · 3 vehicles · 5 waystones · 12 shells';

// Illustrated atlas texture (big map only): pine clusters in the
// Pinewood, crop stripes in the Golden Fields, rocks on Lighthouse
// Hill, meadow flowers and coast waves — drawn from fixed formulas,
// no Math.random, so the atlas matches the world every frame.
function atlasTexture(ctx, sx, sy) {
  for (let i = 0; i < 84; i++) {
    const fx = 60 + ((i * 173 + 41) % 980), fy = 55 + ((i * 211 + 97) % 470);
    const inWood = (((fx - 520) / 560) ** 2 + ((fy - 300) / 300) ** 2) < 0.94;
    if (!inWood || Math.hypot(fx - 900, fy - 330) < 185) continue;
    const px = sx(fx), py = sy(fy), s = 6 + (i % 4) * 1.8;
    ctx.fillStyle = ['#2e5d3a', '#35704a', '#3f8557'][i % 3];
    ctx.beginPath();
    ctx.moveTo(px - s, py + s); ctx.lineTo(px, py - s * 1.7); ctx.lineTo(px + s, py + s);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(154,116,20,0.5)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  for (let r = 0; r < 8; r++) {
    ctx.beginPath();
    ctx.moveTo(sx(1500 + r * 26), sy(806 + r * 52));
    ctx.lineTo(sx(2290), sy(736 + r * 52));
    ctx.stroke();
  }
  for (let i = 0; i < 30; i++) {
    const fx = 1740 + ((i * 149 + 31) % 610), fy = 70 + ((i * 197 + 53) % 540);
    if (Math.hypot(fx - 2050, fy - 300) < 175) continue;
    const px = sx(fx), py = sy(fy), s = 5 + (i % 3) * 2.4;
    ctx.fillStyle = i % 2 ? '#8d968a' : '#77816f';
    ctx.beginPath();
    ctx.moveTo(px - s, py + s * 0.7); ctx.lineTo(px - s * 0.3, py - s);
    ctx.lineTo(px + s * 0.7, py - s * 0.6); ctx.lineTo(px + s, py + s * 0.7);
    ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 46; i++) {
    const fx = 90 + ((i * 263 + 71) % 2200), fy = 90 + ((i * 181 + 37) % 1050);
    if (Math.abs(fx - RIVER.x) < 130 || fy > shoreY(fx) - 40) continue;
    ctx.fillStyle = ['rgba(255,209,102,0.85)', 'rgba(246,165,192,0.85)', 'rgba(255,255,255,0.8)'][i % 3];
    ctx.beginPath(); ctx.arc(sx(fx), sy(fy), 2.6, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.6;
  for (let i = 0; i < 14; i++) {
    const fx = 90 + i * 165, fy = shoreY(fx) + 58 + (i % 3) * 34;
    if (fy > WORLD.h - 26) continue;
    ctx.beginPath();
    ctx.moveTo(sx(fx), sy(fy));
    ctx.quadraticCurveTo(sx(fx + 62), sy(fy) - 5, sx(fx + 124), sy(fy));
    ctx.stroke();
  }
}

// One illustrated icon per landmark on the atlas: harbour boats, market
// stalls, the stone bridge, windmill, shrine torii, striped lighthouse.
function atlasLandmarkIcon(ctx, id, cx, cy) {
  ctx.save(); ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(74,50,32,0.25)';
  ctx.beginPath(); ctx.ellipse(2, 25, 30, 6, 0, 0, 7); ctx.fill();
  if (id === 'harbour') {
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(-34, 8, 68, 6);
    for (const [bx, by, s, hull] of [[-20, 20, 1, '#588b8b'], [22, 24, 0.72, '#c8553d']]) {
      ctx.fillStyle = hull;
      ctx.beginPath();
      ctx.moveTo(bx - 17 * s, by); ctx.lineTo(bx + 17 * s, by);
      ctx.lineTo(bx + 11 * s, by + 9 * s); ctx.lineTo(bx - 11 * s, by + 9 * s);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by - 27 * s); ctx.stroke();
      ctx.fillStyle = '#fff7e6';
      ctx.beginPath();
      ctx.moveTo(bx, by - 27 * s); ctx.lineTo(bx + 15 * s, by - 3 * s); ctx.lineTo(bx, by - 3 * s);
      ctx.closePath(); ctx.fill();
    }
  } else if (id === 'market') {
    [[-27, '#e4572e'], [0, '#f2b04e'], [27, '#588b8b']].forEach(([ox, colour]) => {
      ctx.fillStyle = '#8a5a33'; ctx.fillRect(ox - 13, 6, 26, 15);
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 ? '#fff7e6' : colour;
        ctx.beginPath();
        ctx.moveTo(ox - 15 + i * 7.5, 7); ctx.lineTo(ox - 11 + i * 7.5, -9);
        ctx.lineTo(ox - 3.5 + i * 7.5, -9); ctx.lineTo(ox - 7.5 + i * 7.5, 7);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#c8553d';
      ctx.beginPath(); ctx.arc(ox - 5, 13, 3.4, 0, 7); ctx.fill();
      ctx.fillStyle = '#8bc34a';
      ctx.beginPath(); ctx.arc(ox + 5, 13, 3.4, 0, 7); ctx.fill();
    });
  } else if (id === 'bridge') {
    ctx.fillStyle = '#9a8f7d';
    ctx.beginPath(); ctx.roundRect(-36, -8, 72, 15, 5); ctx.fill();
    ctx.fillStyle = '#b8ab93'; ctx.fillRect(-36, -8, 72, 6);
    ctx.strokeStyle = '#7c7160'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 22, 19, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#8d8578';
    ctx.fillRect(-34, 6, 11, 19); ctx.fillRect(23, 6, 11, 19);
    ctx.fillStyle = '#ffd166';
    for (const dx of [-28, 0, 28]) { ctx.beginPath(); ctx.arc(dx, -13, 3.6, 0, 7); ctx.fill(); }
  } else if (id === 'farm') {
    ctx.fillStyle = '#fdf3dd';
    ctx.beginPath();
    ctx.moveTo(-13, 24); ctx.lineTo(-8, -14); ctx.lineTo(8, -14); ctx.lineTo(13, 24);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c8553d';
    ctx.beginPath(); ctx.moveTo(-11, -13); ctx.lineTo(0, -27); ctx.lineTo(11, -13); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(0, -16); ctx.rotate(0.6);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#fff7e6'; ctx.fillRect(3, -4.5, 27, 9);
      ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 1.8; ctx.strokeRect(3, -4.5, 27, 9);
    }
    ctx.restore();
    ctx.fillStyle = '#6b4a2f'; ctx.fillRect(-4.5, 9, 9, 15);
  } else if (id === 'shrine') {
    for (const ox of [-34, 34]) {
      ctx.fillStyle = '#2e5d3a';
      ctx.beginPath();
      ctx.moveTo(ox - 11, 22); ctx.lineTo(ox, -20); ctx.lineTo(ox + 11, 22);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#35704a';
      ctx.beginPath();
      ctx.moveTo(ox - 8, 6); ctx.lineTo(ox, -26); ctx.lineTo(ox + 8, 6);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(-26, -22, 52, 7); ctx.fillRect(-19, -9, 38, 5);
    ctx.fillRect(-19, -22, 7, 46); ctx.fillRect(12, -22, 7, 46);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(-30, 8, 7, 9); ctx.fillRect(23, 8, 7, 9);
  } else if (id === 'lighthouse') {
    ctx.fillStyle = 'rgba(255,233,138,0.55)';
    ctx.beginPath();
    ctx.moveTo(-4, -30); ctx.lineTo(-58, -42); ctx.lineTo(-58, -14);
    ctx.closePath(); ctx.fill();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#fff7e6' : '#c0392b';
      const wTop = 8 - i * 0.7, wBot = 10 - i * 0.7, yTop = -22 + i * 12;
      ctx.beginPath();
      ctx.moveTo(-wBot, yTop + 12); ctx.lineTo(-wTop, yTop);
      ctx.lineTo(wTop, yTop); ctx.lineTo(wBot, yTop + 12);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#2b3a42'; ctx.fillRect(-8, -34, 16, 12);
    ctx.fillStyle = '#ffe98a'; ctx.fillRect(-5, -32, 10, 8);
    ctx.fillStyle = '#c0392b';
    ctx.beginPath(); ctx.moveTo(-10, -34); ctx.lineTo(0, -45); ctx.lineTo(10, -34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#77816f';
    ctx.beginPath();
    ctx.moveTo(-24, 26); ctx.lineTo(-12, 14); ctx.lineTo(2, 22); ctx.lineTo(16, 13); ctx.lineTo(26, 26);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawMapShape(ctx, x, y, w, h, state, big) {
  const sx = (wx) => x + (wx / WORLD.w) * w;
  const sy = (wy) => y + (wy / WORLD.h) * h;
  roundedPanel(ctx, x - 6, y - 6, w + 12, h + 12, 14, big ? '#8a5a33' : 'rgba(13,30,42,0.88)');
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 9); ctx.clip();
  // Illustrated land with saturated biome tints: pinewood NW, golden
  // fields E, rocky hill NE, market town centre, sandy coast S. The
  // parchment is the frame; the valley itself is green and gold.
  if (big) {
    const land = ctx.createLinearGradient(x, y, x, y + h);
    land.addColorStop(0, '#cfe0a0'); land.addColorStop(0.55, '#e3dda6');
    land.addColorStop(1, '#ecdfae');
    ctx.fillStyle = land;
  } else ctx.fillStyle = '#79ad5c';
  ctx.fillRect(x, y, w, h);
  const biome = (cx, cy, rx, ry, colour) => {
    ctx.fillStyle = colour;
    ctx.beginPath(); ctx.ellipse(sx(cx), sy(cy), (rx / WORLD.w) * w, (ry / WORLD.h) * h, 0, 0, 7); ctx.fill();
  };
  biome(520, 300, 560, 300, big ? '#93bd7d' : '#5d8f52');
  biome(2080, 330, 400, 300, big ? '#c4c9b4' : '#98a08d');
  biome(1850, 950, 480, 330, big ? '#f2d06e' : '#d9b45b');
  biome(760, 885, 265, 165, big ? '#eac48d' : '#d8c49a');
  // Sea + sandy shore.
  ctx.fillStyle = big ? '#5fa8c4' : '#2e86a8';
  ctx.beginPath(); ctx.moveTo(x, sy(shoreY(0)));
  for (let wx = 0; wx <= WORLD.w; wx += 80) ctx.lineTo(sx(wx), sy(shoreY(wx)));
  ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#eed9a3'; ctx.lineWidth = big ? 7 : 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, sy(shoreY(0) - 8));
  for (let wx = 0; wx <= WORLD.w; wx += 80) ctx.lineTo(sx(wx), sy(shoreY(wx) - 8));
  ctx.stroke();
  if (big) atlasTexture(ctx, sx, sy);
  // River + bridge.
  if (big) {
    ctx.strokeStyle = '#a8d3de'; ctx.lineWidth = w * 0.042; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx(RIVER.x), y); ctx.lineTo(sx(RIVER.x), y + h); ctx.stroke();
  }
  ctx.strokeStyle = big ? '#4b97b5' : '#4fb3cf'; ctx.lineWidth = Math.max(5, w * 0.032); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(sx(RIVER.x), y); ctx.lineTo(sx(RIVER.x), y + h); ctx.stroke();
  if (big) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 7; i++) {
      const ry = y + 26 + i * 44;
      ctx.beginPath(); ctx.moveTo(sx(RIVER.x) - 9, ry);
      ctx.quadraticCurveTo(sx(RIVER.x), ry - 5, sx(RIVER.x) + 9, ry); ctx.stroke();
    }
  }
  // Roads.
  ctx.strokeStyle = big ? '#a9743a' : '#e3c98f'; ctx.lineWidth = Math.max(2.5, w * (big ? 0.013 : 0.010));
  for (const road of ROADS) {
    ctx.beginPath(); ctx.moveTo(sx(road[0][0]), sy(road[0][1]));
    for (const [rx, ry] of road.slice(1)) ctx.lineTo(sx(rx), sy(ry));
    ctx.stroke();
  }
  // District names on the atlas.
  if (big) {
    ctx.textAlign = 'center';
    for (const d of DISTRICTS) {
      ctx.font = 'italic bold 16.5px Georgia, serif';
      ctx.strokeStyle = 'rgba(255,247,230,0.9)'; ctx.lineWidth = 4;
      ctx.strokeText(d.name, sx(d.x), sy(d.y));
      ctx.fillStyle = d.colour;
      ctx.fillText(d.name, sx(d.x), sy(d.y));
    }
  }
  // Route: dashed gold line from the player to the objective.
  if (state.objective && !state.won) {
    ctx.strokeStyle = '#e4572e'; ctx.lineWidth = big ? 6.5 : 4.5;
    ctx.setLineDash([10, 7]); ctx.lineDashOffset = -state.time * 26;
    ctx.beginPath();
    ctx.moveTo(sx(state.player.x), sy(state.player.y));
    const mx = (state.player.x + state.objective.x) / 2;
    ctx.quadraticCurveTo(sx(mx), sy(Math.min(state.player.y, state.objective.y) - 130),
      sx(state.objective.x), sy(state.objective.y));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = big ? 3.5 : 2.5;
    ctx.setLineDash([10, 7]); ctx.lineDashOffset = -state.time * 26;
    ctx.beginPath();
    ctx.moveTo(sx(state.player.x), sy(state.player.y));
    ctx.quadraticCurveTo(sx(mx), sy(Math.min(state.player.y, state.objective.y) - 130),
      sx(state.objective.x), sy(state.objective.y));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Waystone diamonds: gold when lit, hollow grey until then.
  for (const ws of WAYSTONES) {
    const lit = state.litWaystones.includes(ws.id);
    const r = big ? 9 : 5.5;
    ctx.beginPath();
    ctx.moveTo(sx(ws.x), sy(ws.y) - r); ctx.lineTo(sx(ws.x) + r, sy(ws.y));
    ctx.lineTo(sx(ws.x), sy(ws.y) + r); ctx.lineTo(sx(ws.x) - r, sy(ws.y));
    ctx.closePath();
    ctx.fillStyle = lit ? '#ffd166' : (big ? '#f3e2b8' : '#9fb6bd');
    ctx.fill();
    ctx.strokeStyle = lit ? '#b98a1f' : '#5c665f'; ctx.lineWidth = 2; ctx.stroke();
  }
  // Vehicle route trails on the atlas: the sailboat's coast run and
  // the glider's air lane from the shrine over the bridge.
  if (big) {
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3.2;
    ctx.setLineDash([2, 8]);
    ctx.beginPath();
    ctx.moveTo(sx(360), sy(1268));
    ctx.quadraticCurveTo(sx(1250), sy(1352), sx(2220), sy(1306));
    ctx.stroke();
    ctx.strokeStyle = 'rgba(125,91,166,0.85)';
    ctx.beginPath();
    ctx.moveTo(sx(852), sy(408));
    ctx.quadraticCurveTo(sx(1120), sy(300), sx(1420), sy(620));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Illustrated landmark icons on the atlas (discs on the minimap).
  if (big) {
    for (const lm of LANDMARKS) atlasLandmarkIcon(ctx, lm.id, sx(lm.x), sy(lm.y));
    // Numbered route stops for the three tasks: 1 the parcel at Market
    // Square, 2 Miso at the Pine Shrine, 3 the beacon at the lighthouse.
    const stops = [['1', 'market', 46, 28], ['2', 'shrine', 50, 26], ['3', 'lighthouse', 44, 28]];
    for (const [num, id, ox, oy] of stops) {
      const lm = LANDMARKS.find((l) => l.id === id);
      const bx = sx(lm.x) + ox, by = sy(lm.y) + oy;
      ctx.fillStyle = '#c0392b';
      ctx.beginPath(); ctx.arc(bx, by, 13.5, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff7e6'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#fff7e6';
      ctx.font = '900 16px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(num, bx, by + 5.5);
    }
  }
  // Vehicles at their real positions, on their routes.
  ctx.textAlign = 'center';
  const vehicleMark = (emoji, pos, ox = 0, oy = 0) => {
    const mx = sx(pos.x) + (big ? ox : 0), my = sy(pos.y) + (big ? oy : 0);
    if (big) {
      ctx.fillStyle = 'rgba(255,247,230,0.92)';
      ctx.beginPath(); ctx.arc(mx, my, 14, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.font = `${big ? 24 : 16}px system-ui, sans-serif`;
    ctx.fillText(emoji, mx, my + (big ? 8 : 6));
  };
  // Marks sit beside their landmark icon, never on top of it.
  vehicleMark('⛵', state.sailing ? state.player : state.boat, 20, 8);
  vehicleMark('🛵', state.riding ? state.player : state.scooter, -16, 10);
  vehicleMark('🪂', state.gliding ? state.player : state.glider, -18, 14);
  // Landmarks: icon discs on the minimap, full names on the atlas.
  for (const lm of LANDMARKS) {
    if (!big) {
      ctx.fillStyle = lm.colour;
      ctx.beginPath(); ctx.arc(sx(lm.x), sy(lm.y), 8, 0, 7); ctx.fill();
      ctx.strokeStyle = '#10222e'; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillText(lm.icon, sx(lm.x), sy(lm.y) + 4.5);
    }
    if (big) {
      ctx.font = 'bold 18.5px system-ui, sans-serif';
      const tw = ctx.measureText(lm.name).width + 18;
      const lx = sx(lm.x) + lm.lx, ly = sy(lm.y) + lm.ly;
      roundedPanel(ctx, lx - tw / 2, ly - 14, tw, 28, 14, 'rgba(255,247,230,0.92)');
      ctx.strokeStyle = lm.colour; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(lx - tw / 2, ly - 14, tw, 28, 14); ctx.stroke();
      ctx.fillStyle = '#2b3a42';
      ctx.fillText(lm.name, lx, ly + 6.5);
    }
  }
  if (state.objective && !state.won) {
    ctx.fillStyle = '#e4572e';
    ctx.font = `bold ${big ? 34 : 22}px system-ui, sans-serif`;
    ctx.fillText('★', sx(state.objective.x), sy(state.objective.y) - (big ? 24 : 14));
  }
  // Player arrow.
  ctx.save();
  ctx.translate(sx(state.player.x), sy(state.player.y));
  ctx.rotate(state.player.angle);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(big ? 16 : 11, 0); ctx.lineTo(-9, -8); ctx.lineTo(-9, 8); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#10222e'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  if (state.companion) {
    ctx.font = `${big ? 22 : 15}px system-ui, sans-serif`;
    ctx.fillText('🐱', sx(state.cat.x), sy(state.cat.y) + (big ? 8 : 5));
  }
  ctx.restore();
  ctx.strokeStyle = big ? '#5a3d24' : 'rgba(255,247,230,0.5)'; ctx.lineWidth = big ? 3 : 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 9); ctx.stroke();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

export function drawHud(ctx, state) {
  const task = state.task;
  if (!state.won) {
    // Title + counted scope + task banner, top-left.
    roundedPanel(ctx, 16, 14, 556, 114, 16, 'rgba(13,30,42,0.88)');
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(16, 14, 556, 114, 16); ctx.stroke();
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#ffd166';
    ctx.font = '900 27px system-ui, sans-serif';
    ctx.fillText('TIDELIGHT VALE', 34, 46);
    ctx.font = 'bold 15.5px system-ui, sans-serif';
    ctx.fillStyle = '#f2c879';
    ctx.fillText(SCOPE, 34, 69);
    ctx.fillStyle = '#fff7e6';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(task.title, 34, 94);
    ctx.font = '15.5px system-ui, sans-serif';
    ctx.fillStyle = '#cfe3ec';
    ctx.fillText(task.brief, 34, 116);
    // Progress pills under the banner.
    const pills = [
      `🪙 ${state.coins}`,
      `🐚 ${state.shellsFound}/12`,
      `✓ ${state.tasksDone}/3`,
      `◆ ${state.litWaystones.length}/5`,
      state.gliding ? `🪂 ${Math.round(state.speed)} km/h`
        : state.sailing ? `⛵ ${Math.round(state.speed)} kn`
        : state.riding ? `🛵 ${Math.round(state.speed)} km/h` : '🚶 on foot',
      state.dusk ? '🌆 dusk' : '☀️ day',
    ];
    let px = 16;
    ctx.font = 'bold 15.5px system-ui, sans-serif';
    for (const pill of pills) {
      const w = ctx.measureText(pill).width + 22;
      roundedPanel(ctx, px, 138, w, 32, 16, 'rgba(13,30,42,0.84)');
      ctx.fillStyle = '#fff7e6'; ctx.fillText(pill, px + 11, 160);
      px += w + 7;
    }
    // Controls strip, bottom-left.
    roundedPanel(ctx, 16, 480 - 46, 700, 34, 17, 'rgba(13,30,42,0.78)');
    ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillStyle = '#fff7e6';
    ctx.fillText('WASD move · Shift run · E talk / ride / sail / glide / light · M atlas · N dusk · H help', 30, 480 - 24);
  }
  // Minimap, top-right, with landmark icons and route.
  drawMapShape(ctx, 1280 - 316, 20, 296, 173, state, false);
  ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillStyle = '#fff7e6';
  ctx.fillText('MAP · M for atlas', 1280 - 168, 214);
  // Quest log under the minimap: every task, its state, the route, and
  // — once rescued — Miso the companion sniffing out the next shell.
  if (!state.won && !state.showMap) {
    const qx = 1280 - 316, qy = 228, qw = 296, qh = state.companion ? 150 : 126;
    roundedPanel(ctx, qx, qy, qw, qh, 14, 'rgba(13,30,42,0.88)');
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(qx, qy, qw, qh, 14); ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd166'; ctx.font = '900 15px system-ui, sans-serif';
    ctx.fillText('QUEST LOG', qx + 16, qy + 24);
    ctx.fillStyle = '#f2c879'; ctx.font = 'bold 13.5px system-ui, sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(`◆ ${state.litWaystones.length}/5 · 🐚 ${state.shellsFound}/12`, qx + qw - 14, qy + 24);
    ctx.textAlign = 'left'; ctx.font = 'bold 15px system-ui, sans-serif';
    TASKS.forEach((tk, i) => {
      const done = i < state.tasksDone, current = i === state.taskIndex;
      const y = qy + 50 + i * 23;
      ctx.fillStyle = done ? '#8bc34a' : current ? '#ffd166' : '#9fb6bd';
      ctx.fillText(done ? '✓' : current ? '★' : '○', qx + 16, y);
      ctx.fillStyle = done ? '#cfe3ec' : current ? '#fff7e6' : '#9fb6bd';
      ctx.fillText(tk.title.replace(/^TASK \d+ · /, ''), qx + 40, y);
    });
    if (state.objective) {
      const d = Math.round(Math.hypot(state.player.x - state.objective.x,
        state.player.y - state.objective.y) / 2);
      ctx.fillStyle = '#f2c879'; ctx.font = 'bold 13.5px system-ui, sans-serif';
      ctx.fillText(`➤ route to ${state.objective.name} · ${d} m`,
        qx + 16, qy + qh - (state.companion ? 36 : 12));
    }
    if (state.companion) {
      const sniff = state.nearestShellInfo ? state.nearestShellInfo() : null;
      ctx.fillStyle = '#ffd9a8'; ctx.font = 'bold 13.5px system-ui, sans-serif';
      ctx.fillText(sniff
        ? `🐱 Miso with you · shell ${sniff.dir} · ${sniff.metres} m`
        : '🐱 Miso with you · every shell found!',
      qx + 16, qy + qh - 12);
    }
  }
  // Interact prompt.
  if (state.prompt && !state.won && !state.showMap) {
    ctx.font = 'bold 19px system-ui, sans-serif';
    const w = ctx.measureText(state.prompt).width + 36;
    roundedPanel(ctx, 640 - w / 2, 392, w, 40, 20, '#ffd166');
    ctx.fillStyle = '#10222e'; ctx.textAlign = 'center';
    ctx.fillText(state.prompt, 640, 419);
  }
  // Dialogue / toast: a narrower plate that wraps to two lines.
  if (state.dialogue && !state.showMap) {
    ctx.font = 'bold 17.5px system-ui, sans-serif';
    const lines = wrapText(ctx, state.dialogue, 470).slice(0, 2);
    const h = lines.length > 1 ? 66 : 46;
    roundedPanel(ctx, 640 - 262, 384 - h, 524, h, 16, 'rgba(255,247,230,0.96)');
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(640 - 262, 384 - h, 524, h, 16); ctx.stroke();
    ctx.fillStyle = '#2b3a42'; ctx.textAlign = 'center';
    lines.forEach((line, i) => ctx.fillText(line, 640, 384 - h + 30 + i * 24));
  }
}

export function drawFullMap(ctx, state) {
  // Whole-panel parchment atlas: labelled districts and landmarks, gold
  // route, task and legend — the whole valley on one plate.
  const g = ctx.createLinearGradient(0, 0, 0, 480);
  g.addColorStop(0, '#f3e2b8'); g.addColorStop(1, '#e6cf9c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 480);
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 5;
  ctx.strokeRect(10, 10, 1260, 460);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(20, 20, 1240, 440);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#4a3220';
  ctx.font = '900 31px Georgia, serif';
  ctx.fillText('TIDELIGHT VALE — ATLAS OF THE VALLEY', 470, 50);
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillStyle = '#8a4b2a';
  ctx.fillText(SCOPE, 470, 74);
  drawMapShape(ctx, 44, 90, 852, 326, state, true);
  // Compass rose.
  ctx.save(); ctx.translate(860, 142);
  ctx.fillStyle = '#8a4b2a';
  ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(7, 0); ctx.lineTo(0, 26); ctx.lineTo(-7, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b98d4f';
  ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(0, 7); ctx.lineTo(26, 0); ctx.lineTo(0, -7); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a3220'; ctx.font = '900 17px Georgia, serif';
  ctx.fillText('N', 0, -34);
  ctx.restore();
  // Legend + current task panel, right side.
  const lx = 928, lw = 312;
  roundedPanel(ctx, lx, 90, lw, 326, 16, 'rgba(255,247,230,0.75)');
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(lx, 90, lw, 326, 16); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#4a3220';
  ctx.font = '900 20px Georgia, serif';
  ctx.fillText('LEGEND', lx + 22, 122);
  const rows = [
    ['route', 'Gold route to your objective'],
    ['★', 'Objective — finish it here'],
    ['stops', 'Task stops 1 · 2 · 3'],
    ['◆', `Waystone beacon · ${state.litWaystones.length}/5 lit`],
    ['⛵', 'Sailboat — E at the jetty'],
    ['🛵', 'Scooter — E to ride / park'],
    ['🪂', 'Glider — E at Pine Shrine'],
    ['➤', state.companion ? 'You + Miso 🐱' : 'You, the courier'],
  ];
  ctx.font = 'bold 16.5px system-ui, sans-serif';
  rows.forEach(([mark, text], i) => {
    const y = 148 + i * 24.5;
    if (mark === 'route') {
      ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 5; ctx.setLineDash([7, 5]);
      ctx.beginPath(); ctx.moveTo(lx + 20, y - 6); ctx.lineTo(lx + 52, y - 6); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; ctx.setLineDash([7, 5]);
      ctx.beginPath(); ctx.moveTo(lx + 20, y - 6); ctx.lineTo(lx + 52, y - 6); ctx.stroke();
      ctx.setLineDash([]);
    } else if (mark === 'stops') {
      ['1', '2', '3'].forEach((num, j) => {
        const bx = lx + 15 + j * 19;
        ctx.fillStyle = '#c0392b';
        ctx.beginPath(); ctx.arc(bx, y - 6, 8.5, 0, 7); ctx.fill();
        ctx.strokeStyle = '#fff7e6'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#fff7e6';
        ctx.font = '900 11px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(num, bx, y - 2);
      });
      ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = mark === '★' ? '#e4572e' : mark === '◆' ? '#b98a1f' : '#2b3a42';
      ctx.font = 'bold 21px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(mark, lx + 36, y);
      ctx.textAlign = 'left';
    }
    ctx.fillStyle = '#2b3a42';
    ctx.font = 'bold 15.5px system-ui, sans-serif';
    const lines = wrapText(ctx, text, lw - 84);
    lines.forEach((line, j) => ctx.fillText(line, lx + 64, y + j * 19));
  });
  // Current task under the legend.
  const ty = 148 + rows.length * 24.5 + 18;
  ctx.strokeStyle = '#b98d4f'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(lx + 22, ty - 24); ctx.lineTo(lx + lw - 22, ty - 24); ctx.stroke();
  ctx.fillStyle = '#8a4b2a';
  ctx.font = '900 16.5px system-ui, sans-serif';
  ctx.fillText(state.won ? '★ THE BEACON BURNS' : state.task.title, lx + 22, ty + 2);
  ctx.fillStyle = '#2b3a42';
  ctx.font = '15.5px system-ui, sans-serif';
  const brief = state.won ? 'Every ship is safe. Free-roam the vale!' : state.task.brief;
  wrapText(ctx, brief, lw - 44).slice(0, 3)
    .forEach((line, i) => ctx.fillText(line, lx + 22, ty + 26 + i * 20));
  ctx.textAlign = 'center';
  ctx.fillStyle = '#4a3220';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('M or Esc to close · sail the coast, ride the roads, glide from the shrine', 640, 446);
}

export function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(8,20,30,0.72)';
  ctx.fillRect(0, 0, 1280, 480);
  roundedPanel(ctx, 300, 44, 680, 392, 20, 'rgba(255,247,230,0.98)');
  ctx.fillStyle = '#10222e'; ctx.textAlign = 'center';
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillText('HOW TO CROSS THE VALE', 640, 94);
  ctx.font = 'bold 15.5px system-ui, sans-serif';
  ctx.fillStyle = '#8a4b2a';
  ctx.fillText(SCOPE, 640, 120);
  ctx.font = '19px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillStyle = '#10222e';
  const lines = [
    '🚶  WASD / arrow keys — walk the whole valley',
    '🏃  Shift — run      🖱  hold mouse — walk toward it',
    '🛵  E by the red scooter — ride it (E again to park)',
    '⛵  E at the Port Sable jetty — sail the south coast',
    '🪂  E by the shrine glider — fly the vale, land on clear ground',
    '◆  E by a district waystone — light its beacon',
    '💬  E by a person — talk, take and finish tasks',
    '🗺  M — parchment atlas: districts, route, legend',
    '🌆  N — dusk      🌧  T — rain      P — pause',
    '🐱  Rescue Miso and she travels with you, sniffing out shells',
    '★  3 tasks: parcel → lost cat → light the beacon.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 356, 152 + i * 27));
}

export function drawWin(ctx, state) {
  // Side panel: the lit lighthouse and its beam stay in full view.
  roundedPanel(ctx, 22, 80, 356, 320, 24, 'rgba(13,30,42,0.94)');
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(22, 80, 356, 320, 24); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = '42px system-ui, sans-serif';
  ctx.fillText('🗼✨', 200, 146);
  ctx.fillStyle = '#ffd166';
  ctx.font = '900 33px system-ui, sans-serif';
  ctx.fillText('THE TIDELIGHT', 200, 190);
  ctx.fillText('BURNS!', 200, 228);
  ctx.fillStyle = '#fff7e6';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('Parcel delivered · Miso with you 🐱', 200, 260);
  ctx.fillText('Beacon lit before the storm', 200, 284);
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText(`🪙 ${state.coins} coins   ⏱ ${state.winTime}`, 200, 316);
  ctx.fillText(`🐚 ${state.shellsFound}/12 shells   ◆ ${state.litWaystones.length}/5 waystones`, 200, 342);
  ctx.fillStyle = '#cfe3ec';
  ctx.font = '15.5px system-ui, sans-serif';
  ctx.fillText('You crossed the whole vale — foot, scooter,', 200, 368);
  ctx.fillText('sail and glider. Press R to replay.', 200, 388);
}
