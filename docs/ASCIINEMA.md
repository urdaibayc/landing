# asciinema

The page has a `#casts` section that plays terminal recordings in the browser. The player is
**vendored and self-hosted** — no CDN, no third-party request, and the CSP stays `script-src
'self'`.

## Why there is no asciinema server

A real [asciinema server](https://github.com/asciinema/asciinema-server) is an Elixir/Phoenix
app with Postgres, background workers, and an upload API. It exists to host a public gallery
with accounts and search. For a handful of recordings embedded in one page, it is a lot of
moving parts to keep patched.

Static `.cast` files plus the player do the same job with zero infrastructure:

- `.cast` files are plain text (asciicast v2/v3, JSON lines), so they gzip well and sit fine
  in `public/casts/`.
- The player is 224 KB minified, loaded only when a card is clicked.
- No database, no auth, no upload endpoint to secure.

If the library ever outgrows this — dozens of recordings, search, private links — move the
`.cast` files to R2 and keep the same front end. Only reach for the full server if you need
accounts and a public community.

## Recording

```bash
# install once
pipx install asciinema   # or: brew install asciinema

# record into the repo
asciinema rec public/casts/latency-analysis.cast

# keep it short: 60–120 seconds is plenty
# quit with Ctrl-D or `exit`
```

Before recording:

- Clear the terminal and set a neutral prompt.
- Unset secrets: no `.env`, no tokens, no customer names, no real IDs.
- Use synthetic or anonymized data, especially for anything clinical or migration-related.
- Resize to something readable at ~100×30; the player scales to width.
- Rehearse once. Typing slowly is fine; dead air is not.

Trim or inspect:

```bash
asciinema play public/casts/latency-analysis.cast
asciinema cat public/casts/latency-analysis.cast | head
```

## Publishing

Add an entry to `public/casts/index.json`:

```json
{
  "casts": [
    {
      "title": "Latency analysis for a voice agent",
      "src": "/casts/latency-analysis.cast",
      "date": "2026-11",
      "summary": "Reading p50/p95 latency out of call logs and finding the bottleneck.",
      "player": { "idleTimeLimit": 2, "theme": "monokai" }
    }
  ]
}
```

Fields:

| Field | Required | Notes |
| --- | --- | --- |
| `title` | yes | Card heading |
| `src` | yes | Path under `/casts/` |
| `date` | no | Shown as card meta |
| `summary` | no | One sentence |
| `player` | no | Merged into the player options |

The loader (`public/casts.js`) renders a card per entry. With an empty `casts` array it leaves
the "coming soon" message in place. Clicking a card loads the player and starts playback.

## Player options

Passed through `cast.player`:

- `idleTimeLimit` — skip pauses longer than N seconds (use `2` or `3`; raw recordings are full
  of thinking time).
- `theme` — `asciinema`, `monokai`, `tango`, `solarized-dark`, `solarized-light`, `dracula`.
- `fit` — fixed to `width` by the loader.
- `autoPlay` — enabled by the loader, because the user already clicked.

Full list: <https://docs.asciinema.org/manual/player/options/>

## Vendoring

The player is copied from `node_modules` into `public/vendor/`:

```bash
npm run vendor
```

`public/vendor/` is committed so deploys need no build step. Re-run the command after
upgrading `asciinema-player`, and commit the result. The CSP in `public/_headers` allows only
same-origin scripts, so a CDN `<script>` would be blocked by design.

## Privacy checklist

- [ ] No API keys, tokens, or passwords on screen
- [ ] No real names, patient data, or migration records
- [ ] No internal hostnames or customer identifiers
- [ ] Terminal history and prompt cleaned
- [ ] Recording reviewed end to end before publishing
