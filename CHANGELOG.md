# Changelog

What changed and why, newest first. Figures quoted are the ones the pipeline produced at the time.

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
