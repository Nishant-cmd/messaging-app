import * as contactService from "../services/contactService.js";

const listContacts = async (req, res, next) => {
  try {
    const contacts = await contactService.listContacts(req.user.id);
    return res.status(200).json({ contacts });
  } catch (err) {
    next(err);
  }
};

const addContact = async (req, res, next) => {
  try {
    const contact = await contactService.createContact(
      req.user.id,
      req.body.contactUserId,
    );
    return res.status(201).json({
      success: true,
      contact,
    });
  } catch (err) {
    next(err);
  }
};

const removeContact = async (req, res, next) => {
  try {
    await contactService.deleteContact(req.user.id, req.params.contactUserId);
    return res.status(200).json({
      success: true,
      message: "Contact removed successfully",
    });
  } catch (err) {
    next(err);
  }
};

export { listContacts, addContact, removeContact };
