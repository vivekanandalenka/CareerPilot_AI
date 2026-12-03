import express from "express";

import protect from "../middleware/authMiddleware.js";
import resumeUpload from "../middleware/resumeUploadMiddleware.js";

import {
  uploadAndAnalyzeResume,
  getResumeHistory,
  getResumeById
} from "../controllers/resumeController.js";

const router = express.Router();

router.use(protect);

router.post(
  "/analyze",
  resumeUpload.single("resume"),
  uploadAndAnalyzeResume
);

router.get("/history", getResumeHistory);

router.get("/:id", getResumeById);

export default router;