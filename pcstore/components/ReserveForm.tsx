"use client";

import { useState } from "react";
import { formatPrice } from "@/lib/format";
import { waLink } from "@/lib/site";

type Props = {
  product: { id: string; name: string; price: number; stock: number };
};

export default function ReserveForm({ product }: Props) {
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [comment, setComment] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  if (product.stock <= 0) {
    const outOfStockMsg = `Bonjour, « ${product.name} » (${formatPrice(product.price)} FCFA) est actuellement en rupture. Pouvez-vous me prévenir dès qu'il sera de retour ou me proposer un modèle équivalent ?`;
    return (
      <div className="flex w-full flex-col gap-3 lg:w-[360px]">
        <p className="font-sora font-bold text-[0.95rem]">Momentanément en rupture</p>
        <p className="text-[0.82rem] text-muted leading-[1.55]">
          Cette machine n&apos;est plus en stock pour le moment. Écris-nous sur WhatsApp :
          on t&apos;indique le délai de réapprovisionnement ou un modèle équivalent disponible.
        </p>
        <a
          href={waLink(outOfStockMsg)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary w-full text-center"
        >
          Demander la disponibilité sur WhatsApp
        </a>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!clientName.trim()) {
      setError("Le nom est obligatoire.");
      return;
    }
    if (!/^[0-9+\s.-]{6,}$/.test(clientPhone)) {
      setError("Numéro de téléphone invalide.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName,
          clientPhone,
          productId: product.id,
          comment,
          website,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Impossible de créer la réservation.");
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur réseau. Réessaie.");
    } finally {
      setSaving(false);
    }
  };

  if (success) {
    const message = `Bonjour, j'ai réservé « ${product.name} » (${formatPrice(product.price)} FCFA). Mon nom : ${clientName}. Mon téléphone : ${clientPhone}.`;
    return (
      <div className="flex w-full flex-col gap-3 lg:w-[360px]">
        <p className="font-sora font-bold text-[0.95rem]">Réservation enregistrée.</p>
        <p className="text-[0.8rem] text-muted leading-[1.55]">
          On te contacte au {clientPhone} pour confirmer la disponibilité et le retrait
          à Cotonou. Le paiement se fait en boutique.
        </p>
        <a
          href={waLink(message)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary w-full text-center"
        >
          Poursuivre sur WhatsApp
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-3 lg:w-[360px]">
      <input
        className="field"
        value={clientName}
        onChange={(e) => setClientName(e.target.value)}
        placeholder="Nom complet"
        autoComplete="name"
        maxLength={120}
        required
      />
      <input
        className="field"
        value={clientPhone}
        onChange={(e) => setClientPhone(e.target.value)}
        placeholder="Téléphone"
        type="tel"
        autoComplete="tel"
        maxLength={30}
        required
      />
      <input
        className="field"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Commentaire (facultatif)"
        maxLength={500}
      />
      {/* Champ piège anti-spam (invisible pour les humains) */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="reserve-website">Site web</label>
        <input
          id="reserve-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>
      {error && <p className="text-[0.8rem] text-red-600">{error}</p>}
      <button type="submit" className="btn-primary w-full" disabled={saving}>
        {saving ? "Envoi…" : "Réserver cette machine"}
      </button>
      <p className="text-[0.72rem] leading-[1.5] text-muted">
        On te rappelle pour confirmer la disponibilité. Le stock est débité uniquement
        après confirmation avec notre équipe, et le paiement se fait en boutique.
      </p>
    </form>
  );
}