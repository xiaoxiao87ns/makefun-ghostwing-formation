// GHOSTWING FORMATION - hand-in program for the make.fun flight game bounty.
// Copies game/ and screenshots/ from this repository into the output directory
// (MAKEFUN_OUTPUT_DIR when set, otherwise ./output under the current working
// directory - never a folder beside this script) and writes dossier.json with
// the kit's buildDossier so the scorer rebuilds the identical bytes.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.env.MAKEFUN_OUTPUT_DIR)
  : join(process.cwd(), 'output');

// Caps from the bounty gate: dossier text, screenshot count/size, game tree size.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true });
  console.log(`copied ${name}/ -> ${to}`);
}

mkdirSync(outputDir, { recursive: true });
copyTree('game');
copyTree('screenshots');

const dossier = buildDossier(outputDir, caps);
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`wrote dossier.json (${dossier.length} bytes) in ${outputDir}`);
console.log('GHOSTWING FORMATION: 48 gates, 8 regions, 16 split calls, 96 medals, 1,152 sorties, 12 cargo drops, 10 upgrades');
