const BASE = import.meta.env.VITE_API_URL ?? "";

async function errorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const body = await res.json();
    const detail = body?.detail;
    if (!detail) return fallback;
    // Pydantic validation errors return detail as an array of objects
    if (Array.isArray(detail)) {
      return detail.map((e: { msg?: string }) => e.msg ?? JSON.stringify(e)).join("; ");
    }
    return String(detail);
  } catch {
    return `${fallback} (HTTP ${res.status})`;
  }
}

export type ATS = "workday" | "greenhouse" | "lever" | "icims" | "generic";

export interface ResumeResult {
  resume: {
    summary: string;
    experience: { company: string; title: string; dates: string; bullets: string[] }[];
    skills: string[];
    education: string[];
    keyword_gaps: string[];
    match_score: number;
  };
  docx_base64: string;
  ats_output: Record<string, unknown> | null;
  keyword_gaps: string[];
  match_score: number;
}

export interface CoverResult {
  cover_letter: string;
  docx_base64: string;
}

export interface KeywordResult {
  matched: string[];
  missing: string[];
  match_score: number;
}

export interface FetchJdResult {
  text: string;
  char_count: number;
}

export async function generateResume(
  file: File,
  jd: string,
  ats: ATS,
  name: string
): Promise<ResumeResult> {
  const fd = new FormData();
  fd.append("resume_file", file);
  fd.append("job_description", jd);
  fd.append("ats_platform", ats);
  fd.append("candidate_name", name);
  const res = await fetch(`${BASE}/generate/resume`, { method: "POST", body: fd });
  if (!res.ok) throw new Error(await errorMessage(res, "Resume generation failed"));
  return res.json();
}

export async function generateCoverLetter(
  file: File,
  jd: string,
  name: string
): Promise<CoverResult> {
  const fd = new FormData();
  fd.append("resume_file", file);
  fd.append("job_description", jd);
  fd.append("candidate_name", name);
  const res = await fetch(`${BASE}/generate/cover-letter`, { method: "POST", body: fd });
  if (!res.ok) throw new Error(await errorMessage(res, "Cover letter generation failed"));
  return res.json();
}

export async function analyzeKeywords(file: File, jd: string): Promise<KeywordResult> {
  const fd = new FormData();
  fd.append("resume_file", file);
  fd.append("job_description", jd);
  const res = await fetch(`${BASE}/analyze/keywords`, { method: "POST", body: fd });
  if (!res.ok) throw new Error(await errorMessage(res, "Keyword analysis failed"));
  return res.json();
}

export async function fetchJd(url: string): Promise<FetchJdResult> {
  const res = await fetch(`${BASE}/jd/fetch`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
  if (!res.ok) throw new Error(await errorMessage(res, "Could not fetch job posting"));
  return res.json();
}

export function downloadDocx(b64: string, filename: string) {
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const blob = new Blob([bytes], {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
