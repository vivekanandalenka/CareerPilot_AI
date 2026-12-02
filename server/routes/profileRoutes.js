
import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
  getProfile,
  updateProfile
} from "../controllers/profileController.js";

const router = express.Router();

// All profile routes require authentication
router.use(protect);

// Get current user's profile
router.get("/", getProfile);

// Update current user's profile
router.put("/update", updateProfile);

export default router;
