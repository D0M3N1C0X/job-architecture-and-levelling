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
# Factor weights: the illustrative weights of the EU-wide guidelines on gender-neutral job evaluation
# (EC and EIGE, March 2026), as recorded in pay-transparency-readiness-kit. The split across subfactors
# is this repository's own (data/subfactors.csv): the guidelines' Excel tool carries a default split that
# could not be read here, see docs/verification.md.
TOTAL_POINTS = 1000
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
# A role closer than BOUNDARY points to a break goes back to the committee: one level on a
# 10-point subfactor (mental effort, say) is enough to move it.
GRADE_WIDTH = 75
GRADE_FROM = 200
BOUNDARY = 10

# ---- Bias tests ------------------------------------------------------------------------------------
# A role is women-dominated when at least this share of its holders are women, men-dominated when at
# least this share are men. A convention in occupational-segregation studies, not a legal threshold.
DOMINATED = 0.60
# Subfactors the guidelines single out as often overlooked in jobs held mostly by women: each is dropped
# in turn to show who would lose points.
OVERLOOKED = ["1.2", "1.5", "2.1", "3.2", "3.3", "4.1"]
