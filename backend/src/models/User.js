import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    preferences: {
      adults: { type: Number, default: 2, min: 0 },
      kids: { type: Number, default: 0, min: 0 },
      seniors: { type: Number, default: 0, min: 0 },
      language: { type: String, default: "en" },
      avoid: [{ type: String }]
    },
    favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: "Recipe" }],
    weeklyPlan: { type: mongoose.Schema.Types.Mixed, default: {} },
    fridge: [{ type: String, trim: true }],
    shoppingList: { type: mongoose.Schema.Types.Mixed, default: [] }
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
