# Content

The page is one file: `public/index.html`. This doc is the inventory and the rules, so edits
stay consistent.

## Sections

| Order | Section | Purpose |
| --- | --- | --- |
| — | Hero | Name, positioning line, four links |
| — | Proof strip | Four numbers/facts, scanned in two seconds |
| 01 | About | Three paragraphs: psychology, the pivot, the through-line |
| 02 | Experience | Two groups: Data & engineering, Psychology & education |
| 03 | Projects | Migration project (live) + placeholders |
| 04 | Work | Photo gallery |
| 05 | Code | asciinema recordings |
| 06 | Background | Education, certifications, languages |
| 07 | Contact | Email + what you're open to |

## Tone rules

- **First person, plain language.** No "passionate about leveraging synergies."
- **Specific beats impressive.** "Two to three workshops a year, five to ten days each" is
  stronger than "extensive workshop experience."
- **Psychology is not a preamble.** It is half the story, not a career change footnote.
- **Dates are honest.** Concurrent roles are labelled Remote / Seasonal rather than defended
  in prose.
- **Short paragraphs.** Three sentences is the ceiling for the About section.

## Placeholders still open

| Placeholder | Where | Notes |
| --- | --- | --- |
| `[NAME]` | title, hero, header, footer, JSON-LD | Appears 6 times |
| `[hello@yourdomain.com]` | hero, contact | Use Email Routing for `hello@` |
| `[GITHUB_URL]`, `[LINKEDIN_URL]` | hero, footer | |
| `[AI FIRM]`, `[MARKETING FIRM]`, `[BOOTCAMP]` | experience | Employer names |
| `[NGO]` ×2, `[4 ORGANIZATION NAMES]` | experience | The NGO block is currently a footnote |
| `[FOCUS AREA ...]` | clinical practice | One line: therapy, assessment, supervision |
| `[YEARS]`, `[ONE LINE ...]` | NGO programs | |
| `[PROJECT NAME]`, `[Year]`, `[Tags]` | projects | Two cards to fill |
| `[INSTITUTION]`, `[UNIVERSITY]`, `[BOOTCAMP]` | background | |
| `[DATA SCIENCE / ANALYTICS / AI ROLES]` | contact | What you're open to |

Run `npm run placeholders` to list them with line numbers.

## Open questions

1. **"Freelance" in the About paragraph** — currently used once, to explain overlapping dates.
   Keep or drop?
2. **Timeline gaps** — Sep 2019–Mar 2022, Aug 2022–May 2023, and Apr 2026–today. Clinical
   practice and the two degrees plausibly cover the first two. Decide whether to address the
   last one.
3. **Special education duration** — Oct 2016–Feb 2019 is two years and four months. The copy
   says "three years"; consider "over two years" if you want it exact.
4. **NGOs** — four names and rough years would let the block stand on its own instead of
   reading as a footnote.
5. **Certifications** — three 2023 certificates sit next to 2025–26 degrees. Keep all three,
   or drop the Neo4j one for tightness?

## Editing rules

- Keep `id` attributes (`#about`, `#experience`, …) — the header nav depends on them.
- New experience entries follow the same shape:

  ```html
  <article class="entry">
    <div class="entry-meta">
      <span class="entry-date">Mon YYYY–Mon YYYY</span>
      <span class="entry-place">City or Remote</span>
    </div>
    <div class="entry-body">
      <h3>Role · <span class="org">Organization</span></h3>
      <p>One or two sentences. Outcome first, tools second.</p>
    </div>
  </article>
  ```

- Use `<h2>` for section titles and `<h3>` for entries; don't skip levels.
- Any new absolute URL must be updated in `sitemap.xml` / `robots.txt` too.
