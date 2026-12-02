/**
 * Copies the asciinema player from node_modules into public/vendor so the
 * site stays self-hosted and the Content-Security-Policy can stay strict.
 *
 * Run after installing or upgrading the player:
 *   npm run vendor
 */
import { copyFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = resolve(root, 'node_modules/asciinema-player/dist/bundle');
const dest = resolve(root, 'public/vendor');

const files = [
  ['asciinema-player.min.js', 'asciinema-player.min.js'],
  ['asciinema-player.css', 'asciinema-player.css'],
];

await mkdir(dest, { recursive: true });
for (const [from, to] of files) {
  await copyFile(resolve(src, from), resolve(dest, to));
  console.log(`copied ${to}`);
}
