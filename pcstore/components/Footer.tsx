import Link from "next/link";
import { site, waLink } from "@/lib/site";

export default function Footer() {
  const wa = waLink("Bonjour CAPIE GROUP, j'ai besoin d'un conseil (PC, électroménager ou service) à Cotonou.");

  return (
    <footer className="bg-navy text-white px-[6%] py-10 border-t border-white/10 mt-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center font-sora font-extrabold text-[0.8rem]">
              CG
            </div>
            <div>
              <div className="font-sora font-extrabold text-[1.1rem]">CAPIE GROUP</div>
              <div className="text-[0.68rem] text-white/50 font-medium uppercase tracking-[1.5px]">« SOVECOM »</div>
            </div>
          </div>
          <p className="text-white/50 text-[0.85rem] leading-[1.6] max-w-[280px]">
            Vente de matériels informatiques, électricité, bâtiment, froid et climatisation & commerces général.
          </p>
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 mt-5 text-[0.85rem] font-semibold text-lime hover:text-white transition-colors"
          >
            Écrire sur WhatsApp
            <span aria-hidden="true">→</span>
          </a>
        </div>

        <div>
          <h4 className="font-sora font-bold text-[0.72rem] text-white/40 uppercase tracking-[2px] mb-4">Navigation</h4>
          <div className="flex flex-col gap-2.5 text-[0.9rem] text-white/70">
            <Link href="/" className="hover:text-lime transition-colors">Accueil</Link>
            <Link href="/catalogue" className="hover:text-lime transition-colors">Catalogue</Link>
            <Link href="/catalogue?univers=informatique" className="hover:text-lime transition-colors">Informatique</Link>
            <Link href="/catalogue?univers=electromenager" className="hover:text-lime transition-colors">Électroménager</Link>
            <Link href="/services" className="hover:text-lime transition-colors">Services & Devis</Link>
            <Link href="/a-propos" className="hover:text-lime transition-colors">À propos</Link>
          </div>
        </div>

        <div>
          <h4 className="font-sora font-bold text-[0.72rem] text-white/40 uppercase tracking-[2px] mb-4">Aide & confiance</h4>
          <div className="flex flex-col gap-2.5 text-[0.9rem] text-white/70">
            <Link href="/garantie" className="hover:text-lime transition-colors">Garantie & SAV</Link>
            <Link href="/retrait-livraison" className="hover:text-lime transition-colors">Retrait & livraison</Link>
            <Link href="/paiement" className="hover:text-lime transition-colors">Paiement</Link>
            <Link href="/faq" className="hover:text-lime transition-colors">Questions fréquentes</Link>
            <Link href="/cgv" className="hover:text-lime transition-colors">CGV</Link>
            <Link href="/mentions-legales" className="hover:text-lime transition-colors">Mentions légales</Link>
            <Link href="/confidentialite" className="hover:text-lime transition-colors">Confidentialité</Link>
            <Link href="/cookies" className="hover:text-lime transition-colors">Cookies</Link>
          </div>
        </div>

        <div>
          <h4 className="font-sora font-bold text-[0.72rem] text-white/40 uppercase tracking-[2px] mb-4">Contact</h4>
          <div className="flex flex-col gap-2.5 text-[0.85rem] text-white/70 leading-[1.6]">
            <div>
              <div className="text-white/40 text-[0.75rem] mb-1">Siège social</div>
              {site.address.street}
              {", "}
              {site.address.city}
            </div>
            <div>
              <div className="text-white/40 text-[0.75rem] mb-1">Boutique</div>
              {site.boutique.street}
              {", "}
              {site.boutique.city}
            </div>
            {site.openingHours && (
              <div>
                <div className="text-white/40 text-[0.75rem] mb-1">Horaires</div>
                {site.openingHours}
              </div>
            )}
            {site.phones.map((phone) => (
              <a
                key={phone}
                href={`tel:${phone.replace(/\s/g, "")}`}
                className="font-semibold text-lime hover:text-white transition-colors"
              >
                {phone}
              </a>
            ))}
            <a href={`mailto:${site.email}`} className="hover:text-lime transition-colors">
              {site.email}
            </a>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-white/10 text-white/40 text-[0.78rem] flex justify-between items-center flex-wrap gap-4">
        <span>© {new Date().getFullYear()} CAPIE GROUP « SOVECOM » — Tous droits réservés</span>
        <Link
          href="/admin/login"
          className="inline-flex items-center gap-1.5 hover:text-white/70 transition-colors"
          title="Accès équipe CAPIE GROUP"
          aria-label="Accès équipe CAPIE GROUP"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="11" width="18" height="11" rx="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </Link>
        <span className="text-[0.7rem]">Cotonou, Bénin</span>
      </div>
    </footer>
  );
}
