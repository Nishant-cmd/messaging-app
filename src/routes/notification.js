import { Router } from "express";
import { authenticate } from "../middlewares/authMiddleware.js";
import { validateIdParam } from "../middlewares/validateMiddleware.js";
import {
  listNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} from "../controllers/notificationController.js";

const router = Router();

router.use(authenticate);

router.get("/", listNotifications);
router.patch("/read-all", markAllNotificationsRead);
router.patch(
  "/:notificationId/read",
  validateIdParam("notificationId"),
  markNotificationRead,
);
router.delete(
  "/:notificationId",
  validateIdParam("notificationId"),
  deleteNotification,
);

export default router;
