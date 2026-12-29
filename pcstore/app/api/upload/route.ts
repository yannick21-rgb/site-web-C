import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import crypto from "crypto";
import path from "path";
import fs from "fs/promises";
import { requireApiUser } from "@/lib/api-auth";

const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 Mo

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export async function POST(request: Request) {
  const { response } = await requireApiUser(["ADMIN", "GERANT"]);
  if (response) return response;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Requête multipart invalide." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Aucun fichier reçu." }, { status: 400 });
  }

  const ext = ALLOWED_TYPES[file.type];
  if (!ext) {
    return NextResponse.json(
      { error: "Format non pris en charge. Utilise JPG, PNG, WebP ou AVIF." },
      { status: 400 },
    );
  }

  if (file.size <= 0 || file.size > MAX_SIZE_BYTES) {
    return NextResponse.json(
      { error: "Image trop lourde (maximum 5 Mo)." },
      { status: 400 },
    );
  }

  const filename = `produits/${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const blob = await put(filename, file, {
        access: "public",
        contentType: file.type,
      });
      return NextResponse.json({ url: blob.url }, { status: 201 });
    } catch (err) {
      console.error("[UPLOAD] Vercel Blob error:", err);
      return NextResponse.json(
        { error: "Échec du téléversement vers le stockage cloud." },
        { status: 500 },
      );
    }
  }

  // Repli local (développement sans BLOB_READ_WRITE_TOKEN)
  if (process.env.VERCEL) {
    return NextResponse.json(
      { error: "Stockage Vercel Blob non configuré (BLOB_READ_WRITE_TOKEN manquant)." },
      { status: 500 },
    );
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const localName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadsDir, { recursive: true });
    await fs.writeFile(path.join(uploadsDir, localName), buffer);
    return NextResponse.json({ url: `/uploads/${localName}` }, { status: 201 });
  } catch (err) {
    console.error("[UPLOAD] Local save error:", err);
    return NextResponse.json(
      { error: "Impossible d'enregistrer l'image localement." },
      { status: 500 },
    );
  }
}
