"""
The committee's arithmetic: several people score the same roles alone, the model finds where they differ, and the
levels they agree become points and grades.

This is the reference for web/committee.js: src/build_committee.py writes what these functions give for the sample
and for random committees, and tests/js/check_committee.mjs fails at the first difference. Plain Python, in the same
order of operations as the JavaScript, so the two agree to the last digit that matters.

The rules follow Tool 5 of the EU guidelines (EC and EIGE, 2026): members score alone, the same level from everybody is
agreed, any difference is discussed, and the total is not shown while levels are being chosen.
"""
import math

import config as C

AGREED, NEAR, APART = "agreed", "near", "apart"


def tidy(x: float) -> float:
    """Removes the last digits of floating-point sums, so a role exactly on a break falls on the same side everywhere."""
    return math.floor(x * 1e6 + 0.5) / 1e6


def step_points(subfactors: list[dict], weights: dict, drop: str | None = None) -> list[float]:
    """Points of one level on each subfactor under a factor weighting; a dropped subfactor's points go to its factor."""
    out = []
    for s in subfactors:
        in_factor = sum(x["points"] for x in subfactors if x["factor"] == s["factor"] and x["code"] != drop)
        pts = 0 if s["code"] == drop else s["points"] / in_factor * weights[s["factor"]] * C.TOTAL_POINTS / 100
        out.append(pts / s["max_level"])
    return out


def total(levels: list[float], steps: list[float]) -> float:
    t = 0.0
    for level, step in zip(levels, steps):
        t += level * step
    return tidy(t)


def median(values: list[int]) -> float:
    v = sorted(values)
    n = len(v)
    return v[n // 2] if n % 2 else (v[n // 2 - 1] + v[n // 2]) / 2


def spread(values: list[int]) -> dict:
    """What the chair reads out for one subfactor of one role: how many members gave each level, never who."""
    counts = {v: values.count(v) for v in sorted(set(values))}
    top = max(counts, key=lambda v: (counts[v], -v))
    lo, hi = min(values), max(values)
    return {"values": sorted(values), "n": len(values), "min": lo, "max": hi, "median": median(values),
            "majority": top if counts[top] * 2 > len(values) else None,
            "state": AGREED if lo == hi else NEAR if hi - lo == 1 else APART}


# ---- grades ----------------------------------------------------------------------------------------
def place_bands(points: list[float]) -> dict:
    """The model's rule for where the grades start, on any set of roles: equal bands of GRADE_WIDTH points, from the
    start (steps of 5) that leaves the fewest roles near a break. The search begins at the band that holds the
    lowest role, counting from GRADE_FROM, so on the model's 36 roles it is model.place_bands."""
    first = C.GRADE_FROM + math.floor((min(points) - C.GRADE_FROM) / C.GRADE_WIDTH) * C.GRADE_WIDTH
    best = None
    for start in range(first, first + C.GRADE_WIDTH, 5):
        b = bands(start, C.GRADE_WIDTH, max(points))
        near = sum(to_break(p, b) < C.BOUNDARY for p in points)
        if best is None or near < best[0]:
            best = (near, b)
    return best[1]


def bands(start: float, width: float, highest: float) -> dict:
    return {"start": start, "width": width, "n": max(1, math.floor((highest - start) / width) + 1)}


def tool5_bands() -> dict:
    """Tool 5's default: ten groups of 120 points, the first from 0 to 120 included."""
    return {"start": 0, "width": C.EIGE_GROUP, "n": C.TOTAL_POINTS // C.EIGE_GROUP, "closed": True}


def grade(p: float, b: dict) -> int:
    x = (p - b["start"]) / b["width"]
    return int(min(b["n"], max(1, math.ceil(x) if b.get("closed") else math.floor(x) + 1)))


def to_break(p: float, b: dict) -> float:
    if b["n"] < 2:
        return math.inf
    return tidy(min(abs(p - (b["start"] + k * b["width"])) for k in range(1, b["n"])))


# ---- the committee ---------------------------------------------------------------------------------
def scored(scores: dict, members: list[str], role: str, i: int) -> list[int]:
    """The levels given on subfactor i of a role by the members who scored it."""
    out = [scores.get(m, {}).get(role, [None] * (i + 1))[i] for m in members]
    return [v for v in out if v is not None]


def differences(roles: list[str], members: list[str], scores: dict, steps: list[float], rule: dict | None = None) -> dict:
    """Every subfactor of every role: the spread, and whether settling it at one end or the other, with every other
    subfactor at its median, would put the role in another grade. The bands come from the medians, before any decision."""
    cells = {r: [spread(v) if (v := scored(scores, members, r, i)) else None for i in range(len(steps))] for r in roles}
    whole = [r for r in roles if all(cells[r])]
    first = {r: total([c["median"] for c in cells[r]], steps) for r in whole}
    b = rule or (place_bands(list(first.values())) if first else bands(C.GRADE_FROM, C.GRADE_WIDTH, C.TOTAL_POINTS))
    for r in roles:
        for i, c in enumerate(cells[r]):
            if c is None:
                continue
            c["counts"] = False
            if r in first and c["state"] != AGREED:
                g = grade(first[r], b)
                at = [tidy(first[r] + (v - c["median"]) * steps[i]) for v in (c["min"], c["max"])]
                c["counts"] = any(grade(p, b) != g for p in at)
    return {"cells": cells, "first": first, "bands": b}


def agreement(cells: dict, i: int | None = None) -> dict:
    """Of every pair of members on every role: how many gave the same level, and how many within one level."""
    pairs = same = close = 0
    for row in cells.values():
        for c in row if i is None else [row[i]]:
            if c is None:
                continue
            v = c["values"]
            for a in range(len(v)):
                for z in range(a + 1, len(v)):
                    pairs += 1
                    same += v[a] == v[z]
                    close += abs(v[a] - v[z]) <= 1
    return {"pairs": pairs, "same": same, "close": close}


def dominance(women: int, men: int) -> str:
    """Tool 5: women-dominated from 60% women, men-dominated from 60% men."""
    n = women + men
    if not n:
        return ""
    return "women" if women / n >= C.DOMINATED else "men" if men / n >= C.DOMINATED else "mixed"


def leaning(roles: list[str], members: list[str], scores: dict, steps: list[float], dom: dict) -> dict:
    """Each member's points against the average of the other members on the same roles, for women- and men-dominated
    roles apart: a member who marks one group down shows here."""
    out = {}
    for m in members:
        gaps = {"women": [], "men": []}
        for r in roles:
            if dom.get(r) not in gaps:
                continue
            row = {x: scores.get(x, {}).get(r) for x in members}
            others = [v for x, v in row.items() if x != m and v and None not in v]
            if not row[m] or None in row[m] or not others:
                continue
            gaps[dom[r]].append(total(row[m], steps) - sum(total(v, steps) for v in others) / len(others))
        out[m] = {k: tidy(sum(g) / len(g)) if g else None for k, g in gaps.items()}
    return out


def overlooked(levels: dict, subfactors: list[dict], weights: dict, b: dict, dom: dict) -> list[dict]:
    """model.py's leave-one-out test on the committee's levels: the share of a role's points that rests on each
    often overlooked subfactor, and the roles that would fall a grade without it, by who holds them."""
    base = step_points(subfactors, weights)
    out = []
    for code in C.OVERLOOKED:
        i = next(k for k, s in enumerate(subfactors) if s["code"] == code)
        without = step_points(subfactors, weights, code)
        row = {"code": code}
        for who in ("women", "men"):
            rs = [r for r in levels if dom.get(r) == who and total(levels[r], base) > 0]
            shares = [levels[r][i] * base[i] / total(levels[r], base) for r in rs]
            row[who] = tidy(sum(shares) / len(shares)) if shares else None
            row[who + "_down"] = sum(grade(total(levels[r], without), b) < grade(total(levels[r], base), b) for r in rs)
        out.append(row)
    return out
