import { Router } from "express";
import { authenticate } from "../middlewares/authMiddleware.js";
import {
  validateCreateConversation,
  validateIdParam,
} from "../middlewares/validateMiddleware.js";
import {
  listConversations,
  createOrGetConversation,
  getConversation,
  deleteConversation,
} from "../controllers/conversationController.js";

const router = Router();

router.use(authenticate);

router.get("/", listConversations);
router.post("/", validateCreateConversation, createOrGetConversation);
router.get(
  "/:conversationId",
  validateIdParam("conversationId"),
  getConversation,
);
router.delete(
  "/:conversationId",
  validateIdParam("conversationId"),
  deleteConversation,
);

export default router;
