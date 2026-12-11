import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WizardForm from "@/components/WizardForm";

export const metadata: Metadata = {
  title: "Trouver mon PC — questionnaire",
  description:
    "Réponds à 2 questions sur ton usage et ton budget : le catalogue se filtre pour ne montrer que les ordinateurs qui te correspondent vraiment.",
  alternates: { canonical: "/questionnaire" },
};

export default function QuestionnairePage() {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <WizardForm />
      </main>
      <Footer />
    </div>
  );
}
