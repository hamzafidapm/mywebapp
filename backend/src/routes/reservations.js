const express = require("express");
const rateLimit = require("express-rate-limit");
const prisma = require("../db");
const { sendEmail, reservationConfirmationEmail } = require("../lib/email");
const { SLOTS, MAX_PER_SLOT, parseDateOnly, isPastDate, countForSlot } = require("../lib/reservationRules");
const { optionalCustomer } = require("../middleware/auth");

const router = express.Router();

// Lookup/cancel are public (confirmation-number based) — rate-limit to slow down guessing.
const lookupLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts. Please try again later." }
});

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

// GET /api/reservations/lookup?id=...&email=...
// Public lookup by confirmation number (reservation id) + the email it was booked under.
router.get("/lookup", lookupLimiter, async (req, res) => {
  const { id, email } = req.query;
  if (!id || !email) return res.status(400).json({ error: "Provide both a confirmation number and email." });

  const reservation = await prisma.reservation.findUnique({ where: { id: String(id) } });
  if (!reservation || reservation.email !== String(email).trim().toLowerCase()) {
    return res.status(404).json({ error: "No reservation found for that confirmation number and email." });
  }
  res.json({ reservation });
});

// PUT /api/reservations/:id/cancel
// Public cancellation by confirmation number + email — no login required.
router.put("/:id/cancel", lookupLimiter, async (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ error: "Provide the email the reservation was booked under." });

  const reservation = await prisma.reservation.findUnique({ where: { id: req.params.id } });
  if (!reservation || reservation.email !== String(email).trim().toLowerCase()) {
    return res.status(404).json({ error: "No reservation found for that confirmation number and email." });
  }
  if (reservation.status === "CANCELLED") {
    return res.status(409).json({ error: "That reservation is already cancelled." });
  }
  if (isPastDate(reservation.date)) {
    return res.status(409).json({ error: "That reservation has already passed." });
  }

  const updated = await prisma.reservation.update({
    where: { id: reservation.id },
    data: { status: "CANCELLED" }
  });
  res.json({ reservation: updated });
});

module.exports = router;
