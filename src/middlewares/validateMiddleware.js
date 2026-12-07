import { body, validationResult, param } from "express-validator";

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res
      .status(400)
      .json({ message: "Validation failed", errors: errors.array() });
  }
  next();
};

const usernameRules = (field = "username", optional = false) => {
  const chain = optional ? body(field).optional() : body(field);
  return chain
    .trim()
    .notEmpty()
    .withMessage("Username is required")
    .isAlphanumeric()
    .withMessage("Username must contain only letters and numbers")
    .isLength({ min: 4, max: 10 })
    .withMessage("Username must be between 4 and 10 characters");
};

const emailRules = (field = "email", optional = false) => {
  const chain = optional ? body(field).optional() : body(field);
  return chain
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail();
};

const passwordRules = (field = "password") =>
  body(field)
    .trim()
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long")
    .matches(/[0-9]/)
    .withMessage("Password must contain at least one number")
    .matches(/[A-Z]/)
    .withMessage("Password must contain at least one uppercase letter");

const validateIdParam = (paramName) => [
  param(paramName)
    .isInt({ min: 1 })
    .withMessage(`${paramName} must be a valid positive integer`)
    .toInt(),
  handleValidationErrors,
];

const validateRegistration = [
  usernameRules("username"),
  emailRules("email"),
  passwordRules("password"),
  handleValidationErrors,
];

const validateLogin = [
  body("username").trim().notEmpty().withMessage("Username is required"),
  body("password").notEmpty().withMessage("Password is required"),
  handleValidationErrors,
];

const validateUpdateUsername = [
  usernameRules("username"),
  handleValidationErrors,
];

const validateUpdateProfile = [
  usernameRules("username", true),
  emailRules("email", true),
  handleValidationErrors,
];

const validateUpdatePassword = [
  body("currentPassword")
    .notEmpty()
    .withMessage("Current password is required"),
  passwordRules("newPassword"),
  handleValidationErrors,
];

const validateSendMessage = [
  body("recipientId")
    .notEmpty()
    .withMessage("Recipient ID is required")
    .isInt({ min: 1 })
    .withMessage("Recipient ID must be a valid positive integer")
    .toInt(),
  body("content")
    .trim()
    .notEmpty()
    .withMessage("Message content is required")
    .isLength({ max: 5000 })
    .withMessage("Message content must not exceed 5000 characters"),
  body("conversationId")
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage("Conversation ID must be a valid positive integer")
    .toInt(),
  handleValidationErrors,
];

const validateEditMessage = [
  body("content")
    .trim()
    .notEmpty()
    .withMessage("Message content is required")
    .isLength({ max: 5000 })
    .withMessage("Message content must not exceed 5000 characters"),
  handleValidationErrors,
];

const validateCreateConversation = [
  body("recipientId")
    .notEmpty()
    .withMessage("Recipient ID is required")
    .isInt({ min: 1 })
    .withMessage("Recipient ID must be a valid positive integer")
    .toInt(),
  handleValidationErrors,
];

const validateAddContact = [
  body("contactUserId")
    .notEmpty()
    .withMessage("Contact user ID is required")
    .isInt({ min: 1 })
    .withMessage("Contact user ID must be a valid positive integer")
    .toInt(),
  handleValidationErrors,
];

export {
  validateIdParam,
  validateRegistration,
  validateLogin,
  validateUpdateUsername,
  validateUpdateProfile,
  validateUpdatePassword,
  validateSendMessage,
  validateEditMessage,
  validateCreateConversation,
  validateAddContact,
};
