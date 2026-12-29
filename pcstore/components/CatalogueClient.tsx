"use client";

import { useMemo, useState } from "react";
import type { Product } from "@prisma/client";
import { brandOf, categoryLabel, parseSpecsJson } from "@/lib/format";
import { waLink } from "@/lib/site";
import {
  APPLIANCE_CATEGORIES,
  CATEGORIES,
  PC_CATEGORIES,
  type Category,
  type Universe,
} from "@/lib/types";
import ProductCard from "@/components/ProductCard";

type UniverseFilter = "all" | Universe;
type CatFilter = "all" | Category;
type Sort = "price-asc" | "price-desc" | "name" | "stock" | "newest";

const UNIVERSE_TABS: { value: UniverseFilter; label: string }[] = [
  { value: "all", label: "Tout le catalogue" },
  { value: "INFORMATIQUE", label: "Informatique & PC" },
  { value: "ELECTROMENAGER", label: "Électroménager" },
];

const PRICE_OPTIONS = [
  { value: "all", label: "Tout budget" },
  { value: "low", label: "< 300 000 F" },
  { value: "mid", label: "300 000 – 600 000 F" },
  { value: "high", label: "600 000 – 1 000 000 F" },
  { value: "top", label: "1 000 000+ F" },
];

const SORT_OPTIONS: { value: Sort; label: string }[] = [
  { value: "price-asc", label: "Prix : croissant" },
  { value: "price-desc", label: "Prix : décroissant" },
  { value: "newest", label: "Nouveautés" },
  { value: "name", label: "Nom A-Z" },
  { value: "stock", label: "Stock : croissant" },
];

const parseRam = (value: string) => {
  const match = value.match(/(\d+)\s*Go/i);
  return match ? Number(match[1]) : 0;
};

const parseStorage = (value: string) => {
  const match = value.match(/(\d+)\s*(To|Go)/i);
  if (!match) return 0;
  const amount = Number(match[1]);
  return match[2].toLowerCase() === "to" ? amount * 1024 : amount;
};

const ramLabel = (value: number) => `${value} Go`;
const storageLabel = (value: number) => (value >= 1024 ? `${value / 1024} To` : `${value} Go`);

export default function CatalogueClient({
  products,
  initialUniverse = "all",
  initialCat = "all",
  initialPrice = "all",
  usageLabel,
}: {
  products: Product[];
  initialUniverse?: UniverseFilter;
  initialCat?: string;
  initialPrice?: string;
  usageLabel?: string;
}) {
  const [universe, setUniverse] = useState<UniverseFilter>(initialUniverse);
  const [cat, setCat] = useState<CatFilter>(
    CATEGORIES.includes(initialCat as Category) ? (initialCat as CatFilter) : "all",
  );
  const [price, setPrice] = useState(initialPrice);
  const [query, setQuery] = useState("");
  const [stockOnly, setStockOnly] = useState(false);
  const [brand, setBrand] = useState("all");
  const [ram, setRam] = useState("all");
  const [ssd, setSsd] = useState("all");
  const [sort, setSort] = useState<Sort>("price-asc");

  const universeScoped = useMemo(
    () => (universe === "all" ? products : products.filter((p) => p.universe === universe)),
    [products, universe],
  );

  const visibleCategories: { value: CatFilter; label: string }[] = useMemo(() => {
    const list: Category[] =
      universe === "INFORMATIQUE"
        ? PC_CATEGORIES
        : universe === "ELECTROMENAGER"
          ? APPLIANCE_CATEGORIES
          : CATEGORIES;
    return [
      { value: "all", label: "Tout" },
      ...list.map((c) => ({ value: c, label: categoryLabel(c) })),
    ];
  }, [universe]);

  const showPcSpecsFilters = universe !== "ELECTROMENAGER";

  const brands = useMemo(
    () =>
      Array.from(new Set(universeScoped.map((p) => brandOf(p.name)).filter(Boolean))).sort((a, b) =>
        a.localeCompare(b, "fr"),
      ),
    [universeScoped],
  );

  const rams = useMemo(
    () =>
      Array.from(new Set(universeScoped.map((p) => parseRam(p.ram)).filter((v) => v > 0))).sort(
        (a, b) => a - b,
      ),
    [universeScoped],
  );

  const ssds = useMemo(
    () =>
      Array.from(
        new Set(universeScoped.map((p) => parseStorage(p.storage)).filter((v) => v > 0)),
      ).sort((a, b) => a - b),
    [universeScoped],
  );

  const selectUniverse = (next: UniverseFilter) => {
    setUniverse(next);
    setCat("all");
    setBrand("all");
    if (next === "ELECTROMENAGER") {
      setRam("all");
      setSsd("all");
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = products.filter((p) => {
      const customSpecsText = parseSpecsJson(p.specsJson)
        .map((s) => `${s.label} ${s.value}`)
        .join(" ");
      const haystack = `${p.name} ${categoryLabel(p.category)} ${p.cpu} ${p.ram} ${p.storage} ${p.screen} ${customSpecsText}`.toLowerCase();
      const okPrice =
        price === "all" ||
        (price === "low" && p.price < 300_000) ||
        (price === "mid" && p.price >= 300_000 && p.price <= 600_000) ||
        (price === "high" && p.price > 600_000 && p.price < 1_000_000) ||
        (price === "top" && p.price >= 1_000_000);
      return (
        (!q || haystack.includes(q)) &&
        (universe === "all" || p.universe === universe) &&
        (cat === "all" || p.category === cat) &&
        (brand === "all" || brandOf(p.name) === brand) &&
        (!showPcSpecsFilters || ram === "all" || String(parseRam(p.ram)) === ram) &&
        (!showPcSpecsFilters || ssd === "all" || String(parseStorage(p.storage)) === ssd) &&
        (!stockOnly || p.stock > 0) &&
        okPrice
      );
    });

    const sorted = [...rows];
    if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    else if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name, "fr"));
    else if (sort === "stock") sorted.sort((a, b) => a.stock - b.stock || a.price - b.price);
    else if (sort === "newest")
      sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    else sorted.sort((a, b) => a.price - b.price);
    return sorted;
  }, [products, universe, cat, price, brand, ram, ssd, stockOnly, query, sort, showPcSpecsFilters]);

  const reset = () => {
    setUniverse("all");
    setCat("all");
    setPrice("all");
    setQuery("");
    setStockOnly(false);
    setBrand("all");
    setRam("all");
    setSsd("all");
    setSort("price-asc");
  };

  return (
    <div className="min-h-screen">
      <div className="px-[6%] pt-14">
        <h1 className="font-sora font-extrabold uppercase text-[2rem] sm:text-[2.4rem] mb-[8px]">
          Le catalogue
        </h1>
        {usageLabel && cat === initialCat && (
          <span className="badge-pill bg-violet-deep/10 text-violet-deep mb-2">
            Sélection pour : {usageLabel}
          </span>
        )}
        <p className="text-muted text-[0.98rem] mb-[22px]">
          Ordinateurs portables neufs et appareils électroménagers disponibles à Cotonou, avec des
          caractéristiques réelles et des prix clairs en FCFA.
        </p>

        {/* SÉLECTEUR DE RAYON (UNIVERS) */}
        <div className="flex flex-wrap gap-2 mb-5">
          {UNIVERSE_TABS.map((tab) => {
            const count =
              tab.value === "all"
                ? products.length
                : products.filter((p) => p.universe === tab.value).length;
            const active = universe === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => selectUniverse(tab.value)}
                className={`rounded-full px-5 py-2.5 text-[0.86rem] font-semibold transition-all border ${
                  active
                    ? "bg-navy text-white border-navy shadow-[0_12px_26px_-14px_rgba(21,19,31,0.75)]"
                    : "bg-white text-ink border-line hover:border-violet-deep"
                }`}
              >
                {tab.label}
                <span className={`ml-2 text-[0.75rem] ${active ? "text-lime" : "text-muted"}`}>
                  ({count})
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-4">
          <input
            className="field !w-full"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              universe === "ELECTROMENAGER"
                ? "Rechercher clim, frigo, TV, Inverter…"
                : "Rechercher un modèle, un CPU, une clim…"
            }
            aria-label="Rechercher dans le catalogue"
          />
          <select
            className="field !w-full cursor-pointer"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            aria-label="Filtrer par marque"
          >
            <option value="all">Toutes les marques</option>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
          {showPcSpecsFilters && rams.length > 0 && (
            <select
              className="field !w-full cursor-pointer"
              value={ram}
              onChange={(e) => setRam(e.target.value)}
              aria-label="Filtrer par mémoire RAM"
            >
              <option value="all">Toutes les RAM (PC)</option>
              {rams.map((r) => (
                <option key={r} value={String(r)}>
                  {ramLabel(r)}
                </option>
              ))}
            </select>
          )}
          {showPcSpecsFilters && ssds.length > 0 && (
            <select
              className="field !w-full cursor-pointer"
              value={ssd}
              onChange={(e) => setSsd(e.target.value)}
              aria-label="Filtrer par stockage SSD"
            >
              <option value="all">Tous les stockages (PC)</option>
              {ssds.map((s) => (
                <option key={s} value={String(s)}>
                  {storageLabel(s)}
                </option>
              ))}
            </select>
          )}
          <select
            className="field !w-full cursor-pointer"
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            aria-label="Trier le catalogue"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2.5 text-[0.8rem] font-medium">
            <input
              type="checkbox"
              checked={stockOnly}
              onChange={(e) => setStockOnly(e.target.checked)}
              className="h-4 w-4 accent-[#20b539]"
            />
            En stock uniquement
          </label>
        </div>

        <div className="flex justify-between items-center flex-wrap gap-4">
          <div className="flex gap-2 flex-wrap">
            {visibleCategories.map((c) => (
              <button
                key={c.value}
                className={`chip ${cat === c.value ? "active" : ""}`}
                onClick={() => setCat(c.value)}
              >
                {c.label}
              </button>
            ))}
          </div>
          <select
            className="field !w-auto !text-[0.85rem] cursor-pointer"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            aria-label="Filtrer par prix"
          >
            {PRICE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="px-[6%] pt-7 text-[0.8rem] font-medium text-muted flex justify-between items-center gap-3 flex-wrap">
        <span>
          {filtered.length} {filtered.length > 1 ? "produits" : "produit"}
          {stockOnly ? " en stock" : ""}
        </span>
        <button
          className="text-violet-deep bg-none border-none text-[0.8rem] font-medium cursor-pointer hover:underline"
          onClick={reset}
        >
          Réinitialiser les filtres
        </button>
      </div>

      <div className="px-[6%] py-6 pb-[90px]">
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[26px]">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="font-sora font-bold text-violet-deep mb-3 uppercase tracking-wide">
              Aucun résultat
            </div>
            <p className="text-muted mb-6">
              Aucun produit ne correspond aux filtres sélectionnés.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button className="btn-primary" onClick={reset}>
                Réinitialiser les filtres
              </button>
              <a
                href={waLink(
                  "Bonjour, je cherche un produit (PC ou électroménager) à Cotonou sans trouver mon bonheur sur le catalogue. Pouvez-vous m'aider ?",
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                Demander un conseil sur WhatsApp
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
