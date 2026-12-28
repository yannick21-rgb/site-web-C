const STYLES: Record<string, string> = {
  ENTREE: "status-confirmed",
  SORTIE: "status-pending",
  AJUSTEMENT: "text-muted border border-line bg-surface-2",
};

const LABELS: Record<string, string> = {
  ENTREE: "Entrée",
  SORTIE: "Sortie",
  AJUSTEMENT: "Ajustement",
};

export default function MovementTypeBadge({ type }: { type: string }) {
  return (
    <span className={`badge-pill ${STYLES[type] ?? "text-muted border border-line bg-surface-2"}`}>
      {LABELS[type] ?? type}
    </span>
  );
}