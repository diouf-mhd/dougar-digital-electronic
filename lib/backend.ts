import { API } from "./api";
import type { Overrides } from "./types";

/**
 * Stockage des prix / réglages : serveur PHP uniquement (Gouy Host, cPanel…).
 * Tout est enregistré sur le serveur (api/data.json, api/uploads/) et visible par tous les visiteurs.
 */
export const isObj = (j: unknown): j is Overrides => !!j && typeof j === "object" && !Array.isArray(j);

export async function getJson(url: string, ms = 4000): Promise<unknown | null> {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), ms);
    const r = await fetch(url, { cache: "no-store", signal: ctrl.signal, credentials: "same-origin" });
    clearTimeout(t);
    if (!r.ok) return null;
    return await r.json(); // échoue si le serveur renvoie le code PHP en clair (pas de PHP)
  } catch {
    return null;
  }
}

/** Le serveur PHP répond-il ? Et la session admin est-elle ouverte ? */
export async function detectServer(): Promise<{ online: boolean; admin: boolean }> {
  const j = (await getJson(`${API}/me.php`)) as { admin?: unknown } | null;
  if (j && typeof j === "object" && typeof j.admin === "boolean") return { online: true, admin: j.admin };
  return { online: false, admin: false };
}

/** Données publiques : serveur PHP, sinon fichier statique /data.json. */
export async function loadOverrides(): Promise<{ data: Overrides }> {
  const a = await getJson(`${API}/data.php?t=${Date.now()}`);
  if (isObj(a)) return { data: a };
  const b = await getJson(`/data.json?t=${Date.now()}`);
  return { data: isObj(b) ? b : {} };
}

/** Envoie une photo au serveur PHP (dossier api/uploads) et renvoie son adresse. */
export async function uploadImage(dataUrl: string): Promise<string> {
  const { dataUrlToBlob } = await import("./images");
  const fd = new FormData();
  fd.append("file", dataUrlToBlob(dataUrl), "photo.jpg");
  const r = await fetch(`${API}/upload.php`, { method: "POST", headers: { "X-Admin": "1" }, body: fd, credentials: "same-origin" });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) throw new Error("Session expirée, reconnectez-vous.");
  if (!r.ok || !j.ok || !j.url) throw new Error(j.error || "Envoi de la photo impossible.");
  return j.url as string;
}