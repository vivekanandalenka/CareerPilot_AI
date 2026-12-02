
import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import connectDB from "./config/db.js";

import healthRoutes from "./routes/healthRoutes.js";
import authRoutes from "./routes/authRoutes.js";

import resumeRoutes from "./routes/resumeRoutes.js";
import interviewRoutes from "./routes/interviewRoutes.js";
import skillGapRoutes from "./routes/skillGapRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import userSkillRoutes from "./routes/userSkillRoutes.js";
import savedJobRoutes from "./routes/savedJobRoutes.js";
import careerChatRoutes from "./routes/careerChatRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";

const app = express();

const PORT = process.env.PORT || 5000;

// Security
app.use(helmet());

// CORS
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
  })
);

// Body parser
app.use(express.json({ limit: "1mb" }));

// Cookie parser
app.use(cookieParser());

// Logger
app.use(morgan("dev"));

// Default route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to CareerPilot AI Backend"
  });
});

// API routes
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/resumes", resumeRoutes);
app.use("/api/interviews", interviewRoutes);
app.use("/api/skill-gap", skillGapRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/user-skills", userSkillRoutes);
app.use("/api/saved-jobs", savedJobRoutes);
app.use("/api/career-chat", careerChatRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/profile", profileRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found"
  });
});

// Start server
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(
        `CareerPilot AI server running on http://localhost:${PORT}`
      );
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
