/**
 * Casts: reads public/casts/index.json and renders a card per recording.
 * The asciinema player is loaded from /vendor only when a card is clicked,
 * so the page ships no player code and no third-party requests by default.
 *
 * index.json shape:
 *   { "casts": [ { "title": "...", "src": "/casts/foo.cast",
 *                  "date": "2026-11", "summary": "..." } ] }
 */
const mount = document.querySelector('[data-casts]');

if (mount) {
  init(mount);
}

async function init(mount) {
  const casts = await loadIndex();
  if (!casts.length) return; // keep the server-rendered empty state

  const grid = document.createElement('div');
  grid.className = 'cards';

  const playerHost = document.createElement('div');
  playerHost.className = 'cast-player';
  playerHost.hidden = true;

  for (const cast of casts) {
    grid.append(makeCard(cast, grid, playerHost));
  }

  mount.replaceChildren(grid, playerHost);
}

async function loadIndex() {
  try {
    const res = await fetch('/casts/index.json', { cache: 'no-cache' });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data.casts) ? data.casts : [];
  } catch {
    return [];
  }
}

function makeCard(cast, grid, playerHost) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'cast-card';
  card.setAttribute('aria-pressed', 'false');

  const title = document.createElement('h3');
  title.textContent = cast.title || 'Recording';

  const summary = document.createElement('p');
  summary.textContent = cast.summary || '';

  const meta = document.createElement('p');
  meta.className = 'card-meta';
  meta.textContent = cast.date || '';

  card.append(title, summary, meta);
  card.addEventListener('click', () => play(cast, card, grid, playerHost));
  return card;
}

let activePlayer = null;

async function play(cast, card, grid, playerHost) {
  try {
    await loadPlayer();
  } catch {
    return;
  }

  for (const btn of grid.querySelectorAll('.cast-card')) {
    btn.setAttribute('aria-pressed', String(btn === card));
  }

  activePlayer?.dispose?.();
  playerHost.hidden = false;
  playerHost.replaceChildren();

  activePlayer = window.AsciinemaPlayer.create(cast.src, playerHost, {
    fit: 'width',
    autoPlay: true,
    ...(cast.player || {}),
  });

  playerHost.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

let playerPromise;

function loadPlayer() {
  if (window.AsciinemaPlayer) return Promise.resolve();
  if (playerPromise) return playerPromise;

  playerPromise = new Promise((resolve, reject) => {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = '/vendor/asciinema-player.css';
    document.head.append(css);

    const script = document.createElement('script');
    script.src = '/vendor/asciinema-player.min.js';
    script.onload = resolve;
    script.onerror = () => reject(new Error('asciinema player failed to load'));
    document.head.append(script);
  });

  return playerPromise;
}
