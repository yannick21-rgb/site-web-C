import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api-auth";
import { cancelStockMovement } from "@/lib/stock";

/** Annule un mouvement en écrivant son inverse (ADMIN/GERANT). */
export async function POST(request: Request, { params }: { params: { id: string } }) {
  const { user, response } = await requireApiUser(["ADMIN", "GERANT"]);
  if (response) return response;

  let note: string | null = null;
  try {
    const body = await request.json();
    if (typeof body?.note === "string") note = body.note;
  } catch {
    // corps vide accepté
  }

  try {
    const result = await cancelStockMovement({
      movementId: params.id,
      userId: user!.id,
      note,
    });
    return NextResponse.json({ original: result.original, inverse: result.inverse });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Annulation impossible." },
      { status: 400 },
    );
  }
}