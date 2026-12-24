# From role description to grade

**Scope:** the 36 roles of the synthetic organisation in [hr-people-analytics](https://github.com/D0M3N1C0X/hr-people-analytics), six families by six levels, held by 3,443 people on 30 June 2026
**Method:** the standard point-factor pathway of the EU-wide guidelines on gender-neutral job evaluation (EC and EIGE, March 2026): 14 subfactors, the 1,200-point default plan of the guidelines' Tool 5, weighted 40/35/15/10, and the guidelines' own description of every level
**Data:** role profiles written for this exercise; holders from hr-people-analytics; the comparison is the four-factor evaluation of [pay-transparency-readiness-kit](https://github.com/D0M3N1C0X/pay-transparency-readiness-kit). The levels are a dry run by one analyst, the input a committee would start from, not its result

> The Pay Transparency Directive asks employers to compare work of equal value on objective, gender-neutral criteria that include skills, effort, responsibility and working conditions (Article 4), and to make the criteria for pay and progression accessible (Article 6). A job architecture is where those criteria become grades. Not legal advice.

## The answer

- **36 roles fall into 7 grades of equal value.** Each grade is 90 points wide; the bands start at 255 points, where they leave the fewest roles on an edge. Grades cut across job levels: at L1 and L2, Customer Service and Operations sit a grade above Tech, Sales and Finance, because their effort and working conditions score higher.
- **6 roles are too close to a break to call, and one level either way can move 22 of 36.** Customer Service L1 (2 points), HR L2 (3 points), Operations L3 (8 points), Finance L1 (9 points), Tech L1 (10 points) and HR L1 (11 points) sit within 12 points of a break. Rerunning every single one-level change a second evaluator could make, 158 of 958 move a grade; 14 roles hold whatever single level changes. Responsibility for people, at 28.8 points a level, moves the most. These are the committee's first agenda items.
- **The detail confirms the kit and moves its edges.** The rank order agrees with the four-factor evaluation (Spearman 0.98); what changes is where interpersonal skills and emotional effort become visible. Customer Service Advisor climbs 4 places; Operations Associate slips 4.
- **Leave out communication and women-dominated roles lose most; leave out people management and men-dominated roles do.** Interpersonal and communication skills are 14.5% of the points of women-dominated roles against 10.7% of men-dominated ones. Responsibility for people is 14.7% against 4.9%, and dropping it moves 6 men-dominated roles down a grade.
- **The weights decide more than the levels.** With the kit's weights 9 roles change grade; with equal weights, 24 of 36. Agree them, and test them, before anyone looks at pay.

## 1. From description to levels

Every role has a profile: purpose, three accountabilities, family, level and track ([data/job_profiles.csv](../data/job_profiles.csv)). Levelling it takes two steps that a committee can check line by line:

1. **The levelling guide** gives each of the 14 subfactors a base level at each job level ([data/guide.csv](../data/guide.csv)). An L3 needs advanced knowledge of a field of work with a deep understanding of theories and principles (EQF 6), deals with variable problems (level 3) and gives others basic guidance (people, level 1). Every level is described in the guidelines' own words ([data/levels.csv](../data/levels.csv)).
2. **Family adjustments** add levels where the guide misses what the work demands, each with a reason ([data/adjustments.csv](../data/adjustments.csv), 33 rows). Customer Service gets +2 on interpersonal skills and +2 on emotional effort for contacts with distressed and angry customers; Operations +3 on physical effort; HR +2 on responsibility for information for confidential employee data.

A level is never typed into a role. Changing one means changing the guide or an adjustment, so every decision is written down once, with its reason, and applies to every role it should.

For example, **Customer Service Advisor**: *Answers customers by phone, chat and email and resolves standard requests at first contact.*

| Subfactor | Guide | Level | In the guidelines' words | Points | Why |
|---|---:|---:|---|---:|---|
| 1.1 Knowledge | 4 | 4 | Factual and theoretical knowledge in broad contexts within a field of work (EQF 4) | 72 | guide |
| 1.2 Interpersonal and communication | 2 | 4 | Advanced communication and interpersonal skills | 77 | explains, de-escalates and persuades customers all day |
| 1.3 Problem-solving | 1 | 1 | Routine problems | 19 | guide |
| 1.4 Planning and organisation | 1 | 1 | Limited planning required | 14 | guide |
| 1.5 Physical skills | 1 | 2 | Basic physical skills required | 29 | fast, accurate keyboard work across several systems during live contacts |
| 2.1 People | 0 | 0 | Does not apply | 0 | guide |
| 2.2 Goods and equipment | 1 | 1 | Limited responsibility for goods or equipment | 17 | guide |
| 2.3 Information | 1 | 2 | Limited responsibility for information | 38 | handles customers' personal data |
| 2.4 Financial resources | 0 | 0 | Not applicable | 0 | guide |
| 3.1 Mental effort | 2 | 3 | High level of mental effort | 36 | back-to-back monitored contacts need constant attention |
| 3.2 Psychosocial and emotional effort | 1 | 3 | Moderate psychosocial and emotional effort | 43 | sustained emotional load: complaints, distressed and angry customers |
| 3.3 Physical effort | 1 | 2 | Low physical effort | 19 | hours of repetitive keyboard and headset work in a fixed position: the plan's level 2 names repetitive or monotonous movements |
| 4.1 Environment | 1 | 3 | Regular exposure to hazards or stress | 50 | verbal abuse from customers at least monthly, calls monitored and scored: the plan's level 3 (regular, monthly), not level 2 (two to three times a year) |
| 4.2 Organisational environment | 1 | 3 | Regular organisational demands | 22 | shift rota with evenings and weekends |

Total: **437 points, grade 3.** Any role can be levelled the same way in the [role leveller](https://d0m3n1c0x.github.io/job-architecture-and-levelling/tool/one/).

## 2. From points to grades

Points run from 326 to 884. Grades are equal-width bands of 90 points, 7.5% of the scale. Where they start is chosen by a rule, not by eye: the start, in steps of 5 from 240, that leaves the fewest roles within 12 points of a break. It is 255, so the breaks fall at 345, 435, 525, 615, 705 and 795.

The guidelines' Tool 5 groups jobs by default in ten groups of 10% of the scale (120 points) from zero. Those would hold the 36 roles in 6 groups, with 10 roles within 12 points of a break against 6 here, and would split 15 of the 79 pairs of roles that share a grade here. Tool 5 invites its users to set their own groups; narrower bands placed by a rule keep fewer roles on an edge. Both are in the workbook.

![The job architecture](figures/01_architecture.svg)

| Grade | Roles | Headcount | Women | Near a break |
|---:|---:|---:|---:|---:|
| 7 | 6 | 79 | 30% | 0 |
| 6 | 6 | 247 | 34% | 0 |
| 5 | 7 | 675 | 46% | 0 |
| 4 | 5 | 529 | 43% | 1 |
| 3 | 4 | 876 | 56% | 2 |
| 2 | 4 | 609 | 56% | 0 |
| 1 | 4 | 428 | 56% | 3 |

Women are 56% of grade 1 and 30% of grade 7: the organisation's segregation is vertical, by level, more than by family. A job evaluation cannot fix that; it can make sure the jobs women hold are not scored down.

![Points by family and level](figures/02_points.svg)

## 3. Against the four-factor evaluation

The kit scored four factors from 1 to 5, one analyst, one rationale per role. Scoring 14 subfactors keeps its order (Spearman 0.98) but separates what the four factors folded together:

| Role | Kit rank | Rank here | Move | Women |
|---|---:|---:|---:|---:|
| Customer Service L1 | 32 | 28 | +4 | 59% |
| Customer Service L3 | 21 | 18 | +3 | 61% |
| Customer Service L4 | 17 | 14 | +3 | 48% |
| Operations L4 | 13 | 16 | −3 | 36% |
| Finance L4 | 14 | 17 | −3 | 32% |
| Sales L2 | 26 | 29 | −3 | 60% |
| Operations L1 | 28 | 32 | −4 | 56% |

- **Customer Service climbs** because interpersonal skills and psychosocial effort are scored on their own, not averaged into one effort score with the physical kind.
- **Operations slips** because physical effort is now one of three effort subfactors, and the guidelines' weights give effort 15% in all.
- **Managers converge**: all six L5 roles land within 34 points of one another, because people management, budgets and planning are the same subfactors whatever the family.

![Rank under four factors and under 14 subfactors](figures/04_rank_shift.svg)

## 4. Testing for bias

The guidelines ask for the plan to be tested on jobs held mostly by women and mostly by men. Here a role is women- or men-dominated when at least 60% of its holders are of one gender:

| Roles | Count | Headcount | Average points |
|---|---:|---:|---:|
| women-dominated | 4 | 530 | 457 |
| mixed | 17 | 2,230 | 529 |
| men-dominated | 15 | 683 | 728 |

Men-dominated roles score higher on average because most of them are senior. The useful test is not the average but what happens when a subfactor that the guidelines warn is often overlooked is left out, as a plan built from a traditional, industrial template would leave it:

![Leave one subfactor out](figures/03_leave_one_out.svg)

| Subfactor left out | Share lost, women-dom. | Share lost, men-dom. | Grade down, women-dom. | Grade down, men-dom. |
|---|---:|---:|---:|---:|
| 1.2 Interpersonal and communication | 14.5% | 10.7% | 2 | 1 |
| 1.5 Physical skills | 3.9% | 2.0% | 0 | 0 |
| 2.1 People | 4.9% | 14.7% | 0 | 6 |
| 3.2 Psychosocial and emotional effort | 6.7% | 5.4% | 1 | 0 |
| 3.3 Physical effort | 2.6% | 1.4% | 0 | 0 |
| 4.1 Environment | 5.2% | 2.5% | 0 | 0 |

Each test drops one subfactor and gives its points to the rest of its factor, so the factor weights hold. Communication and emotional effort weigh more in the roles women mostly hold; people management in the roles men mostly hold. A plan that keeps the second and drops the first would widen the gap it is meant to measure.

Within each job level, roles held mostly by women do not score lower: the correlation between women's share and points is +0.09 at L1, -0.17 at L2, +0.70 at L3, +0.76 at L4, +0.01 at L5 and +0.37 at L6. With six roles per level these are descriptions, not statistics.

## 5. Weights

The same levels under three factor weightings, with the grade bands unchanged:

| Weighting | Factor weights | Roles that change grade |
|---|---|---:|
| EU guidelines | Skills 40, Responsibility 35, Effort 15, Working conditions 10 | — |
| Kit (35/35/15/15) | Skills 35, Responsibility 35, Effort 15, Working conditions 15 | 9 |
| Equal (25 each) | Skills 25, Responsibility 25, Effort 25, Working conditions 25 | 24 |

Equal weights lift every role whose working conditions are hard and push down every role whose value is in skills and responsibility: a quarter of the points for conditions is more than any guideline suggests. The weights are a negotiated choice; the guidelines ask for it to be made openly, tested and written down, and changed only for an objective, gender-neutral reason.

## 6. One level either way

The levels are one analyst's. The guidelines expect each member of the committee to score alone and then agree, so the useful question is not whether a level could be argued, but which arguments would change a grade. Each of the 958 single changes a second evaluator could make, one role, one subfactor, one level up or down, was rerun with the bands where they are. 158 move a grade; 14 of the 36 roles hold whatever single level changes.

| Subfactor | Points per level | One-level changes that move a grade |
|---|---:|---:|
| 1.1 Knowledge | 18.0 | 12 of 72 |
| 1.2 Interpersonal and communication | 19.2 | 15 of 62 |
| 1.3 Problem-solving | 19.2 | 15 of 65 |
| 1.4 Planning and organisation | 14.4 | 11 of 66 |
| 1.5 Physical skills | 14.4 | 11 of 72 |
| 2.1 People | 28.8 | 21 of 56 |
| 2.2 Goods and equipment | 16.8 | 11 of 72 |
| 2.3 Information | 19.2 | 15 of 71 |
| 2.4 Financial resources | 19.2 | 13 of 62 |
| 3.1 Mental effort | 12.0 | 6 of 72 |
| 3.2 Psychosocial and emotional effort | 14.4 | 11 of 72 |
| 3.3 Physical effort | 9.6 | 4 of 72 |
| 4.1 Environment | 16.8 | 11 of 72 |
| 4.2 Organisational environment | 7.2 | 2 of 72 |

The heavier the step, the more a disagreement costs: responsibility for people moves the most roles, organisational environment the fewest. The roles that a single level can move:

| Role | Grade | Points | To a break | Changes that move it | One level up on | One level down on |
|---|---:|---:|---:|---:|---|---|
| HR L2 | 3 | 438 | 3 | 13 of 27 | — | 1.1 1.2 1.3 1.4 1.5 2.1 2.2 2.3 3.1 3.2 3.3 4.1 4.2 |
| Operations L3 | 4 | 607 | 8 | 13 of 28 | 1.1 1.2 1.3 1.4 1.5 2.1 2.2 2.3 2.4 3.1 3.2 3.3 4.1 | — |
| Finance L1 | 1 | 336 | 9 | 13 of 27 | 1.1 1.2 1.3 1.4 1.5 2.1 2.2 2.3 2.4 3.1 3.2 3.3 4.1 | — |
| Customer Service L1 | 3 | 437 | 2 | 12 of 26 | — | 1.1 1.2 1.3 1.4 1.5 2.2 2.3 3.1 3.2 3.3 4.1 4.2 |
| Tech L1 | 1 | 335 | 10 | 12 of 26 | 1.1 1.2 1.3 1.4 1.5 2.1 2.2 2.3 2.4 3.1 3.2 4.1 | — |
| HR L1 | 1 | 334 | 11 | 12 of 27 | 1.1 1.2 1.3 1.4 1.5 2.1 2.2 2.3 2.4 3.1 3.2 4.1 | — |
| Finance L3 | 4 | 538 | 13 | 11 of 28 | — | 1.1 1.2 1.3 1.4 1.5 2.1 2.2 2.3 2.4 3.2 4.1 |
| Customer Service L5 | 6 | 719 | 14 | 11 of 28 | — | 1.1 1.2 1.3 1.4 1.5 2.1 2.2 2.3 2.4 3.2 4.1 |
| Tech L5 | 6 | 719 | 14 | 11 of 28 | — | 1.1 1.2 1.3 1.4 1.5 2.1 2.2 2.3 2.4 3.2 4.1 |
| Sales L5 | 6 | 719 | 14 | 11 of 28 | — | 1.1 1.2 1.3 1.4 1.5 2.1 2.2 2.3 2.4 3.2 4.1 |
| HR L5 | 6 | 719 | 14 | 11 of 28 | — | 1.1 1.2 1.3 1.4 1.5 2.1 2.2 2.3 2.4 3.2 4.1 |
| Customer Service L2 | 3 | 508 | 17 | 6 of 26 | 1.1 1.2 1.3 2.1 2.3 2.4 | — |
| Tech L3 | 4 | 544 | 19 | 5 of 28 | — | 1.2 1.3 2.1 2.3 2.4 |
| Sales L1 | 1 | 326 | 19 | 5 of 26 | 1.2 1.3 2.1 2.3 2.4 | — |
| Sales L2 | 2 | 416 | 19 | 5 of 27 | 1.2 1.3 2.1 2.3 2.4 | — |
| Sales L3 | 4 | 547 | 22 | 1 of 27 | — | 2.1 |
| Tech L2 | 2 | 413 | 22 | 1 of 26 | 2.1 | — |
| Sales L4 | 5 | 638 | 23 | 1 of 27 | — | 2.1 |
| Customer Service L3 | 5 | 638 | 23 | 1 of 27 | — | 2.1 |
| HR L4 | 5 | 679 | 26 | 1 of 27 | 2.1 | — |
| Customer Service L4 | 5 | 679 | 26 | 1 of 27 | 2.1 | — |
| Finance L2 | 2 | 407 | 28 | 1 of 27 | 2.1 | — |

Two kinds of role lead the list. Those within 12 points of a break move with a level on almost any subfactor. And 4 of the six L5 managers score exactly the same, 14 points over a break, so one level less on most subfactors takes them down together. For the rest, the argument that matters is the level of responsibility for people. That is where the committee's time goes.

## 7. What a committee does next

1. **Agree the plan before the roles**: subfactors, top levels, points and factor weights, with workers' representatives in the room. In Italy, start from the collective agreement's levels, which D.lgs. 96/2026 presumes compliant, and use this plan to test them.
2. **Review the levelling guide and every adjustment**, not the 504 levels: 84 base levels and 33 adjustments carry every decision.
3. **Score first the 22 roles of section 6**, the 6 on an edge before the others, each member alone from the profile, then agree; then the rest. The [committee tool](https://d0m3n1c0x.github.io/job-architecture-and-levelling/tool/) prepares the sheets, shows the differences and writes the minutes.
4. **Rerun the bias tests** on the agreed levels, and record why any result stands.
5. **Hand the grades to pay**: [equal-value-pay-ranges](https://github.com/D0M3N1C0X/equal-value-pay-ranges) prices one range per grade and country; it reads one row per role with its points.

## Method and limits

- **The levels are a dry run**, written by one analyst from synthetic profiles. A real evaluation is a committee's: members score alone, then agree, with workers' representatives involved.
- **The plan is the default of the guidelines' Tool 5**: 1,200 points, the factor weights and each subfactor's share, read from the Excel file itself. The guidelines call those defaults illustrative; a committee adapts them for an objective, gender-neutral reason, and writes the reason down.
- **The level descriptions are the guidelines' own** (EC and EIGE, 2026, CC BY 4.0): the headline and description of every level of the factor and subfactor plan, unchanged; the Italian in the role leveller is this repository's translation. [docs/verification.md](../docs/verification.md) records each source.
- **Gender dominance is computed on the holders of a role on one day.** Small roles (Head of HR has one holder) swing on one person.
- **Profiles are short.** A real one is a page, written with the job holder and the manager, and evaluated for the job, not the person in it.

Full method in [docs/method.md](../docs/method.md).
