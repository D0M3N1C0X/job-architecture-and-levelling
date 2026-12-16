<picture>
  <source media="(prefers-color-scheme: dark)" srcset="site-assets/cover-dark.png">
  <img alt="Which roles are work of equal value? 36 roles into 7 grades; 3 too close to a break to call; 25 of 36 change grade with equal weights." src="site-assets/cover-light.png">
</picture>

<p align="center">
  <a href="https://d0m3n1c0x.github.io/job-architecture-and-levelling/tool/"><b>Level a role</b></a> ·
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

## Why this matters

The EU Pay Transparency Directive asks employers to compare **work of equal value** on objective, gender-neutral
criteria that include skills, effort, responsibility and working conditions (Article 4), and to make the
criteria for pay and progression accessible (Article 6). Every later step, the pay gap by category, the ranges
in job adverts, the joint pay assessment, stands on that comparison. Most employers do not have one: they have
job titles and levels that each family set on its own.

This repository builds one **as a reward team would run it with a job evaluation committee**: a profile for
every role, a levelling guide and family adjustments that write each judgement down once with its reason, a
1,000-point plan on the 14 subfactors of the EU guidelines, grades of equal value, and the bias tests the
guidelines ask for.

> **Synthetic organisation, real method.** The 36 roles and the people who hold them are the organisation
> analysed in [hr-people-analytics](https://github.com/D0M3N1C0X/hr-people-analytics); the comparison is the
> four-factor evaluation of [pay-transparency-readiness-kit](https://github.com/D0M3N1C0X/pay-transparency-readiness-kit),
> and [equal-value-pay-ranges](https://github.com/D0M3N1C0X/equal-value-pay-ranges) shows the next step, pricing grades like these. The levels
> are a dry run by one analyst: the input a committee starts from, not its result. Not legal or pay advice.

## The answer, for the head of reward

<p align="center"><img alt="One grade structure for six families: 36 roles in 7 grades of equal value, three of them too close to a break to call." src="reports/figures/01_architecture.svg" width="100%"></p>

| | |
|---|---|
| **36 roles fall into 7 grades of equal value**, 75 points wide. Grades cut across levels: at L1 and L2, Customer Service and Operations sit a grade above Tech, Sales and Finance, because their effort and working conditions score higher. | **3 roles are too close to a break to call**: HR Advisor (1 point), Customer Service Specialist (5) and Engineer (9). One level on a small subfactor moves them, so the committee scores them first. |
| **Leave out communication and women-dominated roles lose most; leave out people management and men-dominated roles do.** Interpersonal and communication skills are 13.9% of the points of women-dominated roles against 10.3% of men-dominated ones. | **The weights decide more than the levels.** With the kit's weights 6 roles change grade; with equal weights, 25 of 36. Agree them, and test them, before anyone looks at pay. |

<img alt="Grades cut across job levels: points of each role by family, with the bands of each grade" src="reports/figures/02_points.svg" width="100%">

## Level any role

Pick a level on each of the 14 subfactors, from a one-line descriptor, and read the points, the grade, how far
the role sits from a break, the grade under the two other weightings and which roles it is of equal value to.
Start from one of the 36 roles to see how it was levelled, and copy a summary for the committee. Then load your own
file of roles (Excel or CSV, one level per subfactor) and get the whole job architecture, the roles near a break and
the ones another weighting would move, as an Excel download. English and Italian; nothing leaves the browser, and
`tests/js/check_engine.mjs` proves its arithmetic against the Python model on 338 cases at every change.

<p align="center"><a href="https://d0m3n1c0x.github.io/job-architecture-and-levelling/tool/"><img alt="The role leveller: 14 subfactors with level descriptors on the left; points, grade, distance to the nearest break and roles of equal value on the right." src="site-assets/tool.png" width="100%"></a></p>

## What you get

| Deliverable | For | What is in it |
|---|---|---|
| [`brief.pdf`](deliverables/brief.pdf) | the head of reward | One page: the grades, the three roles on an edge, the bias tests, the weights, four decisions to take. |
| [`job_architecture.xlsx`](deliverables/job_architecture.xlsx) | the committee and the reward team | Twelve sheets: summary, the job architecture, every role's 14 levels, points, grade and distance to a break, the bias tests, the weight sensitivity, the levelling guide, the family adjustments with their reasons and room for new ones, the point plan, the kit's evaluation, settings and a reconciliation sheet. **Every figure is a live formula**: change a base level, an adjustment, a weight or where the grades start and everything recalculates. |
| [Report](reports/report.md) | the HR director and workers' representatives | Answer first: from description to levels, from points to grades, against the four-factor evaluation, the bias tests, the weights, what a committee does next, method and limits. |
| [Role leveller](https://d0m3n1c0x.github.io/job-architecture-and-levelling/tool/) ([`web/`](web/)) | anyone writing or reviewing a role | In the browser, no server, EN/IT: level a role and see its grade and its peers, or grade a whole file of roles. |
| [`data/`](data/) | reviewers | The profiles, the point plan, the level descriptors, the guide and the adjustments, as plain CSV. |
| [`docs/`](docs/) | reviewers | The method step by step, and the source and status of every external fact. |

## The judgement calls

- **A level is never typed into a role.** It is the levelling guide's base level for the job level plus the
  family's adjustments, so 84 base levels and 32 adjustments, each with a reason, carry all 504 levels.
- **The adjustments follow the guidelines' warnings**: emotional effort and communication in customer contact,
  care and support counted as responsibility for people, fast keyboard work counted as a physical skill,
  confidential personal data counted as responsibility for information.
- **Where the grades start is a rule, not a choice by eye**: equal-width bands, placed where the fewest roles sit
  within 10 points of a break.
- **Bias is tested, not asserted**: each subfactor the guidelines say is often overlooked is left out in turn,
  and the roles that would lose points are counted by who holds them.
- **The weights are the guidelines' illustrative 40/35/15/10**; the split inside each factor is this
  repository's own until the guidelines' default can be checked ([verification register](docs/verification.md)).

Full reasoning in [docs/method.md](docs/method.md).

## Built to be checked

| | |
|---|---|
| **Two engines, one answer** | pandas and the Excel model's live formulas, reconciled on 1,290 checks, recalculated in CI by LibreOffice and in the tests by a pure-Python engine |
| **Every judgement written down** | one reason per adjustment; one descriptor per level; the sources and open items in a [verification register](docs/verification.md) |
| **A client-ready workbook** | inputs in blue, formulas in black, assumptions in one Settings sheet, no dynamic arrays |
| **Reproducible** | one command rebuilds every output; CI fails if a rebuilt file differs from the committed one |

<details>
<summary><b>For engineers: how it fits together, how to run it</b></summary>

```mermaid
flowchart LR
    P[job profiles] --> L
    G[levelling guide] --> L[levels<br/>guide + adjustments]
    A[family adjustments<br/>with reasons] --> L
    L --> PT[points<br/>14 subfactors, 1,000]
    PT --> GR[grades<br/>equal-width bands]
    H[hr-people-analytics<br/>who holds each role] --> B[bias tests]
    K[pay-transparency-readiness-kit<br/>four-factor scores] --> B
    GR --> B
    GR & B --> X[Excel model<br/>live formulas]
    GR & B --> R[report + figures]
    PT --> T[role leveller]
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
│   ├── levels.csv         a descriptor for every level
│   ├── guide.csv          base level by subfactor and job level
│   ├── adjustments.csv    family adjustments, each with its reason
│   └── source/            holders (hr-people-analytics) and the kit's scores, checksums pinned
├── src/
│   ├── config.py          every assumption in one place
│   ├── model.py           levels, points, grades, bias tests
│   ├── build_workbook.py  the Excel model and its reconciliation sheet
│   ├── check_workbook.py  proves the formulas reproduce pandas
│   ├── build_report.py    the report and its figures
│   ├── build_site.py      the role leveller
│   └── run_all.py         the whole pipeline
├── deliverables/          the workbook
├── reports/               the report, its HTML page and figures
├── site/                  the role leveller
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
