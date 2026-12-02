
import { useState, useEffect } from "react";
import {
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  User,
  Mail,
  BriefcaseBusiness,
  Activity
} from "lucide-react";

import API from "../lib/api";
import "./Settings.css";

function Settings() {
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [accountInfo, setAccountInfo] = useState(null);
  const [accountLoading, setAccountLoading] = useState(true);

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  useEffect(() => {
    const fetchAccountInfo = async () => {
      try {
        const response = await API.get("/auth/me");
        setAccountInfo(response.data.user);
      } catch (error) {
        console.error("Account information error:", error);
      } finally {
        setAccountLoading(false);
      }
    };

    fetchAccountInfo();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const togglePassword = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    if (
      !formData.currentPassword ||
      !formData.newPassword ||
      !formData.confirmPassword
    ) {
      setMessage("Please fill in all password fields.");
      setMessageType("error");
      return;
    }

    if (formData.newPassword.length < 8) {
      setMessage("New password must contain at least 8 characters.");
      setMessageType("error");
      return;
    }

    if (formData.newPassword.length > 72) {
      setMessage("New password cannot exceed 72 characters.");
      setMessageType("error");
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setMessage("New passwords do not match.");
      setMessageType("error");
      return;
    }

    try {
      setLoading(true);

      const response = await API.put("/auth/change-password", {
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword
      });

      setMessage(response.data.message || "Password changed successfully.");
      setMessageType("success");

      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });

    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to change password."
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <h1>Account Settings</h1>
        <p>Manage your CareerPilot AI account preferences.</p>
      </div>

      {/* ACCOUNT INFORMATION */}
      <div className="settings-content account-info-section">
        <div className="settings-section-heading">
          <div className="settings-icon">
            <User size={22} />
          </div>

          <div>
            <h2>Account Information</h2>
            <p>View your registered account details.</p>
          </div>
        </div>

        {accountLoading ? (
          <p className="account-loading">Loading account information...</p>
        ) : accountInfo ? (
          <div className="account-info-grid">
            <div className="account-info-item">
              <User size={19} />
              <div>
                <span>Full Name</span>
                <strong>{accountInfo.name || "Not available"}</strong>
              </div>
            </div>

            <div className="account-info-item">
              <Mail size={19} />
              <div>
                <span>Email Address</span>
                <strong>{accountInfo.email || "Not available"}</strong>
              </div>
            </div>

            <div className="account-info-item">
              <BriefcaseBusiness size={19} />
              <div>
                <span>Account Role</span>
                <strong>{accountInfo.role || "Student"}</strong>
              </div>
            </div>

            <div className="account-info-item">
              <Activity size={19} />
              <div>
                <span>Account Status</span>
                <strong className="account-active-status">Active</strong>
              </div>
            </div>
          </div>
        ) : (
          <p className="account-loading">
            Unable to load account information.
          </p>
        )}
      </div>

      {/* SECURITY SETTINGS */}
      <div className="settings-content security-content">
        <div className="settings-section-heading">
          <div className="settings-icon">
            <ShieldCheck size={22} />
          </div>

          <div>
            <h2>Security Settings</h2>
            <p>Keep your account secure by updating your password.</p>
          </div>
        </div>

        <div className="password-card">
          <div className="password-card-heading">
            <LockKeyhole size={19} />
            <h3>Change Password</h3>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="password-field">
              <label htmlFor="currentPassword">Current Password</label>

              <div className="password-input-wrapper">
                <input
                  id="currentPassword"
                  type={showPasswords.current ? "text" : "password"}
                  name="currentPassword"
                  placeholder="Enter current password"
                  value={formData.currentPassword}
                  onChange={handleChange}
                />

                <button
                  type="button"
                  onClick={() => togglePassword("current")}
                  className="password-toggle"
                >
                  {showPasswords.current ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="password-field">
              <label htmlFor="newPassword">New Password</label>

              <div className="password-input-wrapper">
                <input
                  id="newPassword"
                  type={showPasswords.new ? "text" : "password"}
                  name="newPassword"
                  placeholder="Enter new password"
                  value={formData.newPassword}
                  onChange={handleChange}
                />

                <button
                  type="button"
                  onClick={() => togglePassword("new")}
                  className="password-toggle"
                >
                  {showPasswords.new ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <small>Password must be at least 8 characters.</small>
            </div>

            <div className="password-field">
              <label htmlFor="confirmPassword">Confirm New Password</label>

              <div className="password-input-wrapper">
                <input
                  id="confirmPassword"
                  type={showPasswords.confirm ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirm new password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />

                <button
                  type="button"
                  onClick={() => togglePassword("confirm")}
                  className="password-toggle"
                >
                  {showPasswords.confirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {message && (
              <div className={`settings-message ${messageType}`}>
                {messageType === "success" ? (
                  <CheckCircle2 size={18} />
                ) : (
                  <AlertCircle size={18} />
                )}
                <span>{message}</span>
              </div>
            )}

            <button
              type="submit"
              className="change-password-button"
              disabled={loading}
            >
              {loading ? (
                <>
                  <LoaderCircle size={18} className="settings-spinner" />
                  Updating Password...
                </>
              ) : (
                <>
                  <LockKeyhole size={18} />
                  Update Password
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Settings;
