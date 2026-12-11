import { useState, useEffect } from "react";
import { notificationService } from "../../api";
import { useToast } from "../../hooks/useToast";
import Button from "../common/Button";
import Card from "../common/Card";

const Notifications = () => {
  const { addToast } = useToast();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const res = await notificationService.listNotifications(unreadOnly);
        if (active) {
          setNotifications(res.data.notifications || []);
          setUnreadCount(res.data.unreadCount || 0);
        }
      } catch (err) {
        if (active) {
          addToast(
            err.response?.data?.message || "Failed to load notifications",
            "error",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };
    init();
    return () => {
      active = false;
    };
  }, [unreadOnly, addToast]);

  const handleMarkRead = async (notificationId) => {
    try {
      await notificationService.markRead(notificationId);
      setNotifications((prev) =>
        unreadOnly
          ? prev.filter((n) => n.notificationId !== notificationId)
          : prev.map((n) =>
              n.notificationId === notificationId ? { ...n, isRead: true } : n,
            ),
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      window.dispatchEvent(new Event("app:refresh"));
    } catch (err) {
      addToast(
        err.response?.data?.message || "Failed to mark notification as read",
        "error",
      );
    }
  };

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    try {
      await notificationService.markAllRead();
      if (unreadOnly) {
        setNotifications([]);
      } else {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      }
      setUnreadCount(0);
      window.dispatchEvent(new Event("app:refresh"));
      addToast("All notifications marked as read", "success");
    } catch (err) {
      addToast(
        err.response?.data?.message || "Failed to mark all as read",
        "error",
      );
    } finally {
      setMarkingAll(false);
    }
  };

  const handleDelete = async (notificationId, wasUnread) => {
    try {
      await notificationService.deleteNotification(notificationId);
      setNotifications((prev) =>
        prev.filter((n) => n.notificationId !== notificationId),
      );
      if (wasUnread) {
        setUnreadCount((c) => Math.max(0, c - 1));
      }
      window.dispatchEvent(new Event("app:refresh"));
      addToast("Notification deleted", "info");
    } catch (err) {
      addToast(
        err.response?.data?.message || "Failed to delete notification",
        "error",
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-sm text-gray-600">
            {unreadCount > 0
              ? `${unreadCount} unread notification${unreadCount !== 1 ? "s" : ""}`
              : "You're all caught up"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={!unreadOnly ? "primary" : "secondary"}
            size="small"
            onClick={() => setUnreadOnly(false)}
          >
            All
          </Button>
          <Button
            variant={unreadOnly ? "primary" : "secondary"}
            size="small"
            onClick={() => setUnreadOnly(true)}
          >
            Unread
          </Button>
          {unreadCount > 0 && (
            <Button
              variant="secondary"
              size="small"
              loading={markingAll}
              onClick={handleMarkAllRead}
            >
              Mark all read
            </Button>
          )}
        </div>
      </div>

      {loading ? (
        <Card className="p-6 text-center text-sm text-gray-500">
          Loading notifications...
        </Card>
      ) : notifications.length === 0 ? (
        <Card className="p-8 text-center text-sm text-gray-500">
          {unreadOnly ? "No unread notifications" : "No notifications yet"}
        </Card>
      ) : (
        <div className="space-y-2.5">
          {notifications.map((n) => (
            <Card
              key={n.notificationId}
              className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                !n.isRead ? "border-primary-200 bg-primary-50/40" : ""
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <span
                  className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                    n.isRead ? "bg-gray-300" : "bg-primary-500"
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-sm text-gray-900">{n.content}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(n.timeStamp).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!n.isRead && (
                  <Button
                    variant="secondary"
                    size="small"
                    onClick={() => handleMarkRead(n.notificationId)}
                  >
                    Mark read
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="small"
                  onClick={() => handleDelete(n.notificationId, !n.isRead)}
                >
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
