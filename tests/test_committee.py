"""Several people level the same jobs: the arithmetic of src/committee.py and the files the browser tool is built on."""
import json
import re

import pytest

import build_committee
import committee as K
import model

WEB = build_committee.CASE.parent


def test_the_median_of_an_even_committee_is_between_the_two_middle_levels():
    assert K.median([3, 1, 2]) == 2
    assert K.median([1, 2, 2, 4]) == 2
    assert K.median([1, 2]) == 1.5


def test_the_bands_are_placed_by_the_rule_of_the_model(out):
    points = out["roles"]["points"]
    theirs, ours = model.place_bands(points), K.place_bands([float(p) for p in points])
    assert (ours["start"], ours["n"]) == (theirs.start, theirs.n)


def test_equal_levels_are_agreed_and_one_score_is_not_a_difference():
    steps, row = [10.0] * 14, [1] * 14
    d = K.differences(["R1", "R2"], ["M1", "M2"], {"M1": {"R1": row, "R2": row}, "M2": {"R1": [2, 3] + row[2:]}}, steps)
    assert [c["state"] for c in d["cells"]["R1"]] == ["near", "apart"] + ["agreed"] * 12
    assert {(c["n"], c["state"]) for c in d["cells"]["R2"]} == {(1, "agreed")}


def test_the_published_sample_and_vectors_are_current(out):
    assert json.loads(build_committee.CASE.read_text(encoding="utf-8")) == json.loads(json.dumps(build_committee.sample(out)))
    assert json.loads(build_committee.VECTORS.read_text(encoding="utf-8")) == json.loads(json.dumps(build_committee.vectors(out)))


def test_the_sample_is_a_committee_as_the_guidelines_ask():
    case = json.loads(build_committee.CASE.read_text(encoding="utf-8"))
    members = case["members"]
    assert 2 <= len(members) <= 5
    assert [m["part"] for m in members].count("chair") == 1
    assert any(m["rep"] for m in members)
    assert {m["gender"] for m in members} >= {"F", "M"}
    assert len(case["roles"]) == 36
    # every decision taken in the meeting carries its reason, except those confirmed together
    for r in case["decisions"].values():
        for d in r.values():
            assert d.get("how") == "together" or all(d["reason"])


def test_every_interface_text_has_both_languages():
    text = (WEB / "text.js").read_text(encoding="utf-8")
    pairs = re.findall(r'(\w+): \["((?:[^"\\]|\\.)*)", "((?:[^"\\]|\\.)*)"\]', text)
    assert len(pairs) > 300
    for key, en, it in pairs:
        assert en and it, key
        assert set(re.findall(r"\{\w+\}", en)) == set(re.findall(r"\{\w+\}", it)), key


def test_the_page_uses_only_texts_that_exist():
    keys = set(re.findall(r'(\w+): \["', (WEB / "text.js").read_text(encoding="utf-8")))
    page = (WEB / "index.html").read_text(encoding="utf-8")
    assert set(re.findall(r'data-i18n(?:-[a-z]+)?="(\w+)"', page)) <= keys
    for f in [WEB / "app.js", *(WEB / "ws").glob("*.js")]:
        assert set(re.findall(r'\bt\("(\w+)"', f.read_text(encoding="utf-8"))) <= keys, f.name


def test_the_offline_copy_lists_every_file_of_the_page():
    worker = (WEB / "sw.js").read_text(encoding="utf-8")
    listed = set(re.findall(r'"([^"]+)"', worker.split("FILES = [")[1].split("]")[0])) - {"./"}
    there = {p.relative_to(WEB).as_posix() for p in WEB.rglob("*") if p.is_file()} - {"sw.js", "fonts/OFL-Cabin.txt"}
    assert listed == there


@pytest.mark.parametrize("women,men,want", [(6, 4, "women"), (4, 6, "men"), (5, 5, "mixed")])
def test_a_role_is_dominated_from_sixty_per_cent(women, men, want):
    assert K.dominance(women, men) == want
