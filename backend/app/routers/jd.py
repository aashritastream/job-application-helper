from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, HttpUrl
from app.services.jd_fetcher import fetch_jd_from_url
import httpx

router = APIRouter(prefix="/jd", tags=["jd"])


class FetchRequest(BaseModel):
    url: HttpUrl


@router.post("/fetch")
async def fetch_jd(body: FetchRequest):
    try:
        text = await fetch_jd_from_url(str(body.url))
    except httpx.HTTPStatusError as e:
        raise HTTPException(502, f"Could not fetch URL: {e.response.status_code}")
    except Exception as e:
        raise HTTPException(502, f"Failed to fetch job description: {str(e)}")

    if len(text) < 50:
        raise HTTPException(422, "Page content too short — may require login or JavaScript rendering")

    return {"text": text, "char_count": len(text)}
