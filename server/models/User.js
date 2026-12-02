
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 60
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      select: false
    },

    role: {
      type: String,
      enum: ["student", "admin"],
      default: "student"
    },

    profileImage: {
      type: String,
      default: ""
    },

    phone: {
      type: String,
      default: "",
      trim: true
    },

    headline: {
      type: String,
      default: "",
      trim: true,
      maxlength: 120
    },

    location: {
      type: String,
      default: "",
      trim: true
    },

    bio: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1000
    },

    education: {
      type: String,
      default: "",
      trim: true
    },

    experience: {
      type: String,
      default: "",
      trim: true
    },

    linkedin: {
      type: String,
      default: "",
      trim: true
    },

    github: {
      type: String,
      default: "",
      trim: true
    },

    portfolio: {
      type: String,
      default: "",
      trim: true
    },

    // Skills used for AI job recommendations
    skills: {
      type: [String],
      default: []
    },

    isActive: {
      type: Boolean,
      default: true
    },

    // Job recommendation preferences
    preferredJobType: {
      type: String,
      enum: ["", "Full-time", "Part-time", "Internship", "Contract"],
      default: ""
    },

    preferredWorkMode: {
      type: String,
      enum: ["", "Remote", "On-site", "Hybrid"],
      default: ""
    },

  },
  {
    timestamps: true
  }
);

const User = mongoose.model("User", userSchema);

export default User;
