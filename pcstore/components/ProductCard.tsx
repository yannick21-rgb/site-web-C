import Link from "next/link";
import type { Product } from "@prisma/client";
import {
  brandOf,
  categoryLabelUpper,
  formatPrice,
  initials,
  originalPrice,
  productHighlights,
  splitImages,
} from "@/lib/format";
import { waLink } from "@/lib/site";

function WhatsAppIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.5 14.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.42.25-.7.25-1.29.18-1.42-.08-.13-.28-.2-.58-.35zM12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88a9.83 9.83 0 0 1 9.88 9.89c0 5.45-4.44 9.88-9.89 9.88zm8.42-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.16-3.47-8.4z" />
    </svg>
  );
}

export default function ProductCard({ product }: { product: Product }) {
  const stock = product.stock;
  const stockClass = stock <= 0 ? "stock-out" : stock <= 2 ? "stock-low" : "stock-ok";
  const stockText = stock <= 0 ? "Rupture" : stock <= 2 ? `Plus que ${stock}` : `${stock} en stock`;
  const images = splitImages(product.images);
  const discount = product.discount ?? 0;
  const beforePrice = originalPrice(product.price, discount);
  const brand = brandOf(product.name);
  const highlights = productHighlights(product);
  const waHref = waLink(
    stock > 0
      ? `Bonjour, je suis intéressé par « ${product.name} » à ${formatPrice(product.price)} FCFA. Est-il toujours disponible ?`
      : `Bonjour, je suis intéressé par « ${product.name} » (actuellement en rupture). Savez-vous quand il sera de retour ?`,
  );

  return (
    <div className="card p-[22px] flex flex-col relative">
      {discount > 0 && (
        <div className="absolute -top-4 -right-4 z-[3] bg-white rounded-2xl px-[17px] py-[13px] shadow-[0_16px_34px_-10px_rgba(32,181,57,0.5)] border border-line">
          <span className="font-sora font-extrabold text-[1.15rem] leading-none bg-[linear-gradient(135deg,#20b539,#b5209c)] bg-clip-text text-transparent">
            -{discount}%
          </span>
        </div>
      )}
      <Link
        href={`/produits/${product.id}`}
        className="absolute inset-0 z-[1] rounded-[20px]"
        aria-label={`Voir la fiche du ${product.name}`}
      />
      <div className="relative aspect-[16/10] rounded-[16px] overflow-hidden bg-[linear-gradient(135deg,#dcefe2_0%,#ebf4ed_55%,#e6f0e8_100%)] mb-[18px] flex items-center justify-center">
        {images[0] ? (
          <img
            src={images[0]}
            alt={product.name}
            className="absolute inset-0 w-full h-full object-cover"
            width={800}
            height={500}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <>
            <div className="absolute w-[150px] h-[150px] rounded-full bg-[radial-gradient(circle,rgba(139,124,246,0.3),transparent_70%)]"></div>
            <span className="relative font-sora font-extrabold text-[2.6rem] text-[#20b539]/45 select-none">
              {initials(product.name)}
            </span>
          </>
        )}
        <span className={`badge-pill absolute top-3 right-3 ${stockClass}`}>{stockText}</span>
      </div>

      <div className="flex items-center gap-2 mb-[10px] flex-wrap">
        <span className="card-tag">
          {brand} · {categoryLabelUpper(product.category)}
        </span>
        <span className="badge-pill text-muted border border-line bg-white !text-[0.68rem]">Neuf</span>
      </div>
      <h3 className="font-sora font-bold text-[1.15rem]">{product.name}</h3>

      {highlights.length > 0 && (
        <div className="flex gap-x-2.5 gap-y-1 flex-wrap text-[0.76rem] font-medium text-muted mb-5 mt-2">
          {highlights.map((item, idx) => (
            <span key={`${item}-${idx}`} className="inline-flex items-center gap-2.5">
              {idx > 0 && <span>·</span>}
              <span>{item}</span>
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between mt-auto gap-3">
        <div className="leading-none">
          <div className="font-sora font-extrabold text-[1.25rem]">
            {formatPrice(product.price)}
            <span className="text-[0.72rem] font-semibold text-muted ml-1">FCFA</span>
          </div>
          {beforePrice !== null && (
            <div className="text-[0.75rem] font-medium text-muted line-through mt-1">
              {formatPrice(beforePrice)} FCFA
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-[2] w-11 h-11 rounded-full border border-line bg-surface-2 text-[#1a9a5c] flex items-center justify-center transition-colors hover:border-[#25D366] hover:bg-[#25D366]/10"
            aria-label={
              stock > 0
                ? `Demander le ${product.name} sur WhatsApp`
                : `Demander la disponibilité du ${product.name} sur WhatsApp`
            }
            title={stock > 0 ? "Demander sur WhatsApp" : "Demander la disponibilité"}
          >
            <WhatsAppIcon />
          </a>
          <Link
            href={`/produits/${product.id}`}
            className={`relative z-[2] w-11 h-11 rounded-full bg-lime text-lime-ink flex items-center justify-center shadow-[0_10px_20px_-6px_rgba(198,255,63,0.65)] transition-transform hover:scale-110 ${
              stock <= 0 ? "opacity-60 grayscale" : ""
            }`}
            aria-label={`Voir la fiche du ${product.name}`}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
}
