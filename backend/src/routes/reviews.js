const express = require("express");
const prisma = require("../db");

const router = express.Router();

// GET /api/reviews — public, approved only
router.get("/", async (req, res) => {
  const reviews = await prisma.review.findMany({
    where: { isApproved: true },
    orderBy: { createdAt: "desc" }
  });
  res.json({ reviews });
});

// POST /api/reviews — customer submits, goes to pending
router.post("/", async (req, res) => {
  const { customerName, rating, comment } = req.body || {};
  if (!customerName || !String(customerName).trim()) return res.status(400).json({ error: "Please tell us your name." });
  const r = Number(rating);
  if (!Number.isInteger(r) || r < 1 || r > 5) return res.status(400).json({ error: "Rating must be an integer between 1 and 5." });
  if (!comment || String(comment).trim().length < 8) return res.status(400).json({ error: "A little more detail, please." });

  const review = await prisma.review.create({
    data: { customerName: String(customerName).trim(), rating: r, comment: String(comment).trim(), isApproved: false }
  });
  res.status(201).json({ review });
});

module.exports = router;
