"""The levelling rules, the point plan and the grades behave as documented."""
import copy

import pandas as pd
import pytest

import config as C
import model


def test_the_plan_adds_up(out):
    sub = out["d"]["subfactors"]
    assert sub["points"].sum() == C.TOTAL_POINTS
    assert len(sub) == 14
    per_factor = model.subfactor_points(sub, C.FACTOR_WEIGHTS).groupby(sub.set_index("code")["factor"]).sum()
    for f, w in C.FACTOR_WEIGHTS.items():
        assert per_factor[f] == pytest.approx(w * C.TOTAL_POINTS / 100)


def test_every_level_has_a_descriptor(out):
    d = out["d"]
    for t in d["subfactors"].itertuples():
        levels = set(d["descriptors"].loc[d["descriptors"]["subfactor"] == t.code, "level"])
        assert levels == set(range(t.max_level + 1)), t.code


def test_levels_stay_in_range(out):
    top = out["d"]["subfactors"].set_index("code")["max_level"]
    lv = out["levels"]
    assert (lv >= 0).all().all()
    assert (lv <= top).all().all()


def test_a_level_is_the_guide_plus_its_adjustments(out):
    lv, g = out["levels"], out["d"]["guide"]
    # Customer Service L1, interpersonal: guide 2, +2 for customer contact
    assert g.loc["1.2", "L1"] == 2 and lv.loc["Customer Service L1", "1.2"] == 4
    # an adjustment stops at its last level: Customer Service L5 gets the guide only
    assert lv.loc["Customer Service L5", "1.2"] == g.loc["1.2", "L5"]
    # Tech has no adjustment on interpersonal skills
    assert lv.loc["Tech L1", "1.2"] == g.loc["1.2", "L1"]


def test_an_adjustment_beyond_the_top_level_is_capped(out):
    d = copy.deepcopy(out["d"])
    d["adjustments"] = pd.concat([d["adjustments"], pd.DataFrame([{
        "family": "Tech", "from_level": 1, "to_level": 1, "subfactor": "1.1", "delta": 20, "reason": "test"}])])
    assert model.levels(d).loc["Tech L1", "1.1"] == 8


def test_points_are_levels_times_points_per_level(out):
    sub = out["d"]["subfactors"].set_index("code")
    lv, p = out["levels"], out["points"]
    for code in sub.index:
        assert (p[code] == lv[code] * sub.loc[code, "points"] / sub.loc[code, "max_level"]).all()


def test_bands_are_equal_width_and_cover_every_role(out):
    b, r = out["bands"], out["roles"]
    assert all(y - x == C.GRADE_WIDTH for x, y in zip(b.breaks, b.breaks[1:]))
    assert r["grade"].min() == 1 and r["grade"].max() == b.n
    assert b.start % 5 == 0 and C.GRADE_FROM <= b.start < C.GRADE_FROM + C.GRADE_WIDTH


def test_the_band_start_minimises_roles_near_a_break(out):
    p = out["roles"]["points"]
    near = lambda b: sum(b.to_boundary(x) < C.BOUNDARY for x in p)
    chosen = near(out["bands"])
    for start in range(C.GRADE_FROM, C.GRADE_FROM + C.GRADE_WIDTH, 5):
        n = int((p.max() - start) // C.GRADE_WIDTH) + 1
        assert chosen <= near(model.Bands(start, n))


def test_grade_edges():
    b = model.Bands(235, 7)
    assert b.grade(100) == 1 and b.grade(309.9) == 1 and b.grade(310) == 2 and b.grade(2000) == 7
    assert b.to_boundary(311) == 1


def test_holders_match_the_payroll(out):
    r = out["roles"]
    assert r["headcount"].sum() == 3443
    assert (r["women_share"].between(0, 1)).all()


def test_kit_points_match_the_kit(out):
    r = out["roles"]
    assert r["kit_points"].between(100, 500).all()
    assert r.loc["Customer Service L1", "kit_points"] == 175


def test_dropping_a_subfactor_keeps_its_factor_weight(out):
    sub = out["d"]["subfactors"]
    pts = model.subfactor_points(sub, C.FACTOR_WEIGHTS, drop="1.2")
    assert pts["1.2"] == 0
    assert pts.sum() == pytest.approx(C.TOTAL_POINTS)


def test_checksums_guard_the_sources(tmp_path, monkeypatch):
    fake = tmp_path / "employees.csv"
    fake.write_text("employee_id\n")
    monkeypatch.setattr(C, "SOURCE_EMPLOYEES", fake)
    with pytest.raises(ValueError, match="checksum"):
        model.load()
