import {
  countUnreadNotifications,
  deleteNotification,
  findNotificationById,
  getNotificationsByUserId,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "../models/notificationModel.js";
import { createHttpError } from "../middlewares/errorMiddleware.js";

export async function listNotifications(userId, { unreadOnly = false } = {}) {
  const [notifications, unreadCount] = await Promise.all([
    getNotificationsByUserId(userId, { unreadOnly }),
    countUnreadNotifications(userId),
  ]);

  return { notifications, unreadCount };
}

export async function readNotification(notificationId, userId) {
  const notification = await findNotificationById(notificationId);
  if (!notification) {
    throw createHttpError(404, "Notification not found");
  }
  if (notification.userId !== userId) {
    throw createHttpError(403, "You do not have access to this notification");
  }

  return markNotificationAsRead(notificationId);
}

export async function readAllNotifications(userId) {
  return markAllNotificationsAsRead(userId);
}

export async function removeNotification(notificationId, userId) {
  const notification = await findNotificationById(notificationId);
  if (!notification) {
    throw createHttpError(404, "Notification not found");
  }
  if (notification.userId !== userId) {
    throw createHttpError(403, "You do not have access to this notification");
  }

  return deleteNotification(notificationId);
}
