const Reservation = require("../models/Reservation");
const ContactMessage = require("../models/ContactMessage");

async function getDashboard(req, res, next) {
  try {
    const [reservationCounts, contactCounts, reservations, messages] = await Promise.all([
      Reservation.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      ContactMessage.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Reservation.find().sort({ date: 1, time: 1 }).limit(100).lean(),
      ContactMessage.find().sort({ createdAt: -1 }).limit(100).lean()
    ]);

    const toObject = (rows) => Object.fromEntries(rows.map((row) => [row._id || "unknown", row.count]));
    return res.json({
      stats: { reservations: toObject(reservationCounts), messages: toObject(contactCounts) },
      reservations,
      messages
    });
  } catch (error) {
    return next(error);
  }
}

async function updateReservation(req, res, next) {
  try {
    const reservation = await Reservation.findByIdAndUpdate(
      req.params.id,
      { $set: { status: req.body.status } },
      { new: true, runValidators: true }
    );

    if (!reservation) return res.status(404).json({ message: "Reservation not found." });
    return res.json({ reservation });
  } catch (error) {
    return next(error);
  }
}

async function updateContact(req, res, next) {
  try {
    const message = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { $set: { status: req.body.status } },
      { new: true, runValidators: true }
    );

    if (!message) return res.status(404).json({ message: "Message not found." });
    return res.json({ message });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getDashboard, updateReservation, updateContact };
