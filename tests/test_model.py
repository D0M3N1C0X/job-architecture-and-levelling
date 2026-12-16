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
        assert p[code].tolist() == pytest.approx((lv[code] * sub.loc[code, "points"] / sub.loc[code, "max_level"]).tolist())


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
    b = model.Bands(255, 7, 90)
    assert b.grade(100) == 1 and b.grade(344.9) == 1 and b.grade(345) == 2 and b.grade(2000) == 7
    assert b.to_boundary(346) == 1


# Tool 5 of the EU guidelines (EC and EIGE, 2026), sheet "4. Factor and subfactor plan": each subfactor's share of
# the 1,200 points in its default configuration.
TOOL5 = {"1.1": 12, "1.2": 8, "1.3": 8, "1.4": 6, "1.5": 6, "2.1": 12, "2.2": 7, "2.3": 8, "2.4": 8,
         "3.1": 5, "3.2": 6, "3.3": 4, "4.1": 7, "4.2": 3}


def test_the_plan_is_tool_5_default(out):
    sub = out["d"]["subfactors"].set_index("code")
    assert C.TOTAL_POINTS == 1200
    assert {c: int(sub.loc[c, "points"]) for c in sub.index} == {c: 12 * v for c, v in TOOL5.items()}


def test_every_level_carries_the_guidelines_words(out):
    desc = out["d"]["descriptors"]
    assert desc["descriptor"].str.len().gt(0).all()
    knowledge = desc[(desc["subfactor"] == "1.1") & (desc["level"] > 0)]
    assert all(t.descriptor.endswith(f"(EQF {t.level})") for t in knowledge.itertuples())
    # level 0 may stand alone ("Not applicable"); every other level has its description
    assert desc.loc[desc["level"] > 0, "description"].notna().all()
    people = desc.set_index(["subfactor", "level"]).loc[("2.1", 1), "description"]
    assert "helping new colleagues settle in" in people


def test_tool_5_groups_are_tenths_of_the_scale():
    assert model.eige_group(0) == 1 and model.eige_group(120) == 1 and model.eige_group(120.1) == 2
    assert model.eige_group(1200) == 10 and model.eige_group(5000) == 10


def test_one_level_either_way(out):
    r, rb, ch = out["roles"], out["robustness"], out["changes"]
    top = out["d"]["subfactors"].set_index("code")["max_level"]
    lv = out["levels"]
    # every change the scale allows, and only those
    assert rb["changes"].sum() == sum(int(lv.loc[x, c] < top[c]) + int(lv.loc[x, c] > 0) for x in lv.index for c in lv.columns)
    assert (rb["moves"] == ch.groupby("role")["moved"].sum().reindex(rb.index)).all()
    # a role further from every break than the heaviest step never moves; a role on an edge always can
    step = (model.subfactor_points(out["d"]["subfactors"], C.FACTOR_WEIGHTS) / top).max()
    assert (rb.loc[r["to_boundary"] > step, "moves"] == 0).all()
    assert (rb.loc[r["boundary"], "moves"] > 0).all()
    # a change moves a grade by one at most: a step is smaller than a grade
    moved = ch[ch["moved"]]
    assert ((moved["grade"] - r.loc[moved["role"], "grade"].to_numpy()).abs() == 1).all()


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
