"""The role leveller carries the model's numbers."""
import json
import re

import build_site
import config as C


def test_the_leveller_reproduces_every_role(out):
    d = build_site.site_data(out)
    b = d["bands"]
    for r in d["roles"]:
        total = sum(l * s["per_level"] for l, s in zip(r["levels"], d["subfactors"]))
        assert abs(total - r["points"]) < 1e-6
        assert min(b["n"], max(1, int((total - b["start"]) // b["width"]) + 1)) == r["grade"]


def test_the_published_page_has_the_current_data(out):
    html = (C.SITE / "level.html").read_text(encoding="utf-8")
    data = json.loads(re.search(r"const D = (\{.*?\});\n", html).group(1))
    assert data == json.loads(json.dumps(build_site.site_data(out), sort_keys=True))
