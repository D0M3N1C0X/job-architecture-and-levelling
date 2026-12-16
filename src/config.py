"""
Every assumption the model uses, in one place, with its source. The workbook's Settings sheet is written
from this file and data/*.csv, so the Python pipeline and the Excel model start from the same numbers.
"""
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
SOURCE_EMPLOYEES = DATA / "source" / "employees.csv"
SOURCE_KIT = DATA / "source" / "kit_job_evaluation.csv"
PROFILES = DATA / "job_profiles.csv"
SUBFACTORS = DATA / "subfactors.csv"
DESCRIPTORS = DATA / "levels.csv"
GUIDE = DATA / "guide.csv"
ADJUSTMENTS = DATA / "adjustments.csv"
DELIVERABLES = ROOT / "deliverables"
REPORTS = ROOT / "reports"
SITE = ROOT / "site"

# The organisation analysed in hr-people-analytics and the four-factor evaluation of
# pay-transparency-readiness-kit: the same files used in equal-value-pay-ranges, pinned by checksum.
SOURCE_REPO = "https://github.com/D0M3N1C0X/hr-people-analytics"
SOURCE_COMMIT = "201495b"
SOURCE_SHA256 = "372723241e92aa3d233c9298f8a0d2e713e72ff8f0c989e24a7bf743fc7da79c"
KIT_REPO = "https://github.com/D0M3N1C0X/pay-transparency-readiness-kit"
KIT_COMMIT = "e0c7bef"
KIT_SHA256 = "7c4b4ee03db9481893374b9100c8b4a75c4a44b1688b20f9b726df2874c628b0"

SNAPSHOT = date(2026, 6, 30)          # workers on the payroll that day, as in the kit
FAMILIES = ["Customer Service", "Operations", "Tech", "Sales", "Finance", "HR"]
LEVELS = ["L1", "L2", "L3", "L4", "L5", "L6"]
FACTORS = ["Skills", "Responsibility", "Effort", "Working conditions"]

# ---- The point plan --------------------------------------------------------------------------------
# The default configuration of the guidelines' Tool 5 (EC and EIGE, March 2026, sheet "4. Factor and subfactor
# plan"): 1,200 points, factor weights 40/35/15/10, and each subfactor's share of the 1,200 points in
# data/subfactors.csv (knowledge and people 12%, physical effort 4%, organisational environment 3%...).
# Points per level = subfactor points / top level x level, as in Tool 5. See docs/verification.md.
TOTAL_POINTS = 1200
FACTOR_WEIGHTS = {"Skills": 40, "Responsibility": 35, "Effort": 15, "Working conditions": 10}

# Alternative weightings for the sensitivity test: subfactor points are rescaled inside each factor.
WEIGHTINGS = {
    "EU guidelines": FACTOR_WEIGHTS,
    "Kit (35/35/15/15)": {"Skills": 35, "Responsibility": 35, "Effort": 15, "Working conditions": 15},
    "Equal (25 each)": {"Skills": 25, "Responsibility": 25, "Effort": 25, "Working conditions": 25},
}

# ---- From points to grades -------------------------------------------------------------------------
# Equal-width point bands, GRADE_WIDTH points each (7.5% of the scale). Where the bands start is not a
# matter of taste: model.place_bands picks the start, a multiple of 5 between GRADE_FROM and
# GRADE_FROM + GRADE_WIDTH, that leaves the fewest roles near a break (ties: the lowest).
# A role closer than BOUNDARY points (1% of the scale) to a break goes back to the committee: one level on
# mental effort (12 points) is enough to move it.
GRADE_WIDTH = 90
GRADE_FROM = 240
BOUNDARY = 12
# Tool 5's own default grouping ("8. Job grouping"): ten groups of 10% of the scale from 0 points.
# Reported next to the bands above, not used for the grades.
EIGE_GROUP = 120

# ---- Bias tests ------------------------------------------------------------------------------------
# A role is women-dominated when at least this share of its holders are women, men-dominated when at
# least this share are men: the rule of Tool 5, sheet "3. Gender representation" (60% or more women,
# 40% or less). A convention, not a legal threshold.
DOMINATED = 0.60
# Subfactors the guidelines single out as often overlooked in jobs held mostly by women: each is dropped
# in turn to show who would lose points.
OVERLOOKED = ["1.2", "1.5", "2.1", "3.2", "3.3", "4.1"]
