const express = require("express");
const rateLimit = require("express-rate-limit");
const { body, validationResult } = require("express-validator");
const { createContactMessage } = require("../controllers/contactController");

const router = express.Router();
const submitLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: "draft-7" });

router.post(
  "/",
  submitLimit,
  [
    body("name").isString().trim().isLength({ min: 2, max: 100 }),
    body("email").isEmail().normalizeEmail(),
    body("phone").optional().isString().trim().isLength({ max: 30 }),
    body("subject").isString().trim().isLength({ min: 2, max: 160 }),
    body("message").isString().trim().isLength({ min: 10, max: 3000 })
  ],
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: "Please review the form fields.", errors: errors.array() });
    return createContactMessage(req, res, next);
  }
);

module.exports = router;
