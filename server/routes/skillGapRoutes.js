
import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  createSkillGapAnalysis,
  getSkillGapHistory,
  getSkillGapById,
  updateRoadmapProgress,
} from "../controllers/skillGapController.js";

const router = express.Router();

router.use(protect);

router.post("/analyze", createSkillGapAnalysis);
router.get("/history", getSkillGapHistory);
router.patch("/:id/roadmap/:week", updateRoadmapProgress);
router.get("/:id", getSkillGapById);

export default router;
