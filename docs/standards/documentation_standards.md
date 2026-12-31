# SMart Startups — Documentation Standards

## Naming & ID Convention
- **Permanent Idea ID:** `SM-S{sector:02d}-I{idea:02d}` (e.g., `SM-S01-I01`)
- **URL / Folder Slug:** `s{sector:02d}-{idea:02d}-{short-kebab-name}` (e.g., `s01-01-robotic-arm`)
- **Filenames:** lowercase, hyphens or underscores, **no spaces** (URL-safe on GitHub Pages)
- **Single source of truth:** Structured idea data lives in `data/blueprints/<slug>.json`; generated HTML lives in `blueprints/<slug>.html`

## Mandatory Elements on Every Page & Download
1. Idea ID (`SM-SXX-IXX`), sector label, version number, and `Last Verified` ISO date (`YYYY-MM-DD`)
2. Full **no-guarantee disclaimer** (clearly visible without needing to scroll inside hidden modals)
3. Verification badges on market KPIs, competitor specs, cost ranges, standards, and schemes
4. Explicit **Gaps Register** listing what requires real-world validation (quotes, CAD, PE review)

## CSV Rules
- **Row 1 MUST be the column header row** (so Excel, Google Sheets, and scripts parse/filter cleanly).
- Place the disclaimer in a clearly separated final row after one blank line.
- Use UTF-8 encoding and numeric columns (`Cost Low (INR)`, `Cost High (INR)`, `Qty`) without embedded currency symbols or commas inside raw numbers.

## Markdown Rules
- Proper Markdown headings (`#`, `##`, `###`), pipe tables (`| --- |`), bullet lists, and clickable `[text](https://...)` URLs.
- Keep line endings consistent (LF preferred).

## Language Standard (English Primary, Bilingual-Ready)
- Primary content is English (`lang="en"`).
- UI labels use `data-i18n="key"` mapped in `data/i18n/en.json`.
- Do not mix half-translated strings; Kannada (`kn.json`) stays disabled until a complete, reviewed translation exists.
