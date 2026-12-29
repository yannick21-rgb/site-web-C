import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import Header from "@/components/Header";
import ReserveForm from "@/components/ReserveForm";
import Footer from "@/components/Footer";
import Gallery from "@/components/Gallery";
import ProductCard from "@/components/ProductCard";
import {
  categoryLabel,
  categoryLabelUpper,
  formatPrice,
  originalPrice,
  parseSpecsJson,
  productHighlights,
  splitImages,
  universeLabel,
} from "@/lib/format";
import { site, waLink } from "@/lib/site";

export const dynamic = "force-dynamic";

async function getProduct(id: string) {
  return prisma.product.findUnique({ where: { id, archivedAt: null } });
}

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const product = await getProduct(params.id);
  if (!product) return { title: "Produit introuvable" };

  const title = `${product.name} — ${formatPrice(product.price)} FCFA | ${site.name}`;
  const images = splitImages(product.images).slice(0, 1);
  const imageUrl = images[0]
    ? images[0].startsWith("http")
      ? images[0]
      : `${site.url}${images[0].startsWith("/") ? "" : "/"}${images[0]}`
    : `${site.url}/og-cover.png`;
  const highlights = productHighlights(product).slice(0, 3).join(", ");
  const description = `${product.shortDescription}${highlights ? ` ${highlights}.` : ""} Disponible à Cotonou : paiement en boutique, retrait sur place ou livraison.`;

  return {
    title,
    description,
    alternates: { canonical: `/produits/${product.id}` },
    openGraph: {
      type: "website",
      title,
      description,
      url: `${site.url}/produits/${product.id}`,
      images: [{ url: imageUrl, alt: product.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

const REASSURANCE = [
  {
    title: "Garantie 12 mois",
    desc: "Défauts matériels pris en charge, SAV à Cotonou.",
    href: "/garantie",
    cta: "Voir la garantie",
  },
  {
    title: "Retrait à Cotonou",
    desc: "Deux points : Dedokpo et Segbeya.",
    href: "/retrait-livraison",
    cta: "Voir les adresses",
  },
  {
    title: "Paiement en boutique",
    desc: "Tu vérifies l'appareil avant de régler.",
    href: "/paiement",
    cta: "Comment payer",
  },
];

export default async function ProductPage({ params }: { params: { id: string } }) {
  const product = await getProduct(params.id);
  if (!product) notFound();

  const isAppliance = product.universe === "ELECTROMENAGER";
  const customSpecs = parseSpecsJson(product.specsJson);
  const stock = product.stock;
  const images = splitImages(product.images);
  const inStock = stock > 0;
  const discount = product.discount ?? 0;
  const beforePrice = originalPrice(product.price, discount);
  const savings = beforePrice !== null ? beforePrice - product.price : 0;

  const productUrl = `${site.url}/produits/${product.id}`;
  const waReserve = waLink(
    stock > 0
      ? `Bonjour, je veux réserver « ${product.name} » à ${formatPrice(product.price)} FCFA. Stock actuel : ${stock} unité${stock > 1 ? "s" : ""}. ${productUrl}`
      : `Bonjour, je suis intéressé par « ${product.name} » à ${formatPrice(product.price)} FCFA. Est-ce qu'il est disponible ? ${productUrl}`,
  );
  const waQuestion = waLink(
    `Bonjour, j'ai une question sur « ${product.name} » (${formatPrice(product.price)} FCFA) : ${productUrl}`,
  );

  let related = await prisma.product.findMany({
    where: { archivedAt: null, category: product.category, NOT: { id: product.id } },
    orderBy: { createdAt: "desc" },
    take: 3,
  });
  if (related.length === 0) {
    related = await prisma.product.findMany({
      where: { archivedAt: null, universe: product.universe, NOT: { id: product.id } },
      orderBy: { createdAt: "desc" },
      take: 3,
    });
  }
  if (related.length === 0) {
    related = await prisma.product.findMany({
      where: { archivedAt: null, NOT: { id: product.id } },
      orderBy: { createdAt: "desc" },
      take: 3,
    });
  }

  const pcSummarySpecs = (
    [
      ["Processeur", product.cpu],
      ["Carte graphique", product.gpu],
      ["Mémoire", product.ram],
      ["Stockage", product.storage],
      ["Écran", product.screen],
    ] as const
  ).filter(([, v]) => v && v.trim());

  const summarySpecs: [string, string][] = isAppliance
    ? customSpecs.slice(0, 6).map((s) => [s.label, s.value])
    : pcSummarySpecs.map(([k, v]) => [k, v]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: product.name,
        description: product.shortDescription,
        category: categoryLabelUpper(product.category),
        image: images.map((img) =>
          img.startsWith("http") ? img : `${site.url}${img.startsWith("/") ? "" : "/"}${img}`,
        ),
        offers: {
          "@type": "Offer",
          url: productUrl,
          priceCurrency: "XOF",
          price: product.price,
          availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
          itemCondition: "https://schema.org/NewCondition",
          seller: {
            "@type": "Organization",
            name: site.legalName,
            telephone: site.phones[0],
            address: {
              "@type": "PostalAddress",
              streetAddress: site.address.street,
              addressLocality: site.address.city,
              addressCountry: site.address.country,
            },
          },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: site.url },
          { "@type": "ListItem", position: 2, name: "Catalogue", item: `${site.url}/catalogue` },
          { "@type": "ListItem", position: 3, name: product.name, item: productUrl },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />

      <main>
        <nav
          aria-label="Fil d'Ariane"
          className="px-[6%] pt-5 text-[0.8rem] font-medium text-muted"
        >
          <Link href="/" className="hover:text-violet-deep">
            Accueil
          </Link>{" "}
          /{" "}
          <Link href="/catalogue" className="hover:text-violet-deep">
            Catalogue
          </Link>{" "}
          /{" "}
          <Link
            href={`/catalogue?univers=${product.universe.toLowerCase()}&cat=${product.category}`}
            className="hover:text-violet-deep"
          >
            {categoryLabel(product.category)}
          </Link>{" "}
          / <span className="text-violet-deep">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-[60px] px-[6%] pt-[32px] pb-[70px] items-start">
          <div>
            <Gallery images={images} name={product.name} />
            <div className="flex gap-[10px] mt-5 flex-wrap">
              <span className="badge-pill text-muted border border-line bg-white">
                {universeLabel(product.universe)}
              </span>
              <span className="badge-pill text-muted border border-line bg-white">Garantie 12 mois</span>
              <span className="badge-pill text-muted border border-line bg-white">Retrait à Cotonou</span>
              {isAppliance && product.category === "CLIMATISATION" && (
                <Link
                  href="/services#devis"
                  className="badge-pill bg-green/10 text-green border border-green/20 hover:bg-green/15 transition-colors"
                >
                  Pose & installation disponibles →
                </Link>
              )}
            </div>
          </div>

          <div>
            <span className="card-tag mb-4 block">
              {categoryLabelUpper(product.category)} · Neuf
            </span>
            <h1 className="font-sora font-extrabold text-[2.1rem] sm:text-[2.3rem] uppercase tracking-tight mb-[12px] leading-[1.08]">
              {product.name}
            </h1>
            <p className="text-muted text-[0.98rem] mb-[26px] leading-[1.6] max-w-[460px]">
              {product.shortDescription}
            </p>

            <div className="flex flex-wrap items-baseline gap-x-[10px] gap-y-1 mb-[18px] pb-[26px] border-b border-line">
              <span className="font-sora font-extrabold text-[2rem]">
                {formatPrice(product.price)}
              </span>
              <span className="text-muted text-[0.95rem] font-medium">FCFA</span>
              {beforePrice !== null && (
                <>
                  <span className="text-muted text-[0.95rem] line-through">
                    {formatPrice(beforePrice)} FCFA
                  </span>
                  <span className="badge-pill bg-violet-deep/10 text-violet-deep ml-1">
                    -{discount}%
                  </span>
                  <span className="w-full text-[0.82rem] font-semibold text-green">
                    Vous économisez {formatPrice(savings)} FCFA
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 mb-[26px]">
              {stock > 0 ? (
                <span className={`badge-pill ${stock <= 2 ? "stock-low" : "stock-ok"}`}>
                  <span
                    className={`inline-block w-[6px] h-[6px] rounded-full mr-1.5 ${
                      stock <= 2 ? "bg-amber-600" : "bg-green"
                    }`}
                  />
                  {stock <= 2
                    ? `Plus que ${stock} unité${stock > 1 ? "s" : ""} en stock`
                    : `${stock} unité${stock > 1 ? "s" : ""} en stock`}
                </span>
              ) : (
                <span className="badge-pill stock-out">Rupture de stock</span>
              )}
              <a
                href={waQuestion}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[0.82rem] font-semibold text-violet-deep hover:text-green transition-colors ml-auto"
              >
                Poser une question →
              </a>
            </div>

            <div className="flex flex-col sm:flex-row gap-[14px] mb-[22px]">
              <a
                href={waReserve}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary flex-1 text-center"
              >
                {stock > 0 ? "Réserver par WhatsApp" : "Demander une disponibilité"}
              </a>
              {stock > 0 ? (
                <a href="#reserver" className="btn-secondary flex-1 text-center">
                  Réserver en boutique
                </a>
              ) : (
                <Link href="/catalogue" className="btn-secondary flex-1 text-center">
                  Voir les produits en stock
                </Link>
              )}
            </div>

            <div className="grid sm:grid-cols-3 gap-3 mb-[30px]">
              {REASSURANCE.map((r) => (
                <Link
                  key={r.title}
                  href={r.href}
                  className="rounded-[16px] border border-line bg-white px-4 py-3.5 hover:border-violet-deep transition-colors"
                >
                  <div className="font-sora font-bold text-[0.84rem]">{r.title}</div>
                  <div className="text-muted text-[0.76rem] leading-[1.5] mt-1">{r.desc}</div>
                  <div className="text-[0.74rem] font-semibold text-violet-deep mt-2">{r.cta} →</div>
                </Link>
              ))}
            </div>

            <div className="bg-white border border-line rounded-[18px] px-[20px] py-[18px] text-[0.85rem] text-muted flex gap-3 items-start leading-[1.6] mb-[30px]">
              <div className="w-6 h-6 rounded-full bg-violet-deep/10 text-violet-deep border border-violet-deep/25 text-[0.8rem] font-semibold flex items-center justify-center shrink-0">
                i
              </div>
              <div>
                <strong className="text-ink">Paiement en boutique, sur place.</strong>{" "}
                Vérifie l&apos;appareil avant de payer, au Carrefour Dedokpo ou à la boutique du
                Carrefour Segbeya. Livraison et installation possibles à Cotonou sur demande.
              </div>
            </div>

            {summarySpecs.length > 0 && (
              <div className="bg-white border border-line rounded-[20px] p-[26px]">
                {summarySpecs.map(([k, v]) => (
                  <div
                    key={k}
                    className="flex justify-between gap-4 py-[12px] border-b border-line last:border-b-0 text-[0.9rem]"
                  >
                    <span className="text-muted text-[0.85rem]">{k}</span>
                    <span className="font-medium text-right">{v}</span>
                  </div>
                ))}
              </div>
            )}

            <a
              href={waQuestion}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 mt-5 text-[0.86rem] font-semibold text-violet-deep hover:text-green transition-colors"
            >
              Une hésitation sur ce modèle ? Pose ta question sur WhatsApp →
            </a>
          </div>
        </div>

        {/* FICHE TECHNIQUE COMPLÈTE */}
        {!isAppliance ? (
          <div className="px-[6%] pb-[70px]">
            <h2 className="font-sora font-bold uppercase text-[1.5rem] mb-[30px]">
              Fiche technique complète
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-[22px]">
              {(
                [
                  {
                    title: "Performance",
                    rows: [
                      ["CPU", product.cpu],
                      ["GPU", product.gpu],
                      ["RAM", product.ram],
                      ["Stockage", product.storage],
                    ],
                  },
                  {
                    title: "Affichage",
                    rows: [["Écran", product.screen]],
                  },
                  {
                    title: "Connectique & autonomie",
                    rows: [
                      ["Ports", product.connectivity],
                      ["Batterie", product.battery],
                      ["Poids", product.weight],
                    ],
                  },
                ] as const
              ).map((g) => (
                <div key={g.title} className="bg-white border border-line rounded-[20px] p-7">
                  <div className="font-semibold text-[0.72rem] text-violet-deep uppercase tracking-[1.5px] mb-4">
                    {g.title}
                  </div>
                  {g.rows
                    .filter(([, v]) => v && v.trim())
                    .map(([k, v]) => (
                      <div
                        key={k}
                        className="flex justify-between gap-3 py-[9px] border-b border-line last:border-b-0 text-[0.86rem]"
                      >
                        <span className="text-muted">{k}</span>
                        <span className="text-right font-medium">{v}</span>
                      </div>
                    ))}
                </div>
              ))}
            </div>
          </div>
        ) : (
          customSpecs.length > 0 && (
            <div className="px-[6%] pb-[70px]">
              <h2 className="font-sora font-bold uppercase text-[1.5rem] mb-[26px]">
                Caractéristiques détaillées
              </h2>
              <div className="bg-white border border-line rounded-[20px] p-7 grid sm:grid-cols-2 gap-x-10">
                {customSpecs.map((s) => (
                  <div
                    key={`${s.label}-${s.value}`}
                    className="flex justify-between gap-4 py-3 border-b border-line text-[0.88rem]"
                  >
                    <span className="text-muted">{s.label}</span>
                    <span className="font-medium text-right">{s.value}</span>
                  </div>
                ))}
              </div>
              {product.category === "CLIMATISATION" && (
                <div className="mt-5 card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="font-sora font-bold text-[1rem]">
                      Besoin de l&apos;installation à domicile ou au bureau ?
                    </div>
                    <p className="text-muted text-[0.86rem] mt-1">
                      Nos techniciens Froid & Climatisation CAPIE GROUP assurent la pose, la mise en
                      service et l&apos;entretien à Cotonou.
                    </p>
                  </div>
                  <Link href="/services?type=FROID_CLIM#devis" className="btn-secondary shrink-0 text-center text-sm">
                    Demander un devis de pose →
                  </Link>
                </div>
              )}
            </div>
          )
        )}

        <section id="reserver" className="px-[6%] pb-[70px] scroll-mt-24">
          <div className="grid items-center gap-6 rounded-[24px] border border-line bg-white p-[28px] lg:grid-cols-[1fr_auto]">
            <div>
              <span className="card-tag">
                {inStock ? "Réservation gratuite" : "Réapprovisionnement"}
              </span>
              <h2 className="font-sora font-bold uppercase text-[1.4rem] mb-3 mt-1">
                {inStock ? "Réserver ce produit" : "Être informé du retour"}
              </h2>
              <p className="text-[0.9rem] leading-[1.6] text-muted max-w-[560px]">
                {inStock ? (
                  <>
                    Laisse ton nom et ton téléphone : on te contacte pour confirmer la
                    disponibilité, le retrait à Cotonou ou la livraison. Le paiement se fait en
                    boutique. Tu peux aussi{" "}
                    <a
                      href={waReserve}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-violet-deep hover:text-green transition-colors"
                    >
                      réserver directement sur WhatsApp
                    </a>
                    .
                  </>
                ) : (
                  <>
                    Ce produit est actuellement épuisé en boutique. Contacte un conseiller pour
                    connaître la prochaine arrivée ou découvrir un modèle équivalent disponible
                    immédiatement.
                  </>
                )}
              </p>
            </div>
            <ReserveForm product={product} />
          </div>
        </section>

        {related.length > 0 && (
          <section className="px-[6%] pb-[90px]">
            <div className="flex justify-between items-end mb-8 flex-wrap gap-4">
              <div>
                <span className="card-tag">
                  {related[0].category === product.category
                    ? "Dans la même catégorie"
                    : "À découvrir aussi"}
                </span>
                <h2 className="font-sora font-bold uppercase text-[1.5rem] mt-1">
                  Autres produits disponibles
                </h2>
              </div>
              <Link href="/catalogue" className="btn-secondary text-sm">
                Tout voir
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[26px]">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
