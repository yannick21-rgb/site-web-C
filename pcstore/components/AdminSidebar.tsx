"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { SessionUser } from "@/lib/auth";
import type { Role } from "@/lib/types";
import { canManageProducts, canManageUsers } from "@/lib/permissions";

const NAV: { href: string; label: string; roles: Role[] }[] = [
  { href: "/admin", label: "Tableau de bord", roles: ["ADMIN", "GERANT", "EMPLOYE"] },
  { href: "/admin/produits", label: "Produits", roles: ["ADMIN", "GERANT"] },
  { href: "/admin/reservations", label: "Réservations", roles: ["ADMIN", "GERANT"] },
  { href: "/admin/devis", label: "Devis & Services", roles: ["ADMIN", "GERANT"] },
  { href: "/admin/stock", label: "Mouvements de stock", roles: ["ADMIN", "GERANT", "EMPLOYE"] },
  { href: "/admin/alertes", label: "Alertes stock", roles: ["ADMIN", "GERANT", "EMPLOYE"] },
  { href: "/admin/utilisateurs", label: "Utilisateurs", roles: ["ADMIN"] },
];

export default function AdminSidebar({ user }: { user: SessionUser }) {
  const pathname = usePathname();
  const router = useRouter();

  const links = NAV.filter((n) => n.roles.includes(user.role));
  const showProducts = canManageProducts(user.role);
  const showUsers = canManageUsers(user.role);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <aside className="bg-white border-r border-line p-[20px] flex flex-col gap-1 lg:min-h-screen">
      <div className="font-sora font-extrabold text-[1.1rem] px-[12px] mb-8">
        CAPIE GROUP{" "}
        <span className="text-muted text-[0.68rem] font-semibold uppercase tracking-[2px]">admin</span>
      </div>
      <nav className="flex lg:flex-col gap-1.5">
        {links.map((n) => {
          const active = pathname === n.href || (n.href !== "/admin" && pathname.startsWith(n.href));
          return (
            <Link
              key={n.href}
              href={n.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-[0.9rem] font-medium transition-colors ${
                active
                  ? "bg-green text-white shadow-[0_10px_24px_-12px_rgba(32,181,57,0.7)]"
                  : "text-muted hover:bg-surface-2 hover:text-ink"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${active ? "bg-lime" : "bg-[#cfe0d4]"}`}
              ></span>
              {n.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto pt-[18px] border-t border-line px-4 pb-3 text-[0.8rem] text-muted flex flex-col gap-3">
        {showProducts || showUsers ? (
          <div className="px-2">
            <div className="text-ink font-semibold">{user.name || user.email}</div>
            <div className="text-[0.72rem]">{user.role}</div>
          </div>
        ) : (
          <div className="px-2">
            <div className="text-ink font-semibold">{user.name || user.email}</div>
            <div className="text-[0.72rem]">{user.role}</div>
          </div>
        )}
        {user.email && <span className="break-all font-medium">{user.email}</span>}
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[0.8rem] font-medium text-muted hover:text-ink transition-colors"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5" />
            <path d="m12 19-7-7 7-7" />
          </svg>
          Retour au site
        </Link>
        <button
          className="text-left bg-none border-none text-[0.8rem] font-medium text-muted hover:text-red cursor-pointer"
          onClick={logout}
        >
          Se déconnecter
        </button>
      </div>
    </aside>
  );
}