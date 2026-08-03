const express = require("express");
const prisma = require("../db");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();
router.use(requireAdmin);

// GET /api/admin/contact — list messages newest first
router.get("/", async (req, res) => {
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  res.json({ messages });
});

// PUT /api/admin/contact/:id/read
router.put("/:id/read", async (req, res) => {
  const existing = await prisma.contactMessage.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: "Message not found." });
  const message = await prisma.contactMessage.update({ where: { id: req.params.id }, data: { isRead: true } });
  res.json({ message });
});

module.exports = router;
