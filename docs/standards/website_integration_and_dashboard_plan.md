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

## 2. Recommended Storage Split & Deferred Option Comparison

> **Deferred by owner decision:** Do NOT purchase or configure any paid storage, authentication, or payment services yet. All paid files (`FILES 02–06`) must stay strictly private until proper authentication and purchase authorisation are approved.

```mermaid
flowchart LR
  Public["Public Static Site (GitHub Pages)"] -->|"Always public"| Free["FILE 01 Preview + Metadata + Watermarked Diagram Preview"]
  Auth["Future Auth + Checkout (Approval Required)"] --> Verify["Server-Side Entitlement Check"]
  Verify --> Private["Private Object Storage / Private Google Drive (FILES 02-06 PDF/XLSX/DXF)"]
  Private -->|"Signed time-limited URL"| Dash["Customer Dashboard Download"]
```

### Private Paid-Document Storage & Auth Options Comparison (Zero Configured Yet)

| Option | Free / Entry Tier | Security & Download Gating | Payment / Auth Pairing | Best Fit |
| --- | --- | --- | --- | --- |
| **Cloudflare R2 + Workers** | 10 GB storage, **zero egress fees** (verify current pricing before use) | Private buckets + short-lived signed URLs after entitlement check | Cloudflare Workers + external auth (Clerk / Supabase / Auth0) + Razorpay webhook | Lowest long-term bandwidth cost for large PDF/CAD bundles |
| **Supabase Auth + Storage** | Free tier (~500 MB DB / 1 GB file storage — verify live limits) | Built-in Auth + Row-Level Security (RLS) policies + signed download URLs | All-in-one Postgres (`purchases` table) + Razorpay/Stripe webhook Edge Function | Fastest integrated customer dashboard MVP |
| **Private Google Drive + Backend Proxy** | Included with Google Drive (15 GB free — verify limits) | Keep Drive files private; **never** share "Anyone with link"; backend fetches & streams only to authorized buyers | Custom Node/Worker + OAuth service account + `purchases` DB | Simplest zero-migration option if team already authors in Docs/Sheets |
| **AWS S3 + CloudFront Signed URLs** | Pay-as-you-go (limited 12-mo free tier) | Enterprise IAM + Origin Access Control + signed URLs | Cognito/custom auth + Lambda webhook | Best only at large enterprise scale / multi-region SLA |

### Mandatory Security Rules (Before Launching Paid Downloads)
1. **Never** commit final paid `FILES 02–06` PDFs/XLSX/CAD bundles to a public GitHub repository.
2. **Never** rely on hidden/obscure URLs or client-side JavaScript checks as access control.
3. Require **server-side entitlement verification** (`user_id` + `opportunity_id` + verified paid order) before issuing a short-lived signed download URL.
4. Keep `tests/fixtures/validation-packages/` strictly internal and blocked from public HTML links (enforced automatically by `scripts/validate-master-system.mjs` in CI).
5. Obtain CA/legal review of **GST invoicing, Terms, Privacy Policy, and Refund Policy** before wiring live Razorpay/Stripe/UPI checkout.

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
