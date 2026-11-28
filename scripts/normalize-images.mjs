// Uniformise TOUTES les photos produits : même taille (800x1000), fond blanc,
// produit recadré (marges blanches retirées) et centré, mêmes marges partout.
// Les originaux sont sauvegardés dans /images-originals (une seule fois).
//
// Utilisation :   npm run images
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SRC = path.join(ROOT, "public", "images");
const BACKUP = path.join(ROOT, "images-originals");
const W = 800, H = 1000;          // format final (4:5)
const FILL = 0.86;                // le produit occupe 86 % du cadre (marges identiques)
const HERO_W = 1920, HERO_H = 800; // photos du hero : recadrées en bandeau

const isImg = (f) => /\.(png|jpe?g|webp)$/i.test(f);
function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (isImg(e.name)) yield p;
  }
}

if (!fs.existsSync(SRC)) { console.error("Dossier public/images introuvable."); process.exit(1); }
let ok = 0, fail = 0;
for (const file of [...walk(SRC)]) {
  const rel = path.relative(SRC, file);
  const isHero = rel.split(path.sep)[0] === "hero";
  try {
    const bak = path.join(BACKUP, rel);
    if (!fs.existsSync(bak)) { fs.mkdirSync(path.dirname(bak), { recursive: true }); fs.copyFileSync(file, bak); }
    const input = fs.readFileSync(bak); // on repart toujours de l'original

    let out;
    if (isHero) {
      out = await sharp(input).resize(HERO_W, HERO_H, { fit: "cover", position: "centre" }).jpeg({ quality: 86 }).toBuffer();
    } else {
      const flat = await sharp(input).flatten({ background: "#ffffff" }).toBuffer();
      const trimmed = await sharp(flat).trim({ background: "#ffffff", threshold: 18 }).toBuffer();
      const inner = await sharp(trimmed)
        .resize(Math.round(W * FILL), Math.round(H * FILL), { fit: "inside", withoutEnlargement: false })
        .toBuffer();
      out = await sharp({ create: { width: W, height: H, channels: 3, background: "#ffffff" } })
        .composite([{ input: inner, gravity: "centre" }])
        .png({ compressionLevel: 9 }).toBuffer();
    }
    const target = isHero ? file.replace(/\.(png|jpe?g|webp)$/i, ".jpg") : file.replace(/\.(jpe?g|webp)$/i, ".png");
    fs.writeFileSync(target, out);
    if (target !== file) fs.unlinkSync(file);
    ok++; console.log("✔", rel);
  } catch (e) { fail++; console.log("✘", rel, "-", e.message); }
}
console.log(`\nTerminé : ${ok} image(s) uniformisée(s)${fail ? `, ${fail} erreur(s)` : ""}.`);
