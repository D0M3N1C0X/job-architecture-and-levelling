# Method

## 1. The point plan

The standard point-factor pathway of the *EU-wide guidelines on gender-neutral job evaluation and
classification* (European Commission and EIGE, March 2026), which the guidelines recommend for employers with
more than 250 workers. Four factors, the criteria of Article 4(4) of the Pay Transparency Directive, split into
14 subfactors. The points are the default plan of the guidelines' Tool 5, its supporting Excel file (sheet
"4. Factor and subfactor plan"): 1,200 points, factor weights 40/35/15/10, and a fixed share of the 1,200 for
each subfactor.

| Factor | Weight | Subfactors (points) |
|---|---:|---|
| Skills | 40% | Knowledge (144), Interpersonal and communication (96), Problem-solving (96), Planning and organisation (72), Physical skills (72) |
| Responsibility | 35% | People (144), Goods and equipment (84), Information (96), Financial resources (96) |
| Effort | 15% | Mental (60), Psychosocial and emotional (72), Physical (48) |
| Working conditions | 10% | Environment (84), Organisational environment (36) |

Knowledge runs from level 0 to 8, following the European Qualifications Framework; the other subfactors from 0
(does not apply) to 5. A subfactor's points are `level / top level × its points`, as in Tool 5, so a level is
worth 18 points on knowledge, 28.8 on responsibility for people and 7.2 on organisational environment. Points
are kept unrounded through the grades and shown rounded; a role's total is out of 1,200.

The guidelines call the defaults illustrative: a committee may change points and weights for an objective,
gender-neutral reason, written down. Changing a factor weight in `src/config.py` or in the workbook's Settings
sheet rescales its subfactors; their base points set only the split inside the factor.

## 2. From description to levels

Each role starts from the **levelling guide**: the base level of every subfactor at its job level (L1–L3
individual contributors, L4 team lead or specialist, L5–L6 management). **Family adjustments** then add levels
where the work demands more than the guide says, each with a reason, for a range of job levels. The level is
the guide plus the adjustments, kept between 0 and the top level.

The design keeps every judgement in one place: 84 base levels and 33 adjustments carry all 504 levels, and a
committee reviews those lines, not the cells. The adjustments were written against the guidelines' warnings:
interpersonal skills and emotional effort for customer contact, care and support counted as responsibility for
people (HR onboarding and wellbeing), fast keyboard work counted as a physical skill, confidential personal data
counted as responsibility for information.

Every level is described in the guidelines' own words: the headline and the description of each level of the
factor and subfactor plan, in `data/levels.csv` (CC BY 4.0; the [verification register](verification.md) lists
the few changes of form). Reading the adjustments against those descriptions changed three of them:

- **Customer Service L1–L3, environment**: from level 2 to level 3. Verbal abuse from customers at least monthly
  is the plan's level 3 (regular, monthly), not level 2 (two to three times a year).
- **Customer Service L1–L3, physical effort**: one level added. The plan's level 2 names repetitive or monotonous
  movements, which is hours of keyboard and headset work in a fixed position.
- **Finance, financial resources**: from L2, not L3. The plan's level 2 names processing invoices.

Three others were read against the descriptions and left as they were:

- **Knowledge on the site roles.** The guide gives every family EQF 4 at L1 and EQF 5 at L2; picking, packing
  and certified forklift work could read as EQF 2 or 3. Kept so that knowledge follows the job level in every
  family. Two levels less would leave Operations L1 and L2 in their grades.
- **Team leaders' responsibility for people.** The guide gives L4 level 3, whose description names supervising
  and coordinating; level 4 names managing teams, hiring and evaluating, and the Tech team lead appraises
  engineers. Kept at 3 in every family, but this is the one to settle first: at level 4, HR L4 and Customer
  Service L4 move up a grade.
- **Sales travel.** Level 2 on organisational environment, which names minimal travel; level 3 names moderate
  travel. The profiles say client visits, not regular travel, and level 3 would move no grade.

## 3. From points to grades

Equal-width bands of 90 points (7.5% of the scale). The start of the bands is a rule, not a choice by eye:
of the starts between 240 and 325 in steps of 5, the one that leaves the fewest roles within 12 points of a
break (ties: the lowest). The number of grades is whatever reaches the highest-scoring role.

A role within 12 points (1% of the scale) of a break goes back to the committee: one level of mental effort is
12 points, enough to move it. Those roles are scored first.

Tool 5's own default (sheet "8. Job grouping") is ten groups of 120 points from zero, group 1 holding the jobs
that score 0 to 120. The model reports that grouping next to its own (`eige_group` in the roles table, a column
of the workbook's Roles sheet): on these roles it uses 6 groups and puts more roles near a break. Tool 5 invites
its users to set their own groups.

## 4. Bias tests

- **Who holds each role**, on 30 June 2026, from hr-people-analytics. A role is women-dominated when at least
  60% of its holders are women and men-dominated when at most 40% are, the rule of Tool 5 (sheet
  "3. Gender representation").
- **Leave one out**: each subfactor the guidelines single out as often overlooked (interpersonal skills,
  physical skills, responsibility for people, psychosocial and emotional effort, physical effort, environment)
  is dropped in turn, its points given to the rest of its factor so the factor weights hold. The test reports
  the average share of points lost and the roles that fall a grade, by dominance.
- **Within level**: at each job level, the correlation between women's share and points. With six roles per
  level these are descriptions, not statistics.
- **Weights**: the same levels under the kit's weights (35/35/15/15) and equal weights, with the bands fixed.

## 5. One level either way

The guidelines have each member of the committee score alone and then agree. Where two evaluators are most
likely to differ is by one level on one subfactor, so the model tries every such change: for each role and
subfactor, one level up and one level down where the scale allows, with the bands where they are. A change
moves a role when its grade changes. The report gives, for each subfactor, the share of changes that move a
grade, and for each role, how many of its changes move it and on which subfactors; a role no single change can
move is stable. The workbook recomputes every one of those grades with formulas (Robustness sheet).

The test is deliberately narrow: one level, one subfactor, one role at a time, bands fixed. Two disagreements
on the same role add up, and a committee that moves many roles may also move the band start.

## 6. Several people, one decision

The committee tool ([`web/`](../web/)) runs the evaluation the way Step 2 of the guidelines describes it, and
`src/committee.py` is the arithmetic behind it.

- **Alone first.** Each member gets a sheet with the job profiles and the guidelines' text of every level, as a file or as
  Excel. The sheet leaves out points, grades, the other members' levels and how many women and men hold the role.
- **What counts as a difference.** The same level from everybody is agreed. Anything else is discussed. A point is marked
  "could change the grade" when settling it at its lowest or at its highest level, with every other criterion at the
  median of the first scores, puts the role in another grade. The tool shows the mark, never the points.
- **The meeting.** Levels appear without names. A decision needs a level and a reason; it is by consensus or by majority,
  and a majority can record the differing view. Where the majority already agrees, the gap is one level and no
  grade depends on it, the points can be read out and confirmed together. If the profile does not say enough, the point waits.
- **Grades that nobody can aim at.** The bands start where the rule of section 3 puts them on the medians of the first
  scores, before any decision, and stay there. Points and grades stay hidden until the last role is closed; whoever
  wants them earlier has to ask, and is told why not to.
- **Does somebody mark one group down?** Each member's points are compared with the average of the others on the same roles,
  for women- and men-dominated roles apart. The chair sees it without names. It is a reason to read a profile
  again, not a finding about a person: with a few roles a few points mean nothing.

## 7. The two engines

`src/model.py` computes everything in pandas; `src/build_workbook.py` writes the same model as live Excel
formulas, and a Reconciliation sheet checks 2,486 figures between them. CI recalculates the workbook with
LibreOffice and fails on any mismatch or formula error; the test suite calculates it with the pure-Python
`formulas` package. In the browser, `web/engine.js` and `web/committee.js` repeat the arithmetic in JavaScript, and CI
compares them with Python on random roles and committees. Both checks of the workbook come from [excel-twin](https://github.com/D0M3N1C0X/excel-twin).

## Limits

- **The committee tool has never been used by a real committee.** Its example is invented: five members generated from the
  analyst's levels, with leanings put in on purpose so that there is something to find.
- "Could change the grade" looks at one criterion at a time. Two differences on the same role can move it together.

- One analyst levelled the roles from short synthetic profiles. A real evaluation is a committee's, from
  profiles written with job holders and managers, with workers' representatives involved.
- The level descriptions are the guidelines'; the subfactor definitions in `data/subfactors.csv` are this
  repository's summaries, and the Italian of both in the role leveller is this repository's translation (there
  is no official Italian version of the plan).
- In Italy the collective agreement's levels are presumed compliant (D.lgs. 96/2026, art. 4); a point plan
  tests and refines them rather than replacing them.
- The grades say which jobs are of equal value. What they are paid is
  [equal-value-pay-ranges](https://github.com/D0M3N1C0X/equal-value-pay-ranges)'s question.
