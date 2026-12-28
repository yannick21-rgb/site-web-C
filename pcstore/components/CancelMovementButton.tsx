"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** Annule un mouvement : le mouvement inverse est ajouté, l'original reste. */
export default function CancelMovementButton({
  movementId,
  disabled,
}: {
  movementId: string;
  disabled?: boolean;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const cancel = async () => {
    if (!confirm("Annuler ce mouvement ? Un mouvement inverse sera ajouté à l'historique, l'original restera enregistré.")) {
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/stock/${movementId}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Annulation impossible.");
      router.refresh();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Annulation impossible.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <button
      type="button"
      onClick={cancel}
      disabled={disabled || saving}
      className="text-[0.78rem] font-medium text-amber hover:text-amber-600 disabled:opacity-40 disabled:cursor-not-allowed"
      title={disabled ? "Ce mouvement ne peut pas être annulé" : "Annuler ce mouvement"}
    >
      {saving ? "Annulation..." : "Annuler"}
    </button>
  );
}