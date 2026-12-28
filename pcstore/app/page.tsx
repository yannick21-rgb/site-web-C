import Link from "next/link";
import { prisma } from "@/lib/db";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroCarousel from "@/components/HeroCarousel";
import ProductCard from "@/components/ProductCard";
import { site, waLink } from "@/lib/site";
import { PC_USAGES } from "@/lib/usages";

export const dynamic = "force-dynamic";

const FEATURED_USAGES = PC_USAGES.filter((u) => u.featured);

const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": "Store",
  name: site.legalName,
  url: site.url,
  description: site.description,
  telephone: site.phones,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.street,
    addressLocality: site.address.city,
    addressCountry: site.address.country,
  },
};

export default async function HomePage() {
  const products = await prisma.product.findMany({ where: { archivedAt: null }, orderBy: { createdAt: "asc" } });
  const featured = products.slice(0, 3);
  const deals = products.filter((p) => (p.discount ?? 0) > 0).slice(0, 3);
  const inStockCount = products.filter((p) => p.stock > 0).length;

  return (
    <div className="min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
      />
      <Header />

      <main>
        {/* HERO */}
        <section className="relative overflow-hidden px-[6%] pt-[32px] pb-[56px] lg:pl-[calc(6%+84px)] lg:pt-[48px]">
          <div className="hero-bg"></div>
          <div className="relative z-[2] grid lg:grid-cols-[minmax(0,1fr)_auto] gap-[56px] items-center">
            <div className="max-w-[620px]">
              <h1 className="font-sora font-extrabold uppercase text-[2.2rem] sm:text-[2.9rem] lg:text-[3.4rem] leading-[1.05] tracking-tight mb-[22px]">
                Le bon PC,
                <br />
                pas le PC par{" "}
                <span className="bg-[linear-gradient(135deg,#20b539,#b5209c)] bg-clip-text text-transparent">
                  défaut
                </span>
                .
              </h1>
              <p className="text-muted text-[1rem] leading-[1.6] mb-[32px] max-w-[480px]">
                Dis-nous ce que tu veux faire — gaming, montage, cours, business — et on te montre
                les machines qui tiennent vraiment la route pour ça.
              </p>
              <div className="flex gap-[14px] flex-wrap">
                <Link href="/catalogue" className="btn-primary">
                  Voir le catalogue
                </Link>
                <a href="tel:+2290160626130" className="btn-secondary">
                  Parler à un conseiller
                </a>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2 mt-6 text-[0.8rem] font-medium text-muted">
                <span>✓ Garantie 12 mois</span>
                <span>✓ Paiement en boutique</span>
                <span>✓ Retrait à Cotonou</span>
              </div>
            </div>
            <div className="relative z-[2]">
              <HeroCarousel products={products} />
            </div>
          </div>
        </section>

        {/* COUPS DE CŒUR */}
        <section className="px-[6%] py-[64px] lg:py-[80px]">
          <div className="flex justify-between items-end mb-8 flex-wrap gap-4">
            <div>
              <span className="card-tag">Sélection</span>
              <h2 className="font-sora font-bold text-[1.9rem] sm:text-[2.3rem] uppercase mt-1">
                Nos coups de cœur
              </h2>
              <p className="text-muted max-w-[460px] text-[0.98rem] mt-3">
                Une sélection de machines vérifiées, avec les vraies caractéristiques — pas de fiche vague.
              </p>
              <p className="text-[0.8rem] text-muted mt-2">
                {inStockCount} modèle{inStockCount > 1 ? "s" : ""} en stock à Cotonou
              </p>
            </div>
            <Link href="/catalogue" className="btn-secondary text-sm">
              Tout voir
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[26px]">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>

        {/* BONNES AFFAIRES (uniquement si des remises existent) */}
        {deals.length > 0 && (
          <section className="px-[6%] pb-[64px] lg:pb-[80px]">
            <div className="flex justify-between items-end mb-8 flex-wrap gap-4">
              <div>
                <span className="card-tag">Promotions</span>
                <h2 className="font-sora font-bold text-[1.9rem] sm:text-[2.3rem] uppercase mt-1">
                  Bonnes affaires
                </h2>
                <p className="text-muted max-w-[460px] text-[0.98rem] mt-3">
                  Prix réduits sur une sélection de machines, jusqu&apos;à épuisement du stock.
                </p>
              </div>
              <Link href="/catalogue" className="btn-secondary text-sm">
                Voir tout
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[26px]">
              {deals.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* PAR USAGE */}
        <section className="px-[6%] pb-[64px] lg:pb-[80px]">
          <div className="mb-8">
            <span className="card-tag">Orientation</span>
            <h2 className="font-sora font-bold text-[1.9rem] sm:text-[2.3rem] uppercase mt-1">
              Trouver selon ton usage
            </h2>
            <p className="text-muted max-w-[560px] text-[0.98rem] mt-3">
              Choisis ce que tu veux faire avec ta machine : on filtre le catalogue pour toi.
              L&apos;assistant en bas à droite couvre aussi les autres besoins (gestion, data,
              mobilité, musique…).
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-[18px]">
            {FEATURED_USAGES.map((u) => {
              const count = products.filter((p) => p.category === u.category).length;
              return (
                <Link
                  key={u.slug}
                  href={`/catalogue?usage=${u.slug}`}
                  className="card p-6 flex flex-col group"
                >
                  <span className="badge-pill text-violet-deep bg-violet-deep/10 self-start">
                    {count} modèle{count > 1 ? "s" : ""}
                  </span>
                  <h3 className="font-sora font-bold text-[1.1rem] mt-4 mb-2 group-hover:text-violet-deep transition-colors">
                    {u.label}
                  </h3>
                  <p className="text-[0.86rem] text-muted leading-[1.55] mb-4">{u.description}</p>
                  <span className="mt-auto text-[0.82rem] font-semibold text-green">
                    Voir les PC →
                  </span>
                </Link>
              );
            })}
          </div>
          <p className="text-muted text-[0.88rem] leading-[1.6] mt-6">
            Un usage qui n&apos;est pas dans la liste (serveur, trading, logiciel métier,
            station de travail…) ?{" "}
            <a
              href={waLink(
                "Bonjour, j'ai un usage particulier pour un PC (précisez : logiciels, budget, contraintes). Pouvez-vous me conseiller ?",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-violet-deep hover:text-green transition-colors"
            >
              Décris ton besoin sur WhatsApp →
            </a>
          </p>
        </section>

        {/* CONFIANCE */}
        <section className="bg-navy text-white px-[6%] py-[48px] lg:py-[64px]">
          <h2 className="font-sora font-bold uppercase text-[1.2rem] mb-6">Pourquoi CAPIE GROUP</h2>
          <div className="grid md:grid-cols-3 gap-5 items-stretch">
            {[
              ["Machines testées", "Chaque appareil est contrôlé avant la vente, et ses caractéristiques confirmées."],
              ["Garantie 12 mois", "Sur chaque machine, pour une tranquillité totale après l'achat."],
              ["Retrait à Cotonou", "Paiement en boutique sur place, à la remise de la machine."],
            ].map(([title, text]) => (
              <div key={title} className="bg-navy-2 border border-white/10 rounded-[24px] p-7">
                <div className="font-sora font-bold uppercase text-[1rem] mb-3">{title}</div>
                <p className="text-white/70 text-[0.92rem] leading-[1.65]">{text}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 mt-6 text-[0.82rem] font-medium text-white/70">
            <Link href="/garantie" className="hover:text-lime transition-colors">
              Détail de la garantie →
            </Link>
            <Link href="/retrait-livraison" className="hover:text-lime transition-colors">
              Points de retrait →
            </Link>
            <Link href="/paiement" className="hover:text-lime transition-colors">
              Paiement en boutique →
            </Link>
            <Link href="/faq" className="hover:text-lime transition-colors">
              Questions fréquentes →
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
