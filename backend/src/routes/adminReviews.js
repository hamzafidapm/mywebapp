const express = require("express");
const prisma = require("../db");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();
router.use(requireAdmin);

// GET /api/admin/reviews — all reviews, pending and approved
router.get("/", async (req, res) => {
  const reviews = await prisma.review.findMany({ orderBy: { createdAt: "desc" } });
  res.json({ reviews });
});

// PUT /api/admin/reviews/:id/approve — body: { approved: true|false }
router.put("/:id/approve", async (req, res) => {
  const existing = await prisma.review.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: "Review not found." });
  const approved = req.body?.approved !== false;
  const review = await prisma.review.update({ where: { id: req.params.id }, data: { isApproved: approved } });
  res.json({ review });
});

module.exports = router;
