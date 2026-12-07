import { Router } from "express";
import {
  validateRegistration,
  validateLogin,
  validateUpdateUsername,
  validateUpdateProfile,
  validateUpdatePassword,
  validateIdParam,
} from "../middlewares/validateMiddleware.js";
import { register, login } from "../controllers/authController.js";
import {
  listUser,
  getMe,
  searchUsers,
  getUserById,
  updateUsername,
  updateProfile,
  updatePassword,
  deleteAccount,
} from "../controllers/userController.js";
import { authenticate } from "../middlewares/authMiddleware.js";

const router = Router();

router.post("/register", validateRegistration, register);
router.post("/login", validateLogin, login);

router.get("/me", authenticate, getMe);
router.get("/search", authenticate, searchUsers);
router.get("/listUser", authenticate, listUser);
router.patch("/username", authenticate, validateUpdateUsername, updateUsername);
router.patch("/profile", authenticate, validateUpdateProfile, updateProfile);
router.patch("/password", authenticate, validateUpdatePassword, updatePassword);
router.delete("/me", authenticate, deleteAccount);
router.get("/:userId", authenticate, validateIdParam("userId"), getUserById);

export default router;
