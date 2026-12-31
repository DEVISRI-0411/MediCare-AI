
import { useEffect, useState } from "react";
import apiRequest from "../services/api";
import "./Notifications.css";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Fetch all notifications
  const fetchNotifications = async () => {
    try {
      setLoading(true);

      const data = await apiRequest("/notifications/");
      setNotifications(data);

      const countData = await apiRequest(
        "/notifications/unread-count"
      );

      setUnreadCount(countData.unread_count);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Mark one notification as read
  const handleMarkRead = async (notificationId) => {
    try {
      await apiRequest(
        `/notifications/${notificationId}/read`,
        { method: "PUT" }
      );

      setMessage("Notification marked as read!");
      setError("");
      await fetchNotifications();
    } catch (err) {
      setError(err.message);
    }
  };

  // Mark all notifications as read
  const handleMarkAllRead = async () => {
    try {
      await apiRequest("/notifications/read-all", {
        method: "PUT",
      });

      setMessage("All notifications marked as read!");
      setError("");
      await fetchNotifications();
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete notification
  const handleDelete = async (notificationId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this notification?"
    );

    if (!confirmed) return;

    try {
      await apiRequest(`/notifications/${notificationId}`, {
        method: "DELETE",
      });

      setMessage("Notification deleted successfully!");
      setError("");
      await fetchNotifications();
    } catch (err) {
      setError(err.message);
    }
  };

  // Format notification date
  const formatDate = (dateValue) => {
    if (!dateValue) return "Date unavailable";

    return new Date(dateValue).toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="notifications-page">

      <div className="notifications-header">
        <div>
          <h1>Notifications</h1>
          <p>Stay updated with your healthcare activities.</p>
        </div>

        <div className="notification-count">
          {unreadCount} Unread
        </div>
      </div>

      {message && (
        <div className="notification-success">
          {message}
        </div>
      )}

      {error && (
        <div className="notification-error">
          {error}
        </div>
      )}

      <div className="notifications-list-section">

        <div className="notifications-list-header">
          <div>
            <h2>Your Notifications</h2>
            <p>
              {notifications.length} total notifications
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              className="mark-all-btn"
              onClick={handleMarkAllRead}
            >
              Mark All as Read
            </button>
          )}
        </div>

        {loading ? (
          <div className="notifications-empty">
            Loading notifications...
          </div>
        ) : notifications.length === 0 ? (
          <div className="notifications-empty">
            <div className="notification-empty-icon">
              ♧
            </div>
            <h3>No Notifications Yet</h3>
            <p>
              You are all caught up! New updates will
              appear here.
            </p>
          </div>
        ) : (
          <div className="notifications-grid">

            {notifications.map((notification) => {
              const isRead = Number(notification.is_read) === 1;

              return (
                <div
                  className={`notification-card ${
                    isRead ? "read" : "unread"
                  }`}
                  key={notification.notification_id}
                >
                  <div className="notification-card-content">

                    <div className="notification-card-top">
                      <div>
                        <span className="notification-type">
                          {notification.notification_type}
                        </span>

                        <h3>{notification.title}</h3>
                      </div>

                      <span
                        className={`notification-status ${
                          isRead ? "read-status" : "unread-status"
                        }`}
                      >
                        {isRead ? "Read" : "Unread"}
                      </span>
                    </div>

                    <p className="notification-message">
                      {notification.message}
                    </p>

                    <p className="notification-date">
                      {formatDate(notification.created_at)}
                    </p>

                    <div className="notification-actions">

                      {!isRead && (
                        <button
                          type="button"
                          className="notification-read-btn"
                          onClick={() =>
                            handleMarkRead(
                              notification.notification_id
                            )
                          }
                        >
                          Mark as Read
                        </button>
                      )}

                      <button
                        type="button"
                        className="notification-delete-btn"
                        onClick={() =>
                          handleDelete(
                            notification.notification_id
                          )
                        }
                      >
                        Delete
                      </button>

                    </div>
                  </div>
                </div>
              );
            })}

          </div>
        )}

      </div>
    </div>
  );
}

export default Notifications;
