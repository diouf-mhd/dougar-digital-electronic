import type { ArtKind, Category, ColorOption, Product, Variant } from "@/lib/types";

// ============================================================
//  CATALOGUE — modifiez les prix (en FCFA) et les produits ici.
//  Les prix ci-dessous sont INDICATIFS, à adapter à votre marché.
// ============================================================

/** Génère des variantes de capacité : base = prix de la plus petite capacité, step = écart entre paliers */
const tiers = (labels: string[], base: number, steps: number[]): Variant[] =>
  labels.map((label, i) => ({ label, price: base + (steps[i] ?? steps[steps.length - 1] * (i + 1)) }));

const GO = (n: number) => (n >= 1024 ? `${n / 1024} To` : `${n} Go`);
const storages = (sizes: number[], base: number, steps: number[]) =>
  tiers(sizes.map(GO), base, steps);

const c = (name: string, hex: string): ColorOption => ({ name, hex });

function iphone(
  id: string,
  name: string,
  year: number,
  art: ArtKind,
  colors: ColorOption[],
  sizes: number[],
  base: number,
  steps: number[],
  badge?: string
): Product {
  return {
    id,
    category: "iphone",
    name,
    year,
    art,
    colors,
    variantLabel: "Stockage",
    variants: storages(sizes, base, steps),
    badge,
  };
}

// ------------------------------- iPHONE -------------------------------
const iphones: Product[] = [
  // --- iPhone 18 (dernière génération) ---
  iphone("iphone-18-pro-max", "iPhone 18 Pro Max", 2026, "iphone-bar",
    [c("Noir", "#2b2b2e"), c("Argent", "#e3e4e6"), c("Glacier", "#b9d3e0"), c("Bordeaux", "#6e2433")],
    [256, 512, 1024, 2048], 1150000, [0, 150000, 300000, 560000], "Nouveau"),
  iphone("iphone-18-pro", "iPhone 18 Pro", 2026, "iphone-bar",
    [c("Noir", "#2b2b2e"), c("Argent", "#e3e4e6"), c("Glacier", "#b9d3e0"), c("Bordeaux", "#6e2433")],
    [256, 512, 1024, 2048], 1000000, [0, 150000, 300000, 560000], "Nouveau"),

  // --- iPhone 17 ---
  iphone("iphone-17-pro-max", "iPhone 17 Pro Max", 2025, "iphone-bar",
    [c("Bleu intense", "#2f4a73"), c("Orange cosmique", "#e0702f"), c("Argent", "#e3e4e6")],
    [256, 512, 1024, 2048], 950000, [0, 140000, 280000, 520000]),
  iphone("iphone-17-pro", "iPhone 17 Pro", 2025, "iphone-bar",
    [c("Bleu intense", "#2f4a73"), c("Orange cosmique", "#e0702f"), c("Argent", "#e3e4e6")],
    [256, 512, 1024], 850000, [0, 140000, 280000]),
  iphone("iphone-air", "iPhone Air", 2025, "iphone-air",
    [c("Noir sidéral", "#1f1f22"), c("Blanc nuage", "#f3f2ee"), c("Or clair", "#e8d6ae"), c("Bleu ciel", "#b8d2e6")],
    [256, 512, 1024], 750000, [0, 130000, 260000]),
  iphone("iphone-17", "iPhone 17", 2025, "iphone-bar",
    [c("Noir", "#2a2a2c"), c("Blanc", "#f5f5f3"), c("Bleu brume", "#a9c1d9"), c("Sauge", "#a8b89a"), c("Lavande", "#c9bddc")],
    [256, 512], 600000, [0, 130000]),

  // --- iPhone 16 ---
  iphone("iphone-16-pro-max", "iPhone 16 Pro Max", 2024, "iphone-cam3",
    [c("Titane noir", "#3a3a3c"), c("Titane blanc", "#eceae6"), c("Titane naturel", "#b9ad9f"), c("Titane désert", "#c1a58a")],
    [256, 512, 1024], 780000, [0, 130000, 260000]),
  iphone("iphone-16-pro", "iPhone 16 Pro", 2024, "iphone-cam3",
    [c("Titane noir", "#3a3a3c"), c("Titane blanc", "#eceae6"), c("Titane naturel", "#b9ad9f"), c("Titane désert", "#c1a58a")],
    [128, 256, 512, 1024], 650000, [0, 70000, 190000, 320000]),
  iphone("iphone-16-plus", "iPhone 16 Plus", 2024, "iphone-cam2v",
    [c("Noir", "#2a2a2c"), c("Blanc", "#f5f5f3"), c("Rose", "#f0b9d0"), c("Sarcelle", "#8fbdb7"), c("Outremer", "#8b9cf0")],
    [128, 256, 512], 520000, [0, 70000, 190000]),
  iphone("iphone-16", "iPhone 16", 2024, "iphone-cam2v",
    [c("Noir", "#2a2a2c"), c("Blanc", "#f5f5f3"), c("Rose", "#f0b9d0"), c("Sarcelle", "#8fbdb7"), c("Outremer", "#8b9cf0")],
    [128, 256, 512], 460000, [0, 70000, 190000]),
  iphone("iphone-16e", "iPhone 16e", 2025, "iphone-cam1",
    [c("Noir", "#2a2a2c"), c("Blanc", "#f5f5f3")],
    [128, 256, 512], 380000, [0, 60000, 160000]),

  // --- iPhone 15 ---
  iphone("iphone-15-pro-max", "iPhone 15 Pro Max", 2023, "iphone-cam3",
    [c("Titane noir", "#3b3b3d"), c("Titane blanc", "#e9e8e4"), c("Titane bleu", "#3d4c5c"), c("Titane naturel", "#b7aa9a")],
    [256, 512, 1024], 620000, [0, 120000, 240000]),
  iphone("iphone-15-pro", "iPhone 15 Pro", 2023, "iphone-cam3",
    [c("Titane noir", "#3b3b3d"), c("Titane blanc", "#e9e8e4"), c("Titane bleu", "#3d4c5c"), c("Titane naturel", "#b7aa9a")],
    [128, 256, 512, 1024], 520000, [0, 60000, 170000, 290000]),
  iphone("iphone-15-plus", "iPhone 15 Plus", 2023, "iphone-cam2v",
    [c("Noir", "#3a3b3d"), c("Bleu", "#c6d7e3"), c("Vert", "#cfdcc7"), c("Jaune", "#f0e7a8"), c("Rose", "#f1d4d6")],
    [128, 256, 512], 430000, [0, 60000, 170000]),
  iphone("iphone-15", "iPhone 15", 2023, "iphone-cam2v",
    [c("Noir", "#3a3b3d"), c("Bleu", "#c6d7e3"), c("Vert", "#cfdcc7"), c("Jaune", "#f0e7a8"), c("Rose", "#f1d4d6")],
    [128, 256, 512], 380000, [0, 60000, 170000]),

  // --- iPhone 14 ---
  iphone("iphone-14-pro-max", "iPhone 14 Pro Max", 2022, "iphone-cam3",
    [c("Noir sidéral", "#2c2c2e"), c("Argent", "#e8e8ea"), c("Or", "#f0dcb8"), c("Violet intense", "#58495e")],
    [128, 256, 512, 1024], 480000, [0, 60000, 160000, 260000]),
  iphone("iphone-14-pro", "iPhone 14 Pro", 2022, "iphone-cam3",
    [c("Noir sidéral", "#2c2c2e"), c("Argent", "#e8e8ea"), c("Or", "#f0dcb8"), c("Violet intense", "#58495e")],
    [128, 256, 512, 1024], 420000, [0, 60000, 160000, 260000]),
  iphone("iphone-14-plus", "iPhone 14 Plus", 2022, "iphone-cam2v",
    [c("Minuit", "#2f3640"), c("Lumière stellaire", "#f1ece3"), c("Mauve", "#d6cfe3"), c("Bleu", "#a9c7e0"), c("Rouge", "#c22636"), c("Jaune", "#f4e58f")],
    [128, 256, 512], 340000, [0, 55000, 150000]),
  iphone("iphone-14", "iPhone 14", 2022, "iphone-cam2v",
    [c("Minuit", "#2f3640"), c("Lumière stellaire", "#f1ece3"), c("Mauve", "#d6cfe3"), c("Bleu", "#a9c7e0"), c("Rouge", "#c22636"), c("Jaune", "#f4e58f")],
    [128, 256, 512], 300000, [0, 55000, 150000]),

  // --- iPhone 13 ---
  iphone("iphone-13-pro-max", "iPhone 13 Pro Max", 2021, "iphone-cam3",
    [c("Graphite", "#54524f"), c("Or", "#fae7cf"), c("Argent", "#f1f2ed"), c("Bleu Sierra", "#a7c1d9"), c("Vert Alpin", "#576856")],
    [128, 256, 512, 1024], 380000, [0, 50000, 130000, 210000]),
  iphone("iphone-13-pro", "iPhone 13 Pro", 2021, "iphone-cam3",
    [c("Graphite", "#54524f"), c("Or", "#fae7cf"), c("Argent", "#f1f2ed"), c("Bleu Sierra", "#a7c1d9"), c("Vert Alpin", "#576856")],
    [128, 256, 512, 1024], 330000, [0, 50000, 130000, 210000]),
  iphone("iphone-13", "iPhone 13", 2021, "iphone-cam2v",
    [c("Minuit", "#232a31"), c("Lumière stellaire", "#faf6f2"), c("Bleu", "#276787"), c("Rose", "#fad8d7"), c("Rouge", "#bf0013"), c("Vert", "#394c38")],
    [128, 256, 512], 250000, [0, 45000, 120000]),
  iphone("iphone-13-mini", "iPhone 13 mini", 2021, "iphone-cam2v",
    [c("Minuit", "#232a31"), c("Lumière stellaire", "#faf6f2"), c("Bleu", "#276787"), c("Rose", "#fad8d7"), c("Rouge", "#bf0013"), c("Vert", "#394c38")],
    [128, 256, 512], 225000, [0, 45000, 120000]),

  // --- iPhone 12 ---
  iphone("iphone-12-pro-max", "iPhone 12 Pro Max", 2020, "iphone-cam3",
    [c("Graphite", "#52514f"), c("Argent", "#e3e4e1"), c("Or", "#fad7bd"), c("Bleu Pacifique", "#2d4e5c")],
    [128, 256, 512], 290000, [0, 40000, 110000]),
  iphone("iphone-12-pro", "iPhone 12 Pro", 2020, "iphone-cam3",
    [c("Graphite", "#52514f"), c("Argent", "#e3e4e1"), c("Or", "#fad7bd"), c("Bleu Pacifique", "#2d4e5c")],
    [128, 256, 512], 250000, [0, 40000, 110000]),
  iphone("iphone-12", "iPhone 12", 2020, "iphone-cam2v",
    [c("Noir", "#1f2024"), c("Blanc", "#f2f2f0"), c("Rouge", "#bf0013"), c("Vert", "#aee1cd"), c("Bleu", "#0a3d62"), c("Mauve", "#d1cdda")],
    [64, 128, 256], 195000, [0, 25000, 65000]),
  iphone("iphone-12-mini", "iPhone 12 mini", 2020, "iphone-cam2v",
    [c("Noir", "#1f2024"), c("Blanc", "#f2f2f0"), c("Rouge", "#bf0013"), c("Vert", "#aee1cd"), c("Bleu", "#0a3d62"), c("Mauve", "#d1cdda")],
    [64, 128, 256], 170000, [0, 25000, 65000]),

  // --- iPhone 11 ---
  iphone("iphone-11-pro-max", "iPhone 11 Pro Max", 2019, "iphone-cam3",
    [c("Gris sidéral", "#4e5851"), c("Argent", "#ebebe4"), c("Or", "#fad4b8"), c("Vert nuit", "#4e5851")],
    [64, 256, 512], 215000, [0, 35000, 80000]),
  iphone("iphone-11-pro", "iPhone 11 Pro", 2019, "iphone-cam3",
    [c("Gris sidéral", "#4e5851"), c("Argent", "#ebebe4"), c("Or", "#fad4b8"), c("Vert nuit", "#4e5851")],
    [64, 256, 512], 190000, [0, 35000, 80000]),
  iphone("iphone-11", "iPhone 11", 2019, "iphone-cam2v",
    [c("Noir", "#242424"), c("Vert", "#aee1cd"), c("Jaune", "#fce7a2"), c("Mauve", "#d1cdda"), c("Rouge", "#bf0013"), c("Blanc", "#f9f6ef")],
    [64, 128, 256], 145000, [0, 20000, 50000]),

  // --- iPhone XS / XR ---
  iphone("iphone-xs-max", "iPhone XS Max", 2018, "iphone-cam2v",
    [c("Gris sidéral", "#3a3b3d"), c("Argent", "#e3e4e1"), c("Or", "#f4dcc0")],
    [64, 256, 512], 130000, [0, 30000, 60000]),
  iphone("iphone-xs", "iPhone XS", 2018, "iphone-cam2v",
    [c("Gris sidéral", "#3a3b3d"), c("Argent", "#e3e4e1"), c("Or", "#f4dcc0")],
    [64, 256, 512], 115000, [0, 30000, 60000]),
  iphone("iphone-xr", "iPhone XR", 2018, "iphone-cam1",
    [c("Noir", "#1f1f21"), c("Blanc", "#f2f2f2"), c("Bleu", "#5fb2e7"), c("Jaune", "#fbd946"), c("Corail", "#ff6f5c"), c("Rouge", "#bf0013")],
    [64, 128, 256], 95000, [0, 15000, 35000]),
];

// -------------------------------- iPAD --------------------------------
const ipads: Product[] = [
  {
    id: "ipad-pro-13-m5", category: "ipad", name: "iPad Pro 13\" M5", year: 2025, art: "ipad-pro", badge: "Pro",
    colors: [c("Noir sidéral", "#2a2a2c"), c("Argent", "#e3e4e6")],
    variantLabel: "Stockage", variants: storages([256, 512, 1024, 2048], 1100000, [0, 150000, 400000, 650000]),
  },
  {
    id: "ipad-pro-11-m5", category: "ipad", name: "iPad Pro 11\" M5", year: 2025, art: "ipad-pro",
    colors: [c("Noir sidéral", "#2a2a2c"), c("Argent", "#e3e4e6")],
    variantLabel: "Stockage", variants: storages([256, 512, 1024, 2048], 800000, [0, 150000, 400000, 650000]),
  },
  {
    id: "ipad-air-13", category: "ipad", name: "iPad Air 13\" M3", year: 2025, art: "ipad",
    colors: [c("Gris sidéral", "#6b6d73"), c("Bleu", "#9db5cf"), c("Mauve", "#c9bfdc"), c("Lumière stellaire", "#f1ece3")],
    variantLabel: "Stockage", variants: storages([128, 256, 512, 1024], 600000, [0, 60000, 160000, 260000]),
  },
  {
    id: "ipad-air-11", category: "ipad", name: "iPad Air 11\" M3", year: 2025, art: "ipad",
    colors: [c("Gris sidéral", "#6b6d73"), c("Bleu", "#9db5cf"), c("Mauve", "#c9bfdc"), c("Lumière stellaire", "#f1ece3")],
    variantLabel: "Stockage", variants: storages([128, 256, 512, 1024], 450000, [0, 60000, 160000, 260000]),
  },
  {
    id: "ipad-mini-7", category: "ipad", name: "iPad mini (A17 Pro)", year: 2024, art: "ipad",
    colors: [c("Gris sidéral", "#6b6d73"), c("Bleu", "#9db5cf"), c("Mauve", "#c9bfdc"), c("Lumière stellaire", "#f1ece3")],
    variantLabel: "Stockage", variants: storages([128, 256, 512], 330000, [0, 60000, 160000]),
  },
  {
    id: "ipad-a16", category: "ipad", name: "iPad 11\" (A16)", year: 2025, art: "ipad",
    colors: [c("Bleu", "#9db5cf"), c("Rose", "#f0c9d4"), c("Jaune", "#f4e58f"), c("Argent", "#e3e4e6")],
    variantLabel: "Stockage", variants: storages([128, 256, 512], 280000, [0, 55000, 150000]),
  },
  {
    id: "ipad-9", category: "ipad", name: "iPad 9e génération", year: 2021, art: "ipad",
    colors: [c("Gris sidéral", "#6b6d73"), c("Argent", "#e3e4e6")],
    variantLabel: "Stockage", variants: storages([64, 256], 175000, [0, 50000]),
  },
];

// ----------------------------- APPLE WATCH -----------------------------
const watches: Product[] = [
  {
    id: "watch-ultra-3", category: "watch", name: "Apple Watch Ultra 3", year: 2025, art: "watch-ultra", badge: "Nouveau",
    colors: [c("Titane naturel", "#b9b0a3"), c("Titane noir", "#2d2d2f")],
    variantLabel: "Taille", variants: [{ label: "49 mm", price: 560000 }],
  },
  {
    id: "watch-s11", category: "watch", name: "Apple Watch Series 11", year: 2025, art: "watch",
    colors: [c("Noir de jais", "#1c1c1e"), c("Or rose", "#e6c1b0"), c("Argent", "#dcdde0"), c("Gris sidéral", "#5a5b60")],
    variantLabel: "Taille", variants: [{ label: "42 mm", price: 330000 }, { label: "46 mm", price: 360000 }],
  },
  {
    id: "watch-s10", category: "watch", name: "Apple Watch Series 10", year: 2024, art: "watch",
    colors: [c("Noir de jais", "#1c1c1e"), c("Or rose", "#e6c1b0"), c("Argent", "#dcdde0")],
    variantLabel: "Taille", variants: [{ label: "42 mm", price: 280000 }, { label: "46 mm", price: 305000 }],
  },
  {
    id: "watch-se3", category: "watch", name: "Apple Watch SE 3", year: 2025, art: "watch",
    colors: [c("Minuit", "#2f3640"), c("Lumière stellaire", "#f1ece3")],
    variantLabel: "Taille", variants: [{ label: "40 mm", price: 190000 }, { label: "44 mm", price: 210000 }],
  },
  {
    id: "watch-s9", category: "watch", name: "Apple Watch Series 9", year: 2023, art: "watch",
    colors: [c("Minuit", "#2f3640"), c("Lumière stellaire", "#f1ece3"), c("Rose", "#f1d4d6"), c("Rouge", "#bf0013")],
    variantLabel: "Taille", variants: [{ label: "41 mm", price: 220000 }, { label: "45 mm", price: 240000 }],
  },
];

// ------------------------------ CHARGEURS ------------------------------
const one = (price: number, label = "Standard"): Variant[] => [{ label, price }];
const chargers: Product[] = [
  { id: "chg-20w", category: "chargeur", name: "Chargeur secteur USB-C 20 W", art: "charger", subtitle: "Charge rapide iPhone",
    colors: [c("Blanc", "#f5f5f5")], variantLabel: "Version", variants: one(15000) },
  { id: "chg-35w", category: "chargeur", name: "Chargeur double USB-C 35 W", art: "charger", subtitle: "2 appareils en même temps",
    colors: [c("Blanc", "#f5f5f5")], variantLabel: "Version", variants: one(25000) },
  { id: "chg-70w", category: "chargeur", name: "Chargeur USB-C 70 W", art: "charger", subtitle: "iPad & MacBook Air",
    colors: [c("Blanc", "#f5f5f5")], variantLabel: "Version", variants: one(38000) },
  { id: "cable-usbc-lightning", category: "chargeur", name: "Câble USB-C vers Lightning", art: "cable", subtitle: "Compatible iPhone XR → 14",
    colors: [c("Blanc", "#f5f5f5")], variantLabel: "Longueur", variants: [{ label: "1 m", price: 8000 }, { label: "2 m", price: 12000 }] },
  { id: "cable-usbc", category: "chargeur", name: "Câble USB-C vers USB-C", art: "cable", subtitle: "iPhone 15 → 18, iPad",
    colors: [c("Blanc", "#f5f5f5"), c("Noir", "#222222")], variantLabel: "Longueur", variants: [{ label: "1 m", price: 8000 }, { label: "2 m", price: 12000 }] },
  { id: "magsafe", category: "chargeur", name: "Chargeur sans fil MagSafe", art: "magsafe", subtitle: "Charge magnétique 15 W",
    colors: [c("Blanc", "#f5f5f5")], variantLabel: "Longueur", variants: [{ label: "1 m", price: 35000 }, { label: "2 m", price: 42000 }] },
  { id: "wireless-3in1", category: "chargeur", name: "Station de charge 3-en-1", art: "magsafe", subtitle: "iPhone + Watch + AirPods",
    colors: [c("Blanc", "#f5f5f5"), c("Noir", "#222222")], variantLabel: "Version", variants: one(55000) },
  { id: "powerbank", category: "chargeur", name: "Batterie externe MagSafe 10 000 mAh", art: "powerbank", subtitle: "Se fixe au dos de l'iPhone",
    colors: [c("Noir", "#222222"), c("Blanc", "#f5f5f5")], variantLabel: "Capacité", variants: [{ label: "10 000 mAh", price: 45000 }, { label: "20 000 mAh", price: 65000 }] },
];

// ----------------------------- ACCESSOIRES -----------------------------
const caseModels = (base: number): Variant[] =>
  ["iPhone XR", "iPhone 11", "iPhone 12", "iPhone 13", "iPhone 14", "iPhone 15", "iPhone 16", "iPhone 17"].map((label, i) => ({
    label, price: base + Math.floor(i / 2) * 1000,
  }));
const accessories: Product[] = [
  { id: "airpods-pro-3", category: "accessoire", name: "AirPods Pro 3", art: "airpods", year: 2025, badge: "Nouveau",
    colors: [c("Blanc", "#f5f5f5")], variantLabel: "Version", variants: one(185000) },
  { id: "airpods-4", category: "accessoire", name: "AirPods 4", art: "airpods", year: 2024,
    colors: [c("Blanc", "#f5f5f5")], variantLabel: "Version", variants: [{ label: "Standard", price: 110000 }, { label: "Réduction de bruit", price: 140000 }] },
  { id: "airpods-max", category: "accessoire", name: "AirPods Max", art: "airpods",
    colors: [c("Minuit", "#2f3640"), c("Bleu", "#9db5cf"), c("Rose", "#f0c9d4")], variantLabel: "Version", variants: one(380000) },
  { id: "pencil-pro", category: "accessoire", name: "Apple Pencil Pro", art: "pencil", subtitle: "iPad Pro M4/M5, iPad Air M2/M3",
    colors: [c("Blanc", "#f5f5f5")], variantLabel: "Version", variants: one(125000) },
  { id: "pencil-usbc", category: "accessoire", name: "Apple Pencil (USB-C)", art: "pencil",
    colors: [c("Blanc", "#f5f5f5")], variantLabel: "Version", variants: one(75000) },
  { id: "airtag", category: "accessoire", name: "AirTag", art: "airtag", subtitle: "Retrouvez vos affaires",
    colors: [c("Argent", "#dcdde0")], variantLabel: "Pack", variants: [{ label: "1 AirTag", price: 30000 }, { label: "Pack de 4", price: 105000 }] },
  { id: "case-silicone", category: "accessoire", name: "Coque silicone MagSafe", art: "case", subtitle: "Choisissez votre modèle",
    colors: [c("Noir", "#222222"), c("Blanc", "#f5f5f5"), c("Bleu", "#5b8fc9"), c("Rose", "#f1a7c0"), c("Rouge", "#c22636"), c("Vert", "#5f8f6b")],
    variantLabel: "Modèle", variants: caseModels(12000) },
  { id: "case-clear", category: "accessoire", name: "Coque transparente anti-choc", art: "case", subtitle: "Protection renforcée",
    colors: [c("Transparent", "#e8eef2")], variantLabel: "Modèle", variants: caseModels(6000) },
  { id: "glass", category: "accessoire", name: "Verre trempé 9H", art: "glass", subtitle: "Protection écran",
    colors: [c("Transparent", "#e8eef2")], variantLabel: "Modèle", variants: caseModels(3000) },
  { id: "carmount", category: "accessoire", name: "Support voiture MagSafe", art: "carmount",
    colors: [c("Noir", "#222222")], variantLabel: "Version", variants: one(18000) },
  { id: "earpods", category: "accessoire", name: "EarPods USB-C", art: "airpods", subtitle: "Écouteurs filaires",
    colors: [c("Blanc", "#f5f5f5")], variantLabel: "Version", variants: one(15000) },
];


// ---------------- Consoles PlayStation ----------------
const consoles: Product[] = [
  { id: "ps3", category: "console", name: "PlayStation 3", subtitle: "PS3 — jeux et Blu-ray", art: "console-ps3",
    colors: [c("Noir", "#1c1c1e")], variantLabel: "Stockage", variants: [{ label: "160 Go", price: 85000 }, { label: "320 Go", price: 100000 }] },
  { id: "ps3-slim", category: "console", name: "PlayStation 3 Slim", subtitle: "Plus fine et silencieuse", art: "console-ps3",
    colors: [c("Noir", "#1c1c1e")], variantLabel: "Stockage", variants: [{ label: "160 Go", price: 95000 }, { label: "320 Go", price: 110000 }] },
  { id: "ps4", category: "console", name: "PlayStation 4", subtitle: "PS4 — 1080p", art: "console-ps4",
    colors: [c("Noir", "#1c1c1e")], variantLabel: "Stockage", variants: [{ label: "500 Go", price: 150000 }, { label: "1 To", price: 170000 }] },
  { id: "ps4-slim", category: "console", name: "PlayStation 4 Slim", subtitle: "Compacte, 1080p HDR", art: "console-ps4",
    colors: [c("Noir", "#1c1c1e")], variantLabel: "Stockage", variants: [{ label: "500 Go", price: 175000 }, { label: "1 To", price: 195000 }] },
  { id: "ps4-pro", category: "console", name: "PlayStation 4 Pro", subtitle: "4K et HDR", art: "console-ps4",
    colors: [c("Noir", "#1c1c1e")], variantLabel: "Stockage", variants: [{ label: "1 To", price: 240000 }] },
  { id: "ps5", category: "console", name: "PlayStation 5", subtitle: "SSD ultra-rapide, 4K 120 Hz", art: "console-ps5", badge: "Populaire",
    colors: [c("Blanc", "#f2f2f4")], variantLabel: "Version", variants: [{ label: "Digitale", price: 330000 }, { label: "Standard (lecteur)", price: 370000 }] },
  { id: "ps5-slim", category: "console", name: "PlayStation 5 Slim", subtitle: "Plus compacte, SSD 1 To", art: "console-ps5",
    colors: [c("Blanc", "#f2f2f4")], variantLabel: "Version", variants: [{ label: "Digitale 1 To", price: 360000 }, { label: "Standard 1 To", price: 400000 }] },
  { id: "ps5-pro", category: "console", name: "PlayStation 5 Pro", subtitle: "Le plus puissant, SSD 2 To", art: "console-ps5", badge: "Nouveau",
    colors: [c("Blanc", "#f2f2f4")], variantLabel: "Version", variants: one(550000) },
  { id: "manette-dualshock-4", category: "console", name: "Manette DualShock 4", subtitle: "PS4 — sans fil", art: "controller",
    colors: [c("Noir", "#1c1c1e"), c("Rouge", "#b3202e"), c("Bleu", "#2e5aa8"), c("Blanc", "#f2f2f4"), c("Camouflage", "#6b7a5a")],
    variantLabel: "Version", variants: one(35000) },
  { id: "manette-dualsense", category: "console", name: "Manette DualSense", subtitle: "PS5 — retour haptique", art: "controller",
    colors: [c("Blanc", "#f2f2f4"), c("Noir minuit", "#1c1c24"), c("Rouge cosmique", "#a3192b"), c("Bleu nova", "#3a56c4"), c("Rose chroma", "#d95f9a"), c("Violet galactique", "#6b4aa0"), c("Camouflage", "#7a7f6e")],
    variantLabel: "Version", variants: one(55000) },
  { id: "manette-dualsense-edge", category: "console", name: "Manette DualSense Edge", subtitle: "PS5 — personnalisable, pro", art: "controller", badge: "Pro",
    colors: [c("Blanc", "#f2f2f4")], variantLabel: "Version", variants: one(140000) },
];

// ---------------- Maison, image, informatique, énergie ----------------
const NOIR = c("Noir", "#1c1c1e"), BLANC = c("Blanc", "#f2f2f4"), INOX = c("Inox", "#b8bcc2"), ROUGE = c("Rouge", "#c22636");
/** variantes à partir d'une liste [libellé, prix] */
const vs = (...l: [string, number][]): Variant[] => l.map(([label, price]) => ({ label, price }));
const MARQUES_TV = (a: number, b: number, d: number, e: number) => vs(["Hisense", a], ["TCL", b], ["LG", d], ["Samsung", e]);

const maison: Product[] = [
  // ----- Télévisions (la marque se choisit dans les options) -----
  { id: "tv-32", category: "tv", name: 'Smart TV 32"', subtitle: "HD, Wi-Fi, YouTube, Netflix", art: "tv", colors: [NOIR], variantLabel: "Marque", variants: MARQUES_TV(85000, 90000, 105000, 110000) },
  { id: "tv-43", category: "tv", name: 'Smart TV 43"', subtitle: "Full HD / 4K, Wi-Fi", art: "tv", colors: [NOIR], variantLabel: "Marque", variants: MARQUES_TV(150000, 155000, 185000, 195000) },
  { id: "tv-50", category: "tv", name: 'Smart TV 50"', subtitle: "4K UHD, Wi-Fi", art: "tv", colors: [NOIR], variantLabel: "Marque", variants: MARQUES_TV(210000, 215000, 250000, 265000) },
  { id: "tv-55", category: "tv", name: 'Smart TV 55"', subtitle: "4K UHD, Wi-Fi", art: "tv", colors: [NOIR], variantLabel: "Marque", variants: MARQUES_TV(260000, 270000, 320000, 340000) },
  { id: "tv-65", category: "tv", name: 'Smart TV 65"', subtitle: "4K UHD, grand écran", art: "tv", colors: [NOIR], variantLabel: "Marque", variants: MARQUES_TV(380000, 395000, 480000, 500000) },
  { id: "tv-75", category: "tv", name: 'Smart TV 75"', subtitle: "4K UHD, très grand écran", art: "tv", colors: [NOIR], variantLabel: "Marque", variants: MARQUES_TV(560000, 580000, 750000, 780000) },

  // ----- Climatisation -----
  { id: "clim-9000btu", category: "clim", name: "Climatiseur 9 000 BTU (1 CV)", subtitle: "Split mural — pièce jusqu'à 12 m²", art: "ac", colors: [BLANC], variantLabel: "Marque", variants: vs(["Midea", 190000], ["Hisense", 205000], ["LG", 260000]) },
  { id: "clim-12000btu", category: "clim", name: "Climatiseur 12 000 BTU (1,5 CV)", subtitle: "Split mural — pièce jusqu'à 18 m²", art: "ac", colors: [BLANC], variantLabel: "Marque", variants: vs(["Midea", 215000], ["Hisense", 235000], ["LG", 295000]) },
  { id: "clim-18000btu", category: "clim", name: "Climatiseur 18 000 BTU (2 CV)", subtitle: "Split mural — pièce jusqu'à 28 m²", art: "ac", colors: [BLANC], variantLabel: "Marque", variants: vs(["Midea", 330000], ["Hisense", 350000], ["LG", 420000]) },
  { id: "clim-24000btu", category: "clim", name: "Climatiseur 24 000 BTU (2,5 CV)", subtitle: "Split mural — grande pièce / salon", art: "ac", colors: [BLANC], variantLabel: "Marque", variants: vs(["Midea", 430000], ["Hisense", 460000], ["LG", 540000]) },
  { id: "ventilateur-sur-pied", category: "clim", name: "Ventilateur sur pied", subtitle: "3 vitesses, oscillant", art: "fan", colors: [NOIR, BLANC], variantLabel: "Taille", variants: vs(['16"', 18000], ['18"', 25000]) },
  { id: "ventilateur-table", category: "clim", name: "Ventilateur de table", subtitle: "Compact et silencieux", art: "fan", colors: [NOIR, BLANC], variantLabel: "Taille", variants: vs(['12"', 12000], ['16"', 16000]) },

  // ----- Électroménager -----
  { id: "refrigerateur-1-porte", category: "electromenager", name: "Réfrigérateur 1 porte", subtitle: "Économe en énergie", art: "fridge", colors: [INOX, BLANC, NOIR], variantLabel: "Capacité", variants: vs(["120 L", 110000], ["170 L", 135000], ["230 L", 165000]) },
  { id: "refrigerateur-2-portes", category: "electromenager", name: "Réfrigérateur 2 portes", subtitle: "Congélateur en haut, No Frost selon modèle", art: "fridge", colors: [INOX, BLANC, NOIR], variantLabel: "Capacité", variants: vs(["250 L", 210000], ["300 L", 245000], ["400 L", 330000]) },
  { id: "refrigerateur-americain", category: "electromenager", name: "Réfrigérateur américain", subtitle: "Side-by-side, grande capacité", art: "fridge", colors: [INOX, NOIR], variantLabel: "Capacité", variants: vs(["500 L", 650000], ["600 L", 850000]) },
  { id: "congelateur-coffre", category: "electromenager", name: "Congélateur coffre", subtitle: "Idéal pour commerces et familles", art: "freezer", colors: [BLANC], variantLabel: "Capacité", variants: vs(["150 L", 120000], ["250 L", 160000], ["350 L", 210000], ["500 L", 290000]) },
  { id: "machine-a-laver-7kg", category: "electromenager", name: "Machine à laver 7 kg", subtitle: "Lavage automatique", art: "washer", colors: [BLANC, INOX], variantLabel: "Type", variants: vs(["Chargement dessus", 130000], ["Chargement frontal", 175000]) },
  { id: "machine-a-laver-10kg", category: "electromenager", name: "Machine à laver 10 kg", subtitle: "Grande capacité familiale", art: "washer", colors: [BLANC, INOX], variantLabel: "Type", variants: vs(["Chargement dessus", 175000], ["Chargement frontal", 260000]) },
  { id: "micro-ondes-20l", category: "electromenager", name: "Micro-ondes 20 L", subtitle: "Réchauffe et décongèle", art: "microwave", colors: [NOIR, INOX, BLANC], variantLabel: "Marque", variants: vs(["Midea", 45000], ["LG", 65000], ["Samsung", 70000]) },
  { id: "micro-ondes-25l", category: "electromenager", name: "Micro-ondes 25 L", subtitle: "Avec grill selon modèle", art: "microwave", colors: [NOIR, INOX, BLANC], variantLabel: "Marque", variants: vs(["Midea", 55000], ["LG", 80000], ["Samsung", 85000]) },
  { id: "micro-ondes-30l", category: "electromenager", name: "Micro-ondes 30 L", subtitle: "Grande capacité, grill", art: "microwave", colors: [NOIR, INOX, BLANC], variantLabel: "Marque", variants: vs(["Midea", 65000], ["LG", 95000], ["Samsung", 100000]) },
  { id: "cafetiere-filtre", category: "electromenager", name: "Cafetière filtre", subtitle: "Café filtre maison", art: "coffee", colors: [NOIR, INOX], variantLabel: "Modèle", variants: vs(["10 tasses", 15000], ["12 tasses programmable", 25000]) },
  { id: "machine-expresso", category: "electromenager", name: "Machine expresso", subtitle: "Pression 15 à 20 bars, buse vapeur", art: "coffee", colors: [NOIR, INOX, ROUGE], variantLabel: "Pression", variants: vs(["15 bars", 60000], ["20 bars", 90000]) },
  { id: "machine-capsules", category: "electromenager", name: "Machine à capsules", subtitle: "Un café en 30 secondes", art: "coffee", colors: [NOIR, ROUGE, BLANC], variantLabel: "Système", variants: vs(["Dolce Gusto", 65000], ["Nespresso", 95000]) },
  { id: "machine-cafe-automatique", category: "electromenager", name: "Machine à café automatique", subtitle: "Broyeur à grains intégré", art: "coffee", colors: [NOIR, INOX], variantLabel: "Gamme", variants: vs(["Standard", 250000], ["Premium", 400000]) },
  { id: "blender", category: "electromenager", name: "Blender", subtitle: "Jus, smoothies, sauces", art: "blender", colors: [NOIR, ROUGE, INOX], variantLabel: "Puissance", variants: vs(["500 W", 18000], ["1000 W", 28000], ["1500 W", 38000]) },
  { id: "aspirateur", category: "electromenager", name: "Aspirateur", subtitle: "Puissant et maniable", art: "vacuum", colors: [NOIR, ROUGE], variantLabel: "Type", variants: vs(["Traîneau 1600 W", 45000], ["Sans fil", 90000]) },
  { id: "cuiseur-riz", category: "electromenager", name: "Cuiseur à riz", subtitle: "Cuisson et maintien au chaud", art: "ricecooker", colors: [BLANC], variantLabel: "Capacité", variants: vs(["1,8 L", 20000], ["2,8 L", 28000]) },

  // ----- Tondeuses à cheveux -----
  { id: "tondeuse-cheveux-pro", category: "tondeuse", name: "Tondeuse à cheveux professionnelle", subtitle: "Pour barbiers et coiffeurs", art: "clipper", colors: [NOIR, c("Or", "#d4a62a"), c("Argent", "#cfd2d8")], variantLabel: "Type", variants: vs(["Filaire", 25000], ["Sans fil", 35000]) },
  { id: "tondeuse-cheveux-barbe", category: "tondeuse", name: "Tondeuse barbe et cheveux", subtitle: "Précision, lames inox", art: "clipper", colors: [NOIR, c("Bleu", "#3a6fb5")], variantLabel: "Type", variants: vs(["Standard", 15000], ["Rechargeable", 22000]) },
  { id: "tondeuse-cheveux-kit", category: "tondeuse", name: "Kit tondeuse complet", subtitle: "Plusieurs sabots et accessoires", art: "clipper", colors: [NOIR], variantLabel: "Kit", variants: vs(["Kit 12 pièces", 28000]) },

  // ----- Informatique -----
  { id: "pc-portable-bureautique", category: "informatique", name: "PC portable bureautique", subtitle: "Études, bureautique, internet", art: "laptop", colors: [c("Argent", "#cfd2d8"), c("Gris sidéral", "#5a5b60")], variantLabel: "Configuration", variants: vs(["Core i3 · 8 Go · 256 Go", 280000], ["Core i5 · 8 Go · 512 Go", 380000], ["Core i7 · 16 Go · 512 Go", 520000]) },
  { id: "pc-portable-gaming", category: "informatique", name: "PC portable gaming", subtitle: "Carte graphique dédiée", art: "laptop", colors: [NOIR], variantLabel: "Configuration", variants: vs(["i5 · 16 Go · RTX 3050", 550000], ["i7 · 16 Go · RTX 4060", 850000], ["i9 · 32 Go · RTX 4070", 1300000]) },
  { id: "imprimante", category: "informatique", name: "Imprimante", subtitle: "Maison et bureau", art: "printer", colors: [NOIR, BLANC], variantLabel: "Type", variants: vs(["Jet d'encre", 55000], ["Laser monochrome", 110000], ["Multifonction", 150000]) },
  { id: "clavier-souris", category: "informatique", name: "Clavier + souris", subtitle: "Ensemble pour PC", art: "keyboard", colors: [NOIR, BLANC], variantLabel: "Type", variants: vs(["Filaire", 8000], ["Sans fil", 12000], ["Gaming", 25000]) },

  // ----- Énergie & sécurité -----
  { id: "onduleur-1000va", category: "energie", name: "Onduleur 1000 VA", subtitle: "Protège PC, box et télévision", art: "ups", colors: [NOIR], variantLabel: "Version", variants: vs(["Sans batterie", 85000], ["Avec 1 batterie 100 Ah", 190000]) },
  { id: "onduleur-2000va", category: "energie", name: "Onduleur 2000 VA", subtitle: "Maison / petit commerce", art: "ups", colors: [NOIR], variantLabel: "Version", variants: vs(["Sans batterie", 150000], ["Avec 2 batteries 100 Ah", 420000]) },
  { id: "camera-surveillance", category: "energie", name: "Caméra de surveillance", subtitle: "Vision de nuit, application mobile", art: "camera", colors: [BLANC, NOIR], variantLabel: "Type", variants: vs(["Wi-Fi intérieure", 18000], ["Wi-Fi extérieure", 28000], ["Kit 4 caméras", 120000]) },
];

export const PRODUCTS: Product[] = [...iphones, ...ipads, ...watches, ...chargers, ...accessories, ...consoles, ...maison];

export const CATEGORIES: { id: Category | "all"; label: string; icon: string }[] = [
  { id: "all", label: "Tout", icon: "✦" },
  { id: "iphone", label: "iPhone", icon: "📱" },
  { id: "ipad", label: "iPad", icon: "▭" },
  { id: "watch", label: "Apple Watch", icon: "⌚" },
  { id: "chargeur", label: "Chargeurs", icon: "🔌" },
  { id: "accessoire", label: "Accessoires", icon: "🎧" },
  { id: "console", label: "Consoles", icon: "🎮" },
  { id: "tv", label: "Télévisions", icon: "📺" },
  { id: "clim", label: "Clim & ventilation", icon: "❄️" },
  { id: "electromenager", label: "Électroménager", icon: "🏠" },
  { id: "tondeuse", label: "Tondeuses", icon: "✂️" },
  { id: "informatique", label: "Informatique", icon: "💻" },
  { id: "energie", label: "Énergie & sécurité", icon: "🔋" },
];