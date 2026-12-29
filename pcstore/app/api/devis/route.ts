import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiUser } from "@/lib/api-auth";
import { getSessionUser } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { notifyNewServiceRequest } from "@/lib/mail";
import {
  SERVICE_TYPES,
  SERVICE_URGENCIES,
  type ServiceType,
  type ServiceUrgency,
} from "@/lib/types";

export async function GET() {
  const { response } = await requireApiUser(["ADMIN", "GERANT"]);
  if (response) return response;

  const items = await prisma.serviceRequest.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return NextResponse.json(items);
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps de requête invalide." }, { status: 400 });
  }

  // Honeypot anti-spam
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json(
      { request: { id: "ignored", status: "NOUVEAU" }, notification: { ok: true, mode: "skipped" } },
      { status: 201 },
    );
  }

  const staffUser = await getSessionUser().catch(() => null);
  if (!staffUser) {
    const ip = getClientIp(request);
    const rl = checkRateLimit({
      key: `devis:${ip}`,
      limit: 5,
      windowMs: 10 * 60 * 1000,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Trop de demandes en peu de temps. Réessaie dans quelques minutes ou écris-nous sur WhatsApp." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } },
      );
    }
  }

  const serviceType = typeof body.serviceType === "string" ? body.serviceType : "";
  const clientName = typeof body.clientName === "string" ? body.clientName.trim() : "";
  const clientPhone = typeof body.clientPhone === "string" ? body.clientPhone.trim() : "";
  const location = typeof body.location === "string" ? body.location.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const urgencyRaw = typeof body.urgency === "string" ? body.urgency : "NORMALE";
  const urgency: ServiceUrgency = SERVICE_URGENCIES.includes(urgencyRaw as ServiceUrgency)
    ? (urgencyRaw as ServiceUrgency)
    : "NORMALE";

  if (!SERVICE_TYPES.includes(serviceType as ServiceType)) {
    return NextResponse.json({ error: "Type de service invalide." }, { status: 400 });
  }
  if (!clientName || clientName.length > 120) {
    return NextResponse.json({ error: "Le nom complet est requis (120 caractères max)." }, { status: 400 });
  }
  if (!/^[0-9+.\s-]{6,30}$/.test(clientPhone)) {
    return NextResponse.json({ error: "Numéro de téléphone invalide." }, { status: 400 });
  }
  if (!location || location.length > 160) {
    return NextResponse.json({ error: "Indique ton quartier ou ta ville (160 caractères max)." }, { status: 400 });
  }
  if (!description || description.length < 10 || description.length > 1500) {
    return NextResponse.json(
      { error: "Décris ton besoin en quelques mots (10 à 1500 caractères)." },
      { status: 400 },
    );
  }

  const created = await prisma.serviceRequest.create({
    data: {
      serviceType,
      clientName,
      clientPhone,
      location,
      urgency,
      description,
      status: "NOUVEAU",
    },
  });

  const notification = await notifyNewServiceRequest({
    requestId: created.id,
    serviceType: created.serviceType,
    clientName: created.clientName,
    clientPhone: created.clientPhone,
    location: created.location,
    urgency: created.urgency,
    description: created.description,
  });

  return NextResponse.json(
    { request: { id: created.id, status: created.status }, notification },
    { status: 201 },
  );
}
