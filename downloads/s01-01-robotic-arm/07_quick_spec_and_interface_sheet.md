# SMart Startups — Quick Spec & Interface Reference Sheet (`SM-S01-I01`)

**Sector 01 · Idea 01: Modular 6-Axis Robotic Arm**

> **Disclaimer:** All mechanical ranges, torque considerations, electrical interfaces, and safety blocks below are **indicative engineering reference notes** only—not certified production drawings or PE-stamped specifications. Confirm every calculation, tolerance, and standard independently before fabrication or powered operation.

---

## 1. Platform Envelope Summary (`INDICATIVE`)

| Parameter | Target Reference Range | Verification Note |
| --- | --- | --- |
| Degrees of Freedom | 6 rotating joints (J1–J6) | Articulated serial arm |
| Target Payload | ~1.0–2.5 kg (incl. tool head margin) | Subtract business head mass from net payload |
| Target Reach | ~500–750 mm | Finalized during CAD link-length freeze |
| Target Repeatability | ±0.1–0.2 mm | Measure with dial indicator per ISO 9283 concept |
| Power Input | 100–240 VAC → 24V / 48V DC SMPS | Verify BIS applicability & earthing |
| Tool Flange Class | ISO 9409-1-50-4-M6 (reference class) | Shared with UR3e / uFactory Lite 6 ecosystem |

## 2. Joint Architecture & Sizing Checklist (`INDICATIVE`)

| Joint | Name | Typical Working Range (Concept) | Drive / Bearing Class | Key Engineering Check |
| --- | --- | --- | --- | --- |
| **J1** | Base Rotation | ±165° to ±180° | Cross-roller/thrust bearing + high-ratio reducer | Overturning moment & base anchor bolt pattern |
| **J2** | Shoulder Pitch | ~−90° to +120° | Highest torque closed-loop drive + brake option | Worst-case full-reach static + dynamic torque |
| **J3** | Elbow Pitch | ~−135° to +135° | Closed-loop stepper/servo + planetary/harmonic | Backlash amplification at full wrist extension |
| **J4** | Wrist Roll | ±180° | Compact drive + belt/hollow cable routing | Internal cable bend radius & torsion life |
| **J5** | Wrist Pitch | ±120° | Low-backlash belt/gear drive | Keep mass low to maximize net payload |
| **J6** | Tool Flange Roll | ±180° to ±360° (end-stop limited) | Precision bearing + quick-change flange | Runout, flatness & TCP dowel repeatability |

## 3. Universal Quick-Change Tool Flange Interface (`INDICATIVE`)

- **Mechanical Pattern:** 4 × M6 threaded holes on Ø50 mm bolt circle (**ISO 9409-1-50-4-M6** class) + Ø6 mm hardened locating dowel pin to preserve tool center point (TCP) across swaps.
- **Electrical Quick-Disconnect (Concept Pin Assignment — Verify Current Rating):**
  - Pin 1–2: `+24V DC` / `GND` (fused auxiliary head supply)
  - Pin 3–4: Digital Trigger / PWM / Enable signal (opto-isolated)
  - Pin 5–6: Safety Interlock Loop (series with E-stop for laser/heated heads)
  - Pin 7–8: Spare / RS-485 / Camera Trigger / Shield Ground

## 4. Safety & Power Interlock Block Diagram

```mermaid
flowchart LR
  AC["100-240 VAC Mains + MCB + Earthing"] --> SMPS["24V / 48V DC SMPS"]
  SMPS --> ESTOP["Dual-Channel Hardwired E-Stop Relay"]
  DOOR["Enclosure / Laser Interlock (IEC 60825-1)"] --> ESTOP
  ESTOP -->|"Motor Power Cut"| DRIVES["6x Joint Drivers (J1-J6)"]
  ESTOP -->|"Tool Disable"| HEAD["Quick-Change Head I/O"]
  MCU["Motion Controller PCB / Host (Python / ROS2)"] -->|"Step/Dir or Fieldbus"| DRIVES
  SENSORS["6x Homing / Limit Sensors"] --> MCU
```

*Always wire E-stop and laser enclosure interlocks to cut hazardous energy **in hardware**, independent of software/MCU state.*

## 5. Pre-Fabrication Sign-Off Checklist
- [ ] Worst-case J2/J3 torque & safety factor verified by a mechanical engineer
- [ ] Thermal dissipation checked inside sealed control cabinet (ambient up to 40–45 °C)
- [ ] Drag-chain & internal cable flex rating verified for target cycle life
- [ ] Applicable standards reviewed: **ISO 10218-1:2025**, **ISO 10218-2:2025 / IS/ISO 10218-2:2025**, **IEC 60825-1** (for laser head)

---
*SMart Startups · `SM-S01-I01` · Version 2.0 · Updated 2026-12-31*
