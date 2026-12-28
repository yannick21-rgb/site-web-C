import type { ReactNode } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { site, waLink } from "@/lib/site";

export default function TrustPage({
  kicker,
  title,
  intro,
  children,
  jsonLd,
}: {
  kicker: string;
  title: string;
  intro: string;
  children: ReactNode;
  jsonLd?: object;
}) {
  const wa = waLink(
    "Bonjour, j'ai une question concernant CAPIE GROUP (garantie, retrait ou paiement).",
  );

  return (
    <div className="min-h-screen">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <Header />
      <main>
        <section className="relative overflow-hidden px-[6%] pt-[40px] pb-[34px]">
          <div className="hero-bg"></div>
          <div className="relative z-[2] max-w-[780px]">
            <span className="card-tag">{kicker}</span>
            <h1 className="font-sora font-extrabold uppercase text-[2rem] sm:text-[2.5rem] leading-[1.05] tracking-tight mt-2 mb-4">
              {title}
            </h1>
            <p className="text-muted text-[1rem] leading-[1.65] max-w-[640px]">{intro}</p>
          </div>
        </section>

        <div className="px-[6%] pb-[70px]">
          <div className="max-w-[980px] space-y-6">{children}</div>
        </div>

        <section className="px-[6%] pb-[80px]">
          <div className="max-w-[980px] card p-7 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-5 justify-between">
            <div>
              <h2 className="font-sora font-bold text-[1.15rem] uppercase mb-2">
                Une question ? Parle à un conseiller.
              </h2>
              <p className="text-muted text-[0.9rem] leading-[1.6] max-w-[480px]">
                Réponse par WhatsApp ou par téléphone : on te renseigne avant tout
                déplacement en boutique.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary text-center"
              >
                Écrire sur WhatsApp
              </a>
              <a href={`tel:${site.phones[0].replace(/\s/g, "")}`} className="btn-secondary text-center">
                Appeler la boutique
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
