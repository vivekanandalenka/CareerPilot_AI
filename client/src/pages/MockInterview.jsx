
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Brain,
  Code2,
  Users,
  ChevronRight,
  Clock,
  Target,
  Sparkles,
  ArrowLeft
} from "lucide-react";
import API from "../lib/api";
import "./MockInterview.css";

const roles = [
  "MERN Stack Developer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Java Developer",
  "Python Developer",
  "Software Engineer",
  "Data Analyst"
];

const MockInterview = () => {
  const navigate = useNavigate();

  const [role, setRole] = useState("MERN Stack Developer");
  const [interviewType, setInterviewType] = useState("Technical");
  const [difficulty, setDifficulty] = useState("Intermediate");
  const [totalQuestions, setTotalQuestions] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleStartInterview = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.post("/interviews/start", {
        role,
        interviewType,
        difficulty,
        totalQuestions
      });

      if (response.data.success) {
        navigate(`/mock-interview/session/${response.data.interview._id}`);
      }
    } catch (err) {
      console.error("Start interview error:", err);
      setError(
        err.response?.data?.message || "Unable to start interview. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mock-interview-page">
      <div className="mock-interview-container">

        <button
          className="mi-back-button"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>

        <div className="mi-heading">
          <div className="mi-heading-icon">
            <Brain size={30} />
          </div>

          <span className="mi-eyebrow">
            AI POWERED INTERVIEW PRACTICE
          </span>

          <h1>Prepare for your next big interview.</h1>

          <p>
            Practice real-world interview questions, improve your answers
            and build confidence with personalized AI feedback.
          </p>
        </div>

        <div className="mi-content-grid">

          <div className="mi-setup-card">
            <div className="mi-card-heading">
              <div>
                <h2>Configure your interview</h2>
                <p>Customize your practice session.</p>
              </div>
              <Sparkles size={22} />
            </div>

            <div className="mi-form-group">
              <label>Target Job Role</label>

              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                {roles.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="mi-form-group">
              <label>Interview Type</label>

              <div className="mi-option-grid">
                <button
                  type="button"
                  className={`mi-option-card ${interviewType === "Technical" ? "active" : ""}`}
                  onClick={() => setInterviewType("Technical")}
                >
                  <Code2 size={23} />
                  <strong>Technical</strong>
                  <span>Programming & concepts</span>
                </button>

                <button
                  type="button"
                  className={`mi-option-card ${interviewType === "HR" ? "active" : ""}`}
                  onClick={() => setInterviewType("HR")}
                >
                  <Users size={23} />
                  <strong>HR Interview</strong>
                  <span>Behavioral & communication</span>
                </button>
              </div>
            </div>

            <div className="mi-form-group">
              <label>Difficulty Level</label>

              <div className="mi-difficulty-options">
                {["Beginner", "Intermediate", "Advanced"].map((item) => (
                  <button
                    type="button"
                    key={item}
                    className={difficulty === item ? "active" : ""}
                    onClick={() => setDifficulty(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="mi-form-group">
              <label>Number of Questions</label>

              <div className="mi-question-options">
                {[5, 10, 15, 20].map((item) => (
                  <button
                    type="button"
                    key={item}
                    className={totalQuestions === item ? "active" : ""}
                    onClick={() => setTotalQuestions(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {error && <div className="mi-error">{error}</div>}

            <button
              className="mi-start-button"
              onClick={handleStartInterview}
              disabled={loading}
            >
              {loading ? "Generating Questions..." : "Start AI Interview"}
              {!loading && <ChevronRight size={19} />}
            </button>
          </div>

          <div className="mi-info-column">

            <div className="mi-preview-card">
              <div className="mi-preview-top">
                <span><Sparkles size={15} /> AI INTERVIEW</span>
                <span className="mi-live-dot" />
              </div>

              <div className="mi-preview-illustration">
                <div className="mi-preview-circle">
                  <Brain size={52} />
                </div>
              </div>

              <h3>Your personal AI interviewer</h3>
              <p>
                Get realistic questions and instant feedback designed
                around your target career.
              </p>

              <div className="mi-preview-stats">
                <div>
                  <Target size={19} />
                  <strong>Personalized</strong>
                  <span>Questions</span>
                </div>
                <div>
                  <Clock size={19} />
                  <strong>On your time</strong>
                  <span>Self paced</span>
                </div>
              </div>
            </div>

            <div className="mi-tips-card">
              <h3>Tips for better practice</h3>

              <ul>
                <li>Answer in your own words.</li>
                <li>Explain concepts with examples.</li>
                <li>Keep answers clear and structured.</li>
                <li>Review AI feedback after each question.</li>
              </ul>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default MockInterview;
