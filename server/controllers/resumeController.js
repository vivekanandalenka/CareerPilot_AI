
import fs from "fs/promises";
import pdf from "pdf-parse/lib/pdf-parse.js";

import Resume from "../models/Resume.js";
import analyzeResume from "../services/groqService.js";
import createNotification from "../services/notificationService.js";

export const uploadAndAnalyzeResume = async (req, res) => {
  let filePath;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF resume"
      });
    }

    filePath = req.file.path;

    // Extract PDF text
    const pdfBuffer = await fs.readFile(filePath);
    const pdfData = await pdf(pdfBuffer);

    const extractedText = pdfData.text.trim();

    if (!extractedText || extractedText.length < 50) {
      return res.status(400).json({
        success: false,
        message: "Unable to extract readable text from this PDF"
      });
    }

    if (extractedText.length > 30000) {
      return res.status(400).json({
        success: false,
        message: "Resume is too large to analyze. Please upload a shorter resume."
      });
    }

    // Analyze resume using Groq
    const analysis = await analyzeResume(extractedText);

    // Save result in MongoDB
    const resume = await Resume.create({
      userId: req.user.userId,
      originalName: req.file.originalname,
      extractedText,
      score: analysis.score,
      analysis: {
        summary: analysis.summary,
        skills: analysis.skills,
        strengths: analysis.strengths,
        weaknesses: analysis.weaknesses,
        suggestions: analysis.suggestions,
        recommendedRoles: analysis.recommendedRoles
      }
    });

    // Create notification
    try {
      await createNotification({
        userId: req.user.userId,
        title: "Resume Analysis Completed",
        message: `Your resume "${req.file.originalname}" has been successfully analyzed. Your score is ${analysis.score}/100.`,
        type: "resume",
        link: "/resume-history"
      });
    } catch (notificationError) {
      console.error(
        "Resume notification error:",
        notificationError
      );
    }

    return res.status(201).json({
      success: true,
      message: "Resume analyzed successfully",
      resume
    });

  } catch (error) {
    console.error("Resume analysis error:", error);

    return res.status(500).json({
      success: false,
      message: "Resume analysis failed. Please try again."
    });

  } finally {
    if (filePath) {
      await fs.unlink(filePath).catch(() => {});
    }
  }
};

// Get logged-in user's resume history
export const getResumeHistory = async (req, res) => {
  try {
    const resumes = await Resume.find({
      userId: req.user.userId
    })
      .select("-extractedText")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: resumes.length,
      resumes
    });

  } catch (error) {
    console.error("Resume history error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch resume history"
    });
  }
};

// Get a single resume analysis
export const getResumeById = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      userId: req.user.userId
    }).select("-extractedText");

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume analysis not found"
      });
    }

    return res.status(200).json({
      success: true,
      resume
    });

  } catch (error) {
    console.error("Get resume error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch resume analysis"
    });
  }
};
