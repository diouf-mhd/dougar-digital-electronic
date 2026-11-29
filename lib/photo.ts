/** Retrouve la photo d'un produit dans la liste des images présentes (majuscules, espaces, tirets, .png/.jpg/.webp tolérés). */
export const slug = (t: string) =>
  t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const key = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
const stem = (u: string) => key(u.replace(/^\/images\//, "").replace(/\.[^./]+$/, ""));

/**
 * Cherche  /images/<id>/<couleur>.(png|jpg|webp)   puis (si fallback)   /images/<id>.(png|jpg|webp)
 * Ex : findPhoto(images, "iphone-17-pro-max", "Orange cosmique") → "/images/iphone-17-pro-max/orange-cosmique.png"
 */
export function findPhoto(images: string[], id: string, color?: string, fallback = true, single = false): string | undefined {
  const wanted = [color ? key(`${id}/${slug(color)}`) : "", fallback ? key(id) : ""].filter(Boolean);
  for (const w of wanted) {
    const hit = images.find((u) => stem(u) === w);
    if (hit) return hit;
  }
  // Produit à une seule couleur : on prend n'importe quelle image rangée dans son dossier
  if (single) {
    const dir = key(id);
    return images.find((u) => key(u.replace(/^\/images\//, "").split("/").slice(0, -1).join("/")) === dir);
  }
  return undefined;
}