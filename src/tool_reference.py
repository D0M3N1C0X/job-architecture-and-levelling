"""
Writes tests/fixtures/js_vectors.json: what model.py gives for the 36 roles and for 300 random level profiles,
under every weighting. tests/js/check_engine.mjs recomputes each case with web/engine.js and fails at the first
difference, so the browser tool and the report cannot drift apart.

    python src/tool_reference.py
"""
import json
import random

import pandas as pd

import config as C
import model

OUT = C.ROOT / "tests" / "fixtures" / "js_vectors.json"
SEED = 2026          # fixed before looking at any result
RANDOM_CASES = 300


def expected(lv: pd.DataFrame, sub: pd.DataFrame, bands: model.Bands) -> list[dict]:
    codes = list(sub["code"])
    eu = model.points(lv, sub)
    out = []
    for name in lv.index:
        p = eu.loc[name]
        total = float(p.sum())
        case = {
            "name": name,
            "levels": [int(lv.loc[name, c]) for c in codes],
            "points": [float(p[c]) for c in codes],
            "total": total,
            "by_factor": {f: float(p[sub.loc[sub["factor"] == f, "code"]].sum()) for f in C.FACTORS},
            "grade": bands.grade(total),
            "to_break": float(bands.to_boundary(total)),
            "near_break": bool(bands.to_boundary(total) < C.BOUNDARY),
            "weightings": {},
        }
        for wname, w in C.WEIGHTINGS.items():
            t = float(model.points(lv.loc[[name]], sub, w).sum(axis=1).iloc[0])
            case["weightings"][wname] = {"total": t, "grade": bands.grade(t)}
        out.append(case)
    return out


def vectors(o: dict) -> dict:
    sub, bands = o["d"]["subfactors"], o["bands"]
    codes = list(sub["code"])
    rng = random.Random(SEED)
    rand = pd.DataFrame([[rng.randint(0, int(m)) for m in sub["max_level"]] for _ in range(RANDOM_CASES)],
                        columns=codes, index=[f"random {i + 1}" for i in range(RANDOM_CASES)])
    extremes = pd.DataFrame([[0] * len(codes), [int(m) for m in sub["max_level"]]], columns=codes,
                            index=["all zero", "all top"])
    cases = expected(o["levels"], sub, bands) + expected(pd.concat([extremes, rand]), sub, bands)
    return {"seed": SEED, "bands": {"start": bands.start, "width": bands.width, "n": bands.n, "breaks": bands.breaks},
            "cases": cases}


def write(o: dict) -> None:
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(vectors(o), indent=1, sort_keys=True) + "\n", encoding="utf-8")


if __name__ == "__main__":
    write(model.run())
    print(f"vectors -> {OUT.relative_to(C.ROOT)}")
