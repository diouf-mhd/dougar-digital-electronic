"use client";
import { useEffect, useMemo, useState } from "react";
import { PRODUCTS } from "@/data/products";
import { API } from "@/lib/api";
import { clearTest, detectMode, testSession, TEST_PASSWORD, writeTest } from "@/lib/backend";
import { BASE_SITE } from "@/lib/merge";
import type { CategoryDef, CustomProduct, Overrides, ProductOverride, SiteOverride } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import ProductForm from "./ProductForm";
import { useSite } from "./SiteContext";

type Auth = "checking" | "out" | "in";
type Draft = { site: SiteOverride; products: Record<string, ProductOverride>; custom: CustomProduct[]; categories: CategoryDef[] };

const post = (file: string, body?: unknown) =>
  fetch(`${API}/${file}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Admin": "1" },
    body: JSON.stringify(body ?? {}),
    credentials: "same-origin",
  });

const toDraft = (o: Overrides): Draft => ({
  site: { ...(o.site ?? {}) },
  products: JSON.parse(JSON.stringify(o.products ?? {})),
  custom: JSON.parse(JSON.stringify(o.custom ?? [])),
  categories: JSON.parse(JSON.stringify(o.categories ?? [])),
});

export default function Admin() {
  const { overrides, ready, reload, categories: siteCategories } = useSite();
  const [auth, setAuth] = useState<Auth>("checking");
  const [mode, setMode] = useState<"php" | "test">("php");
  const [pwd, setPwd] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<Draft>({ site: {}, products: {}, custom: [], categories: [] });
  const [editing, setEditing] = useState<CustomProduct | "new" | null>(null);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState<{ t: "ok" | "err"; s: string } | null>(null);
  const [tab, setTab] = useState<"products" | "site">("products");
  // catégories de base + catégories créées (même celles pas encore enregistrées)
  const categories = useMemo(() => {
    const extra = draft.categories.filter((c) => !siteCategories.some((b) => b.id === c.id));
    return [...siteCategories, ...extra];
  }, [siteCategories, draft.categories]);
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [pct, setPct] = useState("5");

  // session : serveur PHP si disponible, sinon mode test (dans le navigateur)
  useEffect(() => {
    detectMode().then((r) => {
      setMode(r.mode);
      setAuth(r.admin ? "in" : "out");
    });
  }, []);

  // charge les réglages enregistrés dans le brouillon (tant qu'on n'a rien modifié)
  useEffect(() => {
    if (ready && !dirty) setDraft(toDraft(overrides));
  }, [ready, overrides, dirty]);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setLoginErr("");
    if (mode === "test") {
      if (pwd === TEST_PASSWORD) {
        testSession.set();
        setAuth("in");
        setPwd("");
      } else setLoginErr(`Mode test : le mot de passe est « ${TEST_PASSWORD} ».`);
      setBusy(false);
      return;
    }
    try {
      const r = await post("login.php", { password: pwd });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) {
        setAuth("in");
        setPwd("");
      } else setLoginErr(j.error || "Mot de passe incorrect.");
    } catch {
      setLoginErr("Serveur injoignable. Réessayez dans un instant.");
    }
    setBusy(false);
  };

  const logout = async () => {
    if (mode === "test") testSession.clear();
    else await post("logout.php").catch(() => {});
    setAuth("out");
  };

  // ---- édition du brouillon ----
  const getP = (id: string): ProductOverride => draft.products[id] ?? {};
  const patch = (id: string, v: Partial<ProductOverride>) => {
    setDraft((d) => ({ ...d, products: { ...d.products, [id]: { ...d.products[id], ...v } } }));
    setDirty(true);
  };
  const setPrice = (id: string, label: string, val: number) => {
    const cur = getP(id);
    patch(id, { prices: { ...(cur.prices ?? {}), [label]: val } });
  };
  const setSite = (k: keyof SiteOverride, v: string) => {
    setDraft((d) => ({ ...d, site: { ...d.site, [k]: v } }));
    setDirty(true);
  };

  const customFiltered = useMemo(
    () => draft.custom.filter((p) => (cat === "all" || p.category === cat) && p.name.toLowerCase().includes(q.trim().toLowerCase())),
    [draft.custom, cat, q]
  );

  const filtered = useMemo(
    () =>
      PRODUCTS.filter(
        (p) => (cat === "all" || p.category === cat) && p.name.toLowerCase().includes(q.trim().toLowerCase())
      ),
    [cat, q]
  );

  const saveCustom = (p: CustomProduct, newCat?: CategoryDef) => {
    setDraft((d) => {
      const exists = d.custom.some((x) => x.id === p.id);
      return {
        ...d,
        custom: exists ? d.custom.map((x) => (x.id === p.id ? p : x)) : [p, ...d.custom],
        categories: newCat && !d.categories.some((c) => c.id === newCat.id) ? [...d.categories, newCat] : d.categories,
      };
    });
    setDirty(true);
    setEditing(null);
    setTab("products");
    setCat("all");
    setQ("");
    setMsg({ t: "ok", s: `« ${p.name} » prêt. Cliquez sur « Enregistrer » pour le publier.` });
  };
  const patchCustom = (id: string, v: Partial<CustomProduct>) => {
    setDraft((d) => ({ ...d, custom: d.custom.map((x) => (x.id === id ? { ...x, ...v } : x)) }));
    setDirty(true);
  };
  const removeCustom = (p: CustomProduct) => {
    if (!confirm(`Supprimer « ${p.name} » ?`)) return;
    setDraft((d) => ({ ...d, custom: d.custom.filter((x) => x.id !== p.id) }));
    setDirty(true);
  };

  const applyPct = () => {
    const n = parseFloat(pct.replace(",", "."));
    if (!isFinite(n) || n === 0) return;
    if (!confirm(`Appliquer ${n > 0 ? "+" : ""}${n} % à ${filtered.length} produit(s) affiché(s) ?`)) return;
    setDraft((d) => {
      const products = { ...d.products };
      for (const p of filtered) {
        const cur = products[p.id] ?? {};
        const prices = { ...(cur.prices ?? {}) };
        for (const v of p.variants) {
          const base = prices[v.label] ?? v.price;
          prices[v.label] = Math.max(0, Math.round((base * (1 + n / 100)) / 500) * 500);
        }
        products[p.id] = { ...cur, prices };
      }
      return { ...d, products };
    });
    setDirty(true);
    setMsg({ t: "ok", s: `Hausse de ${n} % appliquée (arrondie à 500 FCFA). Pensez à enregistrer.` });
  };

  /** ne garde que ce qui diffère des valeurs par défaut */
  const buildClean = (): Overrides => {
    const products: Record<string, ProductOverride> = {};
    for (const p of PRODUCTS) {
      const o = draft.products[p.id];
      if (!o) continue;
      const c: ProductOverride = {};
      if (o.hidden) c.hidden = true;
      if (o.soldOut) c.soldOut = true;
      if (o.badge !== undefined && o.badge !== (p.badge ?? "")) c.badge = o.badge;
      if (o.name && o.name !== p.name) c.name = o.name;
      for (const v of p.variants) {
        const val = o.prices?.[v.label];
        if (typeof val === "number" && val !== v.price) (c.prices ??= {})[v.label] = val;
      }
      if (Object.keys(c).length) products[p.id] = c;
    }
    const site: SiteOverride = {};
    (Object.keys(draft.site) as (keyof SiteOverride)[]).forEach((k) => {
      const v = (draft.site[k] ?? "").trim();
      const base = k === "name" ? BASE_SITE.name : k === "tagline" ? BASE_SITE.tagline : k === "whatsappNumber" ? BASE_SITE.whatsappNumber : BASE_SITE.contact[k as keyof typeof BASE_SITE.contact];
      if (v && v !== base) site[k] = v;
    });
    return { site, products, custom: draft.custom, categories: draft.categories.filter((c) => draft.custom.some((p) => p.category === c.id)) };
  };

  const save = async () => {
    setBusy(true);
    setMsg(null);
    const clean = buildClean();
    if (mode === "test") {
      if (!writeTest(clean)) {
        setMsg({ t: "err", s: "Mémoire du navigateur pleine (trop de photos). Utilisez « Exporter » ou retirez des photos." });
        setBusy(false);
        return;
      }
      setDirty(false);
      await reload();
      setMsg({ t: "ok", s: "✔ Enregistré en mode test (visible sur cet appareil). Pour le publier : « Exporter »." });
      setBusy(false);
      return;
    }
    try {
      const r = await post("save.php", clean);
      const j = await r.json().catch(() => ({}));
      if (r.status === 401) {
        setAuth("out");
        setMsg({ t: "err", s: "Session expirée, reconnectez-vous." });
      } else if (r.ok && j.ok) {
        setDirty(false);
        clearTest();
        await reload();
        setMsg({ t: "ok", s: "✔ Modifications enregistrées. Elles sont déjà visibles sur le site." });
      } else setMsg({ t: "err", s: j.error || "Échec de l'enregistrement." });
    } catch {
      setMsg({ t: "err", s: "Serveur injoignable." });
    }
    setBusy(false);
  };

  /** télécharge les réglages (à placer dans public/data.json, ou api/data.json sur un serveur PHP) */
  const exportJson = () => {
    const blob = new Blob([JSON.stringify(buildClean(), null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "data.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };

  const importJson = async (file?: File) => {
    if (!file) return;
    try {
      const j = JSON.parse(await file.text());
      if (!j || typeof j !== "object" || Array.isArray(j)) throw new Error();
      setDraft(toDraft(j as Overrides));
      setDirty(true);
      setMsg({ t: "ok", s: "Fichier importé. Cliquez sur « Enregistrer » pour l'appliquer." });
    } catch {
      setMsg({ t: "err", s: "Fichier invalide (il doit être un data.json)." });
    }
  };

  // ---------------------------- rendu ----------------------------
  if (auth === "checking") return <div className="adm-center"><p>Chargement…</p></div>;

  if (auth === "out")
    return (
      <div className="adm-center">
        <form className="adm-login" onSubmit={login}>
          <div className="adm-logo">🔐</div>
          <h1>Administration</h1>
          <p>Entrez le mot de passe pour gérer la boutique.</p>
          {mode === "test" && (
            <p className="adm-test">🧪 <b>Mode test</b> : aucun serveur PHP détecté. Mot de passe de test : <code>{TEST_PASSWORD}</code>. Vos modifications resteront sur cet appareil.</p>
          )}
          <input type="password" autoFocus placeholder="Mot de passe" value={pwd} onChange={(e) => setPwd(e.target.value)} autoComplete="current-password" />
          {loginErr && <p className="adm-err">{loginErr}</p>}
          <button className="adm-btn primary" disabled={busy || !pwd}>{busy ? "Connexion…" : "Se connecter"}</button>
          <a href="/" className="adm-link">← Retour au site</a>
        </form>
      </div>
    );

  const siteVal = (k: keyof SiteOverride, d: string) => draft.site[k] ?? d;

  return (
    <div className="adm">
      <header className="adm-top">
        <div>
          <h1>Administration</h1>
          <p>Modifiez vos prix et réglages — visibles tout de suite sur le site après enregistrement.</p>
        </div>
        <div className="adm-top-actions">
          <a className="adm-btn" href="/" target="_blank" rel="noopener noreferrer">Voir le site ↗</a>
          <button className="adm-btn" onClick={logout}>Déconnexion</button>
        </div>
      </header>

      {mode === "test" ? (
        <div className="adm-banner">
          <b>🧪 Mode test</b> — aucun serveur PHP détecté (Vercel, test en local…). Vos modifications s&apos;enregistrent dans <u>ce navigateur seulement</u> pour que vous voyiez comment ça marche.
          Pour les publier pour tous les visiteurs : <b>Exporter</b>, puis remplacez le fichier <code>public/data.json</code> du site et redéployez.
          Sur un hébergement PHP (Gouy Host…), l&apos;enregistrement est direct et partagé.
        </div>
      ) : (
        <div className="adm-banner ok">✅ Connecté au serveur : les modifications sont publiques dès l&apos;enregistrement.</div>
      )}
      <div className="adm-tabs">
        <button className={tab === "products" ? "on" : ""} onClick={() => setTab("products")}>📦 Produits & prix</button>
        <button className={tab === "site" ? "on" : ""} onClick={() => setTab("site")}>⚙️ Infos du site</button>
        <button className="add" onClick={() => setEditing("new")}>＋ Ajouter un produit</button>
      </div>

      {editing && (
        <section className="adm-panel">
          <ProductForm
            key={editing === "new" ? "new" : editing.id}
            initial={editing === "new" ? undefined : editing}
            categories={categories}
            existingIds={[...PRODUCTS.map((p) => p.id), ...draft.custom.map((p) => p.id)]}
            mode={mode}
            onSave={saveCustom}
            onCancel={() => setEditing(null)}
          />
        </section>
      )}

      {!editing && tab === "site" && (
        <section className="adm-panel">
          <h2>Informations du site</h2>
          <p className="adm-hint">Ces informations remplacent celles par défaut. Laissez vide pour garder la valeur d'origine.</p>
          <div className="adm-form">
            <label>Nom du site<input value={siteVal("name", BASE_SITE.name)} onChange={(e) => setSite("name", e.target.value)} /></label>
            <label>Slogan<input value={siteVal("tagline", BASE_SITE.tagline)} onChange={(e) => setSite("tagline", e.target.value)} /></label>
            <label>Numéro WhatsApp des commandes <small>(format international, sans + ni espaces — ex : 221771234567)</small>
              <input inputMode="numeric" value={siteVal("whatsappNumber", BASE_SITE.whatsappNumber)} onChange={(e) => setSite("whatsappNumber", e.target.value)} />
            </label>
            <label>WhatsApp affiché<input value={siteVal("whatsappDisplay", BASE_SITE.contact.whatsappDisplay)} onChange={(e) => setSite("whatsappDisplay", e.target.value)} /></label>
            <label>Téléphone affiché<input value={siteVal("phoneDisplay", BASE_SITE.contact.phoneDisplay)} onChange={(e) => setSite("phoneDisplay", e.target.value)} /></label>
            <label>Localisation<input value={siteVal("location", BASE_SITE.contact.location)} onChange={(e) => setSite("location", e.target.value)} /></label>
            <label>Horaires<input value={siteVal("hours", BASE_SITE.contact.hours)} onChange={(e) => setSite("hours", e.target.value)} /></label>
          </div>
        </section>
      )}

      {!editing && tab === "products" && (
        <section className="adm-panel">
          <div className="adm-tools">
            <div className="adm-chips">
              {categories.map((c) => (
                <button key={c.id} className={cat === c.id ? "on" : ""} onClick={() => setCat(c.id)}>{c.label}</button>
              ))}
            </div>
            <input className="adm-search" placeholder="Rechercher un produit…" value={q} onChange={(e) => setQ(e.target.value)} />
            <div className="adm-pct">
              <span>Changer tous les prix affichés de</span>
              <input value={pct} onChange={(e) => setPct(e.target.value)} inputMode="decimal" aria-label="Pourcentage" />
              <span>%</span>
              <button className="adm-btn" onClick={applyPct}>Appliquer</button>
            </div>
          </div>
          <p className="adm-hint">{filtered.length} produit(s). Cochez « Masqué » pour retirer un produit du site, « Épuisé » pour l'afficher comme indisponible.</p>

          {customFiltered.length > 0 && (
            <>
              <h3 className="adm-sub">Produits que vous avez ajoutés ({customFiltered.length})</h3>
              <div className="adm-list">
                {customFiltered.map((p) => (
                  <article key={p.id} className={`adm-item custom ${p.hidden ? "is-hidden" : ""}`}>
                    <div className="adm-cthumb">
                      {p.colors.find((c) => c.photo)?.photo ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.colors.find((c) => c.photo)?.photo} alt="" /> : <span>📦</span>}
                    </div>
                    <div className="adm-cinfo">
                      <strong>{p.name}</strong>
                      <span className="adm-cat">{categories.find((c) => c.id === p.category)?.label ?? p.category}</span>
                      <small>{p.variants.map((v) => `${v.label} : ${formatPrice(v.price)}`).join(" · ")}</small>
                      <div className="adm-flags">
                        <label><input type="checkbox" checked={!!p.hidden} onChange={(e) => patchCustom(p.id, { hidden: e.target.checked })} /> Masqué</label>
                        <label><input type="checkbox" checked={!!p.soldOut} onChange={(e) => patchCustom(p.id, { soldOut: e.target.checked })} /> Épuisé</label>
                      </div>
                    </div>
                    <div className="adm-cact">
                      <button className="adm-btn" onClick={() => setEditing(p)}>✏️ Modifier</button>
                      <button className="adm-btn danger" onClick={() => removeCustom(p)}>🗑 Supprimer</button>
                    </div>
                  </article>
                ))}
              </div>
              <h3 className="adm-sub">Produits de base</h3>
            </>
          )}
          <div className="adm-list">
            {filtered.map((p) => {
              const o = getP(p.id);
              return (
                <article key={p.id} className={`adm-item ${o.hidden ? "is-hidden" : ""}`}>
                  <div className="adm-item-head">
                    <input className="adm-name" value={o.name ?? p.name} onChange={(e) => patch(p.id, { name: e.target.value })} aria-label="Nom" />
                    <span className="adm-cat">{p.category}</span>
                  </div>
                  <div className="adm-flags">
                    <label><input type="checkbox" checked={!!o.hidden} onChange={(e) => patch(p.id, { hidden: e.target.checked })} /> Masqué</label>
                    <label><input type="checkbox" checked={!!o.soldOut} onChange={(e) => patch(p.id, { soldOut: e.target.checked })} /> Épuisé</label>
                    <label className="adm-badge-in">Étiquette
                      <input value={o.badge ?? p.badge ?? ""} placeholder="ex : Promo" onChange={(e) => patch(p.id, { badge: e.target.value })} />
                    </label>
                  </div>
                  <div className="adm-prices">
                    {p.variants.map((v) => {
                      const cur = o.prices?.[v.label] ?? v.price;
                      return (
                        <label key={v.label}>
                          <span>{v.label}</span>
                          <div className="adm-price-in">
                            <input type="number" min={0} step={500} value={cur} onChange={(e) => setPrice(p.id, v.label, Number(e.target.value))} />
                            <em>FCFA</em>
                          </div>
                          <small>{formatPrice(cur)}</small>
                        </label>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <div className="adm-savebar">
        <span>{dirty ? "● Modifications non enregistrées" : "Tout est enregistré"}</span>
        {msg && <span className={msg.t === "ok" ? "adm-ok" : "adm-err"}>{msg.s}</span>}
        <button className="adm-btn" onClick={exportJson} title="Télécharger les réglages (data.json)">⬇ Exporter</button>
        <label className="adm-btn adm-file" title="Charger un data.json">⬆ Importer
          <input type="file" accept="application/json,.json" onChange={(e) => { importJson(e.target.files?.[0]); e.target.value = ""; }} hidden />
        </label>
        <button className="adm-btn primary" onClick={save} disabled={busy || !dirty}>{busy ? "Enregistrement…" : "Enregistrer"}</button>
      </div>
    </div>
  );
}