"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ROLES, type Role } from "@/lib/types";

type User = {
  id: string;
  email: string;
  name: string | null;
  role: Role;
  createdAt: Date;
  _count: { movements: number };
};

const ROLE_LABELS: Record<Role, string> = {
  ADMIN: "Administrateur",
  GERANT: "Gérant",
  EMPLOYE: "Employé",
};

export default function UsersManager({ users }: { users: User[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("EMPLOYE");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const refresh = () => router.refresh();

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Impossible de créer l'utilisateur.");
      setName("");
      setEmail("");
      setPassword("");
      setRole("EMPLOYE");
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible de créer l'utilisateur.");
    } finally {
      setSaving(false);
    }
  };

  const updateRole = async (id: string, role: Role) => {
    const res = await fetch(`/api/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      alert(data?.error || "Mise à jour impossible.");
      return;
    }
    refresh();
  };

  const resetPassword = async (id: string, label: string) => {
    const next = window.prompt(`Nouveau mot de passe pour ${label} (8 caractères minimum) :`);
    if (next === null) return;
    if (next.length < 8) {
      alert("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    const res = await fetch(`/api/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: next }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      alert(data?.error || "Mot de passe non modifié.");
      return;
    }
    alert("Mot de passe mis à jour.");
  };

  const remove = async (id: string, label: string) => {
    if (!confirm(`Supprimer le compte « ${label} » ?`)) return;
    const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      alert(data?.error || "Suppression impossible.");
      return;
    }
    refresh();
  };

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={create} className="bg-white border border-line rounded-[20px] p-6 shadow-[0_14px_40px_-28px_rgba(32,181,57,0.5)]">
        <h2 className="font-sora font-bold text-[1rem] mb-1">Ajouter un utilisateur</h2>
        <p className="text-[0.8rem] text-muted mb-4">
          Le compte peut immédiatement se connecter au back-office.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-[0.82rem] mb-2" htmlFor="u-name">Nom (facultatif)</label>
            <input id="u-name" className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jean D." />
          </div>
          <div>
            <label className="block text-[0.82rem] mb-2" htmlFor="u-email">Email *</label>
            <input id="u-email" type="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="employe@pcstore.bj" required />
          </div>
          <div>
            <label className="block text-[0.82rem] mb-2" htmlFor="u-password">Mot de passe *</label>
            <input id="u-password" type="password" className="field" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="8 caractères minimum" required />
          </div>
          <div>
            <label className="block text-[0.82rem] mb-2" htmlFor="u-role">Rôle *</label>
            <select id="u-role" className="field cursor-pointer" value={role} onChange={(e) => setRole(e.target.value as Role)}>
              {ROLES.map((r) => (
                <option key={r} value={r}>{ROLE_LABELS[r]}</option>
              ))}
            </select>
          </div>
        </div>
        {error && <div className="text-[0.8rem] font-medium text-red mt-3">{error}</div>}
        <button type="submit" className="btn-primary mt-4" disabled={saving}>
          {saving ? "Création..." : "Ajouter l'utilisateur"}
        </button>
      </form>

      <div className="bg-white border border-line rounded-[20px] overflow-hidden shadow-[0_14px_40px_-28px_rgba(32,181,57,0.5)]">
        <div className="px-6 py-4 border-b border-line">
          <h2 className="font-sora font-bold text-[1rem]">Utilisateurs</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse">
            <thead>
              <tr className="bg-surface-2">
                {["Utilisateur", "Rôle", "Mouvements", "Créé le", "Actions"].map((h) => (
                  <th key={h} className="text-left text-[0.7rem] font-semibold text-muted uppercase tracking-[0.5px] px-5 py-3 border-b border-line">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-line last:border-b-0">
                  <td className="px-5 py-4 text-[0.88rem]">
                    <div className="font-semibold">{u.name || "—"}</div>
                    <div className="text-[0.76rem] text-muted">{u.email}</div>
                  </td>
                  <td className="px-5 py-4">
                    <select
                      className="field !w-auto !text-[0.8rem] py-2 cursor-pointer"
                      value={u.role}
                      onChange={(e) => updateRole(u.id, e.target.value as Role)}
                      aria-label={`Rôle de ${u.email}`}
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-4 text-[0.82rem] text-muted">{u._count.movements}</td>
                  <td className="px-5 py-4 text-[0.8rem] text-muted">
                    {new Date(u.createdAt).toLocaleDateString("fr-FR")}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        className="bg-white border border-line rounded-full px-3 py-1.5 text-[0.75rem] font-medium text-muted hover:border-green hover:text-green transition-colors cursor-pointer"
                        onClick={() => resetPassword(u.id, u.email)}
                      >
                        Mot de passe
                      </button>
                      <button
                        className="bg-white border border-line rounded-full px-3 py-1.5 text-[0.75rem] font-medium text-muted hover:border-red hover:text-red transition-colors cursor-pointer"
                        onClick={() => remove(u.id, u.email)}
                      >
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}