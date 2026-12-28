import type { Metadata } from "next";
import Link from "next/link";
import TrustPage from "@/components/TrustPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: `Paiement en boutique — ${site.name}`,
  description:
    "Chez CAPIE GROUP, le paiement se fait en boutique à Cotonou, après vérification de la machine. Aucun paiement en ligne n'est demandé sur le site.",
  alternates: { canonical: "/paiement" },
};

export default function PaiementPage() {
  return (
    <TrustPage
      kicker="Paiement"
      title="Payer en toute sérénité"
      intro="Pas de carte bancaire sur le site, pas de virement à l'aveugle : tu règles ton achat en boutique, une fois la machine vérifiée devant toi."
    >
      <div className="grid md:grid-cols-2 gap-5">
        <section className="card p-7">
          <h2 className="font-sora font-bold uppercase text-[1.05rem] mb-3 text-green">
            Le règlement
          </h2>
          <ul className="space-y-3 text-[0.9rem] leading-[1.65] text-muted">
            <li>Achat réglé en boutique, en FCFA, à la remise de la machine.</li>
            <li>Tu inspectes l&apos;appareil et ses caractéristiques avant de payer.</li>
            <li>Demande ton reçu au moment du paiement.</li>
            <li>
              Un besoin particulier (paiement à distance, mobile money) ? Parle-en à un
              conseiller sur WhatsApp : chaque cas est étudié et confirmé par écrit.
            </li>
          </ul>
        </section>

        <section className="card p-7">
          <h2 className="font-sora font-bold uppercase text-[1.05rem] mb-3 text-violet-deep">
            La réservation en ligne est gratuite
          </h2>
          <ul className="space-y-3 text-[0.9rem] leading-[1.65] text-muted">
            <li>Aucun paiement en ligne n&apos;est demandé sur ce site.</li>
            <li>Une réservation ne crée aucune dépense et ne bloque pas ton argent.</li>
            <li>On te contacte ensuite pour convenir du retrait et du règlement.</li>
            <li>Les prix affichés sont en FCFA, sans frais cachés ajoutés au site.</li>
          </ul>
        </section>
      </div>

      <section className="bg-navy text-white rounded-[24px] p-7 sm:p-8">
        <h2 className="font-sora font-bold uppercase text-[1.05rem] mb-3 text-lime">
          Protège-toi des arnaques
        </h2>
        <p className="text-white/70 text-[0.9rem] leading-[1.7] max-w-[720px]">
          CAPIE GROUP ne demande jamais de versement sur un compte personnel sans
          discussion préalable avec un conseiller. En cas de doute, vérifie le numéro
          utilisé pour te contacter : il doit correspondre à l&apos;un des numéros
          officiels affichés en bas de page, ou écris-nous directement sur WhatsApp.
        </p>
        <div className="flex flex-wrap gap-x-5 gap-y-2 mt-5 text-[0.85rem] font-semibold">
          <Link href="/retrait-livraison" className="text-lime hover:text-white transition-colors">
            Points de retrait →
          </Link>
          <Link href="/garantie" className="text-lime hover:text-white transition-colors">
            Garantie 12 mois →
          </Link>
          <Link href="/faq" className="text-lime hover:text-white transition-colors">
            Questions fréquentes →
          </Link>
        </div>
        <p className="text-white/50 text-[0.8rem] mt-4">
          Téléphone : {site.phones.join(" · ")}
        </p>
      </section>
    </TrustPage>
  );
}
