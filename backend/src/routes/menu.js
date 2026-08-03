const express = require("express");
const prisma = require("../db");

const router = express.Router();

// GET /api/menu — public, available items grouped by category
router.get("/", async (req, res) => {
  const items = await prisma.menuItem.findMany({
    where: { isAvailable: true },
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }, { name: "asc" }]
  });
  const grouped = items.reduce((acc, item) => {
    (acc[item.category] ||= []).push(item);
    return acc;
  }, {});
  res.json({ categories: grouped, items });
});

module.exports = router;
