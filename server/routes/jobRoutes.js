
import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
  getAllJobs,
  getJobRecommendations,
} from "../controllers/jobController.js";

const router = express.Router();

// Get all active jobs
router.get("/", protect, getAllJobs);

// Get personalized job recommendations
router.get("/recommendations", protect, getJobRecommendations);

export default router;
