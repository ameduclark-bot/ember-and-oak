const ContactMessage = require("../models/ContactMessage");

async function createContactMessage(req, res, next) {
  try {
    await ContactMessage.create({
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone || "",
      subject: req.body.subject,
      message: req.body.message
    });

    return res.status(201).json({
      message: "Thank you. Your message has been received."
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { createContactMessage };
