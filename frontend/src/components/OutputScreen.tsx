import { useState } from "react";
import type { ResumeResult, CoverResult, KeywordResult } from "../api/client";
import { downloadDocx } from "../api/client";

interface Props {
  resumeResult: ResumeResult | null;
  coverResult: CoverResult | null;
  keywordResult: KeywordResult | null;
  loadingCover: boolean;
  onGenerateCover: () => void;
}

type Tab = "resume" | "cover" | "gap" | "ats";

const DARK_BLUE = "#1B4F72";
const BORDER = "#AED6F1";

export default function OutputScreen({ resumeResult, coverResult, keywordResult, loadingCover, onGenerateCover }: Props) {
  const [tab, setTab] = useState<Tab>("resume");

  const kw = keywordResult ?? {
    matched: resumeResult?.resume.skills ?? [],
    missing: resumeResult?.keyword_gaps ?? [],
    match_score: resumeResult?.match_score ?? 0,
  };

  const scoreColor = kw.match_score >= 80 ? "#1A7F4B" : kw.match_score >= 60 ? "#7D6608" : "#922B21";

  const tabStyle = (t: Tab): React.CSSProperties => ({
    padding: "8px 16px", borderRadius: "4px 4px 0 0", fontSize: 11, fontWeight: 600,
    cursor: "pointer", border: `1px solid ${BORDER}`, borderBottom: "none",
    background: tab === t ? "white" : "#EBF5FB", color: tab === t ? DARK_BLUE : "#666",
  });

  return (
    <div style={{ padding: "16px 24px" }}>
      {/* Score banner */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
        <div style={{ background: "white", border: `1px solid ${BORDER}`, borderRadius: 6, padding: "10px 16px", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: scoreColor }}>{kw.match_score}%</div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: scoreColor }}>Keyword Match</div>
            <div style={{ fontSize: 11, color: "#666" }}>{kw.missing.length} keywords missing</div>
          </div>
        </div>
        <div style={{ color: "#888", fontSize: 12 }}>Your resume has been tailored for this role.</div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 2, marginBottom: -1, position: "relative", zIndex: 1 }}>
        <button style={tabStyle("resume")} onClick={() => setTab("resume")}>Tailored Resume</button>
        <button style={tabStyle("cover")} onClick={() => setTab("cover")}>Cover Letter</button>
        <button style={tabStyle("gap")} onClick={() => setTab("gap")}>Keyword Gap</button>
        {resumeResult?.ats_output && <button style={tabStyle("ats")} onClick={() => setTab("ats")}>ATS Fields</button>}
      </div>

      <div style={{ background: "white", border: `1px solid ${BORDER}`, borderRadius: "0 6px 6px 6px", padding: 16 }}>
        {tab === "resume" && resumeResult && (
          <ResumeTab result={resumeResult} />
        )}
        {tab === "cover" && (
          <CoverTab result={coverResult} loading={loadingCover} onGenerate={onGenerateCover} />
        )}
        {tab === "gap" && (
          <GapTab kw={kw} />
        )}
        {tab === "ats" && resumeResult?.ats_output && (
          <AtsTab data={resumeResult.ats_output} />
        )}
      </div>
    </div>
  );
}

function ResumeTab({ result }: { result: ResumeResult }) {
  const r = result.resume;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 180px", gap: 16 }}>
      <div style={{ maxHeight: 400, overflowY: "auto", lineHeight: 1.7, fontSize: 13 }}>
        {r.summary && (
          <>
            <SectionHead>Professional Summary</SectionHead>
            <p style={{ marginBottom: 10 }}>{r.summary}</p>
          </>
        )}
        {r.experience?.length > 0 && (
          <>
            <SectionHead>Experience</SectionHead>
            {r.experience.map((exp, i) => (
              <div key={i} style={{ marginBottom: 12 }}>
                <strong>{exp.title} · {exp.company}</strong>
                <span style={{ color: "#888", fontSize: 12, marginLeft: 8 }}>{exp.dates}</span>
                <ul style={{ marginLeft: 18, marginTop: 4 }}>
                  {exp.bullets.map((b, j) => <li key={j}>{b}</li>)}
                </ul>
              </div>
            ))}
          </>
        )}
        {r.skills?.length > 0 && (
          <>
            <SectionHead>Skills</SectionHead>
            <p>{r.skills.join(" · ")}</p>
          </>
        )}
        {r.education?.length > 0 && (
          <>
            <SectionHead>Education</SectionHead>
            <ul style={{ marginLeft: 18 }}>
              {r.education.map((e, i) => <li key={i}>{e}</li>)}
            </ul>
          </>
        )}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <button
          onClick={() => downloadDocx(result.docx_base64, "tailored_resume.docx")}
          style={{ padding: "9px 10px", background: "#1B4F72", color: "white", border: "none", borderRadius: 4, fontSize: 11, fontWeight: 700 }}
        >
          ⬇ Download .docx
        </button>
        <button
          onClick={() => navigator.clipboard.writeText(resumeToPlainText(r))}
          style={{ padding: "9px 10px", background: "white", color: "#1B4F72", border: "1px solid #1B4F72", borderRadius: 4, fontSize: 11, fontWeight: 700 }}
        >
          📋 Copy Plain Text
        </button>
      </div>
    </div>
  );
}

function CoverTab({ result, loading, onGenerate }: { result: CoverResult | null; loading: boolean; onGenerate: () => void }) {
  if (!result && !loading) {
    return (
      <div style={{ textAlign: "center", padding: 40 }}>
        <p style={{ color: "#666", marginBottom: 16 }}>Cover letter not yet generated.</p>
        <button onClick={onGenerate} style={{ padding: "10px 24px", background: "#1B4F72", color: "white", border: "none", borderRadius: 6, fontSize: 13, fontWeight: 700 }}>
          ✨ Generate Cover Letter
        </button>
      </div>
    );
  }
  if (loading) return <div style={{ padding: 40, textAlign: "center", color: "#666" }}>⏳ Generating cover letter…</div>;
  if (!result) return null;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 180px", gap: 16 }}>
      <div style={{ maxHeight: 400, overflowY: "auto", lineHeight: 1.9, fontSize: 13, whiteSpace: "pre-wrap" }}>
        {result.cover_letter}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <button
          onClick={() => downloadDocx(result.docx_base64, "cover_letter.docx")}
          style={{ padding: "9px 10px", background: "#1B4F72", color: "white", border: "none", borderRadius: 4, fontSize: 11, fontWeight: 700 }}
        >
          ⬇ Download .docx
        </button>
        <button
          onClick={() => navigator.clipboard.writeText(result.cover_letter)}
          style={{ padding: "9px 10px", background: "white", color: "#1B4F72", border: "1px solid #1B4F72", borderRadius: 4, fontSize: 11, fontWeight: 700 }}
        >
          📋 Copy Text
        </button>
      </div>
    </div>
  );
}

function GapTab({ kw }: { kw: { matched: string[]; missing: string[]; match_score: number } }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
      <KwColumn title={`✅ Keywords Found (${kw.matched.length})`} items={kw.matched} color="#1A7F4B" bg="#D5F5E3" dot="#1A7F4B" />
      <KwColumn title={`⚠ Keywords Missing (${kw.missing.length})`} items={kw.missing} color="#7D6608" bg="#FEF9E7" dot="#7D6608" />
    </div>
  );
}

function KwColumn({ title, items, color, bg, dot }: { title: string; items: string[]; color: string; bg: string; dot: string }) {
  return (
    <div style={{ border: "1px solid #AED6F1", borderRadius: 6, overflow: "hidden" }}>
      <div style={{ padding: "9px 12px", background: bg, color, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>{title}</div>
      {items.map((kw, i) => (
        <div key={i} style={{ padding: "7px 12px", fontSize: 12, borderTop: "1px solid #f0f0f0", display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: dot, flexShrink: 0 }} />
          {kw}
        </div>
      ))}
      {items.length === 0 && <div style={{ padding: "12px", fontSize: 12, color: "#888" }}>None</div>}
    </div>
  );
}

function AtsTab({ data }: { data: Record<string, unknown> }) {
  const copy = (v: string) => navigator.clipboard.writeText(v);
  return (
    <div>
      {Object.entries(data).map(([key, value]) => {
        const display = Array.isArray(value) ? (value as string[]).join(", ") : String(value);
        return (
          <div key={key} style={{ marginBottom: 8, border: "1px solid #AED6F1", borderRadius: 4, overflow: "hidden" }}>
            <div style={{ background: "#EBF5FB", padding: "5px 12px", fontSize: 10, fontWeight: 700, color: "#1B4F72", textTransform: "uppercase", letterSpacing: 0.5, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              {key.replace(/_/g, " ")}
              <button onClick={() => copy(display)} style={{ fontSize: 10, color: "#1B4F72", cursor: "pointer", border: "1px solid #AED6F1", borderRadius: 3, padding: "2px 6px", background: "white" }}>📋 Copy</button>
            </div>
            <div style={{ padding: "8px 12px", fontSize: 12, color: "#333", lineHeight: 1.5, whiteSpace: "pre-wrap" }}>{display}</div>
          </div>
        );
      })}
    </div>
  );
}

function SectionHead({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontWeight: 700, fontSize: 11, color: "#1B4F72", textTransform: "uppercase", letterSpacing: 0.5, margin: "12px 0 4px", borderBottom: "1px solid #AED6F1", paddingBottom: 3 }}>
      {children}
    </div>
  );
}

function resumeToPlainText(r: ResumeResult["resume"]): string {
  const lines: string[] = [];
  if (r.summary) { lines.push("PROFESSIONAL SUMMARY", r.summary, ""); }
  if (r.experience?.length) {
    lines.push("EXPERIENCE");
    for (const e of r.experience) {
      lines.push(`${e.title} · ${e.company}  |  ${e.dates}`);
      for (const b of e.bullets) lines.push(`• ${b}`);
      lines.push("");
    }
  }
  if (r.skills?.length) { lines.push("SKILLS", r.skills.join(", "), ""); }
  if (r.education?.length) { lines.push("EDUCATION", ...r.education, ""); }
  return lines.join("\n");
}
