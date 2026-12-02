
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  BrainCircuit,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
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
    setLoading(true);

    try {
      await login(formData);
      navigate("/", { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to login. Please try again."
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
              YOUR FUTURE STARTS HERE
            </div>

            <h1>
              Navigate your career.
              <br />
              <span>Unlock your potential.</span>
            </h1>

            <p>
              Your intelligent career companion.
              Analyze your resume, prepare for interviews
              and discover your dream opportunities.
            </p>

            <div className="auth-feature">
              <BrainCircuit size={19} />
              AI-powered career guidance
            </div>

            <div className="auth-feature">
              <Sparkles size={19} />
              Personalized learning paths
            </div>
          </div>

        </div>

        <div className="auth-form-side">

          <div className="auth-form-content">

            <span className="form-eyebrow">WELCOME BACK</span>

            <h1>Sign in to your account</h1>

            <p className="form-description">
              Continue your journey towards your dream career.
            </p>

            {error && (
              <div className="auth-error">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>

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
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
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
                {loading ? "Signing in..." : "Sign in"}

                {!loading && <ArrowRight size={18} />}
              </button>

            </form>

            <p className="auth-switch">
              Don't have an account?
              <Link to="/register"> Create account</Link>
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

export default Login;
