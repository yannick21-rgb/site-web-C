"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur de connexion.");
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur de connexion.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-[6%]">
      <form
        onSubmit={submit}
        className="w-full max-w-[400px] bg-white border border-line rounded-[28px] p-9 shadow-[0_30px_70px_-30px_rgba(107,91,216,0.5)]"
      >
        <div className="font-sora font-extrabold text-[1.2rem] mb-6">
          CAPIE GROUP{" "}
          <span className="text-muted text-[0.72rem] font-semibold uppercase tracking-[2px]">admin</span>
        </div>
        <h1 className="font-sora font-bold text-[1.4rem] mb-1">Connexion</h1>
        <p className="text-muted text-[0.85rem] mb-7">Accès réservé à l&apos;équipe CAPIE GROUP.</p>

        <div className="flex flex-col gap-4">
          <input
            type="email"
            className="field"
            placeholder="admin@pcstore.bj"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              className="field pr-[52px]"
              placeholder="Mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              title={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              className="absolute right-[14px] top-1/2 -translate-y-1/2 text-muted hover:text-ink transition-colors"
            >
              {showPassword ? (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 10 8 10 8a13.16 13.16 0 0 1-1.67 2.68" />
                  <path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 8 10 8a9.74 9.74 0 0 0 5.39-1.61" />
                  <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                  <path d="m2 2 20 20" />
                </svg>
              ) : (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 12s3-8 10-8 10 8 10 8-3 8-10 8-10-8-10-8Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {error && <div className="text-[0.82rem] font-medium text-red mt-3">{error}</div>}

        <button type="submit" className="btn-primary w-full mt-6" disabled={loading}>
          {loading ? "Connexion..." : "Se connecter"}
        </button>

        <Link
          href="/"
          className="inline-flex items-center justify-center gap-1.5 text-[0.8rem] font-medium text-muted hover:text-ink transition-colors mt-6"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5" />
            <path d="m12 19-7-7 7-7" />
          </svg>
          Retour au site
        </Link>
      </form>
    </div>
  );
}