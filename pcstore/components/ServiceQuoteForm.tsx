"use client";

import { useState } from "react";
import { SERVICE_TYPES, type ServiceType } from "@/lib/types";
import { serviceTypeLabel } from "@/lib/format";
import { waLink } from "@/lib/site";

export default function ServiceQuoteForm({
  initialType = "FROID_CLIM",
}: {
  initialType?: ServiceType;
}) {
  const [serviceType, setServiceType] = useState<ServiceType>(
    SERVICE_TYPES.includes(initialType) ? initialType : "FROID_CLIM",
  );
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [location, setLocation] = useState("");
  const [urgency, setUrgency] = useState<"NORMALE" | "URGENTE">("NORMALE");
  const [description, setDescription] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!clientName.trim()) {
      setError("Le nom complet est obligatoire.");
      return;
    }
    if (!/^[0-9+\s.-]{6,30}$/.test(clientPhone.trim())) {
      setError("Numéro de téléphone invalide.");
      return;
    }
    if (!location.trim()) {
      setError("Indique ton quartier ou ta ville.");
      return;
    }
    if (description.trim().length < 10) {
      setError("Décris brièvement ton besoin (au moins 10 caractères).");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/devis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceType,
          clientName,
          clientPhone,
          location,
          urgency,
          description,
          website,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Impossible d'envoyer la demande.");
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur réseau. Réessaie.");
    } finally {
      setSaving(false);
    }
  };

  if (success) {
    const waMsg = `Bonjour CAPIE GROUP, je viens d'envoyer une demande de devis (${serviceTypeLabel(serviceType)}) pour ${location}. Nom : ${clientName}, Tél : ${clientPhone}.`;
    return (
      <div className="space-y-4">
        <span className="badge-pill bg-green/10 text-green">Demande enregistrée</span>
        <h3 className="font-sora font-bold text-[1.2rem]">
          Merci {clientName}, ta demande de devis est bien reçue.
        </h3>
        <p className="text-muted text-[0.9rem] leading-[1.65]">
          Un technicien CAPIE GROUP te rappelle au <strong className="text-ink">{clientPhone}</strong>{" "}
          pour préciser le besoin et établir un devis clair avant toute intervention.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <a
            href={waLink(waMsg)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            Suivre sur WhatsApp
          </a>
          <button
            type="button"
            onClick={() => {
              setSuccess(false);
              setDescription("");
            }}
            className="btn-secondary"
          >
            Envoyer une autre demande
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid sm:grid-cols-2 gap-4">
      <div>
        <label className="block text-[0.82rem] font-medium mb-1.5" htmlFor="svc-type">
          Type de service *
        </label>
        <select
          id="svc-type"
          className="field cursor-pointer"
          value={serviceType}
          onChange={(e) => setServiceType(e.target.value as ServiceType)}
        >
          {SERVICE_TYPES.map((t) => (
            <option key={t} value={t}>
              {serviceTypeLabel(t)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-[0.82rem] font-medium mb-1.5" htmlFor="svc-urgency">
          Délai souhaité
        </label>
        <select
          id="svc-urgency"
          className="field cursor-pointer"
          value={urgency}
          onChange={(e) => setUrgency(e.target.value as "NORMALE" | "URGENTE")}
        >
          <option value="NORMALE">Normal (planification standard)</option>
          <option value="URGENTE">Urgent (dépannage rapide)</option>
        </select>
      </div>

      <div>
        <label className="block text-[0.82rem] font-medium mb-1.5" htmlFor="svc-name">
          Nom complet *
        </label>
        <input
          id="svc-name"
          className="field"
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
          placeholder="Ex. Jean-Paul K."
          autoComplete="name"
          maxLength={120}
          required
        />
      </div>

      <div>
        <label className="block text-[0.82rem] font-medium mb-1.5" htmlFor="svc-phone">
          Téléphone / WhatsApp *
        </label>
        <input
          id="svc-phone"
          className="field"
          type="tel"
          value={clientPhone}
          onChange={(e) => setClientPhone(e.target.value)}
          placeholder="Ex. +229 01 60 00 00 00"
          autoComplete="tel"
          maxLength={30}
          required
        />
      </div>

      <div className="sm:col-span-2">
        <label className="block text-[0.82rem] font-medium mb-1.5" htmlFor="svc-loc">
          Quartier / Ville *
        </label>
        <input
          id="svc-loc"
          className="field"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Ex. Fidjrossè, Akpakpa, Calavi, Porto-Novo…"
          maxLength={160}
          required
        />
      </div>

      <div className="sm:col-span-2">
        <label className="block text-[0.82rem] font-medium mb-1.5" htmlFor="svc-desc">
          Décris ton besoin *
        </label>
        <textarea
          id="svc-desc"
          className="field min-h-[110px] resize-y"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Ex. Installation de 2 climatiseurs split 1.5 CV, entretien clim qui ne refroidit plus, câblage électrique appartement, maintenance de 4 PC…"
          maxLength={1500}
          required
        />
      </div>

      {/* Honeypot anti-spam */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="svc-website">Site web</label>
        <input
          id="svc-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {error && <p className="sm:col-span-2 text-[0.84rem] text-red-600">{error}</p>}

      <div className="sm:col-span-2 flex flex-wrap items-center gap-3 pt-1">
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? "Envoi en cours…" : "Envoyer ma demande de devis"}
        </button>
        <span className="text-[0.76rem] text-muted">
          Devis gratuit et sans engagement · Réponse rapide à Cotonou.
        </span>
      </div>
    </form>
  );
}
