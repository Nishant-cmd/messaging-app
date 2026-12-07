import * as notificationService from "../services/notificationService.js";

const listNotifications = async (req, res, next) => {
  try {
    const unreadOnly = req.query.unreadOnly === "true";
    const result = await notificationService.listNotifications(req.user.id, {
      unreadOnly,
    });
    return res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

const markNotificationRead = async (req, res, next) => {
  try {
    const notification = await notificationService.readNotification(
      req.params.notificationId,
      req.user.id,
    );
    return res.status(200).json({
      success: true,
      notification,
    });
  } catch (err) {
    next(err);
  }
};

const markAllNotificationsRead = async (req, res, next) => {
  try {
    const result = await notificationService.readAllNotifications(req.user.id);
    return res.status(200).json({
      success: true,
      updatedCount: result.count,
    });
  } catch (err) {
    next(err);
  }
};

const deleteNotification = async (req, res, next) => {
  try {
    await notificationService.removeNotification(
      req.params.notificationId,
      req.user.id,
    );
    return res.status(200).json({
      success: true,
      message: "Notification deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};

export {
  listNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
};
