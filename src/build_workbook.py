"""
Builds deliverables/job_architecture.xlsx: the job evaluation a committee would work in.

Every number is a live formula over the input sheets: change a base level in the levelling guide, a family
adjustment, a factor weight or where the grades start, and every role's levels, points, grade, the job
architecture and the bias tests recalculate. The Reconciliation sheet holds the pandas results and checks
each one against its formula.

Conventions as in the rest of the portfolio: blue text = input, black = formula, green = link to another
sheet, yellow fill = key assumption, Arial throughout, no dynamic arrays.
"""
import math
from datetime import datetime
from pathlib import Path

from openpyxl import Workbook
from openpyxl.formatting.rule import CellIsRule
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter as col
from openpyxl.worksheet.hyperlink import Hyperlink

import config as C
import model
from deterministic import normalise

OUTPUT = C.DELIVERABLES / "job_architecture.xlsx"
REPO = "https://github.com/D0M3N1C0X/job-architecture-and-levelling"

FONT = "Arial"
BLUE, GREEN, INK, MUTED, WHITE = "0000FF", "008000", "1B2430", "5F6B7A", "FFFFFF"
HEADER_FILL = PatternFill("solid", fgColor="1F3A5F")
YELLOW = PatternFill("solid", fgColor="FFFF00")
FLAG = PatternFill("solid", fgColor="FCE4C4")
PCT1, COUNT, PTS = "0.0%", "#,##0", "0.0"


def font(color=INK, bold=False, italic=False, size=10):
    return Font(name=FONT, color=color, bold=bold, italic=italic, size=size)


def put(ws, ref, value, *, color=INK, bold=False, italic=False, size=10, fmt=None, fill=None, wrap=False):
    cell = ws[ref]
    cell.value = value
    cell.font = font(color, bold, italic, size)
    if fmt:
        cell.number_format = fmt
    if fill:
        cell.fill = fill
    if wrap:
        cell.alignment = Alignment(wrap_text=True, vertical="top")
    return cell


def header(ws, row, labels, start=1, height=30):
    for i, label in enumerate(labels):
        c = ws.cell(row=row, column=start + i, value=label)
        c.font = font(WHITE, bold=True)
        c.fill = HEADER_FILL
        c.alignment = Alignment(wrap_text=True, vertical="center")
    ws.row_dimensions[row].height = height


def title(ws, text, subtitle=None):
    put(ws, "A1", text, bold=True, size=14)
    if subtitle:
        put(ws, "A2", subtitle, color=MUTED, italic=True)


def widths(ws, spec):
    for k, v in spec.items():
        ws.column_dimensions[k].width = v


def plain(x):
    if x is None:
        return None
    if hasattr(x, "item"):
        x = x.item()
    if isinstance(x, float) and math.isnan(x):
        return None
    return x


def note(ws, ref, text):
    put(ws, ref, text, color=MUTED, italic=True)


class Model:
    def __init__(self, out: dict):
        self.o = out
        self.wb = Workbook()
        self.R = {}
        self.checks = []
        self.sub = out["d"]["subfactors"]
        self.codes = list(self.sub["code"])
        self.roles = out["roles"]
        self.n = len(self.roles)

    def check(self, area, item, value, ref):
        self.checks.append((area, item, plain(value), ref))

    def build(self, path: Path):
        wb = self.wb
        names = ["Cover", "Summary", "Architecture", "Roles", "Bias", "Robustness", "Sensitivity", "Guide",
                 "Adjustments", "Subfactors", "Levels", "Kit", "Settings", "Reconciliation"]
        wb.active.title = names[0]
        for n in names[1:]:
            wb.create_sheet(n)
        self.settings(wb["Settings"])
        self.subfactors(wb["Subfactors"])
        self.guide(wb["Guide"])
        self.adjustments(wb["Adjustments"])
        self.kit(wb["Kit"])
        self.role_sheet(wb["Roles"])
        self.levels_sheet(wb["Levels"])
        self.sensitivity(wb["Sensitivity"])
        self.robustness(wb["Robustness"])
        self.bias(wb["Bias"])
        self.architecture(wb["Architecture"])
        self.summary(wb["Summary"])
        self.reconciliation(wb["Reconciliation"])
        self.cover(wb["Cover"], names)
        for ws in wb.worksheets:
            ws.sheet_view.showGridLines = False
            ws.page_setup.orientation = "landscape"
            ws.page_setup.fitToWidth = 1
            ws.page_setup.fitToHeight = 0
            ws.sheet_properties.pageSetUpPr.fitToPage = True
        wb.calculation.fullCalcOnLoad = True
        stamp = datetime(2026, 1, 1)
        wb.properties.creator = "Domenico Perroni"
        wb.properties.title = "Job Architecture and Levelling"
        wb.properties.created = wb.properties.modified = stamp
        path.parent.mkdir(parents=True, exist_ok=True)
        wb.save(path)
        normalise(path)

    # ---- Settings ----------------------------------------------------------------------------------
    def settings(self, ws):
        R, b = self.R, self.o["bands"]
        title(ws, "Settings", "Every assumption. Blue cells are inputs; yellow ones move the results most.")
        widths(ws, {"A": 3, "B": 40, "C": 14, "D": 16, "E": 16, "F": 70})
        put(ws, "B4", "The point plan", bold=True, size=11)
        put(ws, "B5", "Total points")
        put(ws, "C5", C.TOTAL_POINTS, color=BLUE, fmt=COUNT)
        R["total"] = "Settings!$C$5"
        header(ws, 7, ["Factor", "Weight"], start=2, height=18)
        for i, f in enumerate(C.FACTORS, start=8):
            put(ws, f"B{i}", f)
            put(ws, f"C{i}", C.FACTOR_WEIGHTS[f], color=BLUE, fill=YELLOW)
        R["f_names"], R["f_weights"] = "Settings!$B$8:$B$11", "Settings!$C$8:$C$11"
        put(ws, "B12", "Sum")
        put(ws, "C12", "=SUM(C8:C11)")
        note(ws, "F5", "The default of the guidelines' Tool 5 (sheet 4, factor and subfactor plan).")
        note(ws, "F8", "Default weights of the EU-wide guidelines on gender-neutral job evaluation (EC and EIGE, "
                       "March 2026), Tool 5. The guidelines ask for them to be adapted only for an objective, "
                       "gender-neutral reason.")

        put(ws, "B14", "From points to grades", bold=True, size=11)
        rows = [("Grade width, points", C.GRADE_WIDTH, "g_width", None,
                 "Equal-width bands: 7.5% of the scale."),
                ("Grade 1 starts at, points", b.start, "g_start", YELLOW,
                 f"Chosen by a rule (model.place_bands): the multiple of 5 from {C.GRADE_FROM} that leaves the fewest "
                 "roles near a break. Change it to see roles move."),
                ("Number of grades", None, "g_n", None, "Enough grades to reach the highest-scoring role."),
                ("Boundary zone, points", C.BOUNDARY, "g_boundary", None,
                 "A role this close to a break goes back to the committee: one level of mental effort moves it. "
                 "The Robustness sheet tries every one-level change."),
                ("Dominated role: share of one gender", C.DOMINATED, "dominated", None,
                 "The rule of Tool 5, sheet 3: 60% or more women, or 60% or more men. A convention, not a legal "
                 "threshold."),
                ("Tool 5 default group, points", C.EIGE_GROUP, "eige", None,
                 "Tool 5's own grouping (sheet 8): ten groups of 10% of the scale from 0 points. Shown next to the "
                 "grades, not used for them.")]
        for i, (label, value, key, fill, text) in enumerate(rows, start=15):
            put(ws, f"B{i}", label)
            R[key] = f"Settings!$C${i}"
            if key == "g_n":
                put(ws, f"C{i}", f"=INT((MAX(Roles!$AM$6:$AM${5 + self.n})-C16)/C15)+1")
            else:
                put(ws, f"C{i}", value, color=BLUE, fill=fill, fmt=PCT1 if key == "dominated" else None)
            note(ws, f"F{i}", text)
        self.check("Settings", "Number of grades", b.n, "Settings!C17")

        put(ws, "B22", "Weightings tested (Sensitivity sheet)", bold=True, size=11)
        header(ws, 23, ["Factor", *C.WEIGHTINGS], start=2, height=30)
        for i, f in enumerate(C.FACTORS, start=24):
            put(ws, f"B{i}", f)
            for j, w in enumerate(C.WEIGHTINGS.values()):
                put(ws, f"{col(3 + j)}{i}", w[f], color=BLUE)
        R["w_alt"] = [f"Settings!${col(3 + j)}$24:${col(3 + j)}$27" for j in range(len(C.WEIGHTINGS))]

        put(ws, "B30", "Four-factor evaluation of pay-transparency-readiness-kit", bold=True, size=11)
        header(ws, 31, ["Criterion", "Weight"], start=2, height=18)
        for i, (f, w) in enumerate(model.KIT_WEIGHTS.items(), start=32):
            put(ws, f"B{i}", f.replace("_", " ").capitalize())
            put(ws, f"C{i}", w, color=BLUE)
        R["kit_w"] = "Settings!$C$32:$C$35"
        header(ws, 37, ["Kit grade", "Lowest points"], start=2, height=18)
        for i, (lo, g) in enumerate(model.KIT_GRADES, start=38):
            put(ws, f"B{i}", g, color=BLUE)
            put(ws, f"C{i}", lo, color=BLUE)
        last = 37 + len(model.KIT_GRADES)
        R["kit_g"], R["kit_lo"] = f"Settings!$B$38:$B${last}", f"Settings!$C$38:$C${last}"

    # ---- Subfactors ----------------------------------------------------------------------------------
    def subfactors(self, ws):
        R = self.R
        title(ws, "Subfactors: the point plan",
              "Fourteen subfactors in four factors, as in the EU guidelines. Base points split each factor; the "
              "factor weights in Settings scale them.")
        widths(ws, {"A": 7, "B": 18, "C": 32, "D": 10, "E": 11, "F": 11, "G": 11, "H": 90})
        header(ws, 5, ["Code", "Factor", "Subfactor", "Top level", "Base points", "Points", "Points per level",
                       "Definition"])
        first = 6
        pts = model.subfactor_points(self.sub, C.FACTOR_WEIGHTS)
        last = first + len(self.sub) - 1
        for i, t in enumerate(self.sub.itertuples(index=False), start=first):
            put(ws, f"A{i}", t.code, color=BLUE)
            put(ws, f"B{i}", t.factor, color=BLUE)
            put(ws, f"C{i}", t.subfactor, color=BLUE)
            put(ws, f"D{i}", int(t.max_level), color=BLUE)
            put(ws, f"E{i}", int(t.points), color=BLUE)
            put(ws, f"F{i}", (f"=E{i}/SUMIF($B${first}:$B${last},B{i},$E${first}:$E${last})"
                              f"*INDEX({R['f_weights']},MATCH(B{i},{R['f_names']},0))*{R['total']}/100"), fmt=PTS)
            put(ws, f"G{i}", f"=F{i}/D{i}", fmt=PTS)
            put(ws, f"H{i}", t.definition, color=BLUE)
            self.check("Subfactors", f"{t.code} points", float(pts[t.code]), f"Subfactors!F{i}")
        put(ws, f"E{last + 1}", f"=SUM(E{first}:E{last})", bold=True)
        put(ws, f"F{last + 1}", f"=SUM(F{first}:F{last})", bold=True, fmt=PTS)
        R["s_first"], R["s_last"] = first, last
        R["s_codes"] = f"Subfactors!$A${first}:$A${last}"
        R["s_factor"] = f"Subfactors!$B${first}:$B${last}"
        R["s_base"] = f"Subfactors!$E${first}:$E${last}"
        note(ws, f"H{last + 2}", "Knowledge runs from 0 to 8 to follow the European Qualifications Framework; the "
                                  "others from 0 (does not apply) to 5. Base points are the default of the guidelines' "
                                  "Tool 5: each subfactor's share of 1,200 points. Levels sheet: what each level means.")

    # ---- Guide ---------------------------------------------------------------------------------------
    def guide(self, ws):
        g = self.o["d"]["guide"]
        title(ws, "Levelling guide: the base level of each subfactor at each job level",
              "Every role starts here; the Adjustments sheet adds or removes levels for a stated reason.")
        widths(ws, {"A": 7, "B": 32, **{col(k): 8 for k in range(3, 9)}})
        header(ws, 5, ["Code", "Subfactor", *C.LEVELS], height=18)
        for i, t in enumerate(self.sub.itertuples(index=False), start=6):
            put(ws, f"A{i}", f"=Subfactors!A{i}", color=GREEN)
            put(ws, f"B{i}", f"=Subfactors!C{i}", color=GREEN)
            for j, lvl in enumerate(C.LEVELS):
                put(ws, f"{col(3 + j)}{i}", int(g.loc[t.code, lvl]), color=BLUE)
        self.R["guide"] = f"Guide!$C$6:$H${5 + len(self.sub)}"
        note(ws, f"B{7 + len(self.sub)}", "L1-L3 individual contributors, L4 team lead or specialist, L5-L6 management, "
                                          "as in the organisation's current levels.")

    # ---- Adjustments ---------------------------------------------------------------------------------
    def adjustments(self, ws):
        R, a = self.R, self.o["d"]["adjustments"]
        title(ws, "Family adjustments: what the levelling guide misses, and why",
              "Each row adds (or removes) levels on one subfactor for one family, between two job levels. "
              "Add a row to change the evaluation; the reason is the audit trail.")
        widths(ws, {"A": 18, "B": 9, "C": 9, "D": 9, "E": 7, "F": 7, "G": 80})
        header(ws, 5, ["Family", "From level", "To level", "Subfactor", "Position", "Levels", "Reason"])
        first = 6
        for i, t in enumerate(a.itertuples(index=False), start=first):
            put(ws, f"A{i}", t.family, color=BLUE)
            put(ws, f"B{i}", int(t.from_level), color=BLUE)
            put(ws, f"C{i}", int(t.to_level), color=BLUE)
            put(ws, f"D{i}", t.subfactor, color=BLUE)
            put(ws, f"E{i}", f"=MATCH(D{i},{R['s_codes']},0)")
            put(ws, f"F{i}", int(t.delta), color=BLUE)
            put(ws, f"G{i}", t.reason, color=BLUE)
        # room for the committee's own rows: blank rows count for nothing
        last = first + len(a) + 19
        for i in range(first + len(a), last + 1):
            put(ws, f"E{i}", f'=IF(D{i}="","",MATCH(D{i},{R["s_codes"]},0))')
        R["a"] = {k: f"Adjustments!${k}${first}:${k}${last}" for k in "ABCEF"}

    # ---- Kit -----------------------------------------------------------------------------------------
    def kit(self, ws):
        R, k = self.R, self.o["d"]["kit"]
        title(ws, "The four-factor evaluation of pay-transparency-readiness-kit",
              "One score from 1 to 5 per Article 4(4) criterion, copied unchanged; points and grades as in the kit.")
        widths(ws, {"A": 22, **{col(c): 13 for c in range(2, 8)}, "H": 90})
        header(ws, 5, ["Role", "Skills", "Effort", "Responsibility", "Working conditions", "Kit points", "Kit grade",
                       "Rationale"])
        first = 6
        for i, t in enumerate(k.itertuples(index=False), start=first):
            put(ws, f"A{i}", t.role, color=BLUE)
            for j, f in enumerate(model.KIT_WEIGHTS):
                put(ws, f"{col(2 + j)}{i}", int(getattr(t, f)), color=BLUE)
            put(ws, f"F{i}", f"=B{i}*Settings!$C$32+C{i}*Settings!$C$33+D{i}*Settings!$C$34+E{i}*Settings!$C$35")
            put(ws, f"G{i}", f"=INDEX({R['kit_g']},MATCH(F{i},{R['kit_lo']},1))")
            put(ws, f"H{i}", t.rationale, color=BLUE)
        last = first + len(k) - 1
        R["k_role"], R["k_pts"], R["k_grade"] = (f"Kit!$A${first}:$A${last}", f"Kit!$F${first}:$F${last}",
                                                 f"Kit!$G${first}:$G${last}")

    # ---- Roles ---------------------------------------------------------------------------------------
    def role_sheet(self, ws):
        R, o = self.R, self.o
        r_ = self.roles
        lv, pts = o["levels"], o["points"]
        title(ws, "Roles: from the levelling guide to points and grade",
              "Levels = guide + family adjustments, kept between 0 and the top level. Points = level x points per level.")
        K = len(self.codes)
        L0, P0 = 7, 7 + K                       # first level column (G), first points column (U)
        F0 = P0 + K                             # factor totals
        c = {"total": F0 + 4, "grade": F0 + 5, "dist": F0 + 6, "flag": F0 + 7, "key": F0 + 8, "hc": F0 + 9,
             "women": F0 + 10, "share": F0 + 11, "dom": F0 + 12, "kpts": F0 + 13, "kgrade": F0 + 14,
             "eige": F0 + 15, "edist": F0 + 16}
        assert col(c["total"]) == "AM"
        widths(ws, {"A": 22, "B": 17, "C": 6, "D": 6, "E": 20, "F": 30, **{col(k): 6 for k in range(L0, F0)},
                    **{col(k): 11 for k in range(F0, c["edist"] + 1)}})
        labels = ["Role", "Family", "Level", "Level no.", "Track", "Title", *self.codes, *self.codes, *C.FACTORS,
                  "Points", "Grade", "Points to the nearest break", "Back to committee", "Family | grade",
                  "Headcount", "Women", "Women's share", "Dominance", "Kit points", "Kit grade",
                  "Tool 5 default group", "Points to a Tool 5 break"]
        put(ws, "G4", "Levels", bold=True)
        put(ws, f"{col(P0)}4", "Points", bold=True)
        header(ws, 5, labels, height=45)
        first = 6
        last = first + self.n - 1
        a = R["a"]
        brk = (f"MIN(MOD({{x}}-{R['g_start']},{R['g_width']}),{R['g_width']}-MOD({{x}}-{R['g_start']},{R['g_width']}))")
        for i, (role, t) in enumerate(r_.iterrows(), start=first):
            put(ws, f"A{i}", role, color=BLUE)
            put(ws, f"B{i}", t.family, color=BLUE)
            put(ws, f"C{i}", t.level, color=BLUE)
            put(ws, f"D{i}", f"=VALUE(MID(C{i},2,1))")
            put(ws, f"E{i}", t.track, color=BLUE)
            put(ws, f"F{i}", t.title, color=BLUE)
            for k, code in enumerate(self.codes):
                srow = R["s_first"] + k
                lc, pc = col(L0 + k), col(P0 + k)
                put(ws, f"{lc}{i}", (f"=MAX(0,MIN(Subfactors!$D${srow},INDEX({R['guide']},{k + 1},$D{i})"
                                     f"+SUMIFS({a['F']},{a['A']},$B{i},{a['E']},{k + 1},{a['B']},\"<=\"&$D{i},"
                                     f"{a['C']},\">=\"&$D{i})))"))
                put(ws, f"{pc}{i}", f"={lc}{i}*Subfactors!$G${srow}", fmt=PTS)
                self.check("Roles", f"{role} level {code}", int(lv.loc[role, code]), f"Roles!{lc}{i}")
            for j, f in enumerate(C.FACTORS):
                ks = [k for k, code in enumerate(self.codes) if self.sub.iloc[k]["factor"] == f]
                put(ws, f"{col(F0 + j)}{i}", "=" + "+".join(f"{col(P0 + k)}{i}" for k in ks), fmt=PTS)
                self.check("Roles", f"{role} {f.lower()} points", float(t[f]), f"Roles!{col(F0 + j)}{i}")
            T = f"{col(c['total'])}{i}"
            put(ws, T, f"=SUM({col(P0)}{i}:{col(P0 + K - 1)}{i})", fmt=PTS, bold=True)
            put(ws, f"{col(c['grade'])}{i}", f"=MIN({R['g_n']},MAX(1,INT(({T}-{R['g_start']})/{R['g_width']})+1))",
                bold=True)
            # distance to the nearest interior break; outside the interior breaks, distance to the first or last
            put(ws, f"{col(c['dist'])}{i}",
                (f"=IF({T}<{R['g_start']}+{R['g_width']},{R['g_start']}+{R['g_width']}-{T},"
                 f"IF({T}>={R['g_start']}+({R['g_n']}-1)*{R['g_width']},{T}-{R['g_start']}-({R['g_n']}-1)*{R['g_width']},"
                 f"{brk.format(x=T)}))"), fmt=PTS)
            put(ws, f"{col(c['flag'])}{i}", f'=IF({col(c["dist"])}{i}<{R["g_boundary"]},"Yes","")')
            put(ws, f"{col(c['key'])}{i}", f'=B{i}&"|"&{col(c["grade"])}{i}')
            put(ws, f"{col(c['hc'])}{i}", int(t.headcount), color=BLUE)
            put(ws, f"{col(c['women'])}{i}", int(t.women), color=BLUE)
            put(ws, f"{col(c['share'])}{i}", f"={col(c['women'])}{i}/{col(c['hc'])}{i}", fmt=PCT1)
            sh = f"{col(c['share'])}{i}"
            put(ws, f"{col(c['dom'])}{i}", (f'=IF({sh}>={R["dominated"]},"women-dominated",'
                                            f'IF(1-{sh}>={R["dominated"]},"men-dominated","mixed"))'))
            put(ws, f"{col(c['kpts'])}{i}", f"=INDEX({R['k_pts']},MATCH(A{i},{R['k_role']},0))", color=GREEN)
            put(ws, f"{col(c['kgrade'])}{i}", f"=INDEX({R['k_grade']},MATCH(A{i},{R['k_role']},0))", color=GREEN)
            put(ws, f"{col(c['eige'])}{i}", f"=MIN(INT({R['total']}/{R['eige']}),MAX(1,ROUNDUP({T}/{R['eige']},0)))")
            put(ws, f"{col(c['edist'])}{i}", f"=MIN(MOD({T},{R['eige']}),{R['eige']}-MOD({T},{R['eige']}))", fmt=PTS)
            for key, value in (("total", float(t.points)), ("grade", int(t.grade)), ("dist", float(t.to_boundary)),
                               ("flag", "Yes" if t.boundary else None), ("share", float(t.women_share)),
                               ("dom", t.dominance), ("kpts", int(t.kit_points)), ("kgrade", t.kit_grade),
                               ("eige", int(t.eige_group)), ("edist", float(t.eige_to_break))):
                self.check("Roles", f"{role} {labels[c[key] - 1].lower()}", value, f"Roles!{col(c[key])}{i}")
        ws.conditional_formatting.add(f"{col(c['flag'])}{first}:{col(c['flag'])}{last}",
                                      CellIsRule(operator="equal", formula=['"Yes"'], fill=FLAG))
        ws.freeze_panes = "G6"
        rng = lambda key: f"Roles!${col(c[key])}${first}:${col(c[key])}${last}"
        R.update({f"r_{k}": rng(k) for k in c})
        R["r_family"], R["r_title"], R["r_role"] = (f"Roles!$B${first}:$B${last}", f"Roles!$F${first}:$F${last}",
                                                    f"Roles!$A${first}:$A${last}")
        R["r_first"], R["r_last"], R["L0"], R["P0"], R["F0"], R["rc"] = first, last, L0, P0, F0, c

    # ---- Sensitivity ---------------------------------------------------------------------------------
    def sensitivity(self, ws):
        R, o = self.R, self.o
        s = o["sensitivity"]
        names = list(C.WEIGHTINGS)
        K = len(self.codes)
        title(ws, "Sensitivity: the same levels under other factor weights",
              "Subfactor points are rescaled inside each factor; the grade bands stay as in Settings.")
        widths(ws, {"A": 24, **{col(k): 7 for k in range(2, 2 + K)}, **{col(k): 13 for k in range(2 + K, 2 + K + 8)}})
        put(ws, "A4", "Points per level", bold=True)
        header(ws, 5, ["Weighting", *self.codes], height=18)
        for j, n in enumerate(names):
            r = 6 + j
            put(ws, f"A{r}", n)
            for k in range(K):
                srow = R["s_first"] + k
                put(ws, f"{col(2 + k)}{r}",
                    (f"=Subfactors!$E${srow}/SUMIF({R['s_factor']},Subfactors!$B${srow},{R['s_base']})"
                     f"*INDEX({R['w_alt'][j]},MATCH(Subfactors!$B${srow},{R['f_names']},0))*{R['total']}/100"
                     f"/Subfactors!$D${srow}"), fmt=PTS)
        top = 11
        cols = []
        for n in names:
            cols += [f"{n}: points", f"{n}: grade"]
        header(ws, top, ["Role", *cols, "Grades that differ from the first weighting"], height=45)
        rf = R["r_first"]
        L0, Lz = col(R["L0"]), col(R["L0"] + K - 1)
        for i, role in enumerate(self.roles.index, start=top + 1):
            rr = rf + i - top - 1
            put(ws, f"A{i}", f"=Roles!A{rr}", color=GREEN)
            for j, n in enumerate(names):
                pc, gc = col(2 + 2 * j), col(3 + 2 * j)
                put(ws, f"{pc}{i}", f"=SUMPRODUCT(Roles!${L0}{rr}:${Lz}{rr},$B${6 + j}:${col(1 + K)}${6 + j})", fmt=PTS)
                put(ws, f"{gc}{i}", f"=MIN({R['g_n']},MAX(1,INT(({pc}{i}-{R['g_start']})/{R['g_width']})+1))")
                self.check("Sensitivity", f"{role} points, {n}", float(s.loc[role, n + ' points']), f"Sensitivity!{pc}{i}")
                self.check("Sensitivity", f"{role} grade, {n}", int(s.loc[role, n]), f"Sensitivity!{gc}{i}")
            put(ws, f"{col(2 + 2 * len(names))}{i}",
                "=" + "+".join(f"({col(3 + 2 * j)}{i}<>C{i})" for j in range(1, len(names))))
        last = top + self.n
        r = last + 2
        put(ws, f"A{r}", "Roles whose grade changes", bold=True)
        for j, n in enumerate(names):
            gc = col(3 + 2 * j)
            put(ws, f"{gc}{r}", f"=SUMPRODUCT(({gc}{top + 1}:{gc}{last}<>C{top + 1}:C{last})*1)", bold=True)
            self.check("Sensitivity", f"Roles whose grade changes, {n}", int((s[n] != s[names[0]]).sum()),
                       f"Sensitivity!{gc}{r}")
        R["sens_changes"] = {n: f"Sensitivity!{col(3 + 2 * j)}{r}" for j, n in enumerate(names)}

    # ---- Levels --------------------------------------------------------------------------------------
    def levels_sheet(self, ws):
        desc = self.o["d"]["descriptors"]
        name = self.sub.set_index("code")["subfactor"]
        title(ws, "Levels: what each level means",
              "The level descriptions of the EU guidelines' factor and subfactor plan (EC and EIGE, 2026, CC BY 4.0), "
              "unchanged.")
        widths(ws, {"A": 7, "B": 30, "C": 7, "D": 60, "E": 110})
        header(ws, 4, ["Code", "Subfactor", "Level", "Headline", "Description"], height=18)
        for i, t in enumerate(desc.itertuples(index=False), start=5):
            put(ws, f"A{i}", t.subfactor, color=BLUE)
            put(ws, f"B{i}", name[t.subfactor], color=BLUE)
            put(ws, f"C{i}", int(t.level), color=BLUE)
            put(ws, f"D{i}", t.descriptor, color=BLUE)
            put(ws, f"E{i}", t.description if isinstance(t.description, str) else None, color=BLUE)
        ws.freeze_panes = "A5"

    # ---- Robustness ----------------------------------------------------------------------------------
    def robustness(self, ws):
        R, o = self.R, self.o
        rc, rf, L0 = R["rc"], R["r_first"], R["L0"]
        K = len(self.codes)
        rb = o["robustness"]
        ch = o["changes"].set_index(["role", "subfactor", "move"])["grade"]
        title(ws, "Robustness: one level either way",
              "The grade of each role if one level, on one subfactor, were one higher or one lower: what a second "
              "evaluator's disagreement would do. The bands stay as in Settings; a blank is a move the scale does not allow.")
        widths(ws, {"A": 24, "B": 8, "C": 9, **{col(k): 6 for k in range(4, 4 + 2 * K)},
                    col(4 + 2 * K): 11, col(5 + 2 * K): 11})
        top = 29
        U0, D0 = 4, 4 + K
        cz, mz = col(4 + 2 * K), col(5 + 2 * K)
        put(ws, f"{col(U0)}{top - 1}", "Grade with one level more on", bold=True)
        put(ws, f"{col(D0)}{top - 1}", "Grade with one level less on", bold=True)
        header(ws, top, ["Role", "Grade", "Points", *self.codes, *self.codes, "Changes tried", "Changes that move it"],
               height=30)
        first, last = top + 1, top + self.n
        for i, role in enumerate(self.roles.index, start=first):
            rr = rf + i - first
            T = f"$C{i}"
            put(ws, f"A{i}", f"=Roles!A{rr}", color=GREEN)
            put(ws, f"B{i}", f"=Roles!{col(rc['grade'])}{rr}", color=GREEN)
            put(ws, f"C{i}", f"=Roles!{col(rc['total'])}{rr}", color=GREEN, fmt=PTS)
            for k, code in enumerate(self.codes):
                srow = R["s_first"] + k
                lvl, top_, step = f"Roles!{col(L0 + k)}{rr}", f"Subfactors!$D${srow}", f"Subfactors!$G${srow}"
                g = "MIN({n},MAX(1,INT(({T}{sign}{step}-{s})/{w})+1))".format(
                    n=R["g_n"], T=T, step=step, s=R["g_start"], w=R["g_width"], sign="{sign}")
                put(ws, f"{col(U0 + k)}{i}", f'=IF({lvl}>={top_},"",{g.format(sign="+")})')
                put(ws, f"{col(D0 + k)}{i}", f'=IF({lvl}<=0,"",{g.format(sign="-")})')
                for move, c0 in ((1, U0), (-1, D0)):
                    key = (role, code, move)
                    self.check("Robustness", f"{role} grade, {code} {'+1' if move > 0 else '-1'}",
                               int(ch[key]) if key in ch.index else None, f"Robustness!{col(c0 + k)}{i}")
            rng = f"{col(U0)}{i}:{col(D0 + K - 1)}{i}"
            put(ws, f"{cz}{i}", f"=COUNT({rng})")
            put(ws, f"{mz}{i}", f'=COUNTIF({rng},"<"&B{i})+COUNTIF({rng},">"&B{i})', bold=True)
            self.check("Robustness", f"{role} changes tried", int(rb.loc[role, "changes"]), f"Robustness!{cz}{i}")
            self.check("Robustness", f"{role} changes that move it", int(rb.loc[role, "moves"]), f"Robustness!{mz}{i}")
        ws.conditional_formatting.add(f"{mz}{first}:{mz}{last}",
                                      CellIsRule(operator="greaterThan", formula=["0"], fill=FLAG))
        ws.freeze_panes = f"D{first}"

        # summary on top
        put(ws, "A4", "Summary", bold=True, size=11)
        rows = [("Roles that one level can move", f'=COUNTIF({mz}{first}:{mz}{last},">0")', "rob_movable",
                 int((rb["moves"] > 0).sum())),
                ("Roles that hold whatever single level changes", f"=COUNTIF({mz}{first}:{mz}{last},0)", "rob_stable",
                 int((rb["moves"] == 0).sum())),
                ("Single one-level changes tried", f"=SUM({cz}{first}:{cz}{last})", "rob_changes", int(rb["changes"].sum())),
                ("Changes that move a grade", f"=SUM({mz}{first}:{mz}{last})", "rob_moves", int(rb["moves"].sum()))]
        for j, (label, f, key, value) in enumerate(rows, start=5):
            put(ws, f"A{j}", label)
            put(ws, f"C{j}", f, bold=True)
            R[key] = f"Robustness!$C${j}"
            self.check("Robustness", label, value, f"Robustness!C{j}")
        bs = o["robust_by_subfactor"]
        h = 10
        put(ws, f"A{h}", "By subfactor", bold=True, size=11)
        header(ws, h + 1, ["Subfactor", "Points per level", "Changes tried", "Changes that move a grade"], start=1,
               height=30)
        for k, code in enumerate(self.codes):
            j = h + 2 + k
            uc, dc = col(U0 + k), col(D0 + k)
            up, dn = f"{uc}{first}:{uc}{last}", f"{dc}{first}:{dc}{last}"
            grade = f"$B${first}:$B${last}"
            put(ws, f"A{j}", f'="{code} "&Subfactors!C{R["s_first"] + k}', color=GREEN)
            put(ws, f"B{j}", f"=Subfactors!G{R['s_first'] + k}", color=GREEN, fmt=PTS)
            put(ws, f"C{j}", f"=COUNT({up})+COUNT({dn})")
            put(ws, f"D{j}", f"=SUMPRODUCT(ISNUMBER({up})*({up}<>{grade}))+SUMPRODUCT(ISNUMBER({dn})*({dn}<>{grade}))")
            self.check("Robustness", f"{code} changes tried", int(bs.loc[code, "size"]), f"Robustness!C{j}")
            self.check("Robustness", f"{code} changes that move a grade", int(bs.loc[code, "sum"]), f"Robustness!D{j}")

    # ---- Bias ----------------------------------------------------------------------------------------
    def bias(self, ws):
        R, o = self.R, self.o
        rc, rf, rl = R["rc"], R["r_first"], R["r_last"]
        dr = o["drops"].set_index(["subfactor", "dominance"])
        title(ws, "Bias tests: who holds each role, and who loses when a subfactor is left out",
              "Each overlooked subfactor is dropped in turn and its points given to the rest of its factor, as a "
              "committee that left it out would have done.")
        doms = ["women-dominated", "mixed", "men-dominated"]
        widths(ws, {"A": 34, **{col(k): 14 for k in range(2, 20)}})
        put(ws, "A4", "Roles by who holds them", bold=True, size=11)
        header(ws, 5, ["Dominance", "Roles", "Headcount", "Average points"], height=18)
        bd = o["by_dominance"]
        for i, d in enumerate(doms, start=6):
            put(ws, f"A{i}", d)
            put(ws, f"B{i}", f'=COUNTIF({R["r_dom"]},A{i})')
            put(ws, f"C{i}", f'=SUMIF({R["r_dom"]},A{i},{R["r_hc"]})')
            put(ws, f"D{i}", f'=IF(B{i}=0,"",AVERAGEIF({R["r_dom"]},A{i},{R["r_total"]}))', fmt=PTS)
            if d in bd.index:
                self.check("Bias", f"{d} roles", int(bd.loc[d, "roles"]), f"Bias!B{i}")
                self.check("Bias", f"{d} headcount", int(bd.loc[d, "headcount"]), f"Bias!C{i}")
                self.check("Bias", f"{d} average points", float(bd.loc[d, "points"]), f"Bias!D{i}")

        # per-role helper table, below the summaries
        top = 24
        put(ws, f"A{top - 1}", "Per role: share of points from each overlooked subfactor, and the grade without it",
            bold=True, size=11)
        labels = ["Role", "Dominance", "Grade"]
        for code in C.OVERLOOKED:
            labels += [f"Share from {code}", f"Grade without {code}"]
        header(ws, top, labels, height=45)
        P0, F0 = R["P0"], R["F0"]
        fac_col = {f: col(F0 + j) for j, f in enumerate(C.FACTORS)}
        for i, role in enumerate(self.roles.index, start=top + 1):
            rr = rf + i - top - 1
            put(ws, f"A{i}", f"=Roles!A{rr}", color=GREEN)
            put(ws, f"B{i}", f"=Roles!{col(rc['dom'])}{rr}", color=GREEN)
            put(ws, f"C{i}", f"=Roles!{col(rc['grade'])}{rr}", color=GREEN)
            T = f"Roles!${col(rc['total'])}{rr}"
            for j, code in enumerate(C.OVERLOOKED):
                k = self.codes.index(code)
                srow = R["s_first"] + k
                f = self.sub.iloc[k]["factor"]
                p = f"Roles!{col(P0 + k)}{rr}"
                F = f"Roles!{fac_col[f]}{rr}"
                Wf = f"INDEX({R['f_weights']},MATCH(\"{f}\",{R['f_names']},0))*{R['total']}/100"
                wk = f"Subfactors!$F${srow}"
                sc, gc = col(4 + 2 * j), col(5 + 2 * j)
                put(ws, f"{sc}{i}", f"={p}/{T}", fmt=PCT1)
                dropped = f"({T}-{F}+({F}-{p})*{Wf}/({Wf}-{wk}))"
                put(ws, f"{gc}{i}", f"=MIN({R['g_n']},MAX(1,INT(({dropped}-{R['g_start']})/{R['g_width']})+1))")
        last = top + self.n

        r0 = 11
        put(ws, f"A{r0 - 1}", "Leave one out: average share of points lost, and roles that drop a grade", bold=True,
            size=11)
        header(ws, r0, ["Subfactor", *[f"Share lost, {d}" for d in doms], *[f"Grade down, {d}" for d in doms]],
               height=45)
        for i, code in enumerate(C.OVERLOOKED, start=r0 + 1):
            k = self.codes.index(code)
            put(ws, f"A{i}", f'="{code} "&Subfactors!C{R["s_first"] + k}', color=GREEN)
            sc, gc = col(4 + 2 * C.OVERLOOKED.index(code)), col(5 + 2 * C.OVERLOOKED.index(code))
            for j, d in enumerate(doms):
                dom_rng = f"$B${top + 1}:$B${last}"
                put(ws, f"{col(2 + j)}{i}",
                    f'=IF(COUNTIF({dom_rng},"{d}")=0,"",AVERAGEIF({dom_rng},"{d}",${sc}${top + 1}:${sc}${last}))',
                    fmt=PCT1)
                put(ws, f"{col(5 + j)}{i}",
                    f'=SUMPRODUCT(({dom_rng}="{d}")*(${gc}${top + 1}:${gc}${last}<$C${top + 1}:$C${last}))')
                row = dr.loc[(code, d)]
                if row["roles"]:
                    self.check("Bias", f"{code} share lost, {d}", float(row["share_lost"]), f"Bias!{col(2 + j)}{i}")
                self.check("Bias", f"{code} grade down, {d}", int(row["grade_down"]), f"Bias!{col(5 + j)}{i}")

    # ---- Architecture --------------------------------------------------------------------------------
    def architecture(self, ws):
        R, o = self.R, self.o
        title(ws, "Job architecture: grades down, families across",
              "Each cell shows the first role of the family in the grade, and how many more share it.")
        widths(ws, {"A": 10, **{col(k): 30 for k in range(2, 2 + len(C.FAMILIES))}, "H": 12, "I": 12})
        header(ws, 4, ["Grade", *C.FAMILIES, "Roles", "Lowest points"], height=18)
        n = o["bands"].n
        mat = o["matrix"]
        for i, g in enumerate(range(n, 0, -1), start=5):
            put(ws, f"A{i}", g, bold=True)
            for j, fam in enumerate(C.FAMILIES):
                key = f'"{fam}|"&$A{i}'
                cnt = f'COUNTIF({R["r_key"]},{key})'
                put(ws, f"{col(2 + j)}{i}",
                    (f'=IF({cnt}=0,"",INDEX({R["r_title"]},MATCH({key},{R["r_key"]},0))'
                     f'&IF({cnt}>1," (+"&({cnt}-1)&")",""))'), wrap=True)
                cell = mat.loc[g, fam]
                expect = None
                if isinstance(cell, str):
                    parts = cell.split(" / ")
                    expect = parts[0] + (f" (+{len(parts) - 1})" if len(parts) > 1 else "")
                self.check("Architecture", f"Grade {g}, {fam}", expect, f"Architecture!{col(2 + j)}{i}")
            put(ws, f"H{i}", f"=COUNTIF({R['r_grade']},A{i})")
            put(ws, f"I{i}", f"=IF(A{i}=1,\"\",{R['g_start']}+(A{i}-1)*{R['g_width']})")
            self.check("Architecture", f"Grade {g} roles", int(o["by_grade"].loc[g, "roles"]), f"Architecture!H{i}")
            ws.row_dimensions[i].height = 28
        note(ws, f"A{n + 6}", "Grades are bands of equal value: a role in a grade is worth the same as every other role "
                              "in it, whatever its family. Change the start of the bands in Settings and roles move.")

    # ---- Summary -------------------------------------------------------------------------------------
    def summary(self, ws):
        R, o = self.R, self.o
        r_, bg = self.roles, o["by_grade"]
        title(ws, "Summary", "36 roles levelled on 14 subfactors, graded in equal-width bands and tested for bias.")
        widths(ws, {"A": 46, "B": 14, "C": 14, "D": 14, "E": 14, "F": 14})
        rows = [
            ("Roles evaluated", f"=COUNTA({R['r_role']})", self.n, COUNT),
            ("Grades", f"={R['g_n']}", o["bands"].n, COUNT),
            ("Lowest points", f"=MIN({R['r_total']})", float(r_["points"].min()), PTS),
            ("Highest points", f"=MAX({R['r_total']})", float(r_["points"].max()), PTS),
            ("Roles back to the committee (near a break)", f'=COUNTIF({R["r_flag"]},"Yes")', int(r_["boundary"].sum()), COUNT),
        ]
        r = 4
        for label, f, value, fmt in rows:
            put(ws, f"A{r}", label)
            put(ws, f"B{r}", f, fmt=fmt, bold=True)
            self.check("Summary", label, value, f"Summary!B{r}")
            r += 1
        r += 1
        put(ws, f"A{r}", "By grade", bold=True, size=11)
        r += 1
        header(ws, r, ["Grade", "Roles", "Headcount", "Women's share", "Roles near a break"], height=18)
        for g in range(o["bands"].n, 0, -1):
            r += 1
            put(ws, f"A{r}", g)
            put(ws, f"B{r}", f"=COUNTIF({R['r_grade']},A{r})")
            put(ws, f"C{r}", f"=SUMIF({R['r_grade']},A{r},{R['r_hc']})")
            put(ws, f"D{r}", f'=IF(C{r}=0,"",SUMIF({R["r_grade"]},A{r},{R["r_women"]})/C{r})', fmt=PCT1)
            put(ws, f"E{r}", f'=COUNTIFS({R["r_grade"]},A{r},{R["r_flag"]},"Yes")')
            self.check("Summary", f"Grade {g} headcount", int(bg.loc[g, "headcount"]), f"Summary!C{r}")
            if bg.loc[g, "headcount"]:
                self.check("Summary", f"Grade {g} women's share", float(bg.loc[g, "women_share"]), f"Summary!D{r}")
            self.check("Summary", f"Grade {g} roles near a break", int(bg.loc[g, "boundary"]), f"Summary!E{r}")
        r += 2
        put(ws, f"A{r}", "One level either way (Robustness sheet)", bold=True, size=11)
        for label, ref, value in (("Roles that one level can move", R["rob_movable"], int((o["robustness"]["moves"] > 0).sum())),
                                  ("Roles that hold whatever single level changes", R["rob_stable"],
                                   int((o["robustness"]["moves"] == 0).sum())),
                                  ("Single one-level changes tried", R["rob_changes"], int(o["robustness"]["changes"].sum())),
                                  ("Changes that move a grade", R["rob_moves"], int(o["robustness"]["moves"].sum()))):
            r += 1
            put(ws, f"A{r}", label)
            put(ws, f"B{r}", f"={ref}", color=GREEN)
        r += 2
        put(ws, f"A{r}", "Tool 5's default groups (10% of the scale), for comparison", bold=True, size=11)
        r += 1
        header(ws, r, ["Group", "Roles", "Lowest points"], height=18)
        eg = r_["eige_group"].value_counts()
        g0 = r + 1
        for g in range(C.TOTAL_POINTS // C.EIGE_GROUP, 0, -1):
            r += 1
            put(ws, f"A{r}", g)
            put(ws, f"B{r}", f"=COUNTIF({R['r_eige']},A{r})")
            put(ws, f"C{r}", f"=(A{r}-1)*{R['eige']}", fmt=COUNT)
            self.check("Summary", f"Tool 5 group {g} roles", int(eg.get(g, 0)), f"Summary!B{r}")
        r += 1
        put(ws, f"A{r}", "Groups used")
        put(ws, f"B{r}", f'=COUNTIF(B{g0}:B{r - 1},">0")', bold=True)
        self.check("Summary", "Tool 5 groups used", int(r_["eige_group"].nunique()), f"Summary!B{r}")
        r += 1
        put(ws, f"A{r}", "Roles near a Tool 5 break")
        put(ws, f"B{r}", f'=COUNTIF({R["r_edist"]},"<"&{R["g_boundary"]})', bold=True)
        self.check("Summary", "Roles near a Tool 5 break", int((r_["eige_to_break"] < C.BOUNDARY).sum()), f"Summary!B{r}")
        r += 2
        put(ws, f"A{r}", "Roles whose grade changes under another weighting", bold=True, size=11)
        for n, ref in R["sens_changes"].items():
            r += 1
            put(ws, f"A{r}", n)
            put(ws, f"B{r}", f"={ref}", color=GREEN)

    # ---- Reconciliation ----------------------------------------------------------------------------
    def reconciliation(self, ws):
        title(ws, "Reconciliation: workbook formulas against the Python pipeline",
              "Column D was written by src/build_workbook.py from the pandas results; column E is the live formula.")
        widths(ws, {"A": 16, "B": 58, "C": 3, "D": 26, "E": 26, "F": 14, "G": 8})
        header(ws, 6, ["Area", "Item", "", "Python value", "Workbook value", "Difference", "Match"])
        first, last = 7, 6 + len(self.checks)
        put(ws, "B3", (f'=IF(COUNTIF(G{first}:G{last},"No")=0,"All "&COUNTA(B{first}:B{last})&" checks match",'
                       f'COUNTIF(G{first}:G{last},"No")&" of "&COUNTA(B{first}:B{last})&" checks do not match")'),
            bold=True, size=12)
        for r, (area, item, value, ref) in enumerate(self.checks, start=first):
            put(ws, f"A{r}", area)
            put(ws, f"B{r}", item)
            fmt = "0.000000" if isinstance(value, float) else None
            stored = float(f"{value:.12g}") if isinstance(value, float) else value
            put(ws, f"D{r}", stored, color=BLUE, fmt=fmt)
            put(ws, f"E{r}", f"={ref}", color=GREEN, fmt=fmt)
            put(ws, f"F{r}", f'=IF(AND(ISNUMBER(D{r}),ISNUMBER(E{r})),E{r}-D{r},"")', fmt="0.0E+00")
            put(ws, f"G{r}", (f'=IF(AND(D{r}="",E{r}=""),"Yes",IF(AND(ISNUMBER(D{r}),ISNUMBER(E{r})),'
                              f'IF(ABS(E{r}-D{r})<=1E-9*MAX(1,ABS(D{r})),"Yes","No"),IF(D{r}=E{r},"Yes","No")))'))
        for text, colour in (("Yes", "D5ECDC"), ("No", "F5C6C2")):
            ws.conditional_formatting.add(f"G{first}:G{last}", CellIsRule(operator="equal", formula=[f'"{text}"'],
                                                                         fill=PatternFill("solid", fgColor=colour)))
        ws.freeze_panes = "A7"

    def cover(self, ws, names):
        widths(ws, {"A": 3, "B": 24, "C": 100})
        put(ws, "B2", "Job Architecture and Levelling", bold=True, size=18)
        put(ws, "B3", "From role description to grade: a gender-neutral point-factor evaluation, ready for a committee",
            color=MUTED, size=12)
        put(ws, "B5", "What it does", bold=True, size=11)
        lines = [
            "Levels 36 roles on the 14 subfactors of the EU guidelines on gender-neutral job evaluation: a base level "
            "per job level, then family adjustments, each with its reason.",
            f"Turns levels into points on the {C.TOTAL_POINTS:,}-point default plan of the guidelines' Tool 5, "
            "weighted 40/35/15/10, and points into equal-width grades.",
            "Builds the job architecture: grades down, families across, and the roles too close to a break to call.",
            "Tests the result: who holds each role, other weightings, and each overlooked subfactor left out in turn.",
            "Tries every one-level change a second evaluator could make, to show which disagreements move a grade.",
        ]
        for i, text in enumerate(lines, start=6):
            put(ws, f"C{i}", text)
        put(ws, "B11", "How to read it", bold=True, size=11)
        for i, (label, meaning, colour, fill) in enumerate([
            ("Blue text", "an input", BLUE, None), ("Black text", "a formula", INK, None),
            ("Green text", "a link to another sheet", GREEN, None),
            ("Yellow fill", "a key assumption: factor weights, where the grades start", INK, YELLOW)], start=12):
            put(ws, f"B{i}", label, color=colour, fill=fill)
            put(ws, f"C{i}", meaning)
        put(ws, "B17", "Sheets", bold=True, size=11)
        purpose = {
            "Summary": "Grades, headcount and women's share by grade, roles near a break, weightings.",
            "Architecture": "The job architecture: grades down, families across.",
            "Roles": "Levels on 14 subfactors, points, grade, distance to a break, holders, kit grade.",
            "Bias": "Points by who holds the role; each overlooked subfactor left out in turn.",
            "Robustness": "The grade of every role with any one level moved up or down by one.",
            "Sensitivity": "The same levels under the kit's weights and equal weights.",
            "Guide": "The levelling guide: the base level of each subfactor at each job level.",
            "Adjustments": "Family adjustments to the guide, each with its reason.",
            "Subfactors": "The point plan: subfactors, top levels and points.",
            "Levels": "What each level of each subfactor means, in the guidelines' own words.",
            "Kit": "The four-factor evaluation of pay-transparency-readiness-kit, for comparison.",
            "Settings": "Factor weights, grade bands, thresholds.",
            "Reconciliation": "Each figure checked against the Python pipeline.",
        }
        for i, n in enumerate(names[1:], start=18):
            cell = put(ws, f"B{i}", n, color="1F5FA8")
            cell.hyperlink = Hyperlink(ref=cell.coordinate, location=f"'{n}'!A1")
            put(ws, f"C{i}", purpose[n])
        r = 18 + len(names)
        put(ws, f"B{r}", "Check", bold=True, size=11)
        put(ws, f"C{r}", "=Reconciliation!B3", color=GREEN, bold=True)
        put(ws, f"B{r + 2}", "Data", bold=True, size=11)
        put(ws, f"C{r + 2}", "Roles, profiles and holders are synthetic: the organisation of hr-people-analytics. The "
                             "levels are a dry run by one analyst, not a committee's agreed result.", wrap=True)
        ws.row_dimensions[r + 2].height = 28
        put(ws, f"B{r + 4}", "Domenico Perroni", color=MUTED)
        cell = put(ws, f"C{r + 4}", REPO, color="1F5FA8")
        cell.hyperlink = REPO


def build(out: dict | None = None, path: Path = OUTPUT) -> Model:
    out = model.run() if out is None else out
    m = Model(out)
    m.build(path)
    return m


def main() -> None:
    m = build()
    print(f"workbook: {len(m.checks)} reconciliation checks -> {OUTPUT.relative_to(OUTPUT.parents[1])}")


if __name__ == "__main__":
    main()
