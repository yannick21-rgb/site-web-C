import type { Metadata } from "next";
import Link from "next/link";
import TrustPage from "@/components/TrustPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: `Questions fréquentes — ${site.name}`,
  description:
    "Réservation, paiement, retrait, garantie, livraison : les réponses aux questions les plus fréquentes chez CAPIE GROUP à Cotonou.",
  alternates: { canonical: "/faq" },
};

const FAQ = [
  {
    q: "Dois-je payer en ligne pour réserver une machine ?",
    a: "Non. Le site ne demande aucun paiement en ligne. Tu réserves par le formulaire ou sur WhatsApp, puis un conseiller te contacte pour confirmer la disponibilité. Le règlement se fait en boutique, à la remise de la machine.",
  },
  {
    q: "Comment réserver un ordinateur ?",
    a: "Choisis la machine dans le catalogue, clique sur « Réserver par WhatsApp » ou remplis le formulaire de réservation sur la fiche produit. On te répond pour confirmer le stock et convenir du retrait.",
  },
  {
    q: "Puis-je vérifier la machine avant de payer ?",
    a: "Oui. Le retrait se fait en boutique : tu regardes l'appareil et ses caractéristiques sur place avant de régler.",
  },
  {
    q: "Où récupérer ma commande à Cotonou ?",
    a: "Dans l'un de nos deux points : le bureau au Carrefour Dedokpo (en face du Terrain Soweto) ou la boutique au Carrefour Segbeya (à côté de Canal Plus). Toutes les adresses sont sur la page Retrait & livraison.",
  },
  {
    q: "La livraison est-elle possible ?",
    a: "Oui, à organiser avec un conseiller. La zone, les frais éventuels et le délai sont confirmés avant ton engagement. Écris-nous sur WhatsApp avec ta localisation.",
  },
  {
    q: "Quelle est la durée de la garantie ?",
    a: "Les ordinateurs sont garantis 12 mois. La garantie couvre les défauts matériels, pas la casse, les liquides, les surtensions ni les problèmes logiciels. Le détail est sur la page Garantie.",
  },
  {
    q: "Les machines sont-elles neuves ?",
    a: "L'état de la machine est précisé sur chaque fiche produit. Les ordinateurs indiqués « Neuf » le sont, avec des caractéristiques réelles vérifiées.",
  },
  {
    q: "Les prix sont-ils en FCFA ?",
    a: "Oui, tous les prix affichés sont en FCFA. Le prix indiqué sur la fiche produit est celui appliqué en boutique, hors éventuels frais de livraison confirmés à l'avance.",
  },
  {
    q: "Je cherche une machine qui n'est pas sur le site, pouvez-vous m'aider ?",
    a: "Oui. Envoie-nous ton usage, ton budget et tes critères sur WhatsApp : on te dit ce qui rentre dans le budget ou ce qu'on peut trouver pour toi.",
  },
  {
    q: "Vendez-vous uniquement des ordinateurs ou aussi de l'électroménager ?",
    a: "CAPIE GROUP vend des ordinateurs portables neufs ainsi que des appareils électroménagers neufs (climatiseurs Inverter, réfrigérateurs No Frost, Smart TV, machines à laver, cuisinières, micro-ondes), tous garantis 12 mois. Nous proposons aussi des services (froid & clim, électricité, bâtiment, maintenance PC) sur devis.",
  },
  {
    q: "Proposez-vous l'installation des climatiseurs et des interventions techniques ?",
    a: "Oui. Nos techniciens interviennent à Cotonou et au Bénin pour la pose et l'entretien de climatiseurs, l'électricité bâtiment, les travaux de rénovation et la maintenance informatique. Tu peux demander un devis gratuit directement sur la page Services.",
  },
  {
    q: "Comment vous joindre ?",
    a: "Par WhatsApp sur le numéro affiché en bas de page, par téléphone, ou directement à la boutique. CAPIE GROUP répond à toutes les questions avant l'achat, sans engagement.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

export default function FaqPage() {
  return (
    <TrustPage
      kicker="Aide"
      title="Questions fréquentes"
      intro="Réservation, paiement, retrait, garantie : voici les réponses aux questions que l'on nous pose le plus souvent. Si la tienne n'est pas là, écris-nous sur WhatsApp."
      jsonLd={faqJsonLd}
    >
      <div className="space-y-3">
        {FAQ.map((item, i) => (
          <details key={item.q} className="card p-0 overflow-hidden group" open={i === 0}>
            <summary className="cursor-pointer list-none p-5 sm:p-6 flex items-start justify-between gap-4">
              <span className="font-sora font-bold text-[0.98rem] leading-[1.4]">{item.q}</span>
              <span
                className="shrink-0 w-7 h-7 rounded-full border border-line bg-surface-2 text-violet-deep flex items-center justify-center text-[1rem] font-bold transition-transform group-open:rotate-45"
                aria-hidden="true"
              >
                +
              </span>
            </summary>
            <div className="px-5 sm:px-6 pb-5 sm:pb-6 -mt-1 text-muted text-[0.9rem] leading-[1.7]">
              {item.a}
            </div>
          </details>
        ))}
      </div>

      <section className="card p-7">
        <h2 className="font-sora font-bold uppercase text-[1.05rem] mb-3">En savoir plus</h2>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-[0.88rem] font-semibold">
          <Link href="/garantie" className="text-violet-deep hover:text-green transition-colors">
            Garantie & SAV →
          </Link>
          <Link href="/retrait-livraison" className="text-violet-deep hover:text-green transition-colors">
            Retrait & livraison →
          </Link>
          <Link href="/paiement" className="text-violet-deep hover:text-green transition-colors">
            Paiement →
          </Link>
          <Link href="/a-propos" className="text-violet-deep hover:text-green transition-colors">
            À propos de CAPIE GROUP →
          </Link>
        </div>
      </section>
    </TrustPage>
  );
}
