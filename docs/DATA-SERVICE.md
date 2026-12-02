# Migration data service

Planning doc for the current social-service project and the subdomain that will present it.
Nothing here is built yet; this is the shape to build toward.

## Context

- Social service with an NGO.
- Topic: migration from Mexico to the US, and from Latin America into Mexico.
- Scope: integrate ten years of records the organization has collected.
- Status: work proposal for the next two months has been submitted.

The deliverable is not "a dashboard." It is **a defensible reading of ten years of
heterogeneous records**, plus a place to show it.

## Subdomain

Recommended: **`data.yourdomain.com`**

- It is a durable home for this project and any future ones (`/migration`, `/projects/...`)
  rather than a one-off `migracion.` that has to be renamed later.
- Spanish-facing content can live at `/migracion` without a second domain.
- If the NGO wants its own brand later, a dedicated hostname can point at the same service.

Alternatives: `migracion.yourdomain.com` (clearer, narrower) or
`proyectos.yourdomain.com` (broader, vaguer). Pick `data.` unless the NGO has a naming
preference.

## Two audiences, two access levels

This is the decision that shapes everything else.

| Audience | What they see | Access |
| --- | --- | --- |
| Public | Aggregate story: flows, years, regions, headline findings | Open |
| NGO / collaborators | Filterable records, methodology, data quality, exports | Cloudflare Access (SSO) |

Do not put the raw dataset behind a public page with a "please don't share" note. Migration
data can identify vulnerable people; access control is not optional.

## Architecture options

### A. Cloudflare-only

Worker + D1 (SQLite) or R2 for files, static charts, Access for the private view.

- **Pros:** one platform, one deploy, cheap, already in use.
- **Cons:** D1 is not an analytics warehouse; ten years of records with joins and ad-hoc
  queries will strain it. You would be rebuilding aggregation by hand.

### B. GCP analytics

Cloud Storage (raw) → BigQuery (warehouse) → Looker Studio (dashboards), Cloud Run for any API.

- **Pros:** BigQuery is built for exactly this; Dataform/dbt for transforms; Looker Studio is
  free and fast to iterate; you already have GCP.
- **Cons:** two platforms to secure; Looker Studio embeds are clunky to style.

### C. Hybrid — recommended

```
Cloud Storage (raw, versioned)
        │
        ▼
BigQuery  ──  Dataform / dbt models  ──  tests + docs
        │
        ├──► Cloud Run API (aggregates only, cached)
        │
        └──► Looker Studio (internal exploration)

Cloudflare
  ├── data.yourdomain.com  → Worker (public summary, static + API calls)
  ├── Access in front of /internal and the API's private routes
  └── DNS / TLS / caching
```

- BigQuery does the heavy lifting.
- A small Cloud Run service exposes **aggregates only**; the public page never queries raw
  tables.
- Cloudflare Access protects anything non-public, using Google as the identity provider.
- The public page can be a Worker with static assets, same pattern as this site.

Cost: BigQuery's free tier (10 GB storage, 1 TB queries/month) covers this comfortably; Cloud
Run scales to zero; Cloudflare Access is free for small teams.

## Data work (the part that decides whether this succeeds)

Ten years of NGO records means ten years of drift: renamed columns, changed categories,
inconsistent geography, duplicate people, missing years, spreadsheets with merged cells.

1. **Inventory.** Every file, sheet, and system. Who owns it, what it covers, how it was
   collected, known gaps.
2. **Profile.** Row counts, date ranges, null rates, value distributions per column.
3. **Codebook.** One documented meaning per field, in Spanish and English. This is the
   deliverable the NGO will actually reuse.
4. **Normalize.** Dates to ISO, geography to a fixed hierarchy (country → state → municipality),
   categories to a controlled vocabulary.
5. **Entity resolution.** Deduplicate people/cases without merging distinct people. Document
   the rule; report the match rate.
6. **Pipeline.** Versioned, repeatable, idempotent. Raw stays immutable; every transform is
   reproducible.
7. **Quality report.** What is solid, what is estimated, what is missing. Publish the caveats
   next to the numbers, not in a footnote.

## Privacy and ethics

Migration data is among the most sensitive categories there is. Treat the default as "do not
publish."

- **Aggregate before publishing.** No row-level data on the public page.
- **Small-cell suppression.** Hide any group below a threshold (k ≥ 10, ideally 20). A single
  record in a municipality is a person.
- **No precise geography.** State or region, not address or neighborhood.
- **No names, IDs, phone numbers, or case notes** anywhere in the analytics layer.
- **Separate identifiers.** If longitudinal linkage is needed, use a salted hash, not the
  original ID.
- **Access logs.** Know who opened the private view and when.
- **Retention.** Agree with the NGO how long the working copy lives and delete it after.
- **Review.** Have the NGO sign off on the public aggregates before they go live.

## Two-month plan (8 weeks)

| Week | Deliverable |
| --- | --- |
| 1 | Data inventory + access agreements + privacy rules signed off |
| 2 | Schema map and bilingual codebook (v1) |
| 3–4 | Ingestion into BigQuery; normalization; first quality report |
| 5 | Entity resolution + documented match rate; caveats list |
| 6 | Aggregate models; internal Looker Studio views for the NGO |
| 7 | Public page at `data.yourdomain.com` (aggregates only) + Access on the private view |
| 8 | Handover: docs, queries, refresh instructions, review with the NGO |

Adjust to the proposal you submitted; this is the technical spine, not the contractual one.

## Implementation todos

- [ ] Confirm subdomain name with the NGO (`data.` vs `migracion.`)
- [ ] Get written data-sharing and privacy agreement
- [ ] Create GCP project, enable BigQuery, Cloud Storage, Cloud Run
- [ ] Set up a versioned raw bucket (`gs://.../raw/YYYY-MM-DD/`)
- [ ] Build the codebook before writing any SQL
- [ ] Stand up Dataform/dbt with tests on every model
- [ ] Define the small-cell suppression rule and encode it in the aggregate models
- [ ] Build the public page as a second Worker (`data/` directory or separate repo)
- [ ] Put Cloudflare Access in front of `/internal` and private API routes
- [ ] Add the project to the main site's `#projects` section
- [ ] Write a short methodology page — the caveats are part of the product
- [ ] Schedule the refresh job (Cloud Scheduler) and document who runs it

## What not to do

- Do not publish a map at municipality level with raw counts.
- Do not put the dataset in a public R2 bucket "temporarily."
- Do not build the dashboard before the codebook. It will be rebuilt.
- Do not mix the NGO's brand and yours on the same page without agreeing who owns the output.
