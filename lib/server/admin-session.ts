import { createHmac, createHash, timingSafeEqual } from "node:crypto";

const COOKIE_NAME = "dougar_admin_session";
const SESSION_SECONDS = 8 * 60 * 60;

function getSecret(): string {
  return process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || "";
}

function sign(value: string): string {
  const secret = getSecret();
  if (!secret) return "";
  return createHmac("sha256", secret).update(value).digest("hex");
}

function equalText(left: string, right: string): boolean {
  const leftHash = createHash("sha256").update(left).digest();
  const rightHash = createHash("sha256").update(right).digest();
  return timingSafeEqual(leftHash, rightHash);
}

export function createAdminSession(): { token: string; maxAge: number } | null {
  const secret = getSecret();
  if (!secret) return null;

  const maxAge = SESSION_SECONDS;
  const expiresAt = String(Math.floor(Date.now() / 1000) + maxAge);
  const signature = createHmac("sha256", secret).update(expiresAt).digest("hex");
  return { token: `${expiresAt}.${signature}`, maxAge };
}

export function isAdminRequest(request: Request): boolean {
  const secret = getSecret();
  if (!secret) return false;

  const cookies = request.headers.get("cookie") ?? "";
  const value = cookies.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE_NAME}=`));
  if (!value) return false;

  const token = value.slice(COOKIE_NAME.length + 1);
  const separator = token.indexOf(".");
  if (separator < 1) return false;

  const expiresAt = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  if (!/^\d+$/.test(expiresAt) || Number(expiresAt) <= Math.floor(Date.now() / 1000)) return false;
  return equalText(signature, sign(expiresAt));
}

export function adminSessionCookie(token: string, maxAge: number): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE_NAME}=${token}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`;
}

export function expiredAdminSessionCookie(): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE_NAME}=; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=0${secure}`;
}

export function passwordsMatch(candidate: string, expected: string): boolean {
  return equalText(candidate, expected);
}
