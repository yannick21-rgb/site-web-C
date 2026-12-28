import { prisma } from "@/lib/db";
import ReservationsTable from "@/components/ReservationsTable";
import NewReservationForm from "@/components/NewReservationForm";
import { requirePageUser } from "@/lib/require-page";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminReservationsPage() {
  await requirePageUser(["ADMIN", "GERANT"]);

  const [reservations, products] = await Promise.all([
    prisma.reservation.findMany({
      include: { product: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.findMany({
      select: { id: true, name: true, price: true, stock: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div>
      <div className="flex justify-between items-center mb-[24px] flex-wrap gap-3">
        <div>
          <h1 className="font-sora font-extrabold text-[1.5rem] uppercase tracking-tight">Réservations</h1>
          <p className="text-muted text-[0.88rem] mt-1">
            Réservations clients (site public) et saisies par l&apos;équipe. Confirmer une
            réservation décrémente le stock d&apos;une unité et écrit un mouvement de sortie.
          </p>
        </div>
        <Link href="/admin/stock" className="text-[0.85rem] font-medium text-green hover:underline">
          Voir le stock →
        </Link>
      </div>

      <div className="border border-line rounded-[24px] mb-[24px]">
        <NewReservationForm products={products} />
      </div>

      <ReservationsTable reservations={reservations} />
    </div>
  );
}
