"""
Writes the committee room's sample, web/sample_case.json, and the vectors its arithmetic is checked against,
tests/fixtures/committee_vectors.json.

The sample is a committee of five invented people scoring the 36 roles alone: each starts from the analyst's levels in
data/ and moves some of them, by the leanings written in data/committee_sample.json and a little noise, with the seed
below. The meeting is half done: four families are settled at the analyst's levels with the reasons of
data/adjustments.csv, two are still to discuss, and one question waits for information. It shows how the tool works.
It is not evidence about how committees score.

    python src/build_committee.py
"""
import json
import random

import committee as K
import config as C
import model

SAMPLE = C.DATA / "committee_sample.json"
CASE = C.ROOT / "web" / "sample_case.json"
VECTORS = C.ROOT / "tests" / "fixtures" / "committee_vectors.json"
SEED = 2026          # fixed before looking at any result
RANDOM_CASES = 60


def subfactors(o: dict) -> list[dict]:
    return [{"code": t.code, "factor": t.factor, "points": int(t.points), "max_level": int(t.max_level)}
            for t in o["d"]["subfactors"].itertuples(index=False)]


def capital(s: str) -> str:
    return s[0].upper() + s[1:].rstrip(".") + "."


def sample(o: dict) -> dict:
    spec = json.loads(SAMPLE.read_text(encoding="utf-8"))
    it = json.loads((C.DATA / "it.json").read_text(encoding="utf-8"))
    prof, adj, desc = o["d"]["profiles"], o["d"]["adjustments"], o["d"]["descriptors"]
    codes, tops = list(o["levels"].columns), dict(zip(o["d"]["subfactors"]["code"], o["d"]["subfactors"]["max_level"]))
    rng = random.Random(SEED)
    roles, scores, notes = [], {m["id"]: {} for m in spec["members"]}, {m["id"]: {} for m in spec["members"]}
    for k, p in enumerate(prof.itertuples(index=False)):
        rid, h = f"R{k + 1}", o["roles"].loc[p.role]
        roles.append({"id": rid, "title": [p.title, it["roles"][p.role]["title"]], "family": [p.family, it["families"][p.family]],
                      "level": p.level, "women": int(h["women"]), "men": int(h["headcount"] - h["women"]),
                      "profile": [f"{p.purpose}\n{capital(p.accountabilities)}",
                                  f"{it['roles'][p.role]['purpose']}\n{capital(spec['accountabilities_it'][p.role])}"]})
        n = model.level_number(p.level)
        for m in spec["members"]:
            row, said = [], {}
            for code in codes:
                level = int(o["levels"].loc[p.role, code])
                lean = next((x for x in spec["leanings"] if x[0] == m["id"] and p.family in x[1]
                             and x[2][0] <= n <= x[2][1] and x[3] == code), None)
                draw, noise, way = rng.random(), rng.random(), rng.choice((-1, 1))
                move = 0
                if lean and draw < lean[5]:
                    move = lean[4]
                    said[code] = [lean[6], lean[7]]
                elif noise < spec["noise"]:
                    move = way
                row.append(max(0, min(int(tops[code]), level + move)))
            scores[m["id"]][rid] = row
            if said:
                notes[m["id"]][rid] = said

    members = [m["id"] for m in spec["members"]]
    steps = K.step_points(subfactors(o), C.FACTOR_WEIGHTS)
    diff = K.differences([r["id"] for r in roles], members, scores, steps)
    decisions = {}
    for r, p in zip(roles, prof.itertuples(index=False)):
        n = model.level_number(p.level)
        for i, code in enumerate(codes):
            c, level = diff["cells"][r["id"]][i], int(o["levels"].loc[p.role, code])
            park = spec["parked"].get(code)
            if park and park["level"] == n:
                decisions.setdefault(r["id"], {})[code] = {"parked": True, "reason": park["note"]}
                continue
            if c["state"] == K.AGREED or p.family in spec["to_discuss"]:
                continue
            d = {"level": level, "how": "consensus"}
            against = spec["dissent"].get(f"{p.role}|{code}")
            if c["state"] == K.NEAR and c["majority"] == level and not c["counts"] and not against:
                d["how"] = "together"
            else:
                hit = adj[(adj["family"] == p.family) & (adj["subfactor"] == code) & (adj["from_level"] <= n) & (adj["to_level"] >= n)]
                if len(hit):
                    why = next(x["reason"] for x in spec["reasons_it"] if x["family"] == p.family and x["subfactor"] == code
                               and x["from_level"] == int(hit.iloc[0]["from_level"]))
                    d["reason"] = [capital(hit.iloc[0]["reason"]), capital(why)]
                else:
                    en = desc[(desc["subfactor"] == code) & (desc["level"] == level)].iloc[0]["descriptor"]
                    d["reason"] = [f"The profile matches the text of level {level}: {en}.", f"Il profilo corrisponde al testo del livello {level}: {it['levels'][code][level]}."]
                if against:
                    d.update(how="majority", dissent=against)
            decisions.setdefault(r["id"], {})[code] = d
    return {"members": spec["members"], "roles": roles, "scores": scores, "notes": notes, "decisions": decisions}


def vectors(o: dict) -> dict:
    """The sample and random committees of two to seven members, some with sheets left unfinished."""
    sub = subfactors(o)
    rng = random.Random(SEED)
    s = sample(o)
    raw = [{"name": "sample", "members": [m["id"] for m in s["members"]], "roles": [r["id"] for r in s["roles"]], "scores": s["scores"],
            "women": {r["id"]: r["women"] for r in s["roles"]}, "men": {r["id"]: r["men"] for r in s["roles"]}, "weights": C.FACTOR_WEIGHTS}]
    for k in range(RANDOM_CASES):
        members = [f"M{i + 1}" for i in range(rng.randint(1, 7))]
        roles = [f"R{i + 1}" for i in range(rng.randint(1, 12))]
        low = rng.random() < 0.3
        base = {r: [rng.randint(0, 2 if low else x["max_level"]) for x in sub] for r in roles}
        scores = {m: {r: [None if rng.random() < 0.02 else max(0, min(x["max_level"], base[r][i] + rng.choice((-2, -1, 0, 0, 0, 0, 1, 1))))
                          for i, x in enumerate(sub)] for r in roles if rng.random() < 0.95} for m in members}
        raw.append({"name": f"random {k + 1}", "members": members, "roles": roles, "scores": scores,
                    "women": {r: rng.randint(0, 30) for r in roles}, "men": {r: rng.randint(0, 30) for r in roles},
                    "weights": rng.choice(list(C.WEIGHTINGS.values()))})
    cases = []
    for c in raw:
        steps = K.step_points(sub, c["weights"])
        d = K.differences(c["roles"], c["members"], c["scores"], steps)
        dom = {r: K.dominance(c["women"][r], c["men"][r]) for r in c["roles"]}
        whole = {r: [K.median(x["values"]) for x in d["cells"][r]] for r in d["first"]}
        want = {"steps": steps, "cells": d["cells"], "first": d["first"], "bands": d["bands"],
                "grades": {r: K.grade(p, d["bands"]) for r, p in d["first"].items()},
                "tool5": {r: K.grade(p, K.tool5_bands()) for r, p in d["first"].items()},
                "to_break": {r: (None if d["bands"]["n"] < 2 else K.to_break(p, d["bands"])) for r, p in d["first"].items()},
                "agreement": K.agreement(d["cells"]), "by_subfactor": [K.agreement(d["cells"], i) for i in range(len(sub))],
                "dominance": dom, "leaning": K.leaning(c["roles"], c["members"], c["scores"], steps, dom),
                "overlooked": K.overlooked(whole, sub, c["weights"], d["bands"], dom)}
        cases.append({**c, "want": want})
    return {"seed": SEED, "cases": cases}


def write(o: dict) -> None:
    CASE.write_text(json.dumps(sample(o), ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    VECTORS.write_text(json.dumps(vectors(o), separators=(",", ":")) + "\n", encoding="utf-8")


if __name__ == "__main__":
    write(model.run())
    print("committee sample -> web/sample_case.json, vectors -> tests/fixtures/committee_vectors.json")
