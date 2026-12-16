# From role description to grade

**Scope:** the 36 roles of the synthetic organisation in [hr-people-analytics](https://github.com/D0M3N1C0X/hr-people-analytics), six families by six levels, held by 3,443 people on 30 June 2026
**Method:** the standard point-factor pathway of the EU-wide guidelines on gender-neutral job evaluation (EC and EIGE, March 2026): 14 subfactors, a 1,000-point plan weighted 40/35/15/10
**Data:** role profiles written for this exercise; holders from hr-people-analytics; the comparison is the four-factor evaluation of [pay-transparency-readiness-kit](https://github.com/D0M3N1C0X/pay-transparency-readiness-kit). The levels are a dry run by one analyst, the input a committee would start from, not its result

> The Pay Transparency Directive asks employers to compare work of equal value on objective, gender-neutral criteria that include skills, effort, responsibility and working conditions (Article 4), and to make the criteria for pay and progression accessible (Article 6). A job architecture is where those criteria become grades. Not legal advice.

## The answer

- **36 roles fall into 7 grades of equal value.** Each grade is 75 points wide; the bands start at 235 points, where they leave the fewest roles on an edge. Grades cut across job levels: at L1 and L2, Customer Service and Operations sit a grade above Tech, Sales and Finance, because their effort and working conditions score higher.
- **3 roles are too close to a break to call: HR L2 (1 point), Customer Service L3 (5 points) and Tech L2 (9 points).** One level on a 10-point subfactor would move each of them. They are the committee's first agenda item.
- **The detail confirms the kit and moves its edges.** The rank order agrees with the four-factor evaluation (Spearman 0.98); what changes is where interpersonal skills and emotional effort become visible. Customer Service Team Leader climbs 4 places; Operations Associate and Shift Team Leader slip 4.
- **Leave out communication and women-dominated roles lose most; leave out people management and men-dominated roles do.** Interpersonal and communication skills are 13.9% of the points of women-dominated roles against 10.3% of men-dominated ones. Responsibility for people is 11.8% against 3.9%, and dropping it moves 5 men-dominated roles down a grade.
- **The weights decide more than the levels.** With the kit's weights 6 roles change grade; with equal weights, 25 of 36. Agree them, and test them, before anyone looks at pay.

## 1. From description to levels

Every role has a profile: purpose, three accountabilities, family, level and track ([data/job_profiles.csv](../data/job_profiles.csv)). Levelling it takes two steps that a committee can check line by line:

1. **The levelling guide** gives each of the 14 subfactors a base level at each job level ([data/guide.csv](../data/guide.csv)). An L3 needs degree-level knowledge (EQF 6), solves non-routine problems (level 3) and shows others the work (people, level 1).
2. **Family adjustments** add levels where the guide misses what the work demands, each with a reason ([data/adjustments.csv](../data/adjustments.csv), 32 rows). Customer Service gets +2 on interpersonal skills and +2 on emotional effort for contacts with distressed and angry customers; Operations +3 on physical effort; HR +2 on responsibility for information for confidential employee data.

A level is never typed into a role. Changing one means changing the guide or an adjustment, so every decision is written down once, with its reason, and applies to every role it should.

For example, **Customer Service Advisor**: *Answers customers by phone, chat and email and resolves standard requests at first contact.*

| Subfactor | Guide | Level | Points | Why |
|---|---:|---:|---:|---|
| 1.1 Knowledge | 4 | 4 | 80 | guide |
| 1.2 Interpersonal and communication | 2 | 4 | 64 | explains, de-escalates and persuades customers all day |
| 1.3 Problem-solving | 1 | 1 | 16 | guide |
| 1.4 Planning and organisation | 1 | 1 | 10 | guide |
| 1.5 Physical skills | 1 | 2 | 12 | fast, accurate keyboard work across several systems during live contacts |
| 2.1 People | 0 | 0 | 0 | guide |
| 2.2 Goods and equipment | 1 | 1 | 10 | guide |
| 2.3 Information | 1 | 2 | 40 | handles customers' personal data |
| 2.4 Financial resources | 0 | 0 | 0 | guide |
| 3.1 Mental effort | 2 | 3 | 30 | back-to-back monitored contacts need constant attention |
| 3.2 Psychosocial and emotional effort | 1 | 3 | 30 | sustained emotional load: complaints, distressed and angry customers |
| 3.3 Physical effort | 1 | 1 | 10 | guide |
| 4.1 Environment | 1 | 2 | 20 | exposure to verbal abuse; calls monitored and scored |
| 4.2 Organisational environment | 1 | 3 | 30 | shift rota with evenings and weekends |

Total: **352 points, grade 2.** Any role can be levelled the same way in the [role leveller](https://d0m3n1c0x.github.io/job-architecture-and-levelling/tool/).

## 2. From points to grades

Points run from 264 to 756. Grades are equal-width bands of 75 points, 7.5% of the scale. Where they start is chosen by a rule, not by eye: the start, in steps of 5 from 200, that leaves the fewest roles within 10 points of a break. It is 235, so the breaks fall at 310, 385, 460, 535, 610 and 685.

![The job architecture](figures/01_architecture.svg)

| Grade | Roles | Headcount | Women | Near a break |
|---:|---:|---:|---:|---:|
| 7 | 6 | 79 | 30% | 0 |
| 6 | 6 | 247 | 34% | 0 |
| 5 | 6 | 447 | 38% | 0 |
| 4 | 6 | 757 | 48% | 1 |
| 3 | 3 | 634 | 55% | 1 |
| 2 | 5 | 851 | 57% | 1 |
| 1 | 4 | 428 | 56% | 0 |

Women are 56% of grade 1 and 30% of grade 7: the organisation's segregation is vertical, by level, more than by family. A job evaluation cannot fix that; it can make sure the jobs women hold are not scored down.

![Points by family and level](figures/02_points.svg)

## 3. Against the four-factor evaluation

The kit scored four factors from 1 to 5, one analyst, one rationale per role. Scoring 14 subfactors keeps its order (Spearman 0.98) but separates what the four factors folded together:

| Role | Kit rank | Rank here | Move | Women |
|---|---:|---:|---:|---:|
| Customer Service L4 | 17 | 13 | +4 | 48% |
| Sales L2 | 26 | 29 | −3 | 60% |
| Sales L3 | 20 | 23 | −3 | 43% |
| Operations L1 | 28 | 32 | −4 | 56% |
| Operations L4 | 13 | 17 | −4 | 36% |

- **Customer Service climbs** because interpersonal skills and psychosocial effort are scored on their own, not averaged into one effort score with the physical kind.
- **Operations slips** because physical effort is now one of three effort subfactors, and the guidelines' weights give effort 15% in all.
- **Managers converge**: all six L5 roles land within 20 points of one another, because people management, budgets and planning are the same subfactors whatever the family.

![Rank under four factors and under 14 subfactors](figures/04_rank_shift.svg)

## 4. Testing for bias

The guidelines ask for the plan to be tested on jobs held mostly by women and mostly by men. Here a role is women- or men-dominated when at least 60% of its holders are of one gender:

| Roles | Count | Headcount | Average points |
|---|---:|---:|---:|
| women-dominated | 4 | 530 | 396 |
| mixed | 17 | 2,230 | 456 |
| men-dominated | 15 | 683 | 632 |

Men-dominated roles score higher on average because most of them are senior. The useful test is not the average but what happens when a subfactor that the guidelines warn is often overlooked is left out, as a plan built from a traditional, industrial template would leave it:

![Leave one subfactor out](figures/03_leave_one_out.svg)

| Subfactor left out | Share lost, women-dom. | Share lost, men-dom. | Grade down, women-dom. | Grade down, men-dom. |
|---|---:|---:|---:|---:|
| 1.2 Interpersonal and communication | 13.9% | 10.3% | 1 | 1 |
| 1.5 Physical skills | 1.9% | 1.0% | 0 | 0 |
| 2.1 People | 3.9% | 11.8% | 0 | 5 |
| 3.2 Psychosocial and emotional effort | 5.4% | 4.3% | 1 | 0 |
| 3.3 Physical effort | 2.6% | 1.7% | 0 | 0 |
| 4.1 Environment | 3.1% | 1.7% | 0 | 0 |

Each test drops one subfactor and gives its points to the rest of its factor, so the factor weights hold. Communication and emotional effort weigh more in the roles women mostly hold; people management in the roles men mostly hold. A plan that keeps the second and drops the first would widen the gap it is meant to measure.

Within each job level, roles held mostly by women do not score lower: the correlation between women's share and points is +0.23 at L1, -0.19 at L2, +0.68 at L3, +0.55 at L4, +0.00 at L5 and +0.23 at L6. With six roles per level these are descriptions, not statistics.

## 5. Weights

The same levels under three factor weightings, with the grade bands unchanged:

| Weighting | Factor weights | Roles that change grade |
|---|---|---:|
| EU guidelines | Skills 40, Responsibility 35, Effort 15, Working conditions 10 | — |
| Kit (35/35/15/15) | Skills 35, Responsibility 35, Effort 15, Working conditions 15 | 6 |
| Equal (25 each) | Skills 25, Responsibility 25, Effort 25, Working conditions 25 | 25 |

Equal weights lift every role whose working conditions are hard and push down every role whose value is in skills and responsibility: a quarter of the points for conditions is more than any guideline suggests. The weights are a negotiated choice; the guidelines ask for it to be made openly, tested and written down, and changed only for an objective, gender-neutral reason.

## 6. What a committee does next

1. **Agree the plan before the roles**: subfactors, top levels, points and factor weights, with workers' representatives in the room. In Italy, start from the collective agreement's levels, which D.lgs. 96/2026 presumes compliant, and use this plan to test them.
2. **Review the levelling guide and every adjustment**, not the 504 levels: 84 base levels and 32 adjustments carry every decision.
3. **Score the 3 boundary roles first**, each member alone from the profile, then agree; then the rest.
4. **Rerun the bias tests** on the agreed levels, and record why any result stands.
5. **Hand the grades to pay**: [equal-value-pay-ranges](https://github.com/D0M3N1C0X/equal-value-pay-ranges) prices one range per grade and country; it reads one row per role with its points.

## Method and limits

- **The levels are a dry run**, written by one analyst from synthetic profiles. A real evaluation is a committee's: members score alone, then agree, with workers' representatives involved.
- **The split of each factor across its subfactors is this repository's own.** The guidelines' Excel tool carries a default split that could not be read for this version; [docs/verification.md](../docs/verification.md) records what was checked and what was not.
- **Gender dominance is computed on the holders of a role on one day.** Small roles (Head of HR has one holder) swing on one person.
- **Profiles are short.** A real one is a page, written with the job holder and the manager, and evaluated for the job, not the person in it.

Full method in [docs/method.md](../docs/method.md).
