"""The role leveller (web/) carries the model's numbers and every piece of its text in Italian too."""
import json

import build_site
import config as C
import tool_reference


def test_the_leveller_reproduces_every_role(out):
    d = build_site.site_data(out)
    b = d["bands"]
    for r in d["roles"]:
        total = sum(level / s["max_level"] * s["points"] for level, s in zip(r["levels"], d["subfactors"]))
        assert abs(total - r["points"]) < 1e-9
        assert min(b["n"], max(1, int((total - b["start"]) // b["width"]) + 1)) == r["grade"]


def test_the_published_data_is_current(out):
    published = json.loads((build_site.WEB / "data.json").read_text(encoding="utf-8"))
    assert published == json.loads(json.dumps(build_site.site_data(out)))
    assert (build_site.WEB / "sample_roles.csv").read_text(encoding="utf-8") == build_site.sample_csv(out)


def test_the_browser_check_uses_current_vectors(out):
    assert json.loads(tool_reference.OUT.read_text(encoding="utf-8")) == json.loads(json.dumps(tool_reference.vectors(out)))


def test_every_text_has_its_italian(out):
    it = json.loads(build_site.IT.read_text(encoding="utf-8"))
    d = build_site.site_data(out)
    assert set(it["factors"]) == set(C.FACTORS)
    assert set(it["families"]) == set(C.FAMILIES)
    assert set(it["roles"]) == {r["role"] for r in d["roles"]}
    for s in d["subfactors"]:
        assert it["subfactors"][s["code"]]["name"] and it["subfactors"][s["code"]]["definition"]
        assert len(it["levels"][s["code"]]) == len(s["levels"])
        assert all(it["levels"][s["code"]])
        # every official description has its translation, and only those
        assert [bool(x) for x in it["level_text"][s["code"]]] == [bool(x) for x in s["level_text"]]


def test_old_links_still_land_on_the_tool():
    assert 'url=tool/' in (C.SITE / "level.html").read_text(encoding="utf-8")
