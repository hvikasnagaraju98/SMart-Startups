# SMart Startups — Reusable Website Component Architecture

## Design Philosophy
Zero heavy frontend frameworks, zero npm build dependencies, 100% static GitHub Pages output — with a single JSON source of truth per idea and a tiny zero-dependency Node.js static builder (`scripts/build.mjs`).

```mermaid
flowchart LR
  Tokens["assets/css/tokens.css + components.css"] --> Builder["scripts/build.mjs"]
  Schema["templates/blueprint.schema.json"] --> Validate["Validation Check"]
  Data["data/blueprints/<slug>.json"] --> Validate
  Data --> Builder
  Catalog["data/catalog.json"] --> Builder
  I18N["data/i18n/en.json"] --> Builder
  Builder --> HTML["blueprints/<slug>.html (Static SEO-ready HTML)"]
  AssetsJS["assets/js/site-shell.js + charts.js + blueprint-interactions.js + i18n.js"] --> HTML
```

## Shared Assets
- **`assets/css/tokens.css`** — Central CSS custom properties (brand orange/green, neutrals, verification badge colors, glass elevation, radii, motion, z-index).
- **`assets/css/components.css`** — Reusable card, badge, table scroll wrapper, active tab/filter, section jump rail, focus ring, `prefers-reduced-motion`, and print styles.
- **`assets/js/site-shell.js`** — Mobile menu toggle/auto-close, scroll-reveal observer, and section-rail active highlight.
- **`assets/js/blueprint-interactions.js`** — Reusable controller for interactive module/attachment switcher, BOM summary-vs-detail toggle, route filter + live search, and unit-economics scenario switcher.
- **`assets/js/charts.js`** — Accessible zero-dependency horizontal range-bar charts (`role="img"`, `aria-label`) for BOM sourcing split & unit-economics scenario comparison.
- **`assets/js/i18n.js`** — Lightweight English-first translation hook reading `data-i18n` keys (ready for future `kn.json` activation without changing HTML structure or breaking gradient spans).

## Adding a Future Idea Without Redesigning
1. Copy `templates/idea_blueprint.template.json` → `data/blueprints/<slug>.json`.
2. Fill in the standardized documentation files under `downloads/<slug>/` using `templates/docs/*`.
3. Add 1 entry to `data/catalog.json`.
4. Run `node scripts/build.mjs` to generate `blueprints/<slug>.html`.
5. Run the QC checklist (`docs/standards/quality_control_checklist.md`).

*Note: All generated pages work both on GitHub Pages (`https://`) AND when opened directly from disk (`file://`) because content is pre-rendered into static HTML.*
