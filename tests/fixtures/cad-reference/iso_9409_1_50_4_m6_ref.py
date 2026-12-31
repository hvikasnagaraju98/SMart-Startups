import math
from build123d import *

# Published ISO 9409-1-50-4-M6 mechanical interface reference dimensions (mm)
# CONCEPTUAL REFERENCE ONLY — NOT VALIDATED FOR MANUFACTURING
flange_od = 63.0           # ISO 9409-1 outer diameter (mm)
pcd = 50.0                 # ISO 9409-1 pitch circle diameter (mm)
pilot_dia = 31.5           # ISO 9409-1 centering collar diameter (mm)
pilot_depth = 3.5          # ISO 9409-1 centering collar depth (mm)
bolt_hole_dia = 6.6        # M6 medium-series clearance (ISO 273 reference)
locating_pin_dia = 6.0     # ISO 9409-1 locating pin hole diameter (mm)
plate_thickness = 10.0     # Indicative reference plate thickness (not set by ISO 9409-1)

with BuildPart() as bp:
    # Base flange disc
    Cylinder(radius=flange_od / 2.0, height=plate_thickness, align=(Align.CENTER, Align.CENTER, Align.MIN))
    # Pilot centering collar recess on top face (female tool-side reference)
    with Locations((0, 0, plate_thickness - pilot_depth)):
        Cylinder(radius=pilot_dia / 2.0, height=pilot_depth + 0.5, align=(Align.CENTER, Align.CENTER, Align.MIN), mode=Mode.SUBTRACT)
    # 4 x M6 clearance holes on PCD 50.0 mm (0, 90, 180, 270 deg)
    r_pcd = pcd / 2.0
    for angle_deg in (0, 90, 180, 270):
        a = math.radians(angle_deg)
        with Locations((r_pcd * math.cos(a), r_pcd * math.sin(a), -0.5)):
            Cylinder(radius=bolt_hole_dia / 2.0, height=plate_thickness + 1.0, align=(Align.CENTER, Align.CENTER, Align.MIN), mode=Mode.SUBTRACT)
    # Locating pin hole Ø6.0 mm on PCD 50.0 mm at 45 deg
    a_pin = math.radians(45)
    with Locations((r_pcd * math.cos(a_pin), r_pcd * math.sin(a_pin), -0.5)):
        Cylinder(radius=locating_pin_dia / 2.0, height=plate_thickness + 1.0, align=(Align.CENTER, Align.CENTER, Align.MIN), mode=Mode.SUBTRACT)

part = bp.part
