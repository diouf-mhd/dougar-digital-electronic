"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { PRODUCTS } from "@/data/products";
import { loadOverrides } from "@/lib/backend";
import { CATEGORIES } from "@/data/products";
import { mergeAll, mergeCategories, mergeSite, type SiteConfig } from "@/lib/merge";
import type { Overrides, Product } from "@/lib/types";

interface Ctx {
  site: SiteConfig;
  products: Product[];
  categories: { id: string; label: string; icon: string }[];
  overrides: Overrides;
  ready: boolean; // false tant que les prix enregistrés ne sont pas chargés
  reload: () => Promise<void>;
}
const SiteCtx = createContext<Ctx | null>(null);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [overrides, setOverrides] = useState<Overrides>({});
  const [ready, setReady] = useState(false);


  const reload = useCallback(async () => {
    const { data } = await loadOverrides();
    setOverrides(data);
    setReady(true);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const site = useMemo(() => mergeSite(overrides.site), [overrides]);
  const products = useMemo(() => mergeAll(PRODUCTS, overrides), [overrides]);

  const categories = useMemo(() => mergeCategories(CATEGORIES as { id: string; label: string; icon: string }[], overrides), [overrides]);

  useEffect(() => {
    document.title = `${site.name} | ${site.tagline}`;
  }, [site.name, site.tagline]);

  const value = useMemo(() => ({ site, products, categories, overrides, ready, reload }), [site, products, categories, overrides, ready, reload]);
  return (
    <SiteCtx.Provider value={value}>
      {children}
    </SiteCtx.Provider>
  );
}

export function useSite() {
  const v = useContext(SiteCtx);
  if (!v) throw new Error("useSite must be used inside SiteProvider");
  return v;
}