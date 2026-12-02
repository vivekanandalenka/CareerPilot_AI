
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BrainCircuit,
  Search,
  Target,
  TrendingUp,
  BookOpen,
  CheckCircle2,
  Clock,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import API from "../lib/api";
import "./SkillGapHistory.css";

function SkillGapHistory() {
  const navigate = useNavigate();

  const [skillGaps, setSkillGaps] = useState([]);
  const [filteredGaps, setFilteredGaps] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/skill-gap/history");

      const data = response.data.skillGaps || [];

      setSkillGaps(data);
      setFilteredGaps(data);
    } catch (err) {
      console.error("Skill gap history error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load skill gap history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const filtered = skillGaps.filter((item) =>
      item.targetRole?.toLowerCase().includes(search.toLowerCase())
    );

    setFilteredGaps(filtered);
  }, [search, skillGaps]);

  const totalAnalyses = skillGaps.length;

  const averageMatch = totalAnalyses
    ? Math.round(
        skillGaps.reduce(
          (total, item) => total + (item.skillMatchPercentage || 0),
          0
        ) / totalAnalyses
      )
    : 0;

  const totalCompletedWeeks = skillGaps.reduce(
    (total, item) =>
      total +
      (item.analysis?.learningRoadmap || []).filter(
        (week) => week.completed
      ).length,
    0
  );

  const toggleDetails = (id) => {
    setExpandedId((previous) => (previous === id ? null : id));
  };

  const getProgress = (item) => {
    const roadmap = item.analysis?.learningRoadmap || [];

    if (!roadmap.length) return 0;

    const completed = roadmap.filter((week) => week.completed).length;

    return Math.round((completed / roadmap.length) * 100);
  };

  if (loading) {
    return (
      <div className="sgh-page sgh-center">
        <LoaderCircle className="sgh-spinner" size={38} />
        <p>Loading skill gap history...</p>
      </div>
    );
  }

  return (
    <div className="sgh-page">
      <div className="sgh-header">
        <button
          className="sgh-back-button"
          onClick={() => navigate("/skill-gap-analysis")}
        >
          <ArrowLeft size={18} />
          Back to Skill Gap Analysis
        </button>

        <div className="sgh-title-row">
          <div className="sgh-title-icon">
            <BrainCircuit size={28} />
          </div>

          <div>
            <h1>Skill Gap History</h1>
            <p>Track your previous skill analyses and learning progress.</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="sgh-error">
          <AlertCircle size={19} />
          {error}
          <button onClick={fetchHistory}>Retry</button>
        </div>
      )}

      <div className="sgh-stats">
        <div className="sgh-stat-card">
          <div className="sgh-stat-icon purple">
            <Target size={22} />
          </div>
          <div>
            <span>Total Analyses</span>
            <h2>{totalAnalyses}</h2>
          </div>
        </div>

        <div className="sgh-stat-card">
          <div className="sgh-stat-icon green">
            <TrendingUp size={22} />
          </div>
          <div>
            <span>Average Skill Match</span>
            <h2>{averageMatch}%</h2>
          </div>
        </div>

        <div className="sgh-stat-card">
          <div className="sgh-stat-icon blue">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <span>Completed Weeks</span>
            <h2>{totalCompletedWeeks}</h2>
          </div>
        </div>
      </div>

      <div className="sgh-content">
        <div className="sgh-content-header">
          <div>
            <h2>Your Analysis Reports</h2>
            <p>{filteredGaps.length} reports found</p>
          </div>

          <div className="sgh-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search by job role..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {filteredGaps.length === 0 ? (
          <div className="sgh-empty">
            <BookOpen size={42} />
            <h3>No Skill Gap Reports Found</h3>
            <p>
              {search
                ? "Try searching with another job role."
                : "Your completed skill gap analyses will appear here."}
            </p>

            {!search && (
              <button
                onClick={() => navigate("/skill-gap-analysis")}
              >
                Create Your First Analysis
              </button>
            )}
          </div>
        ) : (
          <div className="sgh-list">
            {filteredGaps.map((item) => {
              const roadmap =
                item.analysis?.learningRoadmap || [];

              const progress = getProgress(item);

              const isExpanded = expandedId === item._id;

              return (
                <div className="sgh-report-card" key={item._id}>
                  <div className="sgh-report-top">
                    <div className="sgh-role-info">
                      <div className="sgh-role-icon">
                        <BrainCircuit size={22} />
                      </div>

                      <div>
                        <h3>{item.targetRole}</h3>
                        <span className="sgh-level">
                          {item.experienceLevel} Level
                        </span>
                      </div>
                    </div>

                    <div className="sgh-match">
                      <strong>
                        {item.skillMatchPercentage || 0}%
                      </strong>
                      <span>Skill Match</span>
                    </div>
                  </div>

                  <div className="sgh-report-info">
                    <div>
                      <span>Current Skills</span>
                      <strong>
                        {item.currentSkills?.length || 0}
                      </strong>
                    </div>

                    <div>
                      <span>Matched Skills</span>
                      <strong>
                        {item.matchedSkills?.length || 0}
                      </strong>
                    </div>

                    <div>
                      <span>Missing Skills</span>
                      <strong>
                        {item.missingSkills?.length || 0}
                      </strong>
                    </div>

                    <div>
                      <span>Created</span>
                      <strong>
                        {new Date(item.createdAt).toLocaleDateString()}
                      </strong>
                    </div>
                  </div>

                  <div className="sgh-progress-section">
                    <div className="sgh-progress-label">
                      <span>Learning Roadmap Progress</span>
                      <strong>{progress}%</strong>
                    </div>

                    <div className="sgh-progress-track">
                      <div
                        className="sgh-progress-fill"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <span className="sgh-progress-count">
                      {roadmap.filter((week) => week.completed).length} of{" "}
                      {roadmap.length} weeks completed
                    </span>
                  </div>

                  <button
                    className="sgh-details-button"
                    onClick={() => toggleDetails(item._id)}
                  >
                    {isExpanded ? "Hide Report" : "View Full Report"}

                    {isExpanded ? (
                      <ChevronUp size={18} />
                    ) : (
                      <ChevronDown size={18} />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="sgh-expanded">
                      <div className="sgh-detail-section">
                        <h4>AI Summary</h4>
                        <p>
                          {item.analysis?.summary ||
                            "No summary available."}
                        </p>
                      </div>

                      <div className="sgh-detail-section">
                        <h4>Matched Skills</h4>
                        <div className="sgh-tags">
                          {(item.matchedSkills || []).map(
                            (skill, index) => (
                              <span
                                className="sgh-tag matched"
                                key={index}
                              >
                                <CheckCircle2 size={14} />
                                {skill}
                              </span>
                            )
                          )}
                        </div>
                      </div>

                      <div className="sgh-detail-section">
                        <h4>Missing Skills</h4>
                        <div className="sgh-tags">
                          {(item.missingSkills || []).map(
                            (skill, index) => (
                              <span
                                className="sgh-tag missing"
                                key={index}
                              >
                                {skill}
                              </span>
                            )
                          )}
                        </div>
                      </div>

                      <div className="sgh-detail-section">
                        <h4>AI Recommendations</h4>
                        <ul className="sgh-recommendations">
                          {(item.analysis?.recommendations || []).map(
                            (recommendation, index) => (
                              <li key={index}>{recommendation}</li>
                            )
                          )}
                        </ul>
                      </div>

                      <div className="sgh-detail-section">
                        <h4>Learning Roadmap</h4>

                        {roadmap.length === 0 ? (
                          <p>No roadmap available.</p>
                        ) : (
                          <div className="sgh-roadmap">
                            {roadmap.map((week, index) => (
                              <div
                                className={`sgh-roadmap-item ${
                                  week.completed ? "completed" : ""
                                }`}
                                key={index}
                              >
                                <div className="sgh-week-icon">
                                  {week.completed ? (
                                    <CheckCircle2 size={19} />
                                  ) : (
                                    <Clock size={19} />
                                  )}
                                </div>

                                <div>
                                  <span>Week {week.week}</span>
                                  <h5>{week.topic}</h5>
                                  <p>{week.description}</p>

                                  <div className="sgh-tags">
                                    {(week.skills || []).map(
                                      (skill, skillIndex) => (
                                        <span
                                          className="sgh-tag"
                                          key={skillIndex}
                                        >
                                          {skill}
                                        </span>
                                      )
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default SkillGapHistory;
