# Verification register

Every external fact this repository relies on, where it comes from, and whether it was checked in this
version. Status: **checked** (read at the source), **carried** (taken from another repository of the
portfolio, which records its own source), **convention** (a choice the sources leave open, stated as such).

| Fact | Used for | Source | Status |
|---|---|---|---|
| The guidelines' standard pathway uses four factors and 14 subfactors, with these names | `data/subfactors.csv` | EIGE toolkit, [Step 1](https://eige.europa.eu/gender-mainstreaming/toolkits/gender-neutral-job-evaluation/large-organisations/act/step-1-understand-point-factor-method-and-factor-and-subfactor-plan) and the [factor and subfactor plan](https://eige.europa.eu/sites/default/files/documents/factor-and-subfactor-plan_0.pdf) | checked, December 2026 |
| Subfactors are levelled 0 to 5, knowledge 0 to 8 on the European Qualifications Framework | top levels, `data/levels.csv` | factor and subfactor plan | checked, December 2026 |
| The headline and description of every level of every subfactor | `data/levels.csv`, report section 1, role leveller | factor and subfactor plan, copied under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (EC and EIGE, 2026). Changes: each text split into its first sentence (the headline) and the rest, lines joined across page breaks, two words hyphenated at a line end rejoined (well-being, forward-thinking), the EQF level added to the knowledge headlines. The Italian in `data/it.json` is this repository's translation: no official Italian version of the plan was found | checked, December 2026 |
| Default plan of 1,200 points, factor weights 40 / 35 / 15 / 10, and each subfactor's share (knowledge and people 12%; interpersonal, problem-solving, information and financial 8%; goods and environment 7%; planning, physical skills and psychosocial effort 6%; mental effort 5%; physical effort 4%; organisational environment 3%) | `TOTAL_POINTS`, `FACTOR_WEIGHTS`, `data/subfactors.csv` | guidelines' Tool 5, [supporting Excel](https://eige.europa.eu/sites/default/files/documents/tool-5-supporting-excel-standard-approach_0.xlsx), sheet "4. Factor and subfactor plan"; EIGE's [webinar Q&A](https://eige.europa.eu/sites/default/files/documents/webinar-questions-and-answers.pdf) (Q14, Q15) says these defaults are illustrative, not prescribed | checked, December 2026 |
| Points per level are the subfactor's points divided by its top level, times the level | `model.py` step 2, workbook | Tool 5, sheet "4. Factor and subfactor plan" | checked, December 2026 |
| Default grouping: ten groups of 10% of the scale from zero, group 1 for jobs scoring 0 to 120 | `EIGE_GROUP`, report section 2, workbook Roles sheet | Tool 5, sheet "8. Job grouping" | checked, December 2026 |
| A role is women-dominated at 60% or more women, men-dominated at 40% or less | `DOMINATED` | Tool 5, sheet "3. Gender representation" | checked, December 2026 |
| Committee members score alone from the job profile, then agree; similar scores are jobs of equal value in one grade | report sections 6 and 7, method | EIGE toolkit, [Step 2](https://eige.europa.eu/gender-mainstreaming/toolkits/gender-neutral-job-evaluation/large-organisations/act/step-2-score-each-job-profile) and [Step 3](https://eige.europa.eu/gender-mainstreaming/toolkits/gender-neutral-job-evaluation/large-organisations/act/step-3-group-jobs-equal-value) | checked, December 2026 |
| Italy presumes the collective agreement's levels compliant | report section 7, method | D.lgs. 96/2026, art. 4, as recorded in pay-transparency-readiness-kit | carried |
| Grade bands 90 points wide, started where the fewest roles sit within 12 points of a break | `GRADE_WIDTH`, `GRADE_FROM`, `BOUNDARY` | this repository; Tool 5 leaves the grouping to its users | convention |
| Subfactor definitions | `data/subfactors.csv` | this repository's one-line summaries of the plan's definitions, not its wording | convention |

The EIGE files were downloaded on 16 December 2026 from eige.europa.eu and read with `openpyxl` (the Excel) and `pdftotext` (the plan);
they are not stored in this repository. If EIGE publishes a new version, compare sheet 4 with
`data/subfactors.csv` and the plan's level texts with `data/levels.csv`, rerun `python src/run_all.py`, and
update the dates above.
