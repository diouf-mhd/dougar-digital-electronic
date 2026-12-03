import { readdirSync } from "node:fs";
import path from "node:path";

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

function collectImages(directory: string, publicDirectory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return collectImages(fullPath, publicDirectory);
    if (!entry.isFile() || !IMAGE_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) return [];
    return [`/${path.relative(publicDirectory, fullPath).split(path.sep).join("/")}`];
  });
}

export function listImages(): string[] {
  const publicDirectory = path.join(process.cwd(), "public");
  return collectImages(path.join(publicDirectory, "images"), publicDirectory).sort();
}
