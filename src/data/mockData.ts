import packageWedding from "@/assets/package-wedding.jpg";
import packageCorporate from "@/assets/package-corporate.jpg";
import packageBirthday from "@/assets/package-birthday.jpg";
import packageParty from "@/assets/package-party.jpg";

export const cities = [
  { id: "delhi", name: "Delhi NCR" },
  { id: "mumbai", name: "Mumbai" },
  { id: "bangalore", name: "Bangalore" },
  { id: "hyderabad", name: "Hyderabad" },
  { id: "chennai", name: "Chennai" },
  { id: "pune", name: "Pune" },
];

export const occasions = [
  { id: "wedding", name: "Wedding", icon: "💍" },
  { id: "birthday", name: "Birthday Party", icon: "🎂" },
  { id: "corporate", name: "Corporate Event", icon: "💼" },
  { id: "housewarming", name: "Housewarming", icon: "🏠" },
  { id: "engagement", name: "Engagement", icon: "💝" },
  { id: "kitty-party", name: "Kitty Party", icon: "🎉" },
  { id: "pooja", name: "Pooja / Religious", icon: "🪔" },
  { id: "other", name: "Other", icon: "✨" },
];

export const serviceTypes = [
  { 
    id: "zayka-box", 
    name: "ZaykaBox", 
    description: "Premium meal boxes delivered for small gatherings (10-25 guests)", 
    icon: "📦",
    image: "/assets/service-zaykabox.jpg",
    features: ["Eco-friendly packaging", "Individual portions", "No service required"]
  },
  { 
    id: "zayka-buffet", 
    name: "ZaykaBuffet", 
    description: "Full buffet setup with professional service for medium to large events", 
    icon: "🍽️",
    image: "/assets/service-zaykabuffet.jpg",
    features: ["Professional setup", "Warm food service", "Complete cleanup"]
  },
  { 
    id: "zayka-live", 
    name: "ZaykaLive", 
    description: "Interactive live cooking stations for a premium guest experience", 
    icon: "👨‍🍳",
    image: "/assets/service-zaykalive.jpg",
    features: ["Live pasta/chaat counters", "Chef on-site", "Gourmet experience"]
  },
];

export const guestCountOptions = [
  { min: 10, max: 25, label: "10-25 guests" },
  { min: 25, max: 50, label: "25-50 guests" },
  { min: 50, max: 100, label: "50-100 guests" },
  { min: 100, max: 200, label: "100-200 guests" },
  { min: 200, max: 500, label: "200-500 guests" },
  { min: 500, max: 1000, label: "500+ guests" },
];

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  isVeg: boolean;
}

export interface PackageData {
  id: string;
  name: string;
  description: string;
  image: string;
  city: string;
  serviceType: string;
  pricePerPerson: number;
  minGuests: number;
  maxGuests: number;
  isVeg: boolean;
  occasion: string[];
  menuItems: MenuItem[];
  addOns: { id: string; name: string; pricePerPerson: number }[];
  serviceFee: number;
  deliveryFee: number;
  active: boolean;
}

export const packages: PackageData[] = [
  {
    id: "royal-feast",
    name: "Royal Wedding Feast",
    description: "A grand vegetarian spread perfect for wedding celebrations with traditional North Indian flavors.",
    image: packageWedding,
    city: "delhi",
    serviceType: "buffet",
    pricePerPerson: 799,
    minGuests: 50,
    maxGuests: 500,
    isVeg: true,
    occasion: ["wedding", "engagement"],
    menuItems: [
      { id: "s1", name: "Paneer Tikka", category: "Starters", isVeg: true },
      { id: "s2", name: "Hara Bhara Kebab", category: "Starters", isVeg: true },
      { id: "s3", name: "Dahi Ke Kebab", category: "Starters", isVeg: true },
      { id: "m1", name: "Shahi Paneer", category: "Main Course", isVeg: true },
      { id: "m2", name: "Dal Makhani", category: "Main Course", isVeg: true },
      { id: "m3", name: "Mix Veg Curry", category: "Main Course", isVeg: true },
      { id: "m4", name: "Malai Kofta", category: "Main Course", isVeg: true },
      { id: "b1", name: "Butter Naan", category: "Breads & Rice", isVeg: true },
      { id: "b2", name: "Jeera Rice", category: "Breads & Rice", isVeg: true },
      { id: "b3", name: "Veg Biryani", category: "Breads & Rice", isVeg: true },
      { id: "d1", name: "Gulab Jamun", category: "Desserts", isVeg: true },
      { id: "d2", name: "Rasmalai", category: "Desserts", isVeg: true },
    ],
    addOns: [
      { id: "a1", name: "Live Chaat Counter", pricePerPerson: 99 },
      { id: "a2", name: "Ice Cream Station", pricePerPerson: 79 },
      { id: "a3", name: "Welcome Drinks", pricePerPerson: 49 },
    ],
    serviceFee: 5000,
    deliveryFee: 0,
    active: true,
  },
  {
    id: "corporate-classic",
    name: "Corporate Classic",
    description: "Professional boxed meal service ideal for corporate meetings, seminars, and office events.",
    image: packageCorporate,
    city: "delhi",
    serviceType: "bulk-delivery",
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
      { id: "m7", name: "Dal Tadka", category: "Main Course", isVeg: true },
      { id: "b4", name: "Tandoori Roti", category: "Breads & Rice", isVeg: true },
      { id: "b5", name: "Steamed Rice", category: "Breads & Rice", isVeg: true },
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
    id: "birthday-bash",
    name: "Birthday Bash Special",
    description: "Fun-filled menu curated for birthday celebrations with crowd-pleasing favorites for all ages.",
    image: packageBirthday,
    city: "delhi",
    serviceType: "buffet",
    pricePerPerson: 599,
    minGuests: 25,
    maxGuests: 150,
    isVeg: false,
    occasion: ["birthday", "kitty-party"],
    menuItems: [
      { id: "s6", name: "Chicken Lollipop", category: "Starters", isVeg: false },
      { id: "s7", name: "Paneer Tikka", category: "Starters", isVeg: true },
      { id: "s8", name: "French Fries", category: "Starters", isVeg: true },
      { id: "m8", name: "Kadhai Chicken", category: "Main Course", isVeg: false },
      { id: "m9", name: "Paneer Do Pyaza", category: "Main Course", isVeg: true },
      { id: "m10", name: "Chana Masala", category: "Main Course", isVeg: true },
      { id: "b6", name: "Garlic Naan", category: "Breads & Rice", isVeg: true },
      { id: "b7", name: "Chicken Biryani", category: "Breads & Rice", isVeg: false },
      { id: "d4", name: "Chocolate Brownie", category: "Desserts", isVeg: true },
      { id: "d5", name: "Ice Cream", category: "Desserts", isVeg: true },
    ],
    addOns: [
      { id: "a6", name: "Birthday Cake (2kg)", pricePerPerson: 25 },
      { id: "a7", name: "Mocktail Bar", pricePerPerson: 89 },
      { id: "a8", name: "Live Pasta Counter", pricePerPerson: 109 },
    ],
    serviceFee: 3000,
    deliveryFee: 0,
    active: true,
  },
  {
    id: "house-party",
    name: "House Party Platter",
    description: "Casual yet delicious spread for intimate gatherings, house parties, and family get-togethers.",
    image: packageParty,
    city: "delhi",
    serviceType: "bulk-delivery",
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
      { id: "m13", name: "Aloo Gobi", category: "Main Course", isVeg: true },
      { id: "b8", name: "Butter Naan", category: "Breads & Rice", isVeg: true },
      { id: "b9", name: "Pulao", category: "Breads & Rice", isVeg: true },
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
