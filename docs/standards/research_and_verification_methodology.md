# SMart Startups — Research & Verification Methodology

## Core Principle
Every factual statement published by SMart Startups must clearly distinguish **verified external facts** from **indicative engineering/business planning estimates**. Zero fabricated statistics, zero hype, and zero guaranteed outcome claims.

## Verification Status Taxonomy

| Badge Code | UI Label | When to Use | Required Metadata |
| --- | --- | --- | --- |
| `verified-portal` | Verified Portal | Direct official government or standards-body portal link checked live | URL + `lastChecked` / `accessDate` |
| `published-std` | Published Standard | Named international or Indian standard (ISO, IEC, BIS/IS) | Standard number + year + governing body |
| `benchmark` | Benchmark | Publicly published market report or competitor specification/price | Publisher + year + URL |
| `indicative` | Indicative Estimate | SMart Startups engineering, BOM, or unit-economics planning range | Range (low–high), currency, assumptions |
| `to-verify` | Verify Before Buying | HSN codes, local duties, BIS QCO status, or site-specific rules | Explicit verification action note |

## Source Hierarchy (Highest to Lowest Preference)
1. Official government portals (`gov.in`, `org.in`), standards bodies (`iso.org`, `bis.gov.in`, `iec.ch`), and primary statistical bodies (`ifr.org`)
2. Official manufacturer datasheets and documentation
3. Reputable industry publications and distributor pricing pages (for *indicative* price bands only)
4. Internal engineering estimates (always tagged `indicative`)

## Research Workflow Per Idea
1. Scope freeze (what the idea *is* and *is not*).
2. Gather primary global + Indian market indicators with publication years.
3. Benchmark 4–6 real reference products spanning entry to industrial tiers.
4. Draft architecture & component-level BOM ranges (low–high, never false single-point precision).
5. Map regulatory standards, safety hazards, HSN categories, and relevant government schemes.
6. Record every unresolved assumption in the **Gaps Register** before publishing.
