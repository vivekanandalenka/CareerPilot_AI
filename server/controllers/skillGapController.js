
import SkillGap from "../models/SkillGap.js";
import analyzeSkillGap from "../services/skillGapService.js";

// CREATE SKILL GAP ANALYSIS
export const createSkillGapAnalysis = async (req, res) => {
  try {
    const { targetRole, experienceLevel, currentSkills } = req.body;

    if (!targetRole || !targetRole.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter your target job role.",
      });
    }

    if (!Array.isArray(currentSkills)) {
      return res.status(400).json({
        success: false,
        message: "Please provide your current skills as an array.",
      });
    }

    if (
      !["Beginner", "Intermediate", "Advanced"].includes(
        experienceLevel || "Beginner"
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid experience level.",
      });
    }

    const cleanedSkills = currentSkills
      .filter((skill) => typeof skill === "string")
      .map((skill) => skill.trim())
      .filter(Boolean);

    if (cleanedSkills.length > 50) {
      return res.status(400).json({
        success: false,
        message: "You can enter a maximum of 50 skills.",
      });
    }

    const aiResult = await analyzeSkillGap({
      targetRole: targetRole.trim(),
      experienceLevel: experienceLevel || "Beginner",
      currentSkills: cleanedSkills,
    });

    const skillGap = await SkillGap.create({
      userId: req.user.userId,
      targetRole: targetRole.trim(),
      experienceLevel: experienceLevel || "Beginner",
      currentSkills: cleanedSkills,
      requiredSkills: aiResult.requiredSkills,
      matchedSkills: aiResult.matchedSkills,
      missingSkills: aiResult.missingSkills,
      skillMatchPercentage: aiResult.skillMatchPercentage,
      analysis: {
        summary: aiResult.summary,
        recommendations: aiResult.recommendations,
        learningRoadmap: aiResult.learningRoadmap,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Skill gap analysis completed successfully.",
      skillGap,
    });
  } catch (error) {
    console.error("Skill gap analysis error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to analyze skill gap. Please try again.",
    });
  }
};

// GET SKILL GAP HISTORY
export const getSkillGapHistory = async (req, res) => {
  try {
    const skillGaps = await SkillGap.find({
      userId: req.user.userId,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: skillGaps.length,
      skillGaps,
    });
  } catch (error) {
    console.error("Skill gap history error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch skill gap history.",
    });
  }
};

// GET SINGLE SKILL GAP ANALYSIS
export const getSkillGapById = async (req, res) => {
  try {
    const { id } = req.params;

    const skillGap = await SkillGap.findOne({
      _id: id,
      userId: req.user.userId,
    });

    if (!skillGap) {
      return res.status(404).json({
        success: false,
        message: "Skill gap analysis not found.",
      });
    }

    return res.status(200).json({
      success: true,
      skillGap,
    });
  } catch (error) {
    console.error("Get skill gap error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch skill gap analysis.",
    });
  }
};

// UPDATE LEARNING ROADMAP PROGRESS
export const updateRoadmapProgress = async (req, res) => {
  try {
    const { completed } = req.body;
    const { id, week } = req.params;

    if (typeof completed !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Completed must be true or false.",
      });
    }

    const skillGap = await SkillGap.findOne({
      _id: id,
      userId: req.user.userId,
    });

    if (!skillGap) {
      return res.status(404).json({
        success: false,
        message: "Skill gap analysis not found.",
      });
    }

    const roadmapItem = skillGap.analysis.learningRoadmap.find(
      (item) => item.week === Number(week)
    );

    if (!roadmapItem) {
      return res.status(404).json({
        success: false,
        message: "Learning roadmap week not found.",
      });
    }

    roadmapItem.completed = completed;

    await skillGap.save();

    return res.status(200).json({
      success: true,
      message: "Learning progress updated successfully.",
      skillGap,
    });
  } catch (error) {
    console.error("Roadmap progress error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update learning progress.",
    });
  }
};
