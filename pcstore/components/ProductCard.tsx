import Link from "next/link";
import type { Product } from "@prisma/client";
import { CATEGORY_LABELS_UPPER, formatPrice, initials } from "@/lib/format";
import type { Category } from "@/lib/types";

export default function ProductCard({ product }: { product: Product }) {
  const stock = product.stock;
  const stockClass = stock <= 0 ? "stock-out" : stock <= 2 ? "stock-low" : "stock-ok";
  const stockText = stock <= 0 ? "Rupture" : `${stock} en stock`;
  const discount = product.discount ?? 0;
  const originalPrice = discount > 0 && discount < 100
    ? Math.round(product.price / (1 - discount / 100))
    : null;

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
        <div className="absolute w-[150px] h-[150px] rounded-full bg-[radial-gradient(circle,rgba(139,124,246,0.3),transparent_70%)]"></div>
        <span className="relative font-sora font-extrabold text-[2.6rem] text-[#20b539]/45 select-none">
          {initials(product.name)}
        </span>
        <span className={`badge-pill absolute top-3 right-3 ${stockClass}`}>{stockText}</span>
      </div>

      <span className="card-tag mb-[6px]">{CATEGORY_LABELS_UPPER[product.category as Category]}</span>
      <h3 className="font-sora font-bold text-[1.15rem] mb-[10px]">{product.name}</h3>

      <div className="flex gap-x-4 gap-y-1 flex-wrap text-[0.78rem] font-medium text-muted mb-5">
        <span>{product.cpu}</span>
        <span>·</span>
        <span>{product.ram}</span>
      </div>

      <div className="flex items-center justify-between mt-auto gap-3">
        <div className="leading-none">
          <div className="font-sora font-extrabold text-[1.25rem]">
            {formatPrice(product.price)}
            <span className="text-[0.72rem] font-semibold text-muted ml-1">FCFA</span>
          </div>
          {originalPrice !== null && (
            <div className="text-[0.75rem] font-medium text-muted line-through mt-1">
              {formatPrice(originalPrice)} FCFA
            </div>
          )}
        </div>
        <Link
          href={`/reserver?produit=${product.id}`}
          className={`relative z-[2] w-11 h-11 rounded-full bg-lime text-lime-ink flex items-center justify-center shadow-[0_10px_20px_-6px_rgba(198,255,63,0.65)] transition-transform hover:scale-110 ${
            stock <= 0 ? "pointer-events-none opacity-40 grayscale" : ""
          }`}
          aria-label={`Réserver le ${product.name}`}
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </Link>
      </div>
    </div>
  );
}