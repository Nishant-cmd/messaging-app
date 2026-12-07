import { prisma } from "../lib/prisma.js";

const createNotification = async ({ userId, content }) => {
  return prisma.notification.create({
    data: {
      userId,
      content,
    },
  });
};

const getNotificationsByUserId = async (
  userId,
  { unreadOnly = false } = {},
) => {
  return prisma.notification.findMany({
    where: {
      userId,
      ...(unreadOnly ? { isRead: false } : {}),
    },
    orderBy: {
      timeStamp: "desc",
    },
  });
};

const countUnreadNotifications = async (userId) => {
  return prisma.notification.count({
    where: {
      userId,
      isRead: false,
    },
  });
};

const findNotificationById = async (notificationId) => {
  return prisma.notification.findUnique({
    where: {
      notificationId,
    },
  });
};

const markNotificationAsRead = async (notificationId) => {
  return prisma.notification.update({
    where: {
      notificationId,
    },
    data: {
      isRead: true,
    },
  });
};

const markAllNotificationsAsRead = async (userId) => {
  return prisma.notification.updateMany({
    where: {
      userId,
      isRead: false,
    },
    data: {
      isRead: true,
    },
  });
};

const deleteNotification = async (notificationId) => {
  return prisma.notification.delete({
    where: {
      notificationId,
    },
  });
};

export {
  createNotification,
  getNotificationsByUserId,
  countUnreadNotifications,
  findNotificationById,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
};
