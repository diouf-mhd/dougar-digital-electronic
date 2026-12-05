import { NextResponse } from "next/server";
import { adminSessionCookie, createAdminSession, expiredAdminSessionCookie, isAdminRequest, passwordsMatch } from "@/lib/server/admin-session";
import { imageExt, sanitize } from "@/lib/server/sanitize";
import { readData, saveImage, writeData } from "@/lib/server/store";

export const runtime = "nodejs";

type RouteContext = { params: { endpoint: string } };

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

const endpointName = (context: RouteContext) => context.params.endpoint.replace(/\.php$/, "");

function hasAdminHeader(request: Request): boolean {
  return request.headers.get("x-admin") === "1";
}

export async function GET(_request: Request, context: RouteContext) {
  switch (endpointName(context)) {
    case "me":
      return json({ admin: isAdminRequest(_request) });
    case "data":
      return json(await readData());
    default:
      return json({ ok: false, error: "Endpoint introuvable." }, 404);
  }
}

export async function POST(request: Request, context: RouteContext) {
  const endpoint = endpointName(context);
  if (!hasAdminHeader(request)) return json({ ok: false, error: "Requête refusée." }, 403);

  if (endpoint === "login") {
    const expected = process.env.ADMIN_PASSWORD;
    if (!expected) return json({ ok: false, error: "Mot de passe administrateur non configuré." }, 503);

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return json({ ok: false, error: "Requête invalide." }, 400);
    }

    const password =
      body && typeof body === "object" && "password" in body && typeof body.password === "string"
        ? body.password
        : "";
    if (!passwordsMatch(password, expected)) {
      return json({ ok: false, error: "Mot de passe incorrect." }, 401);
    }

    const session = createAdminSession();
    if (!session) return json({ ok: false, error: "Secret de session non configuré." }, 503);
    return json({ ok: true }, 200, { "Set-Cookie": adminSessionCookie(session.token, session.maxAge) });
  }

  if (endpoint === "logout") {
    return json({ ok: true }, 200, { "Set-Cookie": expiredAdminSessionCookie() });
  }

  if (!isAdminRequest(request)) return json({ ok: false, error: "Session expirée, reconnectez-vous." }, 401);

  if (endpoint === "save") {
    let body: unknown;
    try {
      const bytes = await request.arrayBuffer();
      if (bytes.byteLength > 8_000_000) return json({ ok: false, error: "Données trop volumineuses." }, 413);
      body = JSON.parse(new TextDecoder().decode(bytes));
    } catch {
      return json({ ok: false, error: "Données invalides." }, 400);
    }
    await writeData(await sanitize(body));
    return json({ ok: true });
  }

  if (endpoint === "upload") {
    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return json({ ok: false, error: "Formulaire d’envoi invalide." }, 400);
    }

    const file = form.get("file");
    if (!(file instanceof File)) return json({ ok: false, error: "Aucune photo reçue." }, 400);
    if (file.size > 3 * 1024 * 1024) return json({ ok: false, error: "Photo trop lourde (3 Mo maximum)." }, 413);

    const buffer = Buffer.from(await file.arrayBuffer());
    const extension = imageExt(buffer);
    if (!extension) return json({ ok: false, error: "Format non accepté (JPG, PNG ou WebP)." }, 415);

    return json({ ok: true, url: await saveImage(buffer, extension) });
  }

  return json({ ok: false, error: "Endpoint introuvable." }, 404);
}
