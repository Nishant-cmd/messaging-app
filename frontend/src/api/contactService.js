import api from "./api";

/**
 * Contact API calls
 * GET /contacts
 * POST /contacts  { contactUserId }
 * DELETE /contacts/:contactUserId
 */
export const contactService = {
  listContacts: () => api.get("/contacts"),
  addContact: (contactUserId) => api.post("/contacts", { contactUserId }),
  removeContact: (contactUserId) => api.delete(`/contacts/${contactUserId}`),
};