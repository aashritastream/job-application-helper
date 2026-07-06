const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, HeadingLevel, BorderStyle, WidthType,
  ShadingType, VerticalAlign, PageNumber, PageBreak, LevelFormat,
  ExternalHyperlink, TableOfContents
} = require('/Users/aashritanatesan/.nvm/versions/node/v24.18.0/lib/node_modules/docx');
const fs = require('fs');

const DARK_BLUE = "1B4F72";
const MID_BLUE = "2E4057";
const LIGHT_BLUE = "D6EAF8";
const LIGHTER_BLUE = "EBF5FB";
const BORDER_BLUE = "AED6F1";
const WHITE = "FFFFFF";

const border = { style: BorderStyle.SINGLE, size: 2, color: BORDER_BLUE };
const borders = { top: border, bottom: border, left: border, right: border };
const headerBorder = { style: BorderStyle.SINGLE, size: 4, color: DARK_BLUE };
const headerBorders = { top: headerBorder, bottom: headerBorder, left: headerBorder, right: headerBorder };

function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    children: [new TextRun({ text, bold: true, color: DARK_BLUE, font: "Arial", size: 28 })],
    spacing: { before: 320, after: 120 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: DARK_BLUE, space: 4 } }
  });
}

function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text, bold: true, color: MID_BLUE, font: "Arial", size: 24 })],
    spacing: { before: 240, after: 80 }
  });
}

function h3(text) {
  return new Paragraph({
    children: [new TextRun({ text, bold: true, color: MID_BLUE, font: "Arial", size: 22 })],
    spacing: { before: 160, after: 60 }
  });
}

function body(text) {
  return new Paragraph({
    children: [new TextRun({ text, font: "Arial", size: 22 })],
    spacing: { before: 60, after: 60 }
  });
}

function bullet(text) {
  return new Paragraph({
    numbering: { reference: "bullets", level: 0 },
    children: [new TextRun({ text, font: "Arial", size: 22 })],
    spacing: { before: 40, after: 40 }
  });
}

function spacer() {
  return new Paragraph({ children: [new TextRun("")], spacing: { before: 60, after: 60 } });
}

function twoColRow(col1, col2, shaded) {
  const fill = shaded ? LIGHTER_BLUE : WHITE;
  return new TableRow({
    children: [
      new TableCell({
        borders, width: { size: 3500, type: WidthType.DXA },
        shading: { fill, type: ShadingType.CLEAR },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: [new Paragraph({ children: [new TextRun({ text: col1, font: "Arial", size: 22 })] })]
      }),
      new TableCell({
        borders, width: { size: 5860, type: WidthType.DXA },
        shading: { fill, type: ShadingType.CLEAR },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: [new Paragraph({ children: [new TextRun({ text: col2, font: "Arial", size: 22 })] })]
      })
    ]
  });
}

function headerRow(col1, col2) {
  return new TableRow({
    children: [
      new TableCell({
        borders: headerBorders, width: { size: 3500, type: WidthType.DXA },
        shading: { fill: DARK_BLUE, type: ShadingType.CLEAR },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: [new Paragraph({ children: [new TextRun({ text: col1, bold: true, color: WHITE, font: "Arial", size: 22 })] })]
      }),
      new TableCell({
        borders: headerBorders, width: { size: 5860, type: WidthType.DXA },
        shading: { fill: DARK_BLUE, type: ShadingType.CLEAR },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: [new Paragraph({ children: [new TextRun({ text: col2, bold: true, color: WHITE, font: "Arial", size: 22 })] })]
      })
    ]
  });
}

function twoColTable(rows) {
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [3500, 5860],
    rows
  });
}

function threeColHeaderRow(c1, c2, c3) {
  const mkCell = (text, w) => new TableCell({
    borders: headerBorders, width: { size: w, type: WidthType.DXA },
    shading: { fill: DARK_BLUE, type: ShadingType.CLEAR },
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [new Paragraph({ children: [new TextRun({ text, bold: true, color: WHITE, font: "Arial", size: 22 })] })]
  });
  return new TableRow({ children: [mkCell(c1, 2800), mkCell(c2, 3200), mkCell(c3, 3360)] });
}

function threeColRow(c1, c2, c3, shaded) {
  const fill = shaded ? LIGHTER_BLUE : WHITE;
  const mkCell = (text, w) => new TableCell({
    borders, width: { size: w, type: WidthType.DXA },
    shading: { fill, type: ShadingType.CLEAR },
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [new Paragraph({ children: [new TextRun({ text, font: "Arial", size: 22 })] })]
  });
  return new TableRow({ children: [mkCell(c1, 2800), mkCell(c2, 3200), mkCell(c3, 3360)] });
}

function threeColTable(rows) {
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [2800, 3200, 3360],
    rows
  });
}

function infoBox(lines) {
  const children = lines.map(l => new Paragraph({
    children: [new TextRun({ text: l, font: "Arial", size: 22 })],
    spacing: { before: 40, after: 40 }
  }));
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [9360],
    rows: [new TableRow({
      children: [new TableCell({
        borders: { top: border, bottom: border, left: border, right: border },
        shading: { fill: LIGHT_BLUE, type: ShadingType.CLEAR },
        margins: { top: 120, bottom: 120, left: 180, right: 180 },
        children
      })]
    })]
  });
}

const doc = new Document({
  numbering: {
    config: [
      {
        reference: "bullets",
        levels: [{
          level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } }
        }]
      }
    ]
  },
  styles: {
    default: { document: { run: { font: "Arial", size: 22 } } },
    paragraphStyles: [
      {
        id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 28, bold: true, font: "Arial", color: DARK_BLUE },
        paragraph: { spacing: { before: 320, after: 120 }, outlineLevel: 0 }
      },
      {
        id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 24, bold: true, font: "Arial", color: MID_BLUE },
        paragraph: { spacing: { before: 240, after: 80 }, outlineLevel: 1 }
      }
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
      }
    },
    headers: {
      default: new Header({
        children: [new Paragraph({
          children: [
            new TextRun({ text: "AI-Powered Job Application Helper  |  Design Document", font: "Arial", size: 18, color: "888888" }),
            new TextRun({ text: "\t", font: "Arial", size: 18 }),
            new TextRun({ text: "June 2026", font: "Arial", size: 18, color: "888888" })
          ],
          tabStops: [{ type: "right", position: 9360 }],
          border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: BORDER_BLUE, space: 4 } }
        })]
      })
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          children: [
            new TextRun({ text: "Aashrita Natesan  |  Personal Portfolio Project", font: "Arial", size: 18, color: "888888" }),
            new TextRun({ text: "\t", font: "Arial", size: 18 }),
            new TextRun({ text: "Page ", font: "Arial", size: 18, color: "888888" }),
            new TextRun({ children: [PageNumber.CURRENT], font: "Arial", size: 18, color: "888888" })
          ],
          tabStops: [{ type: "right", position: 9360 }],
          border: { top: { style: BorderStyle.SINGLE, size: 4, color: BORDER_BLUE, space: 4 } }
        })]
      })
    },
    children: [
      // Title
      new Paragraph({
        children: [new TextRun({ text: "DESIGN DOCUMENT", bold: true, font: "Arial", size: 36, color: DARK_BLUE })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 240, after: 80 }
      }),
      new Paragraph({
        children: [new TextRun({ text: "Project 1: AI-Powered Job Application Helper", font: "Arial", size: 28, color: MID_BLUE })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 60 }
      }),
      new Paragraph({
        children: [new TextRun({ text: "Author: Aashrita Natesan  |  Date: June 2026  |  Type: Personal Portfolio Project", font: "Arial", size: 20, color: "888888" })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 320 }
      }),

      // Section 1
      h1("1. System Architecture Overview"),
      body("The application follows a three-tier architecture: a React single-page application on the frontend, a Python/FastAPI REST API on the backend, and the Claude API as the AI inference layer. All tiers are stateless; no user data is persisted between sessions."),
      spacer(),
      infoBox([
        "Architecture Pattern: Three-Tier (Presentation  →  Application  →  AI Inference)",
        "Deployment: Vercel (frontend, CDN-distributed) + Railway (backend, containerized)",
        "API Style: REST over HTTPS — single POST endpoint per use-case",
        "AI Model: claude-sonnet-4-6 via Anthropic Messages API",
        "State: Stateless per-request; no database; no session storage"
      ]),
      spacer(),

      h2("1.1 Component Diagram (Text Representation)"),
      body("[ Browser (React) ]  →  HTTPS POST  →  [ FastAPI Backend ]  →  Anthropic API  →  [ Claude claude-sonnet-4-6 ]"),
      body("                                             ↓"),
      body("                                    [ PyPDF2 / pdfplumber ]  (resume text extraction)"),
      body("                                             ↓"),
      body("                                    [ python-docx ]  (output .docx generation)"),
      spacer(),

      h2("1.2 Request Lifecycle"),
      twoColTable([
        headerRow("Step", "Description"),
        twoColRow("1. Upload & Input", "User uploads PDF resume and pastes job description in the React UI.", true),
        twoColRow("2. Parse Resume", "FastAPI receives multipart form; PyPDF2/pdfplumber extracts plain text.", false),
        twoColRow("3. Build Prompt", "Backend assembles structured prompt: system instructions + resume text + JD text + target ATS.", true),
        twoColRow("4. Claude Inference", "Prompt sent to Claude API; streaming response returned.", false),
        twoColRow("5. Post-Process", "Backend parses Claude JSON response; generates .docx via python-docx if needed.", true),
        twoColRow("6. Download", "Outputs (.docx / plain text) returned to browser as file downloads.", false)
      ]),
      spacer(),

      // Section 2
      new Paragraph({ children: [new PageBreak()] }),
      h1("2. Frontend Design (React)"),

      h2("2.1 Page Structure"),
      body("The UI is a single-page application with four main views, accessible via a top tab bar:"),
      bullet("Home / Upload — resume PDF upload + job description text area + ATS dropdown"),
      bullet("Resume Output — tailored resume preview + download buttons"),
      bullet("Cover Letter Output — generated cover letter preview + download"),
      bullet("Keyword Gap Report — side-by-side keyword analysis table"),
      spacer(),

      h2("2.2 UI Component Breakdown"),
      threeColTable([
        threeColHeaderRow("Component", "Props / State", "Purpose"),
        threeColRow("FileUpload", "onFile(file), accept='.pdf'", "Drag-and-drop resume PDF ingestion", true),
        threeColRow("JDTextArea", "value, onChange", "Multi-line job description paste field", false),
        threeColRow("ATSSelector", "platform, onChange", "Dropdown: Workday / Greenhouse / Lever / iCIMS", true),
        threeColRow("GenerateButton", "loading, onClick", "Triggers API call; shows spinner during inference", false),
        threeColRow("OutputTabs", "activeTab, outputs", "Switches between Resume / Cover Letter / Gap tabs", true),
        threeColRow("DocumentPreview", "content, format", "Read-only preview of generated text", false),
        threeColRow("DownloadButton", "filename, blob", "Triggers browser download of .docx or .txt", true)
      ]),
      spacer(),

      h2("2.3 UI Screen Descriptions"),
      h3("Screen 1 — Upload & Generate"),
      bullet("Top navbar: logo + ‘AI Job Application Helper’ title"),
      bullet("Left panel (60%): PDF upload zone (dashed border, drag-drop or click), ATS platform dropdown"),
      bullet("Right panel (40%): Job description textarea (labelled ‘Paste Job Description’), character counter"),
      bullet("Bottom: large primary ‘Generate’ button; secondary ‘Analyze Keywords Only’ link"),
      spacer(),
      h3("Screen 2 — Output View"),
      bullet("Three tabs at top: ‘Tailored Resume’  |  ‘Cover Letter’  |  ‘Keyword Gap’"),
      bullet("Main area: scrollable plain-text preview with syntax highlighting for keywords"),
      bullet("Right sidebar: ‘Download .docx’ button + ‘Copy Plain Text’ button"),
      bullet("ATS-formatted output shows field-by-field breakdown with copy icons per field"),
      spacer(),
      h3("Screen 3 — Keyword Gap Report"),
      bullet("Two-column table: ‘Keywords Found’ (green) vs ‘Keywords Missing’ (amber)"),
      bullet("Match score badge at top: e.g. ‘87% Match’ with color-coded ring"),
      bullet("Suggested additions listed below with inline ‘Add to Resume’ action"),
      spacer(),

      // Section 3
      new Paragraph({ children: [new PageBreak()] }),
      h1("3. Backend Design (Python / FastAPI)"),

      h2("3.1 API Endpoints"),
      twoColTable([
        headerRow("Endpoint", "Description"),
        twoColRow("POST /generate/resume", "Accepts resume PDF + JD text + ATS platform. Returns tailored resume as JSON with .docx blob.", true),
        twoColRow("POST /generate/cover-letter", "Accepts same inputs. Returns 3-paragraph cover letter as JSON + .docx blob.", false),
        twoColRow("POST /generate/ats-format", "Accepts resume text + ATS platform. Returns field-structured output JSON.", true),
        twoColRow("POST /analyze/keywords", "Accepts resume text + JD text. Returns gap analysis JSON with match score.", false),
        twoColRow("GET /health", "Health check for Railway deployment monitoring.", true)
      ]),
      spacer(),

      h2("3.2 Request & Response Schemas"),
      h3("POST /generate/resume — Request (multipart/form-data)"),
      infoBox([
        "resume_file   : PDF file (binary)",
        "job_description : string (max 8,000 chars)",
        "ats_platform  : enum [workday | greenhouse | lever | icims | generic]",
        "output_format : enum [docx | plaintext]  (default: docx)"
      ]),
      spacer(),
      h3("POST /generate/resume — Response (application/json)"),
      infoBox([
        "{",
        "  \"status\": \"success\",",
        "  \"resume_text\": \"...\",          // plain text version",
        "  \"docx_base64\": \"...\",          // base64-encoded .docx",
        "  \"keyword_match_pct\": 88,        // 0–100",
        "  \"tokens_used\": 1240",
        "}"
      ]),
      spacer(),

      h2("3.3 Service Layer"),
      twoColTable([
        headerRow("Service", "Responsibility"),
        twoColRow("ResumeParser", "Extracts structured text from PDF using pdfplumber; cleans whitespace.", true),
        twoColRow("PromptBuilder", "Assembles system + user prompt from resume text, JD, and ATS template config.", false),
        twoColRow("ClaudeClient", "Wraps anthropic SDK; handles retries, streaming, and token budget.", true),
        twoColRow("DocxGenerator", "Takes Claude plain-text output; formats and writes .docx via python-docx.", false),
        twoColRow("KeywordAnalyzer", "Parses Claude’s gap analysis JSON; computes match score.", true),
        twoColRow("ATSFormatter", "Maps resume sections to platform-specific field structures.", false)
      ]),
      spacer(),

      // Section 4
      new Paragraph({ children: [new PageBreak()] }),
      h1("4. AI / Prompt Design"),

      h2("4.1 Prompt Architecture"),
      body("Each use-case uses a two-message prompt: a detailed system prompt establishing persona and constraints, followed by a user message containing the actual resume and JD content."),
      spacer(),
      h2("4.2 System Prompt Strategy"),
      infoBox([
        "Role: You are a professional resume writer and career coach with 15 years of experience.",
        "Constraint: Never fabricate experience, skills, or credentials not present in the original resume.",
        "Constraint: Mirror the language and tone of the job description without copying sentences verbatim.",
        "Constraint: Output valid JSON matching the provided schema exactly.",
        "Constraint: Do not include a summary or explanation — output only the structured content."
      ]),
      spacer(),
      h2("4.3 Prompt Chain"),
      twoColTable([
        headerRow("Chain Step", "Description"),
        twoColRow("Step 1: Extract JD Keywords", "Short focused call: extract top 20 required skills/keywords from JD as JSON array.", true),
        twoColRow("Step 2: Score Existing Resume", "Compare extracted keywords against resume; return match score and gap list.", false),
        twoColRow("Step 3: Rewrite Resume", "Full resume rewrite with keyword integration; maintain factual accuracy.", true),
        twoColRow("Step 4: Generate Cover Letter", "Using rewritten resume context + JD, produce 3-paragraph cover letter.", false)
      ]),
      spacer(),
      h2("4.4 Output Format (Claude Response Schema)"),
      infoBox([
        "{",
        "  \"tailored_resume\": {",
        "    \"summary\": \"...\",",
        "    \"experience\": [ { \"company\": \"...\", \"title\": \"...\", \"bullets\": [\"...\"] } ],",
        "    \"skills\": [\"...\"],",
        "    \"education\": [\"...\"]",
        "  },",
        "  \"cover_letter\": \"...\",",
        "  \"keyword_gaps\": [\"...\"],",
        "  \"match_score\": 88",
        "}"
      ]),
      spacer(),

      // Section 5
      new Paragraph({ children: [new PageBreak()] }),
      h1("5. ATS Platform Format Specifications"),

      h2("5.1 Workday"),
      bullet("Experience split into: Employer Name | Job Title | Start Date | End Date | Bullet points (separate text fields)"),
      bullet("Skills: comma-separated list in a single text field"),
      bullet("Education: Institution | Degree | Field of Study | Graduation Year"),
      bullet("Summary: 500-char limit plain text field"),
      spacer(),
      h2("5.2 Greenhouse"),
      bullet("Single resume text upload (plain text or PDF)"),
      bullet("Cover letter in a separate text area field"),
      bullet("Custom questions vary by company — output flagged separately"),
      spacer(),
      h2("5.3 Lever"),
      bullet("Resume uploaded as PDF or .docx attachment"),
      bullet("LinkedIn URL field (not generated by this tool)"),
      bullet("Additional info text box — cover letter pasted here"),
      spacer(),
      h2("5.4 iCIMS"),
      bullet("Section-by-section manual entry similar to Workday"),
      bullet("Experience: Role | Company | City | State | Month/Year – Month/Year | Description"),
      bullet("Skills: multi-select checkbox interface — output lists skills to search for"),
      spacer(),

      // Section 6
      h1("6. Non-Functional Requirements"),
      twoColTable([
        headerRow("Requirement", "Target"),
        twoColRow("Response Time", "Full resume generation in under 60 seconds (Claude streaming)", true),
        twoColRow("File Size Limit", "Resume PDF max 5 MB; JD text max 8,000 characters", false),
        twoColRow("Browser Support", "Latest Chrome, Firefox, Safari, Edge", true),
        twoColRow("Mobile Responsiveness", "Functional on mobile (upload via camera roll on iOS/Android)", false),
        twoColRow("Privacy", "No resume data stored server-side; all processing in-memory per request", true),
        twoColRow("Error Handling", "Graceful fallback if Claude returns malformed JSON (retry once, then plain text mode)", false),
        twoColRow("API Cost Guard", "Token budget cap per request: 8,000 input + 4,000 output tokens max", true)
      ]),
      spacer(),

      // Section 7
      h1("7. Security Considerations"),
      bullet("HTTPS enforced on all endpoints (Vercel and Railway provide TLS by default)"),
      bullet("Claude API key stored as environment variable on Railway — never exposed to frontend"),
      bullet("PDF upload validated: MIME type check + file size limit before parsing"),
      bullet("No user accounts or authentication required for v1 (personal use tool)"),
      bullet("CORS configured to allow only the Vercel frontend domain"),
      spacer(),

      // Section 8
      h1("8. Open Questions & Decisions"),
      twoColTable([
        headerRow("Question", "Current Decision / Notes"),
        twoColRow("Streaming vs. batch Claude response?", "Streaming preferred for better UX; FastAPI supports SSE. Implement in Phase 4.", true),
        twoColRow("Store usage history?", "Out of scope for v1. Future: localStorage for last 3 sessions.", false),
        twoColRow("Multiple file formats for resume input?", "v1: PDF only. Future: .docx input supported via python-docx.", true),
        twoColRow("Rate limiting?", "Railway free tier limits concurrency. No additional rate limiting for personal use.", false)
      ]),
      spacer()
    ]
  }]
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync("Project1_Design_Document.docx", buf);
  console.log("Created Project1_Design_Document.docx");
});
