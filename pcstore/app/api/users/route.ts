import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiUser } from "@/lib/api-auth";
import { ROLES, type Role } from "@/lib/types";
import { notifyAccountCreatedByAdmin, notifyAccountCreatedToUser } from "@/lib/mail";

export async function GET() {
  const { response } = await requireApiUser(["ADMIN"]);
  if (response) return response;

  const users = await prisma.adminUser.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      _count: { select: { movements: true } },
    },
  });

  return NextResponse.json(users);
}

export async function POST(request: Request) {
  const { user: sessionUser, response } = await requireApiUser(["ADMIN"]);
  if (response) return response;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps de requête invalide." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.toLowerCase().trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const name = typeof body.name === "string" && body.name.trim() ? body.name.trim() : null;
  const role = typeof body.role === "string" && ROLES.includes(body.role as Role) ? (body.role as Role) : "EMPLOYE";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Email invalide." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Le mot de passe doit contenir au moins 8 caractères." }, { status: 400 });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const created = await prisma.adminUser.create({
      data: { email, passwordHash, name, role },
      select: { id: true, email: true, name: true, role: true, createdAt: true },
    });

    const [toNewUser, toCreator] = await Promise.all([
      notifyAccountCreatedToUser({ email, name, role, temporaryPassword: password }),
      notifyAccountCreatedByAdmin({ email, name, role, createdBy: sessionUser!.email }),
    ]);

    return NextResponse.json(
      { user: created, notifications: { toNewUser, toCreator } },
      { status: 201 },
    );
  } catch {
    return NextResponse.json({ error: "Un compte avec cet email existe déjà." }, { status: 400 });
  }
}