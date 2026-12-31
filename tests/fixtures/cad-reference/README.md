# Internal CAD Reference Fixture — `ISO 9409-1-50-4-M6` Flange (`SM-S01-I01`)

> **CONCEPTUAL REFERENCE – NOT VALIDATED FOR MANUFACTURING.**  
> Kept strictly inside `tests/fixtures/` as a proof-of-workflow reference test for SMart Startups' open-source CAD pipeline (`build123d` + `ezdxf` + OpenCASCADE + `FreeCAD`). **Do not publish as a manufacturing-ready customer drawing without qualified engineering sign-off (fits, tolerances, GD&T, material cert & thickness validation).**

## Generated Artifacts

| File | Format | Purpose |
| --- | --- | --- |
| `iso_9409_1_50_4_m6_ref.py` | Python (`build123d`) | Parametric source script |
| `iso_9409_1_50_4_m6_ref.step` | ISO 10303-21 `.STEP` | 3D B-Rep solid (`63.0 × 63.0 × 10.0 mm`, `26,793.64 mm³`, watertight) |
| `iso_9409_1_50_4_m6_ref.dxf` | AutoCAD R2010 `.DXF` | 2D mm drawing across Blue/Green/Saffron/Gold layers (`16` entities) |
| `iso_9409_1_50_4_m6_ref.svg` | Vector `.SVG` | CAD projection preview |
| `iso_9409_1_50_4_m6_ref_views.png` | Raster `.PNG` | 2×2 orthographic + isometric render |

## Dimensional Basis
- **Outer Diameter (`D`):** `63.0 mm` *(published ISO 9409-1-50-4-M6)*
- **Bolt Circle / PCD (`d1`):** `50.0 mm` *(published)*
- **Mounting Holes:** `4 × Ø6.6 mm` clearance (ISO 273 medium-series reference for M6) at `0° / 90° / 180° / 270°`
- **Centering Pilot Collar (`d2`):** `Ø31.5 mm × 3.5 mm` depth *(published interface nominal — h7/H7 fit requires engineering tolerance review)*
- **Locating Pin Hole:** `Ø6.0 mm` on PCD `50.0 mm` at `45°` *(confirm slotted option on tool side)*
- **Plate Thickness:** `10.0 mm` *(indicative reference plate only — NOT fixed by ISO 9409-1)*
