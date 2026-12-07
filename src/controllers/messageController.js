import * as messageService from "../services/messageService.js";

const parsePagination = (query) => {
  const parsedLimit = Number.parseInt(query.limit, 10);
  const parsedOffset = Number.parseInt(query.offset, 10);
  const limit =
    Number.isFinite(parsedLimit) && parsedLimit > 0
      ? Math.min(parsedLimit, 100)
      : 50;
  const offset =
    Number.isFinite(parsedOffset) && parsedOffset >= 0 ? parsedOffset : 0;

  return { limit, offset };
};

const sendMessage = async (req, res, next) => {
  try {
    const senderId = req.user.id;
    const { recipientId, content, conversationId } = req.body;

    const message = await messageService.sendMessage({
      senderId,
      recipientId,
      content,
      conversationId,
    });

    return res.status(201).json({
      success: true,
      message,
    });
  } catch (err) {
    next(err);
  }
};

const getDirectMessages = async (req, res, next) => {
  try {
    const messages = await messageService.getMessagesWithUser(
      req.user.id,
      req.params.userId,
      parsePagination(req.query),
    );
    return res.status(200).json({ messages });
  } catch (err) {
    next(err);
  }
};

const getConversationMessages = async (req, res, next) => {
  try {
    const messages = await messageService.getConversationMessages(
      req.params.conversationId,
      req.user.id,
      parsePagination(req.query),
    );
    return res.status(200).json({ messages });
  } catch (err) {
    next(err);
  }
};

const editMessage = async (req, res, next) => {
  try {
    const message = await messageService.editMessage(
      req.params.messageId,
      req.user.id,
      req.body.content,
    );
    return res.status(200).json({
      success: true,
      message,
    });
  } catch (err) {
    next(err);
  }
};

const markMessageRead = async (req, res, next) => {
  try {
    const message = await messageService.markAsRead(
      req.params.messageId,
      req.user.id,
    );
    return res.status(200).json({
      success: true,
      message,
    });
  } catch (err) {
    next(err);
  }
};

const markConversationRead = async (req, res, next) => {
  try {
    const result = await messageService.markConversationRead(
      req.params.conversationId,
      req.user.id,
    );
    return res.status(200).json({
      success: true,
      updatedCount: result.count,
    });
  } catch (err) {
    next(err);
  }
};

const deleteMessage = async (req, res, next) => {
  try {
    await messageService.removeMessage(req.params.messageId, req.user.id);
    return res.status(200).json({
      success: true,
      message: "Message deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};

export {
  sendMessage,
  getDirectMessages,
  getConversationMessages,
  editMessage,
  markMessageRead,
  markConversationRead,
  deleteMessage,
};
