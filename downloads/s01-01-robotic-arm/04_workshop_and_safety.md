# SMart Startups — Workshop, QC & Safety Checklist (`SM-S01-I01`)

**Sector 01 · Idea 01: Modular 6-Axis Robotic Arm**

> **Disclaimer:** SMart Startups only provides ideas, informational blueprints, and facilitation guidance. Customers are responsible for independently researching and verifying all facts, specifications, regulations, safety requirements, and business decisions. SMart Startups does not guarantee business outcomes and is not responsible for any losses, injuries, errors, or actions taken based on these ideas.

## Minimal Lean Workshop Footprint (`~800–1,200 sq. ft.`)

| Zone | Key Equipment & Tools | Safety Check |
| --- | --- | --- |
| **Zone 01: Mechanical Bench** | Torque wrenches, arbor press for bearing fits, digital vernier calipers, micrometer, dial indicator with magnetic base, thread-locking compounds. | Keep moving/rotating parts guarded; secure heavy base plates before assembly. |
| **Zone 02: Electronics & Wiring Bench** | Soldering/rework station, hydraulic wire crimper, multimeter, benchtop DC power supply, heat-shrink gun, optional oscilloscope. | Ensure proper earthing, insulated tools, fuse protection, and dry work surfaces. |
| **Zone 03: Prototyping** | 1–2 industrial FDM 3D printers for protective covers, cable guides, alignment jigs, and gripper fingers. | Maintain ventilation when printing PETG/ABS; keep hot ends shielded. |
| **Zone 04: Safety & Testing** | Laser-safety enclosure and protective eyewear (for laser head testing), ESD-safe mats, proper earthing, and an E-stop test rig. | Test Emergency Stop (E-stop) circuit before every powered motion cycle. |

## 5-Stage Production QC Gates

- [ ] **Stage 1 — Design Release & BOM Freeze:** Tolerance stack-up verified; quick-change flange dimensions locked; signed BOM revision.
- [ ] **Stage 2 — Incoming QC:** Vernier, micrometer, and bore-gauge log completed for CNC links and housings.
- [ ] **Stage 3 — Sub-Assembly & Wiring:** Torque marks applied; cable strain relief verified; continuity and insulation resistance tested.
- [ ] **Stage 4 — Zeroing & Calibration:** Homing sensor offsets calibrated; dial-indicator repeatability test logged.
- [ ] **Stage 5 — Burn-In & Final Safety Test:** 24–48 hr continuous cycle under rated payload; dual-channel E-stop cut-off verified; thermal rise checked.

## Attachment-Specific Safety Reminders

- **Diode Laser Head (Head 02):** High hazard — requires **IEC 60825-1**-aligned interlocked enclosure, OD-rated eyewear, and fume extraction.
- **Dispenser Head (Head 03):** Use food-grade stainless/silicone contact paths and FSSAI hygiene practices for edible applications.
- **Extruder Head (Head 04):** Hot-surface guards and local exhaust ventilation for polymer extrusion.

## Pre-Operation Verification Links (Official Portals)

- **Industrial Robot Safety Benchmark:** [ISO 10218-1 & ISO 10218-2 (2025 editions via ISO/TC 299)](https://www.iso.org/committee/5914652.html)
- **Indian Standards Body:** [Bureau of Indian Standards (BIS)](https://www.bis.gov.in/)
- **MSME Registration (India):** [Udyam Registration Portal](https://udyamregistration.gov.in/)
- **Prototype / Component Import (India):** [DGFT Official Portal](https://www.dgft.gov.in/)

---

*SMart Startups · `SM-S01-I01` · Version 2.0 · Updated 2026-12-31*  
*Always consult a qualified engineer and verify applicable local safety regulations before powering or operating machinery.*
