# Imagery

Site photography lives here, optimised for web (compressed, appropriate sizes, `srcset` where useful).

**Selection rule:** primary register only — calm, light-filled, natural Canadian environments, candid human moments. Source from the working library indexed at `../../../Brand assets/Stock imagery/Image_Inventory.md`. The trades / industrial register is reserved for segment-targeted brochure collateral and **does not appear on the website**.

**Selection workflow:**

1. Read the page's image direction in `Website_Brief_v1.md` (per-page section).
2. Scan `Image_Inventory.md` and shortlist 2–3 candidates per slot from the text.
3. Open only the finalists to verify crop and composition.
4. Optimise: WebP or AVIF preferred; JPEG fallback. Compress aggressively. Provide `srcset` for hero images.
5. Save into this folder with descriptive filenames (e.g., `home-mission-light.webp`, not `IMG_2841.jpg`).
6. Add `alt` text in Canadian English to every image.

**Where there is no clean library match,** use a descriptive placeholder in the HTML rather than forcing a substitution — for example:

```html
[PLACEHOLDER: still water with reflections, full-bleed]
```

Flag those gaps to Corey.

**Headshots** (team page) live in this folder too. The treatment from the agency build is worth keeping: black and white, consistent crops, neutral grey backdrop. If headshots are not in the working library, they need to be sourced from each team member.
