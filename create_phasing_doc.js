const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, HeadingLevel, BorderStyle, WidthType,
  ShadingType, VerticalAlign, PageNumber, PageBreak, LevelFormat
} = require('/Users/aashritanatesan/.nvm/versions/node/v24.18.0/lib/node_modules/docx');
const fs = require('fs');

const DARK_BLUE = "1B4F72";
const MID_BLUE = "2E4057";
const LIGHT_BLUE = "D6EAF8";
const LIGHTER_BLUE = "EBF5FB";
const BORDER_BLUE = "AED6F1";
const WHITE = "FFFFFF";
const GREEN = "1A7F4B";
const LIGHT_GREEN = "D5F5E3";
const AMBER = "7D6608";
const LIGHT_AMBER = "FEF9E7";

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

function checkItem(done, text) {
  return new Paragraph({
    numbering: { reference: "bullets", level: 0 },
    children: [
      new TextRun({ text: done ? "[x]  " : "[ ]  ", font: "Arial", size: 22, color: done ? GREEN : "888888" }),
      new TextRun({ text, font: "Arial", size: 22 })
    ],
    spacing: { before: 40, after: 40 }
  });
}

function spacer() {
  return new Paragraph({ children: [new TextRun("")], spacing: { before: 60, after: 60 } });
}

function phaseHeader(phase, days, title, color) {
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [1800, 7560],
    rows: [new TableRow({
      children: [
        new TableCell({
          borders: headerBorders,
          width: { size: 1800, type: WidthType.DXA },
          shading: { fill: color || DARK_BLUE, type: ShadingType.CLEAR },
          margins: { top: 120, bottom: 120, left: 180, right: 180 },
          verticalAlign: VerticalAlign.CENTER,
          children: [
            new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: phase, bold: true, color: WHITE, font: "Arial", size: 22 })] }),
            new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: days, color: WHITE, font: "Arial", size: 20 })] })
          ]
        }),
        new TableCell({
          borders: headerBorders,
          width: { size: 7560, type: WidthType.DXA },
          shading: { fill: LIGHT_BLUE, type: ShadingType.CLEAR },
          margins: { top: 120, bottom: 120, left: 180, right: 180 },
          verticalAlign: VerticalAlign.CENTER,
          children: [new Paragraph({ children: [new TextRun({ text: title, bold: true, color: DARK_BLUE, font: "Arial", size: 24 })] })]
        })
      ]
    })]
  });
}

function taskRow(task, deliverable, status, shaded) {
  const fill = shaded ? LIGHTER_BLUE : WHITE;
  const statusColor = status === "Done" ? GREEN : status === "In Progress" ? AMBER : "888888";
  return new TableRow({
    children: [
      new TableCell({
        borders, width: { size: 4200, type: WidthType.DXA },
        shading: { fill, type: ShadingType.CLEAR },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: [new Paragraph({ children: [new TextRun({ text: task, font: "Arial", size: 22 })] })]
      }),
      new TableCell({
        borders, width: { size: 3960, type: WidthType.DXA },
        shading: { fill, type: ShadingType.CLEAR },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: [new Paragraph({ children: [new TextRun({ text: deliverable, font: "Arial", size: 22 })] })]
      }),
      new TableCell({
        borders, width: { size: 1200, type: WidthType.DXA },
        shading: { fill, type: ShadingType.CLEAR },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: status, bold: true, font: "Arial", size: 22, color: statusColor })] })]
      })
    ]
  });
}

function taskHeader() {
  const mkCell = (text, w) => new TableCell({
    borders: headerBorders, width: { size: w, type: WidthType.DXA },
    shading: { fill: MID_BLUE, type: ShadingType.CLEAR },
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [new Paragraph({ children: [new TextRun({ text, bold: true, color: WHITE, font: "Arial", size: 22 })] })]
  });
  return new TableRow({ children: [mkCell("Task", 4200), mkCell("Deliverable", 3960), mkCell("Status", 1200)] });
}

function taskTable(rows) {
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [4200, 3960, 1200],
    rows
  });
}

function infoBox(lines, fillColor, textColor) {
  const children = lines.map(l => new Paragraph({
    children: [new TextRun({ text: l, font: "Arial", size: 22, color: textColor || "000000" })],
    spacing: { before: 40, after: 40 }
  }));
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [9360],
    rows: [new TableRow({
      children: [new TableCell({
        borders,
        shading: { fill: fillColor || LIGHT_BLUE, type: ShadingType.CLEAR },
        margins: { top: 120, bottom: 120, left: 180, right: 180 },
        children
      })]
    })]
  });
}

const doc = new Document({
  numbering: {
    config: [{
      reference: "bullets",
      levels: [{
        level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 720, hanging: 360 } } }
      }]
    }]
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
            new TextRun({ text: "AI-Powered Job Application Helper  |  Phasing Document", font: "Arial", size: 18, color: "888888" }),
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
        children: [new TextRun({ text: "PHASING DOCUMENT", bold: true, font: "Arial", size: 36, color: DARK_BLUE })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 240, after: 80 }
      }),
      new Paragraph({
        children: [new TextRun({ text: "Project 1: AI-Powered Job Application Helper", font: "Arial", size: 28, color: MID_BLUE })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 60 }
      }),
      new Paragraph({
        children: [new TextRun({ text: "Author: Aashrita Natesan  |  Date: June 2026  |  Duration: 10 Days", font: "Arial", size: 20, color: "888888" })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 320 }
      }),

      // Phase overview
      h1("Phase Overview"),
      body("The project is structured into five phases spanning 10 working days. Each phase has a clear gate criterion — the next phase does not begin until the gate is met."),
      spacer(),

      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [1440, 1440, 4200, 2280],
        rows: [
          new TableRow({
            children: [
              new TableCell({ borders: headerBorders, width: { size: 1440, type: WidthType.DXA }, shading: { fill: DARK_BLUE, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: "Phase", bold: true, color: WHITE, font: "Arial", size: 22 })] })] }),
              new TableCell({ borders: headerBorders, width: { size: 1440, type: WidthType.DXA }, shading: { fill: DARK_BLUE, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: "Days", bold: true, color: WHITE, font: "Arial", size: 22 })] })] }),
              new TableCell({ borders: headerBorders, width: { size: 4200, type: WidthType.DXA }, shading: { fill: DARK_BLUE, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: "Focus", bold: true, color: WHITE, font: "Arial", size: 22 })] })] }),
              new TableCell({ borders: headerBorders, width: { size: 2280, type: WidthType.DXA }, shading: { fill: DARK_BLUE, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: "Gate Criterion", bold: true, color: WHITE, font: "Arial", size: 22 })] })] })
            ]
          }),
          ...[
            ["Phase 1", "1 – 2", "Foundation: Setup, Claude API, PDF parsing", "Can call Claude API & extract PDF text", true],
            ["Phase 2", "3 – 5", "Core AI: Resume tailoring + .docx output", "End-to-end resume tailored from real JD", false],
            ["Phase 3", "6 – 7", "Features: Cover letter + ATS formatter", "All 4 use cases produce valid output", true],
            ["Phase 4", "8 – 9", "Frontend: React web app", "UI functional in browser, deployable", false],
            ["Phase 5", "10", "Polish: Testing + deploy + portfolio prep", "Live URL + demo video recorded", true]
          ].map(([ph, days, focus, gate, shaded]) => {
            const fill = shaded ? LIGHTER_BLUE : WHITE;
            return new TableRow({
              children: [
                new TableCell({ borders, width: { size: 1440, type: WidthType.DXA }, shading: { fill, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: ph, bold: true, font: "Arial", size: 22, color: DARK_BLUE })] })] }),
                new TableCell({ borders, width: { size: 1440, type: WidthType.DXA }, shading: { fill, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: days, font: "Arial", size: 22 })] })] }),
                new TableCell({ borders, width: { size: 4200, type: WidthType.DXA }, shading: { fill, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: focus, font: "Arial", size: 22 })] })] }),
                new TableCell({ borders, width: { size: 2280, type: WidthType.DXA }, shading: { fill, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: gate, font: "Arial", size: 20, italics: true })] })] })
              ]
            });
          })
        ]
      }),
      spacer(),

      // Phase 1
      new Paragraph({ children: [new PageBreak()] }),
      phaseHeader("Phase 1", "Days 1 – 2", "Foundation: Project Setup, Claude API, PDF Parsing", "1B4F72"),
      spacer(),
      h2("Objectives"),
      bullet("Initialize GitHub repository and project structure (frontend + backend monorepo)"),
      bullet("Set up Python virtual environment, FastAPI boilerplate, and health check endpoint"),
      bullet("Integrate Anthropic SDK — successfully call Claude API with a test prompt"),
      bullet("Implement PDF resume parsing using pdfplumber — extract clean text from a real resume PDF"),
      bullet("Deploy skeleton FastAPI app to Railway with Claude API key as env variable"),
      spacer(),
      h2("Tasks"),
      taskTable([
        taskHeader(),
        taskRow("Create GitHub repo + folder structure", "Repo with /frontend and /backend dirs", "To Do", true),
        taskRow("FastAPI boilerplate + /health endpoint", "Running local server at localhost:8000", "To Do", false),
        taskRow("Add anthropic SDK + test call", "Hello-world prompt returns response", "To Do", true),
        taskRow("Implement /parse endpoint for PDF", "Returns extracted text JSON from PDF upload", "To Do", false),
        taskRow("Deploy to Railway (env vars configured)", "Live URL returns 200 on /health", "To Do", true),
        taskRow("Write unit test for PDF parser", "Tests pass for sample resume PDF", "To Do", false)
      ]),
      spacer(),
      h2("Gate Check"),
      infoBox([
        "Gate Criterion: Send a real resume PDF to the FastAPI endpoint and receive extracted plain text back.",
        "Evidence: Copy of extracted text pasted into notes + Claude API test response logged."
      ], LIGHT_GREEN),
      spacer(),

      // Phase 2
      phaseHeader("Phase 2", "Days 3 – 5", "Core AI: Resume Tailoring + .docx Output", "2E4057"),
      spacer(),
      h2("Objectives"),
      bullet("Design and test prompt chain: JD keyword extraction → resume rewrite"),
      bullet("Implement PromptBuilder service with system + user prompt templates"),
      bullet("Integrate ClaudeClient wrapper with retry logic and JSON response parsing"),
      bullet("Implement DocxGenerator service — format Claude output into clean .docx"),
      bullet("Create /generate/resume API endpoint end-to-end"),
      bullet("Test with 3 real job descriptions across different industries"),
      spacer(),
      h2("Tasks"),
      taskTable([
        taskHeader(),
        taskRow("Draft system prompt for resume rewriting", "Prompt template file with constraints defined", "To Do", true),
        taskRow("Implement 2-step prompt chain (extract → rewrite)", "Claude produces tailored resume JSON", "To Do", false),
        taskRow("Build ClaudeClient with error handling", "Handles API errors, retries once on failure", "To Do", true),
        taskRow("Build DocxGenerator service", ".docx file generated from Claude JSON output", "To Do", false),
        taskRow("Wire up POST /generate/resume endpoint", "End-to-end: PDF + JD in, .docx out", "To Do", true),
        taskRow("Test with 3 real JDs (tech, finance, PM roles)", "Keyword match scores documented", "To Do", false)
      ]),
      spacer(),
      h2("Prompt Engineering Notes"),
      body("Key prompt constraints to validate during this phase:"),
      bullet("Claude must not invent skills, certifications, or companies not in the original resume"),
      bullet("Rewritten bullets must use active verbs from the JD where authentic parallels exist"),
      bullet("Output JSON must be parseable — validate schema on every test run"),
      bullet("Token budget: target < 4,000 output tokens to keep cost and latency manageable"),
      spacer(),
      h2("Gate Check"),
      infoBox([
        "Gate Criterion: Upload a real resume + paste a real job description. Download a .docx with a",
        "tailored resume that scores >= 80% keyword match vs. the JD. Confirm no fabricated content."
      ], LIGHT_GREEN),
      spacer(),

      // Phase 3
      new Paragraph({ children: [new PageBreak()] }),
      phaseHeader("Phase 3", "Days 6 – 7", "Features: Cover Letter + ATS Formatter + Keyword Analysis", "2E4057"),
      spacer(),
      h2("Objectives"),
      bullet("Implement cover letter generation (UC-2) with 3-paragraph structure"),
      bullet("Implement ATS platform formatter (UC-3) for Workday, Greenhouse, Lever, iCIMS"),
      bullet("Implement keyword gap analysis (UC-4) with match score"),
      bullet("All four API endpoints functional with tested outputs"),
      spacer(),
      h2("Tasks"),
      taskTable([
        taskHeader(),
        taskRow("Cover letter prompt + POST /generate/cover-letter", "3-para cover letter .docx with role specifics", "To Do", true),
        taskRow("ATS field template config for all 4 platforms", "JSON config file per platform (Workday, etc.)", "To Do", false),
        taskRow("POST /generate/ats-format endpoint", "Returns field-by-field structured text per platform", "To Do", true),
        taskRow("Keyword gap analysis logic + match score", "Returns matched/missing keywords + % score", "To Do", false),
        taskRow("POST /analyze/keywords endpoint", "Returns gap JSON parseable by frontend", "To Do", true),
        taskRow("End-to-end test all 4 use cases", "All 4 outputs produced from one test resume + JD", "To Do", false)
      ]),
      spacer(),
      h2("ATS Template Approach"),
      body("Each ATS platform is represented as a JSON config specifying field names, character limits, and input type (text, date, list). The ATSFormatter service maps Claude resume output to these configs."),
      spacer(),
      h2("Gate Check"),
      infoBox([
        "Gate Criterion: All 4 endpoints return valid output for a single test resume + JD.",
        "Evidence: Screenshot of Postman/curl responses for each endpoint saved to project notes."
      ], LIGHT_GREEN),
      spacer(),

      // Phase 4
      phaseHeader("Phase 4", "Days 8 – 9", "Frontend: React Web App", "1B4F72"),
      spacer(),
      h2("Objectives"),
      bullet("Scaffold React app (Vite + TypeScript) with Tailwind CSS for styling"),
      bullet("Build Upload & Generate screen (Screen 1 from design doc)"),
      bullet("Build Output view with tabs for Resume / Cover Letter / ATS / Gap Report"),
      bullet("Connect all frontend calls to FastAPI backend"),
      bullet("Deploy frontend to Vercel with backend URL as env variable"),
      spacer(),
      h2("Tasks"),
      taskTable([
        taskHeader(),
        taskRow("Scaffold React + Vite + TypeScript + Tailwind", "Dev server runs at localhost:5173", "To Do", true),
        taskRow("FileUpload component (drag-drop PDF)", "Accepts PDF, previews filename, ready for submit", "To Do", false),
        taskRow("JDTextArea + ATSSelector + GenerateButton", "Form ready to submit to backend", "To Do", true),
        taskRow("API integration (all 4 calls)", "Real Claude outputs render in browser", "To Do", false),
        taskRow("OutputTabs: Resume / Cover Letter / ATS / Gap", "All tabs switch correctly with correct content", "To Do", true),
        taskRow("Download buttons (.docx + plain text)", "Files download correctly in Chrome + Safari", "To Do", false),
        taskRow("Deploy frontend to Vercel", "Live URL accessible + backend connected", "To Do", true)
      ]),
      spacer(),
      h2("UI Design Decisions"),
      bullet("Color scheme: Navy (#1B4F72) primary, white background, light blue accents — clean and professional"),
      bullet("Loading state: skeleton cards while Claude streams, with live 'Generating...' status text"),
      bullet("Mobile-first layout: single column on mobile, two columns on desktop"),
      bullet("No login required — cookie-free, no tracking, privacy-first"),
      spacer(),
      h2("Gate Check"),
      infoBox([
        "Gate Criterion: Open the Vercel URL on mobile + desktop. Upload a resume PDF, paste a JD,",
        "click Generate, and download a .docx without any console errors."
      ], LIGHT_GREEN),
      spacer(),

      // Phase 5
      new Paragraph({ children: [new PageBreak()] }),
      phaseHeader("Phase 5", "Day 10", "Polish: Testing, Deployment, Portfolio Prep", "1A7F4B"),
      spacer(),
      h2("Objectives"),
      bullet("End-to-end testing with 5 real job applications across different roles"),
      bullet("Fix any bugs found during testing"),
      bullet("Record a short screen-capture demo video (2–3 minutes)"),
      bullet("Write README with setup instructions and architecture diagram"),
      bullet("Prepare portfolio write-up for Claude Corps application"),
      spacer(),
      h2("Tasks"),
      taskTable([
        taskHeader(),
        taskRow("Test with 5 real job applications", "Notes on output quality + any hallucination incidents", "To Do", true),
        taskRow("Bug fixes from testing", "All critical bugs resolved", "To Do", false),
        taskRow("Record demo video (Loom or QuickTime)", "2–3 min walkthrough uploaded to portfolio", "To Do", true),
        taskRow("Write GitHub README", "Setup instructions + live demo link + screenshots", "To Do", false),
        taskRow("Portfolio write-up for Claude Corps", "200-word description of the project + impact", "To Do", true),
        taskRow("Final deployment check (Railway + Vercel)", "Both services healthy + no cold-start issues", "To Do", false)
      ]),
      spacer(),

      // Master checklist
      h1("Master Completion Checklist"),
      body("Track overall project completion against all major deliverables:"),
      spacer(),
      infoBox([
        "Phase 1 — Foundation",
        "  [ ]  GitHub repo initialized",
        "  [ ]  FastAPI health endpoint live on Railway",
        "  [ ]  Claude API integration verified",
        "  [ ]  PDF parsing endpoint functional",
        "",
        "Phase 2 — Core AI",
        "  [ ]  Resume tailoring prompt chain tested",
        "  [ ]  .docx output generated from real resume + JD",
        "  [ ]  POST /generate/resume endpoint live",
        "",
        "Phase 3 — Features",
        "  [ ]  Cover letter generation functional",
        "  [ ]  ATS formatter working for all 4 platforms",
        "  [ ]  Keyword gap analysis with match score",
        "",
        "Phase 4 — Frontend",
        "  [ ]  React app deployed to Vercel",
        "  [ ]  All 4 use cases accessible from UI",
        "  [ ]  Download buttons working on mobile + desktop",
        "",
        "Phase 5 — Polish",
        "  [ ]  5 real applications tested",
        "  [ ]  Demo video recorded",
        "  [ ]  README written",
        "  [ ]  Portfolio write-up complete"
      ], LIGHTER_BLUE),
      spacer(),

      // Risk register
      h1("Risk Register"),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [3000, 1440, 4920],
        rows: [
          new TableRow({
            children: [
              new TableCell({ borders: headerBorders, width: { size: 3000, type: WidthType.DXA }, shading: { fill: DARK_BLUE, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: "Risk", bold: true, color: WHITE, font: "Arial", size: 22 })] })] }),
              new TableCell({ borders: headerBorders, width: { size: 1440, type: WidthType.DXA }, shading: { fill: DARK_BLUE, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: "Likelihood", bold: true, color: WHITE, font: "Arial", size: 22 })] })] }),
              new TableCell({ borders: headerBorders, width: { size: 4920, type: WidthType.DXA }, shading: { fill: DARK_BLUE, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: "Mitigation", bold: true, color: WHITE, font: "Arial", size: 22 })] })] })
            ]
          }),
          ...[
            ["Claude returns malformed JSON", "Medium", "Fallback to plain-text mode; retry once with simplified prompt", true],
            ["Prompt engineering takes longer than expected", "Medium", "Budget an extra day by starting Phase 4 in parallel on Day 7", false],
            ["Railway free tier cold starts cause timeouts", "Low", "Keep backend warm with a scheduled ping; upgrade if needed", true],
            ["PDF with complex layout fails to parse", "Low", "Instruct user to upload a plain-text PDF; accept .txt as fallback", false],
            ["ATS platform changes its field structure", "Low", "Field configs are JSON — easy to update without code changes", true]
          ].map(([risk, likelihood, mitigation, shaded]) => {
            const fill = shaded ? LIGHTER_BLUE : WHITE;
            const lColor = likelihood === "Medium" ? AMBER : likelihood === "High" ? "8B0000" : GREEN;
            return new TableRow({
              children: [
                new TableCell({ borders, width: { size: 3000, type: WidthType.DXA }, shading: { fill, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: risk, font: "Arial", size: 22 })] })] }),
                new TableCell({ borders, width: { size: 1440, type: WidthType.DXA }, shading: { fill, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: likelihood, bold: true, font: "Arial", size: 22, color: lColor })] })] }),
                new TableCell({ borders, width: { size: 4920, type: WidthType.DXA }, shading: { fill, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: mitigation, font: "Arial", size: 22 })] })] })
              ]
            });
          })
        ]
      }),
      spacer()
    ]
  }]
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync("Project1_Phasing_Document.docx", buf);
  console.log("Created Project1_Phasing_Document.docx");
});
