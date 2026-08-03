const express = require("express");
const rateLimit = require("express-rate-limit");
const prisma = require("../db");
const { sendEmail, contactNotificationEmail } = require("../lib/email");

const router = express.Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many messages sent from this address. Please try again later." }
});

// POST /api/contact
router.post("/", contactLimiter, async (req, res) => {
  const { name, email, message } = req.body || {};
  if (!name || !String(name).trim()) return res.status(400).json({ error: "Please tell us your name." });
  if (!/^\S+@\S+\.\S+$/.test(String(email || ""))) return res.status(400).json({ error: "Enter a valid email so we can reply." });
  if (!message || String(message).trim().length < 8) return res.status(400).json({ error: "A little more detail, please." });

  const saved = await prisma.contactMessage.create({
    data: { name: String(name).trim(), email: String(email).trim().toLowerCase(), message: String(message).trim() }
  });

  try {
    const { to, subject, html } = contactNotificationEmail(saved);
    await sendEmail({ to, subject, html });
  } catch (err) {
    console.error("Failed to send contact notification email:", err.message);
  }

  res.status(201).json({ message: saved });
});

module.exports = router;
