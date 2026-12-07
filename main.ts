// main.ts — hands in "The Last Light of Gull Rock".
//
// Run by the grader in a bare Node 22 container: it copies the playable
// game (game/) and the maker's screenshots (screenshots/) from this
// repository into the output directory, then writes the entry's dossier
// with the vendored make.fun library, byte for byte as the scorer builds
// it. MAKEFUN_OUTPUT_DIR stands in for /output outside the grader.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's own caps, as the kit's library documents them: passing them
// here makes this program refuse exactly where the scorer would.
const GATE_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn() {
  mkdirSync(outputDir, { recursive: true });
  for (const part of ['game', 'screenshots']) {
    cpSync(join(repoRoot, part), join(outputDir, part), { recursive: true });
  }
  const dossier = buildDossier(outputDir, GATE_CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
}

handIn();
