"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const KEY = "cookies-preferences";

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const sync = () => {
      let value: string | null = null;
      try {
        value = localStorage.getItem(KEY);
      } catch {}
      setVisible(!value);
    };
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("cookies:consent", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("cookies:consent", sync);
    };
  }, []);

  const choose = (value: "accepted" | "rejected") => {
    try {
      localStorage.setItem(KEY, value);
    } catch {}
    setVisible(false);
    window.dispatchEvent(new Event("cookies:consent"));
  };

  if (!visible) return null;

  return (
    <div className="fixed left-3 right-3 bottom-3 z-[120] rounded-2xl border border-line bg-white p-3 shadow-[0_24px_60px_-24px_rgba(15,15,30,0.5)] md:bottom-6 md:left-6 md:right-auto md:w-[400px]">
      <p className="text-[0.7rem] text-muted leading-[1.4]">
        <span className="font-sora font-bold text-[0.76rem] text-ink">Cookies — </span>
        techniques uniquement (session, sécurité, thème), aucun suivi publicitaire.
      </p>
      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          onClick={() => choose("accepted")}
          className="btn-primary !py-1.5 !px-4 !text-[0.72rem]"
        >
          Accepter
        </button>
        <button
          type="button"
          onClick={() => choose("rejected")}
          className="btn-secondary !py-1.5 !px-4 !text-[0.72rem]"
        >
          Refuser
        </button>
        <Link
          href="/cookies"
          className="ml-auto text-[0.72rem] font-medium text-violet-deep underline underline-offset-2"
        >
          En savoir plus
        </Link>
      </div>
    </div>
  );
}