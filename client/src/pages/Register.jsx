
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  BrainCircuit,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      await register(formData);
      navigate("/", { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to create your account."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      <div className="auth-brand">
        <div className="auth-brand-icon">
          <BrainCircuit size={25} />
        </div>
        <h2>CareerPilot<span>AI</span></h2>
      </div>

      <div className="auth-container">

        <div className="auth-visual">
          <div className="auth-visual-content">

            <div className="auth-label">
              <Sparkles size={15} />
              START YOUR CAREER JOURNEY
            </div>

            <h1>
              Your next chapter
              <br />
              <span>starts with a step.</span>
            </h1>

            <p>
              Create your account and let AI help you
              build skills, prepare for interviews and
              move closer to your dream job.
            </p>

            <div className="auth-feature">
              <BrainCircuit size={19} />
              Intelligent resume analysis
            </div>

            <div className="auth-feature">
              <Sparkles size={19} />
              Personalized career growth
            </div>

          </div>
        </div>

        <div className="auth-form-side">

          <div className="auth-form-content">

            <span className="form-eyebrow">
              GET STARTED
            </span>

            <h1>Create your account</h1>

            <p className="form-description">
              Join CareerPilot AI and take control of your future.
            </p>

            {error && (
              <div className="auth-error">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>

              <label htmlFor="name">Full name</label>

              <div className="auth-input">
                <User size={18} />

                <input
                  id="name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  minLength={2}
                  maxLength={60}
                  autoComplete="name"
                  required
                />
              </div>

              <label htmlFor="email">Email address</label>

              <div className="auth-input">
                <Mail size={18} />

                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>

              <label htmlFor="password">Password</label>

              <div className="auth-input">
                <Lock size={18} />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Minimum 8 characters"
                  value={formData.password}
                  onChange={handleChange}
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                {loading ? "Creating account..." : "Create account"}

                {!loading && <ArrowRight size={18} />}
              </button>

            </form>

            <p className="auth-switch">
              Already have an account?
              <Link to="/login"> Sign in</Link>
            </p>

            <div className="auth-bottom">
              © 2026 CareerPilot AI. All rights reserved.
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default Register;
