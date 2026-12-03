import "dotenv/config";
import mongoose from "mongoose";
import Recipe from "./models/Recipe.js";

const recipes = [
  {
    name: "Poha",
    category: "veg",
    timeMinutes: 20,
    difficulty: "easy",
    allergens: ["gluten"],
    ingredients: [
      { name: "Poha", quantity: 150, unit: "g", aisle: "Grains" },
      { name: "Onion", quantity: 1, unit: "pcs", aisle: "Vegetables" },
      { name: "Peanuts", quantity: 25, unit: "g", aisle: "Pantry" }
    ],
    steps: [
      { text: "Rinse poha and drain it.", timerMinutes: 2 },
      { text: "Saute onion and peanuts, then add poha.", timerMinutes: 8 }
    ],
    nutrition: { calories: 310, protein: 8, carbs: 52, fat: 9 }
  },
  {
    name: "Rajma Masala",
    category: "veg",
    timeMinutes: 45,
    difficulty: "medium",
    allergens: [],
    ingredients: [
      { name: "Kidney beans", quantity: 200, unit: "g", aisle: "Pantry" },
      { name: "Onion", quantity: 2, unit: "pcs", aisle: "Vegetables" },
      { name: "Tomato", quantity: 3, unit: "pcs", aisle: "Vegetables" }
    ],
    steps: [
      { text: "Cook the beans until soft.", timerMinutes: 25 },
      { text: "Prepare the tomato gravy and simmer with beans.", timerMinutes: 15 }
    ],
    nutrition: { calories: 360, protein: 18, carbs: 58, fat: 6 }
  },
  {
    name: "Palak Paneer",
    category: "veg",
    timeMinutes: 35,
    difficulty: "medium",
    allergens: ["dairy"],
    ingredients: [
      { name: "Spinach", quantity: 300, unit: "g", aisle: "Vegetables" },
      { name: "Paneer", quantity: 200, unit: "g", aisle: "Dairy" },
      { name: "Cream", quantity: 50, unit: "ml", aisle: "Dairy" }
    ],
    steps: [
      { text: "Blanch spinach and blend.", timerMinutes: 5 },
      { text: "Cook the puree and add paneer.", timerMinutes: 15 }
    ],
    nutrition: { calories: 420, protein: 22, carbs: 12, fat: 31 }
  },
  {
    name: "Chicken Curry",
    category: "non-veg",
    timeMinutes: 40,
    difficulty: "medium",
    allergens: ["dairy"],
    ingredients: [
      { name: "Chicken", quantity: 500, unit: "g", aisle: "Meat" },
      { name: "Onion", quantity: 2, unit: "pcs", aisle: "Vegetables" },
      { name: "Yogurt", quantity: 100, unit: "g", aisle: "Dairy" }
    ],
    steps: [
      { text: "Marinate chicken with yogurt.", timerMinutes: 10 },
      { text: "Cook onions and spices, then simmer chicken.", timerMinutes: 25 }
    ],
    nutrition: { calories: 390, protein: 38, carbs: 12, fat: 20 }
  },
  {
    name: "Fish Curry",
    category: "non-veg",
    timeMinutes: 30,
    difficulty: "medium",
    allergens: ["fish"],
    ingredients: [
      { name: "Fish", quantity: 400, unit: "g", aisle: "Seafood" },
      { name: "Tamarind", quantity: 20, unit: "g", aisle: "Pantry" },
      { name: "Curry leaves", quantity: 10, unit: "g", aisle: "Vegetables" }
    ],
    steps: [
      { text: "Prepare the tamarind gravy.", timerMinutes: 10 },
      { text: "Add fish and cook gently.", timerMinutes: 12 }
    ],
    nutrition: { calories: 280, protein: 34, carbs: 8, fat: 12 }
  },
  {
    name: "Aloo Gobi",
    category: "veg",
    timeMinutes: 30,
    difficulty: "easy",
    ingredients: [
      { name: "Potato", quantity: 300, unit: "g", aisle: "Vegetables" },
      { name: "Cauliflower", quantity: 300, unit: "g", aisle: "Vegetables" }
    ],
    steps: [
      { text: "Cut and rinse the vegetables.", timerMinutes: 5 },
      { text: "Cook with spices until tender.", timerMinutes: 20 }
    ],
    nutrition: { calories: 220, protein: 6, carbs: 42, fat: 5 }
  },
  {
    name: "Chana Masala",
    category: "veg",
    timeMinutes: 35,
    difficulty: "medium",
    allergens: [],
    ingredients: [
      { name: "Chickpeas", quantity: 250, unit: "g", aisle: "Pantry" },
      { name: "Tomato", quantity: 3, unit: "pcs", aisle: "Vegetables" },
      { name: "Onion", quantity: 2, unit: "pcs", aisle: "Vegetables" }
    ],
    steps: [{ text: "Cook onions and tomatoes.", timerMinutes: 12 }, { text: "Add chickpeas and simmer.", timerMinutes: 18 }],
    nutrition: { calories: 340, protein: 16, carbs: 54, fat: 8 }
  },
  {
    name: "Curd Rice",
    category: "veg",
    timeMinutes: 20,
    difficulty: "easy",
    allergens: ["dairy"],
    ingredients: [
      { name: "Rice", quantity: 200, unit: "g", aisle: "Grains" },
      { name: "Curd", quantity: 250, unit: "g", aisle: "Dairy" }
    ],
    steps: [{ text: "Cook and cool the rice.", timerMinutes: 12 }, { text: "Mix in curd and tempering.", timerMinutes: 3 }],
    nutrition: { calories: 300, protein: 9, carbs: 50, fat: 7 }
  },
  {
    name: "Vegetable Pulao",
    category: "veg",
    timeMinutes: 35,
    difficulty: "medium",
    ingredients: [
      { name: "Basmati rice", quantity: 250, unit: "g", aisle: "Grains" },
      { name: "Mixed vegetables", quantity: 300, unit: "g", aisle: "Vegetables" }
    ],
    steps: [{ text: "Saute rice and vegetables.", timerMinutes: 8 }, { text: "Cover and cook.", timerMinutes: 20 }],
    nutrition: { calories: 350, protein: 9, carbs: 68, fat: 6 }
  },
  {
    name: "Masala Dosa",
    category: "veg",
    timeMinutes: 45,
    difficulty: "hard",
    ingredients: [
      { name: "Dosa batter", quantity: 500, unit: "ml", aisle: "Refrigerated" },
      { name: "Potato", quantity: 300, unit: "g", aisle: "Vegetables" }
    ],
    steps: [{ text: "Prepare the potato filling.", timerMinutes: 15 }, { text: "Cook dosa and fill.", timerMinutes: 20 }],
    nutrition: { calories: 410, protein: 11, carbs: 74, fat: 9 }
  },
  {
    name: "Idli Sambar",
    category: "veg",
    timeMinutes: 40,
    difficulty: "medium",
    ingredients: [
      { name: "Idli batter", quantity: 500, unit: "ml", aisle: "Refrigerated" },
      { name: "Toor dal", quantity: 150, unit: "g", aisle: "Pantry" }
    ],
    steps: [{ text: "Steam idlis.", timerMinutes: 12 }, { text: "Prepare sambar.", timerMinutes: 25 }],
    nutrition: { calories: 330, protein: 15, carbs: 58, fat: 5 }
  },
  {
    name: "Paneer Tikka",
    category: "veg",
    timeMinutes: 25,
    difficulty: "easy",
    allergens: ["dairy"],
    airFryer: true,
    ingredients: [
      { name: "Paneer", quantity: 250, unit: "g", aisle: "Dairy" },
      { name: "Capsicum", quantity: 150, unit: "g", aisle: "Vegetables" },
      { name: "Yogurt", quantity: 100, unit: "g", aisle: "Dairy" }
    ],
    steps: [{ text: "Marinate paneer and vegetables.", timerMinutes: 10 }, { text: "Air fry until charred.", timerMinutes: 12 }],
    nutrition: { calories: 380, protein: 24, carbs: 14, fat: 25 }
  },
  {
    name: "Mushroom Fry",
    category: "veg",
    timeMinutes: 20,
    difficulty: "easy",
    ingredients: [
      { name: "Mushroom", quantity: 300, unit: "g", aisle: "Vegetables" },
      { name: "Onion", quantity: 1, unit: "pcs", aisle: "Vegetables" }
    ],
    steps: [{ text: "Saute mushrooms and onion.", timerMinutes: 15 }],
    nutrition: { calories: 180, protein: 8, carbs: 16, fat: 9 }
  },
  {
    name: "Dal Tadka",
    category: "veg",
    timeMinutes: 30,
    difficulty: "easy",
    ingredients: [
      { name: "Yellow lentils", quantity: 200, unit: "g", aisle: "Pantry" },
      { name: "Garlic", quantity: 6, unit: "cloves", aisle: "Vegetables" }
    ],
    steps: [{ text: "Boil lentils.", timerMinutes: 20 }, { text: "Add garlic tempering.", timerMinutes: 5 }],
    nutrition: { calories: 290, protein: 17, carbs: 48, fat: 5 }
  },
  {
    name: "Vegetable Khichdi",
    category: "veg",
    timeMinutes: 35,
    difficulty: "easy",
    ingredients: [
      { name: "Rice", quantity: 150, unit: "g", aisle: "Grains" },
      { name: "Moong dal", quantity: 150, unit: "g", aisle: "Pantry" },
      { name: "Mixed vegetables", quantity: 250, unit: "g", aisle: "Vegetables" }
    ],
    steps: [{ text: "Cook rice, dal and vegetables together.", timerMinutes: 25 }],
    nutrition: { calories: 320, protein: 14, carbs: 56, fat: 6 }
  },
  {
    name: "Gobi Manchurian",
    category: "veg",
    timeMinutes: 40,
    difficulty: "medium",
    allergens: ["gluten"],
    ingredients: [
      { name: "Cauliflower", quantity: 500, unit: "g", aisle: "Vegetables" },
      { name: "Flour", quantity: 100, unit: "g", aisle: "Baking" }
    ],
    steps: [{ text: "Coat and fry cauliflower.", timerMinutes: 15 }, { text: "Toss in sauce.", timerMinutes: 8 }],
    nutrition: { calories: 360, protein: 10, carbs: 52, fat: 13 }
  },
  {
    name: "Lemon Rice",
    category: "veg",
    timeMinutes: 20,
    difficulty: "easy",
    ingredients: [
      { name: "Rice", quantity: 250, unit: "g", aisle: "Grains" },
      { name: "Lemon", quantity: 2, unit: "pcs", aisle: "Vegetables" },
      { name: "Peanuts", quantity: 30, unit: "g", aisle: "Pantry" }
    ],
    steps: [{ text: "Cook rice and cool.", timerMinutes: 12 }, { text: "Mix lemon and tempering.", timerMinutes: 5 }],
    nutrition: { calories: 310, protein: 7, carbs: 58, fat: 7 }
  },
  {
    name: "Aloo Paratha",
    category: "veg",
    timeMinutes: 40,
    difficulty: "medium",
    allergens: ["gluten", "dairy"],
    ingredients: [
      { name: "Potato", quantity: 350, unit: "g", aisle: "Vegetables" },
      { name: "Wheat flour", quantity: 300, unit: "g", aisle: "Baking" }
    ],
    steps: [{ text: "Prepare potato filling.", timerMinutes: 15 }, { text: "Roll, fill and cook parathas.", timerMinutes: 20 }],
    nutrition: { calories: 390, protein: 10, carbs: 72, fat: 8 }
  },
  {
    name: "Vegetable Noodles",
    category: "veg",
    timeMinutes: 25,
    difficulty: "easy",
    allergens: ["gluten"],
    ingredients: [
      { name: "Noodles", quantity: 250, unit: "g", aisle: "Pantry" },
      { name: "Mixed vegetables", quantity: 300, unit: "g", aisle: "Vegetables" }
    ],
    steps: [{ text: "Boil noodles.", timerMinutes: 8 }, { text: "Stir-fry vegetables and noodles.", timerMinutes: 12 }],
    nutrition: { calories: 400, protein: 12, carbs: 66, fat: 10 }
  },
  {
    name: "Butter Chicken",
    category: "non-veg",
    timeMinutes: 45,
    difficulty: "medium",
    allergens: ["dairy"],
    ingredients: [
      { name: "Chicken", quantity: 500, unit: "g", aisle: "Meat" },
      { name: "Butter", quantity: 50, unit: "g", aisle: "Dairy" },
      { name: "Cream", quantity: 100, unit: "ml", aisle: "Dairy" }
    ],
    steps: [{ text: "Cook marinated chicken.", timerMinutes: 20 }, { text: "Add tomato gravy and cream.", timerMinutes: 15 }],
    nutrition: { calories: 520, protein: 40, carbs: 14, fat: 34 }
  },
  {
    name: "Mutton Curry",
    category: "non-veg",
    timeMinutes: 70,
    difficulty: "hard",
    ingredients: [
      { name: "Mutton", quantity: 600, unit: "g", aisle: "Meat" },
      { name: "Onion", quantity: 3, unit: "pcs", aisle: "Vegetables" }
    ],
    steps: [{ text: "Brown mutton and onions.", timerMinutes: 15 }, { text: "Pressure cook until tender.", timerMinutes: 45 }],
    nutrition: { calories: 480, protein: 42, carbs: 10, fat: 30 }
  },
  {
    name: "Prawn Masala",
    category: "non-veg",
    timeMinutes: 30,
    difficulty: "medium",
    allergens: ["shellfish"],
    ingredients: [
      { name: "Prawns", quantity: 400, unit: "g", aisle: "Seafood" },
      { name: "Tomato", quantity: 3, unit: "pcs", aisle: "Vegetables" }
    ],
    steps: [{ text: "Cook tomato masala.", timerMinutes: 12 }, { text: "Add prawns and cook gently.", timerMinutes: 8 }],
    nutrition: { calories: 300, protein: 36, carbs: 10, fat: 12 }
  },
  {
    name: "Chicken 65",
    category: "non-veg",
    timeMinutes: 35,
    difficulty: "medium",
    allergens: ["gluten"],
    ingredients: [
      { name: "Chicken", quantity: 500, unit: "g", aisle: "Meat" },
      { name: "Curry leaves", quantity: 10, unit: "g", aisle: "Vegetables" }
    ],
    steps: [{ text: "Marinate chicken.", timerMinutes: 10 }, { text: "Fry until crisp.", timerMinutes: 15 }],
    nutrition: { calories: 450, protein: 38, carbs: 18, fat: 25 }
  },
  {
    name: "Air Fryer Fish Fry",
    category: "non-veg",
    timeMinutes: 25,
    difficulty: "easy",
    allergens: ["fish"],
    airFryer: true,
    ingredients: [
      { name: "Fish", quantity: 500, unit: "g", aisle: "Seafood" },
      { name: "Lemon", quantity: 1, unit: "pcs", aisle: "Vegetables" }
    ],
    steps: [{ text: "Marinate fish.", timerMinutes: 10 }, { text: "Air fry until crisp.", timerMinutes: 12 }],
    nutrition: { calories: 260, protein: 36, carbs: 5, fat: 10 }
  },
  {
    name: "Egg Biryani",
    category: "non-veg",
    timeMinutes: 50,
    difficulty: "medium",
    allergens: ["eggs"],
    ingredients: [
      { name: "Eggs", quantity: 6, unit: "pcs", aisle: "Dairy" },
      { name: "Basmati rice", quantity: 300, unit: "g", aisle: "Grains" }
    ],
    steps: [{ text: "Cook rice and eggs.", timerMinutes: 25 }, { text: "Layer and steam.", timerMinutes: 15 }],
    nutrition: { calories: 470, protein: 22, carbs: 62, fat: 16 }
  },
  {
    name: "Chicken Fried Rice",
    category: "non-veg",
    timeMinutes: 30,
    difficulty: "easy",
    allergens: ["eggs", "gluten"],
    ingredients: [
      { name: "Chicken", quantity: 300, unit: "g", aisle: "Meat" },
      { name: "Rice", quantity: 300, unit: "g", aisle: "Grains" },
      { name: "Eggs", quantity: 2, unit: "pcs", aisle: "Dairy" }
    ],
    steps: [{ text: "Cook chicken and scrambled eggs.", timerMinutes: 12 }, { text: "Stir-fry rice with vegetables.", timerMinutes: 10 }],
    nutrition: { calories: 430, protein: 28, carbs: 58, fat: 11 }
  },
  {
    name: "Tandoori Chicken",
    category: "non-veg",
    timeMinutes: 50,
    difficulty: "medium",
    allergens: ["dairy"],
    airFryer: true,
    ingredients: [
      { name: "Chicken", quantity: 600, unit: "g", aisle: "Meat" },
      { name: "Yogurt", quantity: 150, unit: "g", aisle: "Dairy" }
    ],
    steps: [{ text: "Marinate chicken.", timerMinutes: 20 }, { text: "Air fry or grill.", timerMinutes: 25 }],
    nutrition: { calories: 410, protein: 44, carbs: 8, fat: 22 }
  },
  {
    name: "Keema Curry",
    category: "non-veg",
    timeMinutes: 35,
    difficulty: "medium",
    ingredients: [
      { name: "Minced meat", quantity: 500, unit: "g", aisle: "Meat" },
      { name: "Peas", quantity: 150, unit: "g", aisle: "Frozen" }
    ],
    steps: [{ text: "Brown minced meat.", timerMinutes: 12 }, { text: "Simmer with peas and spices.", timerMinutes: 18 }],
    nutrition: { calories: 390, protein: 36, carbs: 12, fat: 22 }
  },
  {
    name: "Fish Biryani",
    category: "non-veg",
    timeMinutes: 55,
    difficulty: "hard",
    allergens: ["fish"],
    ingredients: [
      { name: "Fish", quantity: 500, unit: "g", aisle: "Seafood" },
      { name: "Basmati rice", quantity: 300, unit: "g", aisle: "Grains" }
    ],
    steps: [{ text: "Cook rice and fish masala.", timerMinutes: 30 }, { text: "Layer and steam.", timerMinutes: 15 }],
    nutrition: { calories: 440, protein: 34, carbs: 60, fat: 9 }
  }
];

const breakfastRecipes = new Set([
  "Poha",
  "Curd Rice",
  "Masala Dosa",
  "Idli Sambar",
  "Aloo Paratha"
]);

await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/mealprep");
await Recipe.updateMany({ owner: null }, { $set: { owner: null } });
for (const recipe of recipes) {
  await Recipe.updateOne(
    { name: recipe.name, owner: null },
    { $set: { ...recipe, mealType: breakfastRecipes.has(recipe.name) ? "breakfast" : "any", owner: null } },
    { upsert: true }
  );
}
console.log(`Seeded ${recipes.length} starter recipes`);
await mongoose.disconnect();
