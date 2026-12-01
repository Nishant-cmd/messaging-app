import { Router } from "express";
import {
  validateRegistration,
  validateLogin,
} from "../middlewares/validateMiddleware.js";
import { register, login } from "../controllers/authController.js";
import { listUser } from "../controllers/userController.js";
import { authenticate } from "../middlewares/authMiddleware.js";

const router = Router();

router.post("/register", validateRegistration, register);
router.post("/login", validateLogin, login);
router.get("/listUser", authenticate, listUser);


export default router;
