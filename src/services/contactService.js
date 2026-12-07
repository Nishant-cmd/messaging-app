import {
  addContact,
  findContact,
  getContactsByUserId,
  removeContact,
} from "../models/contactModel.js";
import { createNotification } from "../models/notificationModel.js";
import { getUserById } from "../models/userModel.js";
import { createHttpError } from "../middlewares/errorMiddleware.js";

export async function listContacts(userId) {
  return getContactsByUserId(userId);
}

export async function createContact(userId, contactUserId) {
  if (userId === contactUserId) {
    throw createHttpError(400, "You cannot add yourself as a contact");
  }

  const [currentUser, targetUser] = await Promise.all([
    getUserById(userId),
    getUserById(contactUserId),
  ]);

  if (!targetUser) {
    throw createHttpError(404, "Contact user not found");
  }

  const existing = await findContact(userId, contactUserId);
  if (existing) {
    throw createHttpError(409, "User is already in your contacts");
  }

  const contact = await addContact(userId, contactUserId);

  if (currentUser) {
    await createNotification({
      userId: contactUserId,
      content: `${currentUser.username} added you as a contact`,
    });
  }

  return contact;
}

export async function deleteContact(userId, contactUserId) {
  const existing = await findContact(userId, contactUserId);
  if (!existing) {
    throw createHttpError(404, "Contact not found");
  }

  return removeContact(userId, contactUserId);
}
