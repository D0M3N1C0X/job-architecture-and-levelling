# Changelog

What changed and why, newest first. Figures quoted are the ones the pipeline produced at the time.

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
