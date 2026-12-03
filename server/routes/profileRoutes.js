import express from "express";

import protect from "../middleware/authMiddleware.js";
import profileUpload from "../middleware/profileUploadMiddleware.js";

import {
  getProfile,
  updateProfile
} from "../controllers/profileController.js";

const router = express.Router();

// All profile routes require authentication
router.use(protect);

// Get current user's profile
router.get("/", getProfile);

// Update profile with optional image upload
router.put(
  "/update",
  profileUpload.single("profileImage"),
  updateProfile
);

export default router;