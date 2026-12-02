
import { useEffect, useState } from "react";

import {
  Bell,
  CheckCheck,
  Trash2,
  FileText,
  BrainCircuit,
  BriefcaseBusiness,
  MessageSquare,
  Settings,
  LoaderCircle,
  Inbox,
  ArrowLeft,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import API from "../lib/api";
import "./Notifications.css";

function Notifications() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [actionLoading, setActionLoading] = useState("");

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/notifications");

      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);
    } catch (err) {
      console.error("Fetch notifications error:", err);

      setError(
        err.response?.data?.message ||
        "Failed to load notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (notificationId) => {
    try {
      setActionLoading(notificationId);

      await API.patch(`/notifications/${notificationId}/read`);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      console.error("Mark notification as read error:", err);
      setError("Unable to mark notification as read.");
    } finally {
      setActionLoading("");
    }
  };

  const markAllAsRead = async () => {
    try {
      setActionLoading("all");

      await API.patch("/notifications/read-all");

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );

      setUnreadCount(0);
    } catch (err) {
      console.error("Mark all notifications as read error:", err);
      setError("Unable to mark all notifications as read.");
    } finally {
      setActionLoading("");
    }
  };

  const deleteNotification = async (notificationId) => {
    try {
      setActionLoading(notificationId);

      await API.delete(`/notifications/${notificationId}`);

      const deletedNotification = notifications.find(
        (notification) => notification._id === notificationId
      );

      setNotifications((previous) =>
        previous.filter(
          (notification) => notification._id !== notificationId
        )
      );

      if (deletedNotification && !deletedNotification.isRead) {
        setUnreadCount((previous) => Math.max(0, previous - 1));
      }
    } catch (err) {
      console.error("Delete notification error:", err);
      setError("Unable to delete notification.");
    } finally {
      setActionLoading("");
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await markAsRead(notification._id);
    }

    if (notification.link) {
      navigate(notification.link);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "resume":
        return FileText;
      case "interview":
        return BrainCircuit;
      case "job":
        return BriefcaseBusiness;
      case "career":
        return MessageSquare;
      default:
        return Settings;
    }
  };

  const getNotificationStyle = (type) => {
    switch (type) {
      case "resume":
        return "notification-icon resume";
      case "interview":
        return "notification-icon interview";
      case "job":
        return "notification-icon job";
      case "career":
        return "notification-icon career";
      default:
        return "notification-icon system";
    }
  };

  const formatDate = (date) => {
    const notificationDate = new Date(date);
    const now = new Date();

    const difference = now - notificationDate;

    const minutes = Math.floor(difference / 60000);
    const hours = Math.floor(difference / 3600000);
    const days = Math.floor(difference / 86400000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} min ago`;
    if (hours < 24) return `${hours} hr ago`;
    if (days < 7) return `${days} days ago`;

    return notificationDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const filteredNotifications = notifications.filter((notification) => {
    if (filter === "unread") return !notification.isRead;
    if (filter === "read") return notification.isRead;

    return true;
  });

  return (
    <div className="notifications-page">
      <div className="notifications-container">

        <div className="notifications-header">
          <div className="notifications-heading">
            <button
              className="notifications-back"
              onClick={() => navigate("/")}
              title="Back to Dashboard"
            >
              <ArrowLeft size={19} />
            </button>

            <div>
              <h1>Notifications</h1>
              <p>Stay updated with your career activities.</p>
            </div>
          </div>

          {unreadCount > 0 && (
            <button
              className="mark-all-read-btn"
              onClick={markAllAsRead}
              disabled={actionLoading === "all"}
            >
              {actionLoading === "all" ? (
                <LoaderCircle size={16} className="notification-spin" />
              ) : (
                <CheckCheck size={16} />
              )}
              Mark all as read
            </button>
          )}
        </div>

        <div className="notifications-summary">
          <div className="notification-summary-card">
            <div className="summary-icon total">
              <Bell size={21} />
            </div>
            <div>
              <h3>{notifications.length}</h3>
              <p>Total Notifications</p>
            </div>
          </div>

          <div className="notification-summary-card">
            <div className="summary-icon unread">
              <Inbox size={21} />
            </div>
            <div>
              <h3>{unreadCount}</h3>
              <p>Unread Notifications</p>
            </div>
          </div>
        </div>

        <div className="notifications-content">

          <div className="notifications-toolbar">
            <h2>All Notifications</h2>

            <div className="notification-filters">
              <button
                className={filter === "all" ? "active" : ""}
                onClick={() => setFilter("all")}
              >
                All
              </button>

              <button
                className={filter === "unread" ? "active" : ""}
                onClick={() => setFilter("unread")}
              >
                Unread
              </button>

              <button
                className={filter === "read" ? "active" : ""}
                onClick={() => setFilter("read")}
              >
                Read
              </button>
            </div>
          </div>

          {error && (
            <div className="notifications-error">
              {error}
              <button onClick={() => setError("")}>Dismiss</button>
            </div>
          )}

          {loading ? (
            <div className="notifications-loading">
              <LoaderCircle size={30} className="notification-spin" />
              <p>Loading notifications...</p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="notifications-empty">
              <div className="empty-notification-icon">
                <Bell size={35} />
              </div>

              <h3>
                {filter === "unread"
                  ? "No unread notifications"
                  : filter === "read"
                  ? "No read notifications"
                  : "No notifications yet"}
              </h3>

              <p>
                Your career updates and activities will appear here.
              </p>
            </div>
          ) : (
            <div className="notifications-list">
              {filteredNotifications.map((notification) => {
                const Icon = getNotificationIcon(notification.type);

                return (
                  <div
                    className={`notification-card ${
                      !notification.isRead ? "unread" : ""
                    }`}
                    key={notification._id}
                  >
                    <button
                      className={getNotificationStyle(notification.type)}
                      onClick={() =>
                        handleNotificationClick(notification)
                      }
                      title="Open notification"
                    >
                      <Icon size={21} />
                    </button>

                    <button
                      className="notification-details"
                      onClick={() =>
                        handleNotificationClick(notification)
                      }
                    >
                      <div className="notification-title-row">
                        <h3>{notification.title}</h3>

                        {!notification.isRead && (
                          <span className="unread-dot" />
                        )}
                      </div>

                      <p>{notification.message}</p>

                      <span className="notification-time">
                        {formatDate(notification.createdAt)}
                      </span>
                    </button>

                    <div className="notification-actions">
                      {!notification.isRead && (
                        <button
                          className="notification-action-btn"
                          title="Mark as read"
                          disabled={actionLoading === notification._id}
                          onClick={() =>
                            markAsRead(notification._id)
                          }
                        >
                          <CheckCheck size={17} />
                        </button>
                      )}

                      <button
                        className="notification-action-btn delete"
                        title="Delete notification"
                        disabled={actionLoading === notification._id}
                        onClick={() =>
                          deleteNotification(notification._id)
                        }
                      >
                        {actionLoading === notification._id ? (
                          <LoaderCircle
                            size={17}
                            className="notification-spin"
                          />
                        ) : (
                          <Trash2 size={17} />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default Notifications;
