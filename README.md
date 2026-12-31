# SMart Startups

Practical research, education, and standardized manufacturing blueprints—built for founders, workshops, and learners turning real-world ideas into buildable products.

## Current Development Focus

**Sector 01 · Idea 01 — Modular 6-Axis Robotic Arm (`SM-S01-I01`)** is the **Master Reference Blueprint** and reusable template for the entire SMart Startups platform. Sectors 02 and 03 remain in the strategic roadmap and are intentionally paused until `SM-S01-I01` is approved as complete.

## Platform Architecture

| Path | Purpose |
| --- | --- |
| `index.html` | Canonical landing page (uses shared design tokens & JS shell) |
| `blueprints/s01-01-robotic-arm.html` | Generated static Master Reference page for `SM-S01-I01` |
| `data/blueprints/s01-01-robotic-arm.json` | Single source of truth for `SM-S01-I01` content, BOM, & unit economics |
| `data/catalog.json` | Platform registry of sectors & ideas |
| `data/i18n/` | English primary (`en.json`) + future Kannada slot (`kn.json`, disabled) |
| `downloads/s01-01-robotic-arm/` | Complete 7-file downloadable package (MD research, BOM CSV, unit-economics CSV, workshop/safety, regulatory, launch scripts, quick spec & interface sheet) |
| `assets/css/` | Shared design tokens (`tokens.css`) & component styles (`components.css`) |
| `assets/js/` | Shared shell, accessible range-bar charts, bilingual hook & blueprint interactions |
| `assets/img/smart-startups-logo.png` | Optimized transparent logo (161 KB, URL-safe filename) |
| `templates/` | JSON Schema (`blueprint.schema.json`), starter JSON & 6 doc templates |
| `docs/standards/` | Research methodology, documentation standards, component architecture, onboarding & QC checklist |
| `scripts/build.mjs` | Zero-dependency validator & static page/CSV generator |
| `smart_startups_home.html` / `smart_startups_robotic_arm.html` | Legacy redirects preserving old links |

## Build & Local Preview

Requires Node.js (no `npm install` needed):

```powershell
# Validate schema, regenerate BOM/unit-economics CSVs & static blueprint HTML
node scripts/build.mjs

# Preview locally
npx serve .   # or any static HTTP server
```

## GitHub Pages Deployment

The repository includes `.nojekyll` and exact-case URL-safe asset paths for clean static serving from GitHub Pages.

## Disclaimer

SMart Startups provides ideas, research, education, and structured guidance only—never guaranteed business success, revenue, funding, grants, approvals, or returns. Technical specifications, market benchmarks, and cost estimates are indicative references requiring independent validation. Customers remain responsible for their own due diligence, safety verification, regulatory compliance, and business decisions.
