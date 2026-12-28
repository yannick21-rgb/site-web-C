import { redirect } from "next/navigation";
import { getSessionUser, type SessionUser } from "@/lib/auth";
import type { Role } from "@/lib/types";

export async function requirePageUser(allowed: Role[]): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/admin/login");
  if (!allowed.includes(user.role)) redirect("/admin");
  return user;
}