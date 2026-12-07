import * as conversationService from "../services/conversationService.js";

const listConversations = async (req, res, next) => {
  try {
    const conversations = await conversationService.listUserConversations(
      req.user.id,
    );
    return res.status(200).json({ conversations });
  } catch (err) {
    next(err);
  }
};

const createOrGetConversation = async (req, res, next) => {
  try {
    const conversation = await conversationService.getOrCreateConversation(
      req.user.id,
      req.body,
    );
    return res.status(201).json({
      success: true,
      conversation,
    });
  } catch (err) {
    next(err);
  }
};

const getConversation = async (req, res, next) => {
  try {
    const conversation = await conversationService.getConversationDetails(
      req.params.conversationId,
      req.user.id,
    );
    return res.status(200).json({ conversation });
  } catch (err) {
    next(err);
  }
};

const deleteConversation = async (req, res, next) => {
  try {
    await conversationService.removeConversation(
      req.params.conversationId,
      req.user.id,
    );
    return res.status(200).json({
      success: true,
      message: "Conversation deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};

export {
  listConversations,
  createOrGetConversation,
  getConversation,
  deleteConversation,
};
