# SMart Startups — Website Integration & Customer Dashboard Plan (`v2.0`)

> **Important:** No payment gateway, user authentication backend, or paid-report public hosting has been implemented. Public GitHub Pages repositories expose every committed file—**never commit real paid customer deliverables (`FILES 02–06`) to a public static repo once monetized.**

---

## 1. How Every Opportunity Connects to the Website

Each opportunity conforms to `templates/opportunity-package.schema.json` and exposes:
- Opportunity Name, ID (`SM-SXX-IXX`), Sector (`01 / 02 / 03`), Industry, Delivery Type
- Short plain-language description
- **Free Preview (`FILE 01`)** — publicly viewable/downloadable
- **Paid Package Metadata (`FILES 02–06`)** — titles, page counts, table of contents, tier badge (`PAID` / `PAID / PREMIUM`), **without exposing full gated content on a public repo**
- Product blueprint preview image/diagram + workflow preview
- Research reference summary, Version number, Preparation date, Last Verified date, Mandatory disclaimer

## 2. Recommended Storage Split (When Moving to Live Paid Access)

```mermaid
flowchart LR
  Public["Public Static Site (GitHub Pages)"] -->|"Always public"| Free["FILE 01 Preview + Metadata + Watermarked Diagram Preview"]
  Auth["Future Auth + Checkout (Approval Required)"] --> Verify["Server-Side Entitlement Check"]
  Verify --> Private["Private Object Storage / Private Google Drive (FILES 02-06 PDF/XLSX/DXF)"]
  Private -->|"Signed time-limited URL"| Dash["Customer Dashboard Download"]
```

- **Public GitHub Pages:** Hosting `index.html`, sector catalog, blueprint overview cards, `FILE 01` free previews, templates/standards docs, SEO metadata.
- **Private Storage (Future — Choose With Approval):** Cloudflare R2 / Supabase Storage / AWS S3 / Private Drive folder (never public links!) holding finalized customer PDFs, live financial `.xlsx`/Sheets copies, and CAD packs.
- **Customer Dashboard (Future — Phase After Approval):** Simple authenticated portal showing: *My Purchased Opportunities → Opportunity ID → FILE 01–06 download buttons + Version history + Update notices*.

## 3. UI Branding Tokens Updated (`assets/css/tokens.css`)
- **Saffron (`#FF7A00`)** — primary brand spark & highlights
- **White (`#FFFFFF`)** — clean reading surface
- **Green (`#009B1F`)** — verified status, local sourcing & **`FREE` tier badge**
- **Blue (`#1D4ED8` / `#1E3A8A`)** — engineering blueprint accents & **`PAID` tier badge**
- **Gold (`#D97706` / `#B45309`)** — **`PREMIUM` tier badge**, conceptual stamps & review gates
- **Zero red as primary design colour.**

## 4. Integration Safety Gates
- Do NOT wire payment processing (Razorpay/Stripe/UPI) without explicit owner approval, GST/invoicing advice, and legal Terms/Privacy/Refund policy.
- Keep `SM-S01-I01` live URLs working intact while future opportunities are added cleanly via `data/catalog.json` and `scripts/build.mjs`.

---
*SMart Startups Website Integration Plan · v2.0 · Updated 2026-12-31*
