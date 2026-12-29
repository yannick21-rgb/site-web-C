import type { Metadata } from "next";
import Link from "next/link";
import TrustPage from "@/components/TrustPage";
import ServiceQuoteForm from "@/components/ServiceQuoteForm";
import { site, waLink } from "@/lib/site";
import { SERVICE_TYPES, type ServiceType } from "@/lib/types";

export const metadata: Metadata = {
  title: `Services & Devis (Froid, Électricité, Bâtiment, Informatique) — ${site.name}`,
  description:
    "Prestations techniques CAPIE GROUP à Cotonou et au Bénin : installation et entretien climatisation/froid, électricité bâtiment, travaux bâtiment et maintenance informatique. Devis gratuit.",
  alternates: { canonical: "/services" },
};

const POLES: {
  type: ServiceType;
  tag: string;
  title: string;
  intro: string;
  items: string[];
}[] = [
  {
    type: "FROID_CLIM",
    tag: "Froid & Climatisation",
    title: "Installation, entretien & dépannage",
    intro:
      "Pour particuliers, bureaux et commerces : nos techniciens installent et entretiennent tous types de climatiseurs et chambres froides.",
    items: [
      "Pose complète de climatiseurs split & Inverter (acheté chez CAPIE ou ailleurs)",
      "Nettoyage haute pression, recharge gaz (R32 / R410A) et entretien annuel",
      "Diagnostic et dépannage climatiseurs, réfrigérateurs et congélateurs",
      "Contrats d'entretien préventif pour bureaux, hôtels et entreprises",
    ],
  },
  {
    type: "ELECTRICITE",
    tag: "Électricité",
    title: "Installations neuves & dépannage",
    intro:
      "Des installations conformes et sécurisées pour éviter les pannes, surtensions et surconsommations.",
    items: [
      "Câblage électrique complet (maisons, appartements, boutiques, bureaux)",
      "Pose et mise aux normes de tableaux électriques, disjoncteurs et parafoudres",
      "Éclairage intérieur/extérieur, prises spécialisées clim et électroménager",
      "Recherche de pannes électriques et sécurisation de réseaux",
    ],
  },
  {
    type: "BATIMENT",
    tag: "Bâtiment",
    title: "Travaux, rénovation & aménagement",
    intro:
      "Accompagnement de vos projets d'aménagement et de rénovation à Cotonou et ses environs avec suivi sérieux.",
    items: [
      "Rénovation et aménagement de locaux commerciaux, bureaux et habitations",
      "Travaux de second œuvre, finitions et réhabilitation",
      "Coordination technique (électricité, climatisation, équipements)",
      "Étude sur site et chiffrage détaillé avant démarrage",
    ],
  },
  {
    type: "INFORMATIQUE",
    tag: "Informatique",
    title: "Maintenance, installation & équipement pro",
    intro:
      "Un suivi concret pour garder vos ordinateurs fiables et équiper vos équipes sans perte de temps.",
    items: [
      "Installation système, pilotes, bureautique et logiciels métiers",
      "Diagnostic matériel, upgrade RAM / SSD et nettoyage interne",
      "Équipement informatique de bureaux, écoles et PME (devis multi-postes)",
      "SAV local dédié sur les machines achetées chez CAPIE GROUP",
    ],
  },
];

const ETAPES = [
  ["01", "Tu décris ton besoin", "Par le formulaire ci-dessous ou directement sur WhatsApp (avec photo si utile)."],
  ["02", "Évaluation & devis clair", "Un technicien te rappelle, passe sur site si besoin et t'envoie un chiffrage transparent."],
  ["03", "Intervention planifiée", "Date et heure convenues ensemble, travail propre et respect des délais."],
  ["04", "Contrôle & suivi", "Vérification finale devant toi et suivi après intervention à Cotonou."],
];

export default function ServicesPage({
  searchParams,
}: {
  searchParams: { type?: string };
}) {
  const rawType = searchParams.type?.toUpperCase();
  const initialType: ServiceType = SERVICE_TYPES.includes(rawType as ServiceType)
    ? (rawType as ServiceType)
    : "FROID_CLIM";

  return (
    <TrustPage
      kicker="Prestations techniques"
      title="Nos services à Cotonou & au Bénin"
      intro="CAPIE GROUP « SOVECOM » ne se limite pas à la vente : nos équipes interviennent en froid & climatisation, électricité, bâtiment et maintenance informatique avec devis clair avant travaux."
    >
      <div className="grid md:grid-cols-2 gap-5">
        {POLES.map((p) => (
          <section key={p.type} className="card p-7 flex flex-col">
            <span className="badge-pill bg-green/10 text-green self-start">{p.tag}</span>
            <h2 className="font-sora font-bold text-[1.18rem] mt-4 mb-2">{p.title}</h2>
            <p className="text-muted text-[0.88rem] leading-[1.6] mb-4">{p.intro}</p>
            <ul className="space-y-2 text-[0.86rem] leading-[1.55] text-muted mb-5">
              {p.items.map((item) => (
                <li key={item} className="flex gap-2.5">
                  <span className="text-green font-bold shrink-0">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-auto flex flex-wrap gap-3 pt-2">
              <a
                href={`?type=${p.type}#devis`}
                className="text-[0.84rem] font-semibold text-violet-deep hover:text-green transition-colors"
              >
                Demander un devis →
              </a>
              <a
                href={waLink(`Bonjour CAPIE GROUP, je souhaite un devis pour le service : ${p.tag}.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[0.84rem] font-semibold text-muted hover:text-ink transition-colors ml-auto"
              >
                WhatsApp →
              </a>
            </div>
          </section>
        ))}
      </div>

      <section className="card p-7">
        <h2 className="font-sora font-bold uppercase text-[1.05rem] mb-5">
          Comment se déroule une intervention
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {ETAPES.map(([n, title, desc]) => (
            <div key={n}>
              <div className="font-sora font-extrabold text-[1.25rem] text-green mb-2">{n}</div>
              <h3 className="font-sora font-bold text-[0.92rem] mb-1.5">{title}</h3>
              <p className="text-muted text-[0.84rem] leading-[1.6]">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="devis" className="card p-7 sm:p-8 scroll-mt-24">
        <span className="card-tag">Devis gratuit</span>
        <h2 className="font-sora font-bold uppercase text-[1.35rem] mt-1 mb-2">
          Demander un devis ou une intervention
        </h2>
        <p className="text-muted text-[0.9rem] leading-[1.6] mb-6 max-w-[640px]">
          Remplis ces quelques informations : notre équipe reçoit ta demande immédiatement et te
          recontacte pour convenir du devis ou du passage d&apos;un technicien.
        </p>
        <ServiceQuoteForm initialType={initialType} />
      </section>

      <section className="card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-muted text-[0.88rem] leading-[1.6]">
          Tu cherches aussi un appareil neuf (PC portable, climatiseur Inverter, réfrigérateur,
          Smart TV) ?
        </p>
        <Link href="/catalogue" className="btn-secondary shrink-0 text-sm text-center">
          Voir le catalogue →
        </Link>
      </section>
    </TrustPage>
  );
}
