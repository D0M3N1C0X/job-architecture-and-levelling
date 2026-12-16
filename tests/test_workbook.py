"""The Excel model reproduces the pandas model, formula by formula.

The workbook is small, so the test calculates all of it with the pure-Python `formulas` package. CI also
recalculates it with LibreOffice (see .github/workflows/ci.yml).
"""
import pytest

formulas = pytest.importorskip("formulas")

import build_workbook  # noqa: E402
import check_workbook  # noqa: E402
from deterministic import same_content  # noqa: E402


@pytest.fixture(scope="module")
def built(out, tmp_path_factory):
    path = tmp_path_factory.mktemp("wb") / "model.xlsx"
    m = build_workbook.build(out, path)
    return m, path, check_workbook.values_from_formulas(path)


def test_every_reconciliation_row_matches_and_nothing_errors(built, capsys):
    m, _, values = built
    assert check_workbook.check(values, len(m.checks)) == 0, capsys.readouterr().out


def test_a_wrong_python_value_is_caught(built, tmp_path):
    from openpyxl import load_workbook
    m, path, _ = built
    wb = load_workbook(path)
    ws = wb["Reconciliation"]
    row = next(r for r in range(7, 7 + len(m.checks)) if isinstance(ws[f"D{r}"].value, float))
    ws[f"D{row}"].value += 0.5
    broken = tmp_path / "broken.xlsx"
    wb.save(broken)
    assert check_workbook.check(check_workbook.values_from_formulas(broken), len(m.checks)) == 1


def test_every_calculating_sheet_is_reconciled(built):
    m, _, _ = built
    areas = {area for area, *_ in m.checks}
    assert set(m.wb.sheetnames) - areas == {"Cover", "Guide", "Adjustments", "Levels", "Kit", "Reconciliation"}


def test_the_workbook_is_reproducible(out, tmp_path):
    a, b = tmp_path / "a.xlsx", tmp_path / "b.xlsx"
    build_workbook.build(out, a)
    build_workbook.build(out, b)
    assert same_content(a.read_bytes(), b.read_bytes())
