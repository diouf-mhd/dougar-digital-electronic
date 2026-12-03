"use client";
import RequestForm from "./RequestForm";
import { useMemo, useState } from "react";
import { CATEGORIES } from "@/data/products";
import { useSite } from "./SiteContext";
import Hero from "./Hero";
import ProductCard from "./ProductCard";
import Reveal from "./Reveal";

const FEATURES = [
  ["🛡️", "Produits garantis", "Appareils vérifiés, authentiques et garantis."],
  ["🚚", "Livraison rapide", "24h à 48h à Dakar et partout au Sénégal."],
  ["💬", "Commande WhatsApp", "Simple, rapide : confirmez directement avec nous."],
  ["🎨", "Tous les choix", "Toutes les couleurs et tous les stockages."],
];

const STEPS = [
  ["1", "Choisissez", "Sélectionnez votre appareil, sa couleur et sa capacité."],
  ["2", "Envoyez", "Cliquez sur « Commander » : WhatsApp s'ouvre avec votre commande déjà écrite."],
  ["3", "Recevez", "Nous confirmons la disponibilité et vous livrons rapidement."],
];

export default function Storefront({ images = [] }: { images?: string[] }) {
  const { products } = useSite();
  const [cat, setCat] = useState<string>("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"default" | "asc" | "desc">("default");

  const list = useMemo(() => {
    let r = products.filter((p) => !p.hidden && (cat === "all" || p.category === cat) && p.name.toLowerCase().includes(q.trim().toLowerCase()));
    if (sort !== "default") {
      const min = (p: (typeof r)[number]) => Math.min(...p.variants.map((v) => v.price));
      r = [...r].sort((a, b) => (sort === "asc" ? min(a) - min(b) : min(b) - min(a)));
    }
    return r;
  }, [products, cat, q, sort]);

  return (
    <>
      <Hero onPick={setCat} images={images} />

      <section className="section">
        <div className="features">
          {FEATURES.map(([ic, t, d]) => (
            <Reveal key={t} className="fill" delay={FEATURES.findIndex((f) => f[1] === t) * 90}>
              <div className="feature">
                <span className="feature-ic">{ic}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="catalogue" className="section catalogue">
        <Reveal className="section-head">
          <p className="kicker">Notre boutique</p>
          <h2>Nos Produits</h2>
        </Reveal>

        <div className="toolbar">
          <div className="tabs" role="tablist">
            {CATEGORIES.map((c) => (
              <button key={c.id} role="tab" aria-selected={cat === c.id} className={`tab ${cat === c.id ? "on" : ""}`} onClick={() => setCat(c.id)}>
                <span>{c.icon}</span> {c.label}
              </button>
            ))}
          </div>
          <div className="filters">
            <input className="search" placeholder="Rechercher (ex : iPhone 15, AirPods…)" value={q} onChange={(e) => setQ(e.target.value)} />
            <select className="select" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="Trier">
              <option value="default">Trier : pertinence</option>
              <option value="asc">Prix croissant</option>
              <option value="desc">Prix décroissant</option>
            </select>
          </div>
        </div>

        <p className="count">
          {list.length} produit{list.length > 1 ? "s" : ""} · <a href="#demande" className="count-link">Vous ne trouvez pas ce que vous cherchez ? Décrivez-le-nous</a>
        </p>

        {list.length === 0 ? (
          <p className="empty">Aucun produit trouvé. <a href="#demande" className="count-link">Décrivez-nous ce que vous cherchez →</a></p>
        ) : (
          <div className="grid">
            {list.map((p, idx) => (
              <Reveal key={p.id} className="fill" delay={(idx % 4) * 90}>
                <ProductCard p={p} images={images} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <section id="demande" className="section request">
        <Reveal className="section-head">
          <p className="kicker">Sur commande</p>
          <h2>Vous ne trouvez pas ce que vous cherchez ?</h2>
          <p className="section-sub">Décrivez-nous le produit et la quantité : nous le cherchons pour vous.</p>
        </Reveal>
        <Reveal>
          <RequestForm />
        </Reveal>
      </section>

      <section id="comment" className="section">
        <Reveal className="section-head">
          <p className="kicker">Simple et rapide</p>
          <h2>Comment commander ?</h2>
        </Reveal>
        <div className="steps">
          {STEPS.map(([n, t, d]) => (
            <Reveal key={n} className="fill" delay={(Number(n) - 1) * 120}>
              <div className="step">
                <span className="step-n">{n}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}