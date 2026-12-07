"""The figures quoted in the README and the method are the ones the model produces."""
from pathlib import Path

import build_report as B
import build_workbook
import config as C

ROOT = Path(__file__).resolve().parent.parent
README = (ROOT / "README.md").read_text(encoding="utf-8")
METHOD = (ROOT / "docs" / "method.md").read_text(encoding="utf-8")


def test_readme_quotes_current_figures(out, tmp_path):
    f = B.facts(out)
    r = out["roles"]
    names = list(C.WEIGHTINGS)
    n_checks = len(build_workbook.build(out, tmp_path / "m.xlsx").checks)
    edge = ", ".join(f"{r.loc[role, 'title']} ({t.to_boundary:.0f}" for role, t in f["edge"].iterrows())
    expected = [
        f"**{f['n']} roles fall into {f['grades']} grades of equal value**, {C.GRADE_WIDTH} points wide",
        f"**{len(f['edge'])} roles are too close to a break to call**",
        f"Interpersonal and communication skills are {B.pct(f['drop'][('1.2', 'women-dominated')], 1)} of the points "
        f"of women-dominated roles against {B.pct(f['drop'][('1.2', 'men-dominated')], 1)}",
        f"With the kit's weights {f['changes'][names[1]]} roles change grade; with equal weights, "
        f"{f['changes'][names[2]]} of {f['n']}",
        f"reconciled on {n_checks:,} checks",
        f"{len(out['d']['adjustments'])} adjustments",
    ]
    missing = [e for e in expected if e not in README]
    assert not missing, f"README is out of date: {missing}"
    for role, t in f["edge"].iterrows():
        assert f"{r.loc[role, 'title']} ({t.to_boundary:.0f}" in README, role
    assert f"{n_checks:,} figures" in METHOD
    assert f"{len(out['d']['adjustments'])} adjustments" in METHOD
