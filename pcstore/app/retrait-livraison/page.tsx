import type { Metadata } from "next";
import Link from "next/link";
import TrustPage from "@/components/TrustPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: `Retrait à Cotonou et livraison — ${site.name}`,
  description:
    "Deux points de retrait à Cotonou (Dedokpo et Segbeya), paiement en boutique, et livraison à organiser avec un conseiller CAPIE GROUP.",
  alternates: { canonical: "/retrait-livraison" },
};

const points = [
  {
    tag: "Siège social",
    name: "Bureau « Blanc Vert » — Dedokpo",
    address: "Carrefour Dedokpo, en face du Terrain Soweto",
    city: "Cotonou",
    query: `${site.address.street}, Cotonou, Bénin`,
  },
  {
    tag: "Boutique",
    name: "Boutique « Blanc Vert » — Segbeya",
    address: "Carrefour Segbeya, à côté de Canal Plus",
    city: "Cotonou",
    query: `${site.boutique.street}, Cotonou, Bénin`,
  },
];

const etapes = [
  ["01", "Tu réserves", "Choisis ta machine sur le site et réserve par le formulaire ou sur WhatsApp."],
  ["02", "On confirme", "Un conseiller te contacte pour confirmer la disponibilité et l'heure de retrait."],
  ["03", "Tu vérifies", "Sur place, tu inspectes la machine et ses caractéristiques avant de payer."],
  ["04", "Tu paies en boutique", "Le paiement se fait sur place, à la remise de la machine."],
];

export default function RetraitLivraisonPage() {
  return (
    <TrustPage
      kicker="Retrait & livraison"
      title="Récupérer ta machine à Cotonou"
      intro="Tu peux retirer ta commande dans l'un de nos deux points à Cotonou. Le paiement se fait en boutique, après vérification de la machine."
    >
      <div className="grid md:grid-cols-2 gap-5">
        {points.map((p) => (
          <section key={p.name} className="card p-7">
            <span className="badge-pill bg-green/10 text-green">{p.tag}</span>
            <h2 className="font-sora font-bold text-[1.15rem] mt-4 mb-2">{p.name}</h2>
            <p className="text-muted text-[0.9rem] leading-[1.65]">
              {p.address}
              <br />
              {p.city}, Bénin
              {site.openingHours && (
                <>
                  <br />
                  <span className="text-ink font-medium">{site.openingHours}</span>
                </>
              )}
            </p>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.query)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 mt-5 text-[0.85rem] font-semibold text-violet-deep hover:text-green transition-colors"
            >
              Ouvrir dans Google Maps
              <span aria-hidden="true">→</span>
            </a>
          </section>
        ))}
      </div>

      <section className="card p-7">
        <h2 className="font-sora font-bold uppercase text-[1.05rem] mb-5">
          Comment se passe le retrait
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {etapes.map(([n, title, desc]) => (
            <div key={n}>
              <div className="font-sora font-extrabold text-[1.25rem] text-green mb-2">{n}</div>
              <h3 className="font-sora font-bold text-[0.92rem] mb-1.5">{title}</h3>
              <p className="text-muted text-[0.84rem] leading-[1.6]">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-7">
        <h2 className="font-sora font-bold uppercase text-[1.05rem] mb-3">
          Livraison à Cotonou et partout au Bénin
        </h2>
        <p className="text-muted text-[0.9rem] leading-[1.7]">
          Tu ne peux pas te déplacer ? La livraison est organisée au cas par cas avec
          un conseiller. La zone, les frais éventuels et le délai sont confirmés avant
          tout engagement — pas de surprise à l&apos;arrivée. Écris-nous sur WhatsApp
          avec ton quartier ou ta ville pour obtenir une réponse rapide.
        </p>
        <p className="text-muted text-[0.86rem] leading-[1.6] mt-4">
          Paiement :{" "}
          <Link href="/paiement" className="font-semibold text-violet-deep underline underline-offset-2">
            comment régler ton achat
          </Link>
          {" · "}Garantie :{" "}
          <Link href="/garantie" className="font-semibold text-violet-deep underline underline-offset-2">
            12 mois et SAV
          </Link>
          .
        </p>
      </section>
    </TrustPage>
  );
}
