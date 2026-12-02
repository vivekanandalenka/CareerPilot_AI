
import Interview from "../models/Interview.js";

import {
  generateInterviewQuestions,
  evaluateInterviewAnswer
} from "../services/interviewService.js";

import createNotification from "../services/notificationService.js";

// Start a new interview
export const startInterview = async (req, res) => {
  try {
    const { role, interviewType, difficulty, totalQuestions } = req.body;

    if (!role || !interviewType || !difficulty || !totalQuestions) {
      return res.status(400).json({
        success: false,
        message: "Please provide all interview details"
      });
    }

    const allowedTypes = ["Technical", "HR"];
    const allowedDifficulties = ["Beginner", "Intermediate", "Advanced"];
    const questionCount = Number(totalQuestions);

    if (
      !allowedTypes.includes(interviewType) ||
      !allowedDifficulties.includes(difficulty) ||
      !Number.isInteger(questionCount) ||
      questionCount < 1 ||
      questionCount > 20 ||
      typeof role !== "string" ||
      role.trim().length < 2 ||
      role.trim().length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview configuration"
      });
    }

    const questions = await generateInterviewQuestions({
      role: role.trim(),
      interviewType,
      difficulty,
      totalQuestions: questionCount
    });

    const interview = await Interview.create({
      userId: req.user.userId,
      role: role.trim(),
      interviewType,
      difficulty,
      totalQuestions: questionCount,
      questions
    });

    return res.status(201).json({
      success: true,
      message: "Interview started successfully",
      interview
    });
  } catch (error) {
    console.error("Start interview error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to start interview. Please try again."
    });
  }
};

// Submit and evaluate an answer
export const submitInterviewAnswer = async (req, res) => {
  try {
    const { interviewId, questionIndex, answer } = req.body;

    if (
      !interviewId ||
      questionIndex === undefined ||
      typeof answer !== "string" ||
      !answer.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Interview ID, question index and answer are required"
      });
    }

    const index = Number(questionIndex);

    if (!Number.isInteger(index) || index < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid question index"
      });
    }

    if (answer.trim().length > 10000) {
      return res.status(400).json({
        success: false,
        message: "Answer is too long"
      });
    }

    const interview = await Interview.findOne({
      _id: interviewId,
      userId: req.user.userId
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found"
      });
    }

    if (interview.status === "completed") {
      return res.status(400).json({
        success: false,
        message: "This interview is already completed"
      });
    }

    if (index >= interview.questions.length) {
      return res.status(400).json({
        success: false,
        message: "Invalid question index"
      });
    }

    if (interview.questions[index].isAnswered) {
      return res.status(400).json({
        success: false,
        message: "This question has already been answered"
      });
    }

    const currentQuestion = interview.questions[index];

    const evaluation = await evaluateInterviewAnswer({
      role: interview.role,
      interviewType: interview.interviewType,
      difficulty: interview.difficulty,
      question: currentQuestion.question,
      answer: answer.trim()
    });

    currentQuestion.answer = answer.trim();
    currentQuestion.score = evaluation.score;
    currentQuestion.feedback = evaluation.feedback;
    currentQuestion.strengths = evaluation.strengths;
    currentQuestion.improvements = evaluation.improvements;
    currentQuestion.suggestedAnswer = evaluation.suggestedAnswer;
    currentQuestion.isAnswered = true;

    await interview.save();

    return res.status(200).json({
      success: true,
      message: "Answer evaluated successfully",
      evaluation,
      interview
    });
  } catch (error) {
    console.error("Submit answer error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to evaluate answer. Please try again."
    });
  }
};

// Complete an interview
export const completeInterview = async (req, res) => {
  try {
    const { interviewId } = req.body;

    if (!interviewId) {
      return res.status(400).json({
        success: false,
        message: "Interview ID is required"
      });
    }

    const interview = await Interview.findOne({
      _id: interviewId,
      userId: req.user.userId
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found"
      });
    }

    if (interview.status === "completed") {
      return res.status(200).json({
        success: true,
        message: "Interview already completed",
        interview
      });
    }

    const answeredQuestions = interview.questions.filter(
      (question) => question.isAnswered
    );

    if (answeredQuestions.length !== interview.totalQuestions) {
      return res.status(400).json({
        success: false,
        message: "Please answer all questions before completing the interview"
      });
    }

    const totalScore = answeredQuestions.reduce(
      (sum, question) => sum + question.score,
      0
    );

    interview.overallScore = Number(
      (totalScore / interview.totalQuestions).toFixed(1)
    );

    interview.status = "completed";
    interview.completedAt = new Date();

    await interview.save();

    // Create interview completion notification
    try {
      await createNotification({
        userId: req.user.userId,
        title: "Mock Interview Completed",
        message: `Your ${interview.role} interview is completed. Your overall score is ${interview.overallScore}/10.`,
        type: "interview",
        link: `/mock-interview/results/${interview._id}`
      });
    } catch (notificationError) {
      console.error(
        "Interview notification error:",
        notificationError
      );
    }

    return res.status(200).json({
      success: true,
      message: "Interview completed successfully",
      interview
    });
  } catch (error) {
    console.error("Complete interview error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to complete interview"
    });
  }
};

// Get interview history
export const getInterviewHistory = async (req, res) => {
  try {
    const interviews = await Interview.find({
      userId: req.user.userId
    })
      .select("-questions.answer")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: interviews.length,
      interviews
    });
  } catch (error) {
    console.error("Interview history error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch interview history"
    });
  }
};

// Get a specific interview
export const getInterviewById = async (req, res) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found"
      });
    }

    return res.status(200).json({
      success: true,
      interview
    });
  } catch (error) {
    console.error("Get interview error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch interview"
    });
  }
};
