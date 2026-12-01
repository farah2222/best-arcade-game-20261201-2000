/* VOID SALVAGE — entry program (Node 22, standard library only).
   Copies game/ and screenshots/ from this repository into the output
   directory and writes the dossier buildDossier produces from them.
   Reads nothing outside this repository and touches no network. */
import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

/* Caps from the competition kit: text 160 KiB, at most 4 screenshots of at
   most 256 KiB each, game at most 993 files and 48 MiB, paths at most
   1000 bytes. */
const CAPS = {
  text_max_bytes: 163840,
  screenshots_max: 4,
  screenshot_max_bytes: 262144,
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  path_max_bytes: 1000
};

function emptyDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

async function main(): Promise<void> {
  emptyDir(OUTPUT_DIR);
  cpSync(join(REPO_ROOT, 'game'), join(OUTPUT_DIR, 'game'), { recursive: true });
  cpSync(join(REPO_ROOT, 'screenshots'), join(OUTPUT_DIR, 'screenshots'), { recursive: true });
  const dossier = await buildDossier(OUTPUT_DIR, CAPS);
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier);
}

await main();
