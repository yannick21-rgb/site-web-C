import { prisma } from "@/lib/db";
import UsersManager from "@/components/UsersManager";
import { requirePageUser } from "@/lib/require-page";
import type { Role } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  await requirePageUser(["ADMIN"]);

  const users = (await prisma.adminUser.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      _count: { select: { movements: true } },
    },
  })).map((u) => ({ ...u, role: u.role as Role }));

  return (
    <div>
      <div className="mb-[24px]">
        <h1 className="font-sora font-extrabold text-[1.5rem] uppercase tracking-tight">
          Utilisateurs
        </h1>
        <p className="text-muted text-[0.88rem] mt-1">
          Gérer les comptes et les rôles. Seuls les administrateurs peuvent accéder à cette page.
        </p>
      </div>
      <UsersManager users={users} />
    </div>
  );
}