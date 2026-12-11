import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { conversationService } from "../../api";
import { useToast } from "../../hooks/useToast";
import Button from "../common/Button";
import Card from "../common/Card";

const Conversations = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const res = await conversationService.listConversations();
        if (active) {
          setConversations(res.data.conversations || []);
        }
      } catch (err) {
        if (active) {
          addToast(
            err.response?.data?.message || "Failed to load conversations",
            "error",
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
  }, [addToast]);

  const handleDelete = async (e, conversationId) => {
    e.stopPropagation();
    if (!window.confirm("Delete this conversation and all its messages?")) {
      return;
    }
    setDeletingId(conversationId);
    try {
      await conversationService.deleteConversation(conversationId);
      setConversations((prev) =>
        prev.filter((c) => c.conversationId !== conversationId),
      );
      addToast("Conversation deleted", "info");
      window.dispatchEvent(new Event("app:refresh"));
    } catch (err) {
      addToast(
        err.response?.data?.message || "Failed to delete conversation",
        "error",
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Conversations</h1>
          <p className="text-sm text-gray-600">
            Your active message threads
          </p>
        </div>
        <Link
          to="/home"
          className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-primary-500 text-white hover:bg-primary-600 transition-colors text-sm font-medium self-start sm:self-auto"
        >
          New Chat
        </Link>
      </div>

      {loading ? (
        <Card className="p-6 text-center text-sm text-gray-500">
          Loading conversations...
        </Card>
      ) : conversations.length === 0 ? (
        <Card className="p-8 text-center space-y-3">
          <p className="text-sm text-gray-500">
            You don&apos;t have any conversations yet.
          </p>
          <Link
            to="/home"
            className="inline-block text-sm font-medium text-primary-600 hover:underline"
          >
            Find a user to message
          </Link>
        </Card>
      ) : (
        <div className="space-y-3">
          {conversations.map((conv) => {
            const other = conv.otherParticipant;
            const last = conv.lastMessage;
            return (
              <Card
                key={conv.conversationId}
                className="p-4 flex items-center justify-between gap-4 hover:border-primary-200 transition-colors cursor-pointer"
                onClick={() =>
                  navigate(`/home/conversations/${conv.conversationId}`)
                }
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold shrink-0">
                    {String(other?.username || "U").charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900 truncate">
                        {other?.username || `Conversation #${conv.conversationId}`}
                      </p>
                      {conv.unreadCount > 0 && (
                        <span className="text-xs bg-primary-500 text-white rounded-full px-2 py-0.5">
                          {conv.unreadCount} unread
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 truncate mt-0.5">
                      {last
                        ? last.content
                        : "No messages yet — click to say hello"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {last?.timeStamp && (
                    <span className="hidden sm:block text-xs text-gray-400">
                      {new Date(last.timeStamp).toLocaleDateString()}
                    </span>
                  )}
                  <Button
                    variant="ghost"
                    size="small"
                    loading={deletingId === conv.conversationId}
                    onClick={(e) => handleDelete(e, conv.conversationId)}
                  >
                    Delete
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Conversations;
