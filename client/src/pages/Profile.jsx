
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  BriefcaseBusiness,
  GraduationCap,
  Code,
  Link,
  Globe,
  Save,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Camera,
  Target
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../lib/api";
import "./Profile.css";

function Profile() {
  const navigate = useNavigate();
  const { user, checkAuth } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    headline: "",
    location: "",
    bio: "",
    education: "",
    experience: "",
    linkedin: "",
    github: "",
    portfolio: "",
    profileImage: "",
    preferredJobType: "",
    preferredWorkMode: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [profileImageFile, setProfileImageFile] = useState(null);
const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await API.get("/profile");

        const profile = response.data.user;

        setFormData({
          name: profile.name || "",
          email: profile.email || "",
          phone: profile.phone || "",
          headline: profile.headline || "",
          location: profile.location || "",
          bio: profile.bio || "",
          education: profile.education || "",
          experience: profile.experience || "",
          linkedin: profile.linkedin || "",
          github: profile.github || "",
          portfolio: profile.portfolio || "",
          profileImage: profile.profileImage || "",
          preferredJobType: profile.preferredJobType || "",
          preferredWorkMode: profile.preferredWorkMode || ""
        });
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load your profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    setMessage("");
    setError("");
  };
  const handleImageChange = (e) => {
  const file = e.target.files[0];

  if (!file) return;

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  if (!allowedTypes.includes(file.type)) {
    setError("Only JPG, JPEG, PNG and WEBP images are allowed.");
    e.target.value = "";
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    setError("Image size must be less than 5 MB.");
    e.target.value = "";
    return;
  }

  setProfileImageFile(file);
  setPreviewUrl(URL.createObjectURL(file));

  setMessage("");
  setError("");
};

const handleSubmit = async (e) => {
  e.preventDefault();

  setSaving(true);
  setMessage("");
  setError("");

  try {
    const {
      email,
      profileImage,
      ...profileData
    } = formData;

    const uploadData = new FormData();

    Object.entries(profileData).forEach(([key, value]) => {
      uploadData.append(key, value);
    });

    if (profileImageFile) {
      uploadData.append("profileImage", profileImageFile);
    }

    const response = await API.put(
      "/profile/update",
      uploadData
    );

    if (response.data.user) {
      setFormData((prev) => ({
        ...prev,
        profileImage: response.data.user.profileImage || ""
      }));

      setProfileImageFile(null);
      setPreviewUrl("");
    }

    await checkAuth();

    setMessage("Profile updated successfully!");
  } catch (err) {
    setError(
      err.response?.data?.message ||
      "Failed to update your profile."
    );
  } finally {
    setSaving(false);
  }
};

  if (loading) {
    return (
      <div className="profile-loading">
        <LoaderCircle className="profile-spinner" size={32} />
        <p>Loading your profile...</p>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-container">

        <button
          className="profile-back-button"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        {/* Profile Header */}
        <div className="profile-page-header">

          <div className="profile-header-content">
            <span className="profile-eyebrow">
              ACCOUNT SETTINGS
            </span>

            <h1>My Profile</h1>

            <p>
              Manage your personal details and professional information.
            </p>
          </div>

          {/* Profile Summary on Right Side */}
          <div className="profile-header-user-card">

            <div className="profile-header-avatar">
            {previewUrl || formData.profileImage ? (
                <img
                 src={previewUrl || formData.profileImage}
                  alt="Profile"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <User size={34} />
              )}
            </div>

            <div className="profile-header-user-info">

              <h2>
                {formData.name || "Your Name"}
              </h2>

              <p>
                {formData.headline || "Add your professional headline"}
              </p>

              <span>
                <Mail size={14} />
                {formData.email || user?.email}
              </span>

            </div>
          </div>

        </div>

        <form onSubmit={handleSubmit}>

          {/* Personal Information */}
          <div className="profile-card">

            <div className="profile-section-heading">
              <div className="profile-section-icon">
                <User size={20} />
              </div>

              <div>
                <h2>Personal Information</h2>
                <p>Your basic account details</p>
              </div>
            </div>

            <div className="profile-form-grid">

              <div className="profile-field">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  minLength={2}
                  maxLength={60}
                />
              </div>

              <div className="profile-field">
                <label>Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  disabled
                />
                <small>Email cannot be changed here.</small>
              </div>

              <div className="profile-field">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                />
              </div>

              <div className="profile-field">
                <label>Location</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="City, Country"
                />
              </div>

           <div className="profile-field profile-full-width">
  <label>Profile Photo</label>

  <input
    type="file"
    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
    onChange={handleImageChange}
  />

  <small>
    Choose JPG, JPEG, PNG or WEBP. Maximum size: 5 MB.
  </small>
</div>

            </div>
          </div>

          {/* Professional Information */}
          <div className="profile-card">

            <div className="profile-section-heading">
              <div className="profile-section-icon">
                <BriefcaseBusiness size={20} />
              </div>

              <div>
                <h2>Professional Information</h2>
                <p>Showcase your career and experience</p>
              </div>
            </div>

            <div className="profile-form-grid">

              <div className="profile-field profile-full-width">
                <label>Professional Headline</label>
                <input
                  type="text"
                  name="headline"
                  value={formData.headline}
                  onChange={handleChange}
                  placeholder="e.g. Full Stack Developer"
                  maxLength={120}
                />
              </div>

              <div className="profile-field">
                <label>Education</label>
                <input
                  type="text"
                  name="education"
                  value={formData.education}
                  onChange={handleChange}
                  placeholder="e.g. B.Tech in Computer Science"
                />
              </div>

              <div className="profile-field">
                <label>Experience</label>
                <input
                  type="text"
                  name="experience"
                  value={formData.experience}
                  onChange={handleChange}
                  placeholder="e.g. Fresher / 1 year"
                />
              </div>

              <div className="profile-field profile-full-width">
                <label>About Me</label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  placeholder="Write a short introduction about yourself..."
                  rows={5}
                  maxLength={1000}
                />

                <small>
                  {formData.bio.length}/1000 characters
                </small>
              </div>

            </div>
          </div>

          {/* Job Preferences */}
          <div className="profile-card">

            <div className="profile-section-heading">
              <div className="profile-section-icon">
                <Target size={20} />
              </div>

              <div>
                <h2>Job Preferences</h2>
                <p>
                  Choose the type of opportunities you are looking for.
                </p>
              </div>
            </div>

            <div className="profile-form-grid">

              <div className="profile-field">
                <label>Preferred Job Type</label>

                <select
                  name="preferredJobType"
                  value={formData.preferredJobType}
                  onChange={handleChange}
                >
                  <option value="">No Preference</option>
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Internship">Internship</option>
                  <option value="Contract">Contract</option>
                </select>
              </div>

              <div className="profile-field">
                <label>Preferred Work Mode</label>

                <select
                  name="preferredWorkMode"
                  value={formData.preferredWorkMode}
                  onChange={handleChange}
                >
                  <option value="">No Preference</option>
                  <option value="Remote">Remote</option>
                  <option value="On-site">On-site</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>

            </div>
          </div>

          {/* Social Links */}
          <div className="profile-card">

            <div className="profile-section-heading">
              <div className="profile-section-icon">
                <Globe size={20} />
              </div>

              <div>
                <h2>Social & Portfolio Links</h2>
                <p>Connect your professional profiles</p>
              </div>
            </div>

            <div className="profile-form-grid">

              <div className="profile-field">
                <label>LinkedIn</label>

                <input
                  type="url"
                  name="linkedin"
                  value={formData.linkedin}
                  onChange={handleChange}
                  placeholder="https://linkedin.com/in/username"
                />
              </div>

              <div className="profile-field">
                <label>
                  <Link size={15} />
                  GitHub
                </label>

                <input
                  type="url"
                  name="github"
                  value={formData.github}
                  onChange={handleChange}
                  placeholder="https://github.com/username"
                />
              </div>

              <div className="profile-field profile-full-width">
                <label>
                  <Globe size={15} />
                  Portfolio Website
                </label>

                <input
                  type="url"
                  name="portfolio"
                  value={formData.portfolio}
                  onChange={handleChange}
                  placeholder="https://yourportfolio.com"
                />
              </div>

            </div>
          </div>


{/* Profile Update Message */}
{(message || error) && (
  <div
    className={`profile-alert ${
      message ? "profile-success" : "profile-error"
    }`}
  >
    {message ? (
      <CheckCircle2 size={18} />
    ) : (
      <AlertCircle size={18} />
    )}

    {message || error}
  </div>
)}
          {/* Save Button */}
          <div className="profile-save-container">
            <button
              type="button"
              className="profile-cancel-button"
              onClick={() => navigate("/")}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="profile-save-button"
              disabled={saving}
            >
              {saving ? (
                <>
                  <LoaderCircle className="profile-spinner" size={18} />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save Changes
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default Profile;
