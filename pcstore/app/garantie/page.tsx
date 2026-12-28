import type { Metadata } from "next";
import Link from "next/link";
import TrustPage from "@/components/TrustPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: `Garantie 12 mois et SAV — ${site.name}`,
  description:
    "Garantie 12 mois sur les ordinateurs CAPIE GROUP à Cotonou : ce qui est couvert, ce qui ne l'est pas, et comment joindre le SAV.",
  alternates: { canonical: "/garantie" },
};

const couvert = [
  "Défaut matériel d'un composant interne (carte mère, disque, écran, batterie, clavier…).",
  "Panne empêchant la machine de fonctionner normalement, sans choc ni mauvaise utilisation.",
  "Diagnostic et accompagnement par nos conseillers avant et après l'achat.",
];

const nonCouvert = [
  "Casse, chute, choc, liquide renversé ou surtension électrique.",
  "Modifications faites par un tiers ou démontage sans accord préalable.",
  "Problèmes logiciels, virus, perte de données ou mauvaise configuration.",
  "Pièces d'usure normales (autonomie de batterie qui diminue avec le temps, etc.).",
];

const etapes = [
  {
    n: "01",
    title: "Tu nous contactes",
    desc: "Envoie le nom du modèle, la date d'achat et une courte description du problème sur WhatsApp.",
  },
  {
    n: "02",
    title: "On diagnostique",
    desc: "Un conseiller vérifie le problème avec toi, puis on regarde la machine en boutique si nécessaire.",
  },
  {
    n: "03",
    title: "On règle le problème",
    desc: "Réparation, remplacement d'une pièce ou solution adaptée selon le cas et la disponibilité des pièces.",
  },
];

export default function GarantiePage() {
  return (
    <TrustPage
      kicker="Confiance"
      title="Garantie 12 mois et SAV"
      intro="Chaque ordinateur vendu par CAPIE GROUP est couvert par une garantie de 12 mois. Voici exactement ce que ça veut dire, et comment on t'accompagne si un problème arrive."
    >
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          ["12 mois", "de garantie sur chaque machine"],
          ["Machine neuve", "testée avant la vente"],
          ["SAV local", "à Cotonou, en boutique"],
        ].map(([big, small]) => (
          <div key={big} className="card p-6">
            <div className="font-sora font-extrabold text-[1.45rem] text-violet-deep">{big}</div>
            <div className="text-muted text-[0.86rem] mt-1">{small}</div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <section className="card p-7">
          <h2 className="font-sora font-bold uppercase text-[1.05rem] mb-4 text-green">
            Ce que la garantie couvre
          </h2>
          <ul className="space-y-3 text-[0.9rem] leading-[1.6] text-muted">
            {couvert.map((item) => (
              <li key={item} className="flex gap-3">
                <span className="text-green font-bold shrink-0">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-7">
          <h2 className="font-sora font-bold uppercase text-[1.05rem] mb-4 text-violet-deep">
            Ce qui n&apos;est pas couvert
          </h2>
          <ul className="space-y-3 text-[0.9rem] leading-[1.6] text-muted">
            {nonCouvert.map((item) => (
              <li key={item} className="flex gap-3">
                <span className="text-violet-deep font-bold shrink-0">×</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="card p-7">
        <h2 className="font-sora font-bold uppercase text-[1.05rem] mb-5">
          En cas de problème : comment ça se passe
        </h2>
        <div className="grid md:grid-cols-3 gap-5">
          {etapes.map((e) => (
            <div key={e.n}>
              <div className="font-sora font-extrabold text-[1.3rem] text-green mb-2">{e.n}</div>
              <h3 className="font-sora font-bold text-[0.95rem] mb-1.5">{e.title}</h3>
              <p className="text-muted text-[0.86rem] leading-[1.6]">{e.desc}</p>
            </div>
          ))}
        </div>
        <p className="text-muted text-[0.86rem] leading-[1.6] mt-6 pt-5 border-t border-line">
          Garde ta preuve d&apos;achat ou ta facture : elle facilite la prise en charge.
          Pour la procédure de retrait et les adresses, consulte{" "}
          <Link href="/retrait-livraison" className="font-semibold text-violet-deep underline underline-offset-2">
            Retrait & livraison
          </Link>
          .
        </p>
      </section>
    </TrustPage>
  );
}
