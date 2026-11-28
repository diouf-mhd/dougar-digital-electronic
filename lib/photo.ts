export const slug = (t: string) =>
  t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const key = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
const stem = (u: string) => key(u.replace(/^\/images\//, "").replace(/\.[^./]+$/, ""));

/** Cherche /images/<id>/<couleur>.(png|jpg|webp) puis (si fallback) /images/<id>.(png|jpg|webp) */
export function findPhoto(images: string[], id: string, color?: string, fallback = true): string | undefined {
  const wanted = [color ? key(`${id}/${slug(color)}`) : "", fallback ? key(id) : ""].filter(Boolean);
  for (const w of wanted) {
    const hit = images.find((u) => stem(u) === w);
    if (hit) return hit;
  }
  return undefined;
}