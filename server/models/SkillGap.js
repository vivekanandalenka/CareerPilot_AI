
import mongoose from "mongoose";

const skillGapSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    targetRole: {
      type: String,
      required: true,
      trim: true,
    },

    experienceLevel: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner",
    },

    currentSkills: {
      type: [String],
      default: [],
    },

    requiredSkills: {
      type: [String],
      default: [],
    },

    matchedSkills: {
      type: [String],
      default: [],
    },

    missingSkills: {
      type: [String],
      default: [],
    },

    skillMatchPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },

    analysis: {
      summary: {
        type: String,
        default: "",
      },

      recommendations: {
        type: [String],
        default: [],
      },

      learningRoadmap: [
        {
          week: Number,
          topic: String,
          description: String,
          skills: {
            type: [String],
            default: [],
          },
          completed: {
            type: Boolean,
            default: false,
          },
        },
      ],
    },
  },
  {
    timestamps: true,
  }
);

const SkillGap = mongoose.model("SkillGap", skillGapSchema);

export default SkillGap;
