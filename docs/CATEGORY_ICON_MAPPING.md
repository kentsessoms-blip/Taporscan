# Complete category and icon mapping — review draft

**Status:** Review only. This configuration does not create, edit or feature any database records. It covers the 12 seeded categories and 20 proposed additions. Existing category names, descriptions, slugs and icon assignments stay unchanged.

## Icon allowlist

The shared `CategoryIcon` map now supports **35 Lucide symbols** (15 original + 20 additions), pinned to `lucide-react` 0.468.0. All selected symbols were checked against that installed package. No dependency or migration is needed.

The original fallback remains `Building2` for missing or unsupported names. The admin form still accepts free text; this change adds the icons, not a dropdown or a new validation rule.

Supported names: `Activity`, `BedDouble`, `Bike`, `Building2`, `Cake`, `Car`, `CarTaxiFront`, `Coffee`, `Fish`, `Flower2`, `Gem`, `Hammer`, `Home`, `House`, `KeyRound`, `Landmark`, `Mountain`, `Pill`, `Plane`, `Scissors`, `Ship`, `Shirt`, `ShoppingBag`, `ShoppingCart`, `Sofa`, `Sparkles`, `Stethoscope`, `Sun`, `Tent`, `Ticket`, `Utensils`, `UtensilsCrossed`, `Wind`, `Wrench`, `Zap`.

## How this draft maps to the admin console

For each proposed category, open `/admin/taxonomy`, stay on **Categories**, and enter its name, description and exact icon name. Review the public category page before promoting it or assigning existing businesses. Proposed categories are intentionally **not featured**, so review does not assume a homepage redesign. The JSON is not imported by seeding or application startup.

## Existing categories

| Category | Icon | Slug | Description |
|---|---|---|---|
| Solar & Energy | `Sun` | `solar-energy` | Solar installers, battery storage, EV chargers, and energy audits for homes and small businesses. |
| Dental | `Stethoscope` | `dental` | General dentistry, hygiene, orthodontics, and emergency dental care. |
| Coffee & Cafes | `Coffee` | `coffee-cafes` | Independent coffee shops, roasters, bakeries, and places to meet a neighbor. |
| Auto Repair | `Car` | `auto-repair` | Mechanics, body shops, tire shops, and maintenance specialists. |
| HVAC & Heating | `Wind` | `hvac-heating` | Heating, ventilation, air conditioning, and indoor air quality. |
| Roofing | `Home` | `roofing` | Roof repair, replacement, storm damage, and gutter services. |
| Garden & Landscaping | `Flower2` | `garden-landscaping` | Landscape design, maintenance, native gardens, and outdoor care. |
| Plumbing | `Wrench` | `plumbing` | Plumbers for leaks, water heaters, drains, and repiping. |
| Bike Shops | `Bike` | `bike-shops` | Bike sales, repairs, fittings, and e-bike service. |
| Flowers & Gifts | `Flower2` | `flowers-gifts` | Florists, gift shops, and thoughtful local makers. |
| Fitness & Wellness | `Activity` | `fitness-wellness` | Physical therapy, studios, trainers, and everyday wellness. |
| Restaurants | `Utensils` | `restaurants` | Neighborhood restaurants, takeout, and special-occasion dining. |

## Proposed additions

These 20 additions use four existing symbols and 16 newly supported symbols. A category with no active listings is not evidence of a working business inventory.

| Category | Icon | Proposed slug | Description |
|---|---|---|---|
| Beauty Salons & Barbers | `Scissors` | `beauty-salons-barbers` | Hair salons, barbers, beauty studios, and local styling services. |
| Nail & Spa | `Sparkles` | `nail-spa` | Nail studios, day spas, massage, and personal-care treatments. |
| Hotels & Guest Houses | `BedDouble` | `hotels-guest-houses` | Hotels, inns, lodges, and guest houses for overnight stays. |
| Vacation Rentals | `House` | `vacation-rentals` | Vacation homes, short-term rentals, and managed lodging properties. |
| Tour Operators | `Plane` | `tour-operators` | Guided tours, sightseeing operators, and destination experiences. |
| Water Sports & Boat Charters | `Ship` | `water-sports-boat-charters` | Boat charters, kayak outfitters, surf rentals, and water-sport operators. |
| Fishing Charters | `Fish` | `fishing-charters` | Guided fishing trips, charter captains, and fishing outfitters. |
| Car Rental | `KeyRound` | `car-rental` | Car-rental agencies, vehicle hires, and short-term transport providers. |
| Taxi & Transport | `CarTaxiFront` | `taxi-transport` | Taxis, rideshare drivers, airport transfers, and local transport services. |
| Grocery & Convenience | `ShoppingCart` | `grocery-convenience` | Grocery stores, convenience shops, markets, and neighborhood food retailers. |
| Pharmacies | `Pill` | `pharmacies` | Community pharmacies, prescription services, and pharmacy consultations. |
| Doctors & Clinics | `Stethoscope` | `doctors-clinics` | Medical clinics, primary-care offices, and local physician practices. |
| Hardware & Building Supplies | `Hammer` | `hardware-building-supplies` | Hardware stores, lumber yards, and building-material suppliers. |
| Electricians | `Zap` | `electricians` | Electrical installation, wiring, repairs, and licensed electrical contractors. |
| Marine & Boat Repair | `Wrench` | `marine-boat-repair` | Boat repair, marine mechanics, hull maintenance, and nautical equipment service. |
| Clothing & Boutiques | `Shirt` | `clothing-boutiques` | Independent boutiques, fashion retailers, and local clothing stores. |
| Jewelry & Watches | `Gem` | `jewelry-watches` | Jewelry boutiques, watch retailers, repairs, and custom jewelry makers. |
| Furniture & Home Goods | `Sofa` | `furniture-home-goods` | Furniture stores, home decor retailers, and independent home-goods shops. |
| Real Estate & Property Management | `Landmark` | `real-estate-property-management` | Real-estate agencies, brokers, and local property-management services. |
| Bakeries & Pastries | `Cake` | `bakeries-pastries` | Bakeries, pastry shops, cake makers, and neighborhood bread specialists. |

## Available symbols not used in this mapping

`Building2` remains the dedicated fallback. `Mountain`, `ShoppingBag`, `Tent`, `Ticket`, and `UtensilsCrossed` remain available for other categories, such as outdoor experiences, events or a dedicated dining icon.

## Review checks

- All 32 slugs are unique; all 12 seeded entries match the current seed definitions.
- All mapped icon names exist in the shared allowlist.
- Twenty new symbols are supported; no existing category icon is reassigned.
- Proposed featured flags are false and sort order follows the existing categories.
- No category or city database records were added by this change.

Machine-readable counterpart: `docs/category-icon-mapping.json`. City expansion remains a separate proposal; see `docs/CITY_EXPANSION_PLAN.md`.
