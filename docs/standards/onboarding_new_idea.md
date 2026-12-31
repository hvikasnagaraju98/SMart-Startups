# SMart Startups — Future Idea Onboarding Guidelines

*Use this guide only when leadership approves starting a new idea. Do not add new ideas or sectors prematurely.*

## Step-by-Step Onboarding

1. **Assign ID & Slug**
   - Format: `SM-SXX-IXX` and `sXX-XX-short-name` (confirm no collision in `data/catalog.json`).
2. **Create Working Branch**
   - Branch off updated `main`: `git checkout -b feat/sXX-XX-short-name`.
3. **Clone Templates**
   - Copy `templates/idea_blueprint.template.json` → `data/blueprints/<slug>.json`.
   - Copy all 6 files from `templates/docs/` → `downloads/<slug>/`.
4. **Execute Research (Follow Methodology)**
   - Complete global + India market context, 4–6 competitor benchmarks, component-level BOM, indicative INR unit economics, regulatory/safety standards, and official govt scheme portals.
   - Assign verification badges and `accessDate` to every source.
5. **Register in Catalog**
   - Update `data/catalog.json` with the new idea's metadata and URL `blueprints/<slug>.html`.
6. **Build Static Page**
   - Run `node scripts/build.mjs` (validates schema, math reconciliation, and writes `blueprints/<slug>.html`).
7. **Run Phase 4 Quality Control**
   - Complete every checkbox in `docs/standards/quality_control_checklist.md`.
8. **Open Pull Request**
   - Push branch, open PR with QC summary and Gaps Register. Do not merge without explicit approval.
