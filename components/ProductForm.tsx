"use client";
import { useRef, useState } from "react";
import { uploadImage } from "@/lib/backend";
import { fileToJpegDataUrl } from "@/lib/images";
import { slug } from "@/lib/photo";
import type { CategoryDef, CustomProduct } from "@/lib/types";

type Cat = { id: string; label: string; icon: string };
const NEW = "__new__";
const QUICK_COLORS: [string, string][] = [
  ["Noir", "#1c1c1e"], ["Blanc", "#f2f2f4"], ["Gris", "#8a8d93"], ["Argent", "#cfd2d8"], ["Inox", "#b8bcc2"],
  ["Rouge", "#c22636"], ["Bleu", "#3a6fb5"], ["Vert", "#4f8f63"], ["Or", "#d4a62a"], ["Rose", "#e7a6bf"],
];
const OPTION_LABELS = ["Stockage", "Taille", "Marque", "Capacité", "Modèle", "Puissance", "Version", "Type"];

interface Props {
  initial?: CustomProduct;
  categories: Cat[];
  existingIds: string[];
  /** "php" : la photo est envoyée au serveur ; "test" : elle reste dans le navigateur */
  mode: "php" | "test";
  onSave: (p: CustomProduct, newCategory?: CategoryDef) => void;
  onCancel: () => void;
}

export default function ProductForm({ initial, categories, existingIds, mode, onSave, onCancel }: Props) {
  const [name, setName] = useState(initial?.name ?? "");
  const [category, setCategory] = useState(initial?.category ?? categories.find((c) => c.id !== "all")?.id ?? NEW);
  const [newCat, setNewCat] = useState("");
  const [newIcon, setNewIcon] = useState("📦");
  const [subtitle, setSubtitle] = useState(initial?.subtitle ?? "");
  const [badge, setBadge] = useState(initial?.badge ?? "");
  const [variantLabel, setVariantLabel] = useState(initial?.variantLabel ?? "Modèle");
  const [variants, setVariants] = useState<{ label: string; price: string }[]>(
    initial?.variants.map((v) => ({ label: v.label, price: String(v.price) })) ?? [{ label: "Standard", price: "" }]
  );
  const [colors, setColors] = useState<{ name: string; hex: string; photo?: string }[]>(
    initial?.colors ?? [{ name: "Noir", hex: "#1c1c1e" }]
  );
  const [busy, setBusy] = useState<number | null>(null);
  const [err, setErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const pickFor = useRef(0);

  const setColor = (i: number, v: Partial<(typeof colors)[number]>) => setColors((cs) => cs.map((c, k) => (k === i ? { ...c, ...v } : c)));
  const setVariant = (i: number, v: Partial<(typeof variants)[number]>) => setVariants((vs) => vs.map((x, k) => (k === i ? { ...x, ...v } : x)));

  const onFile = async (file?: File) => {
    const i = pickFor.current;
    if (!file) return;
    setErr("");
    setBusy(i);
    try {
      const data = await fileToJpegDataUrl(file);
      const url = mode === "php" ? await uploadImage(data) : data;
      setColor(i, { photo: url });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Photo impossible à ajouter.");
    }
    setBusy(null);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (!name.trim()) return setErr("Donnez un nom au produit.");
    let cat = category;
    let created: CategoryDef | undefined;
    if (category === NEW) {
      if (!newCat.trim()) return setErr("Écrivez le nom de la nouvelle catégorie.");
      const id = slug(newCat) || "autres";
      const ex = categories.find((c) => c.id === id);
      created = ex ? undefined : { id, label: newCat.trim(), icon: newIcon.trim() || "📦" };
      cat = id;
    }
    const vs = variants.filter((v) => v.label.trim() && v.price.trim() !== "");
    if (!vs.length) return setErr("Ajoutez au moins une option avec son prix (ex : Standard — 25000).");
    if (vs.some((v) => !isFinite(Number(v.price)) || Number(v.price) < 0)) return setErr("Un des prix n'est pas valide.");
    const cs = colors.filter((c) => c.name.trim());
    if (!cs.length) return setErr("Ajoutez au moins une couleur (ex : Noir).");

    let id = initial?.id;
    if (!id) {
      const base = `c-${slug(name) || "produit"}`.slice(0, 50);
      id = base;
      let n = 2;
      while (existingIds.includes(id)) id = `${base}-${n++}`;
    }
    onSave(
      {
        id,
        category: cat,
        name: name.trim(),
        subtitle: subtitle.trim() || undefined,
        badge: badge.trim() || undefined,
        colors: cs.map((c) => ({ name: c.name.trim(), hex: c.hex, ...(c.photo ? { photo: c.photo } : {}) })),
        variantLabel: variantLabel.trim() || "Option",
        variants: vs.map((v) => ({ label: v.label.trim(), price: Math.round(Number(v.price)) })),
        hidden: initial?.hidden,
        soldOut: initial?.soldOut,
      },
      created
    );
  };

  return (
    <form className="pf" onSubmit={submit} noValidate>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />

      <div className="pf-head">
        <h2>{initial ? "Modifier le produit" : "Ajouter un produit"}</h2>
        <button type="button" className="adm-btn" onClick={onCancel}>✕ Annuler</button>
      </div>

      <section className="pf-block">
        <h3>1. Le produit</h3>
        <label className="pf-f">Nom du produit *
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="ex : Bouilloire électrique 1,7 L" maxLength={80} />
        </label>
        <div className="pf-row">
          <label className="pf-f">Catégorie *
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.filter((c) => c.id !== "all").map((c) => <option key={c.id} value={c.id}>{c.icon} {c.label}</option>)}
              <option value={NEW}>＋ Nouvelle catégorie…</option>
            </select>
          </label>
          <label className="pf-f">Étiquette <small>(facultatif)</small>
            <input value={badge} onChange={(e) => setBadge(e.target.value)} placeholder="Promo, Nouveau…" maxLength={30} />
          </label>
        </div>
        {category === NEW && (
          <div className="pf-row pf-newcat">
            <label className="pf-f grow">Nom de la nouvelle catégorie
              <input value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="ex : Solaire" maxLength={30} />
            </label>
            <label className="pf-f pf-icon">Icône
              <input value={newIcon} onChange={(e) => setNewIcon(e.target.value)} maxLength={4} />
            </label>
          </div>
        )}
        <label className="pf-f">Description courte <small>(facultatif)</small>
          <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="ex : Arrêt automatique, 2200 W" maxLength={120} />
        </label>
      </section>

      <section className="pf-block">
        <h3>2. Options et prix</h3>
        <p className="adm-hint">Chaque option a son prix (taille, marque, capacité…). S&apos;il n&apos;y en a qu&apos;une, mettez « Standard ».</p>
        <label className="pf-f">Les options s&apos;appellent
          <input list="opt-labels" value={variantLabel} onChange={(e) => setVariantLabel(e.target.value)} maxLength={30} />
          <datalist id="opt-labels">{OPTION_LABELS.map((o) => <option key={o} value={o} />)}</datalist>
        </label>
        <div className="pf-list">
          {variants.map((v, i) => (
            <div className="pf-line" key={i}>
              <input value={v.label} onChange={(e) => setVariant(i, { label: e.target.value })} placeholder="Nom (ex : 1,7 L)" maxLength={60} aria-label="Nom de l'option" />
              <div className="adm-price-in">
                <input type="number" inputMode="numeric" min={0} step={500} value={v.price} onChange={(e) => setVariant(i, { price: e.target.value })} placeholder="Prix" aria-label="Prix" />
                <em>FCFA</em>
              </div>
              <button type="button" className="pf-x" onClick={() => setVariants((vs) => vs.filter((_, k) => k !== i))} disabled={variants.length === 1} aria-label="Retirer cette option">✕</button>
            </div>
          ))}
        </div>
        <button type="button" className="adm-btn" onClick={() => setVariants((vs) => [...vs, { label: "", price: "" }])}>＋ Ajouter une option</button>
      </section>

      <section className="pf-block">
        <h3>3. Couleurs et photos</h3>
        <p className="adm-hint">Ajoutez une photo par couleur (fond blanc de préférence). Elle est redimensionnée automatiquement.</p>
        <div className="pf-colors">
          {colors.map((c, i) => (
            <div className="pf-color" key={i}>
              <button type="button" className={`pf-photo ${c.photo ? "has" : ""}`} onClick={() => { pickFor.current = i; fileRef.current?.click(); }} aria-label={`Photo ${c.name || "couleur"}`}>
                {busy === i ? <span>…</span> : c.photo ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={c.photo} alt="" /> : <span>📷<small>Ajouter</small></span>}
              </button>
              <div className="pf-color-fields">
                <input value={c.name} onChange={(e) => setColor(i, { name: e.target.value })} placeholder="Couleur" maxLength={30} aria-label="Nom de la couleur" />
                <div className="pf-color-row">
                  <input type="color" value={c.hex} onChange={(e) => setColor(i, { hex: e.target.value })} aria-label="Couleur" />
                  {c.photo && <button type="button" className="pf-link" onClick={() => setColor(i, { photo: undefined })}>Retirer la photo</button>}
                  <button type="button" className="pf-link danger" onClick={() => setColors((cs) => cs.filter((_, k) => k !== i))} disabled={colors.length === 1}>Supprimer</button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="pf-quick">
          <span>Ajouter :</span>
          {QUICK_COLORS.filter(([n]) => !colors.some((c) => c.name.toLowerCase() === n.toLowerCase())).map(([n, h]) => (
            <button type="button" key={n} onClick={() => setColors((cs) => [...cs, { name: n, hex: h }])}>
              <i style={{ background: h }} />{n}
            </button>
          ))}
          <button type="button" onClick={() => setColors((cs) => [...cs, { name: "", hex: "#cccccc" }])}>＋ Autre</button>
        </div>
      </section>

      {err && <p className="adm-err pf-err">{err}</p>}
      <div className="pf-actions">
        <button type="button" className="adm-btn" onClick={onCancel}>Annuler</button>
        <button className="adm-btn primary" type="submit" disabled={busy !== null}>{initial ? "Valider les modifications" : "Ajouter ce produit"}</button>
      </div>
      <p className="adm-hint">Le produit apparaît sur le site après avoir cliqué sur « Enregistrer » en bas de la page.</p>
    </form>
  );
}