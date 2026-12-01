import { cpSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const source = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const screenshots = readdirSync(join(source, 'screenshots'), { withFileTypes: true })
  .filter(({ name }) => !name.startsWith('.'));

if (screenshots.length < 3 || screenshots.length > 4 || screenshots.some(entry => !entry.isFile())) {
  throw new Error('screenshots/ must contain three or four browser captures as regular files.');
}

mkdirSync(output, { recursive: true });
for (const directory of ['game', 'screenshots']) {
  cpSync(join(source, directory), join(output, directory), { recursive: true });
}

const dossier = buildDossier(output, {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
  game_path_max_bytes: 1_000,
});

if (dossier.byteLength > 1_572_864) {
  throw new Error('dossier.json exceeds the 1.5 MiB entry limit.');
}

writeFileSync(join(output, 'dossier.json'), dossier);
