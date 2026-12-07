"""
Writes site/level.html, the role leveller: one HTML file with its data inlined, no server, no libraries.
Pick a level on each subfactor and read the points, the grade, the distance to a break and the roles of
equal value. The arithmetic is the model's: level x points per level, equal-width bands.
"""
import json

import config as C
import model

TEMPLATE = C.ROOT / "src" / "tool_template.html"


def site_data(o: dict) -> dict:
    d, r, b = o["d"], o["roles"], o["bands"]
    sub = d["subfactors"]
    per = model.subfactor_points(sub, C.FACTOR_WEIGHTS) / sub.set_index("code")["max_level"]
    desc = d["descriptors"]
    prof = d["profiles"].set_index("role")
    return {
        "total": C.TOTAL_POINTS,
        "factors": [{"name": f, "weight": C.FACTOR_WEIGHTS[f]} for f in C.FACTORS],
        "subfactors": [{"code": t.code, "factor": t.factor, "name": t.subfactor, "per_level": round(float(per[t.code]), 6),
                        "levels": list(desc.loc[desc["subfactor"] == t.code].sort_values("level")["descriptor"])}
                       for t in sub.itertuples(index=False)],
        "bands": {"start": b.start, "width": b.width, "n": b.n, "breaks": b.breaks, "boundary": C.BOUNDARY},
        "families": C.FAMILIES,
        "roles": [{"role": role, "family": t.family, "level": t.level, "title": t.title, "grade": int(t.grade),
                   "points": float(t.points), "purpose": prof.loc[role, "purpose"],
                   "levels": [int(o["levels"].loc[role, c]) for c in sub["code"]]} for role, t in r.iterrows()],
    }


def write_site(o: dict) -> None:
    C.SITE.mkdir(exist_ok=True)
    data = json.dumps(site_data(o), ensure_ascii=False, separators=(",", ":"), sort_keys=True)
    (C.SITE / "level.html").write_text(TEMPLATE.read_text(encoding="utf-8").replace("__DATA__", data), encoding="utf-8")


if __name__ == "__main__":
    write_site(model.run())
    print("site -> site/level.html")
