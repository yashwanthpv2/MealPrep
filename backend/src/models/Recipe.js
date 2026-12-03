import mongoose from "mongoose";

const ingredientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 0 },
    unit: { type: String, default: "pcs", trim: true },
    aisle: { type: String, default: "Other", trim: true }
  },
  { _id: false }
);

const stepSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    timerMinutes: { type: Number, default: 0, min: 0 }
  },
  { _id: false }
);

const recipeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, enum: ["veg", "non-veg"], required: true },
    mealType: { type: String, enum: ["breakfast", "lunch", "dinner", "snack", "any"], default: "any" },
    description: { type: String, default: "" },
    timeMinutes: { type: Number, required: true, min: 1 },
    difficulty: { type: String, enum: ["easy", "medium", "hard"], default: "easy" },
    allergens: [{ type: String, trim: true }],
    ingredients: [ingredientSchema],
    steps: [stepSchema],
    nutrition: {
      calories: { type: Number, default: 0 },
      protein: { type: Number, default: 0 },
      carbs: { type: Number, default: 0 },
      fat: { type: Number, default: 0 }
    },
    airFryer: { type: Boolean, default: false },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }
  },
  { timestamps: true }
);

recipeSchema.index({ name: "text", description: "text" });
recipeSchema.index({ category: 1, owner: 1 });

export default mongoose.model("Recipe", recipeSchema);
