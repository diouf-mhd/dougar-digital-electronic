"use client";
import { useEffect } from "react";
import { useCart } from "./CartContext";
import { useSite } from "./SiteContext";
import { cartOrderLink, formatPrice } from "@/lib/utils";
import { WaIcon } from "./ProductCard";

export default function CartDrawer() {
  const { lines, total, open, setOpen, setQty, clear } = useCart();
  const { site } = useSite();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);

  return (
    <>
      <div className={`overlay ${open ? "show" : ""}`} onClick={() => setOpen(false)} />
      <aside className={`drawer ${open ? "open" : ""}`} aria-hidden={!open} aria-label="Panier">
        <header className="drawer-head">
          <h2>Mon panier</h2>
          <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Fermer">✕</button>
        </header>

        {lines.length === 0 ? (
          <div className="drawer-empty">
            <p>🛒</p>
            <p>Votre panier est vide.</p>
            <small>Ajoutez des produits puis envoyez votre commande sur WhatsApp.</small>
          </div>
        ) : (
          <>
            <ul className="drawer-list">
              {lines.map((l) => (
                <li key={l.key}>
                  <div className="line-info">
                    <strong>{l.name}</strong>
                    <span>{l.color} · {l.variant}</span>
                    <b>{formatPrice(l.price * l.qty)}</b>
                  </div>
                  <div className="qty">
                    <button onClick={() => setQty(l.key, l.qty - 1)} aria-label="Moins">−</button>
                    <span>{l.qty}</span>
                    <button onClick={() => setQty(l.key, l.qty + 1)} aria-label="Plus">+</button>
                  </div>
                </li>
              ))}
            </ul>
            <footer className="drawer-foot">
              <div className="total"><span>Total</span><b>{formatPrice(total)}</b></div>
              <a className="btn-wa big" href={cartOrderLink(lines, site)} target="_blank" rel="noopener noreferrer">
                <WaIcon /> <span>Envoyer ma commande sur WhatsApp</span>
              </a>
              <button className="link-btn" onClick={clear}>Vider le panier</button>
            </footer>
          </>
        )}
      </aside>
    </>
  );
}
