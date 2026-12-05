import { createHash, createHmac } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "dougar_admin";
const TTL = 12 * 3600; // secondes

const secret = () =>
  process.env.SESSION_SECRET || createHash("sha256").update("dougar|" + (process.env.ADMIN_PASSWORD ?? "")).digest("hex");
const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("hex");

/** Comparaison en temps constant (évite de révéler le contenu par le temps de réponse). */
const safeEq = (a: string, b: string) => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

export const passwordOk = (pwd: string) => {
  const real = process.env.ADMIN_PASSWORD;
  if (!real) return false;
  const h = (s: string) => createHash("sha256").update(s).digest("hex");
  return safeEq(h(pwd), h(real));
};

export function makeToken() {
  const exp = String(Math.floor(Date.now() / 1000) + TTL);
  return `${exp}.${sign(exp)}`;
}

export function isAdmin(): boolean {
  if (!process.env.ADMIN_PASSWORD) return false;
  const v = cookies().get(COOKIE)?.value;
  if (!v) return false;
  const [exp, sig] = v.split(".");
  if (!exp || !sig || !safeEq(sig, sign(exp))) return false;
  return Number(exp) > Date.now() / 1000;
}

export const cookieOptions = (maxAge = TTL) => ({
  name: COOKIE,
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
  maxAge,
});

/** Les requêtes qui modifient quelque chose doivent venir de notre page admin (en-tête personnalisé). */
export const fromAdminPage = (req: Request) => req.method === "POST" && req.headers.get("x-admin") === "1";

// Limite : 8 échecs / 10 minutes par adresse IP (par instance serveur)
const fails = new Map<string, number[]>();
export function tooMany(ip: string) {
  const now = Date.now();
  const l = (fails.get(ip) ?? []).filter((t) => t > now - 600_000);
  fails.set(ip, l);
  return l.length >= 8;
}
export const addFail = (ip: string) => fails.set(ip, [...(fails.get(ip) ?? []), Date.now()]);
export const clearFails = (ip: string) => fails.delete(ip);