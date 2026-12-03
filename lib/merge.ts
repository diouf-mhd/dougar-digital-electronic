import { SITE } from "@/config/site";
import type { ArtKind, CategoryDef, Overrides, Product } from "./types";

export type SiteConfig = {
  name: string;
  tagline: string;
  whatsappNumber: string;
  contact: { whatsappDisplay: string; phoneDisplay: string; location: string; hours: string };
};

export const BASE_SITE: SiteConfig = {
  name: SITE.name,
  tagline: SITE.tagline,
  whatsappNumber: SITE.whatsappNumber,
  contact: { ...SITE.contact },
};

export function mergeSite(ov?: Overrides["site"]): SiteConfig {
  const o = ov ?? {};
  const pick = (v: string | undefined, d: string) => (v && v.trim() ? v : d);
  return {
    name: pick(o.name, BASE_SITE.name),
    tagline: pick(o.tagline, BASE_SITE.tagline),
    whatsappNumber: pick(o.whatsappNumber, BASE_SITE.whatsappNumber),
    contact: {
      whatsappDisplay: pick(o.whatsappDisplay, BASE_SITE.contact.whatsappDisplay),
      phoneDisplay: pick(o.phoneDisplay, BASE_SITE.contact.phoneDisplay),
      location: pick(o.location, BASE_SITE.contact.location),
      hours: pick(o.hours, BASE_SITE.contact.hours),
    },
  };
}

export function mergeProducts(base: Product[], ov?: Overrides): Product[] {
  const po = ov?.products ?? {};
  return base.map((p) => {
    const o = po[p.id];
    if (!o) return p;
    return {
      ...p,
      name: o.name || p.name,
      badge: o.badge !== undefined ? o.badge || undefined : p.badge,
      hidden: !!o.hidden,
      soldOut: !!o.soldOut,
      variants: p.variants.map((v) => (o.prices && typeof o.prices[v.label] === "number" ? { ...v, price: o.prices[v.label] } : v)),
    };
  });
}

/** Illustration par défaut d'un produit créé depuis l'admin (utilisée seulement s'il n'a pas de photo) */
const DEFAULT_ART: Record<string, ArtKind> = {
  iphone: "iphone-bar", ipad: "ipad", watch: "watch", chargeur: "charger", accessoire: "case", console: "console-ps5",
  tv: "tv", clim: "ac", electromenager: "microwave", tondeuse: "clipper", informatique: "laptop", energie: "ups",
};

/** Produits de base (modifiés) + produits créés depuis l'admin */
export function mergeAll(base: Product[], ov?: Overrides): Product[] {
  const merged = mergeProducts(base, ov);
  const custom: Product[] = (ov?.custom ?? []).map((c) => ({
    id: c.id,
    category: c.category,
    name: c.name,
    subtitle: c.subtitle,
    badge: c.badge || undefined,
    art: DEFAULT_ART[c.category] ?? "box",
    colors: c.colors.map((k) => ({ name: k.name, hex: k.hex })),
    photos: Object.fromEntries(c.colors.filter((k) => k.photo).map((k) => [k.name, k.photo as string])),
    variantLabel: c.variantLabel || "Option",
    variants: c.variants,
    hidden: !!c.hidden,
    soldOut: !!c.soldOut,
    custom: true,
  }));
  return [...merged, ...custom];
}

/** Catégories de base + catégories créées depuis l'admin */
export function mergeCategories<T extends { id: string; label: string; icon: string }>(base: T[], ov?: Overrides): (T | CategoryDef)[] {
  const extra = (ov?.categories ?? []).filter((c) => !base.some((b) => b.id === c.id));
  return [...base, ...extra];
}