import base64
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from fastapi.responses import JSONResponse
from app.config import settings
from app.services import resume_parser, claude_client, docx_generator

router = APIRouter(prefix="/generate", tags=["generate"])


def _check_pdf(data: bytes) -> None:
    if len(data) > settings.pdf_max_bytes:
        raise HTTPException(400, "PDF exceeds 5 MB limit")
    if not data.startswith(b"%PDF"):
        raise HTTPException(400, "Uploaded file does not appear to be a PDF")


@router.post("/resume")
async def generate_resume(
    resume_file: UploadFile = File(...),
    job_description: str = Form(...),
    ats_platform: str = Form("generic"),
    candidate_name: str = Form(""),
):
    pdf_bytes = await resume_file.read()
    _check_pdf(pdf_bytes)

    resume_text = resume_parser.parse_pdf(pdf_bytes)
    result = claude_client.tailor_resume(resume_text, job_description)

    docx_bytes = docx_generator.build_resume_docx(result, candidate_name)
    docx_b64 = base64.b64encode(docx_bytes).decode()

    ats_output = None
    if ats_platform != "generic":
        try:
            ats_output = claude_client.format_for_ats(result, ats_platform)
        except Exception:
            pass  # non-fatal — frontend shows generic output

    return {
        "resume": result,
        "docx_base64": docx_b64,
        "ats_output": ats_output,
        "keyword_gaps": result.get("keyword_gaps", []),
        "match_score": result.get("match_score", 0),
    }


@router.post("/cover-letter")
async def generate_cover_letter(
    resume_file: UploadFile = File(...),
    job_description: str = Form(...),
    candidate_name: str = Form(""),
):
    pdf_bytes = await resume_file.read()
    _check_pdf(pdf_bytes)

    resume_text = resume_parser.parse_pdf(pdf_bytes)
    cover_text = claude_client.generate_cover_letter(resume_text, job_description)

    docx_bytes = docx_generator.build_cover_letter_docx(cover_text, candidate_name)
    docx_b64 = base64.b64encode(docx_bytes).decode()

    return {
        "cover_letter": cover_text,
        "docx_base64": docx_b64,
    }
