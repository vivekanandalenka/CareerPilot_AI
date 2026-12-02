import { useEffect, useState } from "react";

import {
  ArrowLeft,
  Bookmark,
  BookmarkX,
  BriefcaseBusiness,
  Building2,
  MapPin,
  Search,
  Trash2,
  LoaderCircle,
  ExternalLink,
  AlertCircle,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import API from "../lib/api";
import "./SavedJobs.css";

function SavedJobs() {
  const navigate = useNavigate();

  const [savedJobs, setSavedJobs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  const fetchSavedJobs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/saved-jobs");

      setSavedJobs(response.data.savedJobs || []);
    } catch (err) {
      console.error("Fetch saved jobs error:", err);

      setError(
        err.response?.data?.message || "Unable to load saved jobs."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveJob = async (savedJobId) => {
    try {
      setRemovingId(savedJobId);

      await API.delete(`/saved-jobs/${savedJobId}`);

      setSavedJobs((prev) =>
        prev.filter((item) => item._id !== savedJobId)
      );
    } catch (err) {
      console.error("Remove saved job error:", err);

      setError(
        err.response?.data?.message || "Unable to remove saved job."
      );
    } finally {
      setRemovingId(null);
    }
  };

  const filteredJobs = savedJobs.filter((savedItem) => {
    const job = savedItem.jobId;

    if (!job) return false;

    const searchText = searchTerm.toLowerCase();

    return (
      job.title?.toLowerCase().includes(searchText) ||
      job.company?.toLowerCase().includes(searchText) ||
      job.location?.toLowerCase().includes(searchText) ||
      job.requiredSkills?.some((skill) =>
        skill.toLowerCase().includes(searchText)
      )
    );
  });

  return (
    <div className="saved-jobs-page">

      <div className="saved-jobs-container">

        {/* Header */}
        <div className="saved-jobs-header">

          <div className="saved-jobs-heading">

            <button
              className="saved-jobs-back"
              onClick={() => navigate("/job-recommendations")}
            >
              <ArrowLeft size={18} />
              Back
            </button>

            <div className="saved-jobs-title-row">
              <div className="saved-jobs-title-icon">
                <Bookmark size={25} />
              </div>

              <div>
                <h1>Saved Jobs</h1>
                <p>Your bookmarked job opportunities</p>
              </div>
            </div>

          </div>

          <div className="saved-jobs-count">
            <Bookmark size={17} />
            {savedJobs.length} Saved
          </div>

        </div>

        {/* Search */}
        <div className="saved-jobs-search">

          <Search size={19} />

          <input
            type="text"
            placeholder="Search saved jobs by title, company or skill..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

        </div>

        {/* Error */}
        {error && (
          <div className="saved-jobs-error">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="saved-jobs-loading">
            <LoaderCircle className="saved-jobs-spinner" size={35} />
            <p>Loading your saved jobs...</p>
          </div>

        ) : savedJobs.length === 0 ? (

          /* Empty State */
          <div className="saved-jobs-empty">

            <div className="saved-jobs-empty-icon">
              <BookmarkX size={42} />
            </div>

            <h2>No Saved Jobs Yet</h2>

            <p>
              You haven't bookmarked any jobs yet.
              Explore job recommendations and save jobs
              that match your career goals.
            </p>

            <button
              onClick={() => navigate("/job-recommendations")}
            >
              <BriefcaseBusiness size={18} />
              Explore Jobs
            </button>

          </div>

        ) : filteredJobs.length === 0 ? (

          <div className="saved-jobs-no-results">
            <Search size={35} />
            <h3>No matching jobs found</h3>
            <p>Try searching with another keyword.</p>
          </div>

        ) : (

          /* Saved Job Cards */
          <div className="saved-jobs-grid">

            {filteredJobs.map((savedItem) => {
              const job = savedItem.jobId;

              return (
                <div
                  className="saved-job-card"
                  key={savedItem._id}
                >

                  <div className="saved-job-top">

                    <div className="saved-job-company-icon">
                      <Building2 size={24} />
                    </div>

                   <button
  className="saved-job-remove"
  onClick={() => handleRemoveJob(savedItem._id)}
  disabled={removingId === savedItem._id}
  title="Remove saved job"
>
  {removingId === savedItem._id ? (
    <LoaderCircle size={16} className="saved-jobs-spinner" />
  ) : (
    <>
      <Trash2 size={16} />
      Remove
    </>
  )}
</button>

                  </div>

                  <h2>{job.title}</h2>

                  <p className="saved-job-company">
                    {job.company}
                  </p>

                  <div className="saved-job-details">

                    <span>
                      <MapPin size={15} />
                      {job.location || "Remote"}
                    </span>

                    <span>
                      <BriefcaseBusiness size={15} />
                      {job.jobType || "Full-time"}
                    </span>

                  </div>

                  <div className="saved-job-tags">

                    <span>
                      {job.experienceLevel || "Fresher"}
                    </span>

                    <span>
                      {job.salary || "Not disclosed"}
                    </span>

                  </div>

                  {job.requiredSkills?.length > 0 && (
                    <div className="saved-job-skills">

                      <h4>Required Skills</h4>

                      <div>
                        {job.requiredSkills.slice(0, 5).map(
                          (skill, index) => (
                            <span key={index}>
                              {skill}
                            </span>
                          )
                        )}
                      </div>

                    </div>
                  )}

                  <div className="saved-job-actions">

                    {job.applyLink ? (
                      <a
                        href={job.applyLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="saved-job-apply"
                      >
                        Apply Now
                        <ExternalLink size={16} />
                      </a>
                    ) : (
                      <button
                        className="saved-job-apply unavailable"
                        disabled
                      >
                        Application Link Unavailable
                      </button>
                    )}

                  </div>

                </div>
              );
            })}

          </div>
        )}

      </div>

    </div>
  );
}

export default SavedJobs;