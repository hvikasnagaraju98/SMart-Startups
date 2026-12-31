# SMart Startups — Tool & Plugin Usage Report (`v2.0`)

All entries below reflect **live-verified** checks performed on 2026-12-31. No assumptions, no paid subscriptions purchased.

## 1. Connected & Used Plugins / CLIs

| Tool / Plugin | Verified Status | Used For in Master System | Cost / Notes |
| --- | --- | --- | --- |
| **GitHub (`gh`)** | Connected (`hvikasnagaraju98`, `ADMIN`) | Branching, PR workflow, Actions CI, GitHub Pages | Free tier |
| **Google Sheets (`gsheets`)** | Connected (`h.vikasnagaraju.1998@gmail.com`) | Live private formula-driven Master Financial Model template | Free Google account |
| **Google Docs (`gdocs`)** | Connected (`h.vikasnagaraju.1998@gmail.com`) | Ready for formatted Files 01–05 PDF exports | Free Google account |
| **Google Drive (`gdrive`)** | Connected (`h.vikasnagaraju.1998@gmail.com`) | Ready for private `Sector / Opportunity / Free-Paid` storage | Free tier (never share publicly) |
| **Google Slides (`gslides`)** | Connected (`h.vikasnagaraju.1998@gmail.com`) | Ready for executive overview / pitch decks | Free Google account |
| **Google Calendar (`gcalendar`)** | Connected (`h.vikasnagaraju.1998@gmail.com`) | Optional milestone scheduling | Free Google account |
| **CAD and Simulation (`gemcad` v0.6.20)** | **Ready (open-source)** | `build123d 0.12.0`, `cadquery-ocp 7.9.3.1.1`, `ezdxf 1.4.4`, `trimesh 5.1.1`, `manifold3d 3.5.4`, `FreeCAD 26.3.0` verified working | Free / open-source (commercial desktop suites not connected) |
| **Scientific Literature** | **Installed** (`citations_viewer_mcp`, `dataset_viewer`, `literature-search-*` skills) | Evidence-based research across arXiv, OpenAlex, Europe PMC, PubMed, bioRxiv, openFDA & ClinicalTrials.gov + citation audits | Free public APIs / skills |
| **Canva MCP** | Exposed (lazy MCP) | Cover designs & infographic layouts *(verify login before export)* | Free tier / account-dependent |
| **Node.js (`v24.14.0`) + Git + Python 3.12.10** | Installed locally | `scripts/build.mjs`, `scripts/validate-master-system.mjs`, isolated CAD venv (`build123d` + `ezdxf`) | Free / open-source |
| **`image-generator` subagent** | Built-in | Conceptual product visuals **only** (never CAD drawings!) | Built-in |
| **Gemini API CLI / Docs** | Installed docs/skill | Held — requires keyed `GEMINI_API_KEY` | Do not incur paid API costs without approval |

## 2. Missing Local Tools & Recommended Free / Open-Source Upgrades

| Missing Tool | Impact | Free / Open-Source Recommendation |
| --- | --- | --- |
| **Real Python 3 runtime** | **Installed (`Python 3.12.10`)** | Powers isolated CAD venv at `plugin_data/cad/venv` (`build123d`, `ezdxf`, `cadquery-ocp`) |
| **FreeCAD** | **Installed (`FreeCAD 26.3.0`)** | Verified headless `FreeCADCmd.exe` ready for `.FCStd`/`.STEP`/`.STL` workflows |
| **LibreCAD / KiCad / Blender** | Optional (not installed yet) | `ezdxf` + `FreeCAD` already cover 2D `.DXF` & 3D `.STEP`; install KiCad later if PCB authoring is needed |
| **Scientific Literature Plugin** | **Installed** (see Section 1) | Active — use for peer-reviewed literature, openFDA/ClinicalTrials (Sector 3) & citation checks across all 3 sectors |
| **Patent / IP Search** | Preliminary prior-art screening | Use free official portals: IP India **InPASS**, **Google Patents**, **WIPO Patentscope** *(avoid paid patent plugins)* |
| **Pandoc / LibreOffice / Inkscape** | Batch local MD→PDF/DOCX and SVG→PNG/PDF conversion | Optional free installs; browser Print-to-PDF and Google Docs export already work today |

## 3. Strict Engineering Tool Policy
- **Never** substitute AI image-generation tools for real engineering CAD drawings, tolerances, schematics, or FEA/CFD/SPICE calculations.
- All diagrams produced without validated CAD + engineer sign-off carry **`CONCEPTUAL DESIGN – NOT VALIDATED FOR MANUFACTURING`**.

---
*SMart Startups Tool & Plugin Usage Report · v2.0 · Updated 2026-12-31*
