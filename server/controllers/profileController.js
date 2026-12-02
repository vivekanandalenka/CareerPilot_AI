
import User from "../models/User.js";

// Get logged-in user's profile
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    console.error("Get profile error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch profile"
    });
  }
};

// Update logged-in user's profile
export const updateProfile = async (req, res) => {
  try {
    const {
      name,
      phone,
      headline,
      location,
      bio,
      education,
      experience,
      linkedin,
      github,
      portfolio,
      profileImage,
      preferredJobType,
      preferredWorkMode
    } = req.body;

    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    if (name !== undefined) {
      if (
        typeof name !== "string" ||
        name.trim().length < 2 ||
        name.trim().length > 60
      ) {
        return res.status(400).json({
          success: false,
          message: "Name must be between 2 and 60 characters"
        });
      }

      user.name = name.trim();
    }

    const profileFields = {
      phone,
      headline,
      location,
      bio,
      education,
      experience,
      linkedin,
      github,
      portfolio,
      profileImage
    };

    for (const [field, value] of Object.entries(profileFields)) {
      if (value !== undefined) {
        if (typeof value !== "string") {
          return res.status(400).json({
            success: false,
            message: `${field} must be a string`
          });
        }

        user[field] = value.trim();
      }
    }

    // Update preferred job type
    if (preferredJobType !== undefined) {
      const validJobTypes = [
        "",
        "Full-time",
        "Part-time",
        "Internship",
        "Contract"
      ];

      if (!validJobTypes.includes(preferredJobType)) {
        return res.status(400).json({
          success: false,
          message: "Invalid preferred job type"
        });
      }

      user.preferredJobType = preferredJobType;
    }

    // Update preferred work mode
    if (preferredWorkMode !== undefined) {
      const validWorkModes = [
        "",
        "Remote",
        "On-site",
        "Hybrid"
      ];

      if (!validWorkModes.includes(preferredWorkMode)) {
        return res.status(400).json({
          success: false,
          message: "Invalid preferred work mode"
        });
      }

      user.preferredWorkMode = preferredWorkMode;
    }

    await user.save();

    const updatedUser = await User.findById(user._id).select("-password");

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser
    });
  } catch (error) {
    console.error("Update profile error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update profile"
    });
  }
};
