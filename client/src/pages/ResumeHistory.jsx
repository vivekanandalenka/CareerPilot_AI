
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  FileText,
  Search,
  Eye,
  CalendarDays,
  Target,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import API  from "../lib/api";
import "./ResumeHistory.css";
import { useNavigate } from "react-router-dom";

const ResumeHistory = () => {
  const [resumes, setResumes] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");

  const [selectedResume, setSelectedResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Fetch all resume analyses
  useEffect(() => {
    const fetchResumes = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/resumes/history");
        setResumes(response.data.resumes || []);
      } catch (err) {
        console.error("Resume history error:", err);
        setError(
          err.response?.data?.message ||
          "Unable to load resume history. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchResumes();
  }, []);

  // Search and sort resumes
  const filteredResumes = useMemo(() => {
    const filtered = resumes.filter((resume) =>
      (resume.originalName || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    );

    return filtered.sort((a, b) => {
      if (sortOrder === "highest") {
        return (b.score || 0) - (a.score || 0);
      }

      if (sortOrder === "lowest") {
        return (a.score || 0) - (b.score || 0);
      }

      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [resumes, searchTerm, sortOrder]);

  // Open a particular resume report
  const handleViewResume = async (resumeId) => {
    try {
      setDetailsLoading(true);
      setError("");

      const response = await API.get(`/resumes/${resumeId}`);
      setSelectedResume(response.data.resume);
    } catch (err) {
      console.error("Resume details error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load this resume analysis."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const renderList = (items) => {
    if (!Array.isArray(items) || items.length === 0) {
      return <p className="rh-empty-text">No information available.</p>;
    }

    return (
      <ul className="rh-report-list">
        {items.map((item, index) => (
          <li key={index}>
            {typeof item === "string"
              ? item
              : item.name || item.skill || item.title || JSON.stringify(item)}
          </li>
        ))}
      </ul>
    );
  };

  // Individual resume report
  if (selectedResume) {
    const analysis = selectedResume.analysis || {};

    return (
      <div className="resume-history-page">
        <div className="rh-page-header">
          <button
            className="rh-back-button"
            onClick={() => setSelectedResume(null)}
          >
            <ArrowLeft size={18} />
            Back to Resume History
          </button>

          <h1>Resume Analysis Report</h1>
          <p>Review your AI-powered resume feedback.</p>
        </div>

        <div className="rh-report-header">
          <div className="rh-report-file">
            <div className="rh-file-icon">
              <FileText size={25} />
            </div>

            <div>
              <h2>{selectedResume.originalName}</h2>
              <p>
                Analyzed on{" "}
                {new Date(selectedResume.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="rh-report-score">
            <span>Resume Score</span>
            <strong>{selectedResume.score ?? 0}/100</strong>
          </div>
        </div>

        {analysis.summary && (
          <section className="rh-report-section">
            <h3>Professional Summary</h3>
            <p>{analysis.summary}</p>
          </section>
        )}

        <div className="rh-report-grid">
          <section className="rh-report-section">
            <h3>Skills</h3>
            {renderList(analysis.skills)}
          </section>

          <section className="rh-report-section">
            <h3>Strengths</h3>
            {renderList(analysis.strengths)}
          </section>

          <section className="rh-report-section">
            <h3>Areas to Improve</h3>
            {renderList(analysis.weaknesses)}
          </section>

          <section className="rh-report-section">
            <h3>Suggestions</h3>
            {renderList(analysis.suggestions)}
          </section>

          <section className="rh-report-section">
            <h3>Recommended Roles</h3>
            {renderList(analysis.recommendedRoles)}
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="resume-history-page">
      <div className="rh-page-header">
        <div>
            <button
  className="rh-back-button"
  onClick={() => navigate("/resume-analyzer")}
>
  <ArrowLeft size={18} />
  Back to Resume Analyzer
</button>
          <h1>Resume History</h1>
          <p>View and manage your previous AI resume analyses.</p>
        </div>

        <div className="rh-total-card">
          <FileText size={22} />
          <div>
            <strong>{resumes.length}</strong>
            <span>Resumes Analyzed</span>
          </div>
        </div>
      </div>

      <div className="rh-toolbar">
        <div className="rh-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search resume by filename..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          className="rh-sort"
        >
          <option value="newest">Newest First</option>
          <option value="highest">Highest Score</option>
          <option value="lowest">Lowest Score</option>
        </select>
      </div>

      {error && (
        <div className="rh-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {loading || detailsLoading ? (
        <div className="rh-loading">
          <LoaderCircle size={30} className="rh-spinner" />
          <p>{detailsLoading ? "Loading resume report..." : "Loading resume history..."}</p>
        </div>
      ) : resumes.length === 0 ? (
        <div className="rh-empty">
          <FileText size={45} />
          <h3>No resumes analyzed yet</h3>
          <p>Upload your first resume to get AI-powered feedback.</p>
        </div>
      ) : filteredResumes.length === 0 ? (
        <div className="rh-empty">
          <Search size={40} />
          <h3>No matching resumes</h3>
          <p>Try searching with a different filename.</p>
        </div>
      ) : (
        <div className="rh-resume-list">
          {filteredResumes.map((resume) => (
            <div className="rh-resume-card" key={resume._id}>
              <div className="rh-resume-main">
                <div className="rh-file-icon">
                  <FileText size={24} />
                </div>

                <div className="rh-resume-info">
                  <h3>{resume.originalName || "Resume.pdf"}</h3>
                  <p>
                    <CalendarDays size={15} />
                    {new Date(resume.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="rh-resume-score">
                <Target size={17} />
                <strong>{resume.score ?? 0}/100</strong>
                <span>Score</span>
              </div>

              <button
                className="rh-view-button"
                onClick={() => handleViewResume(resume._id)}
              >
                <Eye size={17} />
                View Report
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ResumeHistory;
