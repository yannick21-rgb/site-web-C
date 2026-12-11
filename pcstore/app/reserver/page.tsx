import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ReservationForm from "@/components/ReservationForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Réserver un PC",
  description:
    "Réserve gratuitement un ordinateur à Cotonou : la réservation bloque l'unité 48h, aucun paiement en ligne, tu règles en boutique au retrait.",
  alternates: { canonical: "/reserver" },
};

export default async function ReserverPage() {
  const products = await prisma.product.findMany({ orderBy: { price: "asc" } });

  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <ReservationForm products={products} />
      </main>
      <Footer />
    </div>
  );
}
