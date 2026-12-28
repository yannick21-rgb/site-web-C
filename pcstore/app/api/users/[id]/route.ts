import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiUser } from "@/lib/api-auth";
import { ROLES, type Role } from "@/lib/types";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const { response } = await requireApiUser(["ADMIN"]);
  if (response) return response;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps de requête invalide." }, { status: 400 });
  }

  const target = await prisma.adminUser.findUnique({ where: { id: params.id } });
  if (!target) {
    return NextResponse.json({ error: "Utilisateur introuvable." }, { status: 404 });
  }

  const data: { name?: string | null; role?: string; passwordHash?: string } = {};

  if (body.name !== undefined) {
    if (body.name === null) {
      data.name = null;
    } else if (typeof body.name === "string" && body.name.trim()) {
      data.name = body.name.trim();
    } else {
      return NextResponse.json({ error: "Nom invalide." }, { status: 400 });
    }
  }

  if (body.role !== undefined) {
    if (typeof body.role !== "string" || !ROLES.includes(body.role as Role)) {
      return NextResponse.json({ error: "Rôle invalide." }, { status: 400 });
    }
    data.role = body.role;
  }

  if (body.password !== undefined) {
    if (typeof body.password !== "string" || body.password.length < 8) {
      return NextResponse.json({ error: "Le mot de passe doit contenir au moins 8 caractères." }, { status: 400 });
    }
    data.passwordHash = await bcrypt.hash(body.password, 10);
  }

  const user = await prisma.adminUser.update({
    where: { id: params.id },
    data,
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });

  return NextResponse.json(user);
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const { user, response } = await requireApiUser(["ADMIN"]);
  if (response) return response;

  const target = await prisma.adminUser.findUnique({ where: { id: params.id } });
  if (!target) {
    return NextResponse.json({ error: "Utilisateur introuvable." }, { status: 404 });
  }

  if (target.id === user!.id) {
    return NextResponse.json({ error: "Vous ne pouvez pas supprimer votre propre compte." }, { status: 400 });
  }

  if (target.role === "ADMIN") {
    const admins = await prisma.adminUser.count({ where: { role: "ADMIN" } });
    if (admins <= 1) {
      return NextResponse.json({ error: "Impossible de supprimer le dernier administrateur." }, { status: 400 });
    }
  }

  await prisma.adminUser.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}