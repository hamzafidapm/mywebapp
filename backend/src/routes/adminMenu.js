const express = require("express");
const prisma = require("../db");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();
router.use(requireAdmin);

function toTagsArray(v) {
  if (Array.isArray(v)) return v.map(String);
  if (typeof v === "string") return v.split(",").map((s) => s.trim()).filter(Boolean);
  return [];
}

// GET /api/admin/menu — all items, including unavailable ones
router.get("/", async (req, res) => {
  const items = await prisma.menuItem.findMany({ orderBy: [{ category: "asc" }, { sortOrder: "asc" }] });
  res.json({ items });
});

// POST /api/admin/menu
// NOTE: imageUrl is stored as a plain string. To support real uploads, wire an
// image-hosting step (Cloudinary or S3) in the admin dashboard's item form and
// pass the resulting hosted URL here — no file upload handling exists yet.
router.post("/", async (req, res) => {
  const { category, name, description, price, imageUrl, dietaryTags, isAvailable, sortOrder } = req.body || {};
  if (!category || !name || !price) {
    return res.status(400).json({ error: "category, name and price are required." });
  }
  const item = await prisma.menuItem.create({
    data: {
      category: String(category).trim(),
      name: String(name).trim(),
      description: description ? String(description).trim() : "",
      price: String(price).trim(),
      imageUrl: imageUrl ? String(imageUrl).trim() : null,
      dietaryTags: toTagsArray(dietaryTags),
      isAvailable: isAvailable !== undefined ? !!isAvailable : true,
      sortOrder: Number.isInteger(sortOrder) ? sortOrder : 0
    }
  });
  res.status(201).json({ item });
});

// PUT /api/admin/menu/:id
router.put("/:id", async (req, res) => {
  const existing = await prisma.menuItem.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: "Menu item not found." });

  const { category, name, description, price, imageUrl, dietaryTags, isAvailable, sortOrder } = req.body || {};
  const data = {};
  if (category !== undefined) data.category = String(category).trim();
  if (name !== undefined) data.name = String(name).trim();
  if (description !== undefined) data.description = String(description).trim();
  if (price !== undefined) data.price = String(price).trim();
  if (imageUrl !== undefined) data.imageUrl = imageUrl ? String(imageUrl).trim() : null;
  if (dietaryTags !== undefined) data.dietaryTags = toTagsArray(dietaryTags);
  if (isAvailable !== undefined) data.isAvailable = !!isAvailable;
  if (sortOrder !== undefined && Number.isInteger(sortOrder)) data.sortOrder = sortOrder;

  const item = await prisma.menuItem.update({ where: { id: req.params.id }, data });
  res.json({ item });
});

// DELETE /api/admin/menu/:id
router.delete("/:id", async (req, res) => {
  const existing = await prisma.menuItem.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: "Menu item not found." });
  await prisma.menuItem.delete({ where: { id: req.params.id } });
  res.status(204).send();
});

module.exports = router;
