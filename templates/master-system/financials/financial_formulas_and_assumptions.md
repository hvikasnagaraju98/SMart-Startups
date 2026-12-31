# SMart Startups — Master Financial Model Guide & Formulas

**Applies to:** FILE 04 (*Business Model & Financial Plan*) across Sectors 1, 2, and 3.  
**Currency:** Indian Rupees (`INR / ₹`), ex-GST unless explicitly stated.  
**Live Private Google Sheet Template:** https://docs.google.com/spreadsheets/d/1E8x0wpUyamRI1V3juQilIgk-k5YhIVlHGfGCV0F8h7o/edit *(private to owner account — duplicate a copy per opportunity)*

## Core Formulas (Identical in CSV Spec & Google Sheet Template)

| Metric | Formula | Watch-Out |
| --- | --- | --- |
| **Total CAPEX** | `SUM(Machinery, Land/Deposit, Infra/Safety, Tooling, Compliance, Launch)` | Keep one-time items separate from monthly OPEX |
| **Working Capital** | `(RM Buffer Days × Daily BOM) + (Cash Reserve Months × Fixed OPEX)` | Imported drive/cell lead times sharply raise buffer |
| **Total Initial Investment** | `Total CAPEX + Total Working Capital` | Never forget working capital when quoting startup cost |
| **Unit Manufacturing Cost** | `BOM + Inbound Freight/Duties + Direct Labour + Variable Utilities + Packaging/Warranty` | Must match `FILE 03` BOM row-for-row |
| **Gross Profit / Unit** | `Net Selling Price − Unit Manufacturing Cost` | Use ex-GST selling price for apples-to-apples margin |
| **Gross Margin %** | `(Gross Profit / Unit ÷ Net Selling Price) × 100` | Avoid claiming margins above verified peer benchmarks |
| **Annual Operating Surplus** | `(Units × Gross Profit / Unit) − (Monthly Fixed OPEX × 12)` | Pre-tax, pre-interest, pre-depreciation (illustrative only) |
| **Break-Even Units / Month** | `Monthly Fixed OPEX ÷ Gross Profit / Unit` | Only valid when `Gross Profit / Unit > 0` |

## Mandatory Sensitivity Tests (Every Opportunity)
1. **Price Downside:** `−10%` net selling price
2. **BOM Upside:** `+15%` raw material / import cost (FX + duty shock)
3. **Volume Downside:** `−25%` planned annual sales units

> **Disclaimer:** Financial models are planning aids only. Never present projected profitability as guaranteed. Have a qualified Chartered Accountant (CA) review taxes, depreciation, GST ITC, and debt service before investing.
