const express = require("express");
const { body, param, validationResult } = require("express-validator");
const requireAdmin = require("../middleware/auth");
const { getDashboard, updateReservation, updateContact } = require("../controllers/adminController");

const router = express.Router();
router.use(requireAdmin);

router.get("/dashboard", getDashboard);

router.patch(
  "/reservations/:id",
  [param("id").isMongoId(), body("status").isIn(["pending", "confirmed", "cancelled", "completed"])],
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: "Invalid reservation update." });
    return updateReservation(req, res, next);
  }
);

router.patch(
  "/messages/:id",
  [param("id").isMongoId(), body("status").isIn(["unread", "read", "replied", "archived"])],
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: "Invalid message update." });
    return updateContact(req, res, next);
  }
);

module.exports = router;
