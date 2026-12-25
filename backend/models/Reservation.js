const mongoose = require("mongoose");

const reservationSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  time: { type: String, required: true, trim: true, maxlength: 20 },
  guests: { type: Number, required: true, min: 1, max: 20 },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
  phone: { type: String, required: true, trim: true, maxlength: 30 },
  notes: { type: String, trim: true, maxlength: 1000, default: "" },
  status: {
    type: String,
    enum: ["pending", "confirmed", "cancelled", "completed"],
    default: "pending"
  }
}, { timestamps: true });

reservationSchema.index({ date: 1, time: 1, status: 1 });

module.exports = mongoose.model("Reservation", reservationSchema);
