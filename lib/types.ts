export type Category = "iphone" | "ipad" | "watch" | "chargeur" | "accessoire" | "console" | "tv" | "clim" | "electromenager" | "informatique" | "energie" | "tondeuse";

export type ArtKind =
  | "iphone-cam1" // XR
  | "iphone-cam2v" // XS, 11, 12, 13 (2 objectifs)
  | "iphone-cam3" // Pro (3 objectifs)
  | "iphone-air" // iPhone Air
  | "iphone-bar" // 17 / 17 Pro (barre caméra)
  | "ipad"
  | "ipad-pro"
  | "watch"
  | "watch-ultra"
  | "charger"
  | "cable"
  | "magsafe"
  | "powerbank"
  | "airpods"
  | "case"
  | "glass"
  | "airtag"
  | "pencil"
  | "carmount"
  | "console-ps5"
  | "console-ps4"
  | "console-ps3"
  | "controller"
  | "tv"
  | "microwave"
  | "coffee"
  | "ac"
  | "clipper"
  | "ups"
  | "fridge"
  | "freezer"
  | "washer"
  | "fan"
  | "blender"
  | "vacuum"
  | "ricecooker"
  | "laptop"
  | "printer"
  | "keyboard"
  | "camera"
  | "box";

export interface ColorOption {
  name: string;
  hex: string;
}

export interface Variant {
  label: string; // ex: "256 Go", "46 mm", "iPhone 15"
  price: number; // en FCFA
}

export interface Product {
  id: string;
  category: Category | string; // catégories de base ou créées depuis l'admin
  name: string;
  subtitle?: string;
  year?: number;
  badge?: string;
  art: ArtKind;
  colors: ColorOption[];
  variantLabel: string; // "Stockage", "Taille", "Modèle"…
  variants: Variant[];
  /** Géré depuis la page admin */
  hidden?: boolean;
  soldOut?: boolean;
  /** Image optionnelle (ex: "/images/iphone-15.jpg" placée dans /public). Sinon illustration automatique. */
  image?: string;
  /** Photos ajoutées depuis l'admin : nom de couleur -> adresse de l'image */
  photos?: Record<string, string>;
  /** Produit créé depuis l'admin */
  custom?: boolean;
}

export interface CartLine {
  key: string;
  productId: string;
  name: string;
  color: string;
  variant: string;
  price: number;
  qty: number;
  /** Chemin de la photo (ex: /images/iphone-17/sauge.png), joint au message WhatsApp */
  photo?: string;
}

// ---- Réglages enregistrés depuis la page admin ----
export interface ProductOverride {
  hidden?: boolean;
  soldOut?: boolean;
  badge?: string;
  name?: string;
  prices?: Record<string, number>; // libellé de variante -> prix
}
export interface SiteOverride {
  name?: string;
  tagline?: string;
  whatsappNumber?: string;
  whatsappDisplay?: string;
  phoneDisplay?: string;
  location?: string;
  hours?: string;
}
/** Produit créé depuis la page admin */
export interface CustomProduct {
  id: string;
  category: string;
  name: string;
  subtitle?: string;
  badge?: string;
  colors: { name: string; hex: string; photo?: string }[];
  variantLabel: string;
  variants: Variant[];
  hidden?: boolean;
  soldOut?: boolean;
}
/** Catégorie créée depuis l'admin */
export interface CategoryDef {
  id: string;
  label: string;
  icon: string;
}
export interface Overrides {
  site?: SiteOverride;
  products?: Record<string, ProductOverride>;
  custom?: CustomProduct[];
  categories?: CategoryDef[];
}