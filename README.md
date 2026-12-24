<a href="https://d0m3n1c0x.github.io/job-architecture-and-levelling/tool/"><img src="site-assets/cover.svg" alt="Which jobs are worth the same? 36 roles fall into 7 grades of equal value." width="100%"></a>

<p align="center">
  <a href="https://d0m3n1c0x.github.io/job-architecture-and-levelling/tool/"><b>Open the committee tool</b></a> ·
  <a href="https://d0m3n1c0x.github.io/job-architecture-and-levelling/">Read the report</a> ·
  <a href="deliverables/brief.pdf">One-page brief</a> ·
  <a href="https://github.com/D0M3N1C0X/job-architecture-and-levelling/raw/main/deliverables/job_architecture.xlsx">Excel model</a>
</p>

<p align="center">
  <a href="https://github.com/D0M3N1C0X/job-architecture-and-levelling/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/D0M3N1C0X/job-architecture-and-levelling/actions/workflows/ci.yml/badge.svg"></a>
  <a href="https://github.com/D0M3N1C0X/job-architecture-and-levelling/actions/workflows/codeql.yml"><img alt="CodeQL" src="https://github.com/D0M3N1C0X/job-architecture-and-levelling/actions/workflows/codeql.yml/badge.svg"></a>
  <img alt="Python 3.12+" src="https://img.shields.io/badge/python-3.12%2B-0071e3">
  <img alt="Method: EU guidelines on gender-neutral job evaluation" src="https://img.shields.io/badge/method-EU%20guidelines%202026-5e5ce6">
  <img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-6e6e73">
</p>

<p align="center"><sub>Runs on <b>Velatura</b>, the fictional company this portfolio's HR projects share: 4,000 people in Milan, Kraków, Munich and Barcelona, one employee file, one org chart (<a href="https://github.com/D0M3N1C0X/hr-people-analytics/tree/main/data#org---the-organisation-the-portfolio-shares">the register</a>). <a href="https://d0m3n1c0x.github.io/cases/one-organisation.html">Read them as one story</a>.</sub></p>

<!-- portfolio-status:start · generated from d0m3n1c0x.github.io/map/portfolio.json by tools/map.py; edit there, not here -->
> **Status: prototype.** The point plan and level descriptions are the EU guidelines' own. The levels are one analyst's dry run: no committee has scored the roles. Last checked: 21 December 2026.
<!-- portfolio-status:end -->

## Why this matters

The EU Pay Transparency Directive asks employers to compare **work of equal value** on objective, gender-neutral
criteria that include skills, effort, responsibility and working conditions (Article 4), and to make the
criteria for pay and progression accessible (Article 6). Every later step, the pay gap by category, the ranges
in job adverts, the joint pay assessment, stands on that comparison. Most employers do not have one: they have
job titles and levels that each family set on its own.

This repository builds one **as a reward team would run it with a job evaluation committee**: a profile for
every role, a levelling guide and family adjustments that write each judgement down once with its reason, the
guidelines' default 1,200-point plan on their 14 subfactors and their own description of every level, grades of
equal value, the bias tests the guidelines ask for, and a test of which one-level disagreements would move a grade.

> **Synthetic organisation, real method.** The 36 roles and the people who hold them are the organisation
> analysed in [hr-people-analytics](https://github.com/D0M3N1C0X/hr-people-analytics); the comparison is the
> four-factor evaluation of [pay-transparency-readiness-kit](https://github.com/D0M3N1C0X/pay-transparency-readiness-kit),
> and [equal-value-pay-ranges](https://github.com/D0M3N1C0X/equal-value-pay-ranges) shows the next step, pricing grades like these. The levels
> are a dry run by one analyst: the input a committee starts from, not its result. Not legal or pay advice.

## The answer, for the head of reward

<p align="center"><img alt="One grade structure for six families: 36 roles in 7 grades of equal value, six of them too close to a break to call." src="reports/figures/01_architecture.svg" width="100%"></p>

| | |
|---|---|
| **36 roles fall into 7 grades of equal value**, 90 points wide. Grades cut across levels: at L1 and L2, Customer Service and Operations sit a grade above Tech, Sales and Finance, because their effort and working conditions score higher. | **6 roles are too close to a break to call**: Customer Service Advisor (2 points), HR Advisor (3), Operations Specialist (8), Finance Assistant (9), Junior Engineer (10) and HR Assistant (11). Trying every one-level change a second scorer could make, 22 of 36 roles can move a grade, most of them on responsibility for people: the committee's agenda. |
| **Leave out communication and women-dominated roles lose most; leave out people management and men-dominated roles do.** Interpersonal and communication skills are 14.5% of the points of women-dominated roles against 10.7% of men-dominated ones. | **The weights decide more than the levels.** With the kit's weights 9 roles change grade; with equal weights, 24 of 36. Agree them, and test them, before anyone looks at pay. |

<img alt="Grades cut across job levels: points of each role by family, with the bands of each grade" src="reports/figures/02_points.svg" width="100%">

## Several people, one decision

One person's levels are an opinion. The [committee tool](https://d0m3n1c0x.github.io/job-architecture-and-levelling/tool/)
runs the evaluation the way the EU guidelines ask, from the list of roles to the minutes:

1. **Each member scores alone**, from the job profile and the guidelines' own text of every level: in a sheet you send them,
   in Excel or on the page. Nobody sees a total, or what the others chose.
2. **The page shows where they differ**, role by role, and which differences could change a grade. It also asks an awkward
   question: does somebody score the jobs mostly done by women lower than the others do?
3. **The meeting takes one point at a time.** Levels come without names. A decision counts only with its reason, and a member
   who disagrees can have it recorded.
4. **Then the grades appear**, with the roles close to a break and the ones other weights would move, and the documents write themselves:
   minutes in Word, a sheet for anyone who asks how their job was graded, a note for staff, everything in Excel.

Try it with the built-in example: 36 roles, five invented members, 97 points to discuss out of 504. English and Italian, works
offline, and nothing leaves the browser. The roles can be typed, loaded from a file, or taken from the
[staff list](https://d0m3n1c0x.github.io/staff/) you keep on the device for the other HR tools. `tests/js/check_committee.mjs` compares its arithmetic with Python at every change.

<p align="center"><a href="https://d0m3n1c0x.github.io/job-architecture-and-levelling/tool/"><img alt="The committee tool: a map of 36 roles by 14 criteria, with a square wherever the members gave different levels and a red outline where the difference could change a grade." src="site-assets/tool.png" width="100%"></a></p>

**Only one role, or a file you have already scored?** The [role leveller](https://d0m3n1c0x.github.io/job-architecture-and-levelling/tool/one/)
gives points, grade, distance to a break and the roles of equal value for one role, or grades a whole file.
`tests/js/check_engine.mjs` checks it against Python on 338 cases.

## What you get

| Deliverable | For | What is in it |
|---|---|---|
| [`brief.pdf`](deliverables/brief.pdf) | the head of reward | One page: the grades, the roles a single level can move, the bias tests, the weights, four decisions to take. |
| [`job_architecture.xlsx`](deliverables/job_architecture.xlsx) | the committee and the reward team | Fourteen sheets: summary, the job architecture, every role's 14 levels, points, grade and distance to a break, the bias tests, the grade of every role with any one level moved up or down, the weight sensitivity, the levelling guide, the family adjustments with their reasons and room for new ones, the point plan, the guidelines' description of every level, the kit's evaluation, settings with Tool 5's default groups for comparison, and a reconciliation sheet. **Every figure is a live formula**: change a base level, an adjustment, a weight or where the grades start and everything recalculates. |
| [Report](reports/report.md) | the HR director and workers' representatives | Answer first: from description to levels, from points to grades, against the four-factor evaluation, the bias tests, the weights, one level either way, what a committee does next, method and limits. |
| [Committee tool](https://d0m3n1c0x.github.io/job-architecture-and-levelling/tool/) ([`web/`](web/)) | whoever runs the evaluation, and its members | In the browser, no server, EN/IT: sheets for each member, the differences, the meeting, the grades, and the minutes in Word. |
| [Role leveller](https://d0m3n1c0x.github.io/job-architecture-and-levelling/tool/one/) ([`web/one/`](web/one/)) | anyone writing or reviewing a role | Level one role and see its grade and its peers, or grade a whole file of roles. |
| [`data/`](data/) | reviewers | The profiles, the point plan, the guidelines' level descriptions, the guide and the adjustments, as plain CSV. |
| [`docs/`](docs/) | reviewers | The method step by step, and the source and status of every external fact. |

## The judgement calls

- **A level is never typed into a role.** It is the levelling guide's base level for the job level plus the
  family's adjustments, so 84 base levels and 33 adjustments, each with a reason, carry all 504 levels.
- **The adjustments follow the guidelines' warnings**: emotional effort and communication in customer contact,
  care and support counted as responsibility for people, fast keyboard work counted as a physical skill,
  confidential personal data counted as responsibility for information. Read against the guidelines' own level
  descriptions, three were raised where the text says so: verbal abuse at least monthly is level 3 environment,
  repetitive keyboard work is level 2 physical effort, processing invoices is level 2 financial responsibility.
- **Where the grades start is a rule, not a choice by eye**: equal-width bands, placed where the fewest roles sit
  within 12 points of a break.
- **One analyst's levels are tested as such**: every single one-level change is tried, and the roles it would move
  are the committee's agenda.
- **Bias is tested, not asserted**: each subfactor the guidelines say is often overlooked is left out in turn,
  and the roles that would lose points are counted by who holds them.
- **The plan is the guidelines' default, read from their Tool 5**: 1,200 points, factor weights 40/35/15/10 and
  each subfactor's share; a role is gender-dominated at 60% as in the same tool
  ([verification register](docs/verification.md)).

Full reasoning in [docs/method.md](docs/method.md).

## Built to be checked

| | |
|---|---|
| **Two engines, one answer** | pandas and the Excel model's live formulas, reconciled on 2,486 checks, recalculated in CI by LibreOffice and in the tests by a pure-Python engine |
| **Every judgement written down** | one reason per adjustment; the guidelines' own description of every level; the sources and their status in a [verification register](docs/verification.md) |
| **A client-ready workbook** | inputs in blue, formulas in black, assumptions in one Settings sheet, no dynamic arrays |
| **Reproducible** | one command rebuilds every output; CI fails if a rebuilt file differs from the committed one |

<details>
<summary><b>For engineers: how it fits together, how to run it</b></summary>

```mermaid
flowchart LR
    P[job profiles] --> L
    G[levelling guide] --> L[levels<br/>guide + adjustments]
    A[family adjustments<br/>with reasons] --> L
    L --> PT[points<br/>14 subfactors, 1,200]
    PT --> GR[grades<br/>equal-width bands]
    H[hr-people-analytics<br/>who holds each role] --> B[bias tests]
    K[pay-transparency-readiness-kit<br/>four-factor scores] --> B
    GR --> B
    GR & B --> X[Excel model<br/>live formulas]
    GR & B --> R[report + figures]
    PT --> T[role leveller]
    S[members' sheets] --> M[committee tool<br/>differences, decisions]
    PT --> M
    M --> D[minutes and grades]
    X --> C{check_workbook.py<br/>formulas = pandas?}
```

```bash
python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
python src/run_all.py        # about a second
pip install -r requirements-dev.txt
pytest                       # includes the whole workbook calculated in pure Python, about a minute
```

```
├── data/
│   ├── job_profiles.csv   one profile per role
│   ├── subfactors.csv     the point plan
│   ├── levels.csv         the guidelines' description of every level
│   ├── guide.csv          base level by subfactor and job level
│   ├── adjustments.csv    family adjustments, each with its reason
│   ├── committee_sample.json  the invented committee of the example
│   └── source/            holders (hr-people-analytics) and the kit's scores, checksums pinned
├── src/
│   ├── config.py          every assumption in one place
│   ├── model.py           levels, points, grades, bias and one-level tests
│   ├── build_workbook.py  the Excel model and its reconciliation sheet
│   ├── check_workbook.py  proves the formulas reproduce pandas
│   ├── build_report.py    the report and its figures
│   ├── build_site.py      the data of the browser tools
│   ├── committee.py       the committee's arithmetic, the reference for web/committee.js
│   ├── build_committee.py the example committee and the cases for the browser check
│   └── run_all.py         the whole pipeline
├── deliverables/          the workbook and the one-page brief
├── reports/               the report, its HTML page and figures
├── web/                   the committee tool, published at /tool/
│   ├── ws/                one file per step: roles, committee, sheets, differences, meeting, result, documents
│   └── one/               the single-role leveller
├── site/                  a redirect from its old address
├── docs/                  method and verification register
└── tests/
```

</details>

<!-- portfolio-map:start · generated from d0m3n1c0x.github.io/map/portfolio.json by tools/map.py; edit there, not here -->
## Part of one system

<a href="https://d0m3n1c0x.github.io/map/#map-job-architecture-and-levelling"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://d0m3n1c0x.github.io/map/img/job-architecture-and-levelling-dark.svg">
  <img alt="Map of the portfolio with job-architecture-and-levelling highlighted: takes from hr-people-analytics, pay-transparency-readiness-kit, excel-twin; gives to nothing, it is where the chain ends." src="https://d0m3n1c0x.github.io/map/img/job-architecture-and-levelling-light.svg" width="100%">
</picture></a>

**On its own:** A job architecture on the EU guidelines' gender-neutral job evaluation: every role levelled on 14 subfactors, grades of equal value, bias tests on the plan itself and a live Excel model for the committee.
**In the system:** It details the kit's four-factor evaluation into the grades of equal value that the Pay Transparency Directive asks pay ranges to rest on.

| | |
|---|---|
| **Takes from** | [hr-people-analytics](https://github.com/D0M3N1C0X/hr-people-analytics) (employee file) · [pay-transparency-readiness-kit](https://github.com/D0M3N1C0X/pay-transparency-readiness-kit) (four-factor scores) · [excel-twin](https://github.com/D0M3N1C0X/excel-twin) (the check that every Excel figure matches Python) |
| **Gives to** | the reader: it is where the chain ends |

[See the whole map →](https://d0m3n1c0x.github.io/map/) · every arrow checked against the code
<!-- portfolio-map:end -->

## About

Built by **Domenico Perroni**: HR advisory for the Italian market, people analytics and reward, based in Kraków.
[GitHub](https://github.com/D0M3N1C0X) · [LinkedIn](https://www.linkedin.com/in/domenico-perroni) · [Portfolio](https://d0m3n1c0x.github.io/)

MIT licensed. Reuse anything here.
