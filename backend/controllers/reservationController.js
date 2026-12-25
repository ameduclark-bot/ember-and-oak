const Reservation = require("../models/Reservation");

async function createReservation(req, res, next) {
  try {
    const reservation = await Reservation.create({
      date: req.body.date,
      time: req.body.time,
      guests: Number(req.body.guests),
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      notes: req.body.notes || ""
    });

    return res.status(201).json({
      message: "Thank you. Your reservation request has been received.",
      reservation: { id: reservation._id, status: reservation.status }
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { createReservation };
