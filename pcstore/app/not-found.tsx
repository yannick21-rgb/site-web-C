import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Page introuvable | CAPIE GROUP",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-1 flex items-center justify-center px-[6%] text-center py-20">
        <div>
          <div className="font-sora font-extrabold text-[3.4rem] bg-[linear-gradient(135deg,#20b539,#b5209c)] bg-clip-text text-transparent mb-4">
            404
          </div>
          <h1 className="font-sora font-bold text-[1.6rem] mb-3">Page introuvable</h1>
          <p className="text-muted mb-6">Ce produit ou cette page n&apos;existe pas (ou plus).</p>
          <Link href="/catalogue" className="btn-primary">
            Voir le catalogue
          </Link>
        </div>
      </div>
      <Footer />
    </div>
  );
}