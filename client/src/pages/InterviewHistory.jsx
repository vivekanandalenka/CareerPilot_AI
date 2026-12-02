
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BrainCircuit,
  CalendarDays,
  Clock,
  Eye,
  FileText,
  RotateCcw,
  Search,
  Trophy,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import API from "../lib/api";
import "./InterviewHistory.css";

function InterviewHistory() {
  const navigate = useNavigate();

  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/interviews/history");

        setInterviews(response.data.interviews || []);
      } catch (err) {
        console.error("Interview history error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load interview history. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const filteredInterviews = interviews.filter((interview) => {
    const matchesSearch = interview.role
      ?.toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" || interview.status === filter;

    return matchesSearch && matchesFilter;
  });

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getScoreClass = (score) => {
    if (score >= 8) return "excellent";
    if (score >= 5) return "good";
    return "needs-work";
  };

  const getStatusLabel = (status) => {
    return status === "completed" ? "Completed" : "In Progress";
  };

  return (
    <div className="history-page">
      <div className="history-container">
        <div className="history-header">
          <button
            className="history-back-button"
            onClick={() => navigate("/")}
          >
            <ArrowLeft size={19} />
          </button>

          <div>
            <h1>Interview History</h1>
            <p>Review your previous AI mock interview sessions.</p>
          </div>

          <button
            className="history-new-button"
            onClick={() => navigate("/mock-interview")}
          >
            <BrainCircuit size={18} />
            New Interview
          </button>
        </div>

        <div className="history-stats">
          <div className="history-stat-card">
            <div className="history-stat-icon purple">
              <FileText size={21} />
            </div>
            <div>
              <h3>{interviews.length}</h3>
              <p>Total Interviews</p>
            </div>
          </div>

          <div className="history-stat-card">
            <div className="history-stat-icon green">
              <Trophy size={21} />
            </div>
            <div>
              <h3>
                {interviews.filter(
                  (item) => item.status === "completed"
                ).length}
              </h3>
              <p>Completed</p>
            </div>
          </div>

          <div className="history-stat-card">
            <div className="history-stat-icon orange">
              <Clock size={21} />
            </div>
            <div>
              <h3>
                {interviews.filter(
                  (item) => item.status === "in-progress"
                ).length}
              </h3>
              <p>In Progress</p>
            </div>
          </div>
        </div>

        <div className="history-toolbar">
          <div className="history-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search by job role..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="history-filters">
            <button
              className={filter === "all" ? "active" : ""}
              onClick={() => setFilter("all")}
            >
              All
            </button>

            <button
              className={filter === "completed" ? "active" : ""}
              onClick={() => setFilter("completed")}
            >
              Completed
            </button>

            <button
              className={filter === "in-progress" ? "active" : ""}
              onClick={() => setFilter("in-progress")}
            >
              In Progress
            </button>
          </div>
        </div>

        {loading ? (
          <div className="history-state">
            <div className="history-spinner" />
            <p>Loading your interview history...</p>
          </div>
        ) : error ? (
          <div className="history-state">
            <p className="history-error">{error}</p>
            <button
              className="history-retry-button"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        ) : filteredInterviews.length === 0 ? (
          <div className="history-empty">
            <div className="history-empty-icon">
              <BrainCircuit size={35} />
            </div>

            <h2>
              {interviews.length === 0
                ? "No Interviews Yet"
                : "No Matching Interviews"}
            </h2>

            <p>
              {interviews.length === 0
                ? "Start your first AI mock interview and your sessions will appear here."
                : "Try changing your search or filter."}
            </p>

            {interviews.length === 0 && (
              <button
                className="history-new-button"
                onClick={() => navigate("/mock-interview")}
              >
                <BrainCircuit size={18} />
                Start Your First Interview
              </button>
            )}
          </div>
        ) : (
          <div className="history-list">
            {filteredInterviews.map((interview) => (
              <div className="history-card" key={interview._id}>
                <div className="history-card-main">
                  <div className="history-card-icon">
                    <BrainCircuit size={23} />
                  </div>

                  <div className="history-card-info">
                    <div className="history-card-title">
                      <h3>{interview.role}</h3>

                      <span
                        className={`history-status ${
                          interview.status === "completed"
                            ? "completed"
                            : "in-progress"
                        }`}
                      >
                        {getStatusLabel(interview.status)}
                      </span>
                    </div>

                    <div className="history-meta">
                      <span>{interview.interviewType} Interview</span>
                      <span>{interview.difficulty}</span>
                      <span>
                        {interview.totalQuestions} Questions
                      </span>
                    </div>

                    <div className="history-date">
                      <CalendarDays size={15} />
                      {formatDate(interview.createdAt)}
                    </div>
                  </div>
                </div>

                <div className="history-card-right">
                  {interview.status === "completed" ? (
                    <div
                      className={`history-score ${getScoreClass(
                        interview.overallScore || 0
                      )}`}
                    >
                      <strong>
                        {(interview.overallScore || 0).toFixed(1)}
                      </strong>
                      <span>/ 10</span>
                    </div>
                  ) : (
                    <span className="history-pending">
                      Not completed
                    </span>
                  )}

                  <button
                    className="history-view-button"
                    onClick={() => {
                      if (interview.status === "completed") {
                        navigate(
                          `/mock-interview/results/${interview._id}`
                        );
                      } else {
                        navigate(
                          `/mock-interview/session/${interview._id}`
                        );
                      }
                    }}
                  >
                    <Eye size={16} />
                    {interview.status === "completed"
                      ? "View Results"
                      : "Continue"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="history-footer">
          <p>
            Keep practicing to improve your interview performance.
          </p>

          <button
            onClick={() => navigate("/mock-interview")}
          >
            <RotateCcw size={16} />
            Practice Again
          </button>
        </div>
      </div>
    </div>
  );
}

export default InterviewHistory;
