const express = require("express");
const prisma = require("../db");
const { requireAdmin } = require("../middleware/auth");
const { sendEmail, reservationConfirmationEmail } = require("../lib/email");

const router = express.Router();
router.use(requireAdmin);

// GET /api/admin/reservations
router.get("/", async (req, res) => {
  const reservations = await prisma.reservation.findMany({ orderBy: [{ date: "asc" }, { timeSlot: "asc" }] });
  res.json({ reservations });
});

// PUT /api/admin/reservations/:id/status
router.put("/:id/status", async (req, res) => {
  const { status } = req.body || {};
  if (!["PENDING", "CONFIRMED", "CANCELLED"].includes(status)) {
    return res.status(400).json({ error: "status must be PENDING, CONFIRMED or CANCELLED." });
  }
  const existing = await prisma.reservation.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: "Reservation not found." });

  const reservation = await prisma.reservation.update({
    where: { id: req.params.id },
    data: { status }
  });

  try {
    const { to, subject, html } = reservationConfirmationEmail(reservation);
    await sendEmail({ to, subject, html });
  } catch (err) {
    console.error("Failed to send status-change email:", err.message);
  }

  res.json({ reservation });
});

module.exports = router;
