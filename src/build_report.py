"""
Writes reports/report.md and its figures: the read-out for an HR director, a reward lead or a works council.
Every figure comes from model.run(), the same results the workbook reconciles against.
"""
import charts
import config as C
import model

FIG = C.REPORTS / "figures"


def pct(x, d=0):
    return f"{'−' if x < 0 else ''}{abs(x) * 100:.{d}f}%"


def pts(x):
    return f"{x:,.0f}"


def table(head, rows, align):
    out = ["| " + " | ".join(head) + " |", "|" + "|".join("---:" if a == "r" else "---" for a in align) + "|"]
    return "\n".join(out + ["| " + " | ".join(str(c) for c in r) + " |" for r in rows])


def listing(items):
    items = list(items)
    return items[0] if len(items) == 1 else ", ".join(items[:-1]) + " and " + items[-1]


def facts(o: dict) -> dict:
    r, b = o["roles"], o["bands"]
    rb = o["robustness"]
    sub = o["d"]["subfactors"].set_index("code")
    step = model.subfactor_points(o["d"]["subfactors"], C.FACTOR_WEIGHTS) / sub["max_level"]
    eg = r["eige_group"]
    pairs = [(a, c) for i, a in enumerate(r.index) for c in r.index[i + 1:] if r.loc[a, "grade"] == r.loc[c, "grade"]]
    dr = o["drops"].set_index(["subfactor", "dominance"])["share_lost"]
    gd = o["drops"].groupby(["subfactor", "dominance"])["grade_down"].sum()
    s = o["sensitivity"]
    names = list(C.WEIGHTINGS)
    moved = (r["kit_rank"] - r["rank"])
    edge = r[r["boundary"]].sort_values("to_boundary")
    low = r[r["level"].isin(["L1", "L2"])]
    up_front = low[low["family"].isin(["Customer Service", "Operations"])]
    return {
        "n": len(r), "grades": b.n, "start": b.start, "breaks": b.breaks,
        "min": r["points"].min(), "max": r["points"].max(),
        "spearman": r[["points", "kit_points"]].corr(method="spearman").iloc[0, 1],
        "moved": moved, "edge": edge,
        "changes": {n: int((s[n] != s[names[0]]).sum()) for n in names[1:]},
        "women_bottom": o["by_grade"].loc[1, "women_share"], "women_top": o["by_grade"].loc[b.n, "women_share"],
        "hc": int(r["headcount"].sum()),
        "drop": dr, "grade_down": gd,
        "by_dom": o["by_dominance"],
        "up_front": up_front,
        "kit_changes": names[1],
        "robust": rb, "movable": int((rb["moves"] > 0).sum()), "stable": int((rb["moves"] == 0).sum()),
        "n_changes": int(rb["changes"].sum()), "n_moving": int(rb["moves"].sum()),
        "by_sub": o["robust_by_subfactor"], "step": step,
        "eige_groups": int(eg.nunique()), "eige_near": int((r["eige_to_break"] < C.BOUNDARY).sum()),
        "pairs": len(pairs), "pairs_split": sum(eg[a] != eg[c] for a, c in pairs),
        "l5_spread": float(r.loc[r["level"] == "L5", "points"].max() - r.loc[r["level"] == "L5", "points"].min()),
    }


def write(o: dict) -> dict:
    FIG.mkdir(parents=True, exist_ok=True)
    f = facts(o)
    r, b = o["roles"], o["bands"]
    # the claims written in words below, checked against the numbers before they are printed
    g = r.set_index(["family", "level"])["grade"]
    for lvl in ("L1", "L2"):
        assert min(g[("Customer Service", lvl)], g[("Operations", lvl)]) > max(g[(x, lvl)] for x in ("Tech", "Sales", "Finance"))
    guide = o["d"]["guide"]
    assert (guide.loc["1.1", "L3"], guide.loc["1.3", "L3"], guide.loc["2.1", "L3"]) == (6, 3, 1)
    desc = o["d"]["descriptors"].set_index(["subfactor", "level"])["descriptor"]

    cells = {}
    for _, t in r.sort_values(["family", "level"]).iterrows():
        cells.setdefault((int(t.grade), t.family), []).append((t.title, bool(t.boundary)))
    (FIG / "01_architecture.svg").write_text(charts.architecture(
        cells, C.FAMILIES, "One grade structure for six families",
        f"36 roles in {b.n} grades of {C.GRADE_WIDTH} points each; a grade is a set of jobs of equal value",
        f"within {C.BOUNDARY} points of a break: back to the committee"), encoding="utf-8")
    (FIG / "02_points.svg").write_text(charts.points_by_level(
        [(t.family, model.level_number(t.level), t.points, bool(t.boundary)) for t in r.itertuples()],
        b.breaks, C.FAMILIES, "Grades cut across job levels",
        f"Points of each role by family; grades are bands of {C.GRADE_WIDTH} points, orange dots sit within "
        f"{C.BOUNDARY} points of a break"), encoding="utf-8")
    labels = {code: f"{code} {n}" for code, n in zip(o["d"]["subfactors"]["code"], o["d"]["subfactors"]["subfactor"])}
    (FIG / "03_leave_one_out.svg").write_text(charts.leave_one_out(
        [(labels[c], f["drop"][(c, "women-dominated")], f["drop"][(c, "men-dominated")]) for c in C.OVERLOOKED],
        "Leave one subfactor out, and who loses",
        "Average share of a role's points that comes from each subfactor, by who mostly holds the role"),
        encoding="utf-8")
    (FIG / "04_rank_shift.svg").write_text(charts.rank_shift(
        [(role, int(t.kit_rank), int(t["rank"]), t.women_share) for role, t in r.iterrows()],
        "Fourteen subfactors keep the order, and move the edges",
        "Rank of each role under the kit's four factors and under this plan; labelled where it moves 3 places or more"),
        encoding="utf-8")

    dom = f["by_dom"]
    d = f["drop"]
    gd = f["grade_down"]
    edge = f["edge"]
    L = []
    add = L.append
    add("# From role description to grade")
    add("")
    add(f"**Scope:** the 36 roles of the synthetic organisation in [hr-people-analytics]({C.SOURCE_REPO}), six families "
        f"by six levels, held by {f['hc']:,} people on 30 June 2026")
    add("**Method:** the standard point-factor pathway of the EU-wide guidelines on gender-neutral job evaluation (EC and "
        f"EIGE, March 2026): 14 subfactors, the {C.TOTAL_POINTS:,}-point default plan of the guidelines' Tool 5, "
        f"weighted 40/35/15/10, and the guidelines' own description of every level")
    add(f"**Data:** role profiles written for this exercise; holders from hr-people-analytics; the comparison is the "
        f"four-factor evaluation of [pay-transparency-readiness-kit]({C.KIT_REPO}). The levels are a dry run by one "
        f"analyst, the input a committee would start from, not its result")
    add("")
    add("> The Pay Transparency Directive asks employers to compare work of equal value on objective, gender-neutral "
        "criteria that include skills, effort, responsibility and working conditions (Article 4), and to make the "
        "criteria for pay and progression accessible (Article 6). A job architecture is where those criteria become "
        "grades. Not legal advice.")
    add("")

    add("## The answer")
    add("")
    add(f"- **{f['n']} roles fall into {f['grades']} grades of equal value.** Each grade is {C.GRADE_WIDTH} points "
        f"wide; the bands start at {f['start']} points, where they leave the fewest roles on an edge. Grades cut across "
        f"job levels: at L1 and L2, Customer Service and Operations sit a grade above Tech, Sales and Finance, because "
        f"their effort and working conditions score higher.")
    add(f"- **{len(edge)} roles are too close to a break to call, and one level either way can move "
        f"{f['movable']} of {f['n']}.** "
        + listing(f"{role} ({t.to_boundary:.0f} point{'s' if round(t.to_boundary) != 1 else ''})"
                  for role, t in edge.iterrows())
        + f" sit within {C.BOUNDARY} points of a break. Rerunning every single one-level change a second evaluator "
        f"could make, {f['n_moving']} of {f['n_changes']} move a grade; {f['stable']} roles hold whatever single level "
        f"changes. Responsibility for people, at {f['step']['2.1']:.1f} points a level, moves the most. These are the "
        f"committee's first agenda items.")
    add(f"- **The detail confirms the kit and moves its edges.** The rank order agrees with the four-factor evaluation "
        f"(Spearman {f['spearman']:.2f}); what changes is where interpersonal skills and emotional effort become "
        f"visible. {r.loc[f['moved'].idxmax(), 'title']} climbs {f['moved'].max()} places; "
        f"{r.loc[f['moved'].idxmin(), 'title']} slips {-f['moved'].min()}.")
    add(f"- **Leave out communication and women-dominated roles lose most; leave out people management and "
        f"men-dominated roles do.** Interpersonal and communication skills are {pct(d[('1.2', 'women-dominated')], 1)} "
        f"of the points of women-dominated roles against {pct(d[('1.2', 'men-dominated')], 1)} of men-dominated ones. "
        f"Responsibility for people is {pct(d[('2.1', 'men-dominated')], 1)} against "
        f"{pct(d[('2.1', 'women-dominated')], 1)}, and dropping it moves {gd[('2.1', 'men-dominated')]} men-dominated "
        f"roles down a grade.")
    add(f"- **The weights decide more than the levels.** With the kit's weights {f['changes'][list(C.WEIGHTINGS)[1]]} "
        f"roles change grade; with equal weights, {f['changes'][list(C.WEIGHTINGS)[2]]} of {f['n']}. Agree them, "
        f"and test them, before anyone looks at pay.")
    add("")

    add("## 1. From description to levels")
    add("")
    add("Every role has a profile: purpose, three accountabilities, family, level and track "
        "([data/job_profiles.csv](../data/job_profiles.csv)). Levelling it takes two steps that a committee can "
        "check line by line:")
    add("")
    add("1. **The levelling guide** gives each of the 14 subfactors a base level at each job level "
        f"([data/guide.csv](../data/guide.csv)). An L3 needs {desc[('1.1', 6)][0].lower()}{desc[('1.1', 6)][1:]}, "
        f"deals with {desc[('1.3', 3)].lower()} (level 3) and gives others basic guidance (people, level 1). Every "
        f"level is described in the guidelines' own words ([data/levels.csv](../data/levels.csv)).")
    add(f"2. **Family adjustments** add levels where the guide misses what the work demands, each with a reason "
        f"([data/adjustments.csv](../data/adjustments.csv), {len(o['d']['adjustments'])} rows). Customer Service gets "
        f"+2 on interpersonal skills and +2 on emotional effort for contacts with distressed and angry customers; "
        f"Operations +3 on physical effort; HR +2 on responsibility for information for confidential employee data.")
    add("")
    add("A level is never typed into a role. Changing one means changing the guide or an adjustment, so every "
        "decision is written down once, with its reason, and applies to every role it should.")
    add("")
    prof = o["d"]["profiles"].set_index("role")
    ex = "Customer Service L1"
    lv = o["levels"].loc[ex]
    add(f"For example, **{prof.loc[ex, 'title']}**: *{prof.loc[ex, 'purpose']}*")
    add("")
    sub = o["d"]["subfactors"].set_index("code")
    adj = o["d"]["adjustments"]
    rows = []
    for code in sub.index:
        base = int(o["d"]["guide"].loc[code, "L1"])
        why = adj[(adj["family"] == "Customer Service") & (adj["subfactor"] == code) & (adj["from_level"] <= 1)
                  & (adj["to_level"] >= 1)]
        rows.append([f"{code} {sub.loc[code, 'subfactor']}", base, int(lv[code]), desc[(code, int(lv[code]))],
                     f"{o['points'].loc[ex, code]:.0f}", "; ".join(why["reason"]) or "guide"])
    add(table(["Subfactor", "Guide", "Level", "In the guidelines' words", "Points", "Why"], rows, "lrrlrl"))
    add("")
    add(f"Total: **{r.loc[ex, 'points']:.0f} points, grade {r.loc[ex, 'grade']}.** Any role can be levelled the "
        f"same way in the [role leveller](https://d0m3n1c0x.github.io/job-architecture-and-levelling/tool/one/).")
    add("")

    add("## 2. From points to grades")
    add("")
    add(f"Points run from {pts(f['min'])} to {pts(f['max'])}. Grades are equal-width bands of {C.GRADE_WIDTH} points, "
        f"7.5% of the scale. Where they start is chosen by a rule, not by eye: the start, in steps of 5 from "
        f"{C.GRADE_FROM}, that leaves the fewest roles within {C.BOUNDARY} points of a break. It is {f['start']}, so "
        f"the breaks fall at {listing(str(x) for x in f['breaks'])}.")
    add("")
    add(f"The guidelines' Tool 5 groups jobs by default in ten groups of 10% of the scale ({C.EIGE_GROUP} points) "
        f"from zero. Those would hold the 36 roles in {f['eige_groups']} groups, with {f['eige_near']} roles within "
        f"{C.BOUNDARY} points of a break against {len(edge)} here, and would split {f['pairs_split']} of the "
        f"{f['pairs']} pairs of roles that share a grade here. Tool 5 invites its users to set their own groups; "
        f"narrower bands placed by a rule keep fewer roles on an edge. Both are in the workbook.")
    add("")
    add("![The job architecture](figures/01_architecture.svg)")
    add("")
    bg = o["by_grade"]
    rows = [[g, int(bg.loc[g, "roles"]), f"{int(bg.loc[g, 'headcount']):,}", pct(bg.loc[g, "women_share"]),
             int(bg.loc[g, "boundary"])] for g in range(b.n, 0, -1)]
    add(table(["Grade", "Roles", "Headcount", "Women", "Near a break"], rows, "rrrrr"))
    add("")
    add(f"Women are {pct(f['women_bottom'])} of grade 1 and {pct(f['women_top'])} of grade {b.n}: the organisation's "
        f"segregation is vertical, by level, more than by family. A job evaluation cannot fix that; it can make sure "
        f"the jobs women hold are not scored down.")
    add("")
    add("![Points by family and level](figures/02_points.svg)")
    add("")

    add("## 3. Against the four-factor evaluation")
    add("")
    add(f"The kit scored four factors from 1 to 5, one analyst, one rationale per role. Scoring 14 subfactors keeps its "
        f"order (Spearman {f['spearman']:.2f}) but separates what the four factors folded together:")
    add("")
    mv = f["moved"].sort_values()
    big = mv[mv.abs() >= 3]
    rows = [[role, int(r.loc[role, "kit_rank"]), int(r.loc[role, "rank"]), f"{'+' if v > 0 else '−'}{abs(v)}",
             pct(r.loc[role, "women_share"])] for role, v in big.sort_values(ascending=False).items()]
    add(table(["Role", "Kit rank", "Rank here", "Move", "Women"], rows, "lrrrr"))
    add("")
    add("- **Customer Service climbs** because interpersonal skills and psychosocial effort are scored on their own, "
        "not averaged into one effort score with the physical kind.")
    add("- **Operations slips** because physical effort is now one of three effort subfactors, and the guidelines' "
        "weights give effort 15% in all.")
    add(f"- **Managers converge**: all six L5 roles land within {f['l5_spread']:.0f} points of one another, because "
        f"people management, budgets and planning are the same subfactors whatever the family.")
    add("")
    add("![Rank under four factors and under 14 subfactors](figures/04_rank_shift.svg)")
    add("")

    add("## 4. Testing for bias")
    add("")
    add(f"The guidelines ask for the plan to be tested on jobs held mostly by women and mostly by men. Here a role is "
        f"women- or men-dominated when at least {pct(C.DOMINATED)} of its holders are of one gender:")
    add("")
    rows = [[k, int(dom.loc[k, "roles"]), f"{int(dom.loc[k, 'headcount']):,}", f"{dom.loc[k, 'points']:.0f}"]
            for k in ("women-dominated", "mixed", "men-dominated") if k in dom.index]
    add(table(["Roles", "Count", "Headcount", "Average points"], rows, "lrrr"))
    add("")
    add("Men-dominated roles score higher on average because most of them are senior. The useful test is not the "
        "average but what happens when a subfactor that the guidelines warn is often overlooked is left out, as a "
        "plan built from a traditional, industrial template would leave it:")
    add("")
    add("![Leave one subfactor out](figures/03_leave_one_out.svg)")
    add("")
    rows = []
    for code in C.OVERLOOKED:
        rows.append([labels[code], pct(d[(code, "women-dominated")], 1), pct(d[(code, "men-dominated")], 1),
                     int(gd[(code, "women-dominated")]), int(gd[(code, "men-dominated")])])
    add(table(["Subfactor left out", "Share lost, women-dom.", "Share lost, men-dom.", "Grade down, women-dom.",
               "Grade down, men-dom."], rows, "lrrrr"))
    add("")
    add("Each test drops one subfactor and gives its points to the rest of its factor, so the factor weights hold. "
        "Communication and emotional effort weigh more in the roles women mostly hold; people management in the roles "
        "men mostly hold. A plan that keeps the second and drops the first would widen the gap it is meant to measure.")
    add("")
    w = o["within"]
    corr = [f"{w.loc[lvl, 'corr']:+.2f} at {lvl}" for lvl in C.LEVELS]
    add(f"Within each job level, roles held mostly by women do not score lower: the correlation between women's share "
        f"and points is {listing(corr)}. "
        f"With six roles per level these are descriptions, not statistics.")
    add("")

    add("## 5. Weights")
    add("")
    add("The same levels under three factor weightings, with the grade bands unchanged:")
    add("")
    rows = [[n, ", ".join(f"{k} {v}" for k, v in wt.items()),
             "—" if i == 0 else f["changes"][n]] for i, (n, wt) in enumerate(C.WEIGHTINGS.items())]
    add(table(["Weighting", "Factor weights", "Roles that change grade"], rows, "llr"))
    add("")
    add("Equal weights lift every role whose working conditions are hard and push down every role whose value is in "
        "skills and responsibility: a quarter of the points for conditions is more than any guideline suggests. The "
        "weights are a negotiated choice; the guidelines ask for it to be made openly, tested and written down, and "
        "changed only for an objective, gender-neutral reason.")
    add("")

    add("## 6. One level either way")
    add("")
    add("The levels are one analyst's. The guidelines expect each member of the committee to score alone and then "
        "agree, so the useful question is not whether a level could be argued, but which arguments would change a "
        f"grade. Each of the {f['n_changes']} single changes a second evaluator could make, one role, one subfactor, "
        f"one level up or down, was rerun with the bands where they are. {f['n_moving']} move a grade; "
        f"{f['stable']} of the {f['n']} roles hold whatever single level changes.")
    add("")
    bs = f["by_sub"]
    rows = [[labels[c], f"{f['step'][c]:.1f}", f"{int(bs.loc[c, 'sum'])} of {int(bs.loc[c, 'size'])}"]
            for c in o["d"]["subfactors"]["code"]]
    add(table(["Subfactor", "Points per level", "One-level changes that move a grade"], rows, "lrr"))
    add("")
    add("The heavier the step, the more a disagreement costs: responsibility for people moves the most roles, "
        "organisational environment the fewest. The roles that a single level can move:")
    add("")
    rb = f["robust"].join(r[["grade", "points", "to_boundary"]])
    rb = rb[rb["moves"] > 0].sort_values(["moves", "to_boundary"], ascending=[False, True])
    rows = [[role, int(t.grade), f"{t.points:.0f}", f"{t.to_boundary:.0f}", f"{int(t.moves)} of {int(t.changes)}",
             t.up or "—", t.down or "—"] for role, t in rb.iterrows()]
    add(table(["Role", "Grade", "Points", "To a break", "Changes that move it", "One level up on", "One level down on"],
              rows, "lrrrrll"))
    add("")
    share = bs["sum"] / bs["size"]
    assert share.idxmax() == "2.1" and share.idxmin() == "4.2"
    l5 = r[r["level"] == "L5"]["points"].round(6)
    same = l5[l5 == l5.mode().iloc[0]]
    add(f"Two kinds of role lead the list. Those within {C.BOUNDARY} points of a break move with a level on almost any "
        f"subfactor. And {len(same)} of the six L5 managers score exactly the same, "
        f"{r.loc[same.index[0], 'to_boundary']:.0f} points over a break, so one level less on most subfactors takes "
        f"them down together. For the rest, the argument that matters is the level of responsibility for people. "
        f"That is where the committee's time goes.")
    add("")

    add("## 7. What a committee does next")
    add("")
    add("1. **Agree the plan before the roles**: subfactors, top levels, points and factor weights, with workers' "
        "representatives in the room. In Italy, start from the collective agreement's levels, which D.lgs. 96/2026 "
        "presumes compliant, and use this plan to test them.")
    add("2. **Review the levelling guide and every adjustment**, not the 504 levels: 84 base levels and "
        f"{len(o['d']['adjustments'])} adjustments carry every decision.")
    add(f"3. **Score first the {f['movable']} roles of section 6**, the {len(edge)} on an edge before the others, each "
        "member alone from the profile, then agree; then the rest. The [committee tool]"
        "(https://d0m3n1c0x.github.io/job-architecture-and-levelling/tool/) prepares the sheets, shows the differences and "
        "writes the minutes.")
    add("4. **Rerun the bias tests** on the agreed levels, and record why any result stands.")
    add("5. **Hand the grades to pay**: [equal-value-pay-ranges](https://github.com/D0M3N1C0X/equal-value-pay-ranges) "
        "prices one range per grade and country; it reads one row per role with its points.")
    add("")

    add("## Method and limits")
    add("")
    add("- **The levels are a dry run**, written by one analyst from synthetic profiles. A real evaluation is a "
        "committee's: members score alone, then agree, with workers' representatives involved.")
    add(f"- **The plan is the default of the guidelines' Tool 5**: {C.TOTAL_POINTS:,} points, the factor weights and "
        "each subfactor's share, read from the Excel file itself. The guidelines call those defaults illustrative; a "
        "committee adapts them for an objective, gender-neutral reason, and writes the reason down.")
    add("- **The level descriptions are the guidelines' own** (EC and EIGE, 2026, CC BY 4.0): the headline and "
        "description of every level of the factor and subfactor plan, unchanged; the Italian in the role leveller is "
        "this repository's translation. [docs/verification.md](../docs/verification.md) records each source.")
    add("- **Gender dominance is computed on the holders of a role on one day.** Small roles (Head of HR has one "
        "holder) swing on one person.")
    add("- **Profiles are short.** A real one is a page, written with the job holder and the manager, and evaluated "
        "for the job, not the person in it.")
    add("")
    add("Full method in [docs/method.md](../docs/method.md).")
    (C.REPORTS / "report.md").write_text("\n".join(L) + "\n", encoding="utf-8")
    return f


def main() -> None:
    write(model.run())
    print("report -> reports/report.md, reports/figures/")


if __name__ == "__main__":
    main()
