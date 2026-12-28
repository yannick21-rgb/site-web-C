"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Product } from "@prisma/client";
import StockBadge from "@/components/StockBadge";
import { MOVEMENT_REASONS, MOVEMENT_REASON_LABELS } from "@/lib/types";

type MovementType = "ENTREE" | "SORTIE" | "AJUSTEMENT";

const TYPES: { value: MovementType; label: string; hint: string }[] = [
  { value: "ENTREE", label: "Entrée de stock", hint: "Réception / achat auprès du fournisseur." },
  { value: "SORTIE", label: "Sortie de stock", hint: "Vente, casse, retouche ou perte." },
  { value: "AJUSTEMENT", label: "Ajustement", hint: "Correction manuelle : quantité signée (+ ou −)." },
];

export default function NewMovementForm({ products }: { products: Product[] }) {
  const router = useRouter();
  const [productId, setProductId] = useState("");
  const [type, setType] = useState<MovementType>("ENTREE");
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");
  const [reason, setReason] = useState("AUTRE");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const selected = products.find((p) => p.id === productId);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!productId) {
      setError("Choisis un produit.");
      return;
    }
    const num = Number(quantity);
    if (!Number.isFinite(num) || num === 0) {
      setError("La quantité doit être un nombre différent de zéro.");
      return;
    }
    if (type !== "AJUSTEMENT" && num < 0) {
      setError("Pour une entrée ou une sortie, saisissez une quantité positive.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, type, quantity: num, note: note.trim(), reason }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Impossible d'enregistrer le mouvement.");
      setNote("");
      setQuantity("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible d'enregistrer le mouvement.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="p-6">
      <h2 className="font-sora font-bold text-[1rem] mb-1">Nouveau mouvement</h2>
      <p className="text-[0.8rem] text-muted mb-5">
        Chaque mouvement met à jour le stock et écrit une ligne d&apos;historique.
      </p>

      <div className="flex flex-col gap-4">
        <div>
          <label className="block text-[0.85rem] mb-2" htmlFor="m-product">Produit *</label>
          <select
            id="m-product"
            className="field cursor-pointer"
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            required
          >
            <option value="">Sélectionner un produit</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — {p.stock} en stock (seuil {p.stockMin})
              </option>
            ))}
          </select>
        </div>

        {selected && (
          <div className="rounded-2xl border border-line bg-surface-2 px-4 py-3 flex items-center justify-between gap-3">
            <span className="text-[0.8rem] text-muted">Stock actuel</span>
            <StockBadge stock={selected.stock} stockMin={selected.stockMin} />
          </div>
        )}

        <div>
          <label className="block text-[0.85rem] mb-2">Type *</label>
          <div className="grid gap-2">
            {TYPES.map((t) => (
              <label
                key={t.value}
                className={`flex items-start gap-3 rounded-2xl border px-4 py-3 cursor-pointer text-[0.84rem] transition-colors ${
                  type === t.value
                    ? "border-green bg-[#eef8ef]"
                    : "border-line bg-white hover:border-green/60"
                }`}
              >
                <input
                  type="radio"
                  name="movement-type"
                  value={t.value}
                  checked={type === t.value}
                  onChange={() => setType(t.value)}
                  className="mt-1 accent-[#20b539]"
                />
                <span>
                  <span className="font-semibold block">{t.label}</span>
                  <span className="text-[0.75rem] text-muted">{t.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[0.85rem] mb-2" htmlFor="m-reason">Motif *</label>
          <select
            id="m-reason"
            className="field cursor-pointer"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          >
            {MOVEMENT_REASONS.map((r) => (
              <option key={r} value={r}>
                {MOVEMENT_REASON_LABELS[r]}
              </option>
            ))}
          </select>
          <p className="text-[0.72rem] text-muted mt-1">
            Pourquoi ce mouvement : ça alimente ton suivi et tes exports.
          </p>
        </div>

        <div>
          <label className="block text-[0.85rem] mb-2" htmlFor="m-quantity">
            Quantité *
          </label>
          <input
            id="m-quantity"
            className="field mono"
            type="number"
            step="any"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder={type === "AJUSTEMENT" ? "Ex. : -2 ou +5" : "Ex. : 3"}
            required
          />
          <p className="text-[0.72rem] text-muted mt-1">
            {type === "AJUSTEMENT"
              ? "Signé : + pour augmenter, − pour réduire."
              : "Saisissez une quantité positive."}
          </p>
        </div>

        <div>
          <label className="block text-[0.85rem] mb-2" htmlFor="m-note">Note (facultatif)</label>
          <input
            id="m-note"
            className="field"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Fournisseur, motif, client…"
          />
        </div>

        {error && <div className="text-[0.8rem] font-medium text-red">{error}</div>}

        <button type="submit" className="btn-primary justify-center" disabled={saving}>
          {saving ? "Enregistrement..." : "Enregistrer le mouvement"}
        </button>
      </div>
    </form>
  );
}