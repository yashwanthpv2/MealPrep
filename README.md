# MealPrep Smart Food

Full-stack meal planning application with an Express/MongoDB API and React frontend.

## Run

Terminal 1:

```bash
cd backend
npm install
npm run seed
npm start
```

Terminal 2:

```bash
cd frontend
npm install
npm run dev
```

Open `http://127.0.0.1:5173`.

The API runs at `http://127.0.0.1:5050` and expects MongoDB at `mongodb://127.0.0.1:27017/mealprep`.

## Backend

- JWT registration and login
- Bcrypt password hashing
- Protected saved user state and personal recipes
- Veg and non-veg recipe collections
- Favorites and shopping-list state
- Ingredient-scaled shopping-list generation
- MongoDB models for users and recipes

## Frontend features

- Veg and non-veg recipe columns
- Adult, kid and senior serving scales
- 7-day meal planner with swap actions
- Fridge ingredient search
- Grouped, merged shopping list
- Allergen avoidance filters
- Favorites
- Voice cooking with ingredient and step narration
- Timers, dark mode and Hindi/Kannada controls
- Installable PWA manifest and offline service worker
