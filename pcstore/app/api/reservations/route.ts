import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { notifyNewReservation } from "@/lib/mail";
import { getSessionUser } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

/**
 * Création d'une réservation : client public (fiche produit) ou équipe (back-office).
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps de requête invalide." }, { status: 400 });
  }

  // Champ piège anti-spam : les humains ne le remplissent jamais.
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json(
      { reservation: { id: "ignored", status: "EN_ATTENTE" }, notification: { ok: true, mode: "skipped" } },
      { status: 201 },
    );
  }

  // Limite anti-abus uniquement pour les requêtes publiques (pas pour le back-office).
  const staffUser = await getSessionUser().catch(() => null);
  if (!staffUser) {
    const ip = getClientIp(request);
    const rl = checkRateLimit({
      key: `reservation:${ip}`,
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

  const clientName = typeof body.clientName === "string" ? body.clientName.trim() : "";
  const clientPhone = typeof body.clientPhone === "string" ? body.clientPhone.trim() : "";
  const productId = typeof body.productId === "string" ? body.productId : "";
  const comment = typeof body.comment === "string" && body.comment.trim() ? body.comment.trim() : null;

  if (!clientName || clientName.length > 120) {
    return NextResponse.json({ error: "Le nom du client est requis (120 caractères max)." }, { status: 400 });
  }
  if (!/^[0-9+.\s-]{6,30}$/.test(clientPhone)) {
    return NextResponse.json({ error: "Numéro de téléphone invalide." }, { status: 400 });
  }
  if (comment && comment.length > 500) {
    return NextResponse.json({ error: "Commentaire trop long (500 caractères max)." }, { status: 400 });
  }
  if (!productId) return NextResponse.json({ error: "Produit requis." }, { status: 400 });

  const product = await prisma.product.findUnique({ where: { id: productId, archivedAt: null } });
  if (!product) return NextResponse.json({ error: "Produit introuvable." }, { status: 400 });
  if (product.stock <= 0) {
    return NextResponse.json({ error: "Ce produit est momentanément en rupture." }, { status: 400 });
  }

  const reservation = await prisma.reservation.create({
    data: { productId, clientName, clientPhone, comment, status: "EN_ATTENTE" },
    include: { product: true },
  });

  const notification = await notifyNewReservation({
    reservationId: reservation.id,
    clientName,
    clientPhone,
    productName: product.name,
    comment,
  });

  return NextResponse.json(
    { reservation: { id: reservation.id, status: reservation.status }, notification },
    { status: 201 },
  );
}