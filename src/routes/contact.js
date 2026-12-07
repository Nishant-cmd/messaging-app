import { Router } from "express";
import { authenticate } from "../middlewares/authMiddleware.js";
import {
  validateAddContact,
  validateIdParam,
} from "../middlewares/validateMiddleware.js";
import {
  listContacts,
  addContact,
  removeContact,
} from "../controllers/contactController.js";

const router = Router();

router.use(authenticate);

router.get("/", listContacts);
router.post("/", validateAddContact, addContact);
router.delete(
  "/:contactUserId",
  validateIdParam("contactUserId"),
  removeContact,
);

export default router;
