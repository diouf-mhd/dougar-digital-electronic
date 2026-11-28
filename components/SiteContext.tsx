"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { PRODUCTS } from "@/data/products";
import { API } from "@/lib/api";
import { mergeProducts, mergeSite, type SiteConfig } from "@/lib/merge";
import type { Overrides, Product } from "@/lib/types";

interface Ctx {
  site: SiteConfig;
  products: Product[];
  overrides: Overrides;
  ready: boolean; // false tant que les prix enregistrés ne sont pas chargés
  reload: () => Promise<void>;
}
const SiteCtx = createContext<Ctx | null>(null);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [overrides, setOverrides] = useState<Overrides>({});
  const [ready, setReady] = useState(false);

  const reload = useCallback(async () => {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 4000);
      const r = await fetch(`${API}/data.php?t=${Date.now()}`, { cache: "no-store", signal: ctrl.signal });
      clearTimeout(t);
      if (r.ok) {
        const j = await r.json();
        if (j && typeof j === "object") setOverrides(j as Overrides);
      }
    } catch {
      /* pas de backend (ex: test en local) → valeurs par défaut */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const site = useMemo(() => mergeSite(overrides.site), [overrides]);
  const products = useMemo(() => mergeProducts(PRODUCTS, overrides), [overrides]);

  useEffect(() => {
    document.title = `${site.name} | ${site.tagline}`;
  }, [site.name, site.tagline]);

  const value = useMemo(() => ({ site, products, overrides, ready, reload }), [site, products, overrides, ready, reload]);
  return <SiteCtx.Provider value={value}>{children}</SiteCtx.Provider>;
}

export function useSite() {
  const v = useContext(SiteCtx);
  if (!v) throw new Error("useSite must be used inside SiteProvider");
  return v;
}
