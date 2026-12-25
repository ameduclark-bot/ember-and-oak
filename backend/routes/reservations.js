const express = require("express");
const rateLimit = require("express-rate-limit");
const { body } = require("express-validator");
const { createReservation } = require("../controllers/reservationController");

const router = express.Router();
const submitLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: "draft-7" });

router.post(
  "/",
  submitLimit,
  [
    body("date").isISO8601().toDate(),
    body("time").isString().trim().isLength({ min: 2, max: 20 }),
    body("guests").isInt({ min: 1, max: 20 }).toInt(),
    body("name").isString().trim().isLength({ min: 2, max: 100 }),
    body("email").isEmail().normalizeEmail(),
    body("phone").isString().trim().isLength({ min: 6, max: 30 }),
    body("notes").optional().isString().trim().isLength({ max: 1000 })
  ],
  (req, res, next) => {
    const { validationResult } = require("express-validator");
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: "Please review the form fields.", errors: errors.array() });
    return createReservation(req, res, next);
  }
);

module.exports = router;
