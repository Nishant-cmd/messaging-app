import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import {
  messageService,
  conversationService,
  userService,
} from "../../api";
import Button from "../common/Button";
import Card from "../common/Card";

const Conversation = () => {
  const { conversationId, userId } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const messagesBottomRef = useRef(null);

  const [activeConversationId, setActiveConversationId] = useState(
    conversationId ? Number(conversationId) : null,
  );
  const [messages, setMessages] = useState([]);
  const [otherUser, setOtherUser] = useState(null);
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const scrollToBottom = useCallback((smooth = true) => {
    messagesBottomRef.current?.scrollIntoView({
      behavior: smooth ? "smooth" : "auto",
    });
  }, []);

  const loadConversation = useCallback(
    async ({ silent = false } = {}) => {
      if (!conversationId && !userId) {
        setLoading(false);
        return;
      }

      if (!silent) {
        setLoading(true);
        setError(null);
      }

      try {
        if (conversationId) {
          const res = await conversationService.getConversation(conversationId);
          const conv = res.data.conversation;
          setActiveConversationId(conv.conversationId);
          setMessages(conv.messages || []);
          const other =
            conv.userOneId === user?.id ? conv.userTwo : conv.userOne;
          setOtherUser(other || null);
        } else if (userId) {
          const [msgRes, profileRes] = await Promise.all([
            messageService.getDirectMessages(userId),
            userService.getUserById(userId),
          ]);
          const msgs = msgRes.data.messages || [];
          setMessages(msgs);
          setOtherUser(profileRes.data.user || null);
          if (msgs.length > 0 && msgs[0].conversationId) {
            setActiveConversationId(msgs[0].conversationId);
          } else {
            setActiveConversationId(null);
          }
        }
      } catch (err) {
        if (!silent) {
          setError(
            err.response?.data?.message || "Failed to load conversation",
          );
        }
      } finally {
        if (!silent) {
          setLoading(false);
        }
      }
    },
    [conversationId, userId, user],
  );

  useEffect(() => {
    let active = true;
    const init = async () => {
      if (!conversationId && !userId) {
        if (active) setLoading(false);
        return;
      }
      try {
        if (conversationId) {
          const res = await conversationService.getConversation(conversationId);
          const conv = res.data.conversation;
          if (active) {
            setActiveConversationId(conv.conversationId);
            setMessages(conv.messages || []);
            const other =
              conv.userOneId === user?.id ? conv.userTwo : conv.userOne;
            setOtherUser(other || null);
            setError(null);
          }
        } else if (userId) {
          const [msgRes, profileRes] = await Promise.all([
            messageService.getDirectMessages(userId),
            userService.getUserById(userId),
          ]);
          const msgs = msgRes.data.messages || [];
          if (active) {
            setMessages(msgs);
            setOtherUser(profileRes.data.user || null);
            setActiveConversationId(
              msgs.length > 0 && msgs[0].conversationId
                ? msgs[0].conversationId
                : null,
            );
            setError(null);
          }
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || "Failed to load conversation",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };
    init();
    return () => {
      active = false;
    };
  }, [conversationId, userId, user]);

  useEffect(() => {
    if (!conversationId && !userId) return undefined;
    const interval = setInterval(() => {
      loadConversation({ silent: true });
    }, 5000);
    return () => clearInterval(interval);
  }, [conversationId, userId, loadConversation]);

  useEffect(() => {
    if (!loading) {
      scrollToBottom(false);
    }
  }, [loading, messages.length, scrollToBottom]);

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = content.trim();
    const targetRecipientId = userId ? Number(userId) : otherUser?.id;
    if (!trimmed || !targetRecipientId) return;

    setSending(true);
    try {
      const payload = {
        recipientId: targetRecipientId,
        content: trimmed,
        ...(activeConversationId ? { conversationId: activeConversationId } : {}),
      };
      const res = await messageService.sendMessage(payload);
      const created = res.data.message;
      setMessages((prev) => [...prev, created]);
      if (created.conversationId && !activeConversationId) {
        setActiveConversationId(created.conversationId);
      }
      setContent("");
      window.dispatchEvent(new Event("app:refresh"));
      setTimeout(() => scrollToBottom(true), 50);
    } catch (err) {
      addToast(
        err.response?.data?.errors?.[0]?.msg ||
          err.response?.data?.message ||
          "Failed to send message",
        "error",
      );
    } finally {
      setSending(false);
    }
  };

  const handleMarkConversationRead = async () => {
    if (!activeConversationId) return;
    try {
      const res = await messageService.markConversationRead(
        activeConversationId,
      );
      setMessages((prev) =>
        prev.map((m) =>
          m.recipientId === user?.id ? { ...m, isRead: true } : m,
        ),
      );
      window.dispatchEvent(new Event("app:refresh"));
      addToast(
        res.data.updatedCount > 0
          ? `Marked ${res.data.updatedCount} message(s) as read`
          : "All messages already read",
        "success",
      );
    } catch (err) {
      addToast(
        err.response?.data?.message || "Failed to mark conversation as read",
        "error",
      );
    }
  };

  const handleMarkMessageRead = async (messageId) => {
    try {
      const res = await messageService.markMessageRead(messageId);
      const updated = res.data.message;
      setMessages((prev) =>
        prev.map((m) => (m.messageId === messageId ? updated : m)),
      );
      window.dispatchEvent(new Event("app:refresh"));
    } catch (err) {
      addToast(
        err.response?.data?.message || "Failed to mark message as read",
        "error",
      );
    }
  };

  const startEdit = (msg) => {
    setEditingMessageId(msg.messageId);
    setEditContent(msg.content);
  };

  const cancelEdit = () => {
    setEditingMessageId(null);
    setEditContent("");
  };

  const handleSaveEdit = async (e, messageId) => {
    e.preventDefault();
    if (!editContent.trim()) return;
    setSavingEdit(true);
    try {
      const res = await messageService.editMessage(
        messageId,
        editContent.trim(),
      );
      const updated = res.data.message;
      setMessages((prev) =>
        prev.map((m) => (m.messageId === messageId ? updated : m)),
      );
      cancelEdit();
      addToast("Message updated", "success");
    } catch (err) {
      addToast(
        err.response?.data?.message || "Failed to edit message",
        "error",
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!window.confirm("Delete this message?")) return;
    try {
      await messageService.deleteMessage(messageId);
      setMessages((prev) => prev.filter((m) => m.messageId !== messageId));
      window.dispatchEvent(new Event("app:refresh"));
      addToast("Message deleted", "info");
    } catch (err) {
      addToast(
        err.response?.data?.message || "Failed to delete message",
        "error",
      );
    }
  };

  const handleDeleteConversation = async () => {
    if (!activeConversationId) return;
    if (!window.confirm("Delete this entire conversation?")) return;
    try {
      await conversationService.deleteConversation(activeConversationId);
      window.dispatchEvent(new Event("app:refresh"));
      addToast("Conversation deleted", "info");
      navigate("/home/conversations", { replace: true });
    } catch (err) {
      addToast(
        err.response?.data?.message || "Failed to delete conversation",
        "error",
      );
    }
  };

  if (!conversationId && !userId) {
    return (
      <Card className="p-8 text-center space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">
          Select a conversation
        </h2>
        <p className="text-sm text-gray-500">
          Choose an existing chat or search for a user to start messaging.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            to="/home/conversations"
            className="px-4 py-2 rounded-lg bg-primary-500 text-white text-sm font-medium hover:bg-primary-600"
          >
            View Conversations
          </Link>
          <Link
            to="/home"
            className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-50"
          >
            Find Users
          </Link>
        </div>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card className="p-8 text-center text-sm text-gray-500">
        Loading conversation...
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="p-8 text-center space-y-4">
        <p className="text-sm text-red-600">{error}</p>
        <div className="flex justify-center gap-3">
          <Button onClick={() => loadConversation()}>Try again</Button>
          <Button variant="secondary" onClick={() => navigate("/home")}>
            Back to Home
          </Button>
        </div>
      </Card>
    );
  }

  const hasUnreadFromOther = messages.some(
    (m) => m.recipientId === user?.id && !m.isRead,
  );

  return (
    <Card className="p-0 flex flex-col h-[calc(100vh-140px)] overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold">
            {String(otherUser?.username || "U").charAt(0).toUpperCase()}
          </span>
          <div>
            <h2 className="font-semibold text-gray-900">
              {otherUser?.username || "Conversation"}
            </h2>
            <p className="text-xs text-gray-500">
              {otherUser?.email || "Direct message"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {activeConversationId && (
            <>
              <Button
                variant="secondary"
                size="small"
                disabled={!hasUnreadFromOther}
                onClick={handleMarkConversationRead}
              >
                Mark all read
              </Button>
              <Button
                variant="ghost"
                size="small"
                onClick={handleDeleteConversation}
              >
                Delete chat
              </Button>
            </>
          )}
          <Link
            to="/home/conversations"
            className="text-xs font-medium text-primary-600 hover:underline px-2"
          >
            All chats
          </Link>
        </div>
      </div>

      {/* Messages list */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-gray-50">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-sm text-gray-500">
            No messages yet. Say hello!
          </div>
        ) : (
          messages.map((msg) => {
            const own = msg.senderId === user?.id;
            const isEditing = editingMessageId === msg.messageId;
            const timestamp = msg.timeStamp || msg.createdAt;

            return (
              <div
                key={msg.messageId}
                className={`flex ${own ? "justify-end" : "justify-start"}`}
              >
                <div className="max-w-[80%] sm:max-w-[70%] space-y-1">
                  <div
                    className={`px-4 py-2.5 rounded-2xl ${
                      own
                        ? "bg-primary-500 text-white rounded-br-sm"
                        : "bg-white border border-gray-200 text-gray-900 rounded-bl-sm"
                    }`}
                  >
                    {isEditing ? (
                      <form
                        onSubmit={(e) => handleSaveEdit(e, msg.messageId)}
                        className="space-y-2 min-w-[220px]"
                      >
                        <input
                          type="text"
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded bg-white text-gray-900 text-sm border border-gray-300 focus:outline-none"
                          autoFocus
                        />
                        <div className="flex justify-end gap-1.5">
                          <Button
                            type="button"
                            size="small"
                            variant="secondary"
                            onClick={cancelEdit}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="submit"
                            size="small"
                            loading={savingEdit}
                          >
                            Save
                          </Button>
                        </div>
                      </form>
                    ) : (
                      <p className="text-sm whitespace-pre-wrap break-words">
                        {msg.content}
                      </p>
                    )}

                    <div
                      className={`flex items-center justify-end gap-1.5 text-[10px] mt-1 ${
                        own ? "text-white/80" : "text-gray-400"
                      }`}
                    >
                      <span>
                        {timestamp
                          ? new Date(timestamp).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : ""}
                      </span>
                      {own && (
                        <span>• {msg.isRead ? "Read" : "Sent"}</span>
                      )}
                    </div>
                  </div>

                  {!isEditing && (
                    <div
                      className={`flex items-center gap-2 px-1 text-[11px] text-gray-400 ${
                        own ? "justify-end" : "justify-start"
                      }`}
                    >
                      {own ? (
                        <>
                          <button
                            type="button"
                            onClick={() => startEdit(msg)}
                            className="hover:text-gray-700 cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMessage(msg.messageId)}
                            className="hover:text-red-600 cursor-pointer"
                          >
                            Delete
                          </button>
                        </>
                      ) : (
                        !msg.isRead && (
                          <button
                            type="button"
                            onClick={() => handleMarkMessageRead(msg.messageId)}
                            className="text-primary-600 hover:underline cursor-pointer"
                          >
                            Mark as read
                          </button>
                        )
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesBottomRef} />
      </div>

      {/* Message input */}
      <div className="p-3.5 border-t border-gray-200 bg-white">
        <form onSubmit={handleSend} className="flex items-center gap-2.5">
          <input
            type="text"
            placeholder="Type a message..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
          <Button
            type="submit"
            loading={sending}
            disabled={!content.trim() || (!userId && !otherUser?.id)}
          >
            Send
          </Button>
        </form>
      </div>
    </Card>
  );
};

export default Conversation;
