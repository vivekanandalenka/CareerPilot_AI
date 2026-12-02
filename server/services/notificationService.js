
import Notification from "../models/Notification.js";

const createNotification = async ({
  userId,
  title,
  message,
  type = "system",
  link = "",
}) => {
  try {
    if (!userId || !title || !message) {
      throw new Error("User ID, title and message are required.");
    }

    const notification = await Notification.create({
      userId,
      title,
      message,
      type,
      link,
    });

    return notification;
  } catch (error) {
    console.error("Create notification error:", error);
    throw error;
  }
};

export default createNotification;
