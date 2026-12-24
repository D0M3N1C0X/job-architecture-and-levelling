# Data

| File | Made by | What it is |
|---|---|---|
| `job_profiles.csv` | written for this repository | One profile per role: title, track, purpose and three accountabilities. Synthetic, for the 36 roles of the organisation. |
| `subfactors.csv` | the EU guidelines' Tool 5 default plan; definitions summarised for this repository | The 14 subfactors in four factors, the top level of each and its points: the default share of the 1,200-point plan. |
| `levels.csv` | the EU guidelines' factor and subfactor plan (EC and EIGE, 2026, CC BY 4.0) | The headline (`descriptor`) and description of every level of every subfactor, in the guidelines' words: what the tool and the committee choose from. Changes of form are listed in [docs/verification.md](../docs/verification.md). |
| `it.json` | translated for this repository | The Italian of every factor, family, subfactor, level headline and description, role title and purpose, for the role leveller. There is no official Italian version of the plan; a test fails if a text is missing. |
| `guide.csv` | written for this repository | The levelling guide: the base level of each subfactor at each job level, L1 to L6. |
| `adjustments.csv` | written for this repository | Family adjustments to the guide: family, first and last job level, subfactor, levels added, and the reason. |
| `committee_sample.json` | invented for this repository | The example of the committee tool: five members, how each one leans, the reasons they give, what they decided and what they left open. `src/build_committee.py` turns it into their 36 sheets each, with a fixed seed. No committee has scored these roles. |
| `source/employees.csv` | copied from [hr-people-analytics](https://github.com/D0M3N1C0X/hr-people-analytics) at commit `201495b` | The synthetic 4,000-employee organisation; only role and gender are read, for who holds each role on 30 June 2026. SHA-256 `3727232…7da79c`, pinned in `src/config.py` and checked on every build. |
| `source/kit_job_evaluation.csv` | copied from [pay-transparency-readiness-kit](https://github.com/D0M3N1C0X/pay-transparency-readiness-kit) at commit `e0c7bef` | The kit's four-factor scores with their rationale, for comparison. SHA-256 `7c4b4ee…628b0`, pinned. |

Everything here is synthetic: no real person or employer is in this repository. The levels are a dry run by
one analyst, not a committee's agreed evaluation.

## Changing the evaluation

A level is never typed into a role. To change one, change the line that produces it:

- the **guide**, when the change applies to every family at that job level;
- an **adjustment**, when it applies to one family, with its reason in plain words.

Then run `python src/run_all.py`. The Excel model works the same way: its Guide and Adjustments sheets are
inputs, and it has twenty empty adjustment rows for the committee's own.
