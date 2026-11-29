"use client";
import { useState } from "react";
import { useSite } from "./SiteContext";
import { useCart } from "./CartContext";

export default function Header() {
  const { count, setOpen } = useCart();
  const { site } = useSite();
  const [menu, setMenu] = useState(false);
  const links = [
    ["#home", "Accueil"],
    ["#catalogue", "Produits"],
    ["#comment", "Commander"],
    ["#contact", "Contact"],
  ];
  return (
    <header className="navbar">
      <div className="navbar-inner">
       <a href="#home" className="logo">
  {/* eslint-disable-next-line @next/next/no-img-element */}
  <img src="/logo.png" alt={site.name} className="logo-img" />
  <span className="logo-text">{site.name}</span>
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