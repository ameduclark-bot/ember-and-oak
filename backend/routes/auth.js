const express = require("express");
const rateLimit = require("express-rate-limit");
const { body, validationResult } = require("express-validator");
const { login } = require("../controllers/authController");

const router = express.Router();
const loginLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: "draft-7" });

router.post(
  "/login",
  loginLimit,
  [
    body("email").isEmail().normalizeEmail(),
    body("password").isString().isLength({ min: 8, max: 128 })
  ],
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: "Enter valid credentials." });
    return login(req, res, next);
  }
);

module.exports = router;
