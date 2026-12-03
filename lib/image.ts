/** Redimensionne une photo (fond blanc, JPEG léger) pour l'ajouter à un produit. Retourne une image en data URL. */
export async function fileToJpegDataUrl(file: File, maxW = 900, maxH = 1100, quality = 0.82): Promise<string> {
  const src = await new Promise<string>((ok, ko) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.onerror = () => ko(new Error("Lecture impossible"));
    r.readAsDataURL(file);
  });
  const img = await new Promise<HTMLImageElement>((ok, ko) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => ko(new Error("Ce fichier n'est pas une image valide"));
    i.src = src;
  });
  const k = Math.min(1, maxW / img.width, maxH / img.height);
  const w = Math.max(1, Math.round(img.width * k));
  const h = Math.max(1, Math.round(img.height * k));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Image non supportée");
  ctx.fillStyle = "#ffffff"; // fond blanc (les PNG transparents restent propres)
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", quality);
}

export function dataUrlToBlob(d: string): Blob {
  const [head, b64] = d.split(",");
  const mime = /data:([^;]+)/.exec(head)?.[1] ?? "image/jpeg";
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}