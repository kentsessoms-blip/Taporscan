import "dotenv/config";
import bcrypt from "bcryptjs";
import { closeDb, getDb } from "../lib/db";
import * as s from "../lib/db/schema";
import { newId } from "../lib/ids";
import { calculateTapScore } from "../lib/tapscore";

const db = getDb();

const now = Date.now();
const day = 86_400_000;
const ago = (days: number) => new Date(now - days * day);

function hours(open = "08:00", close = "17:00", closed: string[] = ["Sunday"]): s.HoursEntry[] {
  return ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((dayName) => ({
    day: dayName,
    open,
    close,
    closed: closed.includes(dayName),
  }));
}

function socials(query: string): s.LinkEntry[] {
  const q = encodeURIComponent(query);
  return [
    { label: "Google Business Profile", url: `https://www.google.com/maps/search/?api=1&query=${q}`, handle: "Google" },
    { label: "Yelp", url: `https://www.yelp.com/search?find_desc=${q}`, handle: "Yelp" },
    { label: "Facebook", url: `https://www.facebook.com/search/top?q=${q}`, handle: "Facebook" },
    { label: "Instagram", url: "https://www.instagram.com/", handle: "Instagram" },
  ];
}

function directories(name: string, rating: number, reviews: number): s.DirectoryEntry[] {
  const google = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}`;
  const yelp = `https://www.yelp.com/search?find_desc=${encodeURIComponent(name)}`;
  const facebook = `https://www.facebook.com/search/top?q=${encodeURIComponent(name)}`;
  const bing = `https://www.bing.com/search?q=${encodeURIComponent(name)}`;
  return [
    { platform: "Google", url: google, reviewUrl: google, rating, reviewCount: reviews },
    { platform: "Yelp", url: yelp, reviewUrl: yelp, rating: Math.max(4.2, rating - 0.1), reviewCount: Math.round(reviews * 0.7) },
    { platform: "Facebook", url: facebook, reviewUrl: facebook, rating: 5, reviewCount: Math.round(reviews * 0.35) },
    { platform: "Bing", url: bing, reviewUrl: bing, rating, reviewCount: Math.round(reviews * 0.25) },
    { platform: "Yahoo", url: `https://search.yahoo.com/search?p=${encodeURIComponent(name)}`, reviewUrl: `https://search.yahoo.com/search?p=${encodeURIComponent(name)}`, rating: Math.max(4.1, rating - 0.2), reviewCount: Math.round(reviews * 0.15) },
    { platform: "Tripadvisor", url: `https://www.tripadvisor.com/Search?q=${encodeURIComponent(name)}`, reviewUrl: `https://www.tripadvisor.com/Search?q=${encodeURIComponent(name)}`, rating: Math.max(4.0, rating - 0.2), reviewCount: Math.round(reviews * 0.12) },
  ];
}

const categories = [
  { slug: "solar-energy", name: "Solar & Energy", icon: "Sun", description: "Solar installers, battery storage, EV chargers, and energy audits for homes and small businesses.", featured: true, sortOrder: 1 },
  { slug: "dental", name: "Dental", icon: "Stethoscope", description: "General dentistry, hygiene, orthodontics, and emergency dental care.", featured: true, sortOrder: 2 },
  { slug: "coffee-cafes", name: "Coffee & Cafes", icon: "Coffee", description: "Independent coffee shops, roasters, bakeries, and places to meet a neighbor.", featured: true, sortOrder: 3 },
  { slug: "auto-repair", name: "Auto Repair", icon: "Car", description: "Mechanics, body shops, tire shops, and maintenance specialists.", featured: true, sortOrder: 4 },
  { slug: "hvac-heating", name: "HVAC & Heating", icon: "Wind", description: "Heating, ventilation, air conditioning, and indoor air quality.", featured: true, sortOrder: 5 },
  { slug: "roofing", name: "Roofing", icon: "Home", description: "Roof repair, replacement, storm damage, and gutter services.", featured: true, sortOrder: 6 },
  { slug: "garden-landscaping", name: "Garden & Landscaping", icon: "Flower2", description: "Landscape design, maintenance, native gardens, and outdoor care.", featured: true, sortOrder: 7 },
  { slug: "plumbing", name: "Plumbing", icon: "Wrench", description: "Plumbers for leaks, water heaters, drains, and repiping.", featured: true, sortOrder: 8 },
  { slug: "bike-shops", name: "Bike Shops", icon: "Bike", description: "Bike sales, repairs, fittings, and e-bike service.", featured: true, sortOrder: 9 },
  { slug: "flowers-gifts", name: "Flowers & Gifts", icon: "Flower2", description: "Florists, gift shops, and thoughtful local makers.", featured: true, sortOrder: 10 },
  { slug: "fitness-wellness", name: "Fitness & Wellness", icon: "Activity", description: "Physical therapy, studios, trainers, and everyday wellness.", featured: true, sortOrder: 11 },
  { slug: "restaurants", name: "Restaurants", icon: "Utensils", description: "Neighborhood restaurants, takeout, and special-occasion dining.", featured: true, sortOrder: 12 },
];

const cities = [
  { slug: "san-rafael", name: "San Rafael", state: "California", stateCode: "CA", postalCode: "94901", lat: "37.9735", lng: "-122.5311", description: "Marin County's civic and commercial hub, from downtown Fourth Street to the Canal and Terra Linda." },
  { slug: "mill-valley", name: "Mill Valley", state: "California", stateCode: "CA", postalCode: "94941", lat: "37.9060", lng: "-122.5450", description: "A redwood-lined town at the foot of Mount Tamalpais with a walkable downtown and a strong independent streak." },
  { slug: "sausalito", name: "Sausalito", state: "California", stateCode: "CA", postalCode: "94965", lat: "37.8591", lng: "-122.4853", description: "A waterfront town of houseboats, ferries, galleries, and hillside views back toward San Francisco." },
  { slug: "larkspur", name: "Larkspur", state: "California", stateCode: "CA", postalCode: "94939", lat: "37.9341", lng: "-122.5353", description: "Historic downtown Larkspur, the Marin Country Mart, and family-run shops along Magnolia Avenue." },
  { slug: "corte-madera", name: "Corte Madera", state: "California", stateCode: "CA", postalCode: "94925", lat: "37.9255", lng: "-122.5275", description: "A central Marin crossroads with the Town Center, local services, and easy access to the bay." },
  { slug: "novato", name: "Novato", state: "California", stateCode: "CA", postalCode: "94945", lat: "38.1074", lng: "-122.5697", description: "North Marin's largest city, with historic Old Town, family neighborhoods, and open space at the edge." },
  { slug: "fairfax", name: "Fairfax", state: "California", stateCode: "CA", postalCode: "94930", lat: "37.9871", lng: "-122.5886", description: "A small, lively town known for music, bikes, local food, and a fiercely independent main street." },
  { slug: "tiburon", name: "Tiburon", state: "California", stateCode: "CA", postalCode: "94920", lat: "37.8735", lng: "-122.4566", description: "A peninsula town of ferries, waterfront paths, and views across the bay to Angel Island." },
];

type BusinessSeed = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  city: string;
  address: string;
  postalCode: string;
  phone: string;
  email: string;
  website: string;
  cover: string;
  gallery: string[];
  services: s.ServiceEntry[];
  hours: s.HoursEntry[];
  licenseNumber?: string;
  licenseType?: string;
  insuranceCarrier?: string;
  yearsInBusiness: number;
  employees: string;
  serviceArea: string;
  verified: boolean;
  verificationLevel: "NONE" | "BASIC" | "LICENSED" | "INSURED" | "FULL";
  plan: "FREE" | "PRO" | "BUSINESS";
  featured: boolean;
  reviewTarget: number;
  baseRating: number;
  ownerEmail?: string;
  pendingVerification?: boolean;
};

const businessSeeds: BusinessSeed[] = [
  {
    slug: "sunridge-solar",
    name: "Sunridge Solar",
    tagline: "Solar that pays you back — designed, installed, and supported locally.",
    description:
      "Sunridge Solar is a Marin-based design and installation team focused on rooftop solar, battery storage, and EV charging. We handle the site survey, engineering, permits, installation, and monitoring, and we stay available after the system is switched on. Our crew is NABCEP-certified and our work is backed by a 25-year production warranty.",
    category: "solar-energy",
    city: "san-rafael",
    address: "4100 Redwood Highway, Suite 18",
    postalCode: "94903",
    phone: "(415) 555-0142",
    email: "owner@sunridgesolar.com",
    website: "https://sunridgesolar.example.com",
    cover: "/images/businesses/sunridge-solar.webp",
    gallery: ["/images/businesses/sunridge-solar.webp", "/images/businesses/golden-gate-hvac.webp", "/images/businesses/tamalpais-roofing.webp"],
    services: [
      { name: "Rooftop solar design + installation", description: "Site survey, shading analysis, engineering, permits, and installation.", price: "Free site survey" },
      { name: "Battery storage", description: "Backup power and time-of-use storage sized to your home.", price: "From $9,800" },
      { name: "EV charger installation", description: "Level 2 home charging with clean cable routing and permit support.", price: "From $1,200" },
      { name: "System monitoring + service", description: "Production checks, inverter service, and panel cleaning.", price: "Annual plans" },
    ],
    hours: hours("07:30", "17:30", ["Sunday"]),
    licenseNumber: "CSLB 1042387",
    licenseType: "C-46 Solar Contractor",
    insuranceCarrier: "Travelers Commercial",
    yearsInBusiness: 12,
    employees: "11–50",
    serviceArea: "Marin County, Sonoma, and the greater North Bay",
    verified: true,
    verificationLevel: "FULL",
    plan: "BUSINESS",
    featured: true,
    reviewTarget: 58,
    baseRating: 4.9,
    ownerEmail: "owner@sunridgesolar.com",
  },
  {
    slug: "harbor-dental",
    name: "Harbor Dental",
    tagline: "Calm, careful dentistry for the whole family — right on the waterfront.",
    description:
      "Harbor Dental is a patient-first general practice in Sausalito. Our team focuses on preventive care, gentle hygiene, same-day crowns, and clear explanations of every option. We reserve time for emergencies and welcome nervous patients with a slower, judgment-free approach.",
    category: "dental",
    city: "sausalito",
    address: "40 Princess Street",
    postalCode: "94965",
    phone: "(415) 555-0188",
    email: "hello@harbordental.example.com",
    website: "https://harbordental.example.com",
    cover: "/images/businesses/harbor-dental.webp",
    gallery: ["/images/businesses/harbor-dental.webp"],
    services: [
      { name: "Preventive hygiene + exams", description: "Cleanings, digital X-rays, and a clear home-care plan." },
      { name: "Same-day crowns", description: "Scan, design, and mill a ceramic crown in one visit." },
      { name: "Invisalign + clear aligners", description: "Discreet orthodontic treatment for teens and adults." },
      { name: "Emergency dental care", description: "Reserved daily slots for pain, chips, and broken restorations." },
    ],
    hours: hours("08:00", "17:00", ["Saturday", "Sunday"]),
    licenseNumber: "CA Dental 58214",
    licenseType: "DDS",
    insuranceCarrier: "The Dentists Insurance Company",
    yearsInBusiness: 18,
    employees: "11–50",
    serviceArea: "Sausalito, Tiburon, Mill Valley, and southern Marin",
    verified: true,
    verificationLevel: "FULL",
    plan: "PRO",
    featured: true,
    reviewTarget: 34,
    baseRating: 4.9,
  },
  {
    slug: "marin-coffee",
    name: "Marin Coffee Roasters",
    tagline: "Small-batch coffee, warm pastries, and the table you always hope is free.",
    description:
      "We roast in small batches in Mill Valley and serve the kind of café food we want on a slow morning: good bread, seasonal fruit, and a proper espresso. Local beans, reusable cups, and a standing invitation to sit a while.",
    category: "coffee-cafes",
    city: "mill-valley",
    address: "35 Miller Avenue",
    postalCode: "94941",
    phone: "(415) 555-0116",
    email: "hello@marincoffee.example.com",
    website: "https://marincoffee.example.com",
    cover: "/images/businesses/marin-coffee.webp",
    gallery: ["/images/businesses/marin-coffee.webp"],
    services: [
      { name: "Espresso + filter coffee", description: "House blends and rotating single origins, roasted in-house." },
      { name: "Pastries + breakfast", description: "Morning pastries, toast, and seasonal breakfast plates." },
      { name: "Whole-bean subscriptions", description: "Weekly or biweekly bags, delivered locally." },
      { name: "Private cupping events", description: "Small-group tastings for teams and neighborhood groups." },
    ],
    hours: hours("06:30", "16:00", []),
    yearsInBusiness: 9,
    employees: "11–50",
    serviceArea: "Mill Valley and southern Marin",
    verified: true,
    verificationLevel: "BASIC",
    plan: "FREE",
    featured: true,
    reviewTarget: 42,
    baseRating: 4.8,
  },
  {
    slug: "bayview-auto",
    name: "Bayview Auto Care",
    tagline: "Straight answers, careful work, and a shop that respects your time.",
    description:
      "Bayview Auto Care is an independent, family-run repair shop in Corte Madera. We work on domestic and import vehicles, from routine maintenance to diagnostics and major repairs. Every estimate is explained before work begins, and we send photo updates for anything unexpected.",
    category: "auto-repair",
    city: "corte-madera",
    address: "575 Tamal Plaza",
    postalCode: "94925",
    phone: "(415) 555-0173",
    email: "service@bayviewauto.example.com",
    website: "https://bayviewauto.example.com",
    cover: "/images/businesses/bayview-auto.webp",
    gallery: ["/images/businesses/bayview-auto.webp"],
    services: [
      { name: "Diagnostics + check-engine light", description: "Factory-level scan tools and a plain-language explanation." },
      { name: "Brakes + suspension", description: "Pads, rotors, struts, and alignment recommendations." },
      { name: "Routine maintenance", description: "Oil, filters, fluids, tires, and pre-trip inspections." },
      { name: "Pre-purchase inspection", description: "Independent inspection before you buy a used car." },
    ],
    hours: hours("07:30", "17:30", ["Saturday", "Sunday"]),
    licenseNumber: "BAR EL-48213",
    licenseType: "Automotive Repair Dealer",
    insuranceCarrier: "Sentinel Insurance",
    yearsInBusiness: 22,
    employees: "6–10",
    serviceArea: "Corte Madera, Larkspur, Mill Valley, and central Marin",
    verified: true,
    verificationLevel: "LICENSED",
    plan: "FREE",
    featured: true,
    reviewTarget: 27,
    baseRating: 4.7,
  },
  {
    slug: "golden-gate-hvac",
    name: "Golden Gate HVAC",
    tagline: "Comfort that holds up to a Marin summer — and a foggy winter.",
    description:
      "Golden Gate HVAC designs, installs, and services heat pumps, furnaces, mini-splits, and indoor air quality systems. We are a licensed, insured team with a focus on efficient equipment, clean installs, and maintenance plans that keep systems running quietly.",
    category: "hvac-heating",
    city: "novato",
    address: "816 Grant Avenue",
    postalCode: "94945",
    phone: "(415) 555-0199",
    email: "hello@goldengatehvac.example.com",
    website: "https://goldengatehvac.example.com",
    cover: "/images/businesses/golden-gate-hvac.webp",
    gallery: ["/images/businesses/golden-gate-hvac.webp"],
    services: [
      { name: "Heat pump installation", description: "High-efficiency heating and cooling, sized and commissioned properly." },
      { name: "Mini-split systems", description: "Room-by-room comfort for older homes without ductwork." },
      { name: "HVAC repair", description: "Diagnostics, parts, and same-week repair appointments." },
      { name: "Maintenance plans", description: "Seasonal tune-ups, filter changes, and priority scheduling." },
    ],
    hours: hours("07:00", "18:00", ["Sunday"]),
    licenseNumber: "CSLB 987412",
    licenseType: "C-20 HVAC Contractor",
    insuranceCarrier: "State Farm Commercial",
    yearsInBusiness: 15,
    employees: "11–50",
    serviceArea: "Novato, Petaluma, San Rafael, and northern Marin",
    verified: true,
    verificationLevel: "INSURED",
    plan: "PRO",
    featured: true,
    reviewTarget: 31,
    baseRating: 4.8,
  },
  {
    slug: "larkspur-garden",
    name: "Larkspur Garden Co.",
    tagline: "Native plants, edible gardens, and outdoor spaces that belong here.",
    description:
      "We design and care for gardens that use less water and support more life. From a single patio refresh to a full landscape plan, our team works with native plants, drought-tolerant perennials, edible beds, and careful irrigation.",
    category: "garden-landscaping",
    city: "larkspur",
    address: "220 Magnolia Avenue",
    postalCode: "94939",
    phone: "(415) 555-0151",
    email: "garden@larkspurgarden.example.com",
    website: "https://larkspurgarden.example.com",
    cover: "/images/businesses/larkspur-garden.webp",
    gallery: ["/images/businesses/larkspur-garden.webp"],
    services: [
      { name: "Native garden design", description: "Plant palettes, layout, and seasonal color for Marin conditions." },
      { name: "Drip irrigation", description: "Water-wise irrigation design, installation, and repair." },
      { name: "Edible beds", description: "Raised beds, soil prep, and seasonal planting plans." },
      { name: "Garden maintenance", description: "Monthly care for established landscapes and small gardens." },
    ],
    hours: hours("08:00", "16:00", ["Saturday", "Sunday"]),
    yearsInBusiness: 7,
    employees: "2–5",
    serviceArea: "Larkspur, Corte Madera, Kentfield, and Ross",
    verified: true,
    verificationLevel: "BASIC",
    plan: "FREE",
    featured: false,
    reviewTarget: 19,
    baseRating: 4.9,
  },
  {
    slug: "pacific-plumbing",
    name: "Pacific Plumbing",
    tagline: "Leaks, water heaters, and drains handled by a crew that cleans up.",
    description:
      "Pacific Plumbing is a licensed residential and light-commercial plumbing company serving central Marin. We handle leaks, repiping, water heaters, sewer lines, and emergency calls with clear pricing and a real person on the phone.",
    category: "plumbing",
    city: "san-rafael",
    address: "1010 Second Street",
    postalCode: "94901",
    phone: "(415) 555-0134",
    email: "dispatch@pacificplumbing.example.com",
    website: "https://pacificplumbing.example.com",
    cover: "/images/businesses/pacific-plumbing.webp",
    gallery: ["/images/businesses/pacific-plumbing.webp"],
    services: [
      { name: "Emergency leak repair", description: "Same-day response for active leaks and burst pipes." },
      { name: "Water heater replacement", description: "Tank and tankless options with permit and haul-away." },
      { name: "Drain cleaning + sewer camera", description: "Diagnostics before we recommend a repair." },
      { name: "Repiping", description: "Whole-home copper and PEX repipes with minimal disruption." },
    ],
    hours: hours("07:00", "19:00", []),
    licenseNumber: "CSLB 761205",
    licenseType: "C-36 Plumbing Contractor",
    insuranceCarrier: "Hiscox",
    yearsInBusiness: 16,
    employees: "6–10",
    serviceArea: "San Rafael, Larkspur, Corte Madera, and central Marin",
    verified: true,
    verificationLevel: "LICENSED",
    plan: "PRO",
    featured: false,
    reviewTarget: 38,
    baseRating: 4.7,
  },
  {
    slug: "sausalito-bike",
    name: "Sausalito Bike Works",
    tagline: "Repairs, rentals, and honest advice for every kind of ride.",
    description:
      "A neighborhood bike shop for commuters, weekend riders, and e-bike owners. We repair, fit, rent, and sell, and we will tell you when a repair is not worth the money. Drop-off service, quick fixes, and local route advice.",
    category: "bike-shops",
    city: "sausalito",
    address: "10 Bridgeway",
    postalCode: "94965",
    phone: "(415) 555-0166",
    email: "ride@sausalitobike.example.com",
    website: "https://sausalitobike.example.com",
    cover: "/images/businesses/sausalito-bike.webp",
    gallery: ["/images/businesses/sausalito-bike.webp"],
    services: [
      { name: "Tune-ups + repairs", description: "Drivetrain, brakes, wheels, and suspension service." },
      { name: "E-bike diagnostics", description: "Battery, motor, and controller checks for major brands." },
      { name: "Bike fitting", description: "Comfort and performance fittings for road, gravel, and city bikes." },
      { name: "Rentals", description: "Hybrid, e-bike, and kid trailer rentals by the day." },
    ],
    hours: hours("09:00", "18:00", ["Monday"]),
    yearsInBusiness: 11,
    employees: "2–5",
    serviceArea: "Sausalito, Mill Valley, and the Marin Headlands",
    verified: true,
    verificationLevel: "BASIC",
    plan: "FREE",
    featured: false,
    reviewTarget: 24,
    baseRating: 4.8,
  },
  {
    slug: "bloom-florist",
    name: "Bloom Florist",
    tagline: "Seasonal flowers, arranged like they came from someone's garden.",
    description:
      "Bloom is a small flower studio in San Rafael specializing in garden-style arrangements, weddings, and weekly subscriptions. We source seasonal stems from local growers when possible and deliver across central Marin.",
    category: "flowers-gifts",
    city: "san-rafael",
    address: "1550 Fourth Street",
    postalCode: "94901",
    phone: "(415) 555-0121",
    email: "hello@bloomflorist.example.com",
    website: "https://bloomflorist.example.com",
    cover: "/images/businesses/bloom-florist.webp",
    gallery: ["/images/businesses/bloom-florist.webp"],
    services: [
      { name: "Seasonal bouquets", description: "Garden-style arrangements made with what is best that week." },
      { name: "Wedding + event flowers", description: "Full-service floral design for intimate and large events." },
      { name: "Weekly subscriptions", description: "A standing arrangement for home or office." },
      { name: "Local delivery", description: "Same-day delivery across central Marin when ordered by noon." },
    ],
    hours: hours("09:00", "17:00", ["Sunday"]),
    yearsInBusiness: 6,
    employees: "2–5",
    serviceArea: "San Rafael, Larkspur, Corte Madera, and Kentfield",
    verified: false,
    verificationLevel: "NONE",
    plan: "FREE",
    featured: false,
    reviewTarget: 21,
    baseRating: 4.8,
    pendingVerification: true,
  },
  {
    slug: "north-bay-pt",
    name: "North Bay Physical Therapy",
    tagline: "One-on-one care for the way you actually move.",
    description:
      "North Bay PT is a clinician-owned practice focused on orthopedic rehabilitation, sports recovery, and balance for older adults. Every visit includes hands-on treatment and a clear home program — not a handoff to an aide.",
    category: "fitness-wellness",
    city: "san-rafael",
    address: "750 Las Gallinas Avenue",
    postalCode: "94903",
    phone: "(415) 555-0190",
    email: "frontdesk@northbaypt.example.com",
    website: "https://northbaypt.example.com",
    cover: "/images/businesses/north-bay-pt.webp",
    gallery: ["/images/businesses/north-bay-pt.webp"],
    services: [
      { name: "Orthopedic physical therapy", description: "Post-surgical rehab, back pain, shoulders, and knees." },
      { name: "Sports recovery", description: "Return-to-sport testing and progressive loading." },
      { name: "Balance + fall prevention", description: "Strength and confidence for older adults." },
      { name: "Dry needling", description: "Trigger-point treatment as part of a broader plan." },
    ],
    hours: hours("07:00", "18:00", ["Saturday", "Sunday"]),
    licenseNumber: "PT 41829",
    licenseType: "Physical Therapist",
    insuranceCarrier: "CPH & Associates",
    yearsInBusiness: 10,
    employees: "6–10",
    serviceArea: "San Rafael, Terra Linda, and northern Marin",
    verified: true,
    verificationLevel: "INSURED",
    plan: "FREE",
    featured: false,
    reviewTarget: 18,
    baseRating: 4.9,
  },
  {
    slug: "willow-room",
    name: "The Willow Room",
    tagline: "A neighborhood table for long dinners and good company.",
    description:
      "The Willow Room is a small, seasonal restaurant in Fairfax with a wood-fired menu, natural wine, and a patio built for lingering. We change the menu often, cook with local farms, and keep a few seats open for walk-ins.",
    category: "restaurants",
    city: "fairfax",
    address: "48 Bolinas Road",
    postalCode: "94930",
    phone: "(415) 555-0177",
    email: "hello@willowroom.example.com",
    website: "https://willowroom.example.com",
    cover: "/images/businesses/willow-room.webp",
    gallery: ["/images/businesses/willow-room.webp"],
    services: [
      { name: "Seasonal dinner", description: "Wood-fired plates, local produce, and a changing menu." },
      { name: "Natural wine list", description: "Small-production wines by the glass and bottle." },
      { name: "Private events", description: "Buyouts and set menus for 12–30 guests." },
      { name: "Patio dining", description: "Covered outdoor tables, first come first served." },
    ],
    hours: hours("17:00", "22:00", ["Monday", "Tuesday"]),
    yearsInBusiness: 5,
    employees: "11–50",
    serviceArea: "Fairfax, San Anselmo, and central Marin",
    verified: true,
    verificationLevel: "BASIC",
    plan: "FREE",
    featured: false,
    reviewTarget: 46,
    baseRating: 4.7,
  },
  {
    slug: "tamalpais-roofing",
    name: "Tamalpais Roofing",
    tagline: "Roofs that handle a wet winter — installed by a crew that shows up.",
    description:
      "Tamalpais Roofing is a licensed roofing contractor serving southern and central Marin. We repair storm damage, replace aging roofs, install gutters, and inspect before a sale. Every proposal includes photos, a written scope, and a realistic schedule.",
    category: "roofing",
    city: "mill-valley",
    address: "15 Throckmorton Avenue",
    postalCode: "94941",
    phone: "(415) 555-0182",
    email: "office@tamalpaisroofing.example.com",
    website: "https://tamalpaisroofing.example.com",
    cover: "/images/businesses/tamalpais-roofing.webp",
    gallery: ["/images/businesses/tamalpais-roofing.webp", "/images/businesses/golden-gate-hvac.webp"],
    services: [
      { name: "Roof replacement", description: "Asphalt shingle, standing seam metal, and flat roof systems." },
      { name: "Storm damage repair", description: "Leak diagnosis, temporary protection, and permanent repair." },
      { name: "Gutters + drainage", description: "Seamless gutters, downspouts, and drainage improvements." },
      { name: "Roof inspections", description: "Pre-sale and maintenance inspections with photo reports." },
    ],
    hours: hours("07:30", "17:00", ["Sunday"]),
    licenseNumber: "CSLB 923881",
    licenseType: "C-39 Roofing Contractor",
    insuranceCarrier: "Nationwide Commercial",
    yearsInBusiness: 14,
    employees: "6–10",
    serviceArea: "Mill Valley, Sausalito, Tiburon, and southern Marin",
    verified: true,
    verificationLevel: "LICENSED",
    plan: "PRO",
    featured: true,
    reviewTarget: 26,
    baseRating: 4.8,
  },
];

const sunridgeAuthors = [
  "Alicia Moreno", "Ben Carter", "Carla Jensen", "David Wu", "Elena Rossi", "Frank Delgado",
  "Grace Kim", "Henry Patel", "Isabel Torres", "James O'Brien", "Katie Nguyen", "Luis Herrera",
  "Maya Friedman", "Noah Williams", "Olivia Chen", "Pablo Ruiz", "Quinn Murphy", "Rachel Cohen",
  "Samir Shah", "Teresa Alvarez", "Umar Hassan", "Valerie Brooks", "Wes Anderson", "Ximena Lopez",
  "Yara Haddad", "Zach Miller", "Abby Thompson", "Brian Park", "Carmen Flores", "Daniel Reed",
  "Emma Larson", "Felix Grant", "Gina Bianchi", "Harper Lee", "Ivan Petrov", "Julia Santos",
  "Kevin Tran", "Leah Rosenberg", "Marco Silva", "Nina Patel", "Owen Hughes", "Priya Raman",
  "Rafael Mendoza", "Sofia Rossi", "Tom Becker", "Uma Desai", "Victor Cruz", "Wendy Chang",
  "Xander Cole", "Yvonne Price", "Zoe Martin", "Aaron Blake", "Bella Nguyen", "Carlos Vega",
  "Dana Whitfield", "Eli Brooks", "Fiona Walsh", "Gabe Morales",
];

const sunridgeTemplates = [
  "The crew arrived on time, walked me through the layout, and left the site cleaner than they found it. Our first full month of production beat the estimate.",
  "I got three quotes and Sunridge was the only company that actually got on the roof before promising anything. The install was tidy and the monitoring app is easy to use.",
  "From permit to inspection, communication was excellent. They sent photos at every stage and never tried to upsell me on equipment I did not need.",
  "We added a battery during the install and it has already carried us through two outages. The electrician explained the panel work clearly.",
  "The team was careful with our old tile roof and coordinated the roofing work without cutting corners. The finished system looks clean from the street.",
  "A panel stopped producing after a year and they diagnosed it remotely, sent a tech, and fixed it under warranty. That kind of follow-through is rare.",
  "The site survey was thorough and the proposal was the easiest to understand. No pressure, no hidden fees, and the timeline held.",
  "Our roof is shaded in the afternoon and they designed around it instead of pretending the numbers were better than they were. Honest work.",
  "The install crew was respectful of our kids and dog, covered the floors, and cleaned up every day. The system has been flawless.",
  "I appreciate that they used local electricians and pulled every permit. The inspection passed on the first visit.",
  "They handled the HOA paperwork for us and kept us updated while the approval was pending. That saved a lot of stress.",
  "The battery backup was sized correctly for our critical circuits. We tested it together before the crew left and it worked exactly as promised.",
  "Our electric bill dropped in the first month and the monitoring dashboard is clear enough that I actually check it. Great experience overall.",
  "They came back after the rainy season to check the roof penetrations and clean the panels. No charge, no sales pitch.",
  "The proposal included a production guarantee and a clear explanation of the warranty. I felt informed rather than sold to.",
  "The crew found a small roof issue during installation and fixed it before it became a leak. They sent photos and explained the repair.",
  "I called after a neighbor's tree dropped debris on the array. They came out the next morning, checked everything, and cleared it safely.",
  "The design team was patient with my questions and revised the layout twice without making me feel rushed. The final system is exactly what we wanted.",
  "Installation took two days, and the crew kept us informed about the schedule. The app handoff was thorough.",
  "They were honest that a battery did not make financial sense for our usage yet. I appreciated that more than a bigger sale.",
  "The system is quiet, clean, and producing well. The crew even repainted the conduit to match the house.",
  "Sunridge coordinated with our roofer and our electrician so we did not have to manage three schedules. That alone was worth it.",
  "The monitoring alert caught a loose connection before it became a bigger problem. They scheduled the fix quickly.",
  "We have had the system for two years and it is still producing within a few percent of the original estimate. No surprises.",
  "The crew explained how to shut the system down safely and what to do before a power outage. Practical, not just technical.",
  "They showed up when they said they would, which sounds simple but was not true of the other companies we called.",
  "The panel layout looks intentional rather than crammed on. The curb appeal is better than I expected.",
  "The quote was detailed, the permit was handled, and the inspection was scheduled without me chasing anyone. Very professional.",
  "I had a lot of questions about fire setbacks and roof load. They answered every one with code references and patience.",
  "The install crew was careful with our garden and replanted a few plants they had to move. Small thing, big impression.",
  "Our system came with a clear maintenance schedule and a local phone number that a person actually answers.",
  "The battery switchover is fast enough that my home office never noticed the last outage. Exactly what I needed.",
  "They helped us compare financing options without pushing the one with the biggest commission. That built trust.",
  "The final walkthrough was detailed, and they left a binder with permits, warranty info, and shutdown instructions.",
  "A small leak appeared near a roof mount after a storm. They came out, resealed it, and checked every other penetration.",
  "The crew was professional, friendly, and clearly experienced with older Marin homes. They knew where the surprises usually are.",
  "They were upfront about the timeline and the one weather delay. The communication was better than most contractors I have hired.",
  "The system was sized for our actual usage, not the biggest system they could sell. That is why I recommend them.",
  "The app is useful and the monthly production report is easy to read. I like seeing the offset against our bill.",
  "They replaced an old inverter under warranty and upgraded the monitoring at the same time. No drama, no surprise invoice.",
  "I referred two neighbors and both had the same experience. The crew is consistent.",
  "The crew wore shoe covers, protected the furniture, and vacuumed before they left. It felt like a professional operation.",
  "The proposal included a shade study and a clear payback range, not just a best-case number.",
  "They came back to check the system after the first heat wave and made a small settings adjustment. Proactive service.",
  "The install was completed while we were at work, and the photo updates made it easy to follow along.",
  "They were honest about the condition of our electrical panel and gave us a separate quote instead of bundling it in.",
  "The system has produced every month, including the foggy ones, and the monitoring is accurate against our utility meter.",
  "The team was patient with my mother, who is hard of hearing, and explained everything twice without rushing.",
  "They handled the city permit and the utility interconnection, which was the part I was dreading most.",
  "The workmanship is clean, the conduit runs are straight, and the roof looks like it was not disturbed.",
  "They gave us a realistic production estimate instead of an inflated one. We are ahead of it, which feels great.",
  "The crew was careful with our dog and closed the gate every time. It sounds small, but it mattered.",
  "The system paid for itself faster than we expected, and the annual service visit is quick and useful.",
  "They diagnosed a monitoring issue that turned out to be our Wi-Fi, not the solar. No charge, no pressure.",
  "The install was smooth, the inspection passed, and the app was set up before they left. Exactly what was promised.",
  "We had a tight timeline before a home sale and they worked with our agent and inspector. That flexibility was huge.",
  "The crew found a cracked vent boot during the install and replaced it. I would never have known.",
  "The quote was fair, the work was clean, and the follow-up has been excellent. I would use them again.",
];

const sunridgeTitles = [
  "Clean install, honest numbers", "Finally, a contractor who showed up", "Great communication from start to finish",
  "Battery backup works exactly as promised", "Careful with our old roof", "Warranty service was painless",
  "The proposal was easy to understand", "They designed around our shade", "Respectful crew, spotless site",
  "Permits and inspection handled", "They took care of the HOA paperwork", "Battery sized for our real needs",
  "Bill dropped in the first month", "Post-storm check was a nice surprise", "Clear warranty and production guarantee",
  "They caught a roof issue early", "Quick response after tree debris", "Patient design process",
  "Two-day install, no surprises", "Honest advice about batteries", "Quiet system, clean conduit",
  "Coordinated with our roofer", "Monitoring caught a problem early", "Two years in, still producing",
  "Practical handoff and safety walkthrough", "They do what they say", "Panel layout looks great",
  "Professional from quote to inspection", "Answered every code question", "Careful with the garden",
  "A local phone number that works", "Seamless outage switchover", "Financing without the pressure",
  "Detailed final walkthrough", "Fixed a storm leak fast", "Experienced with older homes",
  "Realistic timeline, clear updates", "Sized for our usage, not the sale", "Useful production reports",
  "Inverter replacement under warranty", "Two neighbors used them too", "Clean, respectful crew",
  "Shade study and honest payback", "Proactive post-heat-wave check", "Photo updates during install",
  "Separate quote for panel work", "Accurate monitoring all year", "Patient with my mother",
  "City and utility paperwork handled", "Clean workmanship on the roof", "Ahead of the production estimate",
  "Careful with our dog and gate", "Annual service is quick and useful", "It was our Wi-Fi, not the solar",
  "Set up and running before they left", "Flexible before our home sale", "They caught a cracked vent boot",
  "Fair price, clean work, good follow-up",
];

const jobs = [
  "rooftop solar install", "battery backup", "panel cleaning", "inverter replacement",
  "roof-mounted array", "EV charger install", "system inspection", "panel repair",
  "solar quote", "Powerwall install",
];

const details = [
  "Our first month produced more than the estimate.",
  "The inspection passed on the first visit.",
  "The monitoring app is genuinely easy to use.",
  "They cleaned up every day and protected the floors.",
  "The crew explained the shutdown procedure clearly.",
  "The system has been producing within a few percent of the estimate.",
];

function firstName(name: string) {
  return name.split(" ")[0];
}

function genericReviews(
  business: BusinessSeed,
  businessId: string,
  count: number,
  authorPool: string[],
  service: string,
) {
  const rows: s.Review[] = [];
  const responses: (typeof s.reviewResponses.$inferInsert)[] = [];
  const base = business.baseRating;
  for (let i = 0; i < count; i += 1) {
    const author = authorPool[(i * 3 + 7) % authorPool.length];
    const rating = i % 11 === 0 ? 3 : i % 4 === 0 ? 4 : 5;
    const id = newId();
    const createdAt = ago(3 + i * 7 + (i % 5));
    const source =
      i % 9 === 0 ? "GOOGLE" : i % 7 === 0 ? "YELP" : i % 13 === 0 ? "FACEBOOK" : "TAPORSCAN";
    const body =
      rating === 3
        ? `The ${service.toLowerCase()} itself was fine, but scheduling took longer than I expected. Once the crew arrived they were professional and the work has held up.`
        : rating === 4
          ? `Good experience with ${business.name} for ${service.toLowerCase()}. The team was friendly and the work was solid; a little more communication about the timeline would have made it perfect.`
          : `We used ${business.name} for ${service.toLowerCase()} and would happily use them again. The team was clear about the scope, arrived when they said they would, and the finished work looks great. ${business.name.split(" ")[0]} has earned our trust.`;
    rows.push({
      id,
      businessId,
      userId: null,
      authorName: author,
      authorEmail: null,
      rating,
      title: rating === 5 ? "Would recommend to a neighbor" : rating === 4 ? "Good work, clear communication" : "Solid work after a slow start",
      body,
      photos: i % 6 === 0 ? [business.cover] : [],
      jobType: service,
      source,
      sourceUrl: null,
      verifiedVisit: i % 3 === 0,
      visitedAt: createdAt.toISOString().slice(0, 10),
      status: "PUBLISHED",
      helpfulCount: (i * 7) % 21,
      createdAt,
      updatedAt: createdAt,
    });
    if (i % 5 !== 0) {
      const responseAt = new Date(createdAt.getTime() + (8 + (i % 4) * 12) * 3_600_000);
      responses.push({
        id: newId(),
        reviewId: id,
        businessId,
        userId: null,
        body: `Thank you, ${firstName(author)}. We appreciate you trusting our team with your ${service.toLowerCase()}. I am glad the experience felt clear and professional, and I will share your feedback with the crew. If anything else comes up, please call us directly.`,
        createdAt: responseAt,
        updatedAt: responseAt,
      });
    }
  }
  return { rows, responses };
}

async function main() {
  const production = process.env.NODE_ENV === "production";
  if (production && process.env.DEMO_MODE !== "true") {
    throw new Error("Refusing to seed demonstration data in production. Set DEMO_MODE=true only for an intentional demo installation.");
  }
  const force = process.argv.includes("--force") || process.env.FORCE_SEED === "true";
  const [existing] = await db.select({ id: s.businesses.id }).from(s.businesses).limit(1);
  if (existing && !force) {
    console.log("Database already has businesses. Use pnpm db:seed -- --force to reseed.");
    return;
  }

  if (force) {
    console.log("Clearing existing seed data...");
    await db.delete(s.notifications);
    await db.delete(s.monthlyReports);
    await db.delete(s.reviewInvitations);
    await db.delete(s.leads);
    await db.delete(s.competitors);
    await db.delete(s.platformIntegrations);
    await db.delete(s.coupons);
    await db.delete(s.adEvents);
    await db.delete(s.scanEvents);
    await db.delete(s.reviewHelpful);
    await db.delete(s.reviewReports);
    await db.delete(s.reviewResponses);
    await db.delete(s.tapScoreSnapshots);
    await db.delete(s.businessViews);
    await db.delete(s.verificationRecords);
    await db.delete(s.digitalCards);
    await db.delete(s.scanTags);
    await db.delete(s.adCampaigns);
    await db.delete(s.orderItems);
    await db.delete(s.orders);
    await db.delete(s.payments);
    await db.delete(s.media);
    await db.delete(s.aiSearches);
    await db.delete(s.auditLogs);
    await db.delete(s.stripeEvents);
    await db.delete(s.reviews);
    await db.delete(s.businessMembers);
    await db.delete(s.businesses);
    await db.delete(s.products);
    await db.delete(s.categories);
    await db.delete(s.cities);
    await db.delete(s.users);
    await db.delete(s.settings);
  }

  console.log("Creating demo accounts...");
  const adminId = newId();
  const ownerId = newId();
  const demoId = newId();
  const passwordHash = await bcrypt.hash("Admin123!", 10);
  const ownerHash = await bcrypt.hash("Owner123!", 10);
  const demoHash = await bcrypt.hash("Demo123!", 10);
  await db.insert(s.users).values([
    { id: adminId, name: "Maya Chen", email: "admin@taporscan.app", passwordHash, role: "ADMIN", status: "ACTIVE", isDemo: true },
    { id: ownerId, name: "Daniel Reyes", email: "owner@sunridgesolar.com", passwordHash: ownerHash, role: "USER", status: "ACTIVE", isDemo: true },
    { id: demoId, name: "Alex Morgan", email: "demo@taporscan.app", passwordHash: demoHash, role: "USER", status: "ACTIVE", isDemo: true },
  ]);

  console.log("Creating categories and cities...");
  const categoryIds = new Map<string, string>();
  await db.insert(s.categories).values(
    categories.map((category) => {
      const id = newId();
      categoryIds.set(category.slug, id);
      return { id, ...category, imageUrl: null };
    }),
  );
  const cityIds = new Map<string, string>();
  await db.insert(s.cities).values(
    cities.map((city) => {
      const id = newId();
      cityIds.set(city.slug, id);
      return { id, ...city, imageUrl: null, featured: true };
    }),
  );

  console.log("Creating businesses...");
  const businessIds = new Map<string, string>();
  const businessRows: (typeof s.businesses.$inferInsert)[] = businessSeeds.map((business, index) => {
    const id = newId();
    businessIds.set(business.slug, id);
    return {
      id,
      slug: business.slug,
      name: business.name,
      tagline: business.tagline,
      description: business.description,
      categoryId: categoryIds.get(business.category)!,
      cityId: cityIds.get(business.city)!,
      address: business.address,
      postalCode: business.postalCode,
      phone: business.phone,
      email: business.email,
      website: business.website,
      bookingUrl: business.website,
      logoUrl: null,
      coverUrl: business.cover,
      gallery: business.gallery,
      hours: business.hours,
      services: business.services,
      socialLinks: socials(`${business.name} ${business.city}`),
      directoryLinks: directories(business.name, business.baseRating, business.reviewTarget),
      licenseNumber: business.licenseNumber ?? null,
      licenseType: business.licenseType ?? null,
      licenseState: business.licenseNumber ? "CA" : null,
      insuranceCarrier: business.insuranceCarrier ?? null,
      insuranceExpiry: business.insuranceCarrier ? "2027-08-31" : null,
      yearsInBusiness: business.yearsInBusiness,
      employees: business.employees,
      serviceArea: business.serviceArea,
      verified: business.verified,
      verificationLevel: business.verificationLevel,
      status: "ACTIVE",
      plan: business.plan,
      stripeCustomerId: null,
      stripeSubscriptionId: null,
      subscriptionStatus: business.plan === "FREE" ? null : "active",
      featured: business.featured,
      ratingAvg: business.baseRating.toFixed(1),
      reviewCount: business.reviewTarget,
      tapScore: 0,
      responseRate: 0,
      avgResponseHours: null,
      views: 180 + index * 137,
      isDemo: true,
      claimedAt: business.ownerEmail ? ago(220) : null,
      createdAt: ago(320 - index * 8),
      updatedAt: ago(index + 1),
    };
  });
  await db.insert(s.businesses).values(businessRows);
  await db.insert(s.businessMembers).values({ id: newId(), businessId: businessIds.get("sunridge-solar")!, userId: ownerId, role: "OWNER" });

  console.log("Creating reviews and responses...");
  const reviewRows: s.Review[] = [];
  const responseRows: (typeof s.reviewResponses.$inferInsert)[] = [];
  const stats = new Map<string, { total: number; sum: number; responses: number; recent: number }>();
  for (const business of businessSeeds) {
    const id = businessIds.get(business.slug)!;
    let generated: { rows: s.Review[]; responses: (typeof s.reviewResponses.$inferInsert)[] };
    if (business.slug === "sunridge-solar") {
      const rows: s.Review[] = [];
      const responses: (typeof s.reviewResponses.$inferInsert)[] = [];
      for (let i = 0; i < 58; i += 1) {
        const author = sunridgeAuthors[i];
        const rating = i < 54 ? 5 : i < 57 ? 4 : 3;
        const reviewId = newId();
        const createdAt = ago(4 + i * 9 + (i % 4));
        const source = i < 32 ? "GOOGLE" : i < 42 ? "YELP" : i < 50 ? "FACEBOOK" : "BING";
        const body = `${sunridgeTemplates[i]} ${details[i % details.length]}`;
        rows.push({
          id: reviewId,
          businessId: id,
          userId: null,
          authorName: author,
          authorEmail: null,
          rating,
          title: sunridgeTitles[i],
          body,
          photos: i % 7 === 0 ? ["/images/businesses/sunridge-solar.webp"] : [],
          jobType: jobs[i % jobs.length],
          source,
          sourceUrl: null,
          verifiedVisit: i % 3 === 0,
          visitedAt: createdAt.toISOString().slice(0, 10),
          status: "PUBLISHED",
          helpfulCount: (i * 5) % 23,
          createdAt,
          updatedAt: createdAt,
        });
        if (i < 54) {
          const responseAt = new Date(createdAt.getTime() + (10 + (i % 5) * 9) * 3_600_000);
          responses.push({
            id: newId(),
            reviewId,
            businessId: id,
            userId: ownerId,
            body: `Thank you, ${firstName(author)}. We really appreciate you taking the time to share this. I am glad the ${jobs[i % jobs.length]} went smoothly and that the crew left things clean. I will pass your kind words along. If we can help with anything else, please reach out to us directly. — Daniel and the Sunridge Solar team`,
            createdAt: responseAt,
            updatedAt: responseAt,
          });
        }
      }
      generated = { rows, responses };
    } else {
      const services = business.services[0]?.name ?? "service";
      generated = genericReviews(
        business,
        id,
        business.reviewTarget,
        ["Jordan Lee", "Priya Shah", "Marcus Reed", "Elena Park", "Tom Wallace", "Nina Brooks", "Omar Haddad", "Sofia Grant", "Ben Torres", "Ava Chen", "Liam Foster", "Maya Singh"],
        services,
      );
    }
    reviewRows.push(...generated.rows);
    responseRows.push(...generated.responses);
    const total = generated.rows.length;
    const sum = generated.rows.reduce((value, row) => value + row.rating, 0);
    const responseCount = generated.responses.length;
    const recent = generated.rows.filter((row) => row.createdAt.getTime() > now - 90 * day).length;
    stats.set(id, { total, sum, responses: responseCount, recent });
  }

  for (let i = 0; i < reviewRows.length; i += 100) {
    await db.insert(s.reviews).values(reviewRows.slice(i, i + 100));
  }
  for (let i = 0; i < responseRows.length; i += 100) {
    await db.insert(s.reviewResponses).values(responseRows.slice(i, i + 100));
  }

  console.log("Adding a pending review and a report for the admin queue...");
  const pendingReviewId = newId();
  await db.insert(s.reviews).values({
    id: pendingReviewId,
    businessId: businessIds.get("bayview-auto")!,
    userId: demoId,
    authorName: "Alex Morgan",
    authorEmail: "demo@taporscan.app",
    rating: 2,
    title: "Waiting on a follow-up",
    body: "The first visit was fine but I have not received the follow-up quote I was promised. Hoping someone can reach out.",
    photos: [],
    jobType: "Quote",
    source: "TAPORSCAN",
    sourceUrl: null,
    verifiedVisit: true,
    visitedAt: ago(5).toISOString().slice(0, 10),
    status: "PENDING",
    helpfulCount: 0,
    createdAt: ago(4),
    updatedAt: ago(4),
  });
  await db.insert(s.reviewReports).values({
    id: newId(),
    reviewId: reviewRows.find((row) => row.businessId === businessIds.get("sunridge-solar") && row.rating === 3)!.id,
    userId: demoId,
    reason: "Outdated information",
    details: "The review references a scheduling delay that the owner says has been fixed. Please check whether it should stay published.",
    status: "OPEN",
    createdAt: ago(2),
  });

  console.log("Updating business ratings and TapScores...");
  for (const business of businessSeeds) {
    const id = businessIds.get(business.slug)!;
    const stat = stats.get(id)!;
    const ratingAvg = Number((stat.sum / stat.total).toFixed(1));
    const responseRate = Math.round((stat.responses / stat.total) * 100);
    const avgResponseHours = business.slug === "sunridge-solar" ? 22 : 18 + (business.reviewTarget % 30);
    const row = businessRows.find((item) => item.id === id)!;
    const score = calculateTapScore({
      business: {
        description: row.description ?? null,
        tagline: row.tagline ?? null,
        logoUrl: row.logoUrl ?? null,
        coverUrl: row.coverUrl ?? null,
        gallery: row.gallery as string[],
        hours: row.hours as s.HoursEntry[],
        services: row.services as s.ServiceEntry[],
        phone: row.phone ?? null,
        website: row.website ?? null,
        address: row.address,
        socialLinks: row.socialLinks as s.LinkEntry[],
        directoryLinks: row.directoryLinks as s.DirectoryEntry[],
        verificationLevel: row.verificationLevel!,
        yearsInBusiness: row.yearsInBusiness ?? null,
        serviceArea: row.serviceArea ?? null,
      },
      ratingAvg,
      reviewCount: stat.total,
      responseRate,
      avgResponseHours,
      recentReviewCount: stat.recent,
    });
    await db
      .update(s.businesses)
      .set({ ratingAvg: ratingAvg.toFixed(1), reviewCount: stat.total, responseRate, avgResponseHours, tapScore: score.score })
      .where((await import("drizzle-orm")).eq(s.businesses.id, id));

    for (let month = 5; month >= 0; month -= 1) {
      const snapshotScore = Math.max(35, Math.min(100, score.score - month * 2 + (month % 2)));
      await db.insert(s.tapScoreSnapshots).values({
        id: newId(),
        businessId: id,
        score: snapshotScore,
        breakdown: score.breakdown,
        createdAt: ago(month * 30 + 2),
      });
    }
  }

  console.log("Creating verification records...");
  const verificationRows: (typeof s.verificationRecords.$inferInsert)[] = [];
  for (const business of businessSeeds) {
    const id = businessIds.get(business.slug)!;
    if (business.verificationLevel === "NONE") {
      if (business.pendingVerification) {
        verificationRows.push({
          id: newId(),
          businessId: id,
          type: "IDENTITY",
          status: "PENDING",
          evidenceUrl: "/images/businesses/bloom-florist.webp",
          referenceNumber: "DL-CA-884219",
          issuer: "California DMV",
          issuedAt: "2022-04-12",
          expiresAt: "2028-04-12",
          notes: "Owner submitted a driver's license and a utility bill. Address matches the profile.",
          createdAt: ago(3),
        });
      }
      continue;
    }
    const types: ("IDENTITY" | "LICENSE" | "INSURANCE" | "ADDRESS")[] = ["IDENTITY", "ADDRESS"];
    if (business.licenseNumber) types.push("LICENSE");
    if (business.insuranceCarrier) types.push("INSURANCE");
    for (const type of types) {
      verificationRows.push({
        id: newId(),
        businessId: id,
        type,
        status: "VERIFIED",
        evidenceUrl: business.cover,
        referenceNumber:
          type === "LICENSE" ? business.licenseNumber : type === "INSURANCE" ? `POL-${business.slug.slice(0, 4).toUpperCase()}-2291` : `REF-${business.slug.slice(0, 4).toUpperCase()}-104`,
        issuer: type === "LICENSE" ? "Contractors State License Board" : type === "INSURANCE" ? business.insuranceCarrier ?? "Carrier" : "State of California",
        issuedAt: "2023-06-15",
        expiresAt: "2027-08-31",
        verifiedAt: ago(80 + (business.reviewTarget % 40)),
        verifiedBy: adminId,
        notes: "Document reviewed against the submitted reference number. Expiry date recorded.",
        createdAt: ago(90),
      });
    }
  }
  await db.insert(s.verificationRecords).values(verificationRows);

  console.log("Creating digital cards and scan tags...");
  await db.insert(s.digitalCards).values([
    {
      id: newId(),
      businessId: businessIds.get("sunridge-solar")!,
      slug: "sunridge-solar",
      headline: "Daniel Reyes · Sunridge Solar",
      bio: "Helping Marin homeowners own their power with thoughtful solar, battery, and EV charging systems.",
      phone: "(415) 555-0142",
      email: "owner@sunridgesolar.com",
      website: "https://sunridgesolar.example.com",
      socialLinks: socials("Sunridge Solar San Rafael"),
      theme: "blue",
      views: 284,
      createdAt: ago(180),
      updatedAt: ago(10),
    },
    {
      id: newId(),
      businessId: businessIds.get("marin-coffee")!,
      slug: "marin-coffee",
      headline: "Marin Coffee Roasters",
      bio: "Small-batch coffee, warm pastries, and a table to stay a while. Mill Valley, California.",
      phone: "(415) 555-0116",
      email: "hello@marincoffee.example.com",
      website: "https://marincoffee.example.com",
      socialLinks: socials("Marin Coffee Roasters Mill Valley"),
      theme: "amber",
      views: 146,
      createdAt: ago(120),
      updatedAt: ago(12),
    },
  ]);

  const tagRows: (typeof s.scanTags.$inferInsert)[] = [
    { id: newId(), businessId: businessIds.get("sunridge-solar")!, label: "Front desk QR", type: "QR", code: "SUNRISE1", destination: "PROFILE", scans: 148, active: true, createdAt: ago(200) },
    { id: newId(), businessId: businessIds.get("sunridge-solar")!, label: "Review standee", type: "QR", code: "SUNREV1", destination: "REVIEW", scans: 96, active: true, createdAt: ago(190) },
    { id: newId(), businessId: businessIds.get("sunridge-solar")!, label: "NFC business card", type: "NFC", code: "SUNNFC1", destination: "CARD", scans: 62, active: true, createdAt: ago(160) },
  ];
  for (const business of businessSeeds.filter((item) => item.slug !== "sunridge-solar")) {
    tagRows.push({
      id: newId(),
      businessId: businessIds.get(business.slug)!,
      label: "Counter QR",
      type: "QR",
      code: `${business.slug.replace(/[^a-z0-9]/g, "").slice(0, 7).toUpperCase()}1`,
      destination: "PROFILE",
      scans: 12 + (business.reviewTarget % 40),
      active: true,
      createdAt: ago(70),
    });
  }
  await db.insert(s.scanTags).values(tagRows);

  console.log("Creating demo leads, offers, competitors, invitations, and reports...");
  const sunridgeId = businessIds.get("sunridge-solar")!;
  const reportPeriod = new Date(Date.UTC(new Date(now).getUTCFullYear(), new Date(now).getUTCMonth() - 1, 1))
    .toISOString()
    .slice(0, 7);
  await db.insert(s.leads).values([
    {
      id: newId(),
      businessId: sunridgeId,
      name: "Maria Alvarez",
      email: "maria.alvarez@example.com",
      phone: "(415) 555-0128",
      message:
        "We are replacing a 20-year-old roof this spring and would like a solar and battery estimate at the same time. Is a combined site visit possible?",
      source: "PROFILE",
      status: "NEW",
      consent: true,
      assignedTo: ownerId,
      notes: null,
      createdAt: ago(2),
      updatedAt: ago(2),
    },
    {
      id: newId(),
      businessId: sunridgeId,
      name: "Theo Bennett",
      email: "theo.bennett@example.com",
      phone: "(415) 555-0164",
      message:
        "The estimate you sent looks good. Can we walk through the battery backup options and the financing terms?",
      source: "CONTACT_FORM",
      status: "CONTACTED",
      consent: true,
      assignedTo: ownerId,
      notes: "Called Tuesday. Wants a battery comparison and a Saturday appointment.",
      createdAt: ago(6),
      updatedAt: ago(1),
    },
    {
      id: newId(),
      businessId: sunridgeId,
      name: "Priya Raman",
      email: "priya.raman@example.com",
      phone: "(415) 555-0193",
      message:
        "We are a small dental office in Novato and want to cut our afternoon energy costs. Please include commercial financing in the proposal.",
      source: "QR",
      status: "QUALIFIED",
      consent: true,
      assignedTo: ownerId,
      notes: "Commercial project. Roof inspection scheduled; send a proposal with a 10-year production outlook.",
      createdAt: ago(11),
      updatedAt: ago(3),
    },
  ]);
  await db.insert(s.coupons).values([
    {
      id: newId(),
      businessId: sunridgeId,
      code: "NEIGHBOR150",
      title: "$150 off a whole-home battery installation",
      description: "For Marin homeowners who book a battery installation before the end of next month.",
      discountType: "FIXED",
      discountValue: "150.00",
      terms: "One offer per household. Mention the code when you approve your proposal. Cannot be combined with another installation credit.",
      startsAt: ago(14),
      endsAt: new Date(now + 45 * day),
      active: true,
      redemptions: 7,
      maxRedemptions: 40,
      createdAt: ago(14),
    },
    {
      id: newId(),
      businessId: sunridgeId,
      code: "REFER10",
      title: "10% off for a neighbor you refer",
      description: "Share Sunridge with a neighbor. When their system is installed, you both receive 10% off a monitoring or service visit.",
      discountType: "PERCENT",
      discountValue: "10.00",
      terms: "The referred homeowner must mention your name before signing. Credit applies to a future service visit.",
      startsAt: ago(60),
      endsAt: null,
      active: true,
      redemptions: 12,
      maxRedemptions: null,
      createdAt: ago(60),
    },
  ]);
  await db.insert(s.competitors).values([
    {
      id: newId(),
      businessId: sunridgeId,
      name: "Marin Sunworks",
      website: "https://www.example.com/marin-sunworks",
      city: "San Rafael",
      state: "CA",
      notes: "Strong local visibility and a polished profile. Watch their battery messaging.",
      ratings: {
        Google: { rating: 4.7, reviewCount: 214, url: "https://www.google.com/maps/search/?api=1&query=Marin+Sunworks" },
        Yelp: { rating: 4.5, reviewCount: 86, url: "https://www.yelp.com/search?find_desc=Marin+Sunworks" },
        Facebook: { rating: 4.8, reviewCount: 41, url: "https://www.facebook.com/search/top?q=Marin%20Sunworks" },
      },
      visibilityScore: 78,
      lastCheckedAt: ago(2),
      createdAt: ago(35),
    },
    {
      id: newId(),
      businessId: sunridgeId,
      name: "North Bay Solar Group",
      website: "https://www.example.com/north-bay-solar-group",
      city: "Novato",
      state: "CA",
      notes: "Larger review volume but slower replies. Opportunity to win on response time.",
      ratings: {
        Google: { rating: 4.4, reviewCount: 338, url: "https://www.google.com/maps/search/?api=1&query=North+Bay+Solar+Group" },
        Yelp: { rating: 4.1, reviewCount: 112, url: "https://www.yelp.com/search?find_desc=North+Bay+Solar+Group" },
        Facebook: { rating: 4.3, reviewCount: 58, url: "https://www.facebook.com/search/top?q=North%20Bay%20Solar%20Group" },
      },
      visibilityScore: 71,
      lastCheckedAt: ago(5),
      createdAt: ago(28),
    },
  ]);
  await db.insert(s.reviewInvitations).values({
    id: newId(),
    businessId: sunridgeId,
    createdBy: ownerId,
    customerName: "Elena Park",
    customerEmail: "elena.park@example.com",
    customerPhone: null,
    channel: "LINK",
    status: "CREATED",
    token: "demoSunridgeReviewLink2026",
    reviewId: null,
    sentAt: null,
    completedAt: null,
    lastError: null,
    createdAt: ago(1),
  });
  await db.insert(s.notifications).values({
    id: newId(),
    businessId: sunridgeId,
    userId: ownerId,
    channel: "EMAIL",
    kind: "REVIEW_ALERT",
    recipient: "owner@sunridgesolar.com",
    subject: "Sunridge Solar received a new review",
    body: "A customer left a new 5-star review after your crew finished a battery installation in San Rafael. Open your Review HQ to reply.",
    status: "SENT",
    provider: "DEMO",
    providerId: "demo-seed-review-alert",
    error: null,
    sentAt: ago(1),
    createdAt: ago(1),
  });
  await db.insert(s.monthlyReports).values({
    id: newId(),
    businessId: sunridgeId,
    period: reportPeriod,
    metrics: {
      reviews: 9,
      ratingAvg: 4.9,
      responses: 8,
      responseRate: 89,
      profileViews: 412,
      reviewLinkClicks: 68,
      leads: 4,
      invitations: 6,
      tagScans: 31,
      tapScore: 88,
    },
    summary: `Sunridge Solar earned 9 new published reviews in ${reportPeriod}, with an average rating of 4.9. You replied to 8 reviews (89% response rate). Your profile received 412 views, 68 review-link clicks, 31 QR/NFC scans, and 4 new leads. TapScore is 88/100.`,
    status: "GENERATED",
    generatedAt: ago(1),
    sentAt: null,
  });

  console.log("Creating products...");
  await db.insert(s.products).values([
    {
      id: newId(), slug: "tap-or-scan-tee", name: "TapOrScan heavyweight tee",
      description: "A soft, heavyweight cotton tee with the TapOrScan signal mark. Printed in the Bay Area on a unisex fit. Wear the idea that trust should be visible.",
      priceCents: 3200, imageUrl: "/images/products/product-tee.webp", category: "APPAREL",
      variants: ["S", "M", "L", "XL", "2XL"], inventory: 120, active: true, createdAt: ago(90),
    },
    {
      id: newId(), slug: "tap-or-scan-hoodie", name: "TapOrScan everyday hoodie",
      description: "Midweight fleece, brushed inside, with a clean chest mark. Built for early job sites and late-night edits.",
      priceCents: 5800, imageUrl: "/images/products/product-hoodie.webp", category: "APPAREL",
      variants: ["S", "M", "L", "XL", "2XL"], inventory: 80, active: true, createdAt: ago(90),
    },
    {
      id: newId(), slug: "tap-or-scan-cap", name: "TapOrScan six-panel cap",
      description: "A structured cotton twill cap with an embroidered signal mark and an adjustable back.",
      priceCents: 2800, imageUrl: "/images/products/product-cap.webp", category: "APPAREL",
      variants: ["One size"], inventory: 150, active: true, createdAt: ago(90),
    },
    {
      id: newId(), slug: "tap-or-scan-tote", name: "TapOrScan canvas tote",
      description: "Heavy canvas, reinforced handles, and enough room for a laptop, a market run, or a stack of estimates.",
      priceCents: 2400, imageUrl: "/images/products/product-tote.webp", category: "ACCESSORIES",
      variants: ["Natural"], inventory: 200, active: true, createdAt: ago(90),
    },
    {
      id: newId(), slug: "tap-or-scan-mug", name: "TapOrScan enamel mug",
      description: "A 12 oz enamel camp mug for the shop, the studio, or the first cup before the commute.",
      priceCents: 1800, imageUrl: "/images/products/product-mug.webp", category: "ACCESSORIES",
      variants: ["White"], inventory: 240, active: true, createdAt: ago(90),
    },
    {
      id: newId(), slug: "tap-or-scan-nfc-card", name: "NFC digital business card",
      description: "A matte, credit-card-sized NFC tag pre-linked to your TapOrScan profile. One tap opens every business link, your review headquarters, or your booking page.",
      priceCents: 1999, imageUrl: "/images/products/product-nfc-card.webp", category: "CARDS",
      variants: ["Blue", "Black", "White"], inventory: 500, active: true, createdAt: ago(90),
    },
    {
      id: newId(), slug: "taporscan-nfc-review-stand", name: "TapOrScan NFC + QR review stand",
      description: "The premium counter stand: an illuminated acrylic base, a tap-with-your-phone NFC target, a dynamic QR code, and every major review platform in one place. Each stand is linked to your TapOrScan Review HQ so you can change the destination without reprinting.",
      priceCents: 7900, imageUrl: "/images/products/taporscan-review-stand.webp", category: "SIGNAGE",
      variants: ["Counter", "Table", "Counter + table"], inventory: 50, active: true, createdAt: ago(20),
    },
    {
      id: newId(), slug: "tap-or-scan-qr-stand", name: "QR review standee",
      description: "A weighted acrylic stand with a printed QR code linked to your review page. Includes a replacement insert and a table-ready footprint.",
      priceCents: 3900, imageUrl: "/images/products/product-qr-stand.webp", category: "SIGNAGE",
      variants: ["Counter", "Table"], inventory: 75, active: true, createdAt: ago(90),
    },
  ]);

  console.log("Creating ad campaigns and events...");
  const adId = newId();
  await db.insert(s.adCampaigns).values([
    {
      id: adId,
      businessId: businessIds.get("sunridge-solar")!,
      name: "Summer solar readiness",
      headline: "Thinking about solar before the next heat wave?",
      body: "Sunridge Solar offers a free shade study and a no-pressure production estimate for Marin homeowners. Verified, licensed, and local.",
      imageUrl: "/images/businesses/sunridge-solar.webp",
      ctaUrl: "/business/sunridge-solar",
      budgetCents: 25000,
      spentCents: 8400,
      startsAt: ago(20),
      endsAt: new Date(now + 40 * day),
      status: "ACTIVE",
      impressions: 18420,
      clicks: 612,
      createdAt: ago(21),
    },
    {
      id: newId(),
      businessId: businessIds.get("harbor-dental")!,
      name: "New patient welcome",
      headline: "A calmer dental visit starts here.",
      body: "Harbor Dental reserves longer appointments for new patients and nervous visitors. See the profile and request a visit.",
      imageUrl: "/images/businesses/harbor-dental.webp",
      ctaUrl: "/business/harbor-dental",
      budgetCents: 12000,
      spentCents: 0,
      startsAt: null,
      endsAt: null,
      status: "DRAFT",
      impressions: 0,
      clicks: 0,
      createdAt: ago(4),
    },
  ]);
  const adEvents: (typeof s.adEvents.$inferInsert)[] = [];
  for (let i = 0; i < 80; i += 1) {
    adEvents.push({
      id: newId(),
      campaignId: adId,
      type: i % 5 === 0 ? "CLICK" : "IMPRESSION",
      sessionId: `seed-${i % 17}`,
      createdAt: ago(i % 20),
    });
  }
  await db.insert(s.adEvents).values(adEvents);

  console.log("Creating sample orders and payments...");
  const orderId = newId();
  await db.insert(s.orders).values({
    id: orderId,
    userId: demoId,
    email: "demo@taporscan.app",
    name: "Alex Morgan",
    status: "PAID",
    totalCents: 5600,
    stripeSessionId: "cs_test_seed_merch",
    shippingAddress: { line1: "42 Bay Street", city: "Sausalito", state: "CA", postalCode: "94965", country: "US" },
    createdAt: ago(12),
    updatedAt: ago(11),
  });
  await db.insert(s.orderItems).values([
    { id: newId(), orderId, productId: null, productName: "TapOrScan heavyweight tee", quantity: 1, unitPriceCents: 3200, variant: "M" },
    { id: newId(), orderId, productId: null, productName: "TapOrScan enamel mug", quantity: 1, unitPriceCents: 1800, variant: "White" },
  ]);
  await db.insert(s.payments).values([
    {
      id: newId(), userId: demoId, businessId: null, kind: "MERCH", stripeSessionId: "cs_test_seed_merch",
      stripePaymentIntentId: "pi_test_seed_merch", stripeSubscriptionId: null, amountCents: 5600, currency: "usd",
      status: "paid", metadata: { orderId }, createdAt: ago(12),
    },
    {
      id: newId(), userId: ownerId, businessId: businessIds.get("sunridge-solar")!, kind: "SUBSCRIPTION",
      stripeSessionId: "cs_test_seed_sub", stripePaymentIntentId: null, stripeSubscriptionId: "sub_seed_sunridge",
      amountCents: 19900, currency: "usd", status: "paid", metadata: { plan: "BUSINESS" }, createdAt: ago(45),
    },
    {
      id: newId(), userId: ownerId, businessId: businessIds.get("sunridge-solar")!, kind: "AD",
      stripeSessionId: "cs_test_seed_ad", stripePaymentIntentId: "pi_test_seed_ad", stripeSubscriptionId: null,
      amountCents: 25000, currency: "usd", status: "paid", metadata: { campaignId: adId }, createdAt: ago(21),
    },
  ]);

  console.log("Creating analytics, AI history, audit log, and settings...");
  const views: (typeof s.businessViews.$inferInsert)[] = [];
  for (let i = 0; i < 140; i += 1) {
    views.push({
      id: newId(),
      businessId: businessIds.get("sunridge-solar")!,
      sessionId: `seed-view-${i % 28}`,
      source: i % 3 === 0 ? "search" : i % 3 === 1 ? "profile" : "qr",
      createdAt: ago(i % 30),
    });
  }
  await db.insert(s.businessViews).values(views);
  const scanEvents: (typeof s.scanEvents.$inferInsert)[] = [];
  const sunTags = tagRows.filter((tag) => tag.businessId === businessIds.get("sunridge-solar"));
  for (let i = 0; i < 70; i += 1) {
    const tag = sunTags[i % sunTags.length];
    scanEvents.push({
      id: newId(), tagId: tag.id!, businessId: tag.businessId!, sessionId: `seed-scan-${i % 14}`, createdAt: ago(i % 25),
    });
  }
  await db.insert(s.scanEvents).values(scanEvents);
  await db.insert(s.aiSearches).values([
    {
      id: newId(), userId: demoId, query: "solar company in San Rafael that can explain battery backup",
      answer: "Sunridge Solar is a strong fit: verified, local, and experienced with battery systems. Compare the profile and ask for a production estimate.",
      filters: { city: "san-rafael", category: "solar-energy" },
      businessIds: [businessIds.get("sunridge-solar")!], createdAt: ago(3),
    },
    {
      id: newId(), userId: null, query: "emergency plumber near Larkspur",
      answer: "Pacific Plumbing and Golden Gate HVAC are the closest relevant profiles. Pacific Plumbing lists same-day leak response.",
      filters: { city: "larkspur", category: "plumbing" },
      businessIds: [businessIds.get("pacific-plumbing")!], createdAt: ago(8),
    },
  ]);
  await db.insert(s.auditLogs).values([
    {
      id: newId(), userId: adminId, action: "verification.approved", entity: "verification_record",
      entityId: verificationRows[0]?.id, details: { business: "Sunridge Solar", level: "FULL" }, createdAt: ago(80),
    },
    {
      id: newId(), userId: adminId, action: "business.featured", entity: "business",
      entityId: businessIds.get("tamalpais-roofing"), details: { reason: "Strong verified profile and recent reviews" }, createdAt: ago(14),
    },
  ]);
  await db.insert(s.settings).values([
    { key: "site_name", value: "TapOrScan" },
    { key: "support_email", value: "hello@taporscan.app" },
    { key: "ai_enabled", value: "true" },
    { key: "review_moderation", value: "reports_first" },
    { key: "verification_sla_days", value: "5" },
    { key: "ad_min_budget_cents", value: "5000" },
    { key: "merch_shipping_flat_cents", value: "700" },
  ]);

  console.log(`Seed complete: ${businessSeeds.length} businesses, ${reviewRows.length + 1} reviews, ${responseRows.length} responses.`);
  console.log("Demo accounts:");
  console.log("DEMO ACCOUNTS (development only; disabled in production unless DEMO_MODE=true):");
  console.log("  admin@taporscan.app / Admin123!");
  console.log("  owner@sunridgesolar.com / Owner123!");
  console.log("  demo@taporscan.app / Demo123!");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDb();
  });
