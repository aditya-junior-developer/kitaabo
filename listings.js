import { Router } from "express";
import { db } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// GET /api/listings?category=Books&type=Buy&q=physics
router.get("/", async (req, res, next) => {
  try {
    await db.read();
    let results = db.data.listings;

    const { category, type, q, minPrice, maxPrice } = req.query;
    if (category) results = results.filter(l => l.category.toLowerCase() === category.toLowerCase());
    if (type) results = results.filter(l => l.type.toLowerCase() === type.toLowerCase());
    if (q) results = results.filter(l => l.title.toLowerCase().includes(q.toLowerCase()));
    if (minPrice) results = results.filter(l => l.price >= Number(minPrice));
    if (maxPrice) results = results.filter(l => l.price <= Number(maxPrice));

    res.json({ count: results.length, results });
  } catch (err) {
    next(err);
  }
});

// GET /api/listings/:id
router.get("/:id", async (req, res, next) => {
  try {
    await db.read();
    const listing = db.data.listings.find(l => l.id === req.params.id);
    if (!listing) return res.status(404).json({ error: "Listing not found" });
    res.json(listing);
  } catch (err) {
    next(err);
  }
});

// POST /api/listings  (auth required)
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const { title, description, category, type, price, condition, images } = req.body;
    if (!title || !category || !type) {
      return res.status(400).json({ error: "title, category and type are required" });
    }

    await db.read();
    const listing = {
      id: crypto.randomUUID(),
      title,
      description: description || "",
      category,
      type,               // Buy | Rent | Borrow | Donate | Exchange
      price: price || 0,
      condition: condition || "Good",
      images: images || [],
      sellerId: req.user.id,
      sellerName: req.user.name,
      status: "active",
      createdAt: new Date().toISOString(),
    };
    db.data.listings.push(listing);
    await db.write();
    res.status(201).json(listing);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/listings/:id  (owner only)
router.patch("/:id", requireAuth, async (req, res, next) => {
  try {
    await db.read();
    const listing = db.data.listings.find(l => l.id === req.params.id);
    if (!listing) return res.status(404).json({ error: "Listing not found" });
    if (listing.sellerId !== req.user.id) return res.status(403).json({ error: "Not your listing" });

    Object.assign(listing, req.body, { id: listing.id, sellerId: listing.sellerId });
    await db.write();
    res.json(listing);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/listings/:id  (owner only)
router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    await db.read();
    const idx = db.data.listings.findIndex(l => l.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Listing not found" });
    if (db.data.listings[idx].sellerId !== req.user.id) return res.status(403).json({ error: "Not your listing" });

    db.data.listings.splice(idx, 1);
    await db.write();
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;
