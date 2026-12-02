
import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  getUserSkills,
  updateUserSkills,
} from "../controllers/userSkillController.js";

const router = express.Router();

router.use(protect);

router.get("/", getUserSkills);
router.put("/", updateUserSkills);

export default router;
