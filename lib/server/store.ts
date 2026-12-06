import fs from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { head, put } from "@vercel/blob";

/**
 * Stockage côté serveur (Vercel) :
 *  - en ligne  : Vercel Blob (jeton read-write ou connexion OIDC Vercel avec BLOB_STORE_ID)
 *  - en local  : dossier .dev-data/ et public/dev-uploads/ (pour tester avec `npm run dev`)
 */
const BLOB =
  !!process.env.BLOB_READ_WRITE_TOKEN ||
  (!!process.env.BLOB_STORE_ID && (!!process.env.VERCEL || !!process.env.VERCEL_OIDC_TOKEN));
const DATA_PATH = "dougar/data.json";
const LOCAL = path.join(process.cwd(), ".dev-data");
const LOCAL_UP = path.join(process.cwd(), "public", "dev-uploads");

export class StoreError extends Error {}

function assertStorage() {
  if (!BLOB && process.env.VERCEL)
    throw new StoreError("Le stockage n'est pas configuré : reliez un Blob Store au projet Vercel (OIDC avec BLOB_STORE_ID ou jeton BLOB_READ_WRITE_TOKEN), puis redéployez.");
}

export async function readData(): Promise<unknown> {
  try {
    if (BLOB) {
      const b = await head(DATA_PATH);
      const r = await fetch(`${b.url}?t=${Date.now()}`, { cache: "no-store" });
      return r.ok ? await r.json() : {};
    }
    return JSON.parse(await fs.readFile(path.join(LOCAL, "data.json"), "utf8"));
  } catch {
    return {}; // rien d'enregistré pour l'instant
  }
}

export async function writeData(data: unknown): Promise<void> {
  assertStorage();
  const json = JSON.stringify(data, null, 2);
  if (BLOB) {
    await put(DATA_PATH, json, {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
      cacheControlMaxAge: 60,
    });
    return;
  }
  await fs.mkdir(LOCAL, { recursive: true });
  await fs.writeFile(path.join(LOCAL, "data.json"), json);
}

export async function saveImage(buf: Buffer, ext: string): Promise<string> {
  assertStorage();
  const d = new Date();
  const name = `p-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}-${randomBytes(5).toString("hex")}.${ext}`;
  if (BLOB) {
    const b = await put(`dougar/uploads/${name}`, buf, {
      access: "public",
      contentType: ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg",
      addRandomSuffix: false,
    });
    return b.url;
  }
  await fs.mkdir(LOCAL_UP, { recursive: true });
  await fs.writeFile(path.join(LOCAL_UP, name), new Uint8Array(buf));
  return `/dev-uploads/${name}`;
}