"""
Writes the role leveller's data, web/data.json, and its example file, web/sample_roles.csv.

web/ is the browser tool, published at /tool/: level one role on the 14 subfactors and read its points, grade,
distance to a break and roles of equal value, or load a file of roles and get the grades for all of them, with
the job architecture matrix and the grade each role would get under another weighting. The arithmetic is the
model's (level / top level x subfactor points, equal-width bands); tests/js/check_engine.mjs proves it against
the vectors src/tool_reference.py writes from model.py.

site/level.html, the first version of the leveller, is kept as a redirect so links already shared still work.
"""
import csv
import io
import json

import config as C
import model

WEB = C.ROOT / "web"
IT = C.DATA / "it.json"

REDIRECT = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Role leveller</title>
<meta http-equiv="refresh" content="0; url=tool/">
<link rel="canonical" href="tool/">
</head>
<body>
<p>The role leveller has moved: <a href="tool/">open it here</a>.</p>
</body>
</html>
"""


def site_data(o: dict) -> dict:
    d, r, b = o["d"], o["roles"], o["bands"]
    sub = d["subfactors"]
    desc = d["descriptors"]
    prof = d["profiles"].set_index("role")
    return {
        "total": C.TOTAL_POINTS,
        "factors": [{"name": f, "weight": C.FACTOR_WEIGHTS[f]} for f in C.FACTORS],
        "weightings": [{"name": n, "weights": w} for n, w in C.WEIGHTINGS.items()],
        "subfactors": [{"code": t.code, "factor": t.factor, "name": t.subfactor, "definition": t.definition,
                        "points": int(t.points), "max_level": int(t.max_level),
                        "levels": list(desc.loc[desc["subfactor"] == t.code].sort_values("level")["descriptor"]),
                        "level_text": list(desc.loc[desc["subfactor"] == t.code].sort_values("level")["description"]
                                           .fillna(""))}
                       for t in sub.itertuples(index=False)],
        "bands": {"start": b.start, "width": b.width, "n": b.n, "breaks": b.breaks, "boundary": C.BOUNDARY},
        "families": C.FAMILIES,
        "roles": [{"role": role, "family": t.family, "level": t.level, "title": t.title, "grade": int(t.grade),
                   "points": float(t.points), "purpose": prof.loc[role, "purpose"],
                   "levels": [int(o["levels"].loc[role, c]) for c in sub["code"]]} for role, t in r.iterrows()],
        "it": json.loads(IT.read_text(encoding="utf-8")),
    }


def sample_csv(o: dict) -> str:
    """The 36 roles in the layout a user's own file takes: one row per role, one column per subfactor."""
    sub = o["d"]["subfactors"]
    out = io.StringIO()
    w = csv.writer(out, lineterminator="\n")
    w.writerow(["Role", "Family", *[f"{t.code} {t.subfactor}" for t in sub.itertuples(index=False)]])
    for role, t in o["roles"].iterrows():
        w.writerow([t.title + f" ({t.level})", t.family, *[int(o["levels"].loc[role, c]) for c in sub["code"]]])
    return out.getvalue()


def write_site(o: dict) -> None:
    WEB.mkdir(exist_ok=True)
    data = json.dumps(site_data(o), ensure_ascii=False, indent=1, sort_keys=True) + "\n"
    (WEB / "data.json").write_text(data, encoding="utf-8")
    (WEB / "sample_roles.csv").write_text(sample_csv(o), encoding="utf-8")
    C.SITE.mkdir(exist_ok=True)
    (C.SITE / "level.html").write_text(REDIRECT, encoding="utf-8")


if __name__ == "__main__":
    write_site(model.run())
    print("site -> web/data.json, web/sample_roles.csv, site/level.html (redirect to tool/)")
