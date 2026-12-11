import type { Metadata } from "next";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Connexion admin",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="hero-bg"></div>
      <div className="relative z-[2]">
        <LoginForm />
      </div>
    </div>
  );
}