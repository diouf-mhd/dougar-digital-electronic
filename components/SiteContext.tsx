"use client";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { PRODUCTS } from "@/data/products";
import { clearTest, loadOverrides } from "@/lib/backend";
import { CATEGORIES } from "@/data/products";
import { mergeAll, mergeCategories, mergeSite, type SiteConfig } from "@/lib/merge";
import type { Overrides, Product } from "@/lib/types";

interface Ctx {
  site: SiteConfig;
  products: Product[];
  categories: { id: string; label: string; icon: string }[];
  overrides: Overrides;
  ready: boolean; // false tant que les prix enregistrés ne sont pas chargés
  testMode: boolean; // réglages du mode test actifs (serveur sans PHP)
  reload: () => Promise<void>;
}
const SiteCtx = createContext<Ctx | null>(null);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [overrides, setOverrides] = useState<Overrides>({});
  const [ready, setReady] = useState(false);

  const [testMode, setTestMode] = useState(false);
  const pathname = usePathname();

  const reload = useCallback(async () => {
    const { data, test } = await loadOverrides();
    setOverrides(data);
    setTestMode(test);
    setReady(true);
  }, []);

  const resetTest = useCallback(async () => {
    clearTest();
    await reload();
  }, [reload]);

  useEffect(() => {
    reload();
  }, [reload]);

  const site = useMemo(() => mergeSite(overrides.site), [overrides]);
  const products = useMemo(() => mergeAll(PRODUCTS, overrides), [overrides]);

  const categories = useMemo(() => mergeCategories(CATEGORIES as { id: string; label: string; icon: string }[], overrides), [overrides]);

  useEffect(() => {
    document.title = `${site.name} | ${site.tagline}`;
  }, [site.name, site.tagline]);

  const value = useMemo(() => ({ site, products, categories, overrides, ready, testMode, reload }), [site, products, categories, overrides, ready, testMode, reload]);
  return (
    <SiteCtx.Provider value={value}>
      {children}
      {testMode && !pathname?.startsWith("/admin") && (
        <div className="test-chip" role="status">
          <span>🧪 Mode test : vos modifications ne sont visibles que sur cet appareil</span>
          <button onClick={resetTest}>Réinitialiser</button>
        </div>
      )}
    </SiteCtx.Provider>
  );
}

export function useSite() {
  const v = useContext(SiteCtx);
  if (!v) throw new Error("useSite must be used inside SiteProvider");
  return v;
}