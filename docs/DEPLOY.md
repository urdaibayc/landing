# Deploy

Everything here assumes the `urdaibayc.com` DNS zone is active on Cloudflare (confirmed:
nameservers `garrett.ns.cloudflare.com` and `lady.ns.cloudflare.com`).

## 1. Prerequisites

```bash
node --version      # 20 or newer
npx wrangler login  # opens the browser, one time
npx wrangler whoami # confirm the account
```

## 2. Clean up conflicting DNS records for `urdaibayc.com`

`wrangler.jsonc` already declares both custom domains under `routes`:

```jsonc
"routes": [
  { "pattern": "www.urdaibayc.com", "custom_domain": true },
  { "pattern": "urdaibayc.com", "custom_domain": true }
]
```

Right now, DNS lookups show existing proxied `A` and `AAAA` records on **both** `urdaibayc.com`
and `www.urdaibayc.com`. Before attaching Custom Domains (either via `npm run deploy` or
the dashboard), check **Cloudflare Dashboard → `urdaibayc.com` → DNS → Records**:

| Type | Name | Target / Value | Proxy | Action |
| --- | --- | --- | --- | --- |
| `A` / `AAAA` / `CNAME` | `@` (`urdaibayc.com`) | Any old origin / parking IP | Any | **Delete** so Worker Custom Domain can own `@` |
| `A` / `AAAA` / `CNAME` | `www` | Any old origin / parking IP | Any | **Delete** so Worker Custom Domain can own `www` |
| Worker | `www.urdaibayc.com` | Worker `landing` | Proxied | Created automatically by Wrangler / Custom Domains |
| Worker | `urdaibayc.com` | Worker `landing` | Proxied | Created automatically by Wrangler / Custom Domains (`src/worker.js` returns 301 → `www`) |
| `CNAME` or Worker | `data` | Future migration data Worker | Proxied | Add later when `data.urdaibayc.com` launches (`docs/DATA-SERVICE.md`) |
| `MX` / `TXT` | `@` | Cloudflare Email Routing | DNS only | Created automatically if you enable Email Routing for `hello@urdaibayc.com` |

> **Why delete old `A`/`AAAA`/`CNAME` records first?** Cloudflare will refuse (or stall) a
> Worker Custom Domain if a conflicting `A`, `AAAA`, or `CNAME` record already exists on the
> same hostname. When Cloudflare creates a Custom Domain record, it shows up in DNS as a
> `Worker` record (or proxied `AAAA 100::` placeholder in raw DNS lookups).

## 3. First deploy (from local to Cloudflare)

```bash
npm run check     # dry run, catches config errors
npm run deploy    # deploys Worker, static assets, and attaches routes
```

Wrangler deploys the `landing` Worker, uploads `./public`, and registers `www.urdaibayc.com`
and `urdaibayc.com` as Custom Domains. Certificates usually issue in a minute or two.

To test on `*.workers.dev` **without** touching `urdaibayc.com` yet, temporarily remove or
comment out `routes` in `wrangler.jsonc` before running `npm run deploy`.

Alternative for the apex: remove `urdaibayc.com` from `routes` in `wrangler.jsonc` and add a
**Redirect Rule** (Rules → Redirect Rules) sending `urdaibayc.com/*` to
`https://www.urdaibayc.com/$1` with a 301. The Worker approach is preferred here because the
redirect rule stays versioned in `src/worker.js` and testable locally.

## 4. Verify

```bash
curl -sI https://urdaibayc.com | head -5      # expect 301 -> https://www.urdaibayc.com/
curl -sI https://www.urdaibayc.com | head -5  # expect 200
curl -sI https://www.urdaibayc.com/photos/    # expect 404 page, not a crash
curl -sI https://www.urdaibayc.com | grep -i content-security
```

Check the redirect preserves path and query: `curl -sI "https://urdaibayc.com/about?x=1"`
should point at `https://www.urdaibayc.com/about?x=1`.

## 5. Continuous deploys (Workers Builds)

1. Push this repo to GitHub (`https://github.com/urdaibayc`).
2. Dashboard → **Workers & Pages → landing → Settings → Builds → Connect**.
3. Build command: `npm ci && npm run vendor`
   Deploy command: `npx wrangler deploy`
   Root directory: `/`
4. Enable **preview deployments** for non-production branches.
5. Push to `main` → production. Push to any other branch → preview URL in the build output.

`npm run vendor` is only needed if `public/vendor/` is not committed. It is committed, so the
build command can be just `npm ci`; the vendor step keeps it honest either way.

## 6. Rollback and logs

```bash
npx wrangler deployments list
npx wrangler rollback [deployment-id]
npx wrangler tail            # live logs
npx wrangler versions list   # version history
```

Rollback is instant and does not require a rebuild.

## 7. Local vs remote

```bash
npm run dev       # local workerd, fast, no account needed
npm run preview   # runs on Cloudflare's network with real bindings
```

Use `preview` when testing something that depends on Cloudflare behaviour (headers, caching,
custom domains).

## Troubleshooting

### `npm install` skips esbuild / workerd postinstall

npm 11.19+ blocks install scripts by default. If `wrangler` fails to start right after a fresh
install:

```bash
npm install-scripts approve esbuild workerd
npm rebuild esbuild workerd
```

This is a local-machine quirk; CI images usually run an older npm and are unaffected.

### Custom domain stuck on "pending"

Usually a conflicting DNS record. Check for `A`/`AAAA`/`CNAME` on the same name and delete
them. Certificate issuance is normally under two minutes.
