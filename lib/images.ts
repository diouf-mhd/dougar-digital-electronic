import fs from "node:fs";
import path from "node:path";

const ROOT = path.join(process.cwd(), "public", "images");
const IMG = /\.(png|jpe?g|webp)$/i;
/** Dossiers reconnus comme "images du haut de page" (peu importe le nom des fichiers dedans) */
export const HERO_DIRS = ["hero", "header", "banner", "banniere", "bannieres", "slides", "slider", "accueil"];
const HERO_FILE = /^(hero|header|banner|banniere|slide)/i;
const natural = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });

const isHeroDir = (name: string) => HERO_DIRS.includes(name.toLowerCase());
const toUrl = (p: string) => "/images/" + path.relative(ROOT, p).split(path.sep).join("/");

/** Photos produits présentes dans public/images (hors haut de page) */
export function listImages(): string[] {
  const out: string[] = [];
  const walk = (dir: string) => {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) {
        if (dir === ROOT && isHeroDir(e.name)) continue;
        walk(p);
      } else if (IMG.test(e.name) && !(dir === ROOT && HERO_FILE.test(e.name))) out.push(toUrl(p));
    }
  };
  walk(ROOT);
  return out;
}

/** Photos du haut de page, triées par nom (1, 2, 3… dans l'ordre). Les noms de fichiers sont libres. */
export function listHeroImages(): string[] {
  if (!fs.existsSync(ROOT)) return [];
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (IMG.test(e.name)) out.push(toUrl(p));
    }
  };
  for (const e of fs.readdirSync(ROOT, { withFileTypes: true })) {
    const p = path.join(ROOT, e.name);
    if (e.isDirectory() && isHeroDir(e.name)) walk(p);
    else if (e.isFile() && IMG.test(e.name) && HERO_FILE.test(e.name)) out.push(toUrl(p));
  }
  return out.sort(natural);
}