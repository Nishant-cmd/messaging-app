import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { contactService, conversationService } from "../../api";
import { useToast } from "../../hooks/useToast";
import Button from "../common/Button";
import Card from "../common/Card";

const Contacts = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const res = await contactService.listContacts();
        if (active) {
          setContacts(res.data.contacts || []);
        }
      } catch (err) {
        if (active) {
          addToast(
            err.response?.data?.message || "Failed to load contacts",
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

  const handleMessage = async (contactUserId) => {
    try {
      const res = await conversationService.createOrGetConversation(
        contactUserId,
      );
      const conv = res.data.conversation;
      window.dispatchEvent(new Event("app:refresh"));
      navigate(`/home/conversations/${conv.conversationId}`);
    } catch (err) {
      addToast(
        err.response?.data?.message || "Failed to open conversation",
        "error",
      );
    }
  };

  const handleRemove = async (contactUserId) => {
    setRemovingId(contactUserId);
    try {
      await contactService.removeContact(contactUserId);
      setContacts((prev) =>
        prev.filter((c) => c.contactUserId !== contactUserId),
      );
      window.dispatchEvent(new Event("app:refresh"));
      addToast("Contact removed", "info");
    } catch (err) {
      addToast(
        err.response?.data?.message || "Failed to remove contact",
        "error",
      );
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Contacts</h1>
          <p className="text-sm text-gray-600">
            People you&apos;ve saved to your contact list
          </p>
        </div>
        <Link
          to="/home"
          className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-primary-500 text-white hover:bg-primary-600 transition-colors text-sm font-medium self-start sm:self-auto"
        >
          Find Users
        </Link>
      </div>

      {loading ? (
        <Card className="p-6 text-center text-sm text-gray-500">
          Loading contacts...
        </Card>
      ) : contacts.length === 0 ? (
        <Card className="p-8 text-center space-y-3">
          <p className="text-sm text-gray-500">Your contact list is empty.</p>
          <Link
            to="/home"
            className="inline-block text-sm font-medium text-primary-600 hover:underline"
          >
            Search registered users to add contacts
          </Link>
        </Card>
      ) : (
        <div className="space-y-3">
          {contacts.map((contact) => {
            const contactUser = contact.contactUser || {};
            return (
              <Card
                key={contact.contactId || contact.contactUserId}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold shrink-0">
                    {String(contactUser.username || "U")
                      .charAt(0)
                      .toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900 truncate">
                      {contactUser.username || `User #${contact.contactUserId}`}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {contactUser.email} • ID: {contact.contactUserId}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    size="small"
                    onClick={() => handleMessage(contact.contactUserId)}
                  >
                    Message
                  </Button>
                  <Button
                    variant="secondary"
                    size="small"
                    loading={removingId === contact.contactUserId}
                    onClick={() => handleRemove(contact.contactUserId)}
                  >
                    Remove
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

export default Contacts;
