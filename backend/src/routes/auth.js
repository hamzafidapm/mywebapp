const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("../db");
const { requireCustomer } = require("../middleware/auth");
const { isPastDate } = require("../lib/reservationRules");

const router = express.Router();

function signCustomerToken(customer) {
  return jwt.sign(
    { sub: customer.id, email: customer.email, name: customer.name, role: "customer" },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "12h" }
  );
}

// POST /api/auth/signup
router.post("/signup", async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !String(name).trim()) return res.status(400).json({ error: "Name is required." });
  if (!/^\S+@\S+\.\S+$/.test(String(email || ""))) return res.status(400).json({ error: "A valid email is required." });
  if (!password || String(password).length < 8) return res.status(400).json({ error: "Password must be at least 8 characters." });

  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = await prisma.customer.findUnique({ where: { email: normalizedEmail } });
  if (existing) return res.status(409).json({ error: "An account with that email already exists." });

  const passwordHash = await bcrypt.hash(String(password), 10);
  const customer = await prisma.customer.create({
    data: { name: String(name).trim(), email: normalizedEmail, passwordHash }
  });

  const token = signCustomerToken(customer);
  res.status(201).json({ token, customer: { id: customer.id, name: customer.name, email: customer.email } });
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "Email and password are required." });

  const customer = await prisma.customer.findUnique({ where: { email: String(email).trim().toLowerCase() } });
  if (!customer) return res.status(401).json({ error: "Invalid credentials." });

  const ok = await bcrypt.compare(String(password), customer.passwordHash);
  if (!ok) return res.status(401).json({ error: "Invalid credentials." });

  const token = signCustomerToken(customer);
  res.json({ token, customer: { id: customer.id, name: customer.name, email: customer.email } });
});

// GET /api/auth/me
router.get("/me", requireCustomer, async (req, res) => {
  const customer = await prisma.customer.findUnique({ where: { id: req.customer.sub } });
  if (!customer) return res.status(404).json({ error: "Account not found." });
  res.json({ customer: { id: customer.id, name: customer.name, email: customer.email } });
});

// GET /api/auth/reservations
router.get("/reservations", requireCustomer, async (req, res) => {
  const reservations = await prisma.reservation.findMany({
    where: { customerId: req.customer.sub },
    orderBy: [{ date: "desc" }, { timeSlot: "desc" }]
  });
  res.json({ reservations });
});

// PUT /api/auth/reservations/:id/cancel
router.put("/reservations/:id/cancel", requireCustomer, async (req, res) => {
  const reservation = await prisma.reservation.findUnique({ where: { id: req.params.id } });
  if (!reservation || reservation.customerId !== req.customer.sub) {
    return res.status(404).json({ error: "Reservation not found." });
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
