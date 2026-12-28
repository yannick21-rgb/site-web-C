import type { Metadata } from "next";
import Link from "next/link";
import TrustPage from "@/components/TrustPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: `Mentions légales — ${site.name}`,
  description:
    "Mentions légales du site CAPIE GROUP « SOVECOM » : éditeur, coordonnées à Cotonou, immatriculation, hébergeur et propriété intellectuelle.",
  alternates: { canonical: "/mentions-legales" },
};

export default function MentionsLegalesPage() {
  return (
    <TrustPage
      kicker="Informations légales"
      title="Mentions légales"
      intro="Conformément à la loi n° 2017-20 du 20 avril 2018 portant Code du numérique en République du Bénin, voici les informations permettant d'identifier l'éditeur et l'hébergeur du présent site."
    >
      <section className="card p-7">
        <h2 className="font-sora font-bold uppercase text-[1.05rem] mb-4 text-green">
          1. Éditeur du site
        </h2>
        <dl className="grid sm:grid-cols-2 gap-x-8 gap-y-4 text-[0.9rem] leading-[1.6]">
          <div>
            <dt className="card-tag mb-1">Raison sociale</dt>
            <dd className="text-ink font-medium">{site.legalName}</dd>
          </div>
          <div>
            <dt className="card-tag mb-1">Directeur de publication</dt>
            <dd className="text-ink font-medium">{site.legal.director}</dd>
          </div>
          <div>
            <dt className="card-tag mb-1">Siège social</dt>
            <dd className="text-muted">
              {site.address.street}, {site.address.city}, Bénin
            </dd>
          </div>
          <div>
            <dt className="card-tag mb-1">Boutique</dt>
            <dd className="text-muted">
              {site.boutique.street}, {site.boutique.city}, Bénin
            </dd>
          </div>
          <div>
            <dt className="card-tag mb-1">Immatriculation (RCCM / IFU)</dt>
            <dd className="text-muted">
              {site.legal.rccm || site.legal.ifu ? (
                <>
                  {site.legal.rccm && <span>RCCM : {site.legal.rccm}</span>}
                  {site.legal.rccm && site.legal.ifu && <br />}
                  {site.legal.ifu && <span>IFU : {site.legal.ifu}</span>}
                </>
              ) : (
                "Mentionnés sur chaque facture et communiqués sur simple demande."
              )}
            </dd>
          </div>
          <div>
            <dt className="card-tag mb-1">Contact</dt>
            <dd className="text-muted">
              Tél. :{" "}
              {site.phones.map((phone, i) => (
                <span key={phone}>
                  {i > 0 && " · "}
                  <a
                    href={`tel:${phone.replace(/\s/g, "")}`}
                    className="text-violet-deep hover:text-green transition-colors"
                  >
                    {phone}
                  </a>
                </span>
              ))}
              <br />
              Email :{" "}
              <a
                href={`mailto:${site.email}`}
                className="text-violet-deep hover:text-green transition-colors"
              >
                {site.email}
              </a>
            </dd>
          </div>
        </dl>
      </section>

      <section className="card p-7">
        <h2 className="font-sora font-bold uppercase text-[1.05rem] mb-3 text-violet-deep">
          2. Hébergement
        </h2>
        <p className="text-muted text-[0.9rem] leading-[1.7]">
          Le site est hébergé par <strong className="text-ink">{site.legal.hostName}</strong> —{" "}
          {site.legal.hostAddress}.
        </p>
      </section>

      <section className="card p-7">
        <h2 className="font-sora font-bold uppercase text-[1.05rem] mb-3">
          3. Propriété intellectuelle
        </h2>
        <p className="text-muted text-[0.9rem] leading-[1.7]">
          L&apos;ensemble des contenus présents sur ce site (textes, structure, éléments graphiques,
          logo et photographies propres) est la propriété de {site.legalName} ou fait l&apos;objet
          d&apos;une autorisation d&apos;utilisation. Les marques et noms de modèles informatiques
          cités restent la propriété de leurs constructeurs respectifs. Toute reproduction non
          autorisée est interdite.
        </p>
      </section>

      <section className="card p-7">
        <h2 className="font-sora font-bold uppercase text-[1.05rem] mb-3">
          4. Données personnelles & conditions de vente
        </h2>
        <p className="text-muted text-[0.9rem] leading-[1.7]">
          Pour connaître la manière dont nous traitons vos informations et les règles applicables à
          vos achats, consultez nos pages dédiées :
        </p>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-[0.88rem] font-semibold mt-4">
          <Link href="/cgv" className="text-violet-deep hover:text-green transition-colors">
            Conditions générales de vente →
          </Link>
          <Link href="/confidentialite" className="text-violet-deep hover:text-green transition-colors">
            Politique de confidentialité →
          </Link>
          <Link href="/cookies" className="text-violet-deep hover:text-green transition-colors">
            Politique de cookies →
          </Link>
        </div>
      </section>
    </TrustPage>
  );
}
