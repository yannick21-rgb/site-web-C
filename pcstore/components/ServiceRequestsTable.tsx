"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ServiceRequest } from "@prisma/client";
import { SERVICE_STATUSES, type ServiceStatus } from "@/lib/types";
import { serviceStatusLabel, serviceTypeLabel } from "@/lib/format";
import { waLink } from "@/lib/site";

function statusClass(status: string): string {
  switch (status) {
    case "NOUVEAU":
      return "bg-violet-deep/10 text-violet-deep";
    case "EN_COURS":
    case "DEVIS_ENVOYE":
      return "bg-amber/15 text-amber";
    case "PLANIFIE":
    case "TERMINE":
      return "bg-green/10 text-green";
    default:
      return "bg-red/10 text-red";
  }
}

export default function ServiceRequestsTable({
  requests,
}: {
  requests: ServiceRequest[];
}) {
  const router = useRouter();
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>(() =>
    Object.fromEntries(requests.map((r) => [r.id, r.internalNote ?? ""])),
  );

  const visible =
    filterStatus === "all" ? requests : requests.filter((r) => r.status === filterStatus);

  const updateRow = async (id: string, payload: { status?: ServiceStatus; internalNote?: string }) => {
    setSavingId(id);
    try {
      const res = await fetch(`/api/devis/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        alert(data?.error || "Impossible de mettre à jour cette demande.");
        return;
      }
      router.refresh();
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-5">
        <button
          type="button"
          onClick={() => setFilterStatus("all")}
          className={`chip ${filterStatus === "all" ? "active" : ""}`}
        >
          Toutes ({requests.length})
        </button>
        {SERVICE_STATUSES.map((s) => {
          const count = requests.filter((r) => r.status === s).length;
          return (
            <button
              key={s}
              type="button"
              onClick={() => setFilterStatus(s)}
              className={`chip ${filterStatus === s ? "active" : ""}`}
            >
              {serviceStatusLabel(s)} ({count})
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <div className="bg-white border border-line rounded-[20px] p-10 text-center text-muted text-[0.9rem]">
          Aucune demande de devis dans cette catégorie.
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((req) => {
            const waReply = waLink(
              `Bonjour ${req.clientName}, suite à votre demande CAPIE GROUP (${serviceTypeLabel(req.serviceType)} — ${req.location}), nous revenons vers vous concernant votre devis.`,
            );
            return (
              <div
                key={req.id}
                className="bg-white border border-line rounded-[20px] p-6 shadow-[0_12px_34px_-26px_rgba(32,181,57,0.45)]"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className={`badge-pill ${statusClass(req.status)}`}>
                        {serviceStatusLabel(req.status)}
                      </span>
                      <span className="badge-pill bg-surface-2 text-ink border border-line">
                        {serviceTypeLabel(req.serviceType)}
                      </span>
                      {req.urgency === "URGENTE" && (
                        <span className="badge-pill bg-red/10 text-red">Urgent</span>
                      )}
                      <span className="text-[0.76rem] text-muted">
                        {new Date(req.createdAt).toLocaleString("fr-FR", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </span>
                    </div>
                    <div className="font-sora font-bold text-[1.05rem]">
                      {req.clientName} ·{" "}
                      <a
                        href={`tel:${req.clientPhone.replace(/\s/g, "")}`}
                        className="text-green hover:underline"
                      >
                        {req.clientPhone}
                      </a>
                    </div>
                    <div className="text-[0.82rem] text-muted mt-0.5">Lieu : {req.location}</div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <a
                      href={waReply}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-line bg-surface-2 px-4 py-2 text-[0.78rem] font-semibold text-green hover:border-green transition-colors"
                    >
                      Répondre WhatsApp
                    </a>
                    <select
                      className="field !w-auto !py-2 !text-[0.82rem] cursor-pointer"
                      value={req.status}
                      disabled={savingId === req.id}
                      onChange={(e) =>
                        updateRow(req.id, { status: e.target.value as ServiceStatus })
                      }
                      aria-label="Changer le statut de la demande"
                    >
                      {SERVICE_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {serviceStatusLabel(s)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <p className="text-[0.9rem] leading-[1.6] text-ink bg-surface-2/70 rounded-xl p-4 mb-4 whitespace-pre-line">
                  {req.description}
                </p>

                <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                  <input
                    className="field flex-1 !py-2 !text-[0.84rem]"
                    placeholder="Note interne (montant devis, date de passage, technicien assigné…)"
                    value={notes[req.id] ?? ""}
                    onChange={(e) => setNotes((prev) => ({ ...prev, [req.id]: e.target.value }))}
                  />
                  <button
                    type="button"
                    disabled={savingId === req.id}
                    onClick={() => updateRow(req.id, { internalNote: notes[req.id] ?? "" })}
                    className="rounded-full border border-line bg-white px-4 py-2 text-[0.8rem] font-semibold text-ink hover:border-green hover:text-green transition-colors"
                  >
                    {savingId === req.id ? "Enregistrement…" : "Enregistrer la note"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
