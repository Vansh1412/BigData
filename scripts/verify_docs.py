import json
import pathlib
import re
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = ROOT / "public" / "downloads"
bundle = json.loads((ROOT / "scripts" / "_export" / "bundle.json").read_text("utf-8"))

# 1. Verify Practicals
pracs = bundle["PRACTICALS"]
assert len(pracs) == 7, f"Expected 7 practicals, got {len(pracs)}"
for p in pracs:
    for field in ("aim", "theory", "requiredSoftware", "prerequisites", "procedure", "commands", "expectedOutput", "outputInterpretation", "commonErrors", "vivaQuestions", "result"):
        assert p.get(field), f"Missing {field} in Practical {p['number']}"
print(f"PRACTICALS OK: {len(pracs)}/7 complete with all mandatory sections")

# 2. Verify Viva uniqueness & non-empty answers
seen = set()
for uid, qs in bundle["VIVA_BY_UNIT"].items():
    assert len(qs) == 50, f"{uid} has {len(qs)} questions"
    for q in qs:
        key = q["question"].strip().lower()
        assert key not in seen, f"Duplicate viva question: {q['question']}"
        assert len(q["answer"].strip()) >= 10, f"Short/empty answer: {q['id']}"
        seen.add(key)
print(f"VIVA OK: 6 units x 50 = {len(seen)} strictly unique answered Q&As")

# 3. Verify all PDFs (header, EOF, page count)
pdfs = sorted(BASE.rglob("*.pdf"))
print(f"\n--- VERIFYING {len(pdfs)} PDFs ---")
for p in pdfs:
    raw = p.read_bytes()
    assert raw[:5] == b"%PDF-", f"Bad PDF header in {p}"
    assert b"%%EOF" in raw[-128:], f"Missing %%EOF in {p}"
    pages = len(re.findall(rb"/Type\s*/Page(?!s)", raw))
    assert pages >= 1, f"Zero pages in {p}"
    print(f"  OK PDF: {p.relative_to(BASE)} | {pages} pages | {len(raw):,} bytes")

# 4. Verify all editable LaTeX .tex sources
texs = sorted(BASE.rglob("*.tex"))
print(f"\n--- VERIFYING {len(texs)} LaTeX (.tex) Sources ---")
for t in texs:
    txt = t.read_text("utf-8")
    assert "\\documentclass" in txt and "\\end{document}" in txt, f"Incomplete LaTeX: {t}"
    print(f"  OK TEX: {t.relative_to(BASE)} | {len(txt):,} chars")

# 5. Verify ZIP archives
zips = sorted(BASE.rglob("*.zip"))
print(f"\n--- VERIFYING {len(zips)} ZIP Archives ---")
for z in zips:
    with zipfile.ZipFile(z) as zf:
        assert zf.testzip() is None, f"Corrupt ZIP: {z}"
        print(f"  OK ZIP: {z.relative_to(BASE)} | {len(zf.namelist())} files | {z.stat().st_size:,} bytes")

print("\nALL DOCUMENT & DATA VERIFICATIONS PASSED!")
