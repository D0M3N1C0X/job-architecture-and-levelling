# Security

**job-architecture-and-levelling** is a portfolio project: a job architecture for a **synthetic** employer, built on
the EU guidelines on gender-neutral job evaluation, with a report, a workbook of live formulas and a role leveller
that runs in the browser. It holds no real personal data and runs no service.

## Reporting a problem

Please report it privately, not as a public issue:
**[Report a vulnerability](https://github.com/D0M3N1C0X/job-architecture-and-levelling/security/advisories/new)**
(the *Security* tab). Say what you ran and what happened. It is maintained by one person: expect an answer within a
week.

## What it is built to withstand

- **The role leveller runs in the page.** Its data is inlined in one HTML file; it loads nothing else and sends
  nothing anywhere.
- **The pipeline reads only its own files** in `data/`, including the copy of the shared organisation pinned by
  checksum. It makes no network requests.
- **Dependencies are pinned** and every output is rebuilt and compared in CI, so a changed package shows up as a
  changed file. CodeQL scans the Python, the JavaScript and the workflows on every change; Dependabot raises
  security fixes.

## What it does not try to do

- It is not a job evaluation of any real organisation: the levels are one analyst's dry run, the input a committee
  starts from.
- It is not legal or pay advice.
