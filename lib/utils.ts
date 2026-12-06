import { SITE } from "@/config/site";
import type { CartLine } from "./types";

export const formatPrice = (n: number) =>
  new Intl.NumberFormat("fr-FR").format(n).replace(/[  ]/g, " ") + " " + SITE.currency;

/** Éclaircit (amt>0) ou assombrit (amt<0) une couleur hex */
export function shade(hex: string, amt: number): string {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((x) => x + x).join("") : h, 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt))));
  const r = f((n >> 16) & 255), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${[r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("")}`;
}

export function isLight(hex: string): boolean {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((x) => x + x).join("") : h, 16);
  const l = 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
  return l > 170;
}

/** Lien complet vers la photo (https://ton-site.com/images/...) ; vide si pas de photo */
export function photoUrl(path?: string, origin?: string): string {
  if (!path || path.startsWith("data:")) return ""; // les photos intégrées (mode test) sont trop longues pour un lien
  if (/^https:\/\//.test(path)) return path; // photo déjà hébergée (adresse complète)
  const base = origin ?? (typeof window !== "undefined" ? window.location.origin : "");
  return base + encodeURI(path);
}

type WaSite = { name: string; whatsappNumber: string };
export const waLink = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

type SingleOrder = {
  name: string;
  color: string;
  variantLabel: string;
  variant: string;
  price: number;
  photo?: string;
};

export function singleOrderMessage(p: SingleOrder): string {
  return (
    `Bonjour 👋, je souhaite commander ce produit :\n\n` +
    `*Produit :* ${p.name}\n` +
    `*Couleur :* ${p.color}\n` +
    `*${p.variantLabel} :* ${p.variant}\n` +
    `*Prix :* ${formatPrice(p.price)}\n\n` +
    `Est-il disponible ? Merci.`
  );
}

export function singleOrderLink(
  p: SingleOrder,
  site: WaSite,
  origin?: string
) {
  const image = photoUrl(p.photo, origin);
  const msg = image ? `Photo du produit :\n${image}\n\n${singleOrderMessage(p)}` : singleOrderMessage(p);
  return waLink(site.whatsappNumber, msg);
}

export function cartOrderLink(lines: CartLine[], site: WaSite) {
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const body = lines
    .map(
      (l) =>
        `• ${l.qty} x *${l.name}* — ${l.color} — ${l.variant} — ${formatPrice(l.price * l.qty)}` +
        (photoUrl(l.photo) ? `\n   Photo : ${photoUrl(l.photo)}` : "")
    )
    .join("\n");
  const msg =
    `Bonjour 👋, je souhaite passer cette commande sur ${site.name} :\n\n${body}\n\n` +
    `*Total :* ${formatPrice(total)}\n\n` +
    `Merci de me confirmer la disponibilité et la livraison.`;
  return waLink(site.whatsappNumber, msg);
}

export const generalLink = (site: WaSite) =>
  waLink(site.whatsappNumber, `Bonjour 👋, j'ai une question sur vos produits ${site.name}.`);

/** Demande spéciale : le client décrit ce qu'il cherche (produit absent du catalogue) */
export function requestLink(site: WaSite, d: { name?: string; product: string; qty: number; details?: string }) {
  const msg =
    `Bonjour 👋, je ne trouve pas ce que je cherche sur votre site. Voici ma demande :\n\n` +
    `*Produit recherché :* ${d.product.trim()}\n` +
    `*Quantité :* ${d.qty}\n` +
    (d.details?.trim() ? `*Détails (marque, budget, couleur…) :* ${d.details.trim()}\n` : "") +
    (d.name?.trim() ? `*Nom :* ${d.name.trim()}\n` : "") +
    `\nPouvez-vous me dire si c'est disponible et à quel prix ? Merci.`;
  return waLink(site.whatsappNumber, msg);
}