# Method

## 1. The point plan

The standard point-factor pathway of the *EU-wide guidelines on gender-neutral job evaluation and
classification* (European Commission and EIGE, March 2026), which the guidelines recommend for employers with
more than 250 workers. Four factors, the criteria of Article 4(4) of the Pay Transparency Directive, split into
14 subfactors:

| Factor | Weight | Subfactors (points) |
|---|---:|---|
| Skills | 40% | Knowledge (160), Interpersonal and communication (80), Problem-solving (80), Planning and organisation (50), Physical skills (30) |
| Responsibility | 35% | People (100), Goods and equipment (50), Information (100), Financial resources (100) |
| Effort | 15% | Mental (50), Psychosocial and emotional (50), Physical (50) |
| Working conditions | 10% | Environment (50), Organisational environment (50) |

Knowledge runs from level 0 to 8, following the European Qualifications Framework; the other subfactors from 0
(does not apply) to 5. A subfactor's points are `level / top level × its points`, so every level is worth a
whole number of points, and a role's total is out of 1,000.

The factor weights are the guidelines' illustrative ones. The split inside each factor is this repository's:
the guidelines' Excel tool carries a default split that could not be read for this version
([verification register](verification.md)). Changing a factor weight in `src/config.py` or in the workbook's
Settings sheet rescales its subfactors; their base points set only the split.

## 2. From description to levels

Each role starts from the **levelling guide**: the base level of every subfactor at its job level (L1–L3
individual contributors, L4 team lead or specialist, L5–L6 management). **Family adjustments** then add levels
where the work demands more than the guide says, each with a reason, for a range of job levels. The level is
the guide plus the adjustments, kept between 0 and the top level.

The design keeps every judgement in one place: 84 base levels and 32 adjustments carry all 504 levels, and a
committee reviews those lines, not the cells. The adjustments were written against the guidelines' warnings:
interpersonal skills and emotional effort for customer contact, care and support counted as responsibility for
people (HR onboarding and wellbeing), fast keyboard work counted as a physical skill, confidential personal data
counted as responsibility for information.

## 3. From points to grades

Equal-width bands of 75 points (7.5% of the scale). The start of the bands is a rule, not a choice by eye:
of the starts between 200 and 270 in steps of 5, the one that leaves the fewest roles within 10 points of a
break (ties: the lowest). The number of grades is whatever reaches the highest-scoring role.

A role within 10 points of a break goes back to the committee: one level on a 10-point subfactor (mental
effort, say) is enough to move it. Those roles are scored first.

## 4. Bias tests

- **Who holds each role**, on 30 June 2026, from hr-people-analytics. A role is women- or men-dominated when
  at least 60% of its holders are of one gender, a convention in segregation studies.
- **Leave one out**: each subfactor the guidelines single out as often overlooked (interpersonal skills,
  physical skills, responsibility for people, psychosocial and emotional effort, physical effort, environment)
  is dropped in turn, its points given to the rest of its factor so the factor weights hold. The test reports
  the average share of points lost and the roles that fall a grade, by dominance.
- **Within level**: at each job level, the correlation between women's share and points. With six roles per
  level these are descriptions, not statistics.
- **Weights**: the same levels under the kit's weights (35/35/15/15) and equal weights, with the bands fixed.

## 5. The two engines

`src/model.py` computes everything in pandas; `src/build_workbook.py` writes the same model as live Excel
formulas, and a Reconciliation sheet checks 1,290 figures between them. CI recalculates the workbook with
LibreOffice and fails on any mismatch or formula error; the test suite calculates it with the pure-Python
`formulas` package. Both come from [excel-twin](https://github.com/D0M3N1C0X/excel-twin).

## Limits

- One analyst levelled the roles from short synthetic profiles. A real evaluation is a committee's, from
  profiles written with job holders and managers, with workers' representatives involved.
- In Italy the collective agreement's levels are presumed compliant (D.lgs. 96/2026, art. 4); a point plan
  tests and refines them rather than replacing them.
- The grades say which jobs are of equal value. What they are paid is
  [equal-value-pay-ranges](https://github.com/D0M3N1C0X/equal-value-pay-ranges)'s question.
