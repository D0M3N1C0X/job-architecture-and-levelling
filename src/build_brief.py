"""
The one-page brief for the head of reward: deliverables/brief.html.

One decision on the table: adopt the grade structure as the committee's starting point, and settle three things
before anyone looks at pay: the roles a single level can move, the overlooked subfactors, and the weights. Every figure comes
from build_report.facts, so the brief cannot disagree with the report. Built for A4 and one page:
tools/render_brief.py renders the PDF and refuses to write it if it runs longer.
"""
from __future__ import annotations

import html

import config as C
from build_report import facts, listing, pct

OUT = C.DELIVERABLES / "brief.html"
SITE_URL = "https://d0m3n1c0x.github.io/job-architecture-and-levelling/"
REPO_URL = "https://github.com/D0M3N1C0X/job-architecture-and-levelling"


def build(o: dict) -> str:
    f = facts(o)
    r, b = o["roles"], o["bands"]
    names = list(C.WEIGHTINGS)
    d, gd = f["drop"], f["grade_down"]
    edge = f["edge"]
    by_grade = o["by_grade"]
    dom = f["by_dom"]

    grade_rows = "\n".join(
        f"<tr><td>{g}</td><td>{b.start + (g - 1) * b.width}–{b.start + g * b.width - 1}</td>"
        f"<td>{int(t.roles)}</td><td>{int(t.headcount):,}</td><td>{pct(t.women_share)}</td></tr>"
        for g, t in by_grade.iterrows())
    edge_rows = "\n".join(
        f"<tr><td>{html.escape(t.title)}</td><td>{html.escape(t.family)} {t.level}</td><td>{t.points:.0f}</td>"
        f"<td>{int(t.grade)}</td><td>{t.to_boundary:.0f}</td><td>{int(t.headcount):,}</td></tr>"
        for _, t in edge.iterrows())
    up = f["up_front"]
    up_titles = listing(sorted(set(up["family"])))

    page = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Job architecture and levelling: one-page brief</title>
<style>
@page {{ size: A4; margin: 10mm 12mm; }}
:root {{ --ink:#1d1d1f; --soft:#424245; --muted:#6e6e73; --line:#d2d2d7; --wash:#f5f5f7; --accent:#0066cc;
  --flag:#c4000f; --flagwash:#fdeceb; }}
* {{ box-sizing: border-box; }}
html {{ -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
body {{ margin: 0 auto; max-width: 186mm; color: var(--ink); background: #fff; padding: 0 3mm;
  font: 8.8pt/1.36 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; }}
header {{ display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid var(--ink);
  padding-bottom: 2mm; margin-bottom: 3mm; gap: 4mm; }}
h1 {{ font-size: 15.5pt; margin: 0; letter-spacing: -.01em; }}
.meta {{ color: var(--muted); font-size: 8pt; text-align: right; }}
.kpis {{ display: grid; grid-template-columns: repeat(5, 1fr); gap: 2mm; margin-bottom: 2.4mm; }}
.kpi {{ background: var(--wash); border-radius: 2mm; padding: 2mm 2.5mm; }}
.kpi b {{ display: block; font-size: 13pt; letter-spacing: -.01em; }}
.kpi span {{ color: var(--soft); font-size: 7.6pt; }}
h2 {{ font-size: 10.5pt; margin: 2.4mm 0 1mm; display: flex; gap: 2mm; align-items: baseline; }}
h2 .no {{ background: var(--ink); color: #fff; border-radius: 50%; width: 5mm; height: 5mm; font-size: 8pt;
  display: inline-flex; align-items: center; justify-content: center; flex: none; }}
p {{ margin: 0 0 1.4mm; }}
.do {{ border-left: 3px solid var(--accent); padding-left: 2.5mm; margin-top: 2mm; }}
.do ol {{ margin: .6mm 0 0; padding-left: 4.5mm; }}
.flag {{ background: var(--flagwash); border-left: 3px solid var(--flag); padding: 1.6mm 2.5mm;
  border-radius: 0 2mm 2mm 0; margin-top: 2mm; }}
.cols {{ display: grid; grid-template-columns: 1fr 1fr; gap: 5mm; }}
table {{ border-collapse: collapse; width: 100%; font-size: 8pt; margin: .8mm 0 1.4mm; }}
th, td {{ padding: .45mm 1.2mm; border-bottom: 1px solid var(--line); text-align: right; white-space: nowrap; }}
th:first-child, td:first-child {{ text-align: left; }}
th {{ color: var(--muted); font-weight: 600; font-size: 7.3pt; white-space: normal; vertical-align: bottom; }}
.cant {{ background: var(--wash); border-radius: 2mm; padding: 1.6mm 3mm; margin-top: 2mm; }}
.cant ul {{ margin: .6mm 0 0; padding-left: 4mm; }}
footer {{ margin-top: 2.6mm; padding-top: 1.6mm; border-top: 1px solid var(--line); color: var(--muted); font-size: 7.2pt; }}
a {{ color: var(--accent); text-decoration: none; }}
@media (max-width: 700px) {{ .kpis {{ grid-template-columns: repeat(2, 1fr); }} .cols {{ grid-template-columns: 1fr; }}
  header {{ display: block; }} .meta {{ text-align: left; margin-top: 1mm; }} table {{ display: block; overflow-x: auto; }} }}
</style>
</head>
<body>
<main>
<header>
  <h1>One grade structure, written down once</h1>
  <div class="meta">{f['n']} roles · {f['hc']:,} people · 6 families · 30 June 2026<br>For the head of reward</div>
</header>

<div class="kpis">
  <div class="kpi"><b>{f['n']} → {f['grades']}</b><span>roles into grades of equal value, {C.GRADE_WIDTH} points wide</span></div>
  <div class="kpi"><b>{f['movable']} of {f['n']}</b><span>roles one level on one subfactor can move; {len(edge)} sit within {C.BOUNDARY} points of a break</span></div>
  <div class="kpi"><b>{f['spearman']:.2f}</b><span>rank agreement with the four-factor evaluation already in use</span></div>
  <div class="kpi"><b>{f['changes'][names[2]]} of {f['n']}</b><span>roles change grade if the four factors are weighted equally</span></div>
  <div class="kpi"><b>{pct(f['women_bottom'])} → {pct(f['women_top'])}</b><span>women in grade 1 against grade {f['grades']}</span></div>
</div>

<div class="cols">
<section>
  <h2><span class="no">1</span>From description to grade</h2>
  <p>Every role has a written profile. A levelling guide gives each of the 14 subfactors of the EU guidelines a base
  level per job level; {len(o['d']['adjustments'])} family adjustments, each with its reason, add what the guide
  misses; every level is described in the guidelines' own words. No level is typed into a role. The guidelines'
  default {C.TOTAL_POINTS:,}-point plan, weighted 40/35/15/10, turns levels into points, and equal-width bands, placed
  where the fewest roles sit near a break, turn points into grades.</p>
  <p>Grades cut across job levels: at L1 and L2, {up_titles} sit a grade above Tech, Sales and Finance, because
  their effort and working conditions score higher.</p>
  <table>
  <thead><tr><th>Grade</th><th>Points</th><th>Roles</th><th>People</th><th>Women</th></tr></thead>
  <tbody>
{grade_rows}
  </tbody>
  </table>
</section>
<section>
  <h2><span class="no">2</span>Too close to call</h2>
  <p>Of {f['n_changes']} single one-level changes a second scorer could make, {f['n_moving']} move a grade. Responsibility
  for people, at {f['step']['2.1']:.1f} points a level, moves the most. These roles move on almost any subfactor:</p>
  <table>
  <thead><tr><th>Role</th><th>Family, level</th><th>Points</th><th>Grade</th><th>To the break</th><th>People</th></tr></thead>
  <tbody>
{edge_rows}
  </tbody>
  </table>
  <h2><span class="no">3</span>Bias, tested</h2>
  <p>Leave out communication and women-dominated roles lose most: interpersonal and communication skills are
  {pct(d[('1.2', 'women-dominated')], 1)} of their points against {pct(d[('1.2', 'men-dominated')], 1)} for
  men-dominated roles. Leave out responsibility for people and {gd[('2.1', 'men-dominated')]} men-dominated roles
  drop a grade. Women-dominated roles average {dom.loc['women-dominated', 'points']:.0f} points,
  men-dominated {dom.loc['men-dominated', 'points']:.0f}.</p>
  <h2><span class="no">4</span>The weights decide more than the levels</h2>
  <p>With the readiness kit's weights {f['changes'][names[1]]} roles change grade; with equal weights,
  {f['changes'][names[2]]} of {f['n']}. Agree the weights, and test them, before anyone looks at pay.</p>
</section>
</div>

<div class="do"><b>Decide:</b>
<ol>
<li>Adopt this structure as the committee's starting point, not its result: one analyst levelled it.</li>
<li>Score the {f['movable']} roles a single level can move first, the {len(edge)} on an edge before the rest, with a second scorer, and record the reason for every level that moves.</li>
<li>Agree the factor weights and the points of each subfactor, the guidelines' defaults or others with a written reason, before the grades are linked to pay ranges.</li>
<li>Publish the criteria and the grade of every role to employees (Directive Article 6).</li>
</ol></div>

<div class="flag"><b>The number to check first.</b> The level of responsibility for people. It is the heaviest step in the
plan, and the one where a single disagreement moves the most roles; the guidelines' own descriptions of its six levels
are in the workbook and the role leveller.</div>

<div class="cant"><b>What the data cannot say</b>
<ul>
<li>Whether a profile describes the job as done: interview job holders and managers before levelling.</li>
<li>Pay: grades say which roles are of equal value, not what they should earn. Ranges are built in equal-value-pay-ranges.</li>
<li>Whether the grades hold in every country: the structure is one for all four entities.</li>
</ul></div>

<footer>Synthetic organisation, real method (EC and EIGE guidelines on gender-neutral job evaluation, March 2026); not
legal or pay advice. <a href="{SITE_URL}">Report</a> · <a href="{SITE_URL}tool/">level a role</a> ·
<a href="{REPO_URL}/raw/main/deliverables/job_architecture.xlsx">Excel model</a> ·
<a href="{REPO_URL}">github.com/D0M3N1C0X/job-architecture-and-levelling</a></footer>
</main>
</body>
</html>
"""
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(page, encoding="utf-8")
    return page
