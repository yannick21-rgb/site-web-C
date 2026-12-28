"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type ProductOption = { id: string; name: string; price: number; stock: number };

export default function NewReservationForm({ products }: { products: ProductOption[] }) {
  const router = useRouter();
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [productId, setProductId] = useState("");
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!clientName.trim()) {
      setError("Le nom du client est obligatoire.");
      return;
    }
    if (!clientPhone.trim()) {
      setError("Le téléphone du client est obligatoire.");
      return;
    }
    if (!productId) {
      setError("Choisis un produit.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientName, clientPhone, productId, comment }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Impossible de créer la réservation.");

      setSuccess("Réservation créée. Notification envoyée à l'équipe (ADMIN + GERANT).");
      setClientName("");
      setClientPhone("");
      setComment("");
      setProductId("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible de créer la réservation.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="p-6 flex flex-col gap-4">
      <div>
        <h2 className="font-sora font-bold text-[1rem]">Nouvelle réservation</h2>
        <p className="text-[0.8rem] text-muted mt-1">
          Création rapide d&apos;une réservation (client ou équipe). La notification part par email à
          tous les ADMIN et GERANT.
        </p>
      </div>

      {error && <p className="text-[0.85rem] text-red-400">{error}</p>}
      {success && <p className="text-[0.85rem] text-green">{success}</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-[0.85rem] mb-2" htmlFor="r-name">Nom du client *</label>
          <input
            id="r-name"
            className="field"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Amina K."
            autoComplete="off"
            required
          />
        </div>

        <div>
          <label className="block text-[0.85rem] mb-2" htmlFor="r-phone">Téléphone *</label>
          <input
            id="r-phone"
            className="field"
            value={clientPhone}
            onChange={(e) => setClientPhone(e.target.value)}
            placeholder="0140000000"
            autoComplete="off"
            required
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-[0.85rem] mb-2" htmlFor="r-product">Produit *</label>
          <select
            id="r-product"
            className="field cursor-pointer"
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            required
          >
            <option value="">Choisir un produit…</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — {p.stock} en stock
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-[0.85rem] mb-2" htmlFor="r-comment">Commentaire (facultatif)</label>
          <input
            id="r-comment"
            className="field"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Modèle, couleur, remarque…"
            autoComplete="off"
          />
        </div>
      </div>

      <div>
        <button type="submit" className="btn-primary text-sm py-2.5 px-5" disabled={saving}>
          {saving ? "Création…" : "Créer la réservation"}
        </button>
      </div>
    </form>
  );
}