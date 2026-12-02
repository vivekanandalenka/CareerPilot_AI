
import CareerChat from "../models/CareerChat.js";
import generateCareerResponse from "../services/careerChatService.js";

// Send message and generate AI response
export const sendCareerMessage = async (req, res) => {
  try {
    const { chatId, message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a message.",
      });
    }

    if (message.trim().length > 3000) {
      return res.status(400).json({
        success: false,
        message: "Message cannot exceed 3000 characters.",
      });
    }

    let chat;

    // Find existing conversation
    if (chatId) {
      chat = await CareerChat.findOne({
        _id: chatId,
        userId: req.user.userId,
      });

      if (!chat) {
        return res.status(404).json({
          success: false,
          message: "Conversation not found.",
        });
      }
    } else {
      // Create new conversation
      chat = await CareerChat.create({
        userId: req.user.userId,
        title: message.trim().slice(0, 50),
        messages: [],
      });
    }

    // Save user message
    chat.messages.push({
      role: "user",
      content: message.trim(),
    });

    // Generate AI response
    const aiResponse = await generateCareerResponse(
      chat.messages.map((item) => ({
        role: item.role,
        content: item.content,
      }))
    );

    // Save AI response
    chat.messages.push({
      role: "assistant",
      content: aiResponse,
    });

    await chat.save();

    return res.status(200).json({
      success: true,
      message: "AI response generated successfully.",
      chatId: chat._id,
      title: chat.title,
      userMessage: message.trim(),
      aiResponse,
      messages: chat.messages,
    });
  } catch (error) {
    console.error("Send career message error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to process your message.",
    });
  }
};

// Get all conversations
export const getCareerChats = async (req, res) => {
  try {
    const chats = await CareerChat.find({
      userId: req.user.userId,
    })
      .select("title messages createdAt updatedAt")
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: chats.length,
      chats,
    });
  } catch (error) {
    console.error("Get career chats error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch conversations.",
    });
  }
};

// Get one conversation
export const getCareerChatById = async (req, res) => {
  try {
    const chat = await CareerChat.findOne({
      _id: req.params.id,
      userId: req.user.userId,
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    return res.status(200).json({
      success: true,
      chat,
    });
  } catch (error) {
    console.error("Get career chat error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch conversation.",
    });
  }
};

// Delete conversation
export const deleteCareerChat = async (req, res) => {
  try {
    const chat = await CareerChat.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId,
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Conversation deleted successfully.",
    });
  } catch (error) {
    console.error("Delete career chat error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete conversation.",
    });
  }
};
