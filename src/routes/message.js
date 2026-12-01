import { Router } from "express";
import createMessage from "../models/messageModel.js";

const router = Router();

router.post("/", async (req, res) => {
  const { senderId, recipientId, content } = req.body;
  const message = await createMessage(senderId, recipientId, content);
  if (message) {
    return res.status(500).json({ message: "Error creating user message" });
  }
  return res.status(200).json({ message });
});

export default router;
