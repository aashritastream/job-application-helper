import json
import re
import anthropic
from app.config import settings

_client = anthropic.Anthropic(api_key=settings.anthropic_api_key)

SYSTEM_RESUME = """You are an expert resume writer and career coach with 15 years of experience.

Rules you must follow:
- Never fabricate experience, skills, certifications, or companies not present in the original resume.
- Mirror the language and tone of the job description without copying sentences verbatim.
- Reorder resume sections and bullet points to foreground the most relevant experience.
- Use strong action verbs. Keep bullets concise (one line each where possible).
- Output ONLY valid JSON matching the schema below. No explanation, no markdown fences.

Output schema:
{
  "summary": "string — 2-3 sentence professional summary tailored to the role",
  "experience": [
    {
      "company": "string",
      "title": "string",
      "dates": "string",
      "bullets": ["string", ...]
    }
  ],
  "skills": ["string", ...],
  "education": ["string", ...],
  "keyword_gaps": ["string", ...],
  "match_score": integer
}"""

SYSTEM_COVER = """You write cover letters that sound like a real person, not a template.

HARD RULES -- violating any of these is a failure:
- Every sentence must use first person: I, my, me, mine. Never "the candidate", never third person.
- No em dashes anywhere. Not a single one. Use commas or split into two sentences.
- No hollow openers. The first word cannot be "I am" followed by excited/thrilled/writing/pleased.
- No corporate filler: do not use leverage, utilize, synergy, passionate, dynamic, spearhead.
- Never fabricate facts not present in the resume.

FORMAT:
- Exactly 3 paragraphs. No greeting, no sign-off, no subject line.
- Output plain text only.

TONE EXAMPLE (match this energy -- warm, direct, specific):
"My last two years building data pipelines at Acme taught me something most analysts miss: the bottleneck is rarely the data, it's the trust. When stakeholders do not believe the numbers, they ignore the dashboard. So I spent as much time on documentation and walkthrough sessions as I did on the SQL. That is the kind of analyst I am bringing to this role."

Write the 3 paragraphs now."""

SYSTEM_KEYWORDS = """You are an ATS keyword analyst.

Analyse the job description and the resume. Output ONLY valid JSON:
{
  "matched": ["keyword", ...],
  "missing": ["keyword", ...],
  "match_score": integer
}
No explanation."""

ATS_FORMATS = {
    "workday": (
        "Format the resume as Workday field-by-field input. "
        "Output JSON with keys: first_name, last_name, email, phone, summary, "
        "experience (array of {employer, title, start_date, end_date, description}), "
        "education (array of {institution, degree, field, grad_year}), skills (array of strings)."
    ),
    "greenhouse": (
        "Format for Greenhouse: output JSON with keys: resume_text (full plain-text resume), "
        "cover_letter (if available)."
    ),
    "lever": (
        "Format for Lever: output JSON with keys: resume_text (full plain-text resume), "
        "additional_info (cover letter or notes)."
    ),
    "icims": (
        "Format for iCIMS field-by-field entry. Output JSON with keys: first_name, last_name, "
        "email, phone, summary, experience (array of {role, company, city, state, start, end, description}), "
        "education (array of {institution, degree, field, grad_year}), skills (array of strings)."
    ),
}


def _call(system: str, user: str) -> str:
    msg = _client.messages.create(
        model=settings.model,
        max_tokens=settings.max_output_tokens,
        system=system,
        messages=[{"role": "user", "content": user}],
    )
    return msg.content[0].text


def _parse_json(raw: str) -> dict:
    """Parse JSON from Claude's response, stripping markdown fences if present."""
    text = raw.strip()
    # Strip ```json ... ``` or ``` ... ``` fences
    fenced = re.search(r"```(?:json)?\s*([\s\S]+?)\s*```", text)
    if fenced:
        text = fenced.group(1)
    try:
        return json.loads(text)
    except json.JSONDecodeError as e:
        raise ValueError(f"Claude returned invalid JSON: {e}\n\nRaw response (first 500 chars):\n{raw[:500]}")


def tailor_resume(resume_text: str, jd_text: str) -> dict:
    user = f"RESUME:\n{resume_text}\n\nJOB DESCRIPTION:\n{jd_text}"
    raw = _call(SYSTEM_RESUME, user)
    return _parse_json(raw)


def generate_cover_letter(resume_text: str, jd_text: str) -> str:
    user = f"RESUME:\n{resume_text}\n\nJOB DESCRIPTION:\n{jd_text}"
    return _call(SYSTEM_COVER, user)


def analyze_keywords(resume_text: str, jd_text: str) -> dict:
    user = f"RESUME:\n{resume_text}\n\nJOB DESCRIPTION:\n{jd_text}"
    raw = _call(SYSTEM_KEYWORDS, user)
    return _parse_json(raw)


def format_for_ats(resume_json: dict, platform: str) -> dict:
    instruction = ATS_FORMATS.get(platform, ATS_FORMATS["greenhouse"])
    user = f"{instruction}\n\nRESUME DATA:\n{json.dumps(resume_json)}"
    system = "You are a resume formatter. Output ONLY valid JSON. No explanation."
    raw = _call(system, user)
    return _parse_json(raw)
