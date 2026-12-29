import type { Metadata } from "next";
import Link from "next/link";
import TrustPage from "@/components/TrustPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: `Politique de confidentialité — ${site.name}`,
  description:
    "Comment CAPIE GROUP « SOVECOM » collecte, utilise et protège vos données personnelles conformément au Code du numérique du Bénin (Livre V / APDP).",
  alternates: { canonical: "/confidentialite" },
};

export default function ConfidentialitePage() {
  return (
    <TrustPage
      kicker="Données personnelles"
      title="Politique de confidentialité"
      intro="Nous collectons uniquement les informations nécessaires pour traiter votre réservation et vous recontacter. Vos données ne sont jamais vendues ni partagées à des fins publicitaires."
    >
      <section className="card p-7">
        <h2 className="font-sora font-bold uppercase text-[1.05rem] mb-3 text-green">
          1. Responsable du traitement
        </h2>
        <p className="text-muted text-[0.9rem] leading-[1.7]">
          Le responsable du traitement des données personnelles collectées sur ce site est{" "}
          <strong className="text-ink">{site.legalName}</strong>, situé au {site.address.street},{" "}
          {site.address.city} (Bénin). Les traitements sont réalisés conformément au Livre V de la
          loi n° 2017-20 portant Code du numérique en République du Bénin, sous le contrôle de
          l&apos;Autorité de Protection des Données Personnelles (APDP).
        </p>
      </section>

      <div className="grid md:grid-cols-2 gap-5">
        <section className="card p-7">
          <h2 className="font-sora font-bold uppercase text-[1.05rem] mb-3 text-violet-deep">
            2. Données collectées
          </h2>
          <ul className="space-y-2.5 text-[0.9rem] leading-[1.65] text-muted list-disc pl-5">
            <li>
              <strong className="text-ink">Formulaires de réservation &amp; de devis :</strong> nom
              complet, numéro de téléphone, quartier/ville, produit ou service souhaité et message.
            </li>
            <li>
              <strong className="text-ink">Échanges WhatsApp / téléphone :</strong> les informations
              que vous choisissez de nous transmettre pour être conseillé ou livré.
            </li>
            <li>
              <strong className="text-ink">Données techniques :</strong> préférences d&apos;affichage
              (thème clair/sombre) et choix cookies stockés localement sur votre navigateur.
            </li>
          </ul>
        </section>

        <section className="card p-7">
          <h2 className="font-sora font-bold uppercase text-[1.05rem] mb-3 text-green">
            3. Finalités et destinataires
          </h2>
          <ul className="space-y-2.5 text-[0.9rem] leading-[1.65] text-muted list-disc pl-5">
            <li>Confirmer la disponibilité d&apos;une machine et organiser votre retrait ou livraison.</li>
            <li>Assurer le suivi commercial, la facturation et le service après-vente (garantie 12 mois).</li>
            <li>
              Accès strictement limité à l&apos;équipe habilitée de CAPIE GROUP et aux prestataires
              techniques indispensables (hébergement et envoi d&apos;emails internes).
            </li>
          </ul>
        </section>
      </div>

      <section className="card p-7">
        <h2 className="font-sora font-bold uppercase text-[1.05rem] mb-3">
          4. Durée de conservation & sécurité
        </h2>
        <p className="text-muted text-[0.9rem] leading-[1.7]">
          Les demandes de réservation sans suite sont conservées pendant une durée maximale de 12
          mois. Les données liées à une vente effective et à sa garantie sont conservées pendant la
          durée de la garantie et les obligations légales comptables applicables. Nous mettons en
          œuvre des mesures techniques adaptées (chiffrement HTTPS, contrôle d&apos;accès par rôles,
          protection anti-abus) pour préserver la confidentialité de vos informations.
        </p>
      </section>

      <section className="card p-7">
        <h2 className="font-sora font-bold uppercase text-[1.05rem] mb-3 text-violet-deep">
          5. Vos droits
        </h2>
        <p className="text-muted text-[0.9rem] leading-[1.7]">
          Vous disposez d&apos;un droit d&apos;accès, de rectification, d&apos;opposition et de
          suppression des données personnelles vous concernant. Pour l&apos;exercer, écrivez-nous à{" "}
          <a href={`mailto:${site.email}`} className="font-semibold text-violet-deep underline underline-offset-2">
            {site.email}
          </a>{" "}
          ou appelez le {site.phones[0]}. Vous pouvez également consulter notre{" "}
          <Link href="/cookies" className="font-semibold text-violet-deep underline underline-offset-2">
            page dédiée aux cookies
          </Link>
          .
        </p>
      </section>
    </TrustPage>
  );
}
