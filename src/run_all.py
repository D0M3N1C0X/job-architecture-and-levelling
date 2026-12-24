"""
The whole model in one command:

    python src/run_all.py

profiles, guide and adjustments -> levels -> points -> grades and bias tests -> Excel model -> report and
figures -> browser tools. Deterministic: the same inputs give the same outputs.
"""
import time

import build_brief
import build_committee
import build_report
import build_site
import build_workbook
import model
import report_html
import tool_reference


def main() -> None:
    start = time.perf_counter()
    out = model.run()
    m = build_workbook.build(out)
    print(f"workbook -> deliverables/job_architecture.xlsx ({len(m.checks)} reconciliation checks)")
    build_report.write(out)
    report_html.build()
    print("report -> reports/report.md, reports/index.html, reports/figures/")
    build_brief.build(out)
    print("brief -> deliverables/brief.html")
    build_site.write_site(out)
    print("leveller -> web/data.json, web/sample_roles.csv")
    build_committee.write(out)
    print("committee -> web/sample_case.json, tests/fixtures/committee_vectors.json")
    tool_reference.write(out)
    print("browser check -> tests/fixtures/js_vectors.json")
    print(f"done in {time.perf_counter() - start:.1f}s")


if __name__ == "__main__":
    main()
