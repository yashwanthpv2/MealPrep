import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const API_URL = "http://127.0.0.1:5050";

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
}

async function api(path, options = {}) {
  const token = localStorage.getItem("mealprep_token");
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });
  if (!response.ok) {
    let message = "Something went wrong";
    try {
      message = (await response.json()).message || message;
    } catch {}
    throw new Error(message);
  }
  if (response.status === 204) return null;
  return response.json();
}

function App() {
  const [page, setPage] = useState("home");
  const [recipes, setRecipes] = useState([]);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("mealprep_token"));
  const [query, setQuery] = useState("");
  const [authError, setAuthError] = useState("");
  const [notice, setNotice] = useState("");
  const [dark, setDark] = useState(localStorage.getItem("mealprep_dark") === "true");
  const [language, setLanguage] = useState(localStorage.getItem("mealprep_language") || "en");
  const [portions, setPortions] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mealprep_portions")) || { adults: 2, kids: 0, seniors: 0 }; }
    catch { return { adults: 2, kids: 0, seniors: 0 }; }
  });
  const [avoid, setAvoid] = useState(() => JSON.parse(localStorage.getItem("mealprep_avoid") || "[]"));
  const [fridge, setFridge] = useState(() => JSON.parse(localStorage.getItem("mealprep_fridge") || "[]"));
  const [fridgeInput, setFridgeInput] = useState("");
  const [plan, setPlan] = useState(() => JSON.parse(localStorage.getItem("mealprep_plan") || "{}"));
  const [favorites, setFavorites] = useState(() => JSON.parse(localStorage.getItem("mealprep_favorites") || "[]"));
  const [cooking, setCooking] = useState(null);
  const [step, setStep] = useState(0);
  const [timer, setTimer] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    async function loadRecipes() {
      let allRecipes = [];
      try {
        const data = await api("/api/recipes");
        allRecipes = data.recipes;
        if (localStorage.getItem("mealprep_token")) {
          const mine = await api("/api/recipes/mine");
          allRecipes = [...allRecipes, ...mine.recipes];
        }
      } catch {
        setNotice("Could not load recipes");
      }
      const localRecipes = JSON.parse(localStorage.getItem("mealprep_local_recipes") || "[]");
      setRecipes([...allRecipes, ...localRecipes]);
    }
    loadRecipes();
  }, [token]);

  useEffect(() => {
    if (!recipes.length) return;
    setPlan((current) => {
      const breakfastOptions = recipes.filter((recipe) => recipe.mealType === "breakfast");
      if (!breakfastOptions.length) return current;

      let updated = false;
      const next = { ...current };
      Object.entries(current).forEach(([day, meals], index) => {
        if (Array.isArray(meals) && meals.length === 2) {
          next[day] = [breakfastOptions[index % breakfastOptions.length], ...meals];
          updated = true;
        }
      });
      return updated ? next : current;
    });
  }, [recipes]);

  useEffect(() => {
    if (!token) return;
    api("/api/auth/me").then((data) => setUser(data.user)).catch(() => {
      localStorage.removeItem("mealprep_token");
      setToken(null);
    });
  }, [token]);

  function logout() {
    localStorage.removeItem("mealprep_token");
    setToken(null);
    setUser(null);
    setPage("home");
  }

  async function authenticate(event) {
    event.preventDefault();
    setAuthError("");
    const form = new FormData(event.currentTarget);
    const mode = event.nativeEvent.submitter?.value;
    const payload = {
      name: form.get("name"),
      email: form.get("email"),
      password: form.get("password")
    };
    try {
      const data = await api(`/api/auth/${mode === "register" ? "register" : "login"}`, {
        method: "POST",
        body: JSON.stringify(payload)
      });
      localStorage.setItem("mealprep_token", data.token);
      setToken(data.token);
      setUser(data.user);
      setPage("home");
    } catch (error) {
      setAuthError(error.message);
    }
  }

  async function saveRecipe(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const ingredients = String(form.get("ingredients"))
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [name, quantity, unit = "pcs", aisle = "Other"] = line.split(",").map((value) => value.trim());
        return { name, quantity: Number(quantity), unit, aisle };
      });
    const steps = String(form.get("steps"))
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const match = line.match(/^(.*)\|\s*(\d+)$/);
        return match ? { text: match[1].trim(), timerMinutes: Number(match[2]) } : { text: line, timerMinutes: 0 };
      });
    if (!ingredients.length || ingredients.some((item) => !item.name || !Number.isFinite(item.quantity) || item.quantity <= 0)) {
      setNotice("Add ingredients as: name, quantity, unit, aisle");
      return;
    }
    if (!steps.length) {
      setNotice("Add at least one cooking step");
      return;
    }

    const recipe = {
      name: String(form.get("name")).trim(),
      category: form.get("category"),
      mealType: form.get("mealType"),
      timeMinutes: Number(form.get("time")),
      ingredients,
      steps,
      allergens: [],
      nutrition: { calories: 0, protein: 0, carbs: 0, fat: 0 },
      airFryer: false
    };
    try {
      if (user) {
        await api("/api/recipes", { method: "POST", body: JSON.stringify(recipe) });
        const [publicData, mine] = await Promise.all([api("/api/recipes"), api("/api/recipes/mine")]);
        const localRecipes = JSON.parse(localStorage.getItem("mealprep_local_recipes") || "[]");
        setRecipes([...publicData.recipes, ...mine.recipes, ...localRecipes]);
        setNotice("Recipe saved to your account");
      } else {
        const localRecipe = { ...recipe, _id: `local-${crypto.randomUUID()}`, localOnly: true };
        const localRecipes = JSON.parse(localStorage.getItem("mealprep_local_recipes") || "[]");
        const updatedLocalRecipes = [...localRecipes, localRecipe];
        localStorage.setItem("mealprep_local_recipes", JSON.stringify(updatedLocalRecipes));
        setRecipes((current) => [...current, localRecipe]);
        setNotice("Recipe saved on this device. Sign in to save recipes to your account.");
      }
      formElement.reset();
    } catch (error) {
      setNotice(error.message);
    }
  }

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("mealprep_dark", String(dark));
  }, [dark]);

  useEffect(() => localStorage.setItem("mealprep_language", language), [language]);
  useEffect(() => localStorage.setItem("mealprep_portions", JSON.stringify(portions)), [portions]);
  useEffect(() => localStorage.setItem("mealprep_avoid", JSON.stringify(avoid)), [avoid]);
  useEffect(() => localStorage.setItem("mealprep_fridge", JSON.stringify(fridge)), [fridge]);
  useEffect(() => localStorage.setItem("mealprep_plan", JSON.stringify(plan)), [plan]);
  useEffect(() => localStorage.setItem("mealprep_favorites", JSON.stringify(favorites)), [favorites]);

  useEffect(() => {
    if (!token) return;
    api("/api/user/state", {
      method: "PATCH",
      body: JSON.stringify({ preferences: { ...portions, language, avoid }, weeklyPlan: plan, fridge, shoppingList: [] })
    }).catch(() => {});
  }, [portions, language, avoid, plan, fridge, token]);

  useEffect(() => {
    if (!timerRunning || timer <= 0) return;
    const id = window.setInterval(() => {
      setTimer((value) => {
        if (value <= 1) {
          setTimerRunning(false);
          window.clearInterval(id);
          window.speechSynthesis?.cancel();
          if ("speechSynthesis" in window) window.speechSynthesis.speak(new SpeechSynthesisUtterance("Timer complete"));
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const labels = {
    en: { home: "Home", recipes: "Recipes", planner: "Planner", fridge: "Fridge", shopping: "Shopping", login: "Login", add: "Add Recipe" },
    hi: { home: "मुखपृष्ठ", recipes: "व्यंजन", planner: "योजना", fridge: "फ़्रिज", shopping: "खरीदारी", login: "लॉगिन", add: "व्यंजन जोड़ें" },
    kn: { home: "ಮುಖಪುಟ", recipes: "ಪಾಕವಿಧಾನ", planner: "ಯೋಜನೆ", fridge: "ಫ್ರಿಜ್", shopping: "ಖರೀದಿ", login: "ಲಾಗಿನ್", add: "ಪಾಕವಿಧಾನ ಸೇರಿಸಿ" }
  };
  const t = labels[language];

  function toggleAvoid(value) {
    setAvoid((items) => items.includes(value) ? items.filter((item) => item !== value) : [...items, value]);
  }

  function toggleFavorite(id) {
    setFavorites((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id]);
  }

  function addFridgeItem(event) {
    event.preventDefault();
    const value = fridgeInput.trim();
    if (!value) return;
    setFridge((items) => items.some((item) => item.toLowerCase() === value.toLowerCase()) ? items : [...items, value]);
    setFridgeInput("");
  }

  function generatePlan() {
    const filtered = recipes.filter((recipe) => !avoid.some((item) => recipe.allergens?.includes(item)));
    if (!filtered.length) return;
    const breakfasts = filtered.filter((recipe) => recipe.mealType === "breakfast");
    const veg = filtered.filter((recipe) => recipe.category === "veg");
    const nonVeg = filtered.filter((recipe) => recipe.category === "non-veg");
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    const next = {};
    days.forEach((day, index) => {
      next[day] = [
        breakfasts[index % Math.max(breakfasts.length, 1)] || veg[index % Math.max(veg.length, 1)] || filtered[index % filtered.length],
        (veg[index % Math.max(veg.length, 1)] || filtered[index % filtered.length]),
        ((nonVeg[index % Math.max(nonVeg.length, 1)] || filtered[(index + 2) % filtered.length]))
      ];
    });
    setPlan(next);
    setNotice("Your 7-day plan is ready");
  }

  function swapMeal(day, mealIndex) {
    const currentMeal = plan[day]?.[mealIndex];
    if (!currentMeal) return;
    const alternatives = recipes.filter((recipe) => {
      if (recipe._id === currentMeal._id || avoid.some((item) => recipe.allergens?.includes(item))) return false;
      if (mealIndex === 0 && recipe.mealType === "breakfast") return true;
      return recipe.category === currentMeal.category && (mealIndex !== 0 || recipe.mealType === "breakfast");
    });
    if (!alternatives.length) return;
    setPlan((current) => ({
      ...current,
      [day]: current[day].map((recipe, index) => index === mealIndex ? alternatives[Math.floor(Math.random() * alternatives.length)] : recipe)
    }));
  }

  function scaleQuantity(quantity, unit) {
    const people = portions.adults + portions.kids * 0.6 + portions.seniors * 0.7;
    const scaled = quantity * (people / 2);
    return `${Number.isInteger(scaled) ? scaled : scaled.toFixed(1)} ${unit}`;
  }

  function startCooking(recipe) {
    setCooking(recipe);
    setStep(-1);
    setTimer(0);
    setTimerRunning(false);
  }

  function speak(text) {
    if (!("speechSynthesis" in window)) {
      setNotice("Voice cooking is not supported by this browser");
      return;
    }
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  }

  function nextCookingStep() {
    if (!cooking) return;
    if (step === -1) {
      const ingredients = cooking.ingredients.map((item) => `${scaleQuantity(item.quantity, item.unit)} ${item.name}`).join(", ");
      speak(`Ingredients. ${ingredients}`);
      setStep(0);
      return;
    }
    if (step >= cooking.steps.length) return;
    const current = cooking.steps[step];
    speak(current.text);
    if (current.timerMinutes) {
      setTimer(current.timerMinutes * 60);
      setTimerRunning(true);
    }
    setStep((value) => value + 1);
  }

  const shoppingItems = useMemo(() => {
    const merged = new Map();
    Object.values(plan).flat().forEach((recipe) => {
      if (!recipe?.ingredients) return;
      recipe.ingredients.forEach((item) => {
        const key = `${item.name.toLowerCase()}-${item.unit.toLowerCase()}`;
        const current = merged.get(key) || { name: item.name, unit: item.unit, aisle: item.aisle || "Other", quantity: 0 };
        const people = portions.adults + portions.kids * 0.6 + portions.seniors * 0.7;
        current.quantity += item.quantity * (people / 2);
        merged.set(key, current);
      });
    });
    return [...merged.values()].filter((item) => !fridge.some((fridgeItem) => fridgeItem.toLowerCase() === item.name.toLowerCase()));
  }, [plan, portions, fridge]);

  const visibleRecipes = recipes.filter((recipe) => {
    const matchesQuery = `${recipe.name} ${recipe.description || ""}`.toLowerCase().includes(query.toLowerCase());
    const matchesAvoid = !avoid.some((item) => recipe.allergens?.includes(item));
    const matchesFridge = !fridge.length || fridge.some((item) => recipe.ingredients?.some((ingredient) => ingredient.name.toLowerCase().includes(item.toLowerCase())));
    return matchesQuery && matchesAvoid && (page !== "fridge" || matchesFridge);
  });

  return (
    <div className="app-shell">
      <header>
        <button className="brand" onClick={() => setPage("home")}>MealPrep <span>Smart Food</span></button>
        <nav>
          <button onClick={() => setPage("home")}>{t.home}</button>
          <button onClick={() => setPage("recipes")}>{t.recipes}</button>
          <button onClick={() => setPage("planner")}>{t.planner}</button>
          <button onClick={() => setPage("fridge")}>{t.fridge}</button>
          <button onClick={() => setPage("shopping")}>{t.shopping}</button>
          <button onClick={() => setPage("add")}>{t.add}</button>
          <button className="icon-button" aria-label="Toggle dark mode" onClick={() => setDark((value) => !value)}>{dark ? "☀" : "◐"}</button>
          <select className="language" aria-label="Language" value={language} onChange={(event) => setLanguage(event.target.value)}>
            <option value="en">EN</option><option value="hi">हि</option><option value="kn">ಕನ್ನಡ</option>
          </select>
          {user ? <button onClick={logout}>Logout</button> : <button className="primary" onClick={() => setPage("login")}>{t.login}</button>}
        </nav>
      </header>

      {notice && <div className="notice">{notice}<button onClick={() => setNotice("")}>x</button></div>}

      {page === "home" && (
        <main>
          <section className="hero">
            <div>
              <p className="eyebrow">Everyday cooking, simplified</p>
              <h1>Precision meal preparation made simple.</h1>
              <p>Plan your week, scale every serving and carry a voice-guided recipe into the kitchen.</p>
              <div className="hero-actions">
                <button className="primary" onClick={() => setPage("recipes")}>Explore recipes</button>
                <button className="secondary" onClick={() => setPage("add")}>Add your own recipe</button>
              </div>
            </div>
            <div className="hero-card">
              <strong>{recipes.length}</strong>
              <span>recipes ready</span>
            </div>
          </section>
          <section className="category-grid">
            {[
              ["veg", "Veg", "Fresh, plant-forward family meals"],
              ["non-veg", "Non-Veg", "Chicken, fish and mutton favorites"]
            ].map(([category, title, text]) => (
              <button key={category} className={`category ${category}`} onClick={() => { setQuery(""); setPage("recipes"); }}>
                <span>{title}</span><small>{text}</small>
              </button>
            ))}
          </section>
          {user && <p className="welcome">Welcome back, {user.name}</p>}
        </main>
      )}

      {page === "recipes" && (
        <main>
          <div className="page-heading">
            <div><p className="eyebrow">Recipe collection</p><h1>Cook for your family</h1></div>
            <input aria-label="Search recipes" placeholder="Search recipes..." value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
          <div className="controls">
            <div className="portion-controls">
              {["adults", "kids", "seniors"].map((key) => (
                <label key={key}>{key}
                  <input type="number" min="0" max="20" value={portions[key]} onChange={(event) => setPortions((value) => ({ ...value, [key]: Number(event.target.value) }))} />
                </label>
              ))}
            </div>
            <div className="avoid-controls">
              {["dairy", "eggs", "gluten", "nuts", "fish", "shellfish"].map((item) => (
                <button key={item} className={avoid.includes(item) ? "active" : ""} onClick={() => toggleAvoid(item)}>Avoid {item}</button>
              ))}
            </div>
          </div>
          <section className="recipe-columns">
            {["veg", "non-veg"].map((category) => (
              <div key={category}>
                <h2>{category === "veg" ? "Veg" : "Non-Veg"} <span>{visibleRecipes.filter((recipe) => recipe.category === category).length}</span></h2>
                <div className="recipe-list">
                  {visibleRecipes.filter((recipe) => recipe.category === category).map((recipe) => (
                    <article className="recipe-card" key={recipe._id}>
                      <div className="recipe-top">
                        <span className={`dot ${category}`} />
                        <span>{recipe.timeMinutes} min</span>
                        {recipe.airFryer && <b>Air Fryer</b>}
                        <button className={favorites.includes(recipe._id) ? "favorite active" : "favorite"} aria-label="Favorite recipe" onClick={() => toggleFavorite(recipe._id)}>♥</button>
                      </div>
                      <h3>{recipe.name}</h3>
                      {(recipe.localOnly || recipe.owner) && <span className="personal-recipe-badge">My recipe</span>}
                      <p>{recipe.nutrition?.calories || 0} kcal · {recipe.nutrition?.protein || 0}g protein</p>
                      <details>
                        <summary>View recipe</summary>
                        <h4>Ingredients</h4>
                        <ul>{recipe.ingredients?.map((item, index) => <li key={index}>{item.quantity} {item.unit} {item.name}</li>)}</ul>
                        <h4>Steps</h4>
                        <ol>{recipe.steps?.map((step, index) => <li key={index}>{step.text}{step.timerMinutes ? ` (${step.timerMinutes} min)` : ""}</li>)}</ol>
                        <button className="primary cooking-button" onClick={() => startCooking(recipe)}>Voice cook</button>
                      </details>
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </section>
        </main>
      )}

      {page === "planner" && (
        <main>
          <div className="page-heading">
            <div><p className="eyebrow">Smart weekly plan</p><h1>Seven days planned</h1></div>
            <button className="primary" onClick={generatePlan}>Generate plan</button>
          </div>
          <div className="plan-grid">
            {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day) => (
              <article className="plan-day" key={day}>
                <h3>{day}</h3>
                {(plan[day] || []).map((recipe, index) => (
                  <div className="plan-meal" key={`${day}-${index}`}>
                    <span>{["Breakfast", "Lunch", "Dinner"][index] || "Meal"}</span>
                    <strong>{recipe.name}</strong>
                    <button onClick={() => swapMeal(day, index)}>Swap</button>
                  </div>
                ))}
                {!plan[day] && <p>Generate a plan to add meals.</p>}
              </article>
            ))}
          </div>
        </main>
      )}

      {page === "fridge" && (
        <main>
          <div className="page-heading">
            <div><p className="eyebrow">What is in your fridge?</p><h1>Find matching recipes</h1></div>
          </div>
          <form className="fridge-form" onSubmit={addFridgeItem}>
            <input value={fridgeInput} onChange={(event) => setFridgeInput(event.target.value)} placeholder="Example: Tomato" />
            <button className="primary" type="submit">Add ingredient</button>
          </form>
          <div className="fridge-items">
            {fridge.map((item) => <button key={item} onClick={() => setFridge((values) => values.filter((value) => value !== item))}>{item} ×</button>)}
          </div>
          <div className="fridge-results">
            {visibleRecipes.slice(0, 12).map((recipe) => {
              const available = recipe.ingredients?.filter((item) => fridge.some((value) => item.name.toLowerCase().includes(value.toLowerCase()))).length || 0;
              const missing = (recipe.ingredients?.length || 0) - available;
              return <article key={recipe._id}><span className={`dot ${recipe.category}`} /><h3>{recipe.name}</h3><p>{available} ingredients available · {missing} missing</p></article>;
            })}
          </div>
        </main>
      )}

      {page === "shopping" && (
        <main>
          <div className="page-heading">
            <div><p className="eyebrow">Weekly shopping list</p><h1>Grouped by aisle</h1></div>
            <button className="primary" onClick={() => {
              const text = shoppingItems.map((item) => `${item.name}: ${item.quantity.toFixed(1)} ${item.unit}`).join("\n");
              if (navigator.share) navigator.share({ title: "MealPrep shopping list", text });
              else navigator.clipboard?.writeText(text);
              setNotice("Shopping list copied or ready to share");
            }}>Share / copy</button>
          </div>
          {!shoppingItems.length && <p>Add meals in the Planner to build a shopping list.</p>}
          {["Vegetables", "Grains", "Pantry", "Dairy", "Meat", "Seafood", "Other"].map((aisle) => {
            const items = shoppingItems.filter((item) => item.aisle === aisle);
            if (!items.length) return null;
            return <section className="shopping-aisle" key={aisle}><h2>{aisle}</h2>{items.map((item) => <label key={`${item.name}-${item.unit}`}><input type="checkbox" /> <span>{item.name}</span><b>{item.quantity.toFixed(1)} {item.unit}</b></label>)}</section>;
          })}
        </main>
      )}

      {cooking && (
        <aside className="cooking-panel">
          <button className="close" onClick={() => { setCooking(null); window.speechSynthesis?.cancel(); }}>×</button>
          <p className="eyebrow">Voice cooking</p>
          <h2>{cooking.name}</h2>
          {step === -1 && <p>Ingredients will be read first: {cooking.ingredients.map((item) => `${scaleQuantity(item.quantity, item.unit)} ${item.name}`).join(", ")}.</p>}
          {step >= 0 && cooking.steps[step] && <p>{step + 1}. {cooking.steps[step].text}</p>}
          {step >= cooking.steps.length && <p>All steps complete. Enjoy your meal!</p>}
          {timer > 0 && <div className="timer">{String(Math.floor(timer / 60)).padStart(2, "0")}:{String(timer % 60).padStart(2, "0")}</div>}
          <div className="cooking-actions">
            <button onClick={() => setStep((value) => Math.max(-1, value - 1))}>Back</button>
            <button className="primary" onClick={nextCookingStep}>{step === -1 ? "Read ingredients" : "Next"}</button>
            <button onClick={() => cooking && speak(step === -1 ? cooking.ingredients.map((item) => `${scaleQuantity(item.quantity, item.unit)} ${item.name}`).join(", ") : cooking.steps[Math.max(0, step - 1)]?.text || "")}>Repeat</button>
          </div>
        </aside>
      )}

      {page === "login" && (
        <main className="auth-page">
          <form className="auth-card" onSubmit={authenticate}>
            <p className="eyebrow">Your MealPrep account</p>
            <h1>Welcome</h1>
            {authError && <p className="error">{authError}</p>}
            <label>Name <small>Only for registration</small><input name="name" placeholder="Alex Kumar" /></label>
            <label>Email<input name="email" type="email" required placeholder="you@example.com" /></label>
            <label>Password<input name="password" type="password" required minLength="8" placeholder="8+ characters" /></label>
            <div className="auth-actions">
              <button className="primary" value="login" name="mode">Log in</button>
              <button value="register" name="mode">Join</button>
            </div>
          </form>
        </main>
      )}

      {page === "add" && (
        <main className="add-page">
          <form className="auth-card wide" onSubmit={saveRecipe}>
            <p className="eyebrow">Personal recipe</p>
            <h1>Add your recipe</h1>
            <p className="form-description">
              {user
                ? "Your recipe will be saved to your account."
                : "Recipes are saved on this device. Sign in to save them to your account."}
            </p>
            <div className="form-grid">
              <label>Name<input name="name" required /></label>
              <label>Category<select name="category"><option value="veg">Veg</option><option value="non-veg">Non-Veg</option></select></label>
              <label>Meal<select name="mealType"><option value="any">Any meal</option><option value="breakfast">Breakfast</option><option value="lunch">Lunch</option><option value="dinner">Dinner</option><option value="snack">Snack</option></select></label>
              <label>Time (minutes)<input name="time" type="number" min="1" placeholder="Time in minutes" required /></label>
            </div>
            <label>Ingredients <small>One per line: name, quantity, unit, aisle</small><textarea name="ingredients" rows="5" placeholder={"Onion, 2, pcs, Vegetables\nRice, 200, g, Grains"} required /></label>
            <label>Steps <small>One step per line. Add | minutes for a timer.</small><textarea name="steps" rows="5" placeholder={"Wash the rice.\nBoil the rice | 15"} required /></label>
            <button className="primary save-recipe-button" type="submit">Save recipe</button>
          </form>
        </main>
      )}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
