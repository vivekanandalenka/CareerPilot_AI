
import Job from "../models/Job.js";
import User from "../models/User.js";
import { generateJobMatchReason } from "../services/jobService.js";

// Normalize skills for comparison
const normalizeSkill = (skill) =>
  String(skill).toLowerCase().trim().replace(/\s+/g, " ");

// Equivalent skill names
const skillAliases = {
  "react.js": "react",
  reactjs: "react",
  node: "node.js",
  nodejs: "node.js",
  express: "express.js",
  expressjs: "express.js",
  mongo: "mongodb",
  "mongo db": "mongodb",
  js: "javascript",
  ts: "typescript",
  next: "next.js",
  nextjs: "next.js",
  "vue.js": "vue",
  vuejs: "vue",
  "angular.js": "angular",
  angularjs: "angular",
  postgres: "postgresql",
  "postgres sql": "postgresql",
  tailwind: "tailwind css",
  tailwindcss: "tailwind css",
  rest: "rest api",
  "restful api": "rest api",
};

const getCanonicalSkill = (skill) => {
  const normalized = normalizeSkill(skill);
  return skillAliases[normalized] || normalized;
};

// Validate work mode
const validWorkModes = ["Remote", "On-site", "Hybrid"];

// Experience levels in ranking order
const experienceLevels = [
  "Fresher",
  "Beginner",
  "Intermediate",
  "Advanced",
];

// Convert candidate experience into a standard level
const getCandidateExperienceLevel = (experience) => {
  if (!experience || typeof experience !== "string") {
    return null;
  }

  const value = experience.toLowerCase().trim();

  if (
    value.includes("fresher") ||
    value.includes("student") ||
    value.includes("no experience") ||
    value.includes("no work experience")
  ) {
    return "Fresher";
  }

  if (value.includes("advanced") || value.includes("senior")) {
    return "Advanced";
  }

  if (value.includes("intermediate") || value.includes("mid-level")) {
    return "Intermediate";
  }

  if (value.includes("beginner") || value.includes("junior")) {
    return "Beginner";
  }

  const yearMatch = value.match(/(\d+(?:\.\d+)?)\s*(?:\+?\s*)?(?:years?|yrs?)/);

  if (yearMatch) {
    const years = Number(yearMatch[1]);

    if (years < 1) return "Fresher";
    if (years <= 2) return "Beginner";
    if (years <= 4) return "Intermediate";

    return "Advanced";
  }

  return null;
};

// Calculate experience compatibility
const calculateExperienceScore = (
  candidateLevel,
  jobLevel
) => {
  if (!candidateLevel || !jobLevel) {
    return null;
  }

  const candidateIndex = experienceLevels.indexOf(candidateLevel);
  const jobIndex = experienceLevels.indexOf(jobLevel);

  if (candidateIndex === -1 || jobIndex === -1) {
    return null;
  }

  const difference = Math.abs(candidateIndex - jobIndex);

  if (difference === 0) return 100;
  if (difference === 1) return 70;
  if (difference === 2) return 40;

  return 10;
};

// Calculate smart ranking score
const calculateRanking = ({
  matchPercentage,
  experienceScore,
  jobTypeScore,
  workModeScore,
}) => {
  const factors = [
    {
      score: matchPercentage,
      weight: 60,
    },
    {
      score: experienceScore,
      weight: 20,
    },
    {
      score: jobTypeScore,
      weight: 10,
    },
    {
      score: workModeScore,
      weight: 10,
    },
  ];

  const activeFactors = factors.filter(
    (factor) => factor.score !== null
  );

  const totalWeight = activeFactors.reduce(
    (total, factor) => total + factor.weight,
    0
  );

  const weightedScore = activeFactors.reduce(
    (total, factor) =>
      total + factor.score * factor.weight,
    0
  );

  return totalWeight > 0
    ? Math.round(weightedScore / totalWeight)
    : 0;
};

// Get all active jobs
export const getAllJobs = async (req, res) => {
  try {
    const {
      search,
      jobType,
      experienceLevel,
      location,
      workMode,
    } = req.query;

    const filter = {
      isActive: true,
    };

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { company: { $regex: search, $options: "i" } },
        { requiredSkills: { $regex: search, $options: "i" } },
      ];
    }

    if (jobType) filter.jobType = jobType;

    if (experienceLevel) {
      filter.experienceLevel = experienceLevel;
    }

    if (location) {
      filter.location = { $regex: location, $options: "i" };
    }

    if (workMode) {
      if (!validWorkModes.includes(workMode)) {
        return res.status(400).json({
          success: false,
          message: "Invalid work mode.",
        });
      }

      filter.workMode = workMode;
    }

    const jobs = await Job.find(filter).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    console.error("Get jobs error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch jobs",
    });
  }
};

// Get personalized AI job recommendations
export const getJobRecommendations = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select(
      "skills experience preferredJobType preferredWorkMode"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const userSkills = Array.isArray(user.skills)
      ? user.skills.filter(
          (skill) => typeof skill === "string" && skill.trim()
        )
      : [];

    if (userSkills.length === 0) {
      return res.status(400).json({
        success: false,
        message:
          "Please add your skills to your profile before getting job recommendations.",
      });
    }

    // Convert user skills into canonical skill names
    const normalizedUserSkills = new Set(
      userSkills.map(getCanonicalSkill)
    );

    // Candidate preferences
    const candidateExperience = getCandidateExperienceLevel(
      user.experience
    );

    const preferredJobType = user.preferredJobType || "";
    const preferredWorkMode = user.preferredWorkMode || "";

    // Apply optional work mode filter
  // Apply saved job preferences as filters
const jobFilter = {
  isActive: true,
};

// Filter by preferred job type
if (preferredJobType) {
  jobFilter.jobType = preferredJobType;
}

// Filter by preferred work mode
// if (preferredWorkMode) {
//   jobFilter.workMode = preferredWorkMode;
// }

const { workMode } = req.query;

    if (workMode) {
  if (!validWorkModes.includes(workMode)) {
    return res.status(400).json({
      success: false,
      message: "Invalid work mode.",
    });
  }

 if (workMode) {
  if (!validWorkModes.includes(workMode)) {
    return res.status(400).json({
      success: false,
      message: "Invalid work mode.",
    });
  }

  // Dropdown selection overrides profile preference
  jobFilter.workMode = workMode;
} else if (preferredWorkMode) {
  // Use saved preference when dropdown is set to All
  jobFilter.workMode = preferredWorkMode;
}

  jobFilter.workMode = workMode;
}

    const jobs = await Job.find(jobFilter).sort({
      createdAt: -1,
    });

    // Calculate skill matches and smart ranking
    const recommendations = jobs.map((job) => {
      const requiredSkills = job.requiredSkills || [];

      const matchedSkills = requiredSkills.filter((skill) =>
        normalizedUserSkills.has(getCanonicalSkill(skill))
      );

      const missingSkills = requiredSkills.filter(
        (skill) =>
          !normalizedUserSkills.has(getCanonicalSkill(skill))
      );

      const matchPercentage =
        requiredSkills.length > 0
          ? Math.round(
              (matchedSkills.length / requiredSkills.length) * 100
            )
          : 0;

      // Experience compatibility
      const experienceScore = calculateExperienceScore(
        candidateExperience,
        job.experienceLevel
      );

      // Job type preference
      const jobTypeScore = preferredJobType
        ? job.jobType === preferredJobType
          ? 100
          : 0
        : null;

      // Work mode preference
      const workModeScore = preferredWorkMode
        ? job.workMode === preferredWorkMode
          ? 100
          : 0
        : null;

      // Final smart ranking score
      const rankingScore = calculateRanking({
        matchPercentage,
        experienceScore,
        jobTypeScore,
        workModeScore,
      });

      return {
        ...job.toObject(),
        matchedSkills,
        missingSkills,
        matchPercentage,
        rankingScore,
        rankingBreakdown: {
          skillMatch: matchPercentage,
          experienceMatch: experienceScore,
          jobTypeMatch: jobTypeScore,
          workModeMatch: workModeScore,
        },
        matchReason:
          "Your skill match has been calculated. Review the matched and missing skills to understand your suitability for this role.",
      };
    });

    // Highest smart ranking score first
    recommendations.sort((a, b) => {
      if (b.rankingScore !== a.rankingScore) {
        return b.rankingScore - a.rankingScore;
      }

      return b.matchPercentage - a.matchPercentage;
    });

    // Generate AI explanations only for the top 10 jobs
    const topRecommendations = recommendations.slice(0, 10);

    const aiRecommendations = await Promise.all(
      topRecommendations.map(async (job) => {
        const matchReason = await generateJobMatchReason({
          userSkills,
          job,
          matchedSkills: job.matchedSkills,
          missingSkills: job.missingSkills,
          matchPercentage: job.matchPercentage,
        });

        return {
          ...job,
          matchReason,
        };
      })
    );

    // Replace fallback explanations for the top 10
    const aiRecommendationMap = new Map(
      aiRecommendations.map((job) => [
        job._id.toString(),
        job.matchReason,
      ])
    );

    const finalRecommendations = recommendations.map((job) => ({
      ...job,
      matchReason:
        aiRecommendationMap.get(job._id.toString()) ||
        job.matchReason,
    }));

    return res.status(200).json({
      success: true,
      count: finalRecommendations.length,
      recommendations: finalRecommendations,
    });
  } catch (error) {
    console.error("Job recommendations error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate job recommendations",
    });
  }
};
