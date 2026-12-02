
import mongoose from "mongoose";

const interviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    role: {
      type: String,
      required: true,
      trim: true
    },
    interviewType: {
      type: String,
      enum: ["Technical", "HR"],
      required: true
    },
    difficulty: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      required: true
    },
    totalQuestions: {
      type: Number,
      required: true,
      min: 1,
      max: 20
    },
    questions: [
      {
        question: { type: String, required: true },
        answer: { type: String, default: "" },
        score: { type: Number, min: 0, max: 10, default: 0 },
        feedback: { type: String, default: "" },
        strengths: { type: [String], default: [] },
        improvements: { type: [String], default: [] },
        suggestedAnswer: { type: String, default: "" },
        isAnswered: { type: Boolean, default: false }
      }
    ],
    status: {
      type: String,
      enum: ["in-progress", "completed"],
      default: "in-progress"
    },
    overallScore: {
      type: Number,
      min: 0,
      max: 10,
      default: 0
    },
    completedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

const Interview = mongoose.model("Interview", interviewSchema);

export default Interview;
