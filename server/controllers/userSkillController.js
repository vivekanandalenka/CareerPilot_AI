
import User from "../models/User.js";

// Get logged-in user's skills
export const getUserSkills = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select(
      "skills"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      skills: user.skills || [],
    });
  } catch (error) {
    console.error("Get user skills error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch skills",
    });
  }
};

// Add or update logged-in user's skills
export const updateUserSkills = async (req, res) => {
  try {
    const { skills } = req.body;

    if (!Array.isArray(skills)) {
      return res.status(400).json({
        success: false,
        message: "Skills must be provided as an array",
      });
    }

    const cleanedSkills = [
      ...new Set(
        skills
          .filter((skill) => typeof skill === "string")
          .map((skill) => skill.trim())
          .filter((skill) => skill.length > 0)
      ),
    ];

    if (cleanedSkills.length > 50) {
      return res.status(400).json({
        success: false,
        message: "You can add a maximum of 50 skills",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { skills: cleanedSkills },
      {
        new: true,
        runValidators: true,
      }
    ).select("skills");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Skills updated successfully",
      skills: user.skills,
    });
  } catch (error) {
    console.error("Update user skills error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update skills",
    });
  }
};
