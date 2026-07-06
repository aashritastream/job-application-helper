import { useState, useRef } from "react";
import type { ATS } from "../api/client";

interface Props {
  onSubmit: (file: File, jd: string, ats: ATS, name: string) => void;
  loading: boolean;
}

const ATS_OPTIONS: { value: ATS; label: string }[] = [
  { value: "generic", label: "Generic (.docx)" },
  { value: "workday", label: "Workday" },
  { value: "greenhouse", label: "Greenhouse" },
  { value: "lever", label: "Lever" },
  { value: "icims", label: "iCIMS" },
];

export default function UploadScreen({ onSubmit, loading }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [jdText, setJdText] = useState("");
  const [ats, setAts] = useState<ATS>("generic");
  const [name, setName] = useState("");
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (f: File) => {
    if (!f.name.toLowerCase().endsWith(".pdf")) {
      alert("Please upload a PDF file.");
      return;
    }
    setFile(f);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleSubmit = () => {
    if (!file) { alert("Please upload your resume PDF."); return; }
    if (!jdText.trim()) { alert("Please paste a job description."); return; }
    onSubmit(file, jdText.trim(), ats, name);
  };

  const card: React.CSSProperties = {
    background: "white", borderRadius: 6, border: "1px solid #D6EAF8", padding: 16,
  };
  const cardTitle: React.CSSProperties = {
    fontSize: 11, fontWeight: 700, color: "#1B4F72", marginBottom: 10,
    textTransform: "uppercase", letterSpacing: 0.5,
  };

  return (
    <div style={{ padding: "16px 24px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 14 }}>

        {/* Left — resume upload */}
        <div style={card}>
          <div style={cardTitle}>1. Upload Resume (PDF)</div>
          <div
            style={{
              border: `2px dashed ${dragging ? "#1B4F72" : "#AED6F1"}`,
              borderRadius: 6, padding: "28px 16px", textAlign: "center",
              background: "#EBF5FB", cursor: "pointer", transition: "border-color 0.2s",
            }}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
          >
            <div style={{ fontSize: 28, marginBottom: 8 }}>📄</div>
            <div style={{ color: "#1B4F72", fontWeight: 600 }}>Click or drag &amp; drop your resume PDF</div>
            <div style={{ color: "#888", fontSize: 11, marginTop: 4 }}>Max 5 MB · PDF only</div>
          </div>
          <input
            ref={fileInputRef} type="file" accept=".pdf" style={{ display: "none" }}
            onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }}
          />
          {file && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10, background: "#D5F5E3", borderRadius: 4, padding: "6px 10px", fontSize: 11, color: "#1A7F4B" }}>
              ✅ <span>{file.name}</span>
              <button onClick={() => setFile(null)} style={{ marginLeft: "auto", background: "none", border: "none", color: "#1A7F4B", fontSize: 16, cursor: "pointer" }}>×</button>
            </div>
          )}
          <div style={{ marginTop: 14 }}>
            <label style={{ fontSize: 11, color: "#666" }}>Your name (for document header)</label>
            <input
              style={{ width: "100%", border: "1px solid #AED6F1", borderRadius: 4, padding: "7px 10px", fontSize: 12, color: "#333", marginTop: 6 }}
              placeholder="e.g. Aashrita Natesan"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 14, alignItems: "center" }}>
            <span style={{ fontSize: 11, color: "#666", whiteSpace: "nowrap" }}>Target ATS:</span>
            <select
              value={ats}
              onChange={(e) => setAts(e.target.value as ATS)}
              style={{ flex: 1, border: "1px solid #AED6F1", borderRadius: 4, padding: "6px 8px", fontSize: 12, color: "#1B4F72", background: "white" }}
            >
              {ATS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>

        {/* Right — job description */}
        <div style={card}>
          <div style={cardTitle}>2. Paste Job Description</div>
          <textarea
            style={{ width: "100%", border: "1px solid #AED6F1", borderRadius: 4, padding: 8, fontSize: 12, resize: "none", height: 220, lineHeight: 1.6, color: "#333" }}
            placeholder="Paste the full job description here…"
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
          />
          <div style={{ textAlign: "right", fontSize: 10, color: "#999", marginTop: 3 }}>
            {jdText.length.toLocaleString()} / 8,000 chars
          </div>
        </div>
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading}
        style={{
          width: "100%", padding: 13, border: "none", borderRadius: 6,
          fontSize: 15, fontWeight: 700, letterSpacing: 0.3, cursor: loading ? "default" : "pointer",
          background: loading ? "#2E4057" : "#1B4F72", color: "white",
        }}
      >
        {loading ? "⏳ Generating with Claude…" : "✨ Generate Tailored Application"}
      </button>
    </div>
  );
}
