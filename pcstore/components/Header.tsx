"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import AssistantBubble from "@/components/AssistantBubble";
import CookieBanner from "@/components/CookieBanner";

const WHATSAPP_URL =
  "https://wa.me/2290160626130?text=" +
  encodeURIComponent("Bonjour CAPIE GROUP, j'ai besoin d'un renseignement (informatique, électroménager ou service) à Cotonou.");

const NAV_LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/catalogue", label: "Catalogue" },
  { href: "/services", label: "Services" },
  { href: "/garantie", label: "Garantie" },
  { href: "/faq", label: "FAQ" },
  { href: WHATSAPP_URL, label: "Contact", external: true },
];

const TICKER_ITEMS = [
  "PC portables & Électroménager neufs",
  "Services : Froid & Clim · Électricité · Bâtiment",
  "Prix en FCFA, sans surprise",
  "Retrait à Cotonou — Dedokpo & Segbeya",
  "Garantie 12 mois & SAV local",
  "WhatsApp : +229 01 60 62 61 30",
];

function MicrochipIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export default function Header() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setTheme(
      document.documentElement.getAttribute("data-theme") === "dark"
        ? "dark"
        : "light"
    );
  }, []);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch {}
    setTheme(next);
  };

  return (
    <>
      <div className="ticker" role="region" aria-label="Informations de la boutique">
        <div className="ticker-track">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, index) => (
            <span key={index} className="ticker-item">
              {item}
              <span className="ticker-dot">•</span>
            </span>
          ))}
        </div>
      </div>
      <header className="framer-nav-wrapper">
        <div className="framer-container">
          <nav className="framer-navbar">
            <Link href="/" className="flex items-center gap-3 shrink-0">
              <span className="framer-brand-badge">
                <MicrochipIcon />
              </span>
              <span className="framer-brand-text">CAPIE GROUP</span>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map((item) => {
                const active =
                  !item.external &&
                  (item.href === "/" ? pathname === "/" : pathname.startsWith(item.href));
                return item.external ? (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="framer-nav-item"
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`framer-nav-item ${active ? "active" : ""}`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                onClick={toggleTheme}
                className="btn-icon-pill"
                title="Changer de thème (Clair/Sombre)"
                aria-label="Changer de thème"
              >
                {theme === "light" ? <MoonIcon /> : <SunIcon />}
              </button>
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="btn-icon-pill md:hidden"
                title="Menu"
                aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
                aria-expanded={menuOpen}
              >
                {menuOpen ? <CloseIcon /> : <MenuIcon />}
              </button>
            </div>
          </nav>

          {menuOpen && (
            <div className="framer-mobile-menu md:hidden">
              {NAV_LINKS.map((item) =>
                item.external ? (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="framer-nav-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`framer-nav-item ${
                      (item.href === "/" ? pathname === "/" : pathname.startsWith(item.href))
                        ? "active"
                        : ""
                    }`}
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                ),
              )}
            </div>
          )}
        </div>
      </header>

      <CookieBanner />
      <AssistantBubble />
    </>
  );
}