// Construit le site pour un hébergement PHP (Gouy Host…) : npm run build:php  →  dossier out/ à envoyer dans public_html
import { spawnSync } from "node:child_process";
import fs from "node:fs";

const r = spawnSync("npx", ["next", "build"], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, STATIC_EXPORT: "1", NEXT_PUBLIC_ADMIN_BACKEND: "php" },
});
if (r.status !== 0) process.exit(r.status ?? 1);

fs.rmSync("out/api", { recursive: true, force: true });
fs.cpSync("php-api", "out/api", { recursive: true });
console.log("\n✔ Prêt : envoyez le CONTENU du dossier out/ dans public_html (changez d'abord le mot de passe dans php-api/config.php).");