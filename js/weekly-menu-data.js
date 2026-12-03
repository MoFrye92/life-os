/* MO OS / Weekly Menu v2.2 — Edit only this file for each week.
 * PUBLIC: These meals and recipes are shareable. Do not include private routines.
 * days: Sunday (0), Monday (1), Tuesday (2), Wednesday (3), Thursday (4), Friday (5), Saturday (6).
 * Breakfast + lunch: designed for meal prep. Leftovers are an unlisted lunch backup.
 * Photos are bundled locally in images/meals so every meal has an image.
 */
window.MO_WEEKLY_MENU = {
  "weekLabel": "STARTER MENU · PREP-AHEAD WEEK",
  "note": "Breakfast and lunch are prepared ahead for easy grab-and-go. Office mornings stay simple. Lunch leftovers are an unlisted backup.",
  "days": [
    {
      "breakfast": "waffles",
      "lunch": "chicken-caesar-salad",
      "dinner": "order-out"
    },
    {
      "breakfast": "egg-sandwich",
      "lunch": "chicken-salad-wrap",
      "dinner": "chili"
    },
    {
      "breakfast": "breakfast-burrito",
      "lunch": "chickpea-salad",
      "dinner": "pizza"
    },
    {
      "breakfast": "yogurt-bowl",
      "lunch": "chicken-caesar-salad",
      "dinner": "spaghetti"
    },
    {
      "breakfast": "egg-sandwich",
      "lunch": "chicken-salad-wrap",
      "dinner": "sheet-pan-chicken"
    },
    {
      "breakfast": "breakfast-burrito",
      "lunch": "veggie-hummus-wrap",
      "dinner": "chicken-rice-dinner"
    },
    {
      "breakfast": "full-breakfast",
      "lunch": "chickpea-salad",
      "dinner": "leftovers"
    }
  ],
  "recipes": {
    "egg-sandwich": {
      "name": "Egg & Cheese Sandwich",
      "category": "breakfast",
      "emoji": "🥪",
      "minutes": 10,
      "servings": "1",
      "image": "../images/meals/egg-sandwich.webp",
      "description": "Prep a few ahead and heat one when you need it.",
      "ingredients": [
        "1 egg",
        "1 slice cheese",
        "1 English muffin or 2 slices bread",
        "Butter or cooking oil",
        "Cooked bacon (optional)"
      ],
      "steps": [
        "Toast the bread or English muffin.",
        "Cook the egg in a lightly buttered skillet to your liking.",
        "Add cheese, sandwich the egg between the bread, and serve."
      ],
      "easy": "Make and refrigerate for 3–4 days, or freeze individual sandwiches and reheat."
    },
    "breakfast-burrito": {
      "name": "Breakfast Burrito",
      "category": "breakfast",
      "emoji": "🌯",
      "minutes": 15,
      "servings": "1",
      "image": "../images/meals/breakfast-burrito.webp",
      "description": "Batch-prep and freeze; reheat for a quick weekday breakfast.",
      "ingredients": [
        "2 eggs",
        "1 large tortilla",
        "¼ cup shredded cheese",
        "Cooked sausage or bacon (optional)",
        "Salt and pepper",
        "Butter or cooking oil"
      ],
      "steps": [
        "Cook any meat first if using it.",
        "Scramble the eggs in a lightly greased skillet.",
        "Warm the tortilla until flexible.",
        "Add eggs, cheese, and cooked meat, then roll up.",
        "Toast seam-side down in a skillet until golden."
      ],
      "easy": "Freeze individually. Reheat until hot throughout."
    },
    "waffles": {
      "name": "Waffles & Fruit",
      "category": "breakfast",
      "emoji": "🧇",
      "minutes": 5,
      "servings": "1",
      "image": "../images/meals/waffles.webp",
      "description": "A five-minute breakfast for low-energy mornings.",
      "ingredients": [
        "2 frozen waffles",
        "Butter or syrup",
        "Berries or another fruit you enjoy (optional)"
      ],
      "steps": [
        "Toast the waffles according to the package.",
        "Add butter or syrup and fruit if you want."
      ],
      "easy": "Just toast and eat."
    },
    "full-breakfast": {
      "name": "Full Breakfast Plate",
      "category": "breakfast",
      "emoji": "🍳",
      "minutes": 30,
      "servings": "1",
      "image": "../images/meals/full-breakfast.webp",
      "description": "For the mornings when you have more time.",
      "ingredients": [
        "2 eggs",
        "1 medium potato",
        "2 slices bacon or 2 sausage links",
        "2 slices bread",
        "Cooking oil or butter",
        "Salt, pepper, paprika"
      ],
      "steps": [
        "Dice and season the potato. Pan-cook until tender, about 15–20 minutes.",
        "Cook bacon or sausage thoroughly.",
        "Prepare eggs your way.",
        "Toast bread and serve together."
      ],
      "easy": "Eggs and toast are still a full breakfast win."
    },
    "yogurt-bowl": {
      "name": "Yogurt & Berry Bowl",
      "category": "breakfast",
      "emoji": "🫐",
      "minutes": 5,
      "servings": "1",
      "image": "../images/meals/yogurt-bowl.webp",
      "description": "Assemble individual cups ahead for office mornings; keep granola separate.",
      "ingredients": [
        "1 cup yogurt",
        "½ cup berries",
        "¼ cup granola or cereal",
        "Drizzle of honey (optional)"
      ],
      "steps": [
        "Spoon yogurt into a bowl.",
        "Add berries and granola.",
        "Drizzle with honey if you like."
      ],
      "easy": "Pack yogurt and berries in a lidded cup; add granola when eating."
    },
    "chicken-salad-wrap": {
      "name": "Chicken Ranch Wrap",
      "category": "lunch",
      "emoji": "🥙",
      "minutes": 10,
      "servings": "2",
      "image": "../images/meals/chicken-salad-wrap.webp",
      "description": "A packed wrap with precooked chicken, lettuce and ranch.",
      "ingredients": [
        "2 large tortillas",
        "1 cup cooked and cooled chicken, shredded or diced",
        "2 handfuls lettuce",
        "1 small tomato, diced",
        "¼ cup shredded cheddar (optional)",
        "2 tablespoons ranch dressing"
      ],
      "steps": [
        "Use thoroughly cooked and cooled chicken.",
        "Layer lettuce, chicken, tomato and cheese on each tortilla.",
        "Add a small amount of ranch, roll tightly and pack chilled."
      ],
      "easy": "Prep chicken separately; roll each wrap the night before so it stays crisp."
    },
    "chili": {
      "name": "Slow Cooker Chili",
      "category": "dinner",
      "emoji": "🥣",
      "minutes": 260,
      "servings": "4–6",
      "image": "../images/meals/chili.webp",
      "description": "Monday soup/chili night. Make enough for leftovers.",
      "ingredients": [
        "1 lb ground beef (or ground chicken if preferred)",
        "1 small onion, diced",
        "1 can kidney beans, drained",
        "1 can black beans, drained",
        "1 large can crushed tomatoes",
        "2 tablespoons chili seasoning",
        "½ cup water or broth"
      ],
      "steps": [
        "Brown the ground meat in a skillet and drain excess fat.",
        "Add meat, onion, beans, tomatoes, seasoning, and water to the slow cooker.",
        "Cook on LOW about 4–6 hours or HIGH about 2–3 hours, until everything is cooked through and flavors blend.",
        "Taste, adjust seasoning, and serve."
      ],
      "easy": "Use canned chili with your preferred toppings."
    },
    "pizza": {
      "name": "Easy Pizza Night",
      "category": "dinner",
      "emoji": "🍕",
      "minutes": 20,
      "servings": "2–3",
      "image": "../images/meals/pizza.webp",
      "description": "Tuesday pizza without a lot of work.",
      "ingredients": [
        "1 frozen pizza or ready-made pizza crust",
        "Sauce and toppings if using a blank crust"
      ],
      "steps": [
        "Preheat oven according to the pizza package.",
        "Add toppings if using a plain crust.",
        "Bake until cooked through, following the package instructions.",
        "Cool slightly before cutting."
      ],
      "easy": "Frozen or delivered pizza counts."
    },
    "spaghetti": {
      "name": "Spaghetti Night",
      "category": "dinner",
      "emoji": "🍝",
      "minutes": 30,
      "servings": "4",
      "image": "../images/meals/spaghetti.webp",
      "description": "A familiar weeknight dinner.",
      "ingredients": [
        "12 oz spaghetti",
        "1 jar pasta sauce",
        "1 lb ground beef or chicken (optional)",
        "1 teaspoon Italian seasoning",
        "Parmesan (optional)"
      ],
      "steps": [
        "Boil salted water and cook spaghetti according to the package.",
        "Brown ground meat if using it, cooking thoroughly.",
        "Warm sauce and seasoning, then combine with meat.",
        "Toss with drained pasta and serve."
      ],
      "easy": "Pasta, jarred sauce, and grated cheese."
    },
    "sheet-pan-chicken": {
      "name": "Sheet-Pan Chicken & Veg",
      "category": "dinner",
      "emoji": "🍗",
      "minutes": 40,
      "servings": "3–4",
      "image": "../images/meals/sheet-pan-chicken.webp",
      "description": "One tray, less cleanup.",
      "ingredients": [
        "1½ lb boneless chicken pieces",
        "3 cups chopped vegetables",
        "2 tablespoons olive oil",
        "Garlic powder, paprika, salt and pepper"
      ],
      "steps": [
        "Preheat oven to 425°F.",
        "Cut chicken into even pieces and chop vegetables.",
        "Toss with oil and seasonings on a lined sheet pan.",
        "Roast until chicken reaches 165°F and vegetables are tender, about 20–30 minutes depending on thickness."
      ],
      "easy": "Use pre-cut vegetables and pre-seasoned chicken."
    },
    "chicken-rice-dinner": {
      "name": "Chicken Rice Bowls",
      "category": "dinner",
      "emoji": "🍛",
      "minutes": 30,
      "servings": "4",
      "image": "../images/meals/chicken-rice-dinner.webp",
      "description": "Friday rice-bowl night; customize toppings.",
      "ingredients": [
        "1½ lb boneless chicken",
        "2 cups dry rice",
        "4 cups chopped vegetables",
        "Oil, seasonings, or sauce of choice"
      ],
      "steps": [
        "Cook rice according to the package.",
        "Season and cook chicken thoroughly to 165°F.",
        "Cook or roast vegetables until tender.",
        "Build bowls and finish with your favorite sauce."
      ],
      "easy": "Microwave rice + precooked chicken + frozen vegetables."
    },
    "leftovers": {
      "name": "Leftovers / Ready Meal",
      "category": "dinner",
      "emoji": "🥡",
      "minutes": 10,
      "servings": "Varies",
      "image": "../images/meals/leftovers.webp",
      "description": "Planned Saturday dinner: choose from safe refrigerated leftovers.",
      "ingredients": [
        "Prepared leftovers or a ready-to-heat meal"
      ],
      "steps": [
        "Choose a refrigerated leftover or ready meal.",
        "Reheat according to food or package instructions until thoroughly hot."
      ],
      "easy": "A ready meal is the easy version."
    },
    "order-out": {
      "name": "Order Out / Eat Out",
      "category": "dinner",
      "emoji": "🍽️",
      "minutes": 0,
      "servings": "Varies",
      "image": "../images/meals/order-out.webp",
      "description": "Sunday is a no-cook dinner. Pick a favorite.",
      "ingredients": [],
      "steps": [],
      "easy": "Pick a familiar favorite and keep it easy."
    },
    "chicken-caesar-salad": {
      "name": "Chicken Caesar Salad",
      "category": "lunch",
      "emoji": "🥗",
      "minutes": 10,
      "servings": "2",
      "description": "Prepped chicken and greens. Add dressing and croutons at lunch.",
      "ingredients": [
        "2 cups cooked, chilled chicken pieces",
        "4 cups chopped romaine",
        "½ cup croutons",
        "¼ cup grated Parmesan",
        "Caesar dressing to taste"
      ],
      "steps": [
        "Divide romaine and chilled cooked chicken between two meal-prep containers.",
        "Pack Parmesan, croutons and dressing separately.",
        "Combine just before eating."
      ],
      "easy": "Use prewashed romaine and precooked chicken.",
      "image": "../images/meals/chicken-caesar-salad.webp"
    },
    "chickpea-salad": {
      "name": "Mediterranean Chickpea Salad",
      "category": "lunch",
      "emoji": "🥗",
      "minutes": 12,
      "servings": "2–3",
      "description": "A make-ahead cold salad that packs well.",
      "ingredients": [
        "1 can chickpeas, rinsed and drained",
        "1 cucumber, chopped",
        "1 cup cherry tomatoes, halved",
        "¼ red onion, finely diced",
        "¼ cup crumbled feta (optional)",
        "1–2 tablespoons olive oil",
        "1 tablespoon lemon juice",
        "Dried oregano, salt and pepper"
      ],
      "steps": [
        "Combine chickpeas, cucumber, tomatoes, onion and feta.",
        "Whisk oil, lemon juice and seasonings.",
        "Toss together, refrigerate promptly and portion into containers."
      ],
      "easy": "Use a bagged chopped salad mix and a can of rinsed chickpeas.",
      "image": "../images/meals/chickpea-salad.webp"
    },
    "veggie-hummus-wrap": {
      "name": "Veggie & Hummus Wrap",
      "category": "lunch",
      "emoji": "🌯",
      "minutes": 10,
      "servings": "2",
      "description": "Crunchy vegetables in a portable wrap. Prep veggies ahead.",
      "ingredients": [
        "2 tortillas",
        "½ cup hummus",
        "1 cucumber, cut into strips",
        "1 bell pepper, sliced",
        "1 cup baby spinach",
        "¼ red onion, thinly sliced",
        "Feta cheese (optional)"
      ],
      "steps": [
        "Spread hummus over each tortilla.",
        "Add spinach, cucumber, bell pepper and onion.",
        "Roll tightly and pack chilled."
      ],
      "easy": "Pre-cut the vegetables and assemble the wrap in the morning.",
      "image": "../images/meals/veggie-hummus-wrap.webp"
    }
  }
};
