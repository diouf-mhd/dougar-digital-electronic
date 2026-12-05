/** L'API Next.js est utilisée par défaut ; l'export statique utilise l'API PHP. */
export const API = process.env.NEXT_PUBLIC_ADMIN_BACKEND === "php" ? "/api" : "/api/admin";
