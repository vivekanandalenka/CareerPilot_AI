
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Award,
  Brain,
  CheckCircle2,
  CircleAlert,
  Clock,
  Lightbulb,
  RotateCcw,
  Target,
  TrendingUp,
  Trophy
} from "lucide-react";
import API from "../lib/api";
import "./InterviewResults.css";

const InterviewResults = () => {
  const { interviewId } = useParams();
  const navigate = useNavigate();

  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const response = await API.get(`/interviews/${interviewId}`);

        if (response.data.success) {
          let data = response.data.interview;

          const answeredCount = data.questions.filter(
            (question) => question.isAnswered
          ).length;

          if (data.status !== "completed" && answeredCount === data.totalQuestions) {
            const completeResponse = await API.post("/interviews/complete", {
              interviewId
            });

            data = completeResponse.data.interview;
          }

          if (data.status !== "completed") {
            setError("Complete all interview questions to view your final results.");
            return;
          }

          setInterview(data);
        }
      } catch (err) {
        console.error("Fetch interview results error:", err);
        setError(
          err.response?.data?.message || "Unable to load interview results."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [interviewId]);

  if (loading) {
    return (
      <div className="ir-state">
        <div className="ir-spinner" />
        <p>Preparing your interview results...</p>
      </div>
    );
  }

  if (error || !interview) {
    return (
      <div className="ir-state">
        <CircleAlert size={35} />
        <p>{error || "Interview results not found."}</p>
        <button onClick={() => navigate("/mock-interview")}>
          Back to Interview Setup
        </button>
      </div>
    );
  }

  const answeredQuestions = interview.questions.filter(
    (question) => question.isAnswered
  );

  const averageScore = interview.overallScore;
  const percentage = Math.round(averageScore * 10);

  const performanceLabel =
    averageScore >= 8
      ? "Excellent Performance"
      : averageScore >= 6
      ? "Good Performance"
      : averageScore >= 4
      ? "Needs Improvement"
      : "Keep Practicing";

  const getScoreColor = (score) => {
    if (score >= 8) return "excellent";
    if (score >= 6) return "good";
    return "needs-work";
  };

  const completedDate = interview.completedAt
    ? new Date(interview.completedAt).toLocaleString()
    : "Recently";

  return (
    <div className="interview-results-page">
      <div className="ir-container">

        <header className="ir-header">
          <button
            className="ir-back-button"
            onClick={() => navigate("/")}
          >
            <ArrowLeft size={17} />
            Dashboard
          </button>

          <div className="ir-brand">
            <Brain size={21} />
            CareerPilot AI
          </div>

          <span className="ir-completed-badge">
            <CheckCircle2 size={14} />
            Completed
          </span>
        </header>

        <section className="ir-hero">
          <div className="ir-trophy-icon">
            <Trophy size={35} />
          </div>

          <span className="ir-eyebrow">INTERVIEW COMPLETED</span>

          <h1>Great work! You've completed your interview.</h1>

          <p>
            Here's your AI-powered performance report.
            Review your feedback and keep improving.
          </p>
        </section>

        <section className="ir-score-card">
          <div className="ir-score-left">
            <span className="ir-section-label">YOUR OVERALL SCORE</span>

            <div className={`ir-score-number ${getScoreColor(averageScore)}`}>
              {averageScore.toFixed(1)}
              <span>/10</span>
            </div>

            <h2>{performanceLabel}</h2>

            <p>
              You scored {percentage}% of the maximum possible score.
            </p>
          </div>

          <div className="ir-score-visual">
            <div
              className={`ir-score-ring ${getScoreColor(averageScore)}`}
              style={{ "--score-progress": `${percentage}%` }}
            >
              <div>
                <strong>{percentage}%</strong>
                <span>Performance</span>
              </div>
            </div>
          </div>
        </section>

        <section className="ir-stats-grid">
          <div className="ir-stat-card">
            <div className="ir-stat-icon purple">
              <Target size={21} />
            </div>
            <span>Total Questions</span>
            <strong>{interview.totalQuestions}</strong>
          </div>

          <div className="ir-stat-card">
            <div className="ir-stat-icon green">
              <CheckCircle2 size={21} />
            </div>
            <span>Answered</span>
            <strong>{answeredQuestions.length}</strong>
          </div>

          <div className="ir-stat-card">
            <div className="ir-stat-icon orange">
              <Award size={21} />
            </div>
            <span>Average Score</span>
            <strong>{averageScore.toFixed(1)}/10</strong>
          </div>

          <div className="ir-stat-card">
            <div className="ir-stat-icon blue">
              <Clock size={21} />
            </div>
            <span>Completed On</span>
            <strong className="ir-date-value">{completedDate}</strong>
          </div>
        </section>

        <section className="ir-details-card">
          <div className="ir-section-heading">
            <div>
              <h2>Interview Overview</h2>
              <p>Your interview configuration.</p>
            </div>
          </div>

          <div className="ir-overview-grid">
            <div>
              <span>Job Role</span>
              <strong>{interview.role}</strong>
            </div>

            <div>
              <span>Interview Type</span>
              <strong>{interview.interviewType}</strong>
            </div>

            <div>
              <span>Difficulty</span>
              <strong>{interview.difficulty}</strong>
            </div>

            <div>
              <span>Status</span>
              <strong className="ir-status-text">Completed</strong>
            </div>
          </div>
        </section>

        <section className="ir-details-card">
          <div className="ir-section-heading">
            <div>
              <h2>Question-wise Performance</h2>
              <p>Review your answers and AI feedback.</p>
            </div>
          </div>

          <div className="ir-question-list">
            {interview.questions.map((question, index) => (
              <article className="ir-question-item" key={index}>
                <div className="ir-question-item-heading">
                  <div>
                    <span className="ir-question-number">
                      QUESTION {index + 1}
                    </span>
                    <h3>{question.question}</h3>
                  </div>

                  <span className={`ir-question-score ${getScoreColor(question.score)}`}>
                    {question.score}/10
                  </span>
                </div>

                <div className="ir-answer-review">
                  <span>Your Answer</span>
                  <p>{question.answer || "No answer submitted."}</p>
                </div>

                <div className="ir-feedback-review">
                  <div>
                    <h4><CheckCircle2 size={16} /> Strengths</h4>
                    {question.strengths.map((item, i) => (
                      <p key={i}>• {item}</p>
                    ))}
                  </div>

                  <div>
                    <h4><TrendingUp size={16} /> Improvements</h4>
                    {question.improvements.map((item, i) => (
                      <p key={i}>• {item}</p>
                    ))}
                  </div>
                </div>

                <div className="ir-ai-feedback">
                  <h4><Lightbulb size={17} /> AI Feedback</h4>
                  <p>{question.feedback}</p>

                  <details>
                    <summary>View suggested answer</summary>
                    <p>{question.suggestedAnswer}</p>
                  </details>
                </div>
              </article>
            ))}
          </div>
        </section>

        <div className="ir-footer-actions">
          <button
            className="ir-secondary-button"
            onClick={() => navigate("/mock-interview")}
          >
            <RotateCcw size={17} />
            Practice Again
          </button>

          <button
            className="ir-primary-button"
            onClick={() => navigate("/")}
          >
            Back to Dashboard
          </button>
        </div>

      </div>
    </div>
  );
};

export default InterviewResults;
