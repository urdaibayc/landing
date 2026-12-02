/**
 * Lists the [PLACEHOLDERS] still left in the page and docs, so nothing ships
 * with a bracket in it by accident.
 *
 *   npm run placeholders
 */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const files = [
  'public/index.html',
  'public/404.html',
  'public/robots.txt',
  'public/sitemap.xml',
  'wrangler.jsonc',
];

const pattern = /\[[A-Za-z0-9][A-Za-z0-9 &/.,'’@_-]*\]/g;
let total = 0;

for (const file of files) {
  let text;
  try {
    text = await readFile(resolve(file), 'utf8');
  } catch {
    continue;
  }
  const hits = [];
  text.split('\n').forEach((line, i) => {
    const found = line.match(pattern);
    if (found) hits.push(`${String(i + 1).padStart(4)}  ${found.join('  ')}`);
  });
  if (!hits.length) continue;
  total += hits.length;
  console.log(`\n${file}`);
  for (const hit of hits) console.log(`  ${hit}`);
}

console.log(total ? `\n${total} line(s) with placeholders.` : '\nNo placeholders found.');
