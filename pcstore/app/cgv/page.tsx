import type { Metadata } from "next";
import Link from "next/link";
import TrustPage from "@/components/TrustPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: `Conditions générales de vente — ${site.name}`,
  description:
    "Conditions générales de vente (CGV) de CAPIE GROUP « SOVECOM » à Cotonou : informatique, électroménager, services, prix en FCFA, réservation gratuite, paiement en boutique, garantie 12 mois.",
  alternates: { canonical: "/cgv" },
};

const ARTICLES = [
  {
    title: "1. Objet et champ d'application",
    body: `Les présentes Conditions Générales de Vente (CGV) régissent les réservations de produits (informatique et électroménager), les demandes de devis de services effectuées sur le site ${site.url} et les ventes conclues entre ${site.legalName} (ci-après « CAPIE GROUP ») et tout client particulier ou professionnel au Bénin.`,
  },
  {
    title: "2. Produits et disponibilité",
    body: "Tous les ordinateurs et appareils électroménagers proposés sur ce site sont neufs et vérifiés avant remise. Les caractéristiques techniques affichées sur chaque fiche produit sont réelles et vérifiables sur place avant paiement. Les prestations de services (froid & climatisation, électricité, bâtiment, maintenance informatique) font l'objet d'un devis préalable accepté par le client.",
  },
  {
    title: "3. Prix",
    body: "Les prix sont indiqués en Francs CFA (XOF), toutes taxes comprises (TTC). Les éventuels frais de livraison hors retrait en boutique sont communiqués et confirmés avec le client avant tout engagement. CAPIE GROUP peut modifier ses prix à tout moment, mais le prix garanti au client est celui confirmé lors de la validation de sa réservation.",
  },
  {
    title: "4. Réservation et conclusion de la vente",
    body: "La réservation effectuée via le formulaire du site ou via WhatsApp est gratuite et sans paiement en ligne. Elle constitue une demande de mise de côté : un conseiller CAPIE GROUP contacte le client pour confirmer la disponibilité et fixer le rendez-vous de retrait ou les modalités de livraison. La vente devient définitive lors de la remise de la machine, de sa vérification par le client et du règlement du prix.",
  },
  {
    title: "5. Paiement",
    body: "Aucun paiement par carte ou mobile money n'est collecté automatiquement sur ce site. Le règlement s'effectue en boutique à Cotonou (Carrefour Dedokpo ou Carrefour Segbeya) lors du retrait, après inspection de la machine. Toute autre modalité (livraison ou paiement à distance) est convenue explicitement par écrit avec un conseiller officiel de CAPIE GROUP. Une facture ou un reçu est remis au client.",
  },
  {
    title: "6. Retrait et livraison",
    body: "Le retrait s'effectue gratuitement dans nos points de Cotonou. En cas de livraison demandée par le client (Cotonou ou autres villes du Bénin), la zone, le délai et les frais applicables sont confirmés avant expédition. En cas d'indisponibilité imprévue d'un produit confirmé, le client en est informé sans délai et peut choisir un modèle équivalent ou annuler sans frais.",
  },
  {
    title: "7. Droit de rétractation (vente à distance)",
    body: "Conformément au Code du numérique en République du Bénin (Loi n° 2017-20), pour toute vente conclue à distance (livraison sans passage préalable en boutique), le client consommateur dispose d'un délai de quinze (15) jours ouvrables à compter de la réception du produit pour exercer son droit de rétractation, sous réserve que la machine soit retournée complète, non endommagée, dans son état d'origine avec ses accessoires et sa preuve d'achat.",
  },
  {
    title: "8. Garantie commerciale de 12 mois et SAV",
    body: "Chaque ordinateur et appareil électroménager neuf vendu par CAPIE GROUP bénéficie d'une garantie de 12 mois couvrant les défauts matériels dans des conditions normales d'utilisation, avec prise en charge SAV locale à Cotonou. Sont exclus la casse, les chocs, les liquides, les surtensions électriques, les démontages non autorisés et les incidents logiciels.",
  },
  {
    title: "9. Réclamations et droit applicable",
    body: `Pour toute question ou réclamation, le client peut contacter CAPIE GROUP par email (${site.email}), par téléphone (${site.phones[0]}) ou sur WhatsApp. Les présentes CGV sont soumises au droit béninois. À défaut de résolution amiable, tout litige relève des juridictions compétentes de Cotonou.`,
  },
];

export default function CgvPage() {
  return (
    <TrustPage
      kicker="Cadre commercial"
      title="Conditions générales de vente"
      intro="Des règles claires et transparentes pour réserver, vérifier et acheter votre ordinateur chez CAPIE GROUP à Cotonou."
    >
      <div className="space-y-4">
        {ARTICLES.map((article) => (
          <section key={article.title} className="card p-7">
            <h2 className="font-sora font-bold uppercase text-[1rem] mb-2.5 text-ink">
              {article.title}
            </h2>
            <p className="text-muted text-[0.9rem] leading-[1.7]">{article.body}</p>
          </section>
        ))}
      </div>

      <section className="card p-7">
        <p className="text-muted text-[0.86rem] leading-[1.6]">
          Voir aussi :{" "}
          <Link href="/garantie" className="font-semibold text-violet-deep underline underline-offset-2">
            Garantie 12 mois & SAV
          </Link>
          {" · "}
          <Link href="/paiement" className="font-semibold text-violet-deep underline underline-offset-2">
            Paiement en boutique
          </Link>
          {" · "}
          <Link href="/retrait-livraison" className="font-semibold text-violet-deep underline underline-offset-2">
            Retrait & livraison
          </Link>
          {" · "}
          <Link href="/mentions-legales" className="font-semibold text-violet-deep underline underline-offset-2">
            Mentions légales
          </Link>
          .
        </p>
      </section>
    </TrustPage>
  );
}
