import { Router } from "express";
import Recipe from "../models/Recipe.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const { category, airFryer, search, avoid } = req.query;
    const filter = { $or: [{ owner: null }, { owner: { $exists: false } }] };

    if (req.user) filter.owner = req.user._id;
    if (category === "veg" || category === "non-veg") filter.category = category;
    if (airFryer === "true") filter.airFryer = true;
    if (search) filter.$text = { $search: search };

    if (avoid) {
      const allergens = String(avoid).split(",").map((item) => item.trim()).filter(Boolean);
      if (allergens.length) filter.allergens = { $nin: allergens };
    }

    const recipes = await Recipe.find(filter).sort({ name: 1 }).lean();
    res.json({ recipes });
  } catch (error) {
    next(error);
  }
});

router.get("/mine", requireAuth, async (req, res, next) => {
  try {
    const recipes = await Recipe.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json({ recipes });
  } catch (error) {
    next(error);
  }
});

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const recipe = await Recipe.create({ ...req.body, owner: req.user._id });
    res.status(201).json({ recipe });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const recipe = await Recipe.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!recipe) return res.status(404).json({ message: "Recipe not found" });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;
