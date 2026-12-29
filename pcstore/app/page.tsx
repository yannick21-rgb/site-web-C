import Link from "next/link";
import { prisma } from "@/lib/db";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroCarousel from "@/components/HeroCarousel";
import ProductCard from "@/components/ProductCard";
import { site, waLink } from "@/lib/site";
import { PC_USAGES } from "@/lib/usages";
import { APPLIANCE_CATEGORIES } from "@/lib/types";
import { categoryLabel } from "@/lib/format";

export const dynamic = "force-dynamic";

const FEATURED_USAGES = PC_USAGES.filter((u) => u.featured);

const APPLIANCE_HINTS: Record<string, string> = {
  CLIMATISATION: "Splits Inverter et standards, pose disponible à Cotonou.",
  REFRIGERATION: "Réfrigérateurs No Frost, 2 portes et congélateurs neufs.",
  TV_AUDIO: "Smart TV Full HD et 4K UHD (VIDAA, Tizen, Android TV).",
  LAVAGE: "Machines à laver frontales automatiques économes.",
  CUISINE: "Cuisinières gaz/four inox et équipements durables.",
  PETIT_ELECTROMENAGER: "Micro-ondes, ventilateurs et essentiels du quotidien.",
};

const SERVICE_PILLARS = [
  {
    type: "FROID_CLIM",
    title: "Froid & Climatisation",
    desc: "Pose de climatiseurs split/Inverter, recharge gaz, entretien préventif et dépannage.",
  },
  {
    type: "ELECTRICITE",
    title: "Électricité bâtiment",
    desc: "Installations neuves, tableaux, mise aux normes, éclairage et dépannage rapide.",
  },
  {
    type: "BATIMENT",
    title: "Bâtiment & Travaux",
    desc: "Rénovation, aménagement, second œuvre et suivi de chantier pour particuliers et pros.",
  },
  {
    type: "INFORMATIQUE",
    title: "Maintenance & Installation PC",
    desc: "Mise en route, installation logiciels, diagnostic matériel et équipement de bureaux.",
  },
];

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
  const products = await prisma.product.findMany({
    where: { archivedAt: null },
    orderBy: { createdAt: "asc" },
  });

  const pcs = products.filter((p) => p.universe !== "ELECTROMENAGER");
  const appliances = products.filter((p) => p.universe === "ELECTROMENAGER");
  const featuredPcs = pcs.slice(0, 3);
  const featuredAppliances = appliances.slice(0, 3);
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
              <span className="card-tag mb-3 block">Cotonou · Informatique · Électroménager · Services</span>
              <h1 className="font-sora font-extrabold uppercase text-[2.1rem] sm:text-[2.8rem] lg:text-[3.2rem] leading-[1.05] tracking-tight mb-[22px]">
                Informatique, électroménager &amp;{" "}
                <span className="bg-[linear-gradient(135deg,#20b539,#b5209c)] bg-clip-text text-transparent">
                  services fiables
                </span>
                .
              </h1>
              <p className="text-muted text-[1rem] leading-[1.6] mb-[30px] max-w-[500px]">
                PC portables neufs, climatiseurs, réfrigérateurs, Smart TV et interventions
                techniques (froid, électricité, bâtiment) — prix clairs en FCFA et garantie locale à
                Cotonou.
              </p>
              <div className="flex gap-[12px] flex-wrap">
                <Link href="/catalogue" className="btn-primary">
                  Voir le catalogue
                </Link>
                <Link href="/services" className="btn-secondary">
                  Demander un devis service
                </Link>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2 mt-6 text-[0.8rem] font-medium text-muted">
                <span>✓ Produits 100 % neufs</span>
                <span>✓ Garantie 12 mois</span>
                <span>✓ Paiement en boutique</span>
                <span>✓ Techniciens à Cotonou</span>
              </div>
            </div>
            <div className="relative z-[2]">
              <HeroCarousel products={products} />
            </div>
          </div>
        </section>

        {/* ACCÈS PAR PÔLE */}
        <section className="px-[6%] pb-[48px]">
          <div className="grid md:grid-cols-3 gap-5">
            <Link href="/catalogue?univers=informatique" className="card p-6 flex flex-col group">
              <span className="badge-pill bg-green/10 text-green self-start">
                {pcs.length} modèles neufs
              </span>
              <h2 className="font-sora font-bold text-[1.2rem] mt-4 mb-2 group-hover:text-violet-deep transition-colors">
                Informatique &amp; PC
              </h2>
              <p className="text-muted text-[0.88rem] leading-[1.6] mb-4">
                Bureautique, études, développement, gaming et création — fiches vérifiées, stock
                réel.
              </p>
              <span className="mt-auto text-[0.84rem] font-semibold text-green">
                Explorer les PC →
              </span>
            </Link>

            <Link href="/catalogue?univers=electromenager" className="card p-6 flex flex-col group">
              <span className="badge-pill bg-violet-deep/10 text-violet-deep self-start">
                {appliances.length} appareils neufs
              </span>
              <h2 className="font-sora font-bold text-[1.2rem] mt-4 mb-2 group-hover:text-violet-deep transition-colors">
                Électroménager
              </h2>
              <p className="text-muted text-[0.88rem] leading-[1.6] mb-4">
                Climatiseurs Inverter, réfrigérateurs No Frost, Smart TV 4K, machines à laver et
                cuisine.
              </p>
              <span className="mt-auto text-[0.84rem] font-semibold text-violet-deep">
                Voir l&apos;électroménager →
              </span>
            </Link>

            <Link href="/services" className="card p-6 flex flex-col group">
              <span className="badge-pill bg-navy text-lime self-start">Devis gratuit</span>
              <h2 className="font-sora font-bold text-[1.2rem] mt-4 mb-2 group-hover:text-violet-deep transition-colors">
                Services &amp; Interventions
              </h2>
              <p className="text-muted text-[0.88rem] leading-[1.6] mb-4">
                Froid &amp; climatisation, électricité, bâtiment et maintenance PC par l&apos;équipe
                CAPIE GROUP.
              </p>
              <span className="mt-auto text-[0.84rem] font-semibold text-ink group-hover:text-green transition-colors">
                Demander un devis →
              </span>
            </Link>
          </div>
        </section>

        {/* SÉLECTION PC */}
        <section className="px-[6%] py-[52px] lg:py-[68px]">
          <div className="flex justify-between items-end mb-8 flex-wrap gap-4">
            <div>
              <span className="card-tag">Informatique</span>
              <h2 className="font-sora font-bold text-[1.8rem] sm:text-[2.2rem] uppercase mt-1">
                Nos PC portables neufs
              </h2>
              <p className="text-muted max-w-[480px] text-[0.95rem] mt-2">
                Des machines vérifiées avec les vraies caractéristiques — {inStockCount} produits en
                stock à Cotonou.
              </p>
            </div>
            <Link href="/catalogue?univers=informatique" className="btn-secondary text-sm">
              Tous les PC
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[26px]">
            {featuredPcs.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>

        {/* SÉLECTION ÉLECTROMÉNAGER */}
        {featuredAppliances.length > 0 && (
          <section className="px-[6%] pb-[56px] lg:pb-[72px]">
            <div className="flex justify-between items-end mb-8 flex-wrap gap-4">
              <div>
                <span className="card-tag">Électroménager</span>
                <h2 className="font-sora font-bold text-[1.8rem] sm:text-[2.2rem] uppercase mt-1">
                  Équipement maison &amp; bureau
                </h2>
                <p className="text-muted max-w-[500px] text-[0.95rem] mt-2">
                  Climatiseurs, réfrigérateurs, Smart TV, machines à laver et cuisine — neufs et
                  garantis 12 mois.
                </p>
              </div>
              <Link href="/catalogue?univers=electromenager" className="btn-secondary text-sm">
                Tout l&apos;électroménager
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[26px]">
              {featuredAppliances.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
              {APPLIANCE_CATEGORIES.map((c) => {
                const count = appliances.filter((p) => p.category === c).length;
                return (
                  <Link
                    key={c}
                    href={`/catalogue?univers=electromenager&cat=${c}`}
                    className="rounded-[18px] border border-line bg-white p-5 hover:border-violet-deep transition-colors flex flex-col"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-sora font-bold text-[0.98rem]">{categoryLabel(c)}</span>
                      <span className="text-[0.75rem] font-semibold text-violet-deep">
                        {count} modèle{count > 1 ? "s" : ""}
                      </span>
                    </div>
                    <p className="text-muted text-[0.82rem] leading-[1.55] mt-1.5">
                      {APPLIANCE_HINTS[c]}
                    </p>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* BONNES AFFAIRES */}
        {deals.length > 0 && (
          <section className="px-[6%] pb-[56px] lg:pb-[72px]">
            <div className="flex justify-between items-end mb-8 flex-wrap gap-4">
              <div>
                <span className="card-tag">Promotions</span>
                <h2 className="font-sora font-bold text-[1.8rem] sm:text-[2.2rem] uppercase mt-1">
                  Bonnes affaires
                </h2>
                <p className="text-muted max-w-[460px] text-[0.95rem] mt-2">
                  Prix réduits sur une sélection d&apos;appareils neufs, jusqu&apos;à épuisement du
                  stock.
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

        {/* NOS SERVICES */}
        <section className="px-[6%] pb-[56px] lg:pb-[72px]">
          <div className="flex justify-between items-end mb-8 flex-wrap gap-4">
            <div>
              <span className="card-tag">Prestations techniques</span>
              <h2 className="font-sora font-bold text-[1.8rem] sm:text-[2.2rem] uppercase mt-1">
                Nos services à Cotonou
              </h2>
              <p className="text-muted max-w-[540px] text-[0.95rem] mt-2">
                Au-delà de la vente, CAPIE GROUP intervient pour vos installations, dépannages et
                chantiers avec devis clair avant travaux.
              </p>
            </div>
            <Link href="/services#devis" className="btn-primary text-sm">
              Demander un devis gratuit
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-[18px]">
            {SERVICE_PILLARS.map((s) => (
              <Link
                key={s.type}
                href={`/services?type=${s.type}#devis`}
                className="card p-6 flex flex-col group"
              >
                <h3 className="font-sora font-bold text-[1.08rem] mb-2 group-hover:text-violet-deep transition-colors">
                  {s.title}
                </h3>
                <p className="text-[0.86rem] text-muted leading-[1.6] mb-4">{s.desc}</p>
                <span className="mt-auto text-[0.82rem] font-semibold text-green">
                  Demander un devis →
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* PAR USAGE PC */}
        <section className="px-[6%] pb-[64px] lg:pb-[80px]">
          <div className="mb-8">
            <span className="card-tag">Orientation PC</span>
            <h2 className="font-sora font-bold text-[1.8rem] sm:text-[2.2rem] uppercase mt-1">
              Trouver un PC selon ton usage
            </h2>
            <p className="text-muted max-w-[560px] text-[0.95rem] mt-2">
              Choisis ce que tu veux faire : on filtre le catalogue pour toi. L&apos;assistant en
              bas à droite te guide aussi sur l&apos;électroménager et les services.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-[18px]">
            {FEATURED_USAGES.map((u) => {
              const count = pcs.filter((p) => p.category === u.category).length;
              return (
                <Link
                  key={u.slug}
                  href={`/catalogue?univers=informatique&usage=${u.slug}`}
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
            Un besoin particulier (équipement d&apos;entreprise, clim multi-pièces, chantier…) ?{" "}
            <a
              href={waLink(
                "Bonjour CAPIE GROUP, j'ai un besoin spécifique (informatique, électroménager ou service). Pouvez-vous me conseiller ?",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-violet-deep hover:text-green transition-colors"
            >
              Écris-nous sur WhatsApp →
            </a>
          </p>
        </section>

        {/* CONFIANCE */}
        <section className="bg-navy text-white px-[6%] py-[48px] lg:py-[64px]">
          <h2 className="font-sora font-bold uppercase text-[1.2rem] mb-6">Pourquoi CAPIE GROUP</h2>
          <div className="grid md:grid-cols-3 gap-5 items-stretch">
            {[
              [
                "Appareils neufs vérifiés",
                "Chaque PC et appareil électroménager est neuf, contrôlé avant remise et vendu avec ses vraies caractéristiques.",
              ],
              [
                "Garantie 12 mois & SAV",
                "Suivi local à Cotonou après l'achat, avec techniciens dédiés pour la pose et l'entretien.",
              ],
              [
                "Retrait & paiement en boutique",
                "Deux points à Cotonou (Dedokpo et Segbeya), vérification avant paiement et livraison sur demande.",
              ],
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
            <Link href="/services" className="hover:text-lime transition-colors">
              Services &amp; devis →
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
