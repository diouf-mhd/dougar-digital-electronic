"use client";
import { useState } from "react";
import { useSite } from "./SiteContext";
import { useCart } from "./CartContext";

export default function Header() {
  const { count, setOpen } = useCart();
  const { site } = useSite();
  const [menu, setMenu] = useState(false);
  const [logoOk, setLogoOk] = useState(true); // si /logo.png est absent, on affiche la lettre
  // "Dougar Digital Electronics by Khalifa Diouf" -> ligne principale + petite ligne "by Khalifa Diouf"
  const parts = site.name.split(/\s+(?=by\s)/i);
  const mainName = parts[0];
  const subName = parts[1] ?? "";
  const links = [
    ["#home", "Accueil"],
    ["#catalogue", "Produits"],
    ["#comment", "Commander"],
    ["#contact", "Contact"],
  ];
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <a href="#home" className="logo" title={site.name}>
          {logoOk ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src="/logo.png" alt="" className="logo-img" width={44} height={44} style={{ width: 44, height: 44, objectFit: "contain", flex: "none", borderRadius: "50%" }} onError={() => setLogoOk(false)} />
          ) : (
            <span className="logo-mark">{site.name.charAt(0)}</span>
          )}
          <span className="logo-text">
            <span className="logo-main">{mainName}</span>
            {subName && <span className="logo-sub">{subName}</span>}
          </span>
        </a>
        <nav className={`nav ${menu ? "open" : ""}`}>
          {links.map(([h, l]) => (
            <a key={h} href={h} onClick={() => setMenu(false)}>{l}</a>
          ))}
          <a href="/admin/" className="nav-admin" onClick={() => setMenu(false)}>🔐 Administration</a>
        </nav>
        <div className="nav-right">
          <button className="cart-btn" onClick={() => setOpen(true)} aria-label="Ouvrir le panier">
            🛒{count > 0 && <span className="cart-count">{count}</span>}
          </button>
          <button className="burger" onClick={() => setMenu((m) => !m)} aria-label="Menu">☰</button>
        </div>
      </div>
    </header>
  );
}