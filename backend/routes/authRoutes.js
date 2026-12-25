
const express = require("express");
const { body, validationResult } = require("express-validator");

const {
  registerUser,
  loginUser,
} = require("../controllers/authController");

const {
  loginLimiter,
  registerLimiter,
} = require("../middleware/rateLimitMiddleware");;

const router = express.Router();

// Check validation errors
const checkValidation = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Validation failed",
      errors: errors.array(),
    });
  }

  next();
};

// Register validation and rate limiting
router.post(
  "/register",
  registerLimiter,
  [
    body("name")
      .isString()
      .trim()
      .notEmpty()
      .withMessage("Name is required"),

    body("email")
      .isString()
      .trim()
      .isEmail()
      .withMessage("Valid email is required"),

    body("password")
      .isString()
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters long"),
  ],
  checkValidation,
  registerUser
);

// Login validation and rate limiting
router.post(
  "/login",
  loginLimiter,
  [
    body("email")
      .isString()
      .trim()
      .isEmail()
      .withMessage("Valid email is required"),

    body("password")
      .isString()
      .notEmpty()
      .withMessage("Password is required"),
  ],
  checkValidation,
  loginUser
);

module.exports = router;
