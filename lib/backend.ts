import { API } from "./api";
import type { Overrides } from "./types";

/**
 * Stockage des prix / réglages, qui s'adapte au serveur :
 *  1. Serveur PHP (Gouy Host, cPanel…)  →  /api/*.php  : enregistrement partagé, visible par tous les visiteurs.
 *  2. Aucun PHP (Vercel, Netlify, test en local…)  →  « mode test » : enregistrement dans CE navigateur seulement,
 *     avec export / import du fichier data.json pour publier les changements (public/data.json).
 */
export const TEST_KEY = "khalifa-test-overrides";
const TEST_SESSION = "khalifa-test-admin";
/** Mot de passe du mode test (sans danger : il ne protège que votre propre navigateur). */
export const TEST_PASSWORD = "demo";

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

export function readTest(): Overrides | null {
  try {
    const s = localStorage.getItem(TEST_KEY);
    if (!s) return null;
    const j = JSON.parse(s);
    return isObj(j) ? j : null;
  } catch {
    return null;
  }
}
/** false si le navigateur refuse (mémoire pleine, navigation privée) */
export function writeTest(o: Overrides): boolean {
  try { localStorage.setItem(TEST_KEY, JSON.stringify(o)); return true; } catch { return false; }
}
export function clearTest() {
  try { localStorage.removeItem(TEST_KEY); } catch { /* ignore */ }
}

export const testSession = {
  get: () => { try { return sessionStorage.getItem(TEST_SESSION) === "1"; } catch { return false; } },
  set: () => { try { sessionStorage.setItem(TEST_SESSION, "1"); } catch { /* ignore */ } },
  clear: () => { try { sessionStorage.removeItem(TEST_SESSION); } catch { /* ignore */ } },
};

/** "php" si le serveur PHP répond, sinon "test". */
export async function detectMode(): Promise<{ mode: "php" | "test"; admin: boolean }> {
  const j = (await getJson(`${API}/me.php`)) as { admin?: unknown } | null;
  if (j && typeof j === "object" && typeof j.admin === "boolean") return { mode: "php", admin: j.admin };
  return { mode: "test", admin: testSession.get() };
}

/** Données publiques : PHP d'abord ; sinon réglages du mode test ; sinon fichier statique /data.json. */
export async function loadOverrides(): Promise<{ data: Overrides; test: boolean }> {
  const a = await getJson(`${API}/data.php?t=${Date.now()}`);
  if (isObj(a)) {
    clearTest(); // un vrai serveur existe : les réglages de test ne servent plus
    return { data: a, test: false };
  }
  const t = readTest();
  if (t) return { data: t, test: true };
  const b = await getJson(`/data.json?t=${Date.now()}`);
  return { data: isObj(b) ? b : {}, test: false };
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