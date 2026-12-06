"use client";
import { useCallback, useRef, useState } from "react";
import type { Product } from "@/lib/types";
import { formatPrice, photoUrl, singleOrderLink, singleOrderMessage } from "@/lib/utils";
import { findPhoto } from "@/lib/photo";
import DeviceArt from "./DeviceArt";
import { useCart } from "./CartContext";
import { useSite } from "./SiteContext";

export default function ProductCard({ p, images = [] }: { p: Product; images?: string[] }) {
  const [ci, setCi] = useState(0);
  const [vi, setVi] = useState(0);
  const [preparedShare, setPreparedShare] = useState<{ url: string; file: File } | null>(null);
  const sharePreparation = useRef<{ url: string; promise: Promise<void> } | null>(null);
  const { add } = useCart();
  const { site, ready } = useSite();
  const color = p.colors[ci];
  const variant = p.variants[vi];
  const light = color.hex.toLowerCase();

  // Photo : /images/<id>/<couleur>.png  (ou /images/<id>.png), sinon illustration
  const photo = p.photos?.[color.name] ?? findPhoto(images, p.id, color.name, true, p.colors.length === 1) ?? (p.image && images.includes(p.image) ? p.image : undefined);
  const shareUrl = photoUrl(photo);

  const prepareShareFile = useCallback(() => {
    if (
      !shareUrl ||
      typeof navigator.canShare !== "function" ||
      typeof navigator.share !== "function" ||
      preparedShare?.url === shareUrl ||
      sharePreparation.current?.url === shareUrl
    ) return;

    const url = shareUrl;
    const promise = fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error(`Impossible de charger la photo (${response.status}).`);
        return response.blob();
      })
      .then((blob) => {
        const type = blob.type || "image/jpeg";
        if (!type.startsWith("image/")) throw new Error("Le fichier du produit n'est pas une image.");
        const extension = type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg";
        const file = new File([blob], `${p.id}-${color.name}.${extension}`, { type });
        if (navigator.canShare({ files: [file] })) setPreparedShare({ url, file });
      })
      .catch((error: unknown) => {
        console.warn("La photo ne peut pas être jointe; le lien de commande WhatsApp reste disponible.", error);
      });
    const preparation = { url, promise };
    sharePreparation.current = preparation;
    void promise.finally(() => {
      if (sharePreparation.current === preparation) sharePreparation.current = null;
    });
  }, [shareUrl, preparedShare, p.id, color.name]);

  const order = singleOrderLink({
    name: p.name,
    color: color.name,
    variantLabel: p.variantLabel,
    variant: variant.label,
    price: variant.price,
    photo,
  }, site);
  const handleOrderClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    const shareFile = preparedShare?.url === shareUrl ? preparedShare.file : null;
    if (!shareFile || typeof navigator.share !== "function" || !navigator.canShare?.({ files: [shareFile] })) return;

    event.preventDefault();
    void navigator.share({
      files: [shareFile],
      title: `Commande : ${p.name}`,
      text: singleOrderMessage({
        name: p.name,
        color: color.name,
        variantLabel: p.variantLabel,
        variant: variant.label,
        price: variant.price,
        photo,
      }),
    }).catch((error: unknown) => {
      if (error instanceof DOMException && error.name === "AbortError") return;
      console.error("Le partage de la photo a échoué; ouverture de la commande WhatsApp.", error);
      window.location.assign(order);
    });
  };

  return (
    <article className={`card ${p.soldOut ? "sold" : ""}`}>
      {p.soldOut ? <span className="badge sold-badge">Épuisé</span> : p.badge && <span className="badge">{p.badge}</span>}
      <div className="card-media" style={{ ["--tint" as string]: light }}>
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={photo} src={encodeURI(photo)} alt={`${p.name} ${color.name}`} className="card-photo" loading="lazy" onLoad={prepareShareFile} />
        ) : (
          <DeviceArt kind={p.art} color={color.hex} uid={p.id} className="card-art" />
        )}
      </div>

      <div className="card-body">
        <h3 className="card-title">{p.name}</h3>
        <p className="card-sub">{p.subtitle ?? (p.year ? `Sortie ${p.year}` : " ")}</p>

        <div className="swatches" role="radiogroup" aria-label="Couleur">
          {p.colors.map((col, k) => (
            <button
              key={col.name}
              role="radio"
              aria-checked={k === ci}
              aria-label={col.name}
              title={col.name}
              className={`swatch ${k === ci ? "on" : ""}`}
              style={{ background: col.hex }}
              onClick={() => setCi(k)}
            />
          ))}
        </div>
        <p className="color-name">{color.name}</p>

        {p.variants.length > 1 ? (
          p.variants.length > 5 ? (
            <select className="select" value={vi} onChange={(e) => setVi(Number(e.target.value))} aria-label={p.variantLabel}>
              {p.variants.map((v, k) => (
                <option key={v.label} value={k}>{v.label}</option>
              ))}
            </select>
          ) : (
            <div className="chips" role="radiogroup" aria-label={p.variantLabel}>
              {p.variants.map((v, k) => (
                <button key={v.label} role="radio" aria-checked={k === vi} className={`chip ${k === vi ? "on" : ""}`} onClick={() => setVi(k)}>
                  {v.label}
                </button>
              ))}
            </div>
          )
        ) : (
          <div className="chips"><span className="chip on static">{variant.label}</span></div>
        )}

        <p className={`price ${ready ? "" : "loading"}`}>{formatPrice(variant.price)}</p>

        {p.soldOut ? (
          <div className="card-actions"><span className="btn-soldout">Indisponible pour le moment</span></div>
        ) : (
        <div className="card-actions">
          <a href={order} target="_blank" rel="noopener noreferrer" className="btn-wa" onPointerEnter={prepareShareFile} onFocus={prepareShareFile} onClick={handleOrderClick}>
            <WaIcon /> <span>Commander</span>
          </a>
          <button
            className="btn-cart"
            aria-label="Ajouter au panier"
            title="Ajouter au panier"
            onClick={() =>
              add({
                productId: p.id,
                name: p.name,
                color: color.name,
                variant: variant.label,
                price: variant.price,
                photo,
              })
            }
          >
            +🛒
          </button>
        </div>
        )}
      </div>
    </article>
  );
}

export function WaIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.3-1.4-.8-.7-1.4-1.6-1.6-1.9-.2-.3 0-.4.1-.6l.4-.5c.1-.1.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.1-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1.1 2.8 1.2 3c.1.2 2.1 3.2 5.1 4.5.7.3 1.300.5 1.700.6.7.2 1.400.2 1.900.1.600-.1 1.700-.7 1.900-1.400.2-.7.2-1.200.2-1.400-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2zm0 18.200c-1.500 0-3-.4-4.200-1.200l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200z" />
    </svg>
  );
}