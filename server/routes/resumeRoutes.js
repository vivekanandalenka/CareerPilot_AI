
import express from "express";

import protect from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

import {
  uploadAndAnalyzeResume,
  getResumeHistory,
  getResumeById
} from "../controllers/resumeController.js";

const router = express.Router();

router.use(protect);

router.post(
  "/analyze",
  upload.single("resume"),
  uploadAndAnalyzeResume
);

router.get("/history", getResumeHistory);

router.get("/:id", getResumeById);

export default router;
