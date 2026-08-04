const express = require("express");
const prisma = require("../db");
const { sendEmail, reservationConfirmationEmail } = require("../lib/email");
const { SLOTS, MAX_PER_SLOT, parseDateOnly, isPastDate, countForSlot } = require("../lib/reservationRules");
const { optionalCustomer } = require("../middleware/auth");

const router = express.Router();

// GET /api/reservations/availability?date=YYYY-MM-DD
router.get("/availability", async (req, res) => {
  const date = parseDateOnly(req.query.date);
  if (!date) return res.status(400).json({ error: "Provide a valid ?date=YYYY-MM-DD." });
  if (isPastDate(date)) return res.status(400).json({ error: "That date is in the past." });

  const counts = await prisma.reservation.groupBy({
    by: ["timeSlot"],
    where: { date, status: { not: "CANCELLED" } },
    _count: { timeSlot: true }
  });
  const byslot = Object.fromEntries(counts.map((c) => [c.timeSlot, c._count.timeSlot]));

  const slots = SLOTS.map((slot) => {
    const taken = byslot[slot] || 0;
    return { slot, taken, remaining: Math.max(0, MAX_PER_SLOT - taken), full: taken >= MAX_PER_SLOT };
  });
  res.json({ date: req.query.date, maxPerSlot: MAX_PER_SLOT, slots });
});

// POST /api/reservations
router.post("/", optionalCustomer, async (req, res) => {
  const { customerName, email, phone, date: dateStr, timeSlot, partySize, specialRequests } = req.body || {};

  if (!customerName || !String(customerName).trim()) return res.status(400).json({ error: "Name is required." });
  if (!/^\S+@\S+\.\S+$/.test(String(email || ""))) return res.status(400).json({ error: "A valid email is required." });
  if (!SLOTS.includes(timeSlot)) return res.status(400).json({ error: "Pick a valid time slot." });

  const date = parseDateOnly(dateStr);
  if (!date) return res.status(400).json({ error: "Provide a valid date (YYYY-MM-DD)." });
  if (isPastDate(date)) return res.status(400).json({ error: "You can't book a date in the past." });

  const size = Number(partySize);
  if (!Number.isInteger(size) || size < 1 || size > 20) {
    return res.status(400).json({ error: "Party size must be between 1 and 20." });
  }

  const taken = await countForSlot(date, timeSlot);
  if (taken >= MAX_PER_SLOT) {
    return res.status(409).json({ error: "That time is fully booked. Please choose another slot." });
  }

  const reservation = await prisma.reservation.create({
    data: {
      customerName: String(customerName).trim(),
      email: String(email).trim().toLowerCase(),
      phone: phone ? String(phone).trim() : null,
      date,
      timeSlot,
      partySize: size,
      specialRequests: specialRequests ? String(specialRequests).trim() : null,
      status: "PENDING",
      customerId: req.customer ? req.customer.sub : null
    }
  });

  try {
    const { to, subject, html } = reservationConfirmationEmail(reservation);
    await sendEmail({ to, subject, html });
  } catch (err) {
    console.error("Failed to send reservation confirmation email:", err.message);
  }

  res.status(201).json({ reservation });
});

module.exports = router;
