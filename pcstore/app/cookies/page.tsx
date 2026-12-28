import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: `Cookies — ${site.name}`,
  description:
    "Ce que sont les cookies utilisés par le site CAPIE GROUP, lesquels sont techniques, et comment modifier votre choix.",
};

export default function CookiesPage() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="px-[6%] py-14">
        <h1 className="font-sora font-extrabold uppercase text-[2rem] sm:text-[2.6rem] mb-6">
          Cookies
        </h1>
        <div className="max-w-[760px] space-y-6 text-[0.95rem] leading-[1.7] text-muted">
          <section>
            <h2 className="font-sora font-bold text-[1.1rem] text-ink mb-2">
              Qu&apos;est-ce qu&apos;un cookie ?
            </h2>
            <p>
              Un cookie est un petit fichier déposé sur votre appareil lors de la
              visite d&apos;un site. Il permet au site de fonctionner et de se
              souvenir de quelques préférences.
            </p>
          </section>
          <section>
            <h2 className="font-sora font-bold text-[1.1rem] text-ink mb-2">
              Les cookies utilisés ici
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong>Cookies techniques</strong> : nécessaires à la session, à la
                sécurité et au fonctionnement du site. Ils ne peuvent pas être
                désactivés sans casser certaines fonctions.
              </li>
              <li>
                <strong>Préférence de thème</strong> : mémorise le thème clair ou
                sombre choisi.
              </li>
              <li>
                <strong>Choix cookies</strong> : mémorise votre acceptation ou
                refus sur ce site.
              </li>
            </ul>
            <p className="mt-3">
              Aucun cookie publicitaire, aucune mesure d&apos;audience tiers et
              aucune conversion ne sont utilisés pour le moment.
            </p>
          </section>
          <section>
            <h2 className="font-sora font-bold text-[1.1rem] text-ink mb-2">
              Votre choix
            </h2>
            <p>
              Vous pouvez accepter ou refuser les cookies non nécessaires à tout
              moment. Le bandeau de cookies vous le propose lors de votre première
              visite. Pour revenir sur ce choix, utilisez le lien de contact ou
              effacez le cookie de choix depuis les paramètres de votre navigateur.
            </p>
          </section>
          <section>
            <h2 className="font-sora font-bold text-[1.1rem] text-ink mb-2">
              Contrôler les cookies dans votre navigateur
            </h2>
            <p>
              Vous pouvez bloquer ou supprimer les cookies dans les paramètres de
              votre navigateur. Notez que la désactivation de cookies techniques
              peut casser certains éléments du site (session, thème).
            </p>
          </section>
          <section>
            <h2 className="font-sora font-bold text-[1.1rem] text-ink mb-2">
              Contact
            </h2>
            <p>
              Pour toute question sur les cookies ou les données :{" "}
              <a href="mailto:contact@capiegroup.com" className="text-violet-deep underline">
                contact@capiegroup.com
              </a>
              . Téléphone : {site.phones[0]}.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}