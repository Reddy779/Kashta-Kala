import sofa from "@/assets/sofa-modern.jpg";
import bed from "@/assets/bed-platform.jpg";
import wardrobe from "@/assets/wardrobe.jpg";
import dining from "@/assets/dining-table.jpg";
import tv from "@/assets/tv-unit.jpg";
import desk from "@/assets/study-desk.jpg";
import shelf from "@/assets/bookshelf.jpg";
import kitchen from "@/assets/kitchen-cabinet.jpg";

export type Design = {
  id: string;
  name: string;
  category: "Sofa" | "Bed" | "Cabinet" | "Dining" | "Storage" | "Office" | "Kitchen";
  image: string;
  estSqft: number; // suggested sq ft of wood for a typical build
  description: string;
};

export const DESIGNS: Design[] = [
  {
    id: "sofa-mid-century",
    name: "Mid-Century 3-Seater Sofa",
    category: "Sofa",
    image: sofa,
    estSqft: 32,
    description:
      "Walnut-leg sofa with beige fabric cushions. Clean lines, light frame.",
  },
  {
    id: "bed-platform-king",
    name: "Walnut Platform Bed (King)",
    category: "Bed",
    image: bed,
    estSqft: 70,
    description:
      "Low-profile platform bed with thick headboard. Solid walnut finish.",
  },
  {
    id: "wardrobe-4door",
    name: "4-Door Sliding Wardrobe",
    category: "Cabinet",
    image: wardrobe,
    estSqft: 95,
    description:
      "Floor-to-ceiling wardrobe in teak with brass pull handles.",
  },
  {
    id: "dining-6seater",
    name: "6-Seater Oak Dining Set",
    category: "Dining",
    image: dining,
    estSqft: 60,
    description: "Sculpted oak table with six matching chairs.",
  },
  {
    id: "tv-unit-wall",
    name: "Wall-Mounted TV Unit",
    category: "Storage",
    image: tv,
    estSqft: 45,
    description: "Walnut TV console with 3 drawers and side panel storage.",
  },
  {
    id: "study-desk",
    name: "Study Desk with Hutch",
    category: "Office",
    image: desk,
    estSqft: 40,
    description: "Teak study desk with bookshelf hutch and 3 drawers.",
  },
  {
    id: "bookshelf-open",
    name: "Open Bookshelf (5 Tiers)",
    category: "Storage",
    image: shelf,
    estSqft: 50,
    description: "Walnut bookshelf with metal supports. Five generous tiers.",
  },
  {
    id: "kitchen-modular",
    name: "Modular Kitchen Cabinet Set",
    category: "Kitchen",
    image: kitchen,
    estSqft: 110,
    description: "Teak modular kitchen with handle-less doors and oven niche.",
  },
];

export const CATEGORIES = [
  "All",
  "Sofa",
  "Bed",
  "Cabinet",
  "Dining",
  "Storage",
  "Office",
  "Kitchen",
] as const;

export const WOOD_TYPES = [
  { name: "Plywood", ratePerSqft: 85 },
  { name: "Pine", ratePerSqft: 120 },
  { name: "Sheesham", ratePerSqft: 320 },
  { name: "Teak", ratePerSqft: 560 },
  { name: "Walnut", ratePerSqft: 480 },
  { name: "Oak", ratePerSqft: 420 },
  { name: "MDF", ratePerSqft: 70 },
] as const;
