import api from "./api";

/**
 * Notification API calls
 * GET /notifications
 * PATCH /notifications/read-all
 * PATCH /notifications/:notificationId/read
 * DELETE /notifications/:notificationId
 */
export const notificationService = {
  listNotifications: (unreadOnly = false) =>
    api.get("/notifications", {
      params: unreadOnly ? { unreadOnly: true } : {},
    }),
  markAllRead: () => api.patch("/notifications/read-all"),
  markRead: (notificationId) =>
    api.patch(`/notifications/${notificationId}/read`),
  deleteNotification: (notificationId) =>
    api.delete(`/notifications/${notificationId}`),
};
