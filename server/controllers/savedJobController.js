
import mongoose from "mongoose";

import SavedJob from "../models/SavedJob.js";
import Job from "../models/Job.js";
import createNotification from "../services/notificationService.js";

// Save a job
export const saveJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.user.userId;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    const job = await Job.findOne({
      _id: jobId,
      isActive: true,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    const existingSavedJob = await SavedJob.findOne({
      userId,
      jobId,
    });

    if (existingSavedJob) {
      return res.status(409).json({
        success: false,
        message: "Job is already saved",
      });
    }

    const savedJob = await SavedJob.create({
      userId,
      jobId,
    });

    // Create job saved notification
    try {
      await createNotification({
        userId,
        title: "Job Saved Successfully",
        message: `You have successfully saved the ${job.title} position at ${job.company}.`,
        type: "job",
        link: "/saved-jobs",
      });
    } catch (notificationError) {
      console.error(
        "Job notification error:",
        notificationError
      );
    }

    return res.status(201).json({
      success: true,
      message: "Job saved successfully",
      savedJob,
    });
  } catch (error) {
    // Handle duplicate bookmark requests safely
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Job is already saved",
      });
    }

    console.error("Save job error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to save job",
    });
  }
};

// Get all saved jobs of logged-in user
export const getSavedJobs = async (req, res) => {
  try {
    const userId = req.user.userId;

    const savedJobs = await SavedJob.find({ userId })
      .populate("jobId")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: savedJobs.length,
      savedJobs,
    });
  } catch (error) {
    console.error("Get saved jobs error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch saved jobs",
    });
  }
};

// Remove a saved job
export const removeSavedJob = async (req, res) => {
  try {
    const { savedJobId } = req.params;
    const userId = req.user.userId;

    if (!mongoose.Types.ObjectId.isValid(savedJobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid saved job ID",
      });
    }

    const savedJob = await SavedJob.findOneAndDelete({
      _id: savedJobId,
      userId,
    });

    if (!savedJob) {
      return res.status(404).json({
        success: false,
        message: "Saved job not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Job removed from saved jobs",
    });
  } catch (error) {
    console.error("Remove saved job error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to remove saved job",
    });
  }
};
