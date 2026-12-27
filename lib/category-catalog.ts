import { specialties } from "./specialty-categories";

// Stable slugs are shared by directory pages, search, registration and the installer.
// Groups and aliases are display metadata. No changes to existing foreign keys.
export type CatalogEntry = {
  slug: string;
  name: string;
  group: string;
  icon: string;
  description: string;
  sortOrder: number;
  aliases: string[];
};

// Numbers follow the approved 76-category list. Launch membership is explicit
// because the 15 additions are not a contiguous range of sort positions.
export const launchCatalog: CatalogEntry[] = [
  // Existing 12
  {slug: "solar-energy", name: "Solar & Energy", group: "Home & Property", icon: "Sun", description: "Solar installers, battery storage, EV chargers, and energy audits for homes and small businesses.", sortOrder: 1, aliases: ["solar", "panel", "panels", "battery", "inverter", "energy audit"]},
  {slug: "dental", name: "Dental", group: "Health & Wellness", icon: "Stethoscope", description: "General dentistry, hygiene, orthodontics, and emergency dental care.", sortOrder: 2, aliases: ["dentist", "dental", "tooth", "teeth", "cavity", "hygienist", "orthodont", "orthodontics", "orthodontist"]},
  {slug: "coffee-cafes", name: "Coffee & Cafes", group: "Food & Drink", icon: "Coffee", description: "Independent coffee shops, roasters, bakeries, and places to meet a neighbor.", sortOrder: 3, aliases: ["coffee", "cafe", "café", "espresso", "latte", "roaster", "coffee shop", "coffee shops"]},
  {slug: "auto-repair", name: "Auto Repair", group: "Automotive", icon: "Car", description: "Mechanics, body shops, tire shops, and maintenance specialists.", sortOrder: 4, aliases: ["mechanic", "car repair", "auto mechanic", "brakes", "oil change", "car battery", "car tune up", "transmission", "car mechanic", "repair shop", "auto shop", "auto repair shop", "truck repair", "diesel mechanic", "mechanics"]},
  {slug: "hvac-heating", name: "HVAC & Heating", group: "Home & Property", icon: "Wind", description: "Heating, ventilation, air conditioning, and indoor air quality.", sortOrder: 5, aliases: ["hvac", "heating", "furnace", "air conditioning", "heat pump", "duct", "ac repair", "a c repair"]},
  {slug: "roofing", name: "Roofing", group: "Home & Property", icon: "Home", description: "Roof repair, replacement, storm damage, and gutter services.", sortOrder: 6, aliases: ["roof", "roofer", "roofing", "shingle", "shingles", "gutter", "storm damage"]},
  {slug: "garden-landscaping", name: "Garden & Landscaping", group: "Home & Property", icon: "Flower2", description: "Landscape design, maintenance, native gardens, and outdoor care.", sortOrder: 7, aliases: ["landscape", "landscaper", "landscaping", "garden", "lawn", "lawn care", "irrigation", "yard work"]},
  {slug: "plumbing", name: "Plumbing", group: "Home & Property", icon: "Wrench", description: "Plumbers for leaks, water heaters, drains, and repiping.", sortOrder: 8, aliases: ["plumber", "plumbing", "pipe", "pipes", "drain", "faucet", "water heater", "clog", "clogged", "sewer"]},
  {slug: "bike-shops", name: "Bike Shops", group: "Shops & Retail", icon: "Bike", description: "Bike sales, repairs, fittings, and e-bike service.", sortOrder: 9, aliases: ["bike", "bicycle", "bike repair", "tune up", "cycling", "e bike"]},
  {slug: "flowers-gifts", name: "Flowers & Gifts", group: "Shops & Retail", icon: "Flower2", description: "Florists, gift shops, and thoughtful local makers.", sortOrder: 10, aliases: ["florist", "flower", "flowers", "bouquet", "gift", "gifts"]},
  {slug: "fitness-wellness", name: "Fitness & Wellness", group: "Health & Wellness", icon: "Activity", description: "Physical therapy, studios, trainers, and everyday wellness.", sortOrder: 11, aliases: ["gym", "fitness", "wellness", "health club"]},
  {slug: "restaurants", name: "Restaurants", group: "Food & Drink", icon: "Utensils", description: "Neighborhood restaurants, takeout, and special-occasion dining.", sortOrder: 12, aliases: ["restaurant", "dinner", "lunch", "food", "eat", "dining", "takeout", "eatery", "restaurant near me"]},
  // First 15 additions
  {slug: "beauty-salons-barbers", name: "Beauty Salons & Barbers", group: "Beauty & Personal Care", icon: "Scissors", description: "Hair salons, barbers, beauty studios, and local styling services.", sortOrder: 13, aliases: ["hair salon", "hairdresser", "hair stylist", "haircut", "blowout", "hair salons", "barber", "barbers", "barber shop", "barbershop", "beauty salon", "beard trim", "hair cut", "braids", "hair color", "salon", "barber shops", "barbershops", "haircuts"]},
  {slug: "nail-spa", name: "Nail & Spa", group: "Beauty & Personal Care", icon: "Sparkles", description: "Nail studios, day spas, massage, and personal-care treatments.", sortOrder: 14, aliases: ["nail salon", "nail tech", "nails", "manicure", "pedicure", "nail salons", "spa", "day spa", "massage", "gel nails", "acrylic nails", "nail bar", "mani pedi", "nail spa", "spa day"]},
  {slug: "electricians", name: "Electricians", group: "Home & Property", icon: "Zap", description: "Electrical installation, wiring, repairs, and licensed electrical contractors.", sortOrder: 15, aliases: ["electrician", "electrical", "electrical panel", "wiring", "electrical contractor", "electrical repair", "outlet repair", "circuit breaker", "rewiring", "fuse box", "power outage"]},
  {slug: "doctors-clinics", name: "Doctors & Clinics", group: "Health & Wellness", icon: "Stethoscope", description: "Medical clinics, primary-care offices, and local physician practices.", sortOrder: 16, aliases: ["family doctor", "primary care", "doctor", "pediatrician", "physician", "clinic", "medical clinic", "walk in clinic", "GP", "general practitioner", "urgent care", "family medicine"]},
  {slug: "real-estate-property-management", name: "Real Estate & Property Management", group: "Home & Property", icon: "Landmark", description: "Real-estate agencies, brokers, and local property-management services.", sortOrder: 17, aliases: ["property manager", "property management", "realtor", "real estate", "property managers", "letting agent", "real estate agent", "estate agent", "realty", "rental management"]},
  {slug: "hotels-guest-houses", name: "Hotels & Guest Houses", group: "Travel & Transport", icon: "BedDouble", description: "Hotels, inns, lodges, and guest houses for overnight stays.", sortOrder: 18, aliases: ["hotel", "resort", "accommodation", "hotels & resorts", "guesthouse", "guest house", "inn", "motel", "guest houses", "lodging", "bed and breakfast", "hotel room", "lodge", "B&B"]},
  {slug: "clothing-boutiques", name: "Clothing & Boutiques", group: "Shops & Retail", icon: "Shirt", description: "Independent boutiques, fashion retailers, and local clothing stores.", sortOrder: 19, aliases: ["boutique", "clothing", "clothes", "apparel", "fashion", "clothing store", "clothes shop", "clothing boutique", "fashion store", "dress shop"]},
  {slug: "car-wash-detailing", name: "Car Wash & Detailing", group: "Automotive", icon: "Droplets", description: "Exterior washes, interior cleaning and ceramic coatings.", sortOrder: 21, aliases: ["car wash", "car detailer", "car detailing", "auto detailing", "carwash", "detailing", "auto detailer", "hand wash", "mobile detailing", "wash and wax", "car cleaning", "vehicle detailing", "car washes", "detail shop"]},
  {slug: "towing-roadside-assistance", name: "Towing & Roadside Assistance", group: "Automotive", icon: "LifeBuoy", description: "Light-duty towing, lockouts, jump starts and breakdowns.", sortOrder: 22, aliases: ["tow truck", "towing", "roadside assistance", "jump start", "tow", "tow service", "roadside help", "breakdown service", "jumpstart", "vehicle recovery", "car lockout", "flat tire", "flat tyre"]},
  {slug: "car-dealerships", name: "Car Dealerships", group: "Automotive", icon: "CarFront", description: "New and used vehicle sales and trade-ins.", sortOrder: 23, aliases: ["car dealer", "used cars", "car lot", "dealership", "car dealership", "car dealers", "auto dealer", "car sales", "new cars", "used car dealer", "truck dealer", "truck dealership", "used car lot", "dealers", "car showroom", "auto dealership"]},
  {slug: "general-contractors-remodeling", name: "General Contractors & Remodeling", group: "Home & Property", icon: "HardHat", description: "Building contractors, home renovations and remodeling.", sortOrder: 26, aliases: ["general contractor", "contractor", "remodeling", "remodelling", "construction company", "renovations", "renovation", "home improvement", "home builder", "builder", "bathroom remodel", "kitchen remodel", "remodeler"]},
  {slug: "cleaning-services", name: "Cleaning Services", group: "Home & Property", icon: "SprayCan", description: "Residential, office and move-out cleaning.", sortOrder: 25, aliases: ["cleaners", "house cleaner", "cleaner", "house cleaning", "office cleaning", "commercial cleaning", "maid", "maid service", "janitorial", "deep cleaning", "move out cleaning", "cleaning company"]},
  {slug: "pet-services-veterinarians", name: "Pet Services & Veterinarians", group: "Pets & Family", icon: "PawPrint", description: "Veterinary care, grooming, boarding and pet sitting.", sortOrder: 24, aliases: ["vet", "veterinary clinic", "pet care", "vets", "animal hospital", "veterinarian", "pet groomer", "pet grooming", "dog grooming", "pet boarding", "dog walker", "pet sitter", "pet services", "veterinary", "veterinarians", "vet clinic"]},
  {slug: "legal-services", name: "Legal Services", group: "Professional Services", icon: "Scale", description: "Attorneys, solicitors, law firms and legal advice.", sortOrder: 30, aliases: ["attorney", "lawyer", "attorneys", "lawyers", "solicitor", "law firm", "legal aid", "legal advice", "law office", "barrister"]},
  {slug: "pest-control", name: "Pest Control", group: "Home & Property", icon: "Bug", description: "Pest inspections and treatments for insects, termites and rodents.", sortOrder: 29, aliases: ["pest control", "exterminator", "termite", "rodent", "pest removal", "pest treatment", "termites", "termite control", "rodents", "rodent removal", "bed bugs", "ants", "roaches", "pest services", "pest control company", "pest inspection", "rodent control"]},
];

export const catalog: CatalogEntry[] = [...launchCatalog, ...specialties];

export function normalizeCategory(text: string) {
  return text.normalize("NFKD").toLowerCase().replace(/\p{M}/gu, "")
    .replace(/['’]/g, "").replace(/&/g, " and ").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

type CategoryKey = { name: string; slug?: string };
const bySlug = new Map(catalog.map(item => [item.slug, item]));
const byName = new Map(catalog.map(item => [normalizeCategory(item.name), item]));

export function catalogEntry(category: CategoryKey) {
  return bySlug.get(category.slug ?? "") ?? byName.get(normalizeCategory(category.name));
}

export function categoryGroup(category: CategoryKey) {
  return catalogEntry(category)?.group ?? "Other local services";
}

// Match by exact slug first, then by the name of a custom category already in use.
// Never rename an administrator's category or reassign an existing listing.
export function missingCategories(existing: CategoryKey[], requested: readonly CatalogEntry[] = launchCatalog) {
  const slugs = new Set(existing.map(c => c.slug?.toLowerCase()));
  const names = new Set(existing.map(c => normalizeCategory(c.name)));
  return requested.filter(c => !slugs.has(c.slug) && !names.has(normalizeCategory(c.name)));
}

export function groupedCategories<T extends CategoryKey>(rows: readonly T[]) {
  const groups = new Map<string, T[]>();
  for (const item of rows) {
    const name = categoryGroup(item);
    const items = groups.get(name) ?? [];
    items.push(item);
    groups.set(name, items);
  }
  return Array.from(groups, ([name, items]) => ({
    name, items: items.sort((a, b) => a.name.localeCompare(b.name, "en")),
  })).sort((a, b) => a.name.localeCompare(b.name, "en"));
}

export function matchesCategory(category: CategoryKey & { description?: string | null }, query: string) {
  const terms = normalizeCategory(query).split(" ").filter(term => term && !["and", "near", "me", "in", "great", "good", "best", "local"].includes(term));
  if (!terms.length) return true;
  const entry = catalogEntry(category);
  const haystack = normalizeCategory([category.name, category.slug, entry?.group,
    category.description, ...(entry?.aliases ?? [])].join(" ")).split(" ");
  return terms.every(term => haystack.some(word => word.startsWith(term)));
}
