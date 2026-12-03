import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import Recipe from "../models/Recipe.js";

const router = Router();

router.patch("/state", requireAuth, async (req, res, next) => {
  try {
    const allowed = ["preferences", "weeklyPlan", "fridge", "shoppingList"];
    for (const key of allowed) {
      if (req.body[key] !== undefined) req.user[key] = req.body[key];
    }
    await req.user.save();
    res.json({
      preferences: req.user.preferences,
      weeklyPlan: req.user.weeklyPlan,
      fridge: req.user.fridge,
      shoppingList: req.user.shoppingList
    });
  } catch (error) {
    next(error);
  }
});

router.put("/favorites/:recipeId", requireAuth, async (req, res, next) => {
  try {
    const id = req.params.recipeId;
    if (!req.user.favorites.some((favorite) => favorite.toString() === id)) {
      req.user.favorites.push(id);
    }
    await req.user.save();
    res.json({ favorites: req.user.favorites });
  } catch (error) {
    next(error);
  }
});

router.delete("/favorites/:recipeId", requireAuth, async (req, res, next) => {
  try {
    req.user.favorites = req.user.favorites.filter(
      (favorite) => favorite.toString() !== req.params.recipeId
    );
    await req.user.save();
    res.json({ favorites: req.user.favorites });
  } catch (error) {
    next(error);
  }
});

router.post("/shopping-list", requireAuth, async (req, res, next) => {
  try {
    const { recipeIds = [], preferences = {}, checked = [] } = req.body;
    const recipes = await Recipe.find({ _id: { $in: recipeIds } });
    const people =
      Number(preferences.adults || 0) +
      Number(preferences.kids || 0) * 0.6 +
      Number(preferences.seniors || 0) * 0.7;
    const scale = people / 2;
    const merged = new Map();

    for (const recipe of recipes) {
      for (const ingredient of recipe.ingredients) {
        const key = `${ingredient.name.toLowerCase()}-${ingredient.unit.toLowerCase()}`;
        const current = merged.get(key) || {
          name: ingredient.name,
          quantity: 0,
          unit: ingredient.unit,
          aisle: ingredient.aisle
        };
        current.quantity += ingredient.quantity * (scale > 0 ? scale : 1);
        merged.set(key, current);
      }
    }

    const fridge = new Set(req.user.fridge.map((item) => item.toLowerCase()));
    const items = [...merged.values()]
      .filter((item) => !fridge.has(item.name.toLowerCase()))
      .map((item) => ({
        ...item,
        quantity: Math.round(item.quantity * 100) / 100,
        checked: checked.includes(item.name.toLowerCase())
      }));

    req.user.shoppingList = items;
    await req.user.save();
    res.json({ items });
  } catch (error) {
    next(error);
  }
});

export default router;
