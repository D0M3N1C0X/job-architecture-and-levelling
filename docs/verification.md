# Verification register

Every external fact this repository relies on, where it comes from, and whether it was checked in this
version. Status: **checked** (read at the source), **carried** (taken from another repository of the
portfolio, which records its own source), **open** (not yet checked; the model treats it as an assumption).

| Fact | Used for | Source | Status |
|---|---|---|---|
| The guidelines' standard pathway uses four factors and 14 subfactors, with these names | `data/subfactors.csv` | EIGE toolkit, [Step 1](https://eige.europa.eu/gender-mainstreaming/toolkits/gender-neutral-job-evaluation/large-organisations/act/step-1-understand-point-factor-method-and-factor-and-subfactor-plan) and the [factor and subfactor plan](https://eige.europa.eu/sites/default/files/documents/factor-and-subfactor-plan_0.pdf) | checked, December 2026 |
| Subfactors are levelled 0 to 5, knowledge 0 to 8 on the European Qualifications Framework | top levels, `data/levels.csv` | factor and subfactor plan | checked, December 2026 |
| Committee members score alone from the job profile, then agree; similar scores are jobs of equal value in one grade | report section 6, method | EIGE toolkit, [Step 2](https://eige.europa.eu/gender-mainstreaming/toolkits/gender-neutral-job-evaluation/large-organisations/act/step-2-score-each-job-profile) and [Step 3](https://eige.europa.eu/gender-mainstreaming/toolkits/gender-neutral-job-evaluation/large-organisations/act/step-3-group-jobs-equal-value) | checked, December 2026 |
| Illustrative factor weights 40 / 35 / 15 / 10 | `FACTOR_WEIGHTS` | guidelines, Table 5, as recorded in pay-transparency-readiness-kit (`docs/job-evaluation-eige.md`) | carried |
| The default split of each factor across its subfactors | `data/subfactors.csv` base points | guidelines' Tool 5, [supporting Excel](https://eige.europa.eu/sites/default/files/documents/tool-5-supporting-excel-standard-approach_0.xlsx) | **open**: the Excel could not be read from here. EIGE's [webinar Q&A](https://eige.europa.eu/sites/default/files/documents/webinar-questions-and-answers.pdf) (Q14, Q15) says the plan's points and weights are illustrative, not prescribed, and gives no subfactor split; the split here is the repository's own |
| Level descriptors | `data/levels.csv` | written for this repository on the plan's pattern (minimal at 1, full or constant at 5); not the guidelines' wording | own wording |
| Italy presumes the collective agreement's levels compliant | report section 6, method | D.lgs. 96/2026, art. 4, as recorded in pay-transparency-readiness-kit | carried |
| 60% as the threshold for a gender-dominated role | `DOMINATED` | a convention in occupational-segregation studies | assumption |

When the open item is checked, replace the base points in `data/subfactors.csv`, rerun
`python src/run_all.py`, and update this row.
