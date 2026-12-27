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

export const catalog: CatalogEntry[] = [

  // Auto & Roadside
  {slug: "auto-repair", name: "Auto Repair", group: "Auto & Roadside", icon: "Car", description: "Mechanics, body shops, tire shops, and maintenance specialists.", sortOrder: 4, aliases: ["mechanic", "car repair", "auto mechanic", "brake", "brakes", "oil change", "car battery", "car tune up", "transmission", "car mechanic"]},
  {slug: "auto-body-collision", name: "Auto Body & Collision", group: "Auto & Roadside", icon: "Car", description: "Bodywork, dent repair and paint matching.", sortOrder: 33, aliases: ["body shop", "collision", "dent repair", "auto paint"]},
  {slug: "car-wash-detailing", name: "Car Wash & Detailing", group: "Auto & Roadside", icon: "Car", description: "Exterior washes, interior cleaning and ceramic coatings.", sortOrder: 34, aliases: ["car wash", "car detailer", "car detailing", "auto detailing"]},
  {slug: "tires-wheels", name: "Tires & Wheels", group: "Auto & Roadside", icon: "Car", description: "Tire sales, puncture repair, balancing and alignment.", sortOrder: 35, aliases: ["tire", "tires", "tyre", "tyres", "wheel alignment", "flat tire"]},
  {slug: "auto-glass-tint", name: "Auto Glass & Tint", group: "Auto & Roadside", icon: "Car", description: "Windshields, window replacement and tinting.", sortOrder: 36, aliases: ["windshield", "window tint", "auto glass"]},
  {slug: "auto-parts-accessories", name: "Auto Parts & Accessories", group: "Auto & Roadside", icon: "Car", description: "Replacement parts, batteries and accessories.", sortOrder: 37, aliases: ["auto parts", "car parts", "car battery"]},
  {slug: "car-dealerships", name: "Car Dealerships", group: "Auto & Roadside", icon: "Car", description: "New and used vehicle sales and trade-ins.", sortOrder: 38, aliases: ["car dealer", "used cars", "car lot"]},
  {slug: "towing-roadside-assistance", name: "Towing & Roadside Assistance", group: "Auto & Roadside", icon: "Car", description: "Light-duty towing, lockouts, jump starts and breakdowns.", sortOrder: 39, aliases: ["tow truck", "towing", "roadside assistance", "jump start"]},
  {slug: "motorcycle-atv-shops", name: "Motorcycle & ATV Shops", group: "Auto & Roadside", icon: "Car", description: "Motorcycle sales, ATV service and parts.", sortOrder: 40, aliases: ["motorcycle", "atv", "dirt bike"]},
  {slug: "fuel-charging-stations", name: "Fuel & Charging Stations", group: "Auto & Roadside", icon: "Car", description: "Gas stations, diesel fuel and public charging.", sortOrder: 41, aliases: ["gas station", "petrol station", "fuel station", "charging station"]},

  // Trucking & Freight
  {slug: "truck-repair-diesel-service", name: "Truck Repair & Diesel Service", group: "Trucking & Freight", icon: "Car", description: "Commercial truck shops, mobile diesel mechanics and fleet service.", sortOrder: 42, aliases: ["semi truck repair", "semi truck mechanic", "truck repair", "diesel repair", "diesel mechanic", "semi repair", "truck mechanic", "mobile truck repair", "diesel shop", "truck service"]},
  {slug: "heavy-duty-towing", name: "Heavy Duty Towing", group: "Trucking & Freight", icon: "Car", description: "Heavy wreckers, tractor-trailer recovery and uprighting.", sortOrder: 43, aliases: ["heavy towing", "heavy duty tow", "heavy duty towing", "semi towing", "heavy wrecker", "truck recovery"]},
  {slug: "trailer-repair-service", name: "Trailer Repair & Service", group: "Trucking & Freight", icon: "Car", description: "Commercial trailer repairs, doors, brakes and suspension.", sortOrder: 44, aliases: ["trailer repair", "semi trailer repair", "trailer service", "reefer repair"]},
  {slug: "truck-trailer-dealers", name: "Truck & Trailer Dealers", group: "Trucking & Freight", icon: "Car", description: "Commercial trucks, trailers, leasing and used equipment.", sortOrder: 45, aliases: ["truck dealer", "trailer dealer", "semi trucks", "truck sales"]},
  {slug: "truck-parts-tires", name: "Truck Parts & Tires", group: "Trucking & Freight", icon: "Car", description: "Heavy truck parts, commercial tires and mobile tire service.", sortOrder: 46, aliases: ["truck parts", "truck tires", "commercial tires", "truck tire"]},
  {slug: "freight-carriers", name: "Freight Carriers", group: "Trucking & Freight", icon: "Car", description: "Local and long-haul freight, reefer, flatbed and container transport.", sortOrder: 47, aliases: ["trucking company", "trucking companies", "truck transport", "freight carrier", "reefer freight", "flatbed trucking", "drayage", "driveaway"]},
  {slug: "dump-truck-hauling", name: "Dump Truck Hauling", group: "Trucking & Freight", icon: "Car", description: "Aggregate delivery, dirt removal, asphalt and site hauling.", sortOrder: 48, aliases: ["dump truck", "dump trucks", "dump truck hauling", "gravel delivery", "dirt hauling"]},
  {slug: "freight-brokers-dispatch", name: "Freight Brokers & Dispatch", group: "Trucking & Freight", icon: "Car", description: "Load matching, dispatch services and transportation brokerage.", sortOrder: 49, aliases: ["freight broker", "freight brokerage", "dispatcher", "dispatch service"]},
  {slug: "truck-stops-parking", name: "Truck Stops & Parking", group: "Trucking & Freight", icon: "Car", description: "Overnight truck parking, driver facilities and truck washes.", sortOrder: 50, aliases: ["truck stop", "truck parking", "truck wash", "weigh station"]},
  {slug: "truck-insurance-compliance", name: "Truck Insurance & Compliance", group: "Trucking & Freight", icon: "Car", description: "Commercial truck coverage, permits and carrier compliance.", sortOrder: 51, aliases: ["truck insurance agent", "commercial truck insurance", "truck insurance", "trucking insurance", "truck permits", "dot compliance", "ifta"]},

  // Beauty & Personal Care
  {slug: "barbershops", name: "Barbershops", group: "Beauty & Personal Care", icon: "Scissors", description: "Haircuts, fades, beard trims and straight-razor shaves.", sortOrder: 52, aliases: ["barber", "barbers", "barbershop", "barber shop", "fade", "beard trim"]},
  {slug: "beauty-salons-barbers", name: "Beauty Salons & Barbers", group: "Beauty & Personal Care", icon: "Scissors", description: "Hair salons, barbers, beauty studios, and local styling services.", sortOrder: 13, aliases: ["hair salon", "hairdresser", "hair stylist", "haircut", "blowout", "hair salons"]},
  {slug: "braids-locs", name: "Braids & Locs", group: "Beauty & Personal Care", icon: "Scissors", description: "Braiding, loc maintenance, twists and protective styles.", sortOrder: 53, aliases: ["braids", "hair braiding", "braider", "locs", "dreadlocks"]},
  {slug: "nail-spa", name: "Nail & Spa", group: "Beauty & Personal Care", icon: "Sparkles", description: "Nail studios, day spas, massage, and personal-care treatments.", sortOrder: 14, aliases: ["nail salon", "nail tech", "nails", "manicure", "pedicure", "nail salons"]},
  {slug: "lashes-brows", name: "Lashes & Brows", group: "Beauty & Personal Care", icon: "Scissors", description: "Lash extensions, shaping, threading and brow tinting.", sortOrder: 54, aliases: ["lashes", "lash extensions", "brows", "eyebrow threading"]},
  {slug: "makeup-artists", name: "Makeup Artists", group: "Beauty & Personal Care", icon: "Scissors", description: "Bridal, event and special occasion makeup.", sortOrder: 55, aliases: ["makeup artist", "makeup"]},
  {slug: "skin-care-facials", name: "Skin Care & Facials", group: "Beauty & Personal Care", icon: "Scissors", description: "Facials, skin treatments and esthetician services.", sortOrder: 56, aliases: ["spa", "facial", "esthetician", "skin care"]},
  {slug: "waxing-hair-removal", name: "Waxing & Hair Removal", group: "Beauty & Personal Care", icon: "Scissors", description: "Body waxing, sugaring and laser hair removal.", sortOrder: 57, aliases: ["waxing", "sugaring", "hair removal"]},
  {slug: "tattoos-piercings", name: "Tattoos & Piercings", group: "Beauty & Personal Care", icon: "Scissors", description: "Tattoo studios, body art and piercing shops.", sortOrder: 58, aliases: ["tattoo", "tattoos", "piercing", "piercings"]},
  {slug: "beauty-supply-wigs", name: "Beauty Supply & Wigs", group: "Beauty & Personal Care", icon: "Scissors", description: "Beauty products, wigs, extensions and salon supplies.", sortOrder: 59, aliases: ["beauty supply", "wig", "wigs", "hair extensions"]},

  // Food & Drink
  {slug: "restaurants", name: "Restaurants", group: "Food & Drink", icon: "Utensils", description: "Neighborhood restaurants, takeout, and special-occasion dining.", sortOrder: 12, aliases: ["restaurant", "dinner", "lunch", "food", "eat", "dining", "takeout"]},
  {slug: "coffee-cafes", name: "Coffee & Cafes", group: "Food & Drink", icon: "Coffee", description: "Independent coffee shops, roasters, bakeries, and places to meet a neighbor.", sortOrder: 3, aliases: ["coffee", "cafe", "café", "espresso", "latte", "roaster"]},
  {slug: "food-trucks", name: "Food Trucks", group: "Food & Drink", icon: "Utensils", description: "Mobile kitchens, street food vendors and pop-ups.", sortOrder: 60, aliases: ["food truck", "food trucks", "street food", "mobile kitchen"]},
  {slug: "bakeries-pastries", name: "Bakeries & Pastries", group: "Food & Drink", icon: "Cake", description: "Bakeries, pastry shops, cake makers, and neighborhood bread specialists.", sortOrder: 32, aliases: ["bakery", "bakeries", "cake", "cakes", "bread", "pastry", "bakeries & custom cakes"]},
  {slug: "catering", name: "Catering", group: "Food & Drink", icon: "Utensils", description: "Corporate lunches, parties and staffed event dining.", sortOrder: 61, aliases: ["caterer", "catering"]},
  {slug: "bars-pubs", name: "Bars & Pubs", group: "Food & Drink", icon: "Utensils", description: "Pubs, lounges, cocktail bars and taprooms.", sortOrder: 62, aliases: ["bar", "pub", "taproom", "cocktail bar"]},
  {slug: "pizza-shops", name: "Pizza Shops", group: "Food & Drink", icon: "Utensils", description: "Pizza delivery, slices, takeout and pizzerias.", sortOrder: 63, aliases: ["pizza", "pizzeria"]},
  {slug: "seafood-restaurants", name: "Seafood Restaurants", group: "Food & Drink", icon: "Utensils", description: "Fresh seafood, fish fries and conch stands.", sortOrder: 64, aliases: ["seafood", "fish fry", "conch shack"]},
  {slug: "ice-cream-desserts", name: "Ice Cream & Desserts", group: "Food & Drink", icon: "Utensils", description: "Ice cream parlors, gelato, frozen yogurt and sweets.", sortOrder: 65, aliases: ["ice cream", "gelato", "dessert", "frozen yogurt"]},
  {slug: "private-chefs-meal-prep", name: "Private Chefs & Meal Prep", group: "Food & Drink", icon: "Utensils", description: "Personal chefs, prepared meals and in-home dining.", sortOrder: 66, aliases: ["personal chef", "private chef", "meal prep"]},

  // Home Services
  {slug: "plumbing", name: "Plumbing", group: "Home Services", icon: "Wrench", description: "Plumbers for leaks, water heaters, drains, and repiping.", sortOrder: 8, aliases: ["plumber", "plumbing", "pipe", "pipes", "drain", "faucet", "water heater", "clog", "clogged", "sewer"]},
  {slug: "hvac-heating", name: "HVAC & Heating", group: "Home Services", icon: "Wind", description: "Heating, ventilation, air conditioning, and indoor air quality.", sortOrder: 5, aliases: ["hvac", "heating", "furnace", "air conditioning", "heat pump", "duct", "ac repair", "a c repair"]},
  {slug: "solar-energy", name: "Solar & Energy", group: "Home Services", icon: "Sun", description: "Solar installers, battery storage, EV chargers, and energy audits for homes and small businesses.", sortOrder: 1, aliases: ["solar", "panel", "panels", "battery", "inverter", "ev charger", "energy audit"]},
  {slug: "electricians", name: "Electricians", group: "Home Services", icon: "Zap", description: "Electrical installation, wiring, repairs, and licensed electrical contractors.", sortOrder: 26, aliases: ["electrician", "electrical", "electrical panel", "wiring"]},
  {slug: "house-cleaning", name: "House Cleaning", group: "Home Services", icon: "Home", description: "Housekeeping, deep cleaning and move-out cleaning.", sortOrder: 67, aliases: ["house cleaning", "house cleaner", "maid service", "housekeeper"]},
  {slug: "pest-control", name: "Pest Control", group: "Home Services", icon: "Home", description: "Termite treatment, insect control and rodent removal.", sortOrder: 68, aliases: ["pest control", "exterminator", "termite", "rodent"]},
  {slug: "appliance-repair", name: "Appliance Repair", group: "Home Services", icon: "Home", description: "Washer, dryer, refrigerator and stove repairs.", sortOrder: 69, aliases: ["appliance repair", "fridge repair", "washer repair"]},
  {slug: "handyman-services", name: "Handyman Services", group: "Home Services", icon: "Home", description: "Small repairs, installations and furniture assembly.", sortOrder: 70, aliases: ["handyman", "home repair", "furniture assembly"]},
  {slug: "locksmiths", name: "Locksmiths", group: "Home Services", icon: "Home", description: "Door locks, key cutting, rekeying and lockouts.", sortOrder: 71, aliases: ["locksmith", "rekey", "keys"]},
  {slug: "home-security", name: "Home Security", group: "Home Services", icon: "Home", description: "Alarms, residential cameras and access controls.", sortOrder: 72, aliases: ["home security", "security system", "alarm installer"]},

  // Construction & Remodeling
  {slug: "roofing", name: "Roofing", group: "Construction & Remodeling", icon: "Home", description: "Roof repair, replacement, storm damage, and gutter services.", sortOrder: 6, aliases: ["roof", "roofer", "roofing", "shingle", "shingles", "gutter", "storm damage"]},
  {slug: "general-contractors", name: "General Contractors", group: "Construction & Remodeling", icon: "Hammer", description: "New construction, home additions and project management.", sortOrder: 73, aliases: ["builder", "general contractor", "home builder"]},
  {slug: "kitchen-bath-remodeling", name: "Kitchen & Bath Remodeling", group: "Construction & Remodeling", icon: "Hammer", description: "Kitchen renovations, cabinetry and bathroom updates.", sortOrder: 74, aliases: ["bathroom remodel", "kitchen remodel", "cabinets", "renovation"]},
  {slug: "painting", name: "Painting", group: "Construction & Remodeling", icon: "Hammer", description: "Interior and exterior painting, staining and refinishing.", sortOrder: 75, aliases: ["painter", "painting", "house painting"]},
  {slug: "flooring-tile", name: "Flooring & Tile", group: "Construction & Remodeling", icon: "Hammer", description: "Flooring, carpet, hardwood, vinyl and tile installation.", sortOrder: 76, aliases: ["flooring", "tile installer", "carpet installation"]},
  {slug: "concrete-masonry", name: "Concrete & Masonry", group: "Construction & Remodeling", icon: "Hammer", description: "Foundations, brickwork, block, concrete slabs and patios.", sortOrder: 77, aliases: ["concrete", "masonry", "bricklayer"]},
  {slug: "carpentry-woodwork", name: "Carpentry & Woodwork", group: "Construction & Remodeling", icon: "Hammer", description: "Framing, finish carpentry, built-ins and custom woodwork.", sortOrder: 78, aliases: ["carpenter", "carpentry", "woodworking"]},
  {slug: "windows-doors", name: "Windows & Doors", group: "Construction & Remodeling", icon: "Hammer", description: "Replacement windows, doors and garage door service.", sortOrder: 79, aliases: ["garage door", "window replacement", "door installation"]},
  {slug: "excavation-demolition", name: "Excavation & Demolition", group: "Construction & Remodeling", icon: "Hammer", description: "Land clearing, grading, demolition and site preparation.", sortOrder: 80, aliases: ["excavation", "excavator", "grading", "demolition", "land clearing"]},
  {slug: "paving-asphalt", name: "Paving & Asphalt", group: "Construction & Remodeling", icon: "Hammer", description: "Driveways, parking lots, resurfacing and sealcoating.", sortOrder: 81, aliases: ["asphalt", "paving", "paver", "sealcoating"]},

  // Outdoor & Property Care
  {slug: "garden-landscaping", name: "Garden & Landscaping", group: "Outdoor & Property Care", icon: "Flower2", description: "Landscape design, maintenance, native gardens, and outdoor care.", sortOrder: 7, aliases: ["landscape", "landscaper", "landscaping", "garden", "lawn", "lawn care", "irrigation", "yard work"]},
  {slug: "tree-services", name: "Tree Services", group: "Outdoor & Property Care", icon: "Flower2", description: "Trimming, tree removal and stump grinding.", sortOrder: 82, aliases: ["tree service", "tree removal", "arborist", "stump grinding"]},
  {slug: "pool-hot-tub-services", name: "Pool & Hot Tub Services", group: "Outdoor & Property Care", icon: "Flower2", description: "Swimming pool construction, maintenance and equipment repairs.", sortOrder: 83, aliases: ["pool cleaning", "pool service", "hot tub"]},
  {slug: "fences-decks", name: "Fences & Decks", group: "Outdoor & Property Care", icon: "Flower2", description: "Fence installation, decks, gates and railings.", sortOrder: 84, aliases: ["fence", "fencing", "deck builder"]},
  {slug: "pressure-washing", name: "Pressure Washing", group: "Outdoor & Property Care", icon: "Flower2", description: "Power washing, soft washing and exterior cleaning.", sortOrder: 85, aliases: ["pressure washing", "power washing", "soft wash"]},
  {slug: "junk-removal-dumpsters", name: "Junk Removal & Dumpsters", group: "Outdoor & Property Care", icon: "Flower2", description: "Junk hauling, roll-off dumpsters and property cleanouts.", sortOrder: 86, aliases: ["junk removal", "junk hauling", "dumpster", "roll off"]},
  {slug: "septic-well-services", name: "Septic & Well Services", group: "Outdoor & Property Care", icon: "Flower2", description: "Septic pumping, well drilling and pump service.", sortOrder: 87, aliases: ["septic", "well drilling", "well pump"]},
  {slug: "restoration-remediation", name: "Restoration & Remediation", group: "Outdoor & Property Care", icon: "Flower2", description: "Water damage, mold removal and fire restoration.", sortOrder: 88, aliases: ["water damage", "mold removal", "fire damage"]},
  {slug: "commercial-cleaning", name: "Commercial Cleaning", group: "Outdoor & Property Care", icon: "Flower2", description: "Office cleaning, janitorial service and building upkeep.", sortOrder: 89, aliases: ["office cleaning", "commercial cleaner", "janitor"]},
  {slug: "carpet-upholstery-cleaning", name: "Carpet & Upholstery Cleaning", group: "Outdoor & Property Care", icon: "Flower2", description: "Carpet extraction, rug cleaning and furniture care.", sortOrder: 90, aliases: ["carpet cleaning", "upholstery cleaning", "rug cleaning"]},

  // Health & Medical
  {slug: "dental", name: "Dental", group: "Health & Medical", icon: "Stethoscope", description: "General dentistry, hygiene, orthodontics, and emergency dental care.", sortOrder: 2, aliases: ["dentist", "dental", "tooth", "teeth", "cavity", "hygienist", "orthodont", "orthodontics", "orthodontist"]},
  {slug: "doctors-clinics", name: "Doctors & Clinics", group: "Health & Medical", icon: "Stethoscope", description: "Medical clinics, primary-care offices, and local physician practices.", sortOrder: 24, aliases: ["family doctor", "primary care", "doctor", "pediatrician", "primary care"]},
  {slug: "urgent-care-hospitals", name: "Urgent Care & Hospitals", group: "Health & Medical", icon: "Stethoscope", description: "Urgent care centers, hospitals and walk-in clinics.", sortOrder: 91, aliases: ["urgent care", "hospital", "walk in clinic", "emergency room"]},
  {slug: "pharmacies", name: "Pharmacies", group: "Health & Medical", icon: "Pill", description: "Community pharmacies, prescription services, and pharmacy consultations.", sortOrder: 23, aliases: ["pharmacy", "pharmacist", "drugstore"]},
  {slug: "eye-care-optical", name: "Eye Care & Optical", group: "Health & Medical", icon: "Stethoscope", description: "Eye exams, eyewear, optometry and vision care.", sortOrder: 92, aliases: ["optometrist", "optician", "eye doctor", "glasses"]},
  {slug: "mental-health-counseling", name: "Mental Health & Counseling", group: "Health & Medical", icon: "Stethoscope", description: "Counselors, therapists and mental health offices.", sortOrder: 93, aliases: ["mental health", "counselor", "counselling", "therapist", "psychologist"]},
  {slug: "physical-therapy", name: "Physical Therapy", group: "Health & Medical", icon: "Stethoscope", description: "Rehabilitation, sports injury recovery and mobility support.", sortOrder: 94, aliases: ["physical therapist", "physical therapy", "physiotherapy", "rehab"]},
  {slug: "chiropractors", name: "Chiropractors", group: "Health & Medical", icon: "Stethoscope", description: "Chiropractic clinics and spinal care.", sortOrder: 95, aliases: ["chiropractor", "chiropractic"]},
  {slug: "medical-specialists", name: "Medical Specialists", group: "Health & Medical", icon: "Stethoscope", description: "Specialty clinics, dermatology, cardiology and outpatient care.", sortOrder: 96, aliases: ["specialist", "dermatologist", "cardiologist"]},
  {slug: "labs-medical-imaging", name: "Labs & Medical Imaging", group: "Health & Medical", icon: "Stethoscope", description: "Diagnostic labs, blood tests, X-rays and imaging centers.", sortOrder: 97, aliases: ["blood test", "medical lab", "mri", "x ray", "diagnostic imaging"]},

  // Fitness & Recreation
  {slug: "fitness-wellness", name: "Fitness & Wellness", group: "Fitness & Recreation", icon: "Activity", description: "Physical therapy, studios, trainers, and everyday wellness.", sortOrder: 11, aliases: ["gym", "fitness", "wellness", "health club"]},
  {slug: "bike-shops", name: "Bike Shops", group: "Fitness & Recreation", icon: "Bike", description: "Bike sales, repairs, fittings, and e-bike service.", sortOrder: 9, aliases: ["bike", "bicycle", "bike repair", "tune up", "cycling", "e bike"]},
  {slug: "personal-trainers", name: "Personal Trainers", group: "Fitness & Recreation", icon: "Activity", description: "Individual coaching, strength training and conditioning.", sortOrder: 98, aliases: ["personal trainer", "fitness coach"]},
  {slug: "yoga-pilates", name: "Yoga & Pilates", group: "Fitness & Recreation", icon: "Activity", description: "Yoga studios, reformer classes and mat Pilates.", sortOrder: 99, aliases: ["yoga", "pilates"]},
  {slug: "martial-arts-boxing", name: "Martial Arts & Boxing", group: "Fitness & Recreation", icon: "Activity", description: "Karate, boxing, self-defense and combat sports.", sortOrder: 100, aliases: ["boxing", "karate", "martial arts", "jiu jitsu"]},
  {slug: "dance-studios", name: "Dance Studios", group: "Fitness & Recreation", icon: "Activity", description: "Dance classes, choreography and performance training.", sortOrder: 101, aliases: ["dance studio", "dance lessons"]},
  {slug: "massage-therapy", name: "Massage Therapy", group: "Fitness & Recreation", icon: "Activity", description: "Massage therapists, sports massage and bodywork.", sortOrder: 102, aliases: ["massage", "massage therapist"]},
  {slug: "sports-clubs-coaching", name: "Sports Clubs & Coaching", group: "Fitness & Recreation", icon: "Activity", description: "Organized sports, skills instruction and recreation leagues.", sortOrder: 103, aliases: ["sports coach", "soccer club", "tennis lessons"]},
  {slug: "golf-courses", name: "Golf Courses", group: "Fitness & Recreation", icon: "Activity", description: "Golf clubs, public courses and driving ranges.", sortOrder: 104, aliases: ["golf course", "golf", "driving range"]},
  {slug: "outdoor-recreation", name: "Outdoor Recreation", group: "Fitness & Recreation", icon: "Activity", description: "Hiking guides, adventure parks and outdoor equipment rentals.", sortOrder: 105, aliases: ["outdoor recreation", "hiking guide", "zipline"]},

  // Shopping & Retail
  {slug: "flowers-gifts", name: "Flowers & Gifts", group: "Shopping & Retail", icon: "Flower2", description: "Florists, gift shops, and thoughtful local makers.", sortOrder: 10, aliases: ["florist", "flower", "flowers", "bouquet", "gift", "gifts"]},
  {slug: "grocery-convenience", name: "Grocery & Convenience", group: "Shopping & Retail", icon: "ShoppingCart", description: "Grocery stores, convenience shops, markets, and neighborhood food retailers.", sortOrder: 22, aliases: ["grocery", "groceries", "supermarket", "convenience store", "grocery & convenience stores"]},
  {slug: "clothing-boutiques", name: "Clothing & Boutiques", group: "Shopping & Retail", icon: "Shirt", description: "Independent boutiques, fashion retailers, and local clothing stores.", sortOrder: 28, aliases: ["boutique", "clothing", "clothes", "apparel"]},
  {slug: "shoes-sneakers", name: "Shoes & Sneakers", group: "Shopping & Retail", icon: "ShoppingBag", description: "Footwear, athletic shoes and sneaker boutiques.", sortOrder: 106, aliases: ["shoe store", "sneakers", "shoes"]},
  {slug: "jewelry-watches", name: "Jewelry & Watches", group: "Shopping & Retail", icon: "Gem", description: "Jewelry boutiques, watch retailers, repairs, and custom jewelry makers.", sortOrder: 29, aliases: ["jeweler", "jeweller", "jewelry", "watch repair"]},
  {slug: "furniture-home-goods", name: "Furniture & Home Goods", group: "Shopping & Retail", icon: "Sofa", description: "Furniture stores, home decor retailers, and independent home-goods shops.", sortOrder: 30, aliases: ["furniture", "mattress", "home decor", "furniture & home decor"]},
  {slug: "hardware-building-supplies", name: "Hardware & Building Supplies", group: "Shopping & Retail", icon: "Hammer", description: "Hardware stores, lumber yards, and building-material suppliers.", sortOrder: 25, aliases: ["hardware store", "lumber", "building supply"]},
  {slug: "electronics-stores", name: "Electronics Stores", group: "Shopping & Retail", icon: "ShoppingBag", description: "Phones, computers, appliances and consumer electronics.", sortOrder: 107, aliases: ["electronics store", "computer store", "phone store"]},
  {slug: "books-stationery", name: "Books & Stationery", group: "Shopping & Retail", icon: "ShoppingBag", description: "Bookshops, school supplies, stationery and office goods.", sortOrder: 108, aliases: ["bookstore", "bookshop", "stationery", "office supplies"]},
  {slug: "thrift-consignment", name: "Thrift & Consignment", group: "Shopping & Retail", icon: "ShoppingBag", description: "Secondhand goods, vintage clothing and resale shops.", sortOrder: 109, aliases: ["thrift shop", "thrift store", "consignment", "vintage store"]},

  // Hotels & Travel
  {slug: "hotels-guest-houses", name: "Hotels & Guest Houses", group: "Hotels & Travel", icon: "BedDouble", description: "Hotels, inns, lodges, and guest houses for overnight stays.", sortOrder: 15, aliases: ["hotel", "resort", "accommodation", "hotels & resorts", "guesthouse", "guest house", "inn"]},
  {slug: "vacation-rentals", name: "Vacation Rentals", group: "Hotels & Travel", icon: "House", description: "Vacation homes, short-term rentals, and managed lodging properties.", sortOrder: 16, aliases: ["vacation rental", "airbnb", "villa", "holiday rental"]},
  {slug: "motels-bed-breakfasts", name: "Motels & Bed and Breakfasts", group: "Hotels & Travel", icon: "BedDouble", description: "Roadside motels and small bed and breakfast properties.", sortOrder: 110, aliases: ["bed and breakfast", "motel"]},
  {slug: "travel-agencies", name: "Travel Agencies", group: "Hotels & Travel", icon: "BedDouble", description: "Vacation planning, group travel and cruise booking.", sortOrder: 111, aliases: ["travel agent", "travel agency", "cruise booking"]},
  {slug: "tour-operators", name: "Tour Operators", group: "Hotels & Travel", icon: "Plane", description: "Guided tours, sightseeing operators, and destination experiences.", sortOrder: 17, aliases: ["tour guide", "excursion", "island tour", "sightseeing", "local tours & excursions"]},
  {slug: "campgrounds-rv-parks", name: "Campgrounds & RV Parks", group: "Hotels & Travel", icon: "BedDouble", description: "Campsites, RV hookups and cabins.", sortOrder: 112, aliases: ["campground", "rv park", "campsite"]},
  {slug: "car-rental", name: "Car Rental", group: "Hotels & Travel", icon: "KeyRound", description: "Car-rental agencies, vehicle hires, and short-term transport providers.", sortOrder: 20, aliases: ["car rental", "rental car", "car hire", "car rentals"]},
  {slug: "taxi-transport", name: "Taxi & Transport", group: "Hotels & Travel", icon: "CarTaxiFront", description: "Taxis, rideshare drivers, airport transfers, and local transport services.", sortOrder: 21, aliases: ["taxi", "cab", "private driver", "chauffeur", "limo", "taxis & private drivers", "taxi cab"]},
  {slug: "airport-shuttles", name: "Airport Shuttles", group: "Hotels & Travel", icon: "BedDouble", description: "Airport pickups, transfers and shared shuttles.", sortOrder: 113, aliases: ["airport shuttle", "airport transfer", "airport pickup"]},
  {slug: "airlines-air-charters", name: "Airlines & Air Charters", group: "Hotels & Travel", icon: "BedDouble", description: "Scheduled flights, air taxis and private charters.", sortOrder: 114, aliases: ["airline", "air charter", "air taxi"]},

  // Marine & Island Services
  {slug: "boat-rentals", name: "Boat Rentals", group: "Marine & Island Services", icon: "Ship", description: "Boat hire, pontoons and self-drive rentals.", sortOrder: 115, aliases: ["boat rental", "boat hire", "pontoon hire"]},
  {slug: "fishing-charters", name: "Fishing Charters", group: "Marine & Island Services", icon: "Fish", description: "Guided fishing trips, charter captains, and fishing outfitters.", sortOrder: 19, aliases: ["fishing charter", "fishing guide", "deep sea fishing"]},
  {slug: "diving-snorkeling", name: "Diving & Snorkeling", group: "Marine & Island Services", icon: "Ship", description: "Dive shops, scuba instruction and snorkeling tours.", sortOrder: 116, aliases: ["scuba", "snorkel", "snorkeling", "dive shop"]},
  {slug: "water-sports-boat-charters", name: "Water Sports & Boat Charters", group: "Marine & Island Services", icon: "Ship", description: "Boat charters, kayak outfitters, surf rentals, and water-sport operators.", sortOrder: 18, aliases: ["jet ski", "kayak", "paddleboard", "parasailing", "water sports", "yacht charter", "boat charter"]},
  {slug: "ferries-water-taxis", name: "Ferries & Water Taxis", group: "Marine & Island Services", icon: "Ship", description: "Inter-island ferry routes and water taxi service.", sortOrder: 117, aliases: ["ferry", "ferries", "water taxi", "mailboat"]},
  {slug: "marinas-docks", name: "Marinas & Docks", group: "Marine & Island Services", icon: "Ship", description: "Boat slips, moorings and marina facilities.", sortOrder: 118, aliases: ["marina", "boat slip", "dock rental"]},
  {slug: "marine-boat-repair", name: "Marine & Boat Repair", group: "Marine & Island Services", icon: "Wrench", description: "Boat repair, marine mechanics, hull maintenance, and nautical equipment service.", sortOrder: 27, aliases: ["boat repair", "outboard repair", "marine mechanic", "boat repair & maintenance"]},
  {slug: "marine-supplies", name: "Marine Supplies", group: "Marine & Island Services", icon: "Ship", description: "Boat equipment, fishing tackle, bait and marine parts.", sortOrder: 119, aliases: ["marine supply", "fishing tackle", "bait shop"]},
  {slug: "boat-yacht-sales", name: "Boat & Yacht Sales", group: "Marine & Island Services", icon: "Ship", description: "Boat dealerships, brokers and used yacht listings.", sortOrder: 120, aliases: ["boat dealer", "yacht broker", "boat sales"]},
  {slug: "marine-freight-customs", name: "Marine Freight & Customs", group: "Marine & Island Services", icon: "Ship", description: "Ocean freight, freight forwarding, customs clearance and island shipping.", sortOrder: 121, aliases: ["customs broker", "freight forwarder", "ocean freight", "shop and ship", "boat freight"]},

  // Real Estate & Moving
  {slug: "real-estate-agents", name: "Real Estate Agents", group: "Real Estate & Moving", icon: "Building2", description: "Individual agents who represent buyers and sellers.", sortOrder: 122, aliases: ["realtor", "real estate agent", "estate agent"]},
  {slug: "apartments-rentals", name: "Apartments & Rentals", group: "Real Estate & Moving", icon: "Building2", description: "Apartment communities, long-term rentals and leasing offices.", sortOrder: 123, aliases: ["apartment", "apartments", "leasing office"]},
  {slug: "real-estate-property-management", name: "Real Estate & Property Management", group: "Real Estate & Moving", icon: "Landmark", description: "Real-estate agencies, brokers, and local property-management services.", sortOrder: 31, aliases: ["property manager", "property management", "property management"]},
  {slug: "home-inspectors", name: "Home Inspectors", group: "Real Estate & Moving", icon: "Building2", description: "Residential inspections and property condition reports.", sortOrder: 124, aliases: ["home inspection", "home inspector"]},
  {slug: "appraisal-services", name: "Appraisal Services", group: "Real Estate & Moving", icon: "Building2", description: "Home, land and commercial property valuations.", sortOrder: 125, aliases: ["appraiser", "appraisal"]},
  {slug: "land-surveyors", name: "Land Surveyors", group: "Real Estate & Moving", icon: "Building2", description: "Boundary surveys, plats, topography and site surveys.", sortOrder: 126, aliases: ["surveyor", "land survey", "property survey"]},
  {slug: "commercial-real-estate", name: "Commercial Real Estate", group: "Real Estate & Moving", icon: "Building2", description: "Office, industrial and retail property sales and leasing.", sortOrder: 127, aliases: ["commercial real estate", "office space"]},
  {slug: "interior-design", name: "Interior Design", group: "Real Estate & Moving", icon: "Building2", description: "Interior planning, home staging and design consultations.", sortOrder: 128, aliases: ["interior designer", "home staging"]},
  {slug: "moving-companies", name: "Moving Companies", group: "Real Estate & Moving", icon: "Building2", description: "Local moves, long-distance moving, packing and relocation.", sortOrder: 129, aliases: ["movers", "moving company", "mover", "relocation"]},
  {slug: "self-storage", name: "Self Storage", group: "Real Estate & Moving", icon: "Building2", description: "Storage units, climate-controlled storage and vehicle storage.", sortOrder: 130, aliases: ["storage unit", "self storage", "storage facility"]},

  // Finance & Insurance
  {slug: "banks-credit-unions", name: "Banks & Credit Unions", group: "Finance & Insurance", icon: "Landmark", description: "Bank branches, personal banking and credit unions.", sortOrder: 131, aliases: ["bank", "banking", "credit union"]},
  {slug: "insurance-agencies", name: "Insurance Agencies", group: "Finance & Insurance", icon: "Landmark", description: "Personal, business, life and health insurance agencies.", sortOrder: 132, aliases: ["insurance agent", "insurance agency", "insurance", "car insurance"]},
  {slug: "accounting-bookkeeping", name: "Accounting & Bookkeeping", group: "Finance & Insurance", icon: "Landmark", description: "Accounting firms, CPAs, bookkeeping and payroll.", sortOrder: 133, aliases: ["accountant", "accounting", "bookkeeper", "bookkeeping", "cpa"]},
  {slug: "tax-preparation", name: "Tax Preparation", group: "Finance & Insurance", icon: "Landmark", description: "Individual and business tax return preparation.", sortOrder: 134, aliases: ["tax preparer", "tax service", "tax return"]},
  {slug: "mortgage-lenders", name: "Mortgage Lenders", group: "Finance & Insurance", icon: "Landmark", description: "Home loans, mortgage brokers and refinancing.", sortOrder: 135, aliases: ["mortgage", "mortgage broker", "home loan"]},
  {slug: "financial-planning", name: "Financial Planning", group: "Finance & Insurance", icon: "Landmark", description: "Financial advisers, retirement and investment planning.", sortOrder: 136, aliases: ["financial advisor", "financial adviser", "financial planner"]},
  {slug: "commercial-financing", name: "Commercial Financing", group: "Finance & Insurance", icon: "Landmark", description: "Equipment financing, business lending and invoice factoring.", sortOrder: 137, aliases: ["business loan", "equipment financing", "truck financing", "freight factoring"]},
  {slug: "money-transfer-exchange", name: "Money Transfer & Exchange", group: "Finance & Insurance", icon: "Landmark", description: "Remittances, currency exchange and transfer services.", sortOrder: 138, aliases: ["money transfer", "currency exchange", "remittance"]},
  {slug: "payment-processing", name: "Payment Processing", group: "Finance & Insurance", icon: "Landmark", description: "Card processing, point-of-sale and merchant services.", sortOrder: 139, aliases: ["payment processor", "merchant services", "point of sale"]},
  {slug: "credit-counseling", name: "Credit Counseling", group: "Finance & Insurance", icon: "Landmark", description: "Credit counselors, budgeting and debt education.", sortOrder: 140, aliases: ["credit counseling", "credit counselling", "debt counseling"]},

  // Legal & Business Services
  {slug: "attorneys-law-firms", name: "Attorneys & Law Firms", group: "Legal & Business Services", icon: "Landmark", description: "Legal counsel, consultations and representation.", sortOrder: 141, aliases: ["attorney", "lawyer", "law firm", "legal aid"]},
  {slug: "notaries-documentation", name: "Notaries & Documentation", group: "Legal & Business Services", icon: "Landmark", description: "Notarization, mobile notaries and document services.", sortOrder: 142, aliases: ["notary", "notarize", "mobile notary"]},
  {slug: "business-consulting", name: "Business Consulting", group: "Legal & Business Services", icon: "Landmark", description: "Business planning, strategy and operations consulting.", sortOrder: 143, aliases: ["business consultant", "consulting"]},
  {slug: "staffing-recruiting", name: "Staffing & Recruiting", group: "Legal & Business Services", icon: "Landmark", description: "Job placement, temporary workers and recruitment.", sortOrder: 144, aliases: ["staffing", "recruiter", "temp agency", "employment agency"]},
  {slug: "translation-interpreting", name: "Translation & Interpreting", group: "Legal & Business Services", icon: "Landmark", description: "Document translation and language interpretation.", sortOrder: 145, aliases: ["translator", "interpreter", "translation"]},
  {slug: "security-services", name: "Security Services", group: "Legal & Business Services", icon: "Landmark", description: "Security guards, event security and patrols.", sortOrder: 146, aliases: ["security guard", "security company", "event security"]},
  {slug: "printing-signs", name: "Printing & Signs", group: "Legal & Business Services", icon: "Landmark", description: "Commercial printing, signage, banners and business cards.", sortOrder: 147, aliases: ["printer", "print shop", "sign shop", "printing", "business cards"]},
  {slug: "shipping-couriers", name: "Shipping & Couriers", group: "Legal & Business Services", icon: "Landmark", description: "Parcels, mailing centers, local delivery and messenger services.", sortOrder: 148, aliases: ["courier", "delivery service", "shipping center", "parcel"]},
  {slug: "warehousing-fulfillment", name: "Warehousing & Fulfillment", group: "Legal & Business Services", icon: "Landmark", description: "Inventory storage, order fulfillment and distribution.", sortOrder: 149, aliases: ["warehouse", "warehousing", "fulfillment", "distribution center"]},
  {slug: "coworking-office-rentals", name: "Coworking & Office Rentals", group: "Legal & Business Services", icon: "Landmark", description: "Shared offices, flexible desks and meeting rooms.", sortOrder: 150, aliases: ["coworking", "co working", "shared office"]},

  // Technology & Marketing
  {slug: "computer-repair", name: "Computer Repair", group: "Technology & Marketing", icon: "Zap", description: "Computer diagnostics, data recovery and laptop repair.", sortOrder: 151, aliases: ["computer repair", "laptop repair", "pc repair"]},
  {slug: "phone-tablet-repair", name: "Phone & Tablet Repair", group: "Technology & Marketing", icon: "Zap", description: "Cracked screens, charging ports and mobile device service.", sortOrder: 152, aliases: ["phone repair", "screen repair", "tablet repair"]},
  {slug: "it-support-networking", name: "IT Support & Networking", group: "Technology & Marketing", icon: "Zap", description: "Managed IT, Wi-Fi installation and technical support.", sortOrder: 153, aliases: ["it support", "managed it", "wifi installation", "computer network"]},
  {slug: "web-design-hosting", name: "Web Design & Hosting", group: "Technology & Marketing", icon: "Zap", description: "Websites, hosting, domain setup and online stores.", sortOrder: 154, aliases: ["web designer", "web design", "website designer", "web hosting"]},
  {slug: "software-ai-services", name: "Software & AI Services", group: "Technology & Marketing", icon: "Zap", description: "App development, AI assistants, business automation and software.", sortOrder: 155, aliases: ["app developer", "software developer", "ai assistant", "ai automation"]},
  {slug: "digital-marketing-seo", name: "Digital Marketing & SEO", group: "Technology & Marketing", icon: "Zap", description: "Search optimization, ads and online customer acquisition.", sortOrder: 156, aliases: ["seo", "digital marketing", "advertising agency"]},
  {slug: "social-media-management", name: "Social Media Management", group: "Technology & Marketing", icon: "Zap", description: "Social strategy, content planning and community management.", sortOrder: 157, aliases: ["social media manager", "social media agency"]},
  {slug: "graphic-design-branding", name: "Graphic Design & Branding", group: "Technology & Marketing", icon: "Zap", description: "Logos, brand identities, graphics and creative studios.", sortOrder: 158, aliases: ["graphic designer", "logo design", "branding"]},
  {slug: "internet-telecom", name: "Internet & Telecom", group: "Technology & Marketing", icon: "Zap", description: "Broadband, fiber, cellular and business communications.", sortOrder: 159, aliases: ["internet provider", "broadband", "fiber internet", "telecom"]},
  {slug: "audio-video-installation", name: "Audio & Video Installation", group: "Technology & Marketing", icon: "Zap", description: "Home theaters, sound systems and conference room setups.", sortOrder: 160, aliases: ["home theater", "audio installation", "av installer"]},

  // Entertainment & Events
  {slug: "nightclubs-live-music", name: "Nightclubs & Live Music", group: "Entertainment & Events", icon: "Ticket", description: "Nightclubs, live performances and music venues.", sortOrder: 161, aliases: ["nightclub", "nightclubs", "live music", "dance club"]},
  {slug: "event-venues", name: "Event Venues", group: "Entertainment & Events", icon: "Ticket", description: "Banquet halls, reception venues and private event spaces.", sortOrder: 162, aliases: ["venue", "event space", "banquet hall", "wedding venue"]},
  {slug: "wedding-event-planners", name: "Wedding & Event Planners", group: "Entertainment & Events", icon: "Ticket", description: "Wedding coordination, parties and corporate event planning.", sortOrder: 163, aliases: ["wedding planner", "event planner"]},
  {slug: "djs-entertainers", name: "DJs & Entertainers", group: "Entertainment & Events", icon: "Ticket", description: "DJs, bands, performers and party entertainment.", sortOrder: 164, aliases: ["dj", "djs", "wedding band", "entertainer"]},
  {slug: "photographers", name: "Photographers", group: "Entertainment & Events", icon: "Ticket", description: "Portrait, wedding, product and event photography.", sortOrder: 165, aliases: ["photographer", "photography", "headshots"]},
  {slug: "videographers-production", name: "Videographers & Production", group: "Entertainment & Events", icon: "Ticket", description: "Video shoots, event recording and production studios.", sortOrder: 166, aliases: ["videographer", "video production"]},
  {slug: "party-equipment-rentals", name: "Party Equipment Rentals", group: "Entertainment & Events", icon: "Ticket", description: "Tents, chairs, tables, inflatables and party supplies.", sortOrder: 167, aliases: ["party rental", "tent rental", "bounce house"]},
  {slug: "decor-balloons", name: "Decor & Balloons", group: "Entertainment & Events", icon: "Ticket", description: "Balloon arches, backdrops and event decorating.", sortOrder: 168, aliases: ["balloon", "balloons", "event decorator"]},
  {slug: "movies-theaters", name: "Movies & Theaters", group: "Entertainment & Events", icon: "Ticket", description: "Cinemas, theater productions and performing arts spaces.", sortOrder: 169, aliases: ["cinema", "movie theater", "theatre"]},
  {slug: "attractions-games", name: "Attractions & Games", group: "Entertainment & Events", icon: "Ticket", description: "Family entertainment, arcades, bowling and escape rooms.", sortOrder: 170, aliases: ["arcade", "bowling", "escape room", "amusement park"]},

  // Education & Family Care
  {slug: "childcare-preschools", name: "Childcare & Preschools", group: "Education & Family Care", icon: "Landmark", description: "Daycare centers, nursery schools and early learning.", sortOrder: 171, aliases: ["daycare", "childcare", "child care", "preschool"]},
  {slug: "schools-academies", name: "Schools & Academies", group: "Education & Family Care", icon: "Landmark", description: "Primary, secondary and independent schools.", sortOrder: 172, aliases: ["school", "academy"]},
  {slug: "tutoring-test-prep", name: "Tutoring & Test Prep", group: "Education & Family Care", icon: "Landmark", description: "Academic tutors, exam preparation and learning support.", sortOrder: 173, aliases: ["tutor", "tutoring", "test prep"]},
  {slug: "trade-vocational-schools", name: "Trade & Vocational Schools", group: "Education & Family Care", icon: "Landmark", description: "Skills training, apprenticeships and certificate programs.", sortOrder: 174, aliases: ["trade school", "vocational school"]},
  {slug: "driving-cdl-schools", name: "Driving & CDL Schools", group: "Education & Family Care", icon: "Landmark", description: "Driving lessons, driver education and commercial license training.", sortOrder: 175, aliases: ["driving school", "cdl school", "cdl training", "truck driving school"]},
  {slug: "colleges-universities", name: "Colleges & Universities", group: "Education & Family Care", icon: "Landmark", description: "Colleges, universities and continuing education.", sortOrder: 176, aliases: ["college", "university"]},
  {slug: "music-art-lessons", name: "Music & Art Lessons", group: "Education & Family Care", icon: "Landmark", description: "Music teachers, art classes and private instruction.", sortOrder: 177, aliases: ["piano lessons", "music lessons", "art class"]},
  {slug: "in-home-care", name: "In-Home Care", group: "Education & Family Care", icon: "Landmark", description: "Home health aides, personal care and caregiver services.", sortOrder: 178, aliases: ["home care", "home health", "caregiver"]},
  {slug: "senior-living", name: "Senior Living", group: "Education & Family Care", icon: "Landmark", description: "Assisted living, nursing homes and senior communities.", sortOrder: 179, aliases: ["assisted living", "nursing home", "senior care"]},
  {slug: "nannies-babysitters", name: "Nannies & Babysitters", group: "Education & Family Care", icon: "Landmark", description: "In-home childcare, babysitting and nanny agencies.", sortOrder: 180, aliases: ["nanny", "babysitter", "babysitting"]},

  // Pets & Animal Care
  {slug: "veterinary-clinics", name: "Veterinary Clinics", group: "Pets & Animal Care", icon: "Building2", description: "Veterinarians, animal hospitals and pet checkups.", sortOrder: 181, aliases: ["vet", "veterinarian", "animal hospital"]},
  {slug: "pet-grooming", name: "Pet Grooming", group: "Pets & Animal Care", icon: "Building2", description: "Dog grooming, bathing, haircuts and nail trimming.", sortOrder: 182, aliases: ["pet groomer", "dog grooming", "pet grooming", "dog groomer"]},
  {slug: "pet-boarding-daycare", name: "Pet Boarding & Daycare", group: "Pets & Animal Care", icon: "Building2", description: "Overnight boarding, kennels and dog daycare.", sortOrder: 183, aliases: ["kennel", "pet boarding", "dog boarding", "dog daycare"]},
  {slug: "pet-sitting-walking", name: "Pet Sitting & Walking", group: "Pets & Animal Care", icon: "Building2", description: "Dog walking, home visits and pet sitting.", sortOrder: 184, aliases: ["dog walker", "pet sitter", "dog walking"]},
  {slug: "dog-training", name: "Dog Training", group: "Pets & Animal Care", icon: "Building2", description: "Obedience classes, puppy training and behavior support.", sortOrder: 185, aliases: ["dog training", "dog trainer"]},
  {slug: "pet-stores", name: "Pet Stores", group: "Pets & Animal Care", icon: "Building2", description: "Pet food, supplies, toys and accessories.", sortOrder: 186, aliases: ["pet shop", "pet store", "pet supplies"]},
  {slug: "animal-shelters-rescues", name: "Animal Shelters & Rescues", group: "Pets & Animal Care", icon: "Building2", description: "Animal adoption, shelters and rescue organizations.", sortOrder: 187, aliases: ["animal shelter", "pet adoption", "animal rescue"]},
  {slug: "pet-transport", name: "Pet Transport", group: "Pets & Animal Care", icon: "Building2", description: "Pet relocation, animal transport and pet taxis.", sortOrder: 188, aliases: ["pet transport", "pet taxi"]},
  {slug: "equestrian-services", name: "Equestrian Services", group: "Pets & Animal Care", icon: "Building2", description: "Stables, horse boarding, riding lessons and farriers.", sortOrder: 189, aliases: ["horse boarding", "stable", "farrier"]},
  {slug: "aquariums-pond-care", name: "Aquariums & Pond Care", group: "Pets & Animal Care", icon: "Building2", description: "Aquarium shops, tank maintenance and pond services.", sortOrder: 190, aliases: ["aquarium", "fish tank", "pond service"]},

  // Industry & Agriculture
  {slug: "farms-growers", name: "Farms & Growers", group: "Industry & Agriculture", icon: "Hammer", description: "Produce farms, nurseries, growers and farm stands.", sortOrder: 191, aliases: ["farm", "grower", "farm stand"]},
  {slug: "farm-feed-supplies", name: "Farm & Feed Supplies", group: "Industry & Agriculture", icon: "Hammer", description: "Livestock feed, seed, fertilizer and farm supplies.", sortOrder: 192, aliases: ["feed store", "farm supply", "livestock feed"]},
  {slug: "equipment-rentals", name: "Equipment Rentals", group: "Industry & Agriculture", icon: "Hammer", description: "Construction machinery, tools and heavy equipment rentals.", sortOrder: 193, aliases: ["equipment rental", "tool rental", "excavator rental"]},
  {slug: "heavy-equipment-repair", name: "Heavy Equipment Repair", group: "Industry & Agriculture", icon: "Hammer", description: "Construction equipment, tractor and machinery repair.", sortOrder: 194, aliases: ["heavy equipment repair", "tractor repair"]},
  {slug: "welding-fabrication", name: "Welding & Fabrication", group: "Industry & Agriculture", icon: "Hammer", description: "Mobile welding, steel work and metal fabrication.", sortOrder: 195, aliases: ["welder", "welding", "metal fabrication"]},
  {slug: "manufacturing", name: "Manufacturing", group: "Industry & Agriculture", icon: "Hammer", description: "Production facilities, machine shops and custom manufacturing.", sortOrder: 196, aliases: ["manufacturer", "machine shop", "manufacturing"]},
  {slug: "industrial-supplies", name: "Industrial Supplies", group: "Industry & Agriculture", icon: "Hammer", description: "Industrial distributors, safety supplies and replacement parts.", sortOrder: 197, aliases: ["industrial supply", "industrial parts", "safety supply"]},
  {slug: "sand-gravel-aggregates", name: "Sand, Gravel & Aggregates", group: "Industry & Agriculture", icon: "Hammer", description: "Quarries, sand pits, gravel yards and landscape materials.", sortOrder: 198, aliases: ["quarry", "sand pit", "gravel yard", "aggregate supplier"]},
  {slug: "oilfield-energy-services", name: "Oilfield & Energy Services", group: "Industry & Agriculture", icon: "Hammer", description: "Oilfield service companies, rig support and field logistics.", sortOrder: 199, aliases: ["oilfield", "oil field", "rig service"]},
  {slug: "waste-recycling", name: "Waste & Recycling", group: "Industry & Agriculture", icon: "Hammer", description: "Recycling centers, scrap yards and waste collection.", sortOrder: 200, aliases: ["recycling", "scrap yard", "waste collection"]},

  // Community & Everyday Services
  {slug: "laundry-dry-cleaning", name: "Laundry & Dry Cleaning", group: "Community & Everyday Services", icon: "Sparkles", description: "Laundromats, wash and fold, pressing and dry cleaning.", sortOrder: 201, aliases: ["laundromat", "laundry", "dry cleaner", "dry cleaning"]},
  {slug: "tailors-alterations", name: "Tailors & Alterations", group: "Community & Everyday Services", icon: "Sparkles", description: "Clothing alterations, sewing and custom tailoring.", sortOrder: 202, aliases: ["tailor", "alterations", "seamstress"]},
  {slug: "shoe-leather-repair", name: "Shoe & Leather Repair", group: "Community & Everyday Services", icon: "Sparkles", description: "Shoe repair, leather care and bag repairs.", sortOrder: 203, aliases: ["cobbler", "shoe repair", "leather repair"]},
  {slug: "funeral-memorial-services", name: "Funeral & Memorial Services", group: "Community & Everyday Services", icon: "Sparkles", description: "Funeral homes, cremation and memorial planning.", sortOrder: 204, aliases: ["funeral home", "cremation", "memorial service"]},
  {slug: "places-of-worship", name: "Places of Worship", group: "Community & Everyday Services", icon: "Sparkles", description: "Churches, mosques, temples and congregations.", sortOrder: 205, aliases: ["church", "mosque", "temple", "synagogue"]},
  {slug: "nonprofits-charities", name: "Nonprofits & Charities", group: "Community & Everyday Services", icon: "Sparkles", description: "Volunteer groups, charitable services and foundations.", sortOrder: 206, aliases: ["nonprofit", "charity", "volunteer"]},
  {slug: "community-centers", name: "Community Centers", group: "Community & Everyday Services", icon: "Sparkles", description: "Neighborhood programs, clubs and community spaces.", sortOrder: 207, aliases: ["community center", "community centre"]},
  {slug: "libraries-museums", name: "Libraries & Museums", group: "Community & Everyday Services", icon: "Sparkles", description: "Public libraries, galleries and local museums.", sortOrder: 208, aliases: ["library", "museum", "art gallery"]},
  {slug: "public-services", name: "Public Services", group: "Community & Everyday Services", icon: "Sparkles", description: "Local government offices, public agencies and civic services.", sortOrder: 209, aliases: ["government office", "town hall", "public service"]},
  {slug: "postal-services", name: "Postal Services", group: "Community & Everyday Services", icon: "Sparkles", description: "Post offices, mailboxes and postal counters.", sortOrder: 210, aliases: ["post office", "postal service", "mailbox"]},
  ...specialties,
];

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
export function missingCategories(existing: CategoryKey[]) {
  const slugs = new Set(existing.map(c => c.slug?.toLowerCase()));
  const names = new Set(existing.map(c => normalizeCategory(c.name)));
  return catalog.filter(c => !slugs.has(c.slug) && !names.has(normalizeCategory(c.name)));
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
  const terms = normalizeCategory(query).split(" ").filter(term => term && !["and", "near", "me", "in"].includes(term));
  if (!terms.length) return true;
  const entry = catalogEntry(category);
  const haystack = normalizeCategory([category.name, category.slug, entry?.group,
    category.description, ...(entry?.aliases ?? [])].join(" ")).split(" ");
  return terms.every(term => haystack.some(word => word.startsWith(term)));
}
