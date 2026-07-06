import { useState } from "react";
import Navbar from "./components/Navbar";
import UploadScreen from "./components/UploadScreen";
import OutputScreen from "./components/OutputScreen";
import type { ATS, ResumeResult, CoverResult, KeywordResult } from "./api/client";
import { generateResume, generateCoverLetter, analyzeKeywords } from "./api/client";

type Screen = "upload" | "output";

export default function App() {
  const [screen, setScreen] = useState<Screen>("upload");
  const [loading, setLoading] = useState(false);
  const [loadingCover, setLoadingCover] = useState(false);
  const [error, setError] = useState("");

  const [resumeResult, setResumeResult] = useState<ResumeResult | null>(null);
  const [coverResult, setCoverResult] = useState<CoverResult | null>(null);
  const [keywordResult, setKeywordResult] = useState<KeywordResult | null>(null);

  // Keep a reference to last inputs so cover letter can reuse them
  const [lastFile, setLastFile] = useState<File | null>(null);
  const [lastJd, setLastJd] = useState("");
  const [lastName, setLastName] = useState("");

  const handleSubmit = async (file: File, jd: string, ats: ATS, name: string) => {
    setLoading(true);
    setError("");
    setLastFile(file);
    setLastJd(jd);
    setLastName(name);
    setCoverResult(null);

    try {
      const [resume, keywords] = await Promise.all([
        generateResume(file, jd, ats, name),
        analyzeKeywords(file, jd),
      ]);
      setResumeResult(resume);
      setKeywordResult(keywords);
      setScreen("output");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateCover = async () => {
    if (!lastFile || !lastJd) return;
    setLoadingCover(true);
    try {
      const cover = await generateCoverLetter(lastFile, lastJd, lastName);
      setCoverResult(cover);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Cover letter generation failed.");
    } finally {
      setLoadingCover(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar />

      {/* Tab bar */}
      <div style={{ display: "flex", borderBottom: "2px solid #AED6F1", background: "white", padding: "0 24px" }}>
        {(["upload", "output"] as Screen[]).map((s) => (
          <button
            key={s}
            onClick={() => { if (s === "output" && !resumeResult) return; setScreen(s); }}
            style={{
              padding: "10px 18px", fontSize: 12, fontWeight: 600, cursor: resumeResult || s === "upload" ? "pointer" : "default",
              color: screen === s ? "#1B4F72" : "#666",
              borderBottom: screen === s ? "2px solid #1B4F72" : "2px solid transparent",
              marginBottom: -2, background: "none", border: "none",
              borderBottomStyle: "solid",
              borderBottomWidth: 2,
              borderBottomColor: screen === s ? "#1B4F72" : "transparent",
              opacity: s === "output" && !resumeResult ? 0.4 : 1,
            }}
          >
            {s === "upload" ? "Upload & Generate" : "Results"}
          </button>
        ))}
      </div>

      {error && (
        <div style={{ background: "#FDEDEC", color: "#922B21", padding: "10px 24px", fontSize: 12, borderBottom: "1px solid #F1948A" }}>
          ⚠ {error}
          <button onClick={() => setError("")} style={{ marginLeft: 12, background: "none", border: "none", color: "#922B21", cursor: "pointer", fontWeight: 700 }}>×</button>
        </div>
      )}

      {screen === "upload" && (
        <UploadScreen onSubmit={handleSubmit} loading={loading} />
      )}
      {screen === "output" && (
        <OutputScreen
          resumeResult={resumeResult}
          coverResult={coverResult}
          keywordResult={keywordResult}
          loadingCover={loadingCover}
          onGenerateCover={handleGenerateCover}
        />
      )}
    </div>
  );
}
