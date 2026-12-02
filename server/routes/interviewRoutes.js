
import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  startInterview,
  submitInterviewAnswer,
  completeInterview,
  getInterviewHistory,
  getInterviewById
} from "../controllers/interviewController.js";

const router = express.Router();

// All interview routes require authentication
router.use(protect);

// Start a new interview
router.post("/start", startInterview);

// Submit an answer and get AI evaluation
router.post("/answer", submitInterviewAnswer);

// Complete an interview
router.post("/complete", completeInterview);

// Get interview history
router.get("/history", getInterviewHistory);

// Get a specific interview
router.get("/:id", getInterviewById);

export default router;
