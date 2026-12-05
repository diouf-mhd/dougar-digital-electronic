// Deux façons de publier le site :
//  • Vercel (npm run build, automatique) : site + admin sécurisé (dossier app/api, stockage Vercel Blob)
//  • Hébergement PHP, ex. Gouy Host (npm run build:php) : site statique dans /out + admin PHP (dossier php-api)
const isExport = process.env.STATIC_EXPORT === "1";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: { unoptimized: true },
  ...(isExport
    ? {
        output: "export",
        trailingSlash: true,
        pageExtensions: ["tsx", "jsx"], // ignore app/api/*/route.ts (inutile en export statique)
      }
    : {}),
};
export default nextConfig;