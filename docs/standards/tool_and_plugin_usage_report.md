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
| **CAD and Simulation (`gemcad` v0.6.20)** | Installed & responding | Ready once CAD workers or open-source Python kernels are installed | Commercial suites unreachable; open-source kernels missing |
| **Canva MCP** | Exposed (lazy MCP) | Cover designs & infographic layouts *(verify login before export)* | Free tier / account-dependent |
| **Node.js (`v24.14.0`) + Git** | Installed locally | `scripts/build.mjs`, `scripts/validate-master-system.mjs`, CI parity | Free / open-source |
| **`image-generator` subagent** | Built-in | Conceptual product visuals **only** (never CAD drawings!) | Built-in |
| **Gemini API CLI / Docs** | Installed docs/skill | Held — requires keyed `GEMINI_API_KEY` | Do not incur paid API costs without approval |

## 2. Missing Local Tools & Recommended Free / Open-Source Upgrades

| Missing Tool | Impact | Free / Open-Source Recommendation |
| --- | --- | --- |
| **Real Python 3 runtime** | `python.exe` on Windows is currently the Store stub — blocks `build123d` / `cadquery` / `ezdxf` open-source CAD venv | Install official Python 3.12 (`winget install Python.Python.3.12`), then install `build123d` + `ezdxf` via `gemcad_setup` |
| **FreeCAD / LibreCAD / KiCad** | True parametric 3D `.STEP` / 2D `.DXF` / PCB schematics for **FILE 06 Part A** | Free, open-source installs when ready for real CAD authoring |
| **Scientific Literature Plugin** | Stronger peer-reviewed citation coverage for energy, food & medical research | Add official free plugin `antigravity-plugins-official/plugin/scientific-literature` from Marketplace |
| **Patent / IP Search** | Preliminary prior-art screening | Use free official portals: IP India **InPASS**, **Google Patents**, **WIPO Patentscope** *(avoid paid patent plugins)* |
| **Pandoc / LibreOffice / Inkscape** | Batch local MD→PDF/DOCX and SVG→PNG/PDF conversion | Optional free installs; browser Print-to-PDF and Google Docs export already work today |

## 3. Strict Engineering Tool Policy
- **Never** substitute AI image-generation tools for real engineering CAD drawings, tolerances, schematics, or FEA/CFD/SPICE calculations.
- All diagrams produced without validated CAD + engineer sign-off carry **`CONCEPTUAL DESIGN – NOT VALIDATED FOR MANUFACTURING`**.

---
*SMart Startups Tool & Plugin Usage Report · v2.0 · Updated 2026-12-31*
