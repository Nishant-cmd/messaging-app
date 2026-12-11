import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import {
  userService,
  contactService,
  conversationService,
} from "../../api";
import Button from "../common/Button";
import Card from "../common/Card";

const UserCard = ({
  targetUser,
  isContact,
  busyContactId,
  onAddContact,
  onRemoveContact,
  onMessage,
}) => {
  const isBusy = busyContactId === targetUser.id;

  return (
    <Card className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <span className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold shrink-0">
          {String(targetUser.username).charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="font-medium text-gray-900 truncate">
            {targetUser.username}
          </p>
          <p className="text-xs text-gray-500 truncate">
            {targetUser.email} • ID: {targetUser.id}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {isContact ? (
          <Button
            variant="secondary"
            size="small"
            loading={isBusy}
            onClick={() => onRemoveContact(targetUser.id)}
          >
            Remove Contact
          </Button>
        ) : (
          <Button
            variant="secondary"
            size="small"
            loading={isBusy}
            onClick={() => onAddContact(targetUser.id)}
          >
            Add Contact
          </Button>
        )}
        <Button size="small" onClick={() => onMessage(targetUser.id)}>
          Message
        </Button>
      </div>
    </Card>
  );
};

const Home = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [allUsers, setAllUsers] = useState([]);
  const [searchResults, setSearchResults] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [busyContactId, setBusyContactId] = useState(null);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const [usersRes, contactsRes] = await Promise.all([
          userService.listUsers(),
          contactService.listContacts(),
        ]);
        if (active) {
          setAllUsers(usersRes.data.allUsers || []);
          setContacts(contactsRes.data.contacts || []);
        }
      } catch (err) {
        console.error("Failed to load users", err);
        if (active) {
          addToast("Failed to load users", "error");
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

  const loadContacts = useCallback(async () => {
    try {
      const res = await contactService.listContacts();
      setContacts(res.data.contacts || []);
    } catch (err) {
      console.error("Failed to load contacts", err);
    }
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setSearchResults(null);
      return;
    }
    setSearching(true);
    try {
      const res = await userService.searchUsers(trimmed);
      setSearchResults(res.data.users || []);
    } catch (err) {
      console.error("Search failed", err);
      addToast("Search failed", "error");
    } finally {
      setSearching(false);
    }
  };

  const handleClearSearch = () => {
    setQuery("");
    setSearchResults(null);
  };

  const handleAddContact = async (contactUserId) => {
    setBusyContactId(contactUserId);
    try {
      await contactService.addContact(contactUserId);
      addToast("Contact added", "success");
      await loadContacts();
      window.dispatchEvent(new Event("app:refresh"));
    } catch (err) {
      addToast(
        err.response?.data?.message || "Failed to add contact",
        "error",
      );
    } finally {
      setBusyContactId(null);
    }
  };

  const handleRemoveContact = async (contactUserId) => {
    setBusyContactId(contactUserId);
    try {
      await contactService.removeContact(contactUserId);
      addToast("Contact removed", "info");
      await loadContacts();
      window.dispatchEvent(new Event("app:refresh"));
    } catch (err) {
      addToast(
        err.response?.data?.message || "Failed to remove contact",
        "error",
      );
    } finally {
      setBusyContactId(null);
    }
  };

  const handleMessageUser = async (recipientId) => {
    try {
      const res = await conversationService.createOrGetConversation(
        recipientId,
      );
      const conv = res.data.conversation;
      window.dispatchEvent(new Event("app:refresh"));
      navigate(`/home/conversations/${conv.conversationId}`);
    } catch (err) {
      addToast(
        err.response?.data?.message || "Failed to start conversation",
        "error",
      );
    }
  };

  const isSearchActive = searchResults !== null;
  const displayUsers = (isSearchActive ? searchResults : allUsers).filter(
    (u) => u.id !== user?.id,
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Discover Users</h1>
          <p className="text-sm text-gray-600">
            Search registered users by username or email to message or add to
            contacts
          </p>
        </div>
        <Link
          to="/home/conversations"
          className="inline-flex items-center justify-center px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition-colors text-sm font-medium self-start sm:self-auto"
        >
          All Conversations
        </Link>
      </div>

      {/* Search section */}
      <Card className="p-5">
        <form
          onSubmit={handleSearch}
          className="flex flex-col sm:flex-row sm:items-end gap-3"
        >
          <div className="flex-1">
            <label
              htmlFor="user-search"
              className="block text-sm font-medium text-gray-700 mb-1.5"
            >
              Search users
            </label>
            <input
              id="user-search"
              type="text"
              className="w-full px-3.5 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Search by username or email..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (!e.target.value.trim()) {
                  setSearchResults(null);
                }
              }}
            />
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="submit"
              loading={searching}
              disabled={!query.trim()}
            >
              Search
            </Button>
            {isSearchActive && (
              <Button variant="secondary" onClick={handleClearSearch}>
                Clear
              </Button>
            )}
          </div>
        </form>
      </Card>

      {/* Users list */}
      <section>
        <h2 className="text-base font-semibold text-gray-900 mb-3">
          {isSearchActive ? "Search Results" : "Registered Users"}
        </h2>
        {loading && !isSearchActive ? (
          <Card className="p-6 text-center text-sm text-gray-500">
            Loading users...
          </Card>
        ) : displayUsers.length === 0 ? (
          <Card className="p-6 text-center text-sm text-gray-500">
            {isSearchActive
              ? "No matching users found"
              : "No other users registered yet"}
          </Card>
        ) : (
          <div className="space-y-3">
            {displayUsers.map((u) => (
              <UserCard
                key={u.id}
                targetUser={u}
                isContact={contacts.some((c) => c.contactUserId === u.id)}
                busyContactId={busyContactId}
                onAddContact={handleAddContact}
                onRemoveContact={handleRemoveContact}
                onMessage={handleMessageUser}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
