import { Router } from "express";
import { authenticate } from "../middlewares/authMiddleware.js";
import {
  validateSendMessage,
  validateEditMessage,
  validateIdParam,
} from "../middlewares/validateMiddleware.js";
import {
  sendMessage,
  getDirectMessages,
  getConversationMessages,
  editMessage,
  markMessageRead,
  markConversationRead,
  deleteMessage,
} from "../controllers/messageController.js";

const router = Router();

router.use(authenticate);

router.post("/", validateSendMessage, sendMessage);
router.get(
  "/conversation/:userId",
  validateIdParam("userId"),
  getDirectMessages,
);
router.get(
  "/conversations/:conversationId",
  validateIdParam("conversationId"),
  getConversationMessages,
);
router.patch(
  "/conversations/:conversationId/read",
  validateIdParam("conversationId"),
  markConversationRead,
);
router.patch("/:messageId/read", validateIdParam("messageId"), markMessageRead);
router.patch(
  "/:messageId",
  validateIdParam("messageId"),
  validateEditMessage,
  editMessage,
);
router.delete("/:messageId", validateIdParam("messageId"), deleteMessage);

export default router;
