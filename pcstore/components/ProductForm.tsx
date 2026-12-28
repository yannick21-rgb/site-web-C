"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Product } from "@prisma/client";
import { splitImages } from "@/lib/format";

const CATEGORIES = [
  { value: "GAMING", label: "Gaming" },
  { value: "BUREAUTIQUE", label: "Bureautique" },
  { value: "CREATION", label: "Création" },
  { value: "DEVELOPPEMENT", label: "Développement" },
] as const;

const MAX_IMAGES = 6;

const SECTIONS: { title: string; fields: { name: "cpu" | "gpu" | "ram" | "storage" | "screen" | "connectivity" | "battery" | "weight"; label: string; placeholder?: string }[] }[] = [
  {
    title: "Performance",
    fields: [
      { name: "cpu", label: "CPU", placeholder: "Ryzen 7 7735H" },
      { name: "gpu", label: "GPU", placeholder: "RTX 4060" },
      { name: "ram", label: "RAM", placeholder: "16 Go DDR5" },
      { name: "storage", label: "Stockage", placeholder: "512 Go SSD" },
    ],
  },
  {
    title: "Affichage & connectique",
    fields: [
      { name: "screen", label: "Écran", placeholder: '15.6" QHD 165Hz' },
      { name: "connectivity", label: "Connectique", placeholder: "2x USB-C, 3x USB-A, HDMI" },
      { name: "battery", label: "Batterie", placeholder: "90Wh" },
      { name: "weight", label: "Poids", placeholder: "2.1 kg" },
    ],
  },
];

export default function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const isEdit = !!product;

  const [name, setName] = useState(product?.name ?? "");
  const [category, setCategory] = useState<string>(product?.category ?? "BUREAUTIQUE");
  const [shortDescription, setShortDescription] = useState(product?.shortDescription ?? "");
  const [price, setPrice] = useState(
    product && product.discount && product.discount < 100
      ? String(Math.round(product.price / (1 - product.discount / 100)))
      : product
        ? String(product.price)
        : ""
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
  const [images, setImages] = useState<string[]>(
    product && splitImages(product.images).length > 0 ? splitImages(product.images) : [""]
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const setSpec = (k: keyof typeof specs, v: string) => setSpecs((s) => ({ ...s, [k]: v }));

  const numPrice = parseFloat(price);
  const numPromo = parseFloat(promoPrice);
  const hasDiscount = numPrice > 0 && numPromo > 0 && numPromo < numPrice;
  const discountPercent = hasDiscount ? Math.round((1 - numPromo / numPrice) * 100) : 0;
  const savings = hasDiscount ? Math.round(numPrice - numPromo) : 0;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    const payload = {
      name: name.trim(),
      category,
      shortDescription: shortDescription.trim(),
      price: Math.round(hasDiscount ? numPromo : numPrice),
      discount: Math.min(100, Math.max(0, discountPercent)),
      stock: Number(stock),
      stockMin: Number(stockMin),
      ...specs,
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
    <form onSubmit={submit} className="max-w-[760px]">
      <div className="bg-surface border border-line rounded-[20px] p-7 mb-4">
        <h2 className="text-[0.75rem] font-semibold text-violet-deep uppercase tracking-[1.5px] mb-4">
          Informations générales
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[0.85rem] mb-2" htmlFor="f-name">Nom *</label>
            <input id="f-name" className="field" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div>
            <label className="block text-[0.85rem] mb-2" htmlFor="f-cat">Catégorie *</label>
            <select id="f-cat" className="field cursor-pointer" value={category} onChange={(e) => setCategory(e.target.value as typeof category)}>
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[0.85rem] mb-2" htmlFor="f-price">Prix normal (FCFA) *</label>
            <input id="f-price" className="field mono" type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} required />
          </div>
          <div>
            <label className="block text-[0.85rem] mb-2" htmlFor="f-promo">Prix réduit (FCFA)</label>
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
                <span className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none rounded-xl bg-[linear-gradient(135deg,#20b539,#b5209c)] px-3 py-1.5 font-sora font-extrabold text-[0.95rem] leading-none text-white shadow-[0_10px_20px_-6px_rgba(32,181,57,0.55)]">
                  -{discountPercent}%
                </span>
              )}
            </div>
            {hasDiscount ? (
              <p className="text-muted text-[0.75rem] mt-1">
                Remise appliquée automatiquement : <span className="font-semibold text-violet-deep">-{discountPercent}%</span> · Économie de{" "}
                {savings.toLocaleString("fr-FR")} FCFA pour le client.
              </p>
            ) : (
              <p className="text-muted text-[0.75rem] mt-1">
                Laisser vide = aucune remise. Le pourcentage est calculé automatiquement.
              </p>
            )}
          </div>
          <div>
            <label className="block text-[0.85rem] mb-2" htmlFor="f-stock">Quantité en stock *</label>
            <input id="f-stock" className="field mono" type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} required />
          </div>
          <div>
            <label className="block text-[0.85rem] mb-2" htmlFor="f-stockmin">Seuil d&apos;alerte *</label>
            <input id="f-stockmin" className="field mono" type="number" min="0" value={stockMin} onChange={(e) => setStockMin(e.target.value)} required />
            <p className="text-[0.72rem] text-muted mt-1">Alerte quand le stock est à ou sous ce seuil.</p>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[0.85rem] mb-2" htmlFor="f-desc">Description courte</label>
            <textarea id="f-desc" className="field min-h-[70px] resize-y" value={shortDescription} onChange={(e) => setShortDescription(e.target.value)}></textarea>
          </div>
        </div>
      </div>

      {SECTIONS.map((s) => (
        <div key={s.title} className="bg-surface border border-line rounded-[20px] p-7 mb-4">
          <h2 className="text-[0.75rem] font-semibold text-violet-deep uppercase tracking-[1.5px] mb-4">{s.title}</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {s.fields.map((f) => (
              <div key={f.name as string}>
                <label className="block text-[0.85rem] mb-2" htmlFor={`f-${f.name}`}>
                  {f.label}
                </label>
                <input
                  id={`f-${f.name}`}
                  className="field"
                  placeholder={f.placeholder}
                  value={specs[f.name as keyof typeof specs] as string}
                  onChange={(e) => setSpec(f.name as keyof typeof specs, e.target.value)}
                />
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="bg-surface border border-line rounded-[20px] p-7 mb-4">
        <div className="flex items-center justify-between gap-3 mb-2">
          <h2 className="text-[0.75rem] font-semibold text-violet-deep uppercase tracking-[1.5px]">Photos</h2>
          {images.length < MAX_IMAGES && (
            <button
              type="button"
              onClick={addImageField}
              className="text-[0.78rem] font-semibold text-green hover:underline"
            >
              + Ajouter une photo
            </button>
          )}
        </div>
        <p className="text-muted text-[0.8rem] mb-4">
          Colle les URL des photos réelles de la machine (jusqu&apos;à {MAX_IMAGES}, ex. Cloudinary ou fichiers dans <code className="mono">/images/...</code>). La première photo sert de couverture.
        </p>
        <div className="space-y-2.5">
          {images.map((img, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                className="field mono !text-[0.82rem] flex-1"
                placeholder={`URL photo ${i + 1} (ex. https://... ou /images/modele-1.jpg)`}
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
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? "Enregistrement..." : isEdit ? "Enregistrer les modifications" : "Ajouter le produit"}
        </button>
        <button type="button" className="btn-secondary" onClick={() => router.push("/admin/produits")}>
          Annuler
        </button>
      </div>
    </form>
  );
}
