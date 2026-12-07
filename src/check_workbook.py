"""
Proves the workbook's formulas reproduce the pandas pipeline.

openpyxl writes formulas without results, so a spreadsheet engine has to calculate them first:

    # LibreOffice (what CI uses): recalculate a copy, then check the saved values
    python src/recalc_libreoffice.py deliverables/job_architecture.xlsx build/
    python src/check_workbook.py build/job_architecture.xlsx

    # the pure-Python `formulas` package: the workbook is small enough to calculate whole
    python src/check_workbook.py --formulas deliverables/job_architecture.xlsx

The check fails on any formula error anywhere in the workbook, and on any row of the Reconciliation sheet
that does not match.
"""
import argparse
import sys
from pathlib import Path

import excel_twin as et
from excel_twin import values_from_formulas, values_from_saved

LAYOUT = et.Layout()


def check(values: dict, n_checks: int | None = None) -> int:
    report = et.check(values, n_checks, LAYOUT)
    report.print()
    return 0 if report.ok else 1


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("workbook", type=Path)
    ap.add_argument("--formulas", action="store_true", help="calculate the workbook with `formulas` instead of "
                                                            "reading the values a spreadsheet saved")
    args = ap.parse_args()
    values = values_from_formulas(args.workbook) if args.formulas else values_from_saved(args.workbook)
    return check(values)


if __name__ == "__main__":
    sys.exit(main())
