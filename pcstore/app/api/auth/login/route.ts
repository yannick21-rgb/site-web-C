import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { createSession, setSessionCookie } from "@/lib/auth";
import { checkRateLimit, getClientIp, resetRateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  let body: { email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps de requête invalide." }, { status: 400 });
  }

  const { email, password } = body;
  if (!email || !password) {
    return NextResponse.json({ error: "Email et mot de passe obligatoires." }, { status: 400 });
  }

  const ip = getClientIp(request);
  const loginEmail = email.toLowerCase().trim();
  const rlKey = `login:${ip}:${loginEmail}`;
  const rl = checkRateLimit({
    key: rlKey,
    limit: 8,
    windowMs: 15 * 60 * 1000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop de tentatives de connexion. Réessaie dans quelques minutes." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } },
    );
  }

  const admin = await prisma.adminUser.findUnique({ where: { email: loginEmail } });
  const valid = admin ? await bcrypt.compare(password, admin.passwordHash) : false;

  if (!valid) {
    return NextResponse.json({ error: "Identifiants incorrects." }, { status: 401 });
  }

  resetRateLimit(rlKey);
  const token = await createSession(admin!.email);
  setSessionCookie(token);

  return NextResponse.json({ ok: true });
}
