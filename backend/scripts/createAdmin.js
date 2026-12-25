require("dotenv").config();
const mongoose = require("mongoose");
const Admin = require("../models/Admin");

async function createAdmin() {
  const [name, email, password, role = "owner"] = process.argv.slice(2);
  if (!name || !email || !password) {
    throw new Error("Usage: npm run create-admin -- \"Name\" \"email@example.com\" \"strong-password\" [role]");
  }
  if (password.length < 12) throw new Error("Password must be at least 12 characters.");

  await mongoose.connect(process.env.MONGODB_URI);
  const existing = await Admin.findOne({ email: email.toLowerCase() }).select("+passwordHash");
  if (existing) throw new Error("An admin account already uses that email.");

  const admin = new Admin({ name, email, role });
  await admin.setPassword(password);
  await admin.save();
  console.log(`Created ${role} admin: ${email}`);
  await mongoose.disconnect();
}

createAdmin().catch(async (error) => {
  console.error(error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
