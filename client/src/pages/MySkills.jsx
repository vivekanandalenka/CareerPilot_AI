
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BrainCircuit,
  Plus,
  X,
  Save,
  LoaderCircle,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import API from "../lib/api";
import "./MySkills.css";

function MySkills() {
  const navigate = useNavigate();

  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      setLoading(true);

      const response = await API.get("/user-skills");

      setSkills(response.data.skills || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load your skills."
      );
    } finally {
      setLoading(false);
    }
  };

  const addSkill = () => {
    const newSkill = skillInput.trim();

    if (!newSkill) return;

    const alreadyExists = skills.some(
      (skill) =>
        skill.toLowerCase() === newSkill.toLowerCase()
    );

    if (alreadyExists) {
      setError("This skill has already been added.");
      return;
    }

    if (skills.length >= 50) {
      setError("You can add a maximum of 50 skills.");
      return;
    }

    setSkills((previous) => [...previous, newSkill]);
    setSkillInput("");
    setError("");
    setSuccess("");
  };

  const removeSkill = (skillToRemove) => {
    setSkills((previous) =>
      previous.filter((skill) => skill !== skillToRemove)
    );

    setSuccess("");
    setError("");
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await API.put("/user-skills", {
        skills,
      });

      setSkills(response.data.skills || []);

      setSuccess("Your skills have been saved successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to save your skills."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="my-skills-loading">
        <LoaderCircle className="my-skills-spinner" size={35} />
        <p>Loading your skills...</p>
      </div>
    );
  }

  return (
    <div className="my-skills-page">
      <div className="my-skills-container">

        <button
          className="my-skills-back"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="my-skills-header">
          <div className="my-skills-icon">
            <BrainCircuit size={30} />
          </div>

          <div>
            <span className="my-skills-eyebrow">
              <Sparkles size={14} />
              CAREER PROFILE
            </span>

            <h1>My Skills</h1>

            <p>
              Add your technical and professional skills to
              get personalized AI job recommendations.
            </p>
          </div>
        </div>

        <div className="my-skills-card">
          <div className="my-skills-card-header">
            <div>
              <h2>Your Skills</h2>
              <p>
                Add the skills you currently know.
              </p>
            </div>

            <span className="my-skills-count">
              {skills.length}/50 Skills
            </span>
          </div>

          <div className="my-skills-input-group">
            <input
              type="text"
              placeholder="Example: React, Node.js, MongoDB..."
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addSkill();
                }
              }}
              maxLength={50}
            />

            <button
              type="button"
              onClick={addSkill}
              disabled={!skillInput.trim()}
            >
              <Plus size={18} />
              Add Skill
            </button>
          </div>

          {error && (
            <div className="my-skills-message error">
              {error}
            </div>
          )}

          {success && (
            <div className="my-skills-message success">
              <CheckCircle2 size={17} />
              {success}
            </div>
          )}

          <div className="my-skills-list-section">
            <h3>
              Added Skills
              <span>{skills.length}</span>
            </h3>

            {skills.length === 0 ? (
              <div className="my-skills-empty">
                <BrainCircuit size={38} />
                <h3>No skills added yet</h3>
                <p>
                  Start by adding your technical skills,
                  programming languages, and tools.
                </p>
              </div>
            ) : (
              <div className="my-skills-list">
                {skills.map((skill, index) => (
                  <div
                    className="my-skills-tag"
                    key={`${skill}-${index}`}
                  >
                    <span>{skill}</span>

                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      aria-label={`Remove ${skill}`}
                    >
                      <X size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="my-skills-footer">
            <p>
              Your skills will be used to calculate job match
              percentages.
            </p>

            <button
              type="button"
              className="my-skills-save"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? (
                <LoaderCircle
                  size={18}
                  className="my-skills-spinner"
                />
              ) : (
                <Save size={18} />
              )}

              {saving ? "Saving..." : "Save Skills"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MySkills;
