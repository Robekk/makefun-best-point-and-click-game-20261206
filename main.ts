// The Last Light of Gull Rock — a make.fun entry (Node 22, standard library only).
// The game is this directory's game/ folder: plain static files a desktop browser loads
// offline (game/index.html and its ES modules, no library, no network request). This
// program hands it in: it copies game/ and screenshots/ from beside this file to /output
// and writes /output/dossier.json, the summary the judge reads, with the vendored
// make.fun library. Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for
// /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps (from the kit's gate): only text_max_bytes shapes the dossier's
// bytes; the rest refuse an entry the scorer would refuse — more than 4 screenshots or
// one over 256 KiB, more than 993 files in game/ or 48 MiB of game files in all, or a
// path under game/ over 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Every plain file under `dir`, as paths relative to it, with sizes. */
function listFiles(dir: string, base = ''): { path: string; bytes: number }[] {
  const found: { path: string; bytes: number }[] = [];
  for (const entry of readdirSync(join(dir, base), { withFileTypes: true })) {
    const rel = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) found.push(...listFiles(dir, rel));
    else if (entry.isFile()) found.push({ path: rel, bytes: statSync(join(dir, rel)).size });
  }
  return found;
}

/** A plain-language report of why buildDossier would refuse this entry, if it would. */
function refusalLines(): string[] {
  const lines: string[] = [];
  const gameDir = join(here, 'game');
  const shotsDir = join(here, 'screenshots');
  if (!existsSync(join(gameDir, 'index.html'))) lines.push('game/index.html is missing');
  const gameFiles = existsSync(gameDir) ? listFiles(gameDir) : [];
  if (gameFiles.length > caps.game_max_files) lines.push(`game/ holds ${gameFiles.length} files (max ${caps.game_max_files})`);
  const gameBytes = gameFiles.reduce((sum, file) => sum + file.bytes, 0);
  if (gameBytes > caps.game_max_bytes) lines.push(`game/ comes to ${gameBytes} bytes (max ${caps.game_max_bytes})`);
  for (const file of gameFiles) {
    if (Buffer.byteLength(file.path) > caps.game_path_max_bytes) lines.push(`game/${file.path} is a path over ${caps.game_path_max_bytes} bytes`);
  }
  const index = gameFiles.find((file) => file.path === 'index.html');
  if (index && index.bytes > 1048576) lines.push(`game/index.html is ${index.bytes} bytes (max 1048576)`);
  const shotFiles = existsSync(shotsDir) ? listFiles(shotsDir) : [];
  if (shotFiles.length === 0) lines.push('screenshots/ holds no image');
  if (shotFiles.length > 4) lines.push(`screenshots/ holds ${shotFiles.length} files (max 4)`);
  for (const file of shotFiles) {
    if (file.bytes > caps.screenshots.max_bytes) lines.push(`screenshots/${file.path} is ${file.bytes} bytes (max ${caps.screenshots.max_bytes})`);
  }
  return lines;
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const lines = refusalLines();
  console.error('main.ts: no dossier.json written: buildDossier refuses this entry.');
  for (const line of lines) console.error(`  ${line}`);
  console.error(`(buildDossier stopped at the first it met: ${err.message})`);
  process.exitCode = 1;
}
