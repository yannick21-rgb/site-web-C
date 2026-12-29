"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Product } from "@prisma/client";
import {
  categoryLabel,
  parseSpecsJson,
  splitImages,
} from "@/lib/format";
import {
  APPLIANCE_CATEGORIES,
  PC_CATEGORIES,
  type ProductSpec,
  type Universe,
} from "@/lib/types";

const MAX_IMAGES = 6;

const PC_SECTIONS: {
  title: string;
  fields: {
    name: "cpu" | "gpu" | "ram" | "storage" | "screen" | "connectivity" | "battery" | "weight";
    label: string;
    placeholder?: string;
  }[];
}[] = [
  {
    title: "Performance (PC)",
    fields: [
      { name: "cpu", label: "CPU", placeholder: "Intel Core i5-1335U / Ryzen 7 7735HS" },
      { name: "gpu", label: "GPU", placeholder: "Intel Iris Xe / NVIDIA RTX 4060 8 Go" },
      { name: "ram", label: "RAM", placeholder: "16 Go DDR5" },
      { name: "storage", label: "Stockage", placeholder: "512 Go SSD NVMe" },
    ],
  },
  {
    title: "Affichage & connectique (PC)",
    fields: [
      { name: "screen", label: "Écran", placeholder: '15.6" FHD IPS 144Hz' },
      { name: "connectivity", label: "Connectique", placeholder: "2x USB-C, 2x USB-A, HDMI, RJ45" },
      { name: "battery", label: "Batterie", placeholder: "70 Wh" },
      { name: "weight", label: "Poids", placeholder: "1.74 kg" },
    ],
  },
];

const DEFAULT_APPLIANCE_SPECS: ProductSpec[] = [
  { label: "Puissance / Capacité", value: "" },
  { label: "Technologie", value: "" },
  { label: "Classe énergétique", value: "" },
  { label: "Dimensions", value: "" },
];

export default function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const isEdit = !!product;

  const initialUniverse: Universe =
    product?.universe === "ELECTROMENAGER" ? "ELECTROMENAGER" : "INFORMATIQUE";

  const [universe, setUniverse] = useState<Universe>(initialUniverse);
  const [name, setName] = useState(product?.name ?? "");
  const [category, setCategory] = useState<string>(
    product?.category ?? (initialUniverse === "ELECTROMENAGER" ? "CLIMATISATION" : "BUREAUTIQUE"),
  );
  const [shortDescription, setShortDescription] = useState(product?.shortDescription ?? "");
  const [price, setPrice] = useState(
    product && product.discount && product.discount < 100
      ? String(Math.round(product.price / (1 - product.discount / 100)))
      : product
        ? String(product.price)
        : "",
  );
  const [promoPrice, setPromoPrice] = useState(product?.discount ? String(product.price) : "");
  const [stock, setStock] = useState(product ? String(product.stock) : "");
  const [stockMin, setStockMin] = useState(product ? String(product.stockMin) : "2");
  const [specs, setSpecs] = useState({
    cpu: product?.cpu ?? "",
    gpu: product?.gpu ?? "",
    ram: product?.ram ?? "",
    storage: product?.storage ?? "",
    screen: product?.screen ?? "",
    connectivity: product?.connectivity ?? "",
    battery: product?.battery ?? "",
    weight: product?.weight ?? "",
  });

  const existingCustomSpecs = parseSpecsJson(product?.specsJson);
  const [customSpecs, setCustomSpecs] = useState<ProductSpec[]>(
    existingCustomSpecs.length > 0 ? existingCustomSpecs : DEFAULT_APPLIANCE_SPECS,
  );

  const [images, setImages] = useState<string[]>(
    product && splitImages(product.images).length > 0 ? splitImages(product.images) : [""],
  );
  const [uploading, setUploading] = useState(false);
  const [uploadInfo, setUploadInfo] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const categoriesForUniverse =
    universe === "ELECTROMENAGER" ? APPLIANCE_CATEGORIES : PC_CATEGORIES;

  const handleUniverseChange = (next: Universe) => {
    setUniverse(next);
    const allowed = next === "ELECTROMENAGER" ? APPLIANCE_CATEGORIES : PC_CATEGORIES;
    if (!(allowed as string[]).includes(category)) {
      setCategory(allowed[0]!);
    }
  };

  const setSpec = (k: keyof typeof specs, v: string) => setSpecs((s) => ({ ...s, [k]: v }));

  const updateCustomSpec = (index: number, field: "label" | "value", value: string) => {
    setCustomSpecs((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    );
  };

  const addCustomSpec = () => {
    setCustomSpecs((prev) => [...prev, { label: "", value: "" }]);
  };

  const removeCustomSpec = (index: number) => {
    setCustomSpecs((prev) => (prev.length <= 1 ? [{ label: "", value: "" }] : prev.filter((_, i) => i !== index)));
  };

  const numPrice = parseFloat(price);
  const numPromo = parseFloat(promoPrice);
  const hasDiscount = numPrice > 0 && numPromo > 0 && numPromo < numPrice;
  const discountPercent = hasDiscount ? Math.round((1 - numPromo / numPrice) * 100) : 0;
  const savings = hasDiscount ? Math.round(numPrice - numPromo) : 0;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setError("");
    setUploadInfo("");
    setUploading(true);

    try {
      const currentFilled = images.filter((i) => i.trim().length > 0);
      const remainingSlots = Math.max(0, MAX_IMAGES - currentFilled.length);
      if (remainingSlots === 0) {
        setError(`Limite de ${MAX_IMAGES} photos atteinte.`);
        return;
      }

      const uploadedUrls: string[] = [];
      const toUpload = Array.from(files).slice(0, remainingSlots);

      for (const file of toUpload) {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) throw new Error(data?.error || "Échec du téléversement.");
        if (data?.url) uploadedUrls.push(data.url);
      }

      if (uploadedUrls.length > 0) {
        setImages([...currentFilled, ...uploadedUrls]);
        setUploadInfo(`${uploadedUrls.length} photo(s) téléversée(s).`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors du téléversement.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    const payload = {
      name: name.trim(),
      universe,
      category,
      shortDescription: shortDescription.trim(),
      price: Math.round(hasDiscount ? numPromo : numPrice),
      discount: Math.min(100, Math.max(0, discountPercent)),
      stock: Number(stock),
      stockMin: Number(stockMin),
      ...(universe === "INFORMATIQUE"
        ? { ...specs, specs: [] }
        : {
            cpu: "",
            gpu: "",
            ram: "",
            storage: "",
            screen: "",
            connectivity: "",
            battery: "",
            weight: "",
            specs: customSpecs,
          }),
      images: images.filter((i) => i.trim()),
    };
    try {
      const res = await fetch(isEdit ? `/api/produits/${product!.id}` : "/api/produits", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur d'enregistrement.");
      router.push("/admin/produits");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur d'enregistrement.");
      setSaving(false);
    }
  };

  const setImage = (i: number, v: string) =>
    setImages((prev) => prev.map((x, j) => (j === i ? v : x)));

  const addImageField = () => {
    setImages((prev) => (prev.length < MAX_IMAGES ? [...prev, ""] : prev));
  };

  const removeImageField = (i: number) => {
    setImages((prev) => (prev.length <= 1 ? [""] : prev.filter((_, j) => j !== i)));
  };

  return (
    <form onSubmit={submit} className="max-w-[780px]">
      <div className="bg-surface border border-line rounded-[20px] p-7 mb-4">
        <h2 className="text-[0.75rem] font-semibold text-violet-deep uppercase tracking-[1.5px] mb-4">
          Informations générales
        </h2>

        {/* CHOIX DE L'UNIVERS */}
        <div className="mb-5">
          <div className="block text-[0.85rem] mb-2">Rayon / Univers *</div>
          <div className="flex gap-2.5 flex-wrap">
            {(
              [
                ["INFORMATIQUE", "Informatique & PC"],
                ["ELECTROMENAGER", "Électroménager"],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => handleUniverseChange(val)}
                className={`rounded-full px-5 py-2 text-[0.84rem] font-semibold border transition-colors ${
                  universe === val
                    ? "bg-green text-white border-green"
                    : "bg-white text-ink border-line hover:border-green"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[0.85rem] mb-2" htmlFor="f-name">
              Nom (commencer par la marque) *
            </label>
            <input
              id="f-name"
              className="field"
              placeholder={
                universe === "ELECTROMENAGER"
                  ? "Ex. Hisense Climatiseur Split 1.5 CV"
                  : "Ex. Lenovo ThinkPad E14 Gen 5"
              }
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-[0.85rem] mb-2" htmlFor="f-cat">
              Catégorie *
            </label>
            <select
              id="f-cat"
              className="field cursor-pointer"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categoriesForUniverse.map((c) => (
                <option key={c} value={c}>
                  {categoryLabel(c)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[0.85rem] mb-2" htmlFor="f-price">
              Prix normal (FCFA) *
            </label>
            <input
              id="f-price"
              className="field mono"
              type="number"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-[0.85rem] mb-2" htmlFor="f-promo">
              Prix réduit (FCFA)
            </label>
            <div className="relative">
              <input
                id="f-promo"
                className="field mono pr-24"
                type="number"
                min="0"
                value={promoPrice}
                onChange={(e) => setPromoPrice(e.target.value)}
                placeholder="Aucune remise"
              />
              {hasDiscount && (
                <span className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none rounded-xl bg-[linear-gradient(135deg,#20b539,#b5209c)] px-3 py-1.5 font-sora font-extrabold text-[0.95rem] leading-none text-white">
                  -{discountPercent}%
                </span>
              )}
            </div>
            {hasDiscount ? (
              <p className="text-muted text-[0.75rem] mt-1">
                Remise : <span className="font-semibold text-violet-deep">-{discountPercent}%</span>{" "}
                · Économie de {savings.toLocaleString("fr-FR")} FCFA.
              </p>
            ) : (
              <p className="text-muted text-[0.75rem] mt-1">
                Laisser vide = aucune remise.
              </p>
            )}
          </div>
          <div>
            <label className="block text-[0.85rem] mb-2" htmlFor="f-stock">
              Quantité en stock *
            </label>
            <input
              id="f-stock"
              className="field mono"
              type="number"
              min="0"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-[0.85rem] mb-2" htmlFor="f-stockmin">
              Seuil d&apos;alerte *
            </label>
            <input
              id="f-stockmin"
              className="field mono"
              type="number"
              min="0"
              value={stockMin}
              onChange={(e) => setStockMin(e.target.value)}
              required
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[0.85rem] mb-2" htmlFor="f-desc">
              Description courte
            </label>
            <textarea
              id="f-desc"
              className="field min-h-[75px] resize-y"
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* SPECS SELON UNIVERS */}
      {universe === "INFORMATIQUE" ? (
        PC_SECTIONS.map((s) => (
          <div key={s.title} className="bg-surface border border-line rounded-[20px] p-7 mb-4">
            <h2 className="text-[0.75rem] font-semibold text-violet-deep uppercase tracking-[1.5px] mb-4">
              {s.title}
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {s.fields.map((f) => (
                <div key={f.name}>
                  <label className="block text-[0.85rem] mb-2" htmlFor={`f-${f.name}`}>
                    {f.label}
                  </label>
                  <input
                    id={`f-${f.name}`}
                    className="field"
                    placeholder={f.placeholder}
                    value={specs[f.name]}
                    onChange={(e) => setSpec(f.name, e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>
        ))
      ) : (
        <div className="bg-surface border border-line rounded-[20px] p-7 mb-4">
          <div className="flex items-center justify-between gap-3 mb-2">
            <h2 className="text-[0.75rem] font-semibold text-violet-deep uppercase tracking-[1.5px]">
              Caractéristiques électroménager
            </h2>
            <button
              type="button"
              onClick={addCustomSpec}
              className="text-[0.78rem] font-semibold text-green hover:underline"
            >
              + Ajouter une ligne
            </button>
          </div>
          <p className="text-muted text-[0.8rem] mb-4">
            Ex. Puissance (1.5 CV / 700 W), Capacité (260 L / 7 kg), Résolution (4K UHD), Classe
            énergétique (A+), Dimensions, Installation…
          </p>
          <div className="space-y-2.5">
            {customSpecs.map((row, idx) => (
              <div key={idx} className="grid sm:grid-cols-[1fr_1.4fr_auto] gap-2 items-center">
                <input
                  className="field"
                  placeholder="Caractéristique (ex. Capacité)"
                  value={row.label}
                  onChange={(e) => updateCustomSpec(idx, "label", e.target.value)}
                />
                <input
                  className="field"
                  placeholder="Valeur (ex. 260 Litres)"
                  value={row.value}
                  onChange={(e) => updateCustomSpec(idx, "value", e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => removeCustomSpec(idx)}
                  className="rounded-xl border border-line bg-white px-3 py-2.5 text-[0.78rem] text-muted hover:border-red hover:text-red transition-colors"
                >
                  Retirer
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PHOTOS + UPLOAD DIRECT */}
      <div className="bg-surface border border-line rounded-[20px] p-7 mb-4">
        <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
          <h2 className="text-[0.75rem] font-semibold text-violet-deep uppercase tracking-[1.5px]">
            Photos ({images.filter((i) => i.trim()).length}/{MAX_IMAGES})
          </h2>
          <div className="flex items-center gap-3">
            <label className="cursor-pointer rounded-full bg-green/10 text-green border border-green/25 px-4 py-1.5 text-[0.78rem] font-semibold hover:bg-green/15 transition-colors">
              {uploading ? "Téléversement…" : "Téléverser des photos"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                multiple
                disabled={uploading}
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            {images.length < MAX_IMAGES && (
              <button
                type="button"
                onClick={addImageField}
                className="text-[0.78rem] font-semibold text-violet-deep hover:underline"
              >
                + Coller une URL
              </button>
            )}
          </div>
        </div>
        <p className="text-muted text-[0.8rem] mb-4">
          Téléverse directement depuis ton téléphone ou ton PC (JPG, PNG, WebP · 5 Mo max) ou colle
          une URL. La première photo sert de couverture.
        </p>

        {uploadInfo && <p className="text-[0.8rem] font-medium text-green mb-3">{uploadInfo}</p>}

        {images.some((u) => u.trim()) && (
          <div className="flex flex-wrap gap-3 mb-4">
            {images
              .map((u, i) => ({ u: u.trim(), i }))
              .filter((x) => x.u)
              .map(({ u, i }) => (
                <div
                  key={`${u}-${i}`}
                  className="relative w-20 h-20 rounded-xl overflow-hidden border border-line bg-white"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={u} alt={`Aperçu ${i + 1}`} className="w-full h-full object-cover" />
                  {i === 0 && (
                    <span className="absolute bottom-1 left-1 rounded bg-navy/80 px-1.5 py-0.5 text-[0.6rem] font-semibold text-lime">
                      Une
                    </span>
                  )}
                </div>
              ))}
          </div>
        )}

        <div className="space-y-2.5">
          {images.map((img, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                className="field mono !text-[0.82rem] flex-1"
                placeholder={`URL photo ${i + 1} (ex. https://...)`}
                value={img}
                onChange={(e) => setImage(i, e.target.value)}
              />
              {(images.length > 1 || img.trim().length > 0) && (
                <button
                  type="button"
                  onClick={() => removeImageField(i)}
                  className="rounded-xl border border-line bg-white px-3 py-2.5 text-[0.78rem] text-muted hover:border-red hover:text-red transition-colors"
                  aria-label={`Supprimer la photo ${i + 1}`}
                >
                  Retirer
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {error && <div className="mono text-[0.78rem] text-red mb-4">{error}</div>}

      <div className="flex gap-3">
        <button type="submit" className="btn-primary" disabled={saving || uploading}>
          {saving
            ? "Enregistrement..."
            : isEdit
              ? "Enregistrer les modifications"
              : "Ajouter le produit"}
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => router.push("/admin/produits")}
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
