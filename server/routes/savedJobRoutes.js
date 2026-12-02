
import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
  saveJob,
  getSavedJobs,
  removeSavedJob,
} from "../controllers/savedJobController.js";

const router = express.Router();

router.use(protect);

// Save a job
router.post("/:jobId", saveJob);

// Get all saved jobs
router.get("/", getSavedJobs);

// Remove a saved job
router.delete("/:savedJobId", removeSavedJob);

export default router;
