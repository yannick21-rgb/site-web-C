import { NextResponse } from "next/server";
import { getSessionUser, type SessionUser } from "@/lib/auth";
import { ROLES, type Role } from "@/lib/types";

export async function requireApiUser(
  allowed: Role[] = ROLES,
): Promise<{ user: SessionUser | null; response: NextResponse | null }> {
  const user = await getSessionUser();

  if (!user) {
    return {
      user: null,
      response: NextResponse.json({ error: "Authentification requise." }, { status: 401 }),
    };
  }

  if (!allowed.includes(user.role)) {
    return {
      user: null,
      response: NextResponse.json({ error: "Droits insuffisants." }, { status: 403 }),
    };
  }

  return { user, response: null };
}