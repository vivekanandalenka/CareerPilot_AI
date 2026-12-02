
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  CheckCircle2,
  Clock,
  Lightbulb,
  Send,
  Sparkles,
  Target,
  TrendingUp
} from "lucide-react";
import API from "../lib/api";
import "./InterviewSession.css";

const InterviewSession = () => {
  const { interviewId } = useParams();
  const navigate = useNavigate();

  const [interview, setInterview] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        const response = await API.get(`/interviews/${interviewId}`);

        if (response.data.success) {
          const data = response.data.interview;

          setInterview(data);

          const firstUnanswered = data.questions.findIndex(
            (question) => !question.isAnswered
          );

          if (firstUnanswered === -1) {
            navigate(`/mock-interview/results/${interviewId}`, {
              replace: true
            });
            return;
          }

          setCurrentIndex(firstUnanswered);
        }
      } catch (err) {
        console.error("Fetch interview error:", err);
        setError(
          err.response?.data?.message || "Unable to load interview."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInterview();
  }, [interviewId, navigate]);

  const currentQuestion = interview?.questions?.[currentIndex];

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) {
      setError("Please write your answer before submitting.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const response = await API.post("/interviews/answer", {
        interviewId,
        questionIndex: currentIndex,
        answer
      });

      if (response.data.success) {
        setEvaluation(response.data.evaluation);
        setInterview(response.data.interview);
      }
    } catch (err) {
      console.error("Answer submission error:", err);
      setError(
        err.response?.data?.message || "Unable to evaluate your answer."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleNextQuestion = () => {
    const nextIndex = interview.questions.findIndex(
      (question, index) => index > currentIndex && !question.isAnswered
    );

    if (nextIndex === -1) {
      navigate(`/mock-interview/results/${interviewId}`);
      return;
    }

    setCurrentIndex(nextIndex);
    setAnswer("");
    setEvaluation(null);
    setError("");
  };

  if (loading) {
    return (
      <div className="is-state">
        <div className="is-spinner" />
        <p>Preparing your interview...</p>
      </div>
    );
  }

  if (error && !interview) {
    return (
      <div className="is-state">
        <p className="is-error">{error}</p>
        <button onClick={() => navigate("/mock-interview")}>
          Back to Interview Setup
        </button>
      </div>
    );
  }

  if (!interview || !currentQuestion) return null;

  const answeredCount = interview.questions.filter(
  (question) => question.isAnswered
).length;

const progress = Math.round(
  (answeredCount / interview.totalQuestions) * 100
);

  return (
    <div className="interview-session-page">
      <div className="is-container">

        <header className="is-header">
          <button
            className="is-back"
            onClick={() => navigate("/mock-interview")}
          >
            <ArrowLeft size={17} />
            Exit Interview
          </button>

          <div className="is-header-brand">
            <Brain size={21} />
            <span>CareerPilot AI</span>
          </div>

          <span className="is-difficulty">
            {interview.difficulty}
          </span>
        </header>

        <div className="is-main">

          <div className="is-session-heading">
            <div>
              <span className="is-eyebrow">
                {interview.interviewType} INTERVIEW
              </span>
              <h1>{interview.role}</h1>
              <p>Focus on clarity, accuracy and confidence.</p>
            </div>

            <div className="is-question-counter">
              <Target size={17} />
              Question {currentIndex + 1} of {interview.totalQuestions}
            </div>
          </div>

          <div className="is-progress-section">
            <div className="is-progress-label">
              <span>Interview Progress</span>
              <strong>{progress}%</strong>
            </div>

            <div className="is-progress-track">
              <div
                className="is-progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="is-question-card">
            <div className="is-question-top">
              <span><Sparkles size={15} /> AI GENERATED QUESTION</span>
              <span><Clock size={15} /> Take your time</span>
            </div>

            <div className="is-question-icon">
              <Brain size={24} />
            </div>

            <h2>{currentQuestion.question}</h2>

            <p className="is-question-hint">
              Think through your answer before submitting it.
            </p>
          </div>

          {!evaluation ? (
            <div className="is-answer-card">
              <div className="is-answer-heading">
                <div>
                  <h3>Your Answer</h3>
                  <p>Write a clear and structured response.</p>
                </div>
                <span>{answer.length}/10000</span>
              </div>

              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                maxLength={10000}
                placeholder="Type your answer here..."
                disabled={submitting}
              />

              {error && <p className="is-error">{error}</p>}

              <button
                className="is-submit-button"
                onClick={handleSubmitAnswer}
                disabled={submitting || !answer.trim()}
              >
                {submitting ? (
                  "Evaluating Answer..."
                ) : (
                  <>
                    Submit Answer <Send size={17} />
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="is-feedback-card">
              <div className="is-feedback-heading">
                <div>
                  <span className="is-eyebrow">AI EVALUATION</span>
                  <h3>Your Answer Feedback</h3>
                </div>

                <div className="is-score-circle">
                  <strong>{evaluation.score}</strong>
                  <span>/10</span>
                </div>
              </div>

              <div className="is-feedback-summary">
                <Sparkles size={20} />
                <div>
                  <strong>AI Feedback</strong>
                  <p>{evaluation.feedback}</p>
                </div>
              </div>

              <div className="is-feedback-grid">
                <div className="is-feedback-list">
                  <h4><CheckCircle2 size={17} /> Strengths</h4>
                  {evaluation.strengths.map((item, index) => (
                    <p key={index}>• {item}</p>
                  ))}
                </div>

                <div className="is-feedback-list">
                  <h4><TrendingUp size={17} /> Areas to Improve</h4>
                  {evaluation.improvements.map((item, index) => (
                    <p key={index}>• {item}</p>
                  ))}
                </div>
              </div>

              <div className="is-suggested-answer">
                <h4><Lightbulb size={18} /> Suggested Answer</h4>
                <p>{evaluation.suggestedAnswer}</p>
              </div>

              <button
                className="is-submit-button"
                onClick={handleNextQuestion}
              >
                {currentIndex === interview.totalQuestions - 1
                  ? "View Interview Results"
                  : "Next Question"}
                <ArrowRight size={17} />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default InterviewSession;
