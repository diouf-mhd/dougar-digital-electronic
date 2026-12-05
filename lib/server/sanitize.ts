import { saveImage } from "./store";

const str = (v: unknown, max = 200) => String(v ?? "").trim().slice(0, max);
const isRec = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const ID = /^[a-z0-9-]{1,60}$/;
const CAT = /^[a-z0-9-]{1,40}$/;
const num = (v: unknown) => typeof v === "number" || (typeof v === "string" && v.trim() !== "" && isFinite(Number(v)));

/** Détecte le vrai format d'une image (jpeg / png / webp) d'après ses premiers octets. */
export function imageExt(b: Buffer): "jpg" | "png" | "webp" | null {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.length > 12 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((v, i) => b[i] === v)) return "png";
  if (b.length > 12 && b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP") return "webp";
  return null;
}

/** Chemin du site ou photo déjà hébergée : gardé ; image intégrée (data:) : enregistrée dans le stockage. */
async function savePhoto(p: unknown): Promise<string> {
  const s = str(p, 8_000_000);
  if (!s) return "";
  if (/^\/[A-Za-z0-9_\-./]{1,200}$/.test(s) && !s.includes("..")) return s;
  if (/^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/[A-Za-z0-9_\-./]{1,200}$/.test(s)) return s;
  const m = /^data:image\/(?:jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(s);
  if (m) {
    const bin = Buffer.from(m[1], "base64");
    const ext = bin.length <= 3 * 1024 * 1024 ? imageExt(bin) : null;
    if (ext) return saveImage(bin, ext);
  }
  return "";
}

export async function sanitize(input: unknown) {
  const i = isRec(input) ? input : {};
  const out: Record<string, unknown> = {};

  const site: Record<string, string> = {};
  const si = isRec(i.site) ? i.site : {};
  for (const k of ["name", "tagline", "whatsappNumber", "whatsappDisplay", "phoneDisplay", "location", "hours"])
    if (si[k] !== undefined) site[k] = str(si[k]);
  if (site.whatsappNumber !== undefined) site.whatsappNumber = site.whatsappNumber.replace(/\D+/g, "");
  out.site = site;

  const products: Record<string, Record<string, unknown>> = {};
  for (const [id, p] of Object.entries(isRec(i.products) ? i.products : {})) {
    if (!isRec(p) || !ID.test(id)) continue;
    const o: Record<string, unknown> = {};
    if (p.hidden) o.hidden = true;
    if (p.soldOut) o.soldOut = true;
    if (p.badge !== undefined) o.badge = str(p.badge, 30);
    if (p.name !== undefined && str(p.name)) o.name = str(p.name, 80);
    if (isRec(p.prices)) {
      const prices: Record<string, number> = {};
      for (const [label, price] of Object.entries(p.prices))
        if (num(price) && Number(price) >= 0 && Number(price) < 1e8) prices[str(label, 40)] = Math.round(Number(price));
      if (Object.keys(prices).length) o.prices = prices;
    }
    if (Object.keys(o).length) products[id] = o;
  }
  out.products = products;

  const categories: { id: string; label: string; icon: string }[] = [];
  for (const c of (Array.isArray(i.categories) ? i.categories : []).slice(0, 40)) {
    if (!isRec(c) || !CAT.test(String(c.id ?? ""))) continue;
    const label = str(c.label, 30);
    if (label) categories.push({ id: String(c.id), label, icon: str(c.icon ?? "📦", 8) || "📦" });
  }
  if (categories.length) out.categories = categories;

  const custom: unknown[] = [];
  for (const p of (Array.isArray(i.custom) ? i.custom : []).slice(0, 300)) {
    if (!isRec(p) || !ID.test(String(p.id ?? "")) || !CAT.test(String(p.category ?? ""))) continue;
    const name = str(p.name, 80);
    if (!name) continue;
    const colors: Record<string, string>[] = [];
    for (const k of (Array.isArray(p.colors) ? p.colors : []).slice(0, 20)) {
      if (!isRec(k)) continue;
      const cn = str(k.name, 30);
      if (!cn) continue;
      const col: Record<string, string> = { name: cn, hex: /^#[0-9a-fA-F]{6}$/.test(String(k.hex ?? "")) ? String(k.hex) : "#cccccc" };
      const ph = await savePhoto(k.photo);
      if (ph) col.photo = ph;
      colors.push(col);
    }
    const variants: { label: string; price: number }[] = [];
    for (const v of (Array.isArray(p.variants) ? p.variants : []).slice(0, 40)) {
      if (!isRec(v) || !num(v.price) || Number(v.price) < 0 || Number(v.price) >= 1e8) continue;
      const vl = str(v.label, 60);
      if (vl) variants.push({ label: vl, price: Math.round(Number(v.price)) });
    }
    if (!colors.length || !variants.length) continue;
    const item: Record<string, unknown> = { id: String(p.id), category: String(p.category), name, colors, variantLabel: str(p.variantLabel ?? "Option", 30), variants };
    if (str(p.subtitle, 120)) item.subtitle = str(p.subtitle, 120);
    if (str(p.badge, 30)) item.badge = str(p.badge, 30);
    if (p.hidden) item.hidden = true;
    if (p.soldOut) item.soldOut = true;
    custom.push(item);
  }
  if (custom.length) out.custom = custom;
  return out;
}