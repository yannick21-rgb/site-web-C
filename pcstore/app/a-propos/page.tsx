import type { Metadata } from "next";
import Link from "next/link";
import TrustPage from "@/components/TrustPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: `À propos — ${site.name}`,
  description:
    "CAPIE GROUP « SOVECOM », entreprise béninoise multi-activités à Cotonou. Découvrez notre approche de la vente d'ordinateurs portables.",
  alternates: { canonical: "/a-propos" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Store",
  name: site.legalName,
  url: site.url,
  description: site.description,
  telephone: site.phones,
  email: site.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.street,
    addressLocality: site.address.city,
    addressCountry: site.address.country,
  },
};

export default function AProposPage() {
  return (
    <TrustPage
      kicker="À propos"
      title="CAPIE GROUP « SOVECOM »"
      intro="Une entreprise béninoise installée à Cotonou, spécialisée dans la vente de matériel informatique et d'électroménager neufs, ainsi que les prestations techniques en froid & climatisation, électricité, bâtiment et maintenance."
      jsonLd={jsonLd}
    >
      <div className="grid md:grid-cols-3 gap-5">
        {[
          {
            title: "Des specs réelles",
            text: "Chaque fiche indique processeur, carte graphique, RAM, stockage et écran : pas de description floue ni de promesse impossible.",
          },
          {
            title: "Un conseil par usage",
            text: "Gaming, études, création, développement : on t'oriente selon ce que la machine doit faire, pas selon le prix le plus élevé.",
          },
          {
            title: "Un achat sans stress",
            text: "Réservation gratuite, paiement en boutique après vérification, garantie 12 mois et un conseiller joignable sur WhatsApp.",
          },
        ].map((b) => (
          <section key={b.title} className="card p-6">
            <h2 className="font-sora font-bold text-[1.02rem] mb-2">{b.title}</h2>
            <p className="text-muted text-[0.88rem] leading-[1.65]">{b.text}</p>
          </section>
        ))}
      </div>

      <section className="card p-7">
        <h2 className="font-sora font-bold uppercase text-[1.05rem] mb-4">
          Nos activités
        </h2>
        <div className="grid sm:grid-cols-2 gap-x-8 gap-y-3 text-[0.9rem] text-muted leading-[1.6]">
          <div>• Matériel informatique et ordinateurs portables</div>
          <div>• Électricité</div>
          <div>• Bâtiment</div>
          <div>• Froid et climatisation</div>
          <div>• Commerce général</div>
        </div>
        <p className="text-muted text-[0.86rem] leading-[1.6] mt-5 pt-5 border-t border-line">
          Découvre notre catalogue informatique &amp; électroménager ou{" "}
          <Link href="/services" className="font-semibold text-violet-deep underline underline-offset-2">
            demande un devis pour nos services techniques
          </Link>
          .
        </p>
      </section>

      <section className="card p-7">
        <h2 className="font-sora font-bold uppercase text-[1.05rem] mb-5">
          Nous trouver à Cotonou
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <div className="card-tag mb-1">Siège social</div>
            <p className="text-[0.92rem] leading-[1.65]">
              {site.address.street}
              <br />
              {site.address.city}, Bénin
            </p>
          </div>
          <div>
            <div className="card-tag mb-1">Boutique</div>
            <p className="text-[0.92rem] leading-[1.65]">
              {site.boutique.street}
              <br />
              {site.boutique.city}, Bénin
            </p>
          </div>
          <div>
            <div className="card-tag mb-1">Téléphones</div>
            <p className="text-[0.92rem] leading-[1.65]">
              {site.phones.map((p) => (
                <a key={p} href={`tel:${p.replace(/\s/g, "")}`} className="block hover:text-violet-deep transition-colors">
                  {p}
                </a>
              ))}
            </p>
          </div>
          <div>
            <div className="card-tag mb-1">Email</div>
            <p className="text-[0.92rem] leading-[1.65]">
              <a href={`mailto:${site.email}`} className="hover:text-violet-deep transition-colors">
                {site.email}
              </a>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-[0.88rem] font-semibold mt-6 pt-5 border-t border-line">
          <Link href="/catalogue" className="text-violet-deep hover:text-green transition-colors">
            Voir le catalogue →
          </Link>
          <Link href="/retrait-livraison" className="text-violet-deep hover:text-green transition-colors">
            Points de retrait →
          </Link>
          <Link href="/garantie" className="text-violet-deep hover:text-green transition-colors">
            Garantie & SAV →
          </Link>
        </div>
      </section>
    </TrustPage>
  );
}
