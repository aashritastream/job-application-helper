import io
from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

FONT = "Times New Roman"


def _set_font(run, size: float, bold: bool = False, italic: bool = False):
    run.font.name = FONT
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    # Ensure font applies to complex scripts too
    run._element.rPr.rFonts.set(qn("w:cs"), FONT)


def _para_spacing(para, before: int = 0, after: int = 0, line: int = None):
    pf = para.paragraph_format
    pf.space_before = Pt(before)
    pf.space_after = Pt(after)
    if line is not None:
        from docx.shared import Pt as P
        pf.line_spacing = P(line)


def _section_header(doc: Document, text: str):
    """Bold small-caps section header with a bottom border rule."""
    p = doc.add_paragraph()
    _para_spacing(p, before=10, after=2)
    run = p.add_run(text.upper())
    _set_font(run, 11, bold=True)

    # Add bottom border to the paragraph
    pPr = p._p.get_or_add_pPr()
    pBdr = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), "6")
    bottom.set(qn("w:space"), "2")
    bottom.set(qn("w:color"), "000000")
    pBdr.append(bottom)
    pPr.append(pBdr)


def _set_margins(doc: Document, top=1.0, bottom=1.0, left=1.0, right=1.0):
    section = doc.sections[0]
    section.top_margin = Inches(top)
    section.bottom_margin = Inches(bottom)
    section.left_margin = Inches(left)
    section.right_margin = Inches(right)


def build_resume_docx(data: dict, candidate_name: str = "") -> bytes:
    doc = Document()
    _set_margins(doc, top=0.9, bottom=0.9, left=1.0, right=1.0)

    # Remove default paragraph spacing from the Normal style
    doc.styles["Normal"].paragraph_format.space_after = Pt(0)
    doc.styles["Normal"].paragraph_format.space_before = Pt(0)

    # ── Name ──────────────────────────────────────────────────────────────
    name_para = doc.add_paragraph()
    name_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    _para_spacing(name_para, before=0, after=2)
    name_run = name_para.add_run(candidate_name or "Resume")
    _set_font(name_run, 16, bold=True)

    # ── Summary ───────────────────────────────────────────────────────────
    if data.get("summary"):
        _section_header(doc, "Summary")
        p = doc.add_paragraph()
        _para_spacing(p, before=3, after=4)
        run = p.add_run(data["summary"])
        _set_font(run, 11)

    # ── Experience ────────────────────────────────────────────────────────
    if data.get("experience"):
        _section_header(doc, "Experience")
        for exp in data["experience"]:
            # Company + dates on one line, title on the next
            p = doc.add_paragraph()
            _para_spacing(p, before=6, after=1)

            company_run = p.add_run(exp.get("company", ""))
            _set_font(company_run, 11, bold=True)

            if exp.get("dates"):
                tab_run = p.add_run("\t" + exp["dates"])
                _set_font(tab_run, 11)
                p.paragraph_format.tab_stops.add_tab_stop(Inches(6.5), 2)  # right-align dates

            title_p = doc.add_paragraph()
            _para_spacing(title_p, before=0, after=2)
            title_run = title_p.add_run(exp.get("title", ""))
            _set_font(title_run, 11, italic=True)

            for bullet in exp.get("bullets", []):
                bp = doc.add_paragraph(style="List Bullet")
                _para_spacing(bp, before=1, after=1)
                bp.paragraph_format.left_indent = Inches(0.25)
                bp.paragraph_format.first_line_indent = Inches(-0.18)
                brun = bp.add_run(bullet)
                _set_font(brun, 11)

    # ── Skills ────────────────────────────────────────────────────────────
    if data.get("skills"):
        _section_header(doc, "Skills")
        p = doc.add_paragraph()
        _para_spacing(p, before=3, after=4)
        run = p.add_run(", ".join(data["skills"]))
        _set_font(run, 11)

    # ── Education ─────────────────────────────────────────────────────────
    if data.get("education"):
        _section_header(doc, "Education")
        for edu in data["education"]:
            p = doc.add_paragraph()
            _para_spacing(p, before=4, after=2)
            run = p.add_run(edu)
            _set_font(run, 11)

    buf = io.BytesIO()
    doc.save(buf)
    return buf.getvalue()


def build_cover_letter_docx(text: str, candidate_name: str = "") -> bytes:
    doc = Document()
    _set_margins(doc, top=1.0, bottom=1.0, left=1.1, right=1.1)
    doc.styles["Normal"].paragraph_format.space_after = Pt(0)

    if candidate_name:
        name_para = doc.add_paragraph()
        name_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
        name_run = name_para.add_run(candidate_name)
        _set_font(name_run, 13, bold=True)
        doc.add_paragraph()  # blank line after name

    for para_text in text.split("\n\n"):
        para_text = para_text.strip()
        if not para_text:
            continue
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(10)
        p.paragraph_format.first_line_indent = Inches(0)
        run = p.add_run(para_text)
        _set_font(run, 11.5)
        p.paragraph_format.line_spacing = Pt(14)

    buf = io.BytesIO()
    doc.save(buf)
    return buf.getvalue()
