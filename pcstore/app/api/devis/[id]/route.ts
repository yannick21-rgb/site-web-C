import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiUser } from "@/lib/api-auth";
import { SERVICE_STATUSES, type ServiceStatus } from "@/lib/types";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } },
) {
  const { response } = await requireApiUser(["ADMIN", "GERANT"]);
  if (response) return response;

  let body: { status?: string; internalNote?: string | null };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps de requête invalide." }, { status: 400 });
  }

  const existing = await prisma.serviceRequest.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json({ error: "Demande introuvable." }, { status: 404 });
  }

  const data: { status?: string; internalNote?: string | null } = {};
  if (body.status !== undefined) {
    if (!SERVICE_STATUSES.includes(body.status as ServiceStatus)) {
      return NextResponse.json({ error: "Statut invalide." }, { status: 400 });
    }
    data.status = body.status;
  }
  if (body.internalNote !== undefined) {
    if (body.internalNote !== null && typeof body.internalNote !== "string") {
      return NextResponse.json({ error: "Note interne invalide." }, { status: 400 });
    }
    data.internalNote = body.internalNote ? body.internalNote.trim().slice(0, 1000) : null;
  }

  const updated = await prisma.serviceRequest.update({
    where: { id: params.id },
    data,
  });

  return NextResponse.json(updated);
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } },
) {
  const { response } = await requireApiUser(["ADMIN"]);
  if (response) return response;

  const existing = await prisma.serviceRequest.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json({ error: "Demande introuvable." }, { status: 404 });
  }

  await prisma.serviceRequest.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
