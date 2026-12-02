# Roadmap

## Done

- [x] Repo, Worker config, static assets pipeline
- [x] Page structure, copy draft, light/dark design
- [x] Apex → `www` redirect in `src/worker.js`
- [x] Security and cache headers (`public/_headers`)
- [x] Photo gallery placeholders
- [x] asciinema player vendored, lazy-loaded, empty state
- [x] Documentation set

## Now — launch the site

- [ ] Fill `[NAME]`, email, GitHub, LinkedIn
- [ ] Name the NGOs, AI firm, marketing firm, bootcamp, institutions
- [ ] Write the clinical practice focus line
- [ ] Decide on the "freelance" wording and the timeline gaps (`docs/CONTENT.md`)
- [ ] Replace `example.com` in `wrangler.jsonc`, `index.html`, `sitemap.xml`, `robots.txt`
- [ ] Delete the draft banner in `public/index.html`
- [ ] `npm run placeholders` returns nothing
- [ ] Deploy to `workers.dev`, then attach `www` and apex (`docs/DEPLOY.md`)
- [ ] Add `public/cv.pdf`
- [ ] Add `public/og-image.png` (1200×630) and uncomment the OG tags

## Next — content

- [ ] Six photos, with consent (`docs/PHOTOS.md`)
- [ ] One or two asciinema recordings (`docs/ASCIINEMA.md`)
- [ ] Fill the two placeholder project cards
- [ ] Write up PIDASI as a project, not just a bullet
- [ ] Add a methodology note for the migration project

## Next — infrastructure

- [ ] Push to GitHub, connect Workers Builds, enable preview deployments
- [ ] Cloudflare Web Analytics (cookieless, no banner needed)
- [ ] Email Routing: `hello@yourdomain.com` → inbox
- [ ] Optional: contact form via Worker + Turnstile
- [ ] Optional: `www` → apex decision revisited if the site moves

## Later — data service

Full plan: [`docs/DATA-SERVICE.md`](DATA-SERVICE.md)

- [ ] Confirm `data.yourdomain.com`
- [ ] GCP project, BigQuery, Cloud Storage, Cloud Run
- [ ] Codebook before SQL
- [ ] Aggregate-only public view; Access on the private view
- [ ] Small-cell suppression (k ≥ 10) encoded in the models
- [ ] Link the project from the main site

## Other current projects — template

Use this to add a project to `#projects` and to this file.

```md
### [Project name]

- **One line:** what it is and who it serves.
- **My role:** what I actually did.
- **Stack:** tools that matter, not a full list.
- **Status:** active / paused / done.
- **Link:** public page, repo, or "private — available on request."
- **What it proves:** the one sentence a reader should take away.
```

Candidates worth writing up, based on the experience section:

- PIDASI — first giftedness intervention model in Mexico City, ran 7+ years.
- Migration data integration — current, with a public aggregate page.
- Teaching data science to international cohorts — curriculum and outcomes.
- AI voice latency work — TTS/STT/LLM pipeline metrics for call centers.
