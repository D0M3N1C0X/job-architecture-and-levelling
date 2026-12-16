"""
From role description to grade, in six steps that a job evaluation committee would recognise:

1. Level each role on the 14 subfactors: the levelling guide gives a base level for each job level, and
   each family adjustment adds or removes levels for a stated reason (data/guide.csv, data/adjustments.csv).
2. Turn levels into points: level / top level x the subfactor's points (data/subfactors.csv).
3. Turn points into grades with equal-width bands, and flag the roles close to a break.
4. Compare with the four-factor evaluation of pay-transparency-readiness-kit and with Tool 5's default groups.
5. Test the result for gender bias: who holds each role, other weightings, subfactors dropped in turn.
6. Test it for the committee: which single one-level disagreement would move a role to another grade.

Every step is a function of the CSV files and config.py, so the Excel model can redo it with formulas.
"""
import hashlib
import math

import pandas as pd

import config as C


def _sha(path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def load() -> dict:
    for path, digest in ((C.SOURCE_EMPLOYEES, C.SOURCE_SHA256), (C.SOURCE_KIT, C.KIT_SHA256)):
        if _sha(path) != digest:
            raise ValueError(f"{path.name} does not match its pinned checksum: copy it again from the source repo")
    sub = pd.read_csv(C.SUBFACTORS, dtype={"code": str})
    if sub["points"].sum() != C.TOTAL_POINTS:
        raise ValueError("subfactor points must add up to TOTAL_POINTS")
    by_factor = sub.groupby("factor")["points"].sum()
    for f, w in C.FACTOR_WEIGHTS.items():
        if by_factor[f] != w * C.TOTAL_POINTS // 100:
            raise ValueError(f"{f}: subfactor points do not add up to the factor weight")
    guide = pd.read_csv(C.GUIDE, dtype={"subfactor": str}).set_index("subfactor")
    adj = pd.read_csv(C.ADJUSTMENTS, dtype={"subfactor": str})
    unknown = set(adj["family"]) - set(C.FAMILIES) | set(adj["subfactor"]) - set(sub["code"])
    if unknown:
        raise ValueError(f"adjustments name unknown families or subfactors: {sorted(unknown)}")
    return {
        "subfactors": sub,
        "descriptors": pd.read_csv(C.DESCRIPTORS, dtype={"subfactor": str}),
        "guide": guide,
        "adjustments": adj,
        "profiles": pd.read_csv(C.PROFILES),
        "employees": pd.read_csv(C.SOURCE_EMPLOYEES, parse_dates=["hire_date", "exit_date"]),
        "kit": pd.read_csv(C.SOURCE_KIT),
    }


def level_number(level: str) -> int:
    return int(level[1:])


def levels(d: dict) -> pd.DataFrame:
    """One row per role, one column per subfactor: base level plus family adjustments, kept in range."""
    sub, guide, adj = d["subfactors"], d["guide"], d["adjustments"]
    top = sub.set_index("code")["max_level"]
    rows = []
    for p in d["profiles"].itertuples(index=False):
        n = level_number(p.level)
        row = {"role": p.role}
        for code in sub["code"]:
            hit = adj[(adj["family"] == p.family) & (adj["subfactor"] == code)
                      & (adj["from_level"] <= n) & (adj["to_level"] >= n)]
            row[code] = int(max(0, min(top[code], guide.loc[code, p.level] + hit["delta"].sum())))
        rows.append(row)
    return pd.DataFrame(rows).set_index("role")


def subfactor_points(sub: pd.DataFrame, weights: dict, drop: str | None = None) -> pd.Series:
    """Points per subfactor under a factor weighting; a dropped subfactor's points go to the rest of its factor."""
    s = sub.set_index("code")
    pts = s["points"].astype(float).where(s.index != drop, 0.0)
    out = {}
    for f, w in weights.items():
        codes = s.index[s["factor"] == f]
        out.update((pts[codes] / pts[codes].sum() * w * C.TOTAL_POINTS / 100).to_dict())
    return pd.Series(out)[s.index]


def points(lv: pd.DataFrame, sub: pd.DataFrame, weights: dict = C.FACTOR_WEIGHTS, drop=None) -> pd.DataFrame:
    top = sub.set_index("code")["max_level"]
    return lv / top * subfactor_points(sub, weights, drop)


class Bands:
    """Equal-width grades: grade 1 is everything below start + width, the top grade everything above."""

    def __init__(self, start: int, n: int, width: int = C.GRADE_WIDTH):
        self.start, self.n, self.width = start, n, width
        self.breaks = [start + k * width for k in range(1, n)]

    def grade(self, p: float) -> int:
        return int(min(self.n, max(1, math.floor((p - self.start) / self.width) + 1)))

    def to_boundary(self, p: float) -> float:
        return min(abs(p - b) for b in self.breaks)


def place_bands(pts: pd.Series) -> Bands:
    best = None
    for start in range(C.GRADE_FROM, C.GRADE_FROM + C.GRADE_WIDTH, 5):
        n = math.floor((pts.max() - start) / C.GRADE_WIDTH) + 1
        b = Bands(start, n)
        near = sum(b.to_boundary(p) < C.BOUNDARY for p in pts)
        if best is None or near < best[0]:
            best = (near, b)
    return best[1]


def holders(employees: pd.DataFrame) -> pd.DataFrame:
    """Headcount and women's share by role, on the snapshot date."""
    when = pd.Timestamp(C.SNAPSHOT)
    e = employees[(employees["hire_date"] <= when) & (employees["exit_date"].isna() | (employees["exit_date"] > when))]
    e = e.assign(role=e["department"] + " " + e["job_level"], woman=(e["gender"] == "F").astype(int))
    h = e.groupby("role").agg(headcount=("woman", "size"), women=("woman", "sum"))
    h["women_share"] = h["women"] / h["headcount"]
    h["dominance"] = "mixed"
    h.loc[h["women_share"] >= C.DOMINATED, "dominance"] = "women-dominated"
    h.loc[1 - h["women_share"] >= C.DOMINATED, "dominance"] = "men-dominated"
    return h


def eige_group(p: float) -> int:
    """Tool 5's default grouping: group 1 holds 0-120 points, group 10 1,081-1,200 (10% of the scale each)."""
    return int(min(C.TOTAL_POINTS // C.EIGE_GROUP, max(1, math.ceil(p / C.EIGE_GROUP))))


def one_level(lv: pd.DataFrame, sub: pd.DataFrame, bands: Bands, grade: pd.Series) -> pd.DataFrame:
    """Every single one-level change a second evaluator could make: each role, each subfactor, one level up and one
    down (where the scale allows), with the grade it would give. The bands stay where they are."""
    top = sub.set_index("code")["max_level"]
    step = subfactor_points(sub, C.FACTOR_WEIGHTS) / top
    base = (lv * step).sum(axis=1)
    rows = []
    for role in lv.index:
        for code in lv.columns:
            for move in (1, -1):
                new = lv.loc[role, code] + move
                if 0 <= new <= top[code]:
                    g = bands.grade(base[role] + move * step[code])
                    rows.append({"role": role, "subfactor": code, "move": move, "grade": g,
                                 "moved": g != grade[role]})
    return pd.DataFrame(rows)


def robustness(changes: pd.DataFrame, roles: pd.DataFrame) -> pd.DataFrame:
    """Per role: how many single one-level changes move its grade, and on which subfactors (+ up, - down)."""
    out = []
    for role in roles.index:
        c = changes[changes["role"] == role]
        hit = c[c["moved"]]
        out.append({"role": role, "changes": len(c), "moves": int(c["moved"].sum()),
                    "up": " ".join(hit.loc[hit["move"] > 0, "subfactor"]),
                    "down": " ".join(hit.loc[hit["move"] < 0, "subfactor"])})
    return pd.DataFrame(out).set_index("role")


KIT_WEIGHTS = {"skills": 35, "effort": 15, "responsibility": 35, "working_conditions": 15}
KIT_GRADES = [(100, "A"), (160, "B"), (200, "C"), (250, "D"), (300, "E"), (340, "F"), (400, "G")]


def kit(d: dict) -> pd.DataFrame:
    k = d["kit"].set_index("role")
    k["kit_points"] = sum(k[f] * w for f, w in KIT_WEIGHTS.items())
    k["kit_grade"] = [max(g for lo, g in KIT_GRADES if p >= lo) for p in k["kit_points"]]
    return k[["kit_points", "kit_grade"]]


def run(d: dict | None = None) -> dict:
    d = d or load()
    sub = d["subfactors"]
    lv = levels(d)
    pts = points(lv, sub)
    roles = d["profiles"].set_index("role")[["family", "level", "track", "title"]].copy()
    for f in C.FACTORS:
        roles[f] = pts[sub.loc[sub["factor"] == f, "code"]].sum(axis=1)
    roles["points"] = pts.sum(axis=1)
    bands = place_bands(roles["points"])
    roles["grade"] = roles["points"].map(bands.grade)
    roles["to_boundary"] = roles["points"].map(bands.to_boundary)
    roles["boundary"] = roles["to_boundary"] < C.BOUNDARY
    roles["eige_group"] = roles["points"].map(eige_group)
    roles["eige_to_break"] = (roles["points"] % C.EIGE_GROUP).map(lambda x: min(x, C.EIGE_GROUP - x))
    roles = roles.join(holders(d["employees"])).join(kit(d))
    # rank on each scheme, 1 = highest, to compare two scales with different ranges
    roles["rank"] = roles["points"].rank(ascending=False, method="min").astype(int)
    roles["kit_rank"] = roles["kit_points"].rank(ascending=False, method="min").astype(int)

    sens = pd.DataFrame(index=roles.index)
    for name, w in C.WEIGHTINGS.items():
        sens[name + " points"] = points(lv, sub, w).sum(axis=1)
        sens[name] = sens[name + " points"].map(bands.grade)
    drops = []
    for code in C.OVERLOOKED:
        g = points(lv, sub, drop=code).sum(axis=1).map(bands.grade)
        lost = pts[code]
        for dom in ("women-dominated", "mixed", "men-dominated"):
            m = roles["dominance"] == dom
            drops.append({"subfactor": code, "dominance": dom, "roles": int(m.sum()),
                          "share_lost": float((lost[m] / roles.loc[m, "points"]).mean()) if m.any() else float("nan"),
                          "grade_down": int(((g < roles["grade"]) & m).sum())})
    within = within_level(roles)
    changes = one_level(lv, sub, bands, roles["grade"])
    robust = robustness(changes, roles)
    by_sub = changes.groupby("subfactor")["moved"].agg(["sum", "size"]).reindex(sub["code"])
    by_grade = roles.groupby("grade").agg(roles=("points", "size"), headcount=("headcount", "sum"),
                                          women=("women", "sum"), boundary=("boundary", "sum"))
    by_grade = by_grade.reindex(range(1, bands.n + 1), fill_value=0)
    by_grade["women_share"] = by_grade["women"] / by_grade["headcount"]
    by_dom = roles.groupby("dominance").agg(roles=("points", "size"), headcount=("headcount", "sum"),
                                            points=("points", "mean"))
    return {"d": d, "levels": lv, "points": pts, "roles": roles, "sensitivity": sens,
            "drops": pd.DataFrame(drops), "within": within, "by_grade": by_grade, "by_dominance": by_dom, "bands": bands,
            "matrix": matrix(roles, bands), "changes": changes, "robustness": robust, "robust_by_subfactor": by_sub}


def within_level(roles: pd.DataFrame) -> pd.DataFrame:
    """For each job level, points against women's share: does a more female role score lower at the same level?"""
    out = []
    for lvl, g in roles.groupby("level"):
        out.append({"level": lvl, "corr": float(g["points"].corr(g["women_share"])),
                    "most_female": g["women_share"].idxmax(), "most_female_share": float(g["women_share"].max()),
                    "most_female_points": float(g.loc[g["women_share"].idxmax(), "points"]),
                    "mean_points": float(g["points"].mean())})
    return pd.DataFrame(out).set_index("level")


def matrix(roles: pd.DataFrame, bands: Bands) -> pd.DataFrame:
    """The job architecture: grades down, families across, role titles in the cells."""
    m = roles.reset_index().pivot_table(index="grade", columns="family", values="title",
                                        aggfunc=lambda t: " / ".join(t))
    return m.reindex(index=range(bands.n, 0, -1), columns=C.FAMILIES)
