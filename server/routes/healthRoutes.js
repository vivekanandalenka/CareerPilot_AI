import express from "express";
import mongoose from "mongoose";

const router = express.Router();

router.get("/", (req, res) => {
  const databaseConnected =
    mongoose.connection.readyState === 1;

  res.status(200).json({
    success: true,
    message: "CareerPilot AI API is running",
    database: databaseConnected
      ? "connected"
      : "disconnected",
    timestamp: new Date()
  });
});

export default router;