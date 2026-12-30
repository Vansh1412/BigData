import json
import os
import zipfile
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import (
    HRFlowable,
    KeepTogether,
    PageBreak,
    Paragraph,
    Preformatted,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

ROOT = Path(__file__).resolve().parent.parent
BUNDLE_PATH = ROOT / "scripts" / "_export" / "bundle.json"
OUT_BASE = ROOT / "public" / "downloads"
OUT_VIVA = OUT_BASE / "viva"
OUT_PYQ = OUT_BASE / "pyq"
OUT_SHEETS = OUT_BASE / "sheets"
OUT_CODE = OUT_BASE / "code"

for d in (OUT_VIVA, OUT_PYQ, OUT_SHEETS, OUT_CODE):
    d.mkdir(parents=True, exist_ok=True)

SAGE_DARK = colors.HexColor("#29352F")
SAGE_ACCENT = colors.HexColor("#4F6852")
SAGE_LIGHT = colors.HexColor("#E6ECE4")
IVORY_BG = colors.HexColor("#F4F4EE")
BORDER = colors.HexColor("#CFD7CC")
MUTED = colors.HexColor("#68736B")
TERRA = colors.HexColor("#845240")


def make_styles():
    base = getSampleStyleSheet()
    return {
        "kicker": ParagraphStyle(
            "Kicker", parent=base["Normal"], fontName="Helvetica-Bold",
            fontSize=8.5, textColor=SAGE_ACCENT, spaceAfter=4, leading=11
        ),
        "title": ParagraphStyle(
            "Title", parent=base["Heading1"], fontName="Times-Bold",
            fontSize=20, textColor=SAGE_DARK, spaceAfter=6, leading=24
        ),
        "subtitle": ParagraphStyle(
            "Subtitle", parent=base["Normal"], fontName="Helvetica",
            fontSize=10, textColor=MUTED, spaceAfter=10, leading=14
        ),
        "h2": ParagraphStyle(
            "H2", parent=base["Heading2"], fontName="Times-Bold",
            fontSize=13.5, textColor=SAGE_ACCENT, spaceBefore=12, spaceAfter=5, leading=17
        ),
        "h3": ParagraphStyle(
            "H3", parent=base["Heading3"], fontName="Helvetica-Bold",
            fontSize=10.5, textColor=SAGE_DARK, spaceBefore=8, spaceAfter=3, leading=14
        ),
        "q": ParagraphStyle(
            "Q", parent=base["Normal"], fontName="Helvetica-Bold",
            fontSize=9.6, textColor=SAGE_DARK, spaceBefore=5, spaceAfter=2, leading=13.2
        ),
        "a": ParagraphStyle(
            "A", parent=base["Normal"], fontName="Times-Roman",
            fontSize=9.6, textColor=colors.HexColor("#222C27"), leftIndent=12, spaceAfter=5, leading=13.5
        ),
        "body": ParagraphStyle(
            "Body", parent=base["Normal"], fontName="Times-Roman",
            fontSize=9.6, textColor=colors.HexColor("#222C27"), spaceAfter=4, leading=13.5
        ),
        "note": ParagraphStyle(
            "Note", parent=base["Normal"], fontName="Helvetica-Oblique",
            fontSize=8.8, textColor=TERRA, spaceBefore=2, spaceAfter=4, leading=12
        ),
        "code": ParagraphStyle(
            "Code", parent=base["Code"], fontName="Courier",
            fontSize=7.4, textColor=SAGE_DARK, backColor=IVORY_BG,
            borderColor=BORDER, borderWidth=0.6, borderPadding=6,
            leading=9.8, spaceBefore=4, spaceAfter=6
        ),
    }


def make_header_footer(title_text):
    def _draw(canvas, doc):
        canvas.saveState()
        w, h = A4
        # Running header
        canvas.setFont("Helvetica", 7.8)
        canvas.setFillColor(MUTED)
        canvas.drawString(1.8 * cm, h - 1.25 * cm, "INT312 — Big Data Fundamentals (Academic Session 2026–27)")
        canvas.drawRightString(w - 1.8 * cm, h - 1.25 * cm, title_text[:48])
        canvas.setStrokeColor(BORDER)
        canvas.setLineWidth(0.6)
        canvas.line(1.8 * cm, h - 1.42 * cm, w - 1.8 * cm, h - 1.42 * cm)
        # Footer
        canvas.line(1.8 * cm, 1.45 * cm, w - 1.8 * cm, 1.45 * cm)
        canvas.drawString(1.8 * cm, 1.0 * cm, "INT312 Learning Hub — Academic Study Companion")
        canvas.drawRightString(w - 1.8 * cm, 1.0 * cm, f"Page {doc.page}")
        canvas.restoreState()
    return _draw


def clean_inline(text: str) -> str:
    return escape(str(text)).replace("`", "")


def tex_escape(s: str) -> str:
    repl = {
        "\\": r"\textbackslash{}",
        "&": r"\&",
        "%": r"\%",
        "$": r"\$",
        "#": r"\#",
        "_": r"\_",
        "{": r"\{",
        "}": r"\}",
        "~": r"\textasciitilde{}",
        "^": r"\textasciicircum{}",
    }
    for k, v in repl.items():
        s = s.replace(k, v)
    return s


def build_pdf(filepath: Path, running_title: str, story):
    doc = SimpleDocTemplate(
        str(filepath),
        pagesize=A4,
        leftMargin=1.8 * cm,
        rightMargin=1.8 * cm,
        topMargin=2.0 * cm,
        bottomMargin=1.9 * cm,
        title=running_title,
        author="INT312 Big Data Fundamentals Learning Hub",
    )
    hf = make_header_footer(running_title)
    doc.build(story, onFirstPage=hf, onLaterPages=hf)


def add_title_banner(story, st, kicker, title, subtitle):
    story.append(Paragraph(escape(kicker), st["kicker"]))
    story.append(Paragraph(escape(title), st["title"]))
    story.append(Paragraph(escape(subtitle), st["subtitle"]))
    story.append(HRFlowable(width="100%", thickness=1.2, color=SAGE_ACCENT, spaceAfter=10))


def generate_viva_unit(unit_meta, questions, st):
    roman = unit_meta["roman"]
    title = f"Unit {roman}: {unit_meta['title']} — Viva Question Bank"
    pdf_path = OUT_VIVA / f"INT312_Unit_{roman}_Viva.pdf"
    tex_path = OUT_VIVA / f"INT312_Unit_{roman}_Viva.tex"

    story = []
    add_title_banner(
        story, st,
        "INT312  |  ACADEMIC SESSION 2026–27  |  OFFICIAL VIVA BANK",
        f"Unit {roman}: {unit_meta['title']}",
        f"{len(questions)} unique question–answer pairs categorized from Basic to Advanced."
    )

    cats = {}
    for q in questions:
        cats.setdefault(q["category"], []).append(q)

    for cat, items in cats.items():
        story.append(Paragraph(escape(f"{cat} ({len(items)} Questions)"), st["h2"]))
        for q in items:
            block = [
                Paragraph(f"Q{q['number']}. {clean_inline(q['question'])}", st["q"]),
                Paragraph(f"<b>Answer:</b> {clean_inline(q['answer'])}", st["a"]),
            ]
            story.append(KeepTogether(block))

    build_pdf(pdf_path, title, story)

    # Matching editable LaTeX source
    tex_lines = [
        r"\documentclass[11pt,a4paper]{article}",
        r"\usepackage[margin=1.9cm]{geometry}",
        r"\usepackage{xcolor,fancyhdr,enumitem,titlesec}",
        r"\definecolor{sage}{HTML}{4F6852}",
        r"\pagestyle{fancy}",
        r"\fancyhf{}",
        rf"\lhead{{INT312 — Big Data Fundamentals (2026–27)}}",
        rf"\rhead{{Unit {roman} Viva Bank}}",
        r"\cfoot{Page \thepage}",
        r"\begin{document}",
        rf"\section*{{\color{{sage}}INT312 — Unit {roman}: {tex_escape(unit_meta['title'])}}}",
        rf"\textbf{{Total Unique Questions:}} {len(questions)}\\[6pt]",
    ]
    for cat, items in cats.items():
        tex_lines.append(rf"\subsection*{{{tex_escape(cat)}}}")
        for q in items:
            tex_lines.append(
                rf"\noindent\textbf{{Q{q['number']}. {tex_escape(q['question'])}}}\\ "
                rf"\textbf{{Answer:}} {tex_escape(q['answer'])}\\[5pt]"
            )
    tex_lines.append(r"\end{document}")
    tex_path.write_text("\n".join(tex_lines), encoding="utf-8")
    return pdf_path, tex_path


def generate_combined_viva(bundle, st):
    pdf_path = OUT_VIVA / "INT312_Complete_Viva_Bank.pdf"
    story = []
    add_title_banner(
        story, st,
        "INT312  |  ACADEMIC SESSION 2026–27  |  COMPLETE EDITION",
        "Complete Unit-Wise Viva Question Bank (300 Q&As)",
        "Units I through VI — 50 unique question–answer pairs per unit."
    )
    for idx, meta in enumerate(bundle["UNIT_METAS"]):
        if idx > 0:
            story.append(PageBreak())
        qs = bundle["VIVA_BY_UNIT"][meta["id"]]
        story.append(Paragraph(escape(f"UNIT {meta['roman']}: {meta['title']} ({len(qs)} Questions)"), st["h2"]))
        story.append(HRFlowable(width="100%", thickness=0.6, color=BORDER, spaceAfter=6))
        for q in qs:
            story.append(KeepTogether([
                Paragraph(f"Q{q['number']}. [{escape(q['category'])}] {clean_inline(q['question'])}", st["q"]),
                Paragraph(f"<b>Answer:</b> {clean_inline(q['answer'])}", st["a"]),
            ]))
    build_pdf(pdf_path, "INT312 Complete Viva Bank", story)
    return pdf_path


def add_pyq_section(story, st, q):
    hdr = f"{q['paperSet']} — {q['questionNumber']}: {q['title']}"
    story.append(Paragraph(escape(hdr), st["h2"]))
    if q.get("isSupplementary"):
        story.append(Paragraph(
            escape("NOTE: PYQ-ONLY SUPPLEMENTARY MATERIAL — Apache Pig is NOT part of the official six-unit INT312 syllabus."),
            st["note"]
        ))
    story.append(Paragraph(f"<b>Original Question:</b> {clean_inline(q['originalQuestion'])}", st["body"]))
    for sp in q.get("subparts", []):
        story.append(Paragraph(f"&nbsp;&nbsp;&nbsp;{clean_inline(sp)}", st["body"]))
    if q.get("inputDataset"):
        story.append(Paragraph(f"<b>Dataset ({escape(q['inputDataset']['label'])}):</b>", st["h3"]))
        story.append(Preformatted(q["inputDataset"]["content"], st["code"]))
    story.append(Paragraph("<b>Solution Steps:</b>", st["h3"]))
    for i, s in enumerate(q.get("solutionSteps", []), 1):
        story.append(Paragraph(f"{i}. {clean_inline(s)}", st["body"]))
    for cb in q.get("codeBlocks", []):
        story.append(Paragraph(f"<b>Code / Commands ({escape(cb.get('filename', cb['language']))}):</b>", st["h3"]))
        story.append(Preformatted(cb["code"], st["code"]))
        # Also save standalone code file into public/downloads/code
        if cb.get("filename"):
            (OUT_CODE / cb["filename"]).write_text(cb["code"], encoding="utf-8")
    if q.get("expectedOutput"):
        story.append(Paragraph("<b>Expected Output (Illustrative / Simulated):</b>", st["h3"]))
        story.append(Preformatted(q["expectedOutput"], st["code"]))
    if q.get("commonMistakes"):
        story.append(Paragraph("<b>Common Mistakes:</b> " + "; ".join(clean_inline(m) for m in q["commonMistakes"]), st["note"]))
    story.append(HRFlowable(width="100%", thickness=0.5, color=BORDER, spaceBefore=6, spaceAfter=6))


def generate_pyq_pdf_and_tex(name, title, subtitle, questions, st, write_tex=True):
    pdf_path = OUT_PYQ / f"{name}.pdf"
    story = []
    add_title_banner(story, st, "INT312  |  PYQ SOLUTIONS  |  EXAM YEARS/MARKS NOT VISIBLE", title, subtitle)
    for q in questions:
        add_pyq_section(story, st, q)
    build_pdf(pdf_path, title, story)

    if write_tex:
        tex_path = OUT_PYQ / f"{name}.tex"
        lines = [
            r"\documentclass[10.5pt,a4paper]{article}",
            r"\usepackage[margin=1.8cm]{geometry}",
            r"\usepackage{listings,xcolor,fancyhdr}",
            r"\definecolor{sage}{HTML}{4F6852}",
            r"\lstset{basicstyle=\ttfamily\footnotesize,breaklines=true,frame=single}",
            r"\begin{document}",
            rf"\section*{{\color{{sage}}{tex_escape(title)}}}",
            rf"{tex_escape(subtitle)}\\[8pt]",
        ]
        for q in questions:
            lines.append(rf"\subsection*{{{tex_escape(q['paperSet'])} {tex_escape(q['questionNumber'])}: {tex_escape(q['title'])}}}")
            lines.append(tex_escape(q["originalQuestion"]) + r"\\")
            for sp in q.get("subparts", []):
                lines.append(tex_escape(sp) + r"\\")
            for cb in q.get("codeBlocks", []):
                lines.append(r"\begin{lstlisting}")
                lines.append(cb["code"])
                lines.append(r"\end{lstlisting}")
            if q.get("expectedOutput"):
                lines.append(r"\textbf{Expected Output:}\begin{lstlisting}")
                lines.append(q["expectedOutput"])
                lines.append(r"\end{lstlisting}")
        lines.append(r"\end{document}")
        tex_path.write_text("\n".join(lines), encoding="utf-8")


def generate_pyq_quick_revision(bundle, st):
    pdf_path = OUT_PYQ / "INT312_PYQ_Quick_Revision.pdf"
    story = []
    add_title_banner(
        story, st,
        "INT312  |  PYQ QUICK REVISION  |  SET A & SET B",
        "PYQ Quick Revision & Repeated Patterns",
        "High-frequency question patterns, exact permission math, and exam traps."
    )
    rows = [
        ["Pattern", "Appears In", "Key Command / Formula"],
        ["HDFS Directory + Permissions + Merge", "Set A Q1, Q10; Set B Q1, Q2, Q5", "rwxr-xrw- = 756 | -getmerge | -test -e/-f/-z"],
        ["WordCount CLI + Output Dir Rule", "Set B Q1 (Reviews.txt)", "50 tokens, 38 unique (case-sensitive); output dir must NOT exist"],
        ["MapReduce Java Filtering & Sum", "Set A Q2 (Prime), Q8 ('a' words)", "Mapper emits category key; Combiner safe for sums"],
        ["Hive Partitioning (Static/Dynamic)", "Set A Q4 (State); Set B Q9 (Section)", "dynamic.partition.mode=nonstrict; partition col LAST"],
        ["Hive Bucketing (emp_id / id)", "Set A Q7; Set B Q10 (4 buckets)", "CLUSTERED BY (emp_id) INTO 4 BUCKETS + INSERT SELECT"],
        ["Hive Internal Query / ACID Delete", "Set A Q9; Set B Q4 (employee_data)", "DELETE needs ACID ORC (else INSERT OVERWRITE)"],
        ["HBase Shell + Java API", "Set A Q3, Q5; Set B Q3, Q7", "VERSIONS=>4 | disable before drop | TableDescriptorBuilder"],
        ["Cassandra Query-Driven Design", "Set B Q6 (course avg), Q8 (DESC)", "PRIMARY KEY ((student_id), borrow_date, book_id)"],
        ["Apache Pig (PYQ-Only Extra)", "Set A Q6", "pig -x local | LOAD, FILTER, GROUP, FOREACH, STORE"],
    ]
    tbl = Table(rows, colWidths=[5.6 * cm, 4.6 * cm, 7.2 * cm])
    tbl.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), SAGE_LIGHT),
        ("TEXTCOLOR", (0, 0), (-1, 0), SAGE_DARK),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 8.2),
        ("GRID", (0, 0), (-1, -1), 0.5, BORDER),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    story.append(tbl)
    build_pdf(pdf_path, "INT312 PYQ Quick Revision", story)


def generate_sheets(bundle, st):
    # Quick Revision PDF
    qr_pdf = OUT_SHEETS / "INT312_Quick_Revision.pdf"
    story = []
    add_title_banner(
        story, st,
        "INT312  |  ACADEMIC SESSION 2026–27",
        "Quick Revision Handbook — Units I to VI",
        "One-page style exam summaries, definitions, commands, and mistakes to avoid."
    )
    for card in bundle["QUICK_REVISION_UNITS"]:
        story.append(Paragraph(escape(f"Unit {card['roman']} — {card['title']}"), st["h2"]))
        story.append(Paragraph("<b>Key Definitions:</b> " + " | ".join(clean_inline(x) for x in card["keyDefinitions"]), st["body"]))
        story.append(Paragraph("<b>Core Architecture:</b> " + " | ".join(clean_inline(x) for x in card["coreArchitecture"]), st["body"]))
        story.append(Paragraph("<b>Must-Know Commands:</b>", st["h3"]))
        story.append(Preformatted("\n".join(card["mustKnowCommands"]), st["code"]))
        story.append(Paragraph("<b>Common Mistakes:</b> " + "; ".join(clean_inline(x) for x in card["commonMistakes"]), st["note"]))
    build_pdf(qr_pdf, "INT312 Quick Revision", story)

    # Formula & Command Sheet PDF
    fc_pdf = OUT_SHEETS / "INT312_Formula_Command_Sheet.pdf"
    story2 = []
    add_title_banner(
        story2, st,
        "INT312  |  ACADEMIC SESSION 2026–27",
        "Formula & Command Reference Sheet",
        "HDFS math, Armstrong/Factorial, Bucketing, Quorum, and every core command language."
    )
    story2.append(Paragraph("Key Numerical Formulas", st["h2"]))
    for f in bundle["FORMULA_SHEET"]:
        story2.append(KeepTogether([
            Paragraph(f"<b>{escape(f['title'])}</b> ({escape(f['unitId'].upper())})", st["q"]),
            Paragraph(f"Formula: {clean_inline(f['latex'])} — Example: {clean_inline(f['example'])}", st["a"]),
        ]))
    story2.append(Paragraph("Command Reference", st["h2"]))
    for grp in bundle["COMMAND_SHEET"]:
        story2.append(Paragraph(escape(grp["title"]), st["h3"]))
        if grp.get("note"):
            story2.append(Paragraph(escape(grp["note"]), st["note"]))
        trows = [["Command / Syntax", "Purpose"]] + [[c["cmd"], c["purpose"]] for c in grp["commands"]]
        tbl = Table(trows, colWidths=[8.8 * cm, 8.6 * cm])
        tbl.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), SAGE_LIGHT),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 7.8),
            ("GRID", (0, 0), (-1, -1), 0.4, BORDER),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("TOPPADDING", (0, 0), (-1, -1), 3.5),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 3.5),
        ]))
        story2.append(tbl)
        story2.append(Spacer(1, 6))
    build_pdf(fc_pdf, "INT312 Formula & Command Sheet", story2)


def build_zips():
    viva_zip = OUT_VIVA / "INT312_Viva_Complete_Bundle.zip"
    with zipfile.ZipFile(viva_zip, "w", zipfile.ZIP_DEFLATED) as zf:
        for p in sorted(OUT_VIVA.iterdir()):
            if p.suffix in (".pdf", ".tex"):
                zf.write(p, arcname=p.name)

    all_zip = OUT_BASE / "INT312_All_Documents.zip"
    with zipfile.ZipFile(all_zip, "w", zipfile.ZIP_DEFLATED) as zf:
        for p in sorted(OUT_BASE.rglob("*")):
            if p.is_file() and p.name != "INT312_All_Documents.zip":
                zf.write(p, arcname=str(p.relative_to(OUT_BASE)))


def main():
    bundle = json.loads(BUNDLE_PATH.read_text(encoding="utf-8"))
    st = make_styles()

    for meta in bundle["UNIT_METAS"]:
        qs = bundle["VIVA_BY_UNIT"][meta["id"]]
        generate_viva_unit(meta, qs, st)

    generate_combined_viva(bundle, st)
    generate_pyq_pdf_and_tex(
        "INT312_PYQ_Set_A_Solved",
        "PYQ Set A — Complete Solved Paper",
        "Uploaded Question Paper Set A (Q1–Q10; year & marks not visible). Includes Pig supplementary note.",
        bundle["PYQ_SET_A"], st, write_tex=True
    )
    generate_pyq_pdf_and_tex(
        "INT312_PYQ_Set_B_Solved",
        "PYQ Set B — Complete Solved Paper",
        "Uploaded Question Paper Set B (Q1–Q10; year & marks not visible). Exact Reviews.txt & employee_data solutions.",
        bundle["PYQ_SET_B"], st, write_tex=True
    )
    generate_pyq_pdf_and_tex(
        "INT312_Complete_PYQ_Solutions",
        "Complete PYQ Solutions (Set A & Set B)",
        "All 20 questions and sub-questions with commands, Java/HiveQL/HBase/CQL/Pig code, and expected outputs.",
        bundle["PYQ_SET_A"] + bundle["PYQ_SET_B"], st, write_tex=False
    )
    generate_pyq_quick_revision(bundle, st)
    generate_sheets(bundle, st)

    # Export all 7 Practical Lab scripts + Practical Lab Manual PDF
    prac_story = []
    add_title_banner(
        prac_story, st,
        "INT312  |  ACADEMIC SESSION 2026–27  |  OFFICIAL PRACTICAL LAB",
        "Complete Practical Lab Manual (7 Experiments)",
        "Aim, Theory, Software, Prerequisites, Dataset, Procedure, Code, Output, Errors, Viva & Result."
    )
    for idx, p in enumerate(bundle.get("PRACTICALS", [])):
        if idx > 0:
            prac_story.append(PageBreak())
        prac_story.append(Paragraph(escape(f"Practical {p['number']}: {p['title']}"), st["h2"]))
        prac_story.append(Paragraph(f"<b>Aim:</b> {clean_inline(p['aim'])}", st["body"]))
        prac_story.append(Paragraph("<b>Theory:</b> " + " ".join(clean_inline(t) for t in p["theory"]), st["body"]))
        prac_story.append(Paragraph("<b>Required Software:</b> " + ", ".join(clean_inline(s) for s in p["requiredSoftware"]), st["body"]))
        prac_story.append(Paragraph("<b>Prerequisites:</b> " + ", ".join(clean_inline(s) for s in p["prerequisites"]), st["body"]))
        if p.get("inputDataset"):
            prac_story.append(Paragraph(f"<b>Input Dataset ({escape(p['inputDataset']['filename'])}):</b>", st["h3"]))
            prac_story.append(Preformatted(p["inputDataset"]["content"], st["code"]))
        prac_story.append(Paragraph("<b>Procedure:</b>", st["h3"]))
        for i, step in enumerate(p["procedure"], 1):
            prac_story.append(Paragraph(f"{i}. {clean_inline(step)}", st["body"]))
        for cb in p.get("commands", []):
            if cb.get("filename"):
                (OUT_CODE / cb["filename"]).write_text(cb["code"], encoding="utf-8")
            prac_story.append(Paragraph(f"<b>Code / Commands ({escape(cb.get('filename', cb['language']))}):</b>", st["h3"]))
            prac_story.append(Preformatted(cb["code"], st["code"]))
        prac_story.append(Paragraph("<b>Expected Output (Illustrative / Simulated):</b>", st["h3"]))
        prac_story.append(Preformatted(p["expectedOutput"], st["code"]))
        prac_story.append(Paragraph("<b>Result:</b> " + clean_inline(p["result"]), st["body"]))
    if bundle.get("PRACTICALS"):
        build_pdf(OUT_SHEETS / "INT312_Practical_Lab_Manual.pdf", "INT312 Practical Lab Manual", prac_story)

    build_zips()

    print("=== GENERATED DOWNLOADABLE FILES ===")
    for p in sorted(OUT_BASE.rglob("*")):
        if p.is_file():
            print(f"{p.relative_to(OUT_BASE)}  ({p.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
