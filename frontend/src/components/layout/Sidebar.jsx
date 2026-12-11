import { useState, useEffect, useCallback } from "react";
import { NavLink, useNavigate } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { contactService, conversationService } from "../../api";
import Button from "../common/Button";

const Sidebar = ({ isOpen, onClose, unreadCount = 0 }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [contacts, setContacts] = useState([]);
  const [conversations, setConversations] = useState([]);

  const loadSidebarData = useCallback(async () => {
    try {
      const [contactsRes, conversationsRes] = await Promise.all([
        contactService.listContacts(),
        conversationService.listConversations(),
      ]);
      setContacts(contactsRes.data.contacts || []);
      setConversations(conversationsRes.data.conversations || []);
    } catch (err) {
      console.error("Failed to load sidebar data", err);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const syncSidebar = async () => {
      try {
        const [contactsRes, conversationsRes] = await Promise.all([
          contactService.listContacts(),
          conversationService.listConversations(),
        ]);
        if (active) {
          setContacts(contactsRes.data.contacts || []);
          setConversations(conversationsRes.data.conversations || []);
        }
      } catch (err) {
        console.error("Failed to load sidebar data", err);
      }
    };

    syncSidebar();
    const interval = setInterval(syncSidebar, 20000);
    window.addEventListener("app:refresh", loadSidebarData);
    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener("app:refresh", loadSidebarData);
    };
  }, [loadSidebarData]);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? "bg-primary-100 text-primary-700"
        : "text-gray-700 hover:bg-gray-100"
    }`;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/25 md:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 flex flex-col transition-transform duration-200 md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-primary-500 flex items-center justify-center text-white font-bold">
              M
            </span>
            <span className="text-lg font-bold text-gray-900 tracking-tight">
              Messenger
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="md:hidden text-gray-400 hover:text-gray-600 cursor-pointer"
            aria-label="Close menu"
          >
            ✕
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
          <div className="space-y-1">
            <NavLink to="/home" end className={navLinkClass} onClick={onClose}>
              <span>Discover Users</span>
            </NavLink>
            <NavLink
              to="/home/conversations"
              className={navLinkClass}
              onClick={onClose}
            >
              <span>Conversations</span>
            </NavLink>
            <NavLink
              to="/home/contacts"
              className={navLinkClass}
              onClick={onClose}
            >
              <span>Contacts</span>
            </NavLink>
            <NavLink
              to="/home/notifications"
              className={navLinkClass}
              onClick={onClose}
            >
              <span>Notifications</span>
              {unreadCount > 0 && (
                <span className="text-xs bg-primary-500 text-white rounded-full px-2 py-0.5">
                  {unreadCount}
                </span>
              )}
            </NavLink>
            <NavLink
              to="/home/profile"
              className={navLinkClass}
              onClick={onClose}
            >
              <span>Profile</span>
            </NavLink>
          </div>

          {/* Quick Conversations */}
          <div>
            <div className="flex items-center justify-between px-3 mb-2">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Recent Chats
              </span>
            </div>
            {conversations.length === 0 ? (
              <p className="text-xs text-gray-400 px-3">No conversations yet</p>
            ) : (
              <div className="space-y-1">
                {conversations.slice(0, 6).map((conv) => {
                  const other = conv.otherParticipant;
                  return (
                    <button
                      type="button"
                      key={conv.conversationId}
                      onClick={() => {
                        navigate(`/home/conversations/${conv.conversationId}`);
                        onClose?.();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-gray-50 text-left transition-colors cursor-pointer"
                    >
                      <span className="w-7 h-7 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-semibold shrink-0">
                        {String(other?.username || "U").charAt(0).toUpperCase()}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-gray-800 truncate">
                          {other?.username || "Conversation"}
                        </p>
                      </div>
                      {conv.unreadCount > 0 && (
                        <span className="text-[11px] bg-primary-500 text-white rounded-full px-1.5 py-0.5">
                          {conv.unreadCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Contacts */}
          <div>
            <div className="flex items-center justify-between px-3 mb-2">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Contacts
              </span>
            </div>
            {contacts.length === 0 ? (
              <p className="text-xs text-gray-400 px-3">No contacts yet</p>
            ) : (
              <div className="space-y-1">
                {contacts.slice(0, 6).map((contact) => {
                  const contactUser = contact.contactUser || {};
                  return (
                    <button
                      type="button"
                      key={contact.contactId || contact.contactUserId}
                      onClick={() => {
                        navigate(`/home/conversation/${contact.contactUserId}`);
                        onClose?.();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-gray-50 text-left transition-colors cursor-pointer"
                    >
                      <span className="w-7 h-7 rounded-full bg-gray-100 text-gray-700 flex items-center justify-center text-xs font-semibold shrink-0">
                        {String(contactUser.username || "U")
                          .charAt(0)
                          .toUpperCase()}
                      </span>
                      <span className="text-sm text-gray-700 truncate">
                        {contactUser.username || `User #${contact.contactUserId}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </nav>

        {/* Bottom actions */}
        <div className="p-3 border-t border-gray-200">
          <Button
            variant="secondary"
            onClick={handleLogout}
            className="w-full"
          >
            Sign out
          </Button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
