# Changelog

What changed and why, newest first. Figures quoted are the ones the pipeline produced at the time.

## [Unreleased]

- **Files are read by the same code in every HR tool** ([design/](https://github.com/D0M3N1C0X/d0m3n1c0x.github.io/tree/main/design)): figures, dates, women and men, countries. CI
  checks that the copy here is the original.
- A CSV with a quotation mark never closed swallowed the rows after it; it is now refused, with the line. Empty shared texts in an Excel file shifted the ones after them.
- **Several people can now level the same roles.** The tool at `/tool/` was for one person; it is now a job evaluation
  committee's workspace, following Step 2 of the EU guidelines: roles, members and rules, a sheet for each member (a file, Excel
  or on the page), a map of where they differ, a meeting that asks a reason for every decision and shows no names, the
  grades of equal value once it is over, and the documents: minutes, a sheet per role, a note for staff, Excel, and a role and
  grade file for the pay gap tool. English and Italian; it works offline, and the working file is encrypted.
- **It asks whether somebody scores women's jobs lower**: each sheet against the average of the others, without names.
- `src/committee.py` is the reference for its arithmetic; `tests/js/check_committee.mjs` compares the browser with it on 61
  committees. End-to-end tests run the whole path in a browser in CI.
- **The roles can come from the staff list** kept on the device by another HR tool of the site, or on
  [its own page](https://d0m3n1c0x.github.io/staff/): titles, levels, departments and how many women and men, no person.
- The single-role leveller has moved to `/tool/one/`, with nothing taken away.

- **The role leveller reads files as Excel saves them**: a CSV in Excel's own encoding kept its accents broken, and a
  tab-separated file or a title above the columns was not understood. `tests/js/check_table.mjs` checks each in CI. An empty file
  now says so instead of showing nothing.
- The README's file map points to `web/`, where the role leveller lives, not to `site/`.

## [1.0.0] - 2026-12-21

The first tagged release. It gathers everything below.

- **On a phone**: the report was wider than the screen and scrolled sideways; now only its tables and charts do.
- **For contributors and first-time readers**: a status line in the README that says how far the project has been
  tested, [CONTRIBUTING.md](CONTRIBUTING.md), issue forms and a pull request template.
- **Lint in CI**, with the rules the rest of the portfolio uses, and the current versions of the GitHub actions.

## December 2026: the guidelines' own plan

The four assumptions the first version marked as its own are now checked at the source or tested.

- **The point plan is Tool 5's default**, read from the guidelines' supporting Excel: 1,200 points (was 1,000),
  the same 40/35/15/10 factor weights, and each subfactor's default share (knowledge and people 144 points each,
  organisational environment 36). The split inside each factor was this repository's own before.
- **Every level is described in the guidelines' words** (`data/levels.csv`, CC BY 4.0): a headline and a
  description for each of the 87 levels, in the report, the workbook (new Levels sheet) and the role leveller,
  which shows the description under each choice. The Italian is this repository's translation.
- **Three adjustments corrected** against those descriptions: Customer Service environment to level 3 (verbal
  abuse at least monthly), a level of physical effort for Customer Service (repetitive keyboard and headset work),
  Finance responsibility for financial resources from L1 (processing invoices). 33 adjustments, was 32.
- **The 60% rule for a gender-dominated role is Tool 5's own** (sheet 3), no longer only a convention.
- **One level either way**: every single one-level change a second evaluator could make (958) is rerun with the
  bands fixed. 158 move a grade; 22 of the 36 roles can be moved by one, 14 cannot; responsibility for people moves
  the most. New report section 6 and Robustness sheet; the committee's agenda now starts from these roles.
- **Tool 5's default grouping** (ten groups of 120 points) is reported next to the grades: 6 groups used, 10 roles
  within 12 points of a break against 6 with the rule-placed bands.
- Bands are 90 points wide (7.5% of the new scale) and start at 255; the edge is 12 points (one level of mental
  effort). 36 roles still fall into 7 grades; 6 are on an edge (was 3 within 10 points). With the kit's weights 9
  roles change grade (was 6), with equal weights 24 (was 25). Spearman with the kit stays 0.98.
- The workbook reconciles 2,486 figures with pandas (was 1,290). Brief, covers and tool screenshot redone.

## December 2026: the leveller grades a whole file

- **The role leveller moved to `web/`, published at `/tool/`**, in the portfolio's shared design (light and dark,
  44px targets, the same look as the other tools) and in English and Italian: every subfactor, level descriptor and
  role has its Italian text in `data/it.json`, and a test fails if one is missing.
- **Grade a file of roles**: load an Excel or CSV file with a level on each subfactor and get the job architecture
  matrix, every role's points, grade and distance to a break, the grade under the kit's and equal weights, and an
  Excel download. Columns are matched by code, English or Italian name; unreadable rows are reported, never dropped.
- **Under another weighting** for a single role too, and a bar on phones that keeps points and grade in sight.
- **The browser's arithmetic is proved against the model**: `src/tool_reference.py` writes the 36 roles and 302
  other level profiles (seed 2026) with every weighting; `tests/js/check_engine.mjs` recomputes them with
  `web/engine.js` in CI (9,635 values).
- `site/level.html` now redirects to `/tool/`, so links already shared keep working.

## December 2026: ready to publish

- **One-page brief** (`deliverables/brief.pdf`) for the head of reward, built from the report's own figures: the
  grades, the three roles within 10 points of a break, the bias tests, the weights, four decisions. A test checks the
  PDF was rendered from the current HTML.
- **Repository**: security policy, CodeQL on the Python, the JavaScript and the workflows, Dependabot for actions
  and security fixes, a read-only token in CI. The Pages workflow builds and deploys in separate jobs and publishes
  the brief.

## December 2026: first version

- 36 roles of the shared synthetic organisation levelled on the 14 subfactors of the EU guidelines (EC and EIGE,
  March 2026) through a levelling guide and 32 family adjustments, each with its reason.
- A 1,000-point plan weighted 40/35/15/10; 7 grades of 75 points placed where the fewest roles sit near a break.
- Bias tests (each overlooked subfactor left out in turn), weight sensitivity, comparison with the readiness kit's
  four-factor evaluation (Spearman 0.98).
- Workbook of live formulas reconciled with pandas, recalculated by LibreOffice in CI; the role leveller.
