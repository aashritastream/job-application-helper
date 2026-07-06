import httpx
from bs4 import BeautifulSoup


_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"
    )
}

# Tags whose text is never useful job-description content
_NOISE_TAGS = {"script", "style", "nav", "header", "footer", "aside", "noscript"}


async def fetch_jd_from_url(url: str) -> str:
    async with httpx.AsyncClient(follow_redirects=True, timeout=15) as client:
        r = await client.get(url, headers=_HEADERS)
        r.raise_for_status()

    soup = BeautifulSoup(r.text, "lxml")
    for tag in soup(_NOISE_TAGS):
        tag.decompose()

    # Prefer a dedicated job-description container if present
    container = (
        soup.find(attrs={"data-testid": "job-description"})
        or soup.find(class_=lambda c: c and "description" in c.lower())
        or soup.find("article")
        or soup.find("main")
        or soup.body
    )

    text = (container or soup).get_text(separator="\n")
    # collapse blank lines
    import re
    text = re.sub(r"\n{3,}", "\n\n", text)
    text = re.sub(r"[ \t]+", " ", text)
    return text.strip()[:8000]
