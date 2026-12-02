# Photos

The gallery lives in the `#photos` section of `public/index.html`. Each frame is a `<figure>`
with a dashed placeholder box; swap the box for an `<img>`.

## Adding a photo

1. Put the file in `public/photos/`.
2. Name it `subject-year.jpg` — `workshop-2024.jpg`, `teaching-2025.jpg`.
3. Replace the placeholder:

```html
<figure class="shot">
  <div class="shot-img">
    <img
      src="/photos/workshop-2024.jpg"
      alt="[Who, doing what, where, year]"
      width="1600"
      height="1200"
      loading="lazy"
      decoding="async"
    />
  </div>
  <figcaption>Workshop, 2024</figcaption>
</figure>
```

Keep the `width`/`height` attributes — they reserve space and stop the page from jumping as
images load.

## Sizes and formats

| Use | Target |
| --- | --- |
| Long edge | 1600 px (1200 px is fine for a 4:3 grid tile) |
| File size | under 250 KB |
| Format | WebP or AVIF first, JPEG fallback |
| Aspect ratio | 4:3 — the CSS enforces it with `object-fit: cover` |

ImageMagick is available locally:

```bash
# WebP
magick input.jpg -resize '1600x1600>' -quality 82 public/photos/workshop-2024.webp

# AVIF
magick input.jpg -resize '1600x1600>' -quality 55 public/photos/workshop-2024.avif
```

Then reference the file you actually produced.

## Alt text

Alt text describes the image for people who cannot see it, not the caption for search engines.

- Good: `Facilitator standing at a whiteboard, explaining a diagram to eight teachers.`
- Bad: `workshop image`
- Decorative only: `alt=""` — but almost nothing here is decorative.

## Consent and privacy

This is the part that matters most, given the clinical and NGO work.

- **Written consent** for any identifiable person, especially students, minors, and anyone in a
  vulnerable situation. Verbal consent is not enough.
- **No clinical material.** No session rooms with clients, no documents with names, no
  whiteboards showing case notes.
- **Blur or crop faces** when consent is unclear or impractical.
- **No documents in frame.** Papers, screens, and badges leak names and data.
- **Check backgrounds** — a laptop screen in the corner can undo the rest of the photo.

When in doubt, use a photo of the room, the materials, or the work itself rather than people.

## Performance

Six images at ~150 KB is ~900 KB on a cold visit — acceptable with lazy loading, since they
sit below the fold. If the gallery grows past ~12 images, consider Cloudflare Images
(automatic resizing and format negotiation) or moving originals to R2.

Originals belong outside the repo; only the resized, approved versions go in `public/photos/`.
