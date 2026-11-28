import { SITE } from "@/config/site";
import type { Overrides, Product } from "./types";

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
