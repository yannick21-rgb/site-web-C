import { Resend } from "resend";
import { prisma } from "@/lib/db";
import { site } from "@/lib/site";
import { serviceTypeLabel } from "@/lib/format";

type SendResult = { ok: boolean; mode: "email" | "log" | "skipped" | "error" };

const BASE_URL = site.url.replace(/\/+$/, "");

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Destinataires internes : tous les comptes ADMIN et GERANT, plus l'adresse
 * ADMIN_NOTIF_EMAIL si elle est définie (dédoublonnée, minuscules).
 */
async function staffRecipients(): Promise<string[]> {
  const staff = await prisma.adminUser.findMany({
    where: { role: { in: ["ADMIN", "GERANT"] } },
    select: { email: true },
  });
  const envEmail = process.env.ADMIN_NOTIF_EMAIL?.trim();
  const candidates = [envEmail, ...staff.map((u) => u.email)].filter((e): e is string => Boolean(e));
  const unique: string[] = [];
  for (const raw of candidates) {
    const email = raw.toLowerCase();
    if (!unique.includes(email)) unique.push(email);
  }
  return unique;
}

/**
 * Envoie un email à toute l'équipe (ADMIN + GERANT).
 * Sans RESEND_API_KEY, le contenu est écrit dans la console (mode log dev).
 */
export async function sendEmail(args: { to: string[]; subject: string; html: string; text: string }): Promise<SendResult> {
  if (args.to.length === 0) return { ok: false, mode: "skipped" };

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log(`[MAIL:LOG] ${args.subject}\n  → ${args.to.join(" | ")}\n${args.text}`);
    return { ok: true, mode: "log" };
  }

  try {
    const resend = new Resend(apiKey);
    const from = process.env.EMAIL_FROM || "CAPIE GROUP <onboarding@resend.dev>";
    await resend.emails.send({ from, to: args.to, subject: args.subject, html: args.html, text: args.text });
    return { ok: true, mode: "email" };
  } catch (err) {
    console.error("[MAIL] échec d'envoi:", err);
    return { ok: false, mode: "error" };
  }
}

export async function sendStaffMail(args: { subject: string; html: string; text: string }): Promise<SendResult> {
  const to = await staffRecipients();
  if (to.length === 0) {
    console.warn("[MAIL] aucun destinataire ADMIN/GERANT, notification ignorée :", args.subject);
    return { ok: false, mode: "skipped" };
  }
  return sendEmail({ to, subject: args.subject, html: args.html, text: args.text });
}

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Administrateur",
  GERANT: "Gérant",
  EMPLOYE: "Employé",
};

const loginShell = (inner: string) => `
<div style="font-family:Inter,Arial,sans-serif;background:#0a0e14;color:#e7ecf3;padding:32px;border-radius:12px">
  <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#7d8aa0">CAPIE GROUP « SOVECOM »</div>
  ${inner}
</div>`;

/** Compte ouvert : le nouvel utilisateur reçoit son identifiant et son mot de passe temporaire. */
export async function notifyAccountCreatedToUser(data: {
  email: string;
  name?: string | null;
  role: string;
  temporaryPassword: string;
}) {
  const label = ROLE_LABELS[data.role] ?? data.role;
  const safeEmail = escapeHtml(data.email);
  const safeLabel = escapeHtml(label);
  const safeTempPass = escapeHtml(data.temporaryPassword);
  const loginUrl = `${BASE_URL}/admin/login`;
  const text =
    `Compte PCStore créé\n` +
    `Identifiant : ${data.email}\n` +
    `Rôle : ${label}\n` +
    `Mot de passe temporaire : ${data.temporaryPassword}\n` +
    `\nConnexion : ${loginUrl}\n` +
    `Ce mot de passe temporaire est à toi. Si tu veux le changer, demande à l'administrateur une réinitialisation.`;

  return sendEmail({
    to: [data.email],
    subject: "[CAPIE GROUP] Ton compte a été créé",
    text,
    html: loginShell(`
      <h2 style="color:#4fe3ff;font-family:monospace;letter-spacing:1px;margin:8px 0 4px">Bienvenue, ton compte est créé</h2>
      <p style="margin:8px 0 16px">Un compte a été ouvert pour toi sur le back-office PCStore.</p>
      <table style="border-collapse:collapse;font-size:14px">
        <tr><td style="padding:6px 16px 6px 0;color:#7d8aa0">Identifiant</td><td><b>${safeEmail}</b></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#7d8aa0">Rôle</td><td><b>${safeLabel}</b></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#7d8aa0">Mot de passe temporaire</td><td><b>${safeTempPass}</b></td></tr>
      </table>
      <p style="margin-top:20px;font-size:14px">
        <a href="${loginUrl}" style="color:#4fe3ff">Se connecter →</a>
      </p>
      <p style="font-size:12px;color:#7d8aa0">
        Ne partage pas ce mot de passe. Pour le changer, demande à l'administrateur une réinitialisation.
      </p>
    `),
  });
}

/** Compte ouvert : confirmation à la personne qui a créé le compte. */
export async function notifyAccountCreatedByAdmin(data: {
  email: string;
  name?: string | null;
  role: string;
  createdBy: string;
}) {
  const label = ROLE_LABELS[data.role] ?? data.role;
  const safeEmail = escapeHtml(data.email);
  const safeLabel = escapeHtml(label);
  const text =
    `Un compte a été ouvert.\n` +
    `Identifiant : ${data.email}\n` +
    `Rôle : ${label}\n` +
    `Le nouveau compte reçoit ses identifiants par email.`;

  return sendEmail({
    to: [data.createdBy],
    subject: "[CAPIE GROUP] Compte ouvert",
    text,
    html: loginShell(`
      <h2 style="color:#4fe3ff;font-family:monospace;letter-spacing:1px;margin:8px 0 4px">Compte ouvert</h2>
      <p style="margin:8px 0 16px">Un compte a été créé sur le back-office.</p>
      <table style="border-collapse:collapse;font-size:14px">
        <tr><td style="padding:6px 16px 6px 0;color:#7d8aa0">Identifiant</td><td><b>${safeEmail}</b></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#7d8aa0">Rôle</td><td><b>${safeLabel}</b></td></tr>
      </table>
      <p style="margin-top:20px;font-size:13px;color:#7d8aa0">
        La personne a reçu ses identifiants par email.
      </p>
    `),
  });
}

const shell = (inner: string) => `
<div style="font-family:Inter,Arial,sans-serif;background:#0a0e14;color:#e7ecf3;padding:32px;border-radius:12px">
  <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#7d8aa0">CAPIE GROUP « SOVECOM »</div>
  ${inner}
</div>`;

/** Notification : nouvelle réservation (créée depuis le back-office). */
export async function notifyNewReservation(data: {
  reservationId: string;
  clientName: string;
  clientPhone: string;
  productName: string;
  comment?: string | null;
}) {
  const id = escapeHtml(data.reservationId.slice(-6));
  const safeClientName = escapeHtml(data.clientName);
  const safeClientPhone = escapeHtml(data.clientPhone);
  const safeProductName = escapeHtml(data.productName);
  const safeComment = data.comment ? escapeHtml(data.comment) : null;
  const reservationsUrl = `${BASE_URL}/admin/reservations`;
  const text =
    `Nouvelle réservation #${data.reservationId.slice(-6)}\n` +
    `Client : ${data.clientName} (${data.clientPhone})\n` +
    `Produit : ${data.productName}\n` +
    (data.comment ? `Commentaire : ${data.comment}\n` : "") +
    `\nÀ traiter dans le back-office : ${reservationsUrl}`;

  return sendStaffMail({
    subject: `[CAPIE GROUP] Nouvelle réservation — ${data.clientName}`,
    text,
    html: shell(`
      <h2 style="color:#4fe3ff;font-family:monospace;letter-spacing:1px;margin:8px 0 4px">Nouvelle réservation #${id}</h2>
      <table style="margin-top:16px;border-collapse:collapse;font-size:14px">
        <tr><td style="padding:6px 16px 6px 0;color:#7d8aa0">Client</td><td><b>${safeClientName}</b></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#7d8aa0">Téléphone</td><td><b>${safeClientPhone}</b></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#7d8aa0">Produit</td><td><b>${safeProductName}</b></td></tr>
        ${safeComment ? `<tr><td style="padding:6px 16px 6px 0;color:#7d8aa0">Commentaire</td><td>${safeComment}</td></tr>` : ""}
      </table>
      <p style="margin-top:20px;font-size:13px;color:#7d8aa0">
        Statut : <b style="color:#ffb454">EN ATTENTE</b> — à traiter dans le panneau admin.
        Confirmer décrémente le stock d'une unité et écrit un mouvement de sortie.
      </p>
      <p style="font-size:14px"><a href="${reservationsUrl}" style="color:#4fe3ff">Ouvrir les réservations →</a></p>
    `),
  });
}

/** Notification : le stock passe à ou sous le seuil par un mouvement. */
export async function notifyStockAlert(data: {
  productName: string;
  previousStock: number;
  nextStock: number;
  stockMin: number;
  movementLabel: string;
  note?: string | null;
}) {
  const safeProductName = escapeHtml(data.productName);
  const safeMovementLabel = escapeHtml(data.movementLabel);
  const safeNote = data.note ? escapeHtml(data.note) : null;
  const alertsUrl = `${BASE_URL}/admin/alertes`;
  const stockUrl = `${BASE_URL}/admin/stock`;
  const text =
    `Alerte stock — ${data.productName}\n` +
    `Stock : ${data.previousStock} → ${data.nextStock} (seuil : ${data.stockMin})\n` +
    `Mouvement : ${data.movementLabel}\n` +
    (data.note ? `Note : ${data.note}\n` : "") +
    `\nBack-office : ${alertsUrl} et ${stockUrl}`;

  return sendStaffMail({
    subject: `[CAPIE GROUP] Alerte stock — ${data.productName}`,
    text,
    html: shell(`
      <h2 style="color:#ff6b6b;font-family:monospace;letter-spacing:1px;margin:8px 0 4px">Alerte stock</h2>
      <p style="margin:8px 0 16px">Le stock de <b>${safeProductName}</b> est passé à ou sous son seuil.</p>
      <table style="border-collapse:collapse;font-size:14px">
        <tr><td style="padding:6px 16px 6px 0;color:#7d8aa0">Stock</td><td><b>${data.previousStock} → ${data.nextStock}</b></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#7d8aa0">Seuil d'alerte</td><td><b>${data.stockMin}</b></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#7d8aa0">Mouvement</td><td>${safeMovementLabel}</td></tr>
        ${safeNote ? `<tr><td style="padding:6px 16px 6px 0;color:#7d8aa0">Note</td><td>${safeNote}</td></tr>` : ""}
      </table>
      <p style="margin-top:20px;font-size:14px">
        <a href="${alertsUrl}" style="color:#4fe3ff">Voir les alertes →</a>
        &nbsp;·&nbsp;
        <a href="${stockUrl}" style="color:#4fe3ff">Enregistrer un mouvement →</a>
      </p>
    `),
  });
}

/** Notification : nouvelle demande de devis / service. */
export async function notifyNewServiceRequest(data: {
  requestId: string;
  serviceType: string;
  clientName: string;
  clientPhone: string;
  location: string;
  urgency: string;
  description: string;
}) {
  const id = escapeHtml(data.requestId.slice(-6));
  const typeLabel = serviceTypeLabel(data.serviceType);
  const safeType = escapeHtml(typeLabel);
  const safeName = escapeHtml(data.clientName);
  const safePhone = escapeHtml(data.clientPhone);
  const safeLocation = escapeHtml(data.location);
  const safeUrgency = escapeHtml(data.urgency === "URGENTE" ? "Urgente" : "Normale");
  const safeDesc = escapeHtml(data.description).replace(/\n/g, "<br/>");
  const devisUrl = `${BASE_URL}/admin/devis`;

  const text =
    `Nouvelle demande de devis #${data.requestId.slice(-6)}\n` +
    `Service : ${typeLabel}\n` +
    `Client : ${data.clientName} (${data.clientPhone})\n` +
    `Lieu : ${data.location}\n` +
    `Urgence : ${data.urgency === "URGENTE" ? "Urgente" : "Normale"}\n` +
    `Détails : ${data.description}\n` +
    `\nTraiter dans le back-office : ${devisUrl}`;

  return sendStaffMail({
    subject: `[CAPIE GROUP] Nouvelle demande de devis (${typeLabel}) — ${data.clientName}`,
    text,
    html: shell(`
      <h2 style="color:#4fe3ff;font-family:monospace;letter-spacing:1px;margin:8px 0 4px">Demande de devis #${id}</h2>
      <table style="margin-top:16px;border-collapse:collapse;font-size:14px">
        <tr><td style="padding:6px 16px 6px 0;color:#7d8aa0">Service</td><td><b>${safeType}</b></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#7d8aa0">Client</td><td><b>${safeName}</b></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#7d8aa0">Téléphone</td><td><b>${safePhone}</b></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#7d8aa0">Lieu</td><td>${safeLocation}</td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#7d8aa0">Urgence</td><td><b>${safeUrgency}</b></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#7d8aa0;vertical-align:top">Besoin</td><td>${safeDesc}</td></tr>
      </table>
      <p style="margin-top:20px;font-size:14px">
        <a href="${devisUrl}" style="color:#4fe3ff">Ouvrir les demandes de devis →</a>
      </p>
    `),
  });
}