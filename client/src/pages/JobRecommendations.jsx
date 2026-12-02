
import { useEffect, useState } from "react";

import {
  ArrowLeft,
  BriefcaseBusiness,
  MapPin,
  Search,
  Sparkles,
  Target,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  RefreshCw,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  Award,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import API from "../lib/api";
import "./JobRecommendations.css";

function JobRecommendations() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [workMode, setWorkMode] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingJobId, setSavingJobId] = useState(null);
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    fetchRecommendations();
    fetchSavedJobs();
  }, []);

  // Fetch AI job recommendations with work mode filter
  const fetchRecommendations = async (selectedWorkMode = workMode) => {
    try {
      setLoading(true);
      setError("");

      const params = {};

      if (selectedWorkMode !== "All") {
        params.workMode = selectedWorkMode;
      }

      const response = await API.get("/jobs/recommendations", {
        params,
      });

      setJobs(response.data.recommendations || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load job recommendations."
      );
    } finally {
      setLoading(false);
    }
  };

  // Handle work mode selection
  const handleWorkModeChange = (value) => {
    setWorkMode(value);
    fetchRecommendations(value);
  };

  // Fetch saved jobs
  const fetchSavedJobs = async () => {
    try {
      const response = await API.get("/saved-jobs");

      setSavedJobs(response.data.savedJobs || []);
    } catch (err) {
      console.error("Failed to fetch saved jobs:", err);
    }
  };

  // Check whether a job is already saved
  const getSavedJob = (jobId) => {
    return savedJobs.find(
      (savedJob) => savedJob.jobId?._id === jobId
    );
  };

  // Save or remove a job
  const handleSaveJob = async (job) => {
    try {
      setSavingJobId(job._id);
      setSaveMessage("");

      const existingSavedJob = getSavedJob(job._id);

      if (existingSavedJob) {
        await API.delete(
          `/saved-jobs/${existingSavedJob._id}`
        );

        setSavedJobs((previous) =>
          previous.filter(
            (item) => item._id !== existingSavedJob._id
          )
        );

        setSaveMessage("Job removed from saved jobs.");
      } else {
        const response = await API.post(
          `/saved-jobs/${job._id}`
        );

        setSavedJobs((previous) => [
          ...previous,
          {
            _id: response.data.savedJob._id,
            jobId: { _id: job._id },
          },
        ]);

        setSaveMessage("Job saved successfully!");
      }
    } catch (err) {
      setSaveMessage(
        err.response?.data?.message ||
          "Unable to update saved job. Please try again."
      );

      fetchSavedJobs();
    } finally {
      setSavingJobId(null);
    }
  };

  // Search jobs
  const filteredJobs = jobs.filter((job) => {
    const searchValue = search.toLowerCase();

    return (
      job.title?.toLowerCase().includes(searchValue) ||
      job.company?.toLowerCase().includes(searchValue) ||
      job.requiredSkills?.some((skill) =>
        skill.toLowerCase().includes(searchValue)
      )
    );
  });

  const getMatchColor = (percentage) => {
    if (percentage >= 75) return "excellent";
    if (percentage >= 45) return "moderate";
    return "low";
  };

  const getRankingLabel = (score) => {
    if (score >= 80) return "Excellent Fit";
    if (score >= 60) return "Good Fit";
    if (score >= 40) return "Moderate Fit";
    return "Low Fit";
  };

  const getBreakdownValue = (value) => {
    return value === null || value === undefined
      ? "Not Set"
      : `${value}%`;
  };

  if (loading) {
    return (
      <div className="job-rec-loading">
        <LoaderCircle size={38} className="job-rec-spinner" />
        <p>Finding the best jobs for you...</p>
      </div>
    );
  }

  return (
    <div className="job-rec-page">
      <div className="job-rec-container">

        <button
          className="job-rec-back"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="job-rec-header">

          <div className="job-rec-header-icon">
            <BriefcaseBusiness size={30} />
          </div>

          <div className="job-rec-header-content">
            <span className="job-rec-eyebrow">
              <Sparkles size={14} />
              AI-POWERED CAREER MATCHING
            </span>

            <h1>Job Recommendations</h1>

            <p>
              Discover opportunities that match your skills
              and career goals.
            </p>
          </div>

          <button
            className="job-rec-saved-button"
            onClick={() => navigate("/saved-jobs")}
          >
            <BookmarkCheck size={19} />
            Saved Jobs
            <span>{savedJobs.length}</span>
          </button>

        </div>

        <div className="job-rec-stats">
          <div className="job-rec-stat-card">
            <BriefcaseBusiness size={21} />
            <div>
              <h3>{jobs.length}</h3>
              <p>Recommended Jobs</p>
            </div>
          </div>

          <div className="job-rec-stat-card">
            <Target size={21} />
            <div>
              <h3>
                {jobs.length > 0
                  ? Math.round(
                      jobs.reduce(
                        (total, job) =>
                          total + job.matchPercentage,
                        0
                      ) / jobs.length
                    )
                  : 0}
                %
              </h3>
              <p>Average Skill Match</p>
            </div>
          </div>

          <div className="job-rec-stat-card">
            <CheckCircle2 size={21} />
            <div>
              <h3>
                {
                  jobs.filter(
                    (job) => job.matchPercentage >= 75
                  ).length
                }
              </h3>
              <p>Strong Skill Matches</p>
            </div>
          </div>
        </div>

        {/* Search and Work Mode Filters */}
        <div className="job-rec-search-section">

          <div className="job-rec-search">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search job title, company or skill..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="job-rec-work-mode">
            <label htmlFor="workMode">
              Work Mode
            </label>

            <select
              id="workMode"
              value={workMode}
              onChange={(e) =>
                handleWorkModeChange(e.target.value)
              }
            >
              <option value="All">All Work Modes</option>
              <option value="Remote">Remote</option>
              <option value="On-site">On-site</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>

          <button
            className="job-rec-refresh"
            onClick={fetchRecommendations}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

        </div>

        {saveMessage && (
          <div className="job-rec-save-message">
            <CheckCircle2 size={18} />
            <span>{saveMessage}</span>
          </div>
        )}

        {error && (
          <div className="job-rec-error">
            <AlertCircle size={19} />
            <span>{error}</span>

            {error.toLowerCase().includes("skills") && (
              <button onClick={() => navigate("/my-skills")}>
                Add Skills
              </button>
            )}
          </div>
        )}

        {!error && filteredJobs.length === 0 && (
          <div className="job-rec-empty">
            <BriefcaseBusiness size={45} />

            <h2>
              {jobs.length === 0
                ? "No job recommendations available"
                : "No matching jobs found"}
            </h2>

            <p>
              {jobs.length === 0
                ? "Please check back when jobs have been added."
                : "Try searching with a different keyword or work mode."}
            </p>

            {jobs.length === 0 && (
              <button onClick={() => navigate("/my-skills")}>
                <Target size={17} />
                Manage My Skills
              </button>
            )}
          </div>
        )}

        <div className="job-rec-list">
          {filteredJobs.map((job) => {
            const savedJob = getSavedJob(job._id);
            const isSaved = Boolean(savedJob);
            const isSaving = savingJobId === job._id;

            return (
              <div className="job-rec-card" key={job._id}>

                <div className="job-rec-card-top">
                  <div className="job-rec-company-icon">
                    <BriefcaseBusiness size={23} />
                  </div>

                  <div className="job-rec-title">
                    <h2>{job.title}</h2>
                    <p>{job.company}</p>
                  </div>

                  <div className="job-rec-score-group">

                    <div className="job-rec-ranking">
                      <Award size={18} />
                      <strong>
                        {job.rankingScore ?? job.matchPercentage}%
                      </strong>
                      <span>Overall Fit</span>
                    </div>

                    <div
                      className={`job-rec-match ${getMatchColor(
                        job.matchPercentage
                      )}`}
                    >
                      <strong>{job.matchPercentage}%</strong>
                      <span>Skill Match</span>
                    </div>

                  </div>
                </div>

                {/* Ranking Breakdown */}
                {job.rankingBreakdown && (
                  <div className="job-rec-ranking-breakdown">

                    <div className="job-rec-ranking-heading">
                      <Target size={17} />
                      <h4>Ranking Breakdown</h4>
                      <span>
                        {getRankingLabel(
                          job.rankingScore ?? job.matchPercentage
                        )}
                      </span>
                    </div>

                    <div className="job-rec-breakdown-grid">

                      <div className="job-rec-breakdown-item">
                        <span>Skill Match</span>
                        <strong>
                          {getBreakdownValue(
                            job.rankingBreakdown.skillMatch
                          )}
                        </strong>
                        <small>Weight: 60%</small>
                      </div>

                      <div className="job-rec-breakdown-item">
                        <span>Experience</span>
                        <strong>
                          {getBreakdownValue(
                            job.rankingBreakdown.experienceMatch
                          )}
                        </strong>
                        <small>Weight: 20%</small>
                      </div>

                      <div className="job-rec-breakdown-item">
                        <span>Job Type</span>
                        <strong>
                          {getBreakdownValue(
                            job.rankingBreakdown.jobTypeMatch
                          )}
                        </strong>
                        <small>Weight: 10%</small>
                      </div>

                      <div className="job-rec-breakdown-item">
                        <span>Work Mode</span>
                        <strong>
                          {getBreakdownValue(
                            job.rankingBreakdown.workModeMatch
                          )}
                        </strong>
                        <small>Weight: 10%</small>
                      </div>

                    </div>
                  </div>
                )}

                <div className="job-rec-meta">
                  <span>
                    <MapPin size={15} />
                    {job.location}
                  </span>

                  <span>
                    <BriefcaseBusiness size={15} />
                    {job.jobType}
                  </span>

                  <span>{job.experienceLevel}</span>

                  <span>{job.salary}</span>

                  {job.workMode && (
                    <span className="job-rec-work-mode-badge">
                      {job.workMode}
                    </span>
                  )}
                </div>

                <p className="job-rec-description">
                  {job.description}
                </p>

                <div className="job-rec-skills">
                  <div>
                    <h4>
                      <CheckCircle2 size={16} />
                      Matched Skills
                    </h4>

                    <div className="job-rec-tags">
                      {job.matchedSkills?.length > 0 ? (
                        job.matchedSkills.map((skill) => (
                          <span
                            className="matched"
                            key={skill}
                          >
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="job-rec-no-skill">
                          No matching skills
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4>
                      <AlertCircle size={16} />
                      Skills to Improve
                    </h4>

                    <div className="job-rec-tags">
                      {job.missingSkills?.length > 0 ? (
                        job.missingSkills.map((skill) => (
                          <span
                            className="missing"
                            key={skill}
                          >
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="job-rec-no-skill">
                          No missing skills
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="job-rec-ai-reason">
                  <div className="job-rec-ai-heading">
                    <Sparkles size={17} />
                    AI Match Analysis
                  </div>

                  <p>{job.matchReason}</p>
                </div>

                <div className="job-rec-card-footer">
                  <span>
                    {job.requiredSkills?.length || 0} Required Skills
                  </span>

                  <div className="job-rec-actions">

                    <button
                      className={`job-rec-save ${
                        isSaved ? "saved" : ""
                      }`}
                      onClick={() => handleSaveJob(job)}
                      disabled={isSaving}
                    >
                      {isSaving ? (
                        <LoaderCircle
                          size={17}
                          className="job-rec-spinner"
                        />
                      ) : isSaved ? (
                        <BookmarkCheck size={17} />
                      ) : (
                        <Bookmark size={17} />
                      )}

                      {isSaving
                        ? "Please wait..."
                        : isSaved
                        ? "Saved"
                        : "Save Job"}
                    </button>

                    {job.applyLink ? (
                      <a
                        href={job.applyLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="job-rec-apply"
                      >
                        Apply Now
                        <ExternalLink size={16} />
                      </a>
                    ) : (
                      <button
                        className="job-rec-apply"
                        disabled
                      >
                        Application Link Unavailable
                      </button>
                    )}

                  </div>
                </div>

              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}

export default JobRecommendations;
