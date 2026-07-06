from fastapi import APIRouter, UploadFile, File, Form
from app.services import resume_parser, claude_client

router = APIRouter(prefix="/analyze", tags=["analyze"])


@router.post("/keywords")
async def analyze_keywords(
    resume_file: UploadFile = File(...),
    job_description: str = Form(...),
):
    pdf_bytes = await resume_file.read()
    resume_text = resume_parser.parse_pdf(pdf_bytes)
    result = claude_client.analyze_keywords(resume_text, job_description)
    return result
