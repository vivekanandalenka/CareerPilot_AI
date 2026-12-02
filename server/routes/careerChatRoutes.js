
import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
  sendCareerMessage,
  getCareerChats,
  getCareerChatById,
  deleteCareerChat,
} from "../controllers/careerChatController.js";

const router = express.Router();

// All routes require authentication
router.use(protect);

// Send a message and get AI response
router.post("/message", sendCareerMessage);

// Get all conversations
router.get("/", getCareerChats);

// Get a single conversation
router.get("/:id", getCareerChatById);

// Delete a conversation
router.delete("/:id", deleteCareerChat);

export default router;
