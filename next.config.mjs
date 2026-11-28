/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: "export",          // génère un site statique dans le dossier /out
  images: { unoptimized: true },
  trailingSlash: true,
};
export default nextConfig;
