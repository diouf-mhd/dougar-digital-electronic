import type { ArtKind, Category } from "@/lib/types";

// ============================================================
//  SLIDES DU HERO — modifiez textes, couleurs et appareils ici.
//  Pour utiliser une VRAIE photo : ajoutez  image: "/images/mon-image.jpg"
//  (fichier placé dans /public/images) — elle remplacera les illustrations.
// ============================================================
export interface Slide {
  eyebrow: string;
  title: string;
  accent: string;
  text: string;
  cta: string;
  category: Category | "all";
  bg: [string, string]; // dégradé de fond
  glow: string;
  devices: { kind: ArtKind; color: string; scale?: number }[];
  /**
   * Produits dont on affiche la PHOTO (prise dans public/images/<id>/<couleur>.png).
   * id = nom du dossier du produit, color = nom de la couleur. Le milieu de la liste est mis en avant.
   * Si les photos n'existent pas, ce sont les illustrations (devices) qui s'affichent.
   */
  photos: { id: string; color: string }[];
  image?: string;
}

export const SLIDES: Slide[] = [
  {
    eyebrow: "Nouveauté 2026",
    title: "iPhone 18 Pro Max",
    accent: "Pro. Plus que jamais.",
    text: "Disponible en Noir, Argent, Glacier et Bordeaux — 256 Go.",
    cta: "Voir les iPhone",
    category: "iphone",
    bg: ["#0b1220", "#1b2a4a"],
    glow: "#6fb4d8",
    photos: [{ id: "iphone-18-pro-max", color: "Bordeaux" }, { id: "iphone-18-pro-max", color: "Glacier" }, { id: "iphone-18-pro-max", color: "Noir" }],
    devices: [
      { kind: "iphone-bar", color: "#6e2433", scale: 0.88 },
      { kind: "iphone-bar", color: "#b9d3e0", scale: 1 },
      { kind: "iphone-bar", color: "#2b2b2e", scale: 0.88 },
    ],
  },
  {
    eyebrow: "iPhone 17 & iPhone Air",
    title: "Orange cosmique",
    accent: "Bleu intense. Sauge. Lavande.",
    text: "Toute la gamme iPhone 17, d'une finesse jamais vue avec l'iPhone Air.",
    cta: "Découvrir la gamme",
    category: "iphone",
    bg: ["#1a0e08", "#4a2410"],
    glow: "#ff8a3d",
    photos: [{ id: "iphone-17-pro", color: "Bleu intense" }, { id: "iphone-17-pro-max", color: "Orange cosmique" }, { id: "iphone-air", color: "Bleu ciel" }],
    devices: [
      { kind: "iphone-air", color: "#b8d2e6", scale: 0.9 },
      { kind: "iphone-bar", color: "#e0702f", scale: 1 },
      { kind: "iphone-bar", color: "#2f4a73", scale: 0.9 },
    ],
  },
  {
    eyebrow: "De l'iPhone XR à l'iPhone 18",
    title: "Toutes les couleurs",
    accent: "Tous les modèles.",
    text: "Neufs et garantis. Choisissez votre couleur, votre capacité et commandez sur WhatsApp.",
    cta: "Choisir mon iPhone",
    category: "iphone",
    bg: ["#10151f", "#2a1f3d"],
    glow: "#b58cff",
    photos: [{ id: "iphone-16", color: "Rose" }, { id: "iphone-17-pro", color: "Orange cosmique" }, { id: "iphone-16", color: "Outremer" }, { id: "iphone-17-pro", color: "Bleu intense" }],
    devices: [
      { kind: "iphone-cam1", color: "#ff6f5c", scale: 0.85 },
      { kind: "iphone-cam2v", color: "#8b9cf0", scale: 0.95 },
      { kind: "iphone-cam3", color: "#576856", scale: 1 },
      { kind: "iphone-cam2v", color: "#f0b9d0", scale: 0.85 },
    ],
  },
  {
    eyebrow: "iPad",
    title: "Puissant. Léger.",
    accent: "iPad Pro, Air, mini.",
    text: "Pour étudier, créer et travailler partout. Compatible Apple Pencil.",
    cta: "Voir les iPad",
    category: "ipad",
    bg: ["#0d1a1a", "#17403f"],
    glow: "#4fd1c5",
    photos: [{ id: "ipad-air-11", color: "Mauve" }, { id: "ipad-pro-13-m5", color: "Noir sidéral" }],
    devices: [
      { kind: "ipad", color: "#c9bfdc", scale: 0.9 },
      { kind: "ipad-pro", color: "#2a2a2c", scale: 1.05 },
    ],
  },
  {
    eyebrow: "Apple Watch",
    title: "Ultra 3 & Series 11",
    accent: "Votre santé au poignet.",
    text: "Suivi sportif, santé, notifications — dans toutes les finitions.",
    cta: "Voir les montres",
    category: "watch",
    bg: ["#1a0d14", "#46182f"],
    glow: "#ff6b9d",
    photos: [{ id: "watch-s11", color: "Or rose" }, { id: "watch-ultra-3", color: "Titane naturel" }, { id: "watch-s11", color: "Noir de jais" }],
    devices: [
      { kind: "watch", color: "#e6c1b0", scale: 0.9 },
      { kind: "watch-ultra", color: "#b9b0a3", scale: 1.05 },
      { kind: "watch", color: "#1c1c1e", scale: 0.9 },
    ],
  },
  {
    eyebrow: "Chargeurs & accessoires",
    title: "Tout pour votre Apple",
    accent: "AirPods, MagSafe, coques…",
    text: "Chargeurs originaux, câbles, batteries externes, protections et plus.",
    cta: "Voir les accessoires",
    category: "accessoire",
    bg: ["#0f1418", "#1f2d36"],
    glow: "#7cc4ff",
    photos: [{ id: "airpods-pro-3", color: "Blanc" }, { id: "magsafe", color: "Blanc" }, { id: "chg-20w", color: "Blanc" }],
    devices: [
      { kind: "airpods", color: "#f5f5f5", scale: 1.05 },
      { kind: "magsafe", color: "#f5f5f5", scale: 0.95 },
      { kind: "charger", color: "#f5f5f5", scale: 0.95 },
    ],
  },
];