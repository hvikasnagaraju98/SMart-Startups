# SMart Startups — Quality Control (QC) Checklist

Every blueprint must pass **all** gates before receiving `reference-complete` or `published` status.

## 1. Identity & Consistency
- [ ] Single permanent ID (`SM-SXX-IXX`) matches across HTML, JSON, CSVs, MDs, and README
- [ ] Mandatory no-guarantee disclaimer appears on the page and in every downloadable file
- [ ] No duplicate/stale copies of pages or downloads remain unlinked or contradictory

## 2. Research, Sources & Assumptions
- [ ] Global and India market points cite primary/credible sources with publication year
- [ ] Competitor benchmark specs distinguish DOF/class differences accurately
- [ ] Every cost figure is shown as an indicative range (`low–high`), labeled INR, with verification badge
- [ ] Every unit-economics scenario reconciles mathematically (`sum(line items) == subtotal`)
- [ ] Zero invented emails, phone numbers, quotes, or guaranteed outcomes

## 3. Technical & Interactive Testing
- [ ] `node scripts/build.mjs` passes with zero schema or data errors
- [ ] All inline/external JS passes `node --check`
- [ ] Desktop (`1280×800`) and mobile (`390×844`) visual tests pass with zero horizontal overflow and zero console errors
- [ ] Interactive controls tested: module/attachment switcher, BOM summary/detail toggle, BOM route filter & search, scenario switcher, mobile hamburger menu
- [ ] All downloadable `.csv` and `.md` files return HTTP 200 and parse cleanly (`Import-Csv` row 1 = header)
- [ ] All external official portal links include `target="_blank" rel="noopener noreferrer"`

## 4. GitHub Pages, Accessibility & SEO
- [ ] Exact-case path match for every local asset and link; `.nojekyll` present
- [ ] Unique `<title>`, `<meta name="description">`, Open Graph tags, favicon, and single `<h1>`
- [ ] Skip link, keyboard focus rings, ARIA states, image `alt` text, and `prefers-reduced-motion` respected

## 5. Gaps Register
- [ ] Remaining real-world gaps (vendor RFQs, CAD drawings, engineer sign-off, live contact endpoint) explicitly documented
