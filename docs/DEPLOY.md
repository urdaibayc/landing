# Deploy

Everything here assumes the domain's DNS is already on Cloudflare (it is: registered at
Cloudflare, zone active).

## 1. Prerequisites

```bash
node --version      # 20 or newer
npx wrangler login  # opens the browser, one time
npx wrangler whoami # confirm the account
```

## 2. First deploy (workers.dev)

```bash
npm run check     # dry run, catches config errors
npm run deploy
```

Wrangler prints a URL like `https://landing.<your-subdomain>.workers.dev`. Open it and check:

- The page renders, light and dark mode both work.
- `/404` returns the 404 page.
- `curl -sI https://landing.<sub>.workers.dev | grep -i content-security` shows the CSP.

The apex redirect does nothing yet — `APEX_HOST` is still `example.com`.

## 3. Point the config at the real domain

Edit `wrangler.jsonc`:

```jsonc
"vars": {
  "APEX_HOST": "yourdomain.com",
  "CANONICAL_HOST": "www.yourdomain.com"
}
```

Then update the absolute URLs in:

- `public/index.html` — `<link rel="canonical">`, `og:url`, JSON-LD `url`
- `public/sitemap.xml` — `<loc>`
- `public/robots.txt` — `Sitemap:`

## 4. Attach the custom domains

In the dashboard: **Workers & Pages → landing → Settings → Domains & Routes → Add custom
domain.**

Add **both**:

1. `www.yourdomain.com` — this is the canonical site.
2. `yourdomain.com` — the apex. It has to be routed to the Worker too, otherwise the Worker
   never sees the request and cannot redirect it.

Cloudflare creates the DNS records and certificates automatically. Certificates usually
issue in a minute or two.

> **Conflict check:** if the apex already has `A`, `AAAA`, or `CNAME` records (an old host, a
> parking page), they will block the custom domain. Delete them first. The apex Worker record
> Cloudflare creates is a proxied `AAAA` to `100::`, which is normal.

Alternative for the apex: skip step 2 and add a **Redirect Rule** (Rules → Redirect Rules)
sending `yourdomain.com/*` to `https://www.yourdomain.com/$1` with a 301. That keeps DNS
records out of the Worker but moves the logic out of the repo. The Worker approach is
preferred here because the rule is versioned and testable.

## 5. Verify

```bash
curl -sI https://yourdomain.com | head -5      # expect 301 -> https://www.yourdomain.com/
curl -sI https://www.yourdomain.com | head -5  # expect 200
curl -sI https://www.yourdomain.com/photos/    # expect 404 page, not a crash
```

Check the redirect preserves path and query: `curl -sI https://yourdomain.com/about?x=1`
should point at `https://www.yourdomain.com/about?x=1`.

## 6. Continuous deploys (Workers Builds)

1. Push this repo to GitHub.
2. Dashboard → **Workers & Pages → landing → Settings → Builds → Connect**.
3. Build command: `npm ci && npm run vendor`
   Deploy command: `npx wrangler deploy`
   Root directory: `/`
4. Enable **preview deployments** for non-production branches.
5. Push to `main` → production. Push to any other branch → preview URL in the build output.

`npm run vendor` is only needed if `public/vendor/` is not committed. It is committed, so the
build command can be just `npm ci`; the vendor step keeps it honest either way.

## 7. Rollback and logs

```bash
npx wrangler deployments list
npx wrangler rollback [deployment-id]
npx wrangler tail            # live logs
npx wrangler versions list   # version history
```

Rollback is instant and does not require a rebuild.

## 8. Local vs remote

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
