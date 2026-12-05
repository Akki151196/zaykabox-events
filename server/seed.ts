import { pgClient as sheetsClient } from "./pgClient";
import { authStorage } from "./replit_integrations/auth/storage";
import bcrypt from "bcryptjs";
import crypto from "crypto";

export async function seed() {
  const existingCities = await sheetsClient.getAll("Cities");
  if (existingCities.length > 0) return;

  const cityData = [
    { name: "Delhi NCR", slug: "delhi", active: true },
    { name: "Mumbai", slug: "mumbai", active: true },
    { name: "Bangalore", slug: "bangalore", active: true },
    { name: "Hyderabad", slug: "hyderabad", active: true },
    { name: "Chennai", slug: "chennai", active: true },
    { name: "Pune", slug: "pune", active: true },
  ];

  const insertedCities = [];
  for (const c of cityData) {
    const inserted = await sheetsClient.append("Cities", c);
    insertedCities.push(inserted);
  }
  const delhiId = insertedCities.find(c => c.slug === "delhi")!.id;

  const packageData = [
    {
      name: "Royal Wedding Feast",
      description: "A grand vegetarian spread perfect for wedding celebrations with traditional North Indian flavors.",
      image: "/assets/package-wedding.jpg",
      cityId: delhiId,
      serviceType: "zayka-buffet",
      pricePerPerson: 799,
      minGuests: 50,
      maxGuests: 500,
      isVeg: true,
      occasion: ["wedding", "engagement"],
      menuItems: [
        { id: "s1", name: "Paneer Tikka", category: "Starters", isVeg: true },
        { id: "s2", name: "Hara Bhara Kebab", category: "Starters", isVeg: true },
        { id: "m1", name: "Shahi Paneer", category: "Main Course", isVeg: true },
        { id: "m2", name: "Dal Makhani", category: "Main Course", isVeg: true },
        { id: "b1", name: "Butter Naan", category: "Breads & Rice", isVeg: true },
        { id: "b2", name: "Veg Biryani", category: "Breads & Rice", isVeg: true },
        { id: "d1", name: "Gulab Jamun", category: "Desserts", isVeg: true },
        { id: "d2", name: "Rasmalai", category: "Desserts", isVeg: true },
      ],
      addOns: [
        { id: "a1", name: "Live Chaat Counter", pricePerPerson: 99 },
        { id: "a2", name: "Ice Cream Station", pricePerPerson: 79 },
      ],
      serviceFee: 5000,
      deliveryFee: 0,
      active: true,
    },
    {
      name: "Corporate Classic",
      description: "Professional boxed meal service ideal for corporate meetings, seminars, and office events.",
      image: "/assets/package-corporate.jpg",
      cityId: delhiId,
      serviceType: "zayka-box",
      pricePerPerson: 399,
      minGuests: 20,
      maxGuests: 200,
      isVeg: false,
      occasion: ["corporate"],
      menuItems: [
        { id: "s4", name: "Chicken Tikka", category: "Starters", isVeg: false },
        { id: "s5", name: "Veg Spring Rolls", category: "Starters", isVeg: true },
        { id: "m5", name: "Butter Chicken", category: "Main Course", isVeg: false },
        { id: "m6", name: "Paneer Butter Masala", category: "Main Course", isVeg: true },
        { id: "b4", name: "Tandoori Roti", category: "Breads & Rice", isVeg: true },
        { id: "d3", name: "Fruit Custard", category: "Desserts", isVeg: true },
      ],
      addOns: [
        { id: "a4", name: "Extra Starter", pricePerPerson: 59 },
        { id: "a5", name: "Beverages Pack", pricePerPerson: 39 },
      ],
      serviceFee: 0,
      deliveryFee: 1500,
      active: true,
    },
    {
      name: "Birthday Bash Special",
      description: "Fun-filled menu curated for birthday celebrations with crowd-pleasing favorites for all ages.",
      image: "/assets/package-birthday.jpg",
      cityId: delhiId,
      serviceType: "zayka-buffet",
      pricePerPerson: 599,
      minGuests: 25,
      maxGuests: 150,
      isVeg: false,
      occasion: ["birthday", "kitty-party"],
      menuItems: [
        { id: "s6", name: "Chicken Lollipop", category: "Starters", isVeg: false },
        { id: "s7", name: "Paneer Tikka", category: "Starters", isVeg: true },
        { id: "m8", name: "Kadhai Chicken", category: "Main Course", isVeg: false },
        { id: "m9", name: "Paneer Do Pyaza", category: "Main Course", isVeg: true },
        { id: "b6", name: "Garlic Naan", category: "Breads & Rice", isVeg: true },
        { id: "b7", name: "Chicken Biryani", category: "Breads & Rice", isVeg: false },
        { id: "d4", name: "Chocolate Brownie", category: "Desserts", isVeg: true },
      ],
      addOns: [
        { id: "a6", name: "Birthday Cake (2kg)", pricePerPerson: 25 },
        { id: "a7", name: "Mocktail Bar", pricePerPerson: 89 },
      ],
      serviceFee: 3000,
      deliveryFee: 0,
      active: true,
    },
    {
      name: "House Party Platter",
      description: "Casual yet delicious spread for intimate gatherings, house parties, and family get-togethers.",
      image: "/assets/package-party.jpg",
      cityId: delhiId,
      serviceType: "zayka-box",
      pricePerPerson: 449,
      minGuests: 10,
      maxGuests: 50,
      isVeg: true,
      occasion: ["housewarming", "kitty-party", "other"],
      menuItems: [
        { id: "s9", name: "Aloo Tikki", category: "Starters", isVeg: true },
        { id: "s10", name: "Samosa", category: "Starters", isVeg: true },
        { id: "m11", name: "Rajma Masala", category: "Main Course", isVeg: true },
        { id: "m12", name: "Matar Paneer", category: "Main Course", isVeg: true },
        { id: "b8", name: "Butter Naan", category: "Breads & Rice", isVeg: true },
        { id: "d6", name: "Kheer", category: "Desserts", isVeg: true },
      ],
      addOns: [
        { id: "a9", name: "Raita & Papad", pricePerPerson: 29 },
        { id: "a10", name: "Sweet Box", pricePerPerson: 69 },
      ],
      serviceFee: 0,
      deliveryFee: 500,
      active: true,
    },
  ];

  for (const pkg of packageData) {
    await sheetsClient.append("Packages", pkg);
  }

  console.log("Base data seeded successfully");
}

export async function seedMenuCatalogue() {
  const existing = await sheetsClient.getAll("MenuCategories");
  if (existing.length > 0) return;

  const categories = [
    { name: "Welcome Drinks", slug: "welcome-drinks", description: "Refreshing welcome beverages", sortOrder: 1 },
    { name: "Soups", slug: "soups", description: "Warm and comforting soups", sortOrder: 2 },
    { name: "Veg Starters", slug: "veg-starters", description: "Vegetarian appetisers", sortOrder: 3 },
    { name: "Non-Veg Starters", slug: "non-veg-starters", description: "Meat and seafood appetisers", sortOrder: 4 },
    { name: "Chaat", slug: "chaat", description: "Indian street-style chaat", sortOrder: 5 },
    { name: "Main Course Veg", slug: "main-course-veg", description: "Vegetarian main dishes", sortOrder: 6 },
    { name: "Main Course Non-Veg", slug: "main-course-non-veg", description: "Non-vegetarian main dishes", sortOrder: 7 },
    { name: "Dal", slug: "dal", description: "Slow-cooked lentils", sortOrder: 8 },
    { name: "Rice", slug: "rice", description: "Rice preparations", sortOrder: 9 },
    { name: "Biryani", slug: "biryani", description: "Aromatic biryani", sortOrder: 10 },
    { name: "Indian Breads", slug: "indian-breads", description: "Freshly baked breads", sortOrder: 11 },
    { name: "Salads", slug: "salads", description: "Fresh salads and raita", sortOrder: 12 },
    { name: "Desserts", slug: "desserts", description: "Indian sweets and desserts", sortOrder: 13 },
    { name: "Live Counters", slug: "live-counters", description: "Chef-attended live stations", sortOrder: 14 },
    { name: "Add-ons", slug: "add-ons", description: "Celebration extras and services", sortOrder: 15 },
  ];

  const inserted: Record<string, number> = {};
  for (const cat of categories) {
    const row = await sheetsClient.append("MenuCategories", { ...cat, active: true });
    inserted[cat.slug] = row.id;
  }

  const dishes: any[] = [
    ["welcome-drinks", "Masala Lemonade", 49, "veg", "Fresh lime, mint and roasted cumin"],
    ["welcome-drinks", "Rose Falooda", 89, "veg", "Rose syrup, basil seeds and vermicelli"],
    ["welcome-drinks", "Cold Coffee", 79, "veg", "Creamy chilled coffee"],
    ["soups", "Tomato Shorba", 69, "veg", "Slow-roasted tomato soup with herbs"],
    ["soups", "Sweet Corn Soup", 79, "veg", "Sweet corn and vegetable broth"],
    ["soups", "Chicken Clear Soup", 99, "nonveg", "Light chicken broth with pepper"],
    ["veg-starters", "Paneer Tikka", 189, "veg", "Char-grilled cottage cheese with spices"],
    ["veg-starters", "Hara Bhara Kebab", 149, "veg", "Spinach, peas and potato patties"],
    ["veg-starters", "Crispy Corn", 139, "veg", "Golden fried corn with pepper and herbs"],
    ["non-veg-starters", "Chicken Tikka", 229, "nonveg", "Yogurt-marinated tandoori chicken"],
    ["non-veg-starters", "Chicken Lollipop", 249, "nonveg", "Spiced chicken winglets"],
    ["non-veg-starters", "Fish Amritsari", 269, "nonveg", "Gram-flour fried fish with ajwain"],
    ["chaat", "Pani Puri Counter", 799, "veg", "Live pani puri station (per counter)"],
    ["chaat", "Dahi Bhalla", 119, "veg", "Lentil dumplings with yogurt and chutney"],
    ["chaat", "Sev Puri", 109, "veg", "Crisp puris with potato, chutney and sev"],
    ["main-course-veg", "Shahi Paneer", 219, "veg", "Paneer in rich tomato-cashew gravy"],
    ["main-course-veg", "Paneer Butter Masala", 229, "veg", "Creamy tomato butter gravy"],
    ["main-course-veg", "Kadhai Veg", 189, "veg", "Seasonal vegetables with kadhai masala"],
    ["main-course-non-veg", "Butter Chicken", 289, "nonveg", "Tandoori chicken in silky tomato gravy"],
    ["main-course-non-veg", "Kadhai Chicken", 269, "nonveg", "Chicken cooked with peppers and spices"],
    ["main-course-non-veg", "Mutton Rogan Josh", 349, "nonveg", "Kashmiri-style slow-cooked mutton"],
    ["dal", "Dal Makhani", 179, "veg", "Black lentils simmered overnight"],
    ["dal", "Dal Tadka", 149, "veg", "Yellow lentils with ghee tempering"],
    ["rice", "Jeera Rice", 129, "veg", "Basmati rice with cumin"],
    ["rice", "Veg Pulao", 159, "veg", "Fragrant rice with vegetables"],
    ["biryani", "Veg Dum Biryani", 249, "veg", "Layered basmati biryani with vegetables"],
    ["biryani", "Chicken Dum Biryani", 319, "nonveg", "Hyderabadi-style chicken biryani"],
    ["indian-breads", "Butter Naan", 39, "veg", "Tandoori naan brushed with butter"],
    ["indian-breads", "Garlic Naan", 49, "veg", "Naan topped with garlic and coriander"],
    ["indian-breads", "Tandoori Roti", 25, "veg", "Whole-wheat tandoori roti"],
    ["salads", "Green Salad", 59, "veg", "Fresh cucumber, tomato and onion"],
    ["salads", "Boondi Raita", 69, "veg", "Yogurt with crisp gram-flour pearls"],
    ["desserts", "Gulab Jamun", 79, "veg", "Warm milk dumplings in sugar syrup"],
    ["desserts", "Rasmalai", 99, "veg", "Cottage cheese discs in saffron milk"],
    ["desserts", "Chocolate Brownie", 89, "veg", "Fudgy brownie with chocolate sauce"],
    ["live-counters", "Chaat Counter", 1499, "veg", "Chef-attended chaat station (per counter)"],
    ["live-counters", "Dosa Counter", 1799, "veg", "Live dosa station (per counter)"],
    ["live-counters", "Pasta Counter", 1899, "veg", "Live pasta station (per counter)"],
    ["live-counters", "Mocktail Counter", 1599, "veg", "Live mocktail bar (per counter)"],
    ["add-ons", "Celebration Cake 2kg", 1499, "veg", "Custom celebration cake (per cake)"],
    ["add-ons", "Crockery & Cutlery", 39, "veg", "Premium disposable crockery (per guest)"],
    ["add-ons", "Event Decoration", 8999, "veg", "Themed decoration setup (per event)"],
  ];

  const unitForSlug = (slug: string) => {
    if (slug === "live-counters") return "per-counter";
    if (slug === "add-ons") return "fixed";
    if (slug === "indian-breads") return "per-plate";
    return "per-person";
  };

  for (let i = 0; i < dishes.length; i++) {
    const [slug, name, price, dietType, description] = dishes[i];
    await sheetsClient.append("MenuItems", {
      categoryId: inserted[slug],
      name,
      description,
      ingredients: "",
      allergens: dietType === "nonveg" ? "May contain dairy" : "May contain dairy, gluten",
      dietType,
      price,
      pricingUnit: unitForSlug(slug),
      minQuantity: 1,
      recommendedPerGuest: 1,
      imageUrl: "",
      available: true,
      active: true,
      sortOrder: i + 1,
    });
  }
  console.log("Menu catalogue seeded successfully");
}

export async function seedGrowthData() {
  const existingCoupons = await sheetsClient.getAll("Coupons");
  if (existingCoupons.length === 0) {
    await sheetsClient.append("Coupons", {
      code: "WELCOME10", description: "10% off your first event booking",
      discountType: "percent", discountValue: 10, minOrderValue: 5000,
      maxDiscount: 1000, usageLimit: 500, usedCount: 0, active: true,
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    });
    await sheetsClient.append("Coupons", {
      code: "TASTE500", description: "₹500 off after a completed tasting",
      discountType: "fixed", discountValue: 500, minOrderValue: 10000,
      maxDiscount: 500, usageLimit: 500, usedCount: 0, active: true,
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    });
  }

  const existingSuppliers = await sheetsClient.getAll("Suppliers");
  if (existingSuppliers.length === 0) {
    const supplier = await sheetsClient.append("Suppliers", {
      name: "Mumbai Fresh Produce", contactName: "Imran Shaikh",
      phone: "9820012345", email: "orders@mumbaifresh.in",
      category: "Vegetables", active: true,
    });
    await sheetsClient.append("Ingredients", {
      name: "Paneer", unit: "kg", stockQuantity: 40, reorderLevel: 10,
      costPerUnit: 320, supplierId: supplier.id, active: true,
    });
    await sheetsClient.append("Ingredients", {
      name: "Basmati Rice", unit: "kg", stockQuantity: 80, reorderLevel: 20,
      costPerUnit: 110, supplierId: supplier.id, active: true,
    });
  }

  const existingStaff = await sheetsClient.getAll("Staff");
  if (existingStaff.length === 0) {
    await sheetsClient.append("Staff", { name: "Ramesh Yadav", phone: "9820023456", role: "kitchen", dailyRate: 900, active: true });
    await sheetsClient.append("Staff", { name: "Suresh Patil", phone: "9820034567", role: "delivery", dailyRate: 750, active: true });
    await sheetsClient.append("Staff", { name: "Anita More", phone: "9820045678", role: "coordinator", dailyRate: 1000, active: true });
  }
}

export async function seedKitchenInventory() {
  const existingKitchen = await sheetsClient.getAll("KitchenInventory");
  if (existingKitchen.length > 0) return;

  const items = [
    { itemName: "Chicken Biryani", quantityAvailable: 150, pricePerPerson: 250, cuisineType: "North Indian", prepTimeMinutes: 45, isVeg: false, active: true },
    { itemName: "Paneer Tikka", quantityAvailable: 80, pricePerPerson: 220, cuisineType: "North Indian", prepTimeMinutes: 30, isVeg: true, active: true },
    { itemName: "Gulab Jamun", quantityAvailable: 200, pricePerPerson: 50, cuisineType: "Dessert", prepTimeMinutes: 15, isVeg: true, active: true },
    { itemName: "Dal Makhani", quantityAvailable: 120, pricePerPerson: 180, cuisineType: "North Indian", prepTimeMinutes: 35, isVeg: true, active: true },
    { itemName: "Paneer Butter Masala", quantityAvailable: 100, pricePerPerson: 200, cuisineType: "North Indian", prepTimeMinutes: 30, isVeg: true, active: true },
  ];

  for (const item of items) {
    await sheetsClient.append("KitchenInventory", item);
  }
  console.log("Kitchen inventory seeded successfully");
}

export async function seedAdminUser() {
  const existingUsers = await sheetsClient.getAll("Users");
  const existingByUsername = existingUsers.find(u => u.username === "admin");
  if (existingByUsername) return;
  const existingByEmail = existingUsers.find(u => u.email === "admin@zaykabox.com");
  if (existingByEmail) return;

  const adminPassword = process.env.ADMIN_SEED_PASSWORD;
  if (!adminPassword || adminPassword.length < 12) {
    console.warn("Skipping admin seed: set ADMIN_SEED_PASSWORD (>=12 chars) to create the initial admin account.");
    return;
  }
  const hashedPassword = await bcrypt.hash(adminPassword, 10);
  const id = crypto.randomUUID();
  await sheetsClient.append("Users", {
    id,
    username: "admin",
    password: hashedPassword,
    email: "admin@zaykabox.com",
    firstName: "Admin",
    lastName: "User",
    role: "admin",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }, false);
  console.log("Admin user seeded successfully");
}
