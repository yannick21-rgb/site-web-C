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
  CATEGORY_LABELS,
  CATEGORY_LABELS_UPPER,
  formatPrice,
  originalPrice,
  splitImages,
} from "@/lib/format";
import type { Category } from "@/lib/types";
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
  const description = `${product.shortDescription} ${product.cpu}, ${product.ram} de RAM, ${product.storage}. Disponible à Cotonou : paiement en boutique, retrait sur place.`;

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
    desc: "Tu vérifies la machine avant de régler.",
    href: "/paiement",
    cta: "Comment payer",
  },
];

export default async function ProductPage({ params }: { params: { id: string } }) {
  const product = await getProduct(params.id);
  if (!product) notFound();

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
      where: { archivedAt: null, NOT: { id: product.id } },
      orderBy: { createdAt: "desc" },
      take: 3,
    });
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: product.name,
        description: product.shortDescription,
        category: CATEGORY_LABELS_UPPER[product.category as Category],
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
            href={`/catalogue?usage=${product.category.toLowerCase()}`}
            className="hover:text-violet-deep"
          >
            {CATEGORY_LABELS[product.category as Category] ?? product.category}
          </Link>{" "}
          / <span className="text-violet-deep">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-[60px] px-[6%] pt-[32px] pb-[70px] items-start">
          <div>
            <Gallery images={images} name={product.name} />
            <div className="flex gap-[10px] mt-5 flex-wrap">
              <span className="badge-pill text-muted border border-line bg-white">Garantie 12 mois</span>
              <span className="badge-pill text-muted border border-line bg-white">Retrait à Cotonou</span>
              <span className="badge-pill text-muted border border-line bg-white">Paiement en boutique</span>
            </div>
          </div>

          <div>
            <span className="card-tag mb-4 block">
              {CATEGORY_LABELS_UPPER[product.category as Category]} · Neuf
            </span>
            <h1 className="font-sora font-extrabold text-[2.3rem] uppercase tracking-tight mb-[12px] leading-[1.08]">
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
                  Voir les machines en stock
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
                Vérifie la machine avant de payer, au Carrefour Dedokpo ou à la boutique
                du Carrefour Segbeya. La réservation en ligne est gratuite et sans
                engagement.
              </div>
            </div>

            <div className="bg-white border border-line rounded-[20px] p-[26px]">
              {(
                [
                  ["Processeur", product.cpu],
                  ["Carte graphique", product.gpu],
                  ["Mémoire", product.ram],
                  ["Stockage", product.storage],
                  ["Écran", product.screen],
                ] as const
              ).map(([k, v]) => (
                <div
                  key={k}
                  className="flex justify-between gap-4 py-[12px] border-b border-line last:border-b-0 text-[0.9rem]"
                >
                  <span className="text-muted text-[0.85rem]">{k}</span>
                  <span className="font-medium text-right">{v}</span>
                </div>
              ))}
            </div>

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
                {g.rows.map(([k, v]) => (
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

        <section id="reserver" className="px-[6%] pb-[70px] scroll-mt-24">
          <div className="grid items-center gap-6 rounded-[24px] border border-line bg-white p-[28px] lg:grid-cols-[1fr_auto]">
            <div>
              <span className="card-tag">
                {inStock ? "Réservation gratuite" : "Réapprovisionnement"}
              </span>
              <h2 className="font-sora font-bold uppercase text-[1.4rem] mb-3 mt-1">
                {inStock ? "Réserver cette machine" : "Être informé du retour"}
              </h2>
              <p className="text-[0.9rem] leading-[1.6] text-muted max-w-[560px]">
                {inStock ? (
                  <>
                    Laisse ton nom et ton téléphone : on te contacte pour confirmer la
                    disponibilité et le retrait à Cotonou. Le paiement se fait en boutique.
                    Tu peux aussi{" "}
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
                    Cette machine est actuellement épuisée en boutique. Contacte un
                    conseiller pour connaître la prochaine arrivée ou découvrir une
                    alternative équivalente disponible immédiatement.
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
                  {related[0].category === product.category ? "Dans la même catégorie" : "À découvrir aussi"}
                </span>
                <h2 className="font-sora font-bold uppercase text-[1.5rem] mt-1">
                  Autres machines disponibles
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
