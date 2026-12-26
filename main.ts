// TIDELIGHT VALE — hand-in program (Node 22, standard library only).
// The game is this directory's game/ folder: plain static files a desktop
// browser loads offline (game/index.html plus its ES modules, no library,
// no network request). This program copies game/ and screenshots/ beside
// itself to the output directory and writes dossier.json there with the
// vendored make.fun library, which is what the judge reads.
//
// Locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The open world, in one line for the dossier reader: one illustrated
// valley crossed on foot, by scooter, sailboat or thermal glider, an
// illustrated atlas map with a gold route and numbered task stops,
// six named landmarks in five districts, three chained tasks, Miso
// the cat as companion after her rescue (she sniffs out tide shells),
// five waystone beacons and a lighthouse to light.
const VALE = {
  title: 'TIDELIGHT VALE — 6 landmarks · 3 tasks · 3 vehicles · 5 waystones · 12 shells',
  landmarks: ['Port Sable', 'Market Square', 'Stone Bridge', 'Windmill Farm', 'Pine Shrine', 'Tidelight Lighthouse'],
  districts: ['Pinewood Forest', 'Market Town', 'Golden Fields', 'Lighthouse Hill', 'Sandy Coast'],
  tasks: ['deliver the parcel', 'rescue the cat', 'light the beacon'],
  companion: 'Miso the cat — follows after the rescue, sniffs out shells',
  vehicles: ['scooter', 'sailboat', 'thermal glider'],
  waystones: 5,
  shells: 12,
};
console.log('handing in', VALE.title, '—', VALE.landmarks.length, 'landmarks,',
  VALE.districts.length, 'districts,', VALE.tasks.join(', '), ',', VALE.vehicles.join(' + '));

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier.json written to', out);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('dossier refused:', err.message);
  process.exitCode = 1;
}
