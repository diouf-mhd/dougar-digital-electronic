"use client";
import { useState } from "react";
import { requestLink } from "@/lib/utils";
import { useSite } from "./SiteContext";

/** « Vous ne trouvez pas ce que vous cherchez ? » → le client décrit son besoin + la quantité, puis envoie sur WhatsApp */
export default function RequestForm() {
  const { site } = useSite();
  const [name, setName] = useState("");
  const [product, setProduct] = useState("");
  const [qty, setQty] = useState(1);
  const [details, setDetails] = useState("");
  const [err, setErr] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!product.trim()) {
      setErr("Dites-nous quel produit vous cherchez.");
      return;
    }
    setErr("");
    window.open(requestLink(site, { name, product, qty, details }), "_blank", "noopener,noreferrer");
  };

  return (
    <form className="req-form" onSubmit={submit} noValidate>
      <label className="req-field">
        <span>Quel produit cherchez-vous ? *</span>
        <input value={product} onChange={(e) => setProduct(e.target.value)} placeholder="ex : Téléviseur 85 pouces, groupe électrogène, bouilloire…" maxLength={160} />
      </label>

      <div className="req-row">
        <div className="req-field">
          <span>Quantité</span>
          <div className="req-qty">
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Moins">−</button>
            <input
              inputMode="numeric"
              value={qty}
              onChange={(e) => setQty(Math.max(1, Math.min(9999, parseInt(e.target.value.replace(/\D/g, "") || "1", 10))))}
              aria-label="Quantité"
            />
            <button type="button" onClick={() => setQty((q) => Math.min(9999, q + 1))} aria-label="Plus">+</button>
          </div>
        </div>
        <label className="req-field grow">
          <span>Votre nom (facultatif)</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Votre nom" maxLength={60} />
        </label>
      </div>

      <label className="req-field">
        <span>Détails (marque, taille, couleur, budget…)</span>
        <textarea value={details} onChange={(e) => setDetails(e.target.value)} rows={3} placeholder="Plus vous êtes précis, plus notre réponse sera rapide." maxLength={500} />
      </label>

      {err && <p className="req-err">{err}</p>}
      <button className="btn-wa big" type="submit">Envoyer ma demande sur WhatsApp</button>
      <p className="req-note">Votre message s&apos;ouvre dans WhatsApp, prêt à envoyer. Nous vous répondons avec la disponibilité et le prix.</p>
    </form>
  );
}