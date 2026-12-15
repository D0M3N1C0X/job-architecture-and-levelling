"""The one-page brief is built from the model's figures, and its PDF from the current HTML."""
import hashlib
from pathlib import Path

import build_brief

ROOT = Path(__file__).resolve().parent.parent


def test_brief_is_current(out, monkeypatch, tmp_path):
    monkeypatch.setattr(build_brief, "OUT", tmp_path / "brief.html")
    assert build_brief.build(out) == (ROOT / "deliverables" / "brief.html").read_text(encoding="utf-8")


def test_pdf_was_rendered_from_this_brief():
    recorded = (ROOT / "deliverables" / "brief.pdf.sha256").read_text(encoding="utf-8").split()[0]
    assert recorded == hashlib.sha256((ROOT / "deliverables" / "brief.html").read_bytes()).hexdigest(), \
        "brief.html changed: run tools/render_brief.py to render the PDF again"
