"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { waLink } from "@/lib/site";
import { PC_USAGES, type PcUsage } from "@/lib/usages";

const OTHER_USAGE: PcUsage = {
  slug: "autre",
  label: "Autre besoin",
  hint: "Serveur, trading, logiciel métier…",
  description: "",
  category: "BUREAUTIQUE",
  advice:
    "Décris ton usage et les logiciels que tu dois faire tourner à un conseiller : on te dira ce qui tient la route dans ton budget, même si la machine n'est pas dans le catalogue.",
};

const ALL_USAGES: PcUsage[] = [...PC_USAGES, OTHER_USAGE];

const BUDGETS = [
  {
    key: "low",
    label: "Moins de 300 000 F",
    hint: "Usage quotidien, budget maîtrisé",
  },
  {
    key: "mid",
    label: "300 000 – 600 000 F",
    hint: "Le bon compromis",
  },
  {
    key: "high",
    label: "600 000 – 1 000 000 F",
    hint: "Machines plus costaudes",
  },
  {
    key: "top",
    label: "Plus de 1 000 000 F",
    hint: "Haut de gamme",
  },
] as const;

type Step = "usage" | "budget" | "result";

function SparkleIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3.5 13.9 9.1 19.5 11 13.9 12.9 12 18.5 10.1 12.9 4.5 11 10.1 9.1 12 3.5Z" />
      <path d="M18.5 3.5v3M17 5h3M5.5 16.5v3M4 18h3" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

function WhatsAppIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.5 14.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.42.25-.7.25-1.29.18-1.42-.08-.13-.28-.2-.58-.35zM12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88a9.83 9.83 0 0 1 9.88 9.89c0 5.45-4.44 9.88-9.89 9.88zm8.42-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.16-3.47-8.4z" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export default function AssistantBubble() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("usage");
  const [usageSlug, setUsageSlug] = useState("");
  const [budgetKey, setBudgetKey] = useState("");
  const [cookieOpen, setCookieOpen] = useState(false);

  const usage = ALL_USAGES.find((u) => u.slug === usageSlug);
  const budget = BUDGETS.find((b) => b.key === budgetKey);
  const stepIndex = step === "usage" ? 0 : step === "budget" ? 1 : 2;

  useEffect(() => {
    const sync = () => {
      try {
        setCookieOpen(!localStorage.getItem("cookies-preferences"));
      } catch {
        setCookieOpen(false);
      }
    };
    sync();
    window.addEventListener("cookies:consent", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("cookies:consent", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const reset = () => {
    setStep("usage");
    setUsageSlug("");
    setBudgetKey("");
  };

  const waMessage =
    usage && budget
      ? `Bonjour, je viens de passer par l'assistant CAPIE. Usage : ${usage.label}. Budget : ${budget.label}. Pouvez-vous me conseiller une machine ?`
      : "Bonjour, je cherche un ordinateur à Cotonou. Quelles sont vos disponibilités ?";

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-modal="false"
          aria-labelledby="assistant-title"
          className={`assistant-panel-in fixed left-4 right-4 z-[120] flex flex-col overflow-hidden rounded-[24px] border border-line bg-bg shadow-[0_30px_80px_-24px_rgba(16,29,21,0.55)] md:bottom-6 md:left-auto md:right-[196px] md:max-h-[min(80vh,640px)] md:w-[420px] ${
            cookieOpen
              ? "bottom-[230px] max-h-[calc(100dvh-246px)]"
              : "bottom-[138px] max-h-[calc(100dvh-154px)]"
          }`}
        >
            <div className="relative overflow-hidden bg-navy px-5 pb-4 pt-5 text-white">
              <div className="pointer-events-none absolute -right-12 -top-14 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(198,255,63,0.26),transparent_65%)]" />
              <div className="pointer-events-none absolute -bottom-20 -left-12 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(181,32,156,0.32),transparent_65%)]" />
              <div className="relative flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#c6ff3f,#20b539)] text-lime-ink shadow-[0_10px_24px_-10px_rgba(198,255,63,0.85)]">
                  <SparkleIcon size={21} />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 id="assistant-title" className="font-sora text-[1rem] font-bold leading-tight">
                    Assistant CAPIE
                  </h2>
                  <p className="mt-1 flex items-center gap-1.5 text-[0.72rem] text-white/60">
                    <span className="h-1.5 w-1.5 rounded-full bg-lime" />
                    Conseil PC · Cotonou
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Fermer l'assistant"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                >
                  <CloseIcon />
                </button>
              </div>
              <div className="relative mt-4 flex gap-1.5" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className={`h-1 flex-1 rounded-full transition-colors ${
                      i <= stepIndex ? "bg-lime" : "bg-white/15"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto bg-bg p-5">
              {step === "usage" && (
                <>
                  <div className="rounded-[18px] rounded-tl-md border border-line bg-white p-4 shadow-[0_14px_30px_-24px_rgba(16,29,21,0.5)]">
                    <p className="font-sora text-[0.92rem] font-bold text-ink">
                      Quel est ton usage ?
                    </p>
                    <p className="mt-1 text-[0.78rem] leading-[1.55] text-muted">
                      Choisis une option : on filtre le catalogue et on te donne les
                      critères qui comptent vraiment.
                    </p>
                  </div>
                  <div className="mt-4 grid gap-2">
                    {ALL_USAGES.map((item) => (
                      <button
                        key={item.slug}
                        type="button"
                        onClick={() => {
                          setUsageSlug(item.slug);
                          setStep("budget");
                        }}
                        className={`group flex items-center justify-between gap-3 rounded-2xl border border-line px-4 py-3 text-left transition-all hover:-translate-y-0.5 hover:border-violet-deep hover:shadow-[0_14px_30px_-22px_rgba(181,32,156,0.55)] ${
                          item.slug === "autre" ? "border-dashed bg-surface-2/70" : "bg-white"
                        }`}
                      >
                        <span>
                          <span className="block text-[0.86rem] font-semibold text-ink">
                            {item.label}
                          </span>
                          <span className="mt-0.5 block text-[0.72rem] text-muted">
                            {item.hint}
                          </span>
                        </span>
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-2 text-muted transition-colors group-hover:bg-violet-deep group-hover:text-white">
                          <ArrowIcon />
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {step === "budget" && usage && (
                <>
                  <div className="space-y-3">
                    <div className="ml-auto w-fit max-w-[80%] rounded-[18px] rounded-br-md bg-violet-deep px-4 py-2.5 text-[0.82rem] font-semibold text-white">
                      {usage.label}
                    </div>
                    <div className="rounded-[18px] rounded-tl-md border border-line bg-white p-4 shadow-[0_14px_30px_-24px_rgba(16,29,21,0.5)]">
                      <p className="font-sora text-[0.92rem] font-bold text-ink">
                        Et ton budget ?
                      </p>
                      <p className="mt-1 text-[0.78rem] leading-[1.55] text-muted">
                        Un ordre de grandeur suffit : on filtrera les machines dans ta
                        fourchette.
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-2">
                    {BUDGETS.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => {
                          setBudgetKey(item.key);
                          setStep("result");
                        }}
                        className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-left transition-all hover:-translate-y-0.5 hover:border-violet-deep hover:shadow-[0_14px_30px_-22px_rgba(181,32,156,0.55)]"
                      >
                        <span>
                          <span className="block text-[0.86rem] font-semibold text-ink">
                            {item.label}
                          </span>
                          <span className="mt-0.5 block text-[0.72rem] text-muted">
                            {item.hint}
                          </span>
                        </span>
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-2 text-muted transition-colors group-hover:bg-violet-deep group-hover:text-white">
                          <ArrowIcon />
                        </span>
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep("usage")}
                    className="mt-4 inline-flex items-center gap-1.5 text-[0.76rem] font-medium text-muted transition-colors hover:text-violet-deep"
                  >
                    <span aria-hidden="true">←</span> Changer d&apos;usage
                  </button>
                </>
              )}

              {step === "result" && usage && budget && (
                <>
                  <div className="space-y-3">
                    <div className="ml-auto w-fit max-w-[85%] rounded-[18px] rounded-br-md bg-violet-deep px-4 py-2.5 text-[0.82rem] font-semibold text-white">
                      {usage.label} · {budget.label}
                    </div>
                    <div className="rounded-[18px] rounded-tl-md border border-line bg-white p-4 shadow-[0_14px_30px_-24px_rgba(16,29,21,0.5)]">
                      <span className="card-tag !text-[0.62rem]">Ta recommandation</span>
                      <p className="mt-1.5 font-sora text-[0.9rem] font-bold leading-[1.4] text-ink">
                        {usage.slug === "autre"
                          ? "Un besoin à préciser ensemble"
                          : `Les critères à regarder pour ${usage.label.toLowerCase()}`}
                      </p>
                      <p className="mt-1.5 text-[0.78rem] leading-[1.6] text-muted">
                        {usage.advice}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-[20px] border border-line bg-white p-4 shadow-[0_18px_40px_-30px_rgba(16,29,21,0.55)]">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <div className="card-tag !text-[0.62rem]">Usage</div>
                        <div className="mt-1 font-sora text-[0.82rem] font-bold text-ink">
                          {usage.label}
                        </div>
                      </div>
                      <div>
                        <div className="card-tag !text-[0.62rem]">Budget</div>
                        <div className="mt-1 font-sora text-[0.82rem] font-bold text-ink">
                          {budget.label}
                        </div>
                      </div>
                    </div>
                    <Link
                      href={
                        usage.slug === "autre"
                          ? `/catalogue?budget=${budget.key}`
                          : `/catalogue?usage=${usage.slug}&budget=${budget.key}`
                      }
                      onClick={() => setOpen(false)}
                      className="btn-primary mt-4 w-full !py-3 text-center"
                    >
                      {usage.slug === "autre" ? "Parcourir le catalogue" : "Voir les machines adaptées"}
                    </Link>
                    <a
                      href={waLink(waMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary mt-2 flex w-full items-center justify-center gap-2 !py-3 text-center !text-[0.88rem]"
                    >
                      <WhatsAppIcon size={16} />
                      Discuter sur WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={reset}
                      className="mt-3 w-full text-center text-[0.74rem] font-medium text-muted underline underline-offset-2 transition-colors hover:text-violet-deep"
                    >
                      Recommencer
                    </button>
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-line bg-white/70 px-5 py-3 text-[0.68rem] text-muted">
              <span className="font-semibold">CAPIE GROUP · Cotonou</span>
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-green" />
                Conseil sans engagement
              </span>
            </div>
        </div>
      )}

      <div
        className={`fixed right-4 z-[110] flex flex-col items-end gap-2.5 transition-[bottom] duration-300 md:right-6 ${
          cookieOpen ? "bottom-[112px] md:bottom-6" : "bottom-5 md:bottom-6"
        }`}
      >
        <a
          href={waLink(
            "Bonjour, je cherche un ordinateur à Cotonou. Quelles sont vos disponibilités ?",
          )}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contacter CAPIE GROUP sur WhatsApp"
          className="group flex items-center gap-2 rounded-full border border-line bg-surface p-1.5 pr-1.5 shadow-[0_14px_34px_-18px_rgba(16,29,21,0.55)] transition-all hover:-translate-y-0.5 hover:border-[#25D366]/60 sm:pr-4"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_6px_14px_-6px_rgba(37,211,102,0.85)]">
            <WhatsAppIcon size={18} />
          </span>
          <span className="hidden text-[0.8rem] font-semibold text-ink sm:block">
            WhatsApp
          </span>
        </a>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? "Fermer l'assistant" : "Ouvrir l'assistant"}
          aria-expanded={open}
          className="group flex items-center gap-2 rounded-full border border-white/10 bg-navy p-1.5 pr-4 text-white shadow-[0_18px_40px_-14px_rgba(16,29,21,0.8)] transition-all hover:-translate-y-0.5 hover:shadow-[0_22px_44px_-14px_rgba(16,29,21,0.9)]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-lime text-lime-ink">
            {open ? <CloseIcon /> : <SparkleIcon size={19} />}
          </span>
          <span className="flex flex-col items-start leading-tight">
            <span className="font-sora text-[0.8rem] font-bold">
              {open ? "Fermer" : "Assistant PC"}
            </span>
            <span className="text-[0.62rem] font-medium text-white/55">
              {open ? "" : "2 questions"}
            </span>
          </span>
        </button>
      </div>
    </>
  );
}
