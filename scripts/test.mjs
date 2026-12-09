import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const pub = (p) => resolve('public', p);

const html = await readFile(pub('index.html'), 'utf8');
const esHtml = await readFile(pub('es/index.html'), 'utf8');
const notFound = await readFile(pub('404.html'), 'utf8');
const robots = await readFile(pub('robots.txt'), 'utf8');
const sitemap = await readFile(pub('sitemap.xml'), 'utf8');
const castsIndex = JSON.parse(await readFile(pub('casts/index.json'), 'utf8'));

// Title, person name, canonical URLs
assert.match(html, /<html lang="en">/);
assert.match(html, /<title>urdaibayc<\/title>/, 'Title must be urdaibayc');
assert.match(html, /<h1>Cosme Urdaibay<\/h1>/, 'Hero h1 must be Cosme Urdaibay');
assert.doesNotMatch(html, /\[NAME\]/, 'No [NAME] placeholders should remain');
assert.match(html, /<link rel="canonical" href="https:\/\/me\.urdaibayc\.com\/" \/>/);
assert.match(html, /href="\/es\/"/);

assert.match(esHtml, /<html lang="es">/);
assert.match(esHtml, /<title>urdaibayc<\/title>/);
assert.match(esHtml, /<h1>Cosme Urdaibay<\/h1>/);
assert.match(esHtml, /<link rel="canonical" href="https:\/\/me\.urdaibayc\.com\/es\/" \/>/);
assert.match(esHtml, /href="\/"/);

assert.match(notFound, /<title>Page not found — urdaibayc<\/title>/);
assert.match(robots, /https:\/\/me\.urdaibayc\.com\/sitemap\.xml/);
assert.match(sitemap, /<loc>https:\/\/me\.urdaibayc\.com\/<\/loc>/);
assert.match(sitemap, /<loc>https:\/\/me\.urdaibayc\.com\/es\/<\/loc>/);

// JSON-LD must parse cleanly in both languages
for (const doc of [html, esHtml]) {
  const ldMatch = doc.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(ldMatch, 'JSON-LD script block missing');
  const ld = JSON.parse(ldMatch[1]);
  assert.equal(ld.name, 'Cosme Urdaibay');
}

// Every active local src/href in index.html and es/index.html (ignoring HTML comments) must exist in public/
for (const doc of [html, esHtml]) {
  const uncommented = doc.replace(/<!--[\s\S]*?-->/g, '');
  for (const match of uncommented.matchAll(/(?:src|href)="(\/[^"#?]+)"/g)) {
    const assetPath = match[1].slice(1);
    if (assetPath === '') {
      await access(pub('index.html'));
    } else if (assetPath === 'es/') {
      await access(pub('es/index.html'));
    } else {
      await access(pub(assetPath));
    }
  }
}

// Vendored asciinema player assets exist
await access(pub('vendor/asciinema-player.min.js'));
await access(pub('vendor/asciinema-player.css'));

// casts/index.json has expected shape
assert.ok(Array.isArray(castsIndex.casts), 'casts/index.json must have a casts array');

// CSP permits fetching casts from casts.urdaibayc.com and Cloudflare Web Analytics
const headersText = await readFile(pub('_headers'), 'utf8');
assert.match(headersText, /script-src 'self' 'wasm-unsafe-eval' https:\/\/static\.cloudflareinsights\.com/);
assert.match(headersText, /connect-src 'self' https:\/\/casts\.urdaibayc\.com https:\/\/cloudflareinsights\.com/);
assert.match(html, /static\.cloudflareinsights\.com\/beacon\.min\.js/);
assert.match(esHtml, /static\.cloudflareinsights\.com\/beacon\.min\.js/);
assert.match(html, /892b95386da844618e75324be3c98d6e/);
assert.match(html, /zonora\.ai/);
assert.match(html, /Le Wagon/);
assert.match(html, /EPA Digital/);
assert.match(html, /SEP-CDMX/);
assert.match(html, /Fundación Cadavieco/);
assert.match(html, /DIF-CDMX/);
assert.match(html, /IPN-CIITEC/);
assert.match(html, /Universidad Latinoamericana/);
assert.match(html, /Ironhack/);
assert.match(html, /Universidad Iberoamericana/);
assert.match(html, /mailto:hello@urdaibayc\.com/);
assert.match(html, /https:\/\/urdaibayc\.com\//);

console.log('All landing site checks passed.');
