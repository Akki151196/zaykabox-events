import { sheetsClient } from "./sheetsClient";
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

  console.log("Google Sheets seeded successfully");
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

  const hashedPassword = await bcrypt.hash("ZaykaAdmin@2026", 10);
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
