
import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    originalName: {
      type: String,
      required: true
    },

    extractedText: {
      type: String,
      required: true
    },

    score: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },

    analysis: {
      summary: {
        type: String,
        default: ""
      },

      skills: {
        type: [String],
        default: []
      },

      strengths: {
        type: [String],
        default: []
      },

      weaknesses: {
        type: [String],
        default: []
      },

      suggestions: {
        type: [String],
        default: []
      },

      recommendedRoles: {
        type: [String],
        default: []
      }
    }
  },
  {
    timestamps: true
  }
);

const Resume = mongoose.model("Resume", resumeSchema);

export default Resume;
