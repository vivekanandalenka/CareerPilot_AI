
import { useState, useRef } from "react";

import {
  ArrowLeft,
  BrainCircuit,
  Sparkles,
  Target,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Clock,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import API from "../lib/api";
import "./SkillGapAnalysis.css";

function SkillGapAnalysis() {
  const navigate = useNavigate();

  const [targetRole, setTargetRole] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("Beginner");
  const [skillsInput, setSkillsInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const resultsRef = useRef(null);

  const [progressLoading, setProgressLoading] = useState({});

  const handleAnalyze = async (event) => {
    event.preventDefault();

    if (!targetRole.trim()) {
      setError("Please enter your target job role.");
      return;
    }

    const currentSkills = skillsInput
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await API.post("/skill-gap/analyze", {
        targetRole: targetRole.trim(),
        experienceLevel,
        currentSkills,
      });

      setResult(response.data.skillGap);

      setTimeout(() => {
        resultsRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    } catch (err) {
      console.error("Skill gap analysis error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to analyze your skills. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const analysis = result?.analysis;

  const roadmap = analysis?.learningRoadmap || [];

  const completedWeeks = roadmap.filter(
    (item) => item.completed
  ).length;

  const progressPercentage = roadmap.length
    ? Math.round((completedWeeks / roadmap.length) * 100)
    : 0;

  const handleRoadmapProgress = async (week, completed) => {
    setProgressLoading((prev) => ({
      ...prev,
      [week]: true,
    }));

    try {
      const response = await API.patch(
        `/skill-gap/${result._id}/roadmap/${week}`,
        { completed }
      );

      setResult(response.data.skillGap);
    } catch (err) {
      console.error("Roadmap progress error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update learning progress. Please try again."
      );
    } finally {
      setProgressLoading((prev) => ({
        ...prev,
        [week]: false,
      }));
    }
  };

  return (
    <div className="skill-gap-page">
      <header className="skill-gap-header">

        <button
          type="button"
          className="skill-gap-back"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="skill-gap-heading">

          <div className="skill-gap-icon">
            <BrainCircuit size={32} />
          </div>

          <div className="skill-gap-heading-content">

            <span className="skill-gap-eyebrow">
              <Sparkles size={14} />
              AI-POWERED CAREER TOOL
            </span>

            <div className="skill-gap-title-row">
              <div>
                <h1>Skill Gap Analysis</h1>

                <p>
                  Discover missing skills and build your personalized
                  learning roadmap.
                </p>
              </div>

              <button
                type="button"
                className="skill-gap-history-button"
                onClick={() => navigate("/skill-gap-history")}
              >
                <Clock size={18} />
                History
              </button>
            </div>

          </div>
        </div>
      </header>

      <form className="skill-gap-form" onSubmit={handleAnalyze}>

        <div className="skill-gap-form-title">
          <Target size={22} />

          <div>
            <h2>Analyze Your Skills</h2>
            <p>Tell us about your career goal and current skills.</p>
          </div>
        </div>

        <div className="skill-gap-field">
          <label htmlFor="targetRole">Target Job Role</label>

          <input
            id="targetRole"
            type="text"
            placeholder="Example: MERN Stack Developer"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            required
          />
        </div>

        <div className="skill-gap-field">
          <label htmlFor="experienceLevel">Experience Level</label>

          <select
            id="experienceLevel"
            value={experienceLevel}
            onChange={(e) => setExperienceLevel(e.target.value)}
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>

        <div className="skill-gap-field">
          <label htmlFor="currentSkills">Your Current Skills</label>

          <textarea
            id="currentSkills"
            rows="5"
            placeholder="Example: HTML, CSS, JavaScript, React, Node.js, MongoDB"
            value={skillsInput}
            onChange={(e) => setSkillsInput(e.target.value)}
          />

          <small>Separate each skill with a comma.</small>
        </div>

        {error && (
          <div className="skill-gap-error">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <button
          type="submit"
          className="skill-gap-analyze-button"
          disabled={loading}
        >
          {loading ? (
            <>
              <LoaderCircle className="skill-gap-spinner" size={19} />
              Analyzing Your Skills...
            </>
          ) : (
            <>
              <Sparkles size={18} />
              Analyze My Skill Gap
            </>
          )}
        </button>

      </form>

      {result && (
        <section
          className="skill-gap-results"
          ref={resultsRef}
        >
          <div className="skill-gap-result-heading">
            <div>
              <span className="skill-gap-eyebrow">
                <CheckCircle2 size={15} />
                ANALYSIS COMPLETED
              </span>

              <h2>Your Skill Gap Report</h2>
              <p>{result.targetRole}</p>
            </div>
          </div>

          <div className="skill-gap-score-card">
            <div className="skill-gap-score">
              <strong>{result.skillMatchPercentage}%</strong>
              <span>Skill Match</span>
            </div>

            <div>
              <h3>Your Current Skill Match</h3>
              <p>{analysis?.summary}</p>
            </div>
          </div>

          <div className="skill-gap-result-grid">

            <div className="skill-gap-result-card">
              <h3>
                <CheckCircle2 size={19} />
                Matched Skills
              </h3>

              {result.matchedSkills?.length ? (
                <ul>
                  {result.matchedSkills.map((skill, index) => (
                    <li key={index}>{skill}</li>
                  ))}
                </ul>
              ) : (
                <p>No matched skills found.</p>
              )}
            </div>

            <div className="skill-gap-result-card">
              <h3>
                <Target size={19} />
                Missing Skills
              </h3>

              {result.missingSkills?.length ? (
                <ul>
                  {result.missingSkills.map((skill, index) => (
                    <li key={index}>{skill}</li>
                  ))}
                </ul>
              ) : (
                <p>No missing skills found.</p>
              )}
            </div>

            <div className="skill-gap-result-card">
              <h3>
                <BrainCircuit size={19} />
                Required Skills
              </h3>

              <ul>
                {result.requiredSkills?.map((skill, index) => (
                  <li key={index}>{skill}</li>
                ))}
              </ul>
            </div>

            <div className="skill-gap-result-card">
              <h3>
                <Sparkles size={19} />
                AI Recommendations
              </h3>

              <ul>
                {analysis?.recommendations?.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>

          </div>

          <div className="skill-gap-roadmap">

            <div className="skill-gap-roadmap-header">
              <div>
                <h2>Your Personalized Learning Roadmap</h2>
                <p>Track your learning journey week by week.</p>
              </div>

              <div className="skill-gap-progress-count">
                {completedWeeks}/{roadmap.length} Weeks Completed
              </div>
            </div>

            <div className="skill-gap-progress-section">
              <div className="skill-gap-progress-info">
                <span>Overall Learning Progress</span>
                <strong>{progressPercentage}%</strong>
              </div>

              <div className="skill-gap-progress-track">
                <div
                  className="skill-gap-progress-fill"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>

            {roadmap.map((item, index) => (
              <div
                className={`skill-gap-roadmap-item ${
                  item.completed ? "completed" : ""
                }`}
                key={item.week || index}
              >
                <span>Week {item.week}</span>

                <div className="skill-gap-roadmap-content">
                  <h3>{item.topic}</h3>

                  <p>{item.description}</p>

                  <small>
                    Skills: {item.skills?.join(", ")}
                  </small>

                  <button
                    type="button"
                    className={`skill-gap-complete-button ${
                      item.completed ? "completed" : ""
                    }`}
                    disabled={!!progressLoading[item.week]}
                    onClick={() =>
                      handleRoadmapProgress(
                        item.week,
                        !item.completed
                      )
                    }
                  >
                    {progressLoading[item.week]
                      ? "Updating..."
                      : item.completed
                        ? "✓ Completed — Mark as Incomplete"
                        : "Mark as Completed"}
                  </button>
                </div>
              </div>
            ))}

          </div>
        </section>
      )}
    </div>
  );
}

export default SkillGapAnalysis;
