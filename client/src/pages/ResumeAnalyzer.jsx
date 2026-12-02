
import { useEffect, useState, useRef } from "react";
import {
  ArrowLeft,
  BrainCircuit,
  CheckCircle2,
  FileText,
  FileUp,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  AlertCircle,
  Download,
} from "lucide-react";

import jsPDF from "jspdf";

import "./ResumeAnalyzer.css";

import { useNavigate } from "react-router-dom";
import API from "../lib/api";

function ResumeAnalyzer() {
  const navigate = useNavigate();

  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const resultsRef = useRef(null);

  // Fetch previous resume analyses
  const fetchHistory = async () => {
    try {
      const response = await API.get("/resumes/history");
      setHistory(response.data.resumes || []);
    } catch (error) {
      console.error("Resume history error:", error);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // Select PDF file
  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    setError("");
    setResult(null);

    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (
      file.type !== "application/pdf" ||
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please select a valid PDF file.");
      setSelectedFile(null);
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5 MB.");
      setSelectedFile(null);
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  };

  // Upload and analyze resume
  const handleAnalyze = async () => {
    if (!selectedFile) {
      setError("Please select your resume first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("resume", selectedFile);

      const response = await API.post(
        "/resumes/analyze",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setResult(response.data.resume);

      setTimeout(() => {
        resultsRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);

      setSelectedFile(null);

      await fetchHistory();
    } catch (error) {
      console.error("Resume analysis error:", error);

      setError(
        error.response?.data?.message ||
        "Unable to analyze your resume. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Open previous analysis
  const openHistory = async (resumeId) => {
    try {
      setError("");

      const response = await API.get(`/resumes/${resumeId}`);
      setResult(response.data.resume);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to load this resume analysis."
      );
    }
  };

  const analysis = result?.analysis;

  const getScoreLabel = (score) => {
    if (score >= 85) return "Excellent";
    if (score >= 70) return "Good";
    if (score >= 50) return "Needs Improvement";
    return "Needs Attention";
  };

  // Download resume analysis as PDF
  const handleDownloadReport = () => {
    if (!result || !analysis) return;

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    const margin = 18;
    const contentWidth = pageWidth - margin * 2;

    let y = 20;

    // Check page space before writing
    const checkPageSpace = (requiredHeight = 10) => {
      if (y + requiredHeight > pageHeight - 20) {
        doc.addPage();
        y = 20;
      }
    };

    // Add paragraph with automatic line wrapping
    const addParagraph = (text, options = {}) => {
      if (!text) return;

      const {
        fontSize = 10,
        color = [55, 65, 81],
        spacing = 5,
      } = options;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(fontSize);
      doc.setTextColor(...color);

      const lines = doc.splitTextToSize(
        String(text),
        contentWidth
      );

      lines.forEach((line) => {
        checkPageSpace(6);
        doc.text(line, margin, y);
        y += spacing;
      });

      y += 2;
    };

    // Add section heading
    const addSection = (heading) => {
      checkPageSpace(18);

      y += 5;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.setTextColor(30, 64, 175);

      doc.text(heading, margin, y);

      y += 8;

      doc.setDrawColor(220, 226, 235);
      doc.line(margin, y - 4, pageWidth - margin, y - 4);
    };

    // Add bullet list
    const addBulletList = (items) => {
      if (!Array.isArray(items) || items.length === 0) {
        addParagraph("No information available.");
        return;
      }

      items.forEach((item) => {
        const lines = doc.splitTextToSize(
          String(item),
          contentWidth - 7
        );

        lines.forEach((line, index) => {
          checkPageSpace(6);

          doc.setFont("helvetica", "normal");
          doc.setFontSize(10);
          doc.setTextColor(55, 65, 81);

          if (index === 0) {
            doc.text("-", margin + 2, y);
          }

          doc.text(line, margin + 7, y);
          y += 5;
        });

        y += 2;
      });
    };

    // Report title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(21);
    doc.setTextColor(30, 64, 175);
    doc.text("Resume Analysis Report", margin, y);

    y += 9;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);

    doc.text(
      "Generated by CareerPilot AI",
      margin,
      y
    );

    y += 10;

    doc.setDrawColor(203, 213, 225);
    doc.line(margin, y, pageWidth - margin, y);

    y += 10;

    // Resume information
    addParagraph(`Resume: ${result.originalName || "Resume"}`);

    addParagraph(
      `Report Date: ${new Date(
        result.createdAt || Date.now()
      ).toLocaleDateString("en-IN")}`
    );

    // Resume score
    addSection("Overall Resume Score");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(25);
    doc.setTextColor(30, 64, 175);

    doc.text(
      `${result.score ?? 0}/100`,
      margin,
      y
    );

    y += 9;

    addParagraph(getScoreLabel(result.score ?? 0), {
      fontSize: 11,
      color: [22, 163, 74],
    });

    // Summary
    addSection("Resume Summary");

    addParagraph(
      analysis.summary || "No summary available."
    );

    // Detected Skills
    addSection("Detected Skills");

    addBulletList(analysis.skills);

    // Recommended Roles
    addSection("Recommended Roles");

    addBulletList(analysis.recommendedRoles);

    // Strengths
    addSection("Strengths");

    addBulletList(analysis.strengths);

    // Weaknesses
    addSection("Areas to Improve");

    addBulletList(analysis.weaknesses);

    // AI Suggestions
    addSection("AI Improvement Suggestions");

    addBulletList(analysis.suggestions);

    // Footer on every page
    const totalPages = doc.internal.getNumberOfPages();

    for (let page = 1; page <= totalPages; page++) {
      doc.setPage(page);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);

      doc.text(
        "CareerPilot AI - Resume Analysis Report",
        margin,
        pageHeight - 10
      );

      doc.text(
        `Page ${page} of ${totalPages}`,
        pageWidth - margin,
        pageHeight - 10,
        { align: "right" }
      );
    }

    // Create safe PDF filename
    const fileName = (result.originalName || "resume")
      .replace(/\.pdf$/i, "")
      .replace(/[^a-z0-9-_]/gi, "_");

    doc.save(`${fileName}-analysis-report.pdf`);
  };

  return (
    <div className="resume-page">
      <div className="resume-page-header">
        <button
          className="resume-back-button"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="resume-title-row">
          <div>
            <div className="resume-eyebrow">
              <Sparkles size={15} />
              AI-POWERED CAREER TOOL
            </div>

            <h1>Resume Analyzer</h1>

            <p>
              Get intelligent feedback and discover how to improve your
              resume with AI.
            </p>
          </div>

          <div className="resume-header-actions">
            <button
              className="resume-history-header-button"
              onClick={() => navigate("/resume-history")}
            >
              <FileText size={18} />
              History
            </button>

            <div className="resume-title-icon">
              <BrainCircuit size={34} />
            </div>
          </div>
        </div>
      </div>

      {/* UPLOAD SECTION */}

      <section className="resume-upload-card">
        <div className="resume-section-title">
          <div className="resume-section-icon">
            <FileUp size={21} />
          </div>

          <div>
            <h2>Upload your resume</h2>
            <p>Upload a PDF file to begin your AI analysis.</p>
          </div>
        </div>

        <label
          className={`resume-dropzone ${
            selectedFile ? "resume-file-selected" : ""
          }`}
          htmlFor="resume-upload"
        >
          <input
            id="resume-upload"
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            disabled={loading}
            hidden
          />

          <div className="resume-upload-icon">
            {selectedFile ? (
              <CheckCircle2 size={30} />
            ) : (
              <FileUp size={30} />
            )}
          </div>

          {selectedFile ? (
            <>
              <h3>{selectedFile.name}</h3>
              <p>
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB · PDF
                document
              </p>
            </>
          ) : (
            <>
              <h3>Click to upload your resume</h3>
              <p>Choose a PDF file from your device</p>
            </>
          )}

          <span className="resume-browse-text">
            {selectedFile ? "Choose another file" : "Browse Files"}
          </span>
        </label>

        <div className="resume-upload-info">
          <span>
            <ShieldCheck size={16} />
            Your resume is private
          </span>

          <span>PDF only</span>
          <span>Maximum 5 MB</span>
        </div>

        {error && (
          <div className="resume-error">
            <AlertCircle size={17} />
            {error}
          </div>
        )}

        <button
          className="resume-analyze-button"
          onClick={handleAnalyze}
          disabled={!selectedFile || loading}
        >
          {loading ? (
            <>
              <LoaderCircle className="resume-spin" size={19} />
              Analyzing Resume...
            </>
          ) : (
            <>
              <Sparkles size={18} />
              Analyze My Resume
            </>
          )}
        </button>

        {loading && (
          <p className="resume-loading-text">
            AI is reviewing your resume. This may take a little time.
          </p>
        )}
      </section>

      {/* ANALYSIS RESULT */}

      {result && analysis && (
        <section
          className="resume-results"
          ref={resultsRef}
        >
          <div className="resume-result-heading">
            <div>
              <span className="resume-eyebrow">
                <CheckCircle2 size={15} />
                ANALYSIS COMPLETED
              </span>

              <h2>Your Resume Report</h2>

              <p>{result.originalName}</p>
            </div>

            <div className="resume-result-actions">
              <button
                className="resume-new-button"
                onClick={handleDownloadReport}
              >
                <Download size={16} />
                Download PDF
              </button>

              <button
                className="resume-new-button"
                onClick={() => {
                  setResult(null);
                  setError("");
                }}
              >
                <RefreshCw size={16} />
                New Analysis
              </button>
            </div>
          </div>

          {/* SCORE */}

          <div className="resume-score-card">
            <div
              className="resume-score-circle"
              style={{
                "--score": `${result.score}%`,
              }}
            >
              <div className="resume-score-inner">
                <strong>{result.score}</strong>
                <span>/100</span>
              </div>
            </div>

            <div className="resume-score-content">
              <span className="resume-score-label">
                <TrendingUp size={16} />
                YOUR RESUME SCORE
              </span>

              <h2>{getScoreLabel(result.score)}</h2>

              <p>{analysis.summary}</p>
            </div>
          </div>

          {/* SKILLS */}

          <div className="resume-result-grid">
            <div className="resume-result-card">
              <h3>
                <BrainCircuit size={19} />
                Detected Skills
              </h3>

              <div className="resume-skill-list">
                {analysis.skills?.length ? (
                  analysis.skills.map((skill, index) => (
                    <span className="resume-skill-tag" key={index}>
                      {skill}
                    </span>
                  ))
                ) : (
                  <p>No skills detected.</p>
                )}
              </div>
            </div>

            <div className="resume-result-card">
              <h3>
                <Target size={19} />
                Recommended Roles
              </h3>

              <ul className="resume-result-list">
                {analysis.recommendedRoles?.map((role, index) => (
                  <li key={index}>{role}</li>
                ))}
              </ul>
            </div>

            <div className="resume-result-card">
              <h3>
                <CheckCircle2 size={19} />
                Strengths
              </h3>

              <ul className="resume-result-list">
                {analysis.strengths?.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="resume-result-card">
              <h3>
                <AlertCircle size={19} />
                Areas to Improve
              </h3>

              <ul className="resume-result-list">
                {analysis.weaknesses?.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="resume-result-card resume-suggestions-card">
              <h3>
                <Sparkles size={19} />
                AI Improvement Suggestions
              </h3>

              <ul className="resume-result-list">
                {analysis.suggestions?.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* HISTORY */}

      <section className="resume-history-section">
        <div className="resume-history-heading">
          <div>
            <h2>Previous Analyses</h2>
            <p>Review your previously analyzed resumes.</p>
          </div>

          <span className="resume-history-count">
            {history.length} Reports
          </span>
        </div>

        {historyLoading ? (
          <p className="resume-empty-state">Loading history...</p>
        ) : history.length === 0 ? (
          <div className="resume-empty-state">
            <FileText size={30} />
            <h3>No resume history yet</h3>
            <p>Your completed AI analyses will appear here.</p>
          </div>
        ) : (
          <div className="resume-history-list">
            {history.map((item) => (
              <div className="resume-history-item" key={item._id}>
                <div className="resume-history-file-icon">
                  <FileText size={21} />
                </div>

                <div className="resume-history-info">
                  <h4>{item.originalName}</h4>
                  <p>
                    {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="resume-history-score">
                  <strong>{item.score}/100</strong>
                  <span>Score</span>
                </div>

                <button
                  className="resume-history-open"
                  onClick={() => openHistory(item._id)}
                >
                  View Report
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default ResumeAnalyzer;
