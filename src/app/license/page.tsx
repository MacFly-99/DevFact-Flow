import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Licence du Logiciel",
  description: "Licence d'utilisation du logiciel DevFact Flow.",
  robots: { index: true, follow: true },
};

export default function LicensePage() {
  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto w-full">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-brand-accent hover:text-brand-accent/80 transition-colors mb-8 text-sm font-medium"
      >
        <ArrowLeft className="h-4 w-4" /> Retour à l&apos;accueil
      </Link>

      <h1 className="text-3xl font-bold mb-8">Licence du Logiciel</h1>

      <div className="space-y-6 text-text-muted leading-relaxed">
        <section>
          <h2 className="text-xl font-bold text-white mb-3">
            Licence Propriétaire
          </h2>
          <p>
            DevFact Flow est un logiciel propriétaire. Le code source,
            l&apos;architecture, le design et l&apos;ensemble des composants de
            l&apos;application sont la propriété exclusive de [Ton Nom / Ta
            Société].
          </p>
          <p className="mt-2">
            Toute utilisation, copie, modification, distribution ou revente du
            code source, sans autorisation écrite préalable, est strictement
            interdite et constitue une violation des lois sur la propriété
            intellectuelle.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-3">
            Utilisation autorisée
          </h2>
          <p>
            L&apos;accès à la plateforme est fourni sous forme de service
            (SaaS). L&apos;utilisateur bénéficie d&apos;un droit
            d&apos;utilisation non exclusif, non transférable et révocable, dans
            le cadre de son abonnement.
          </p>
        </section>
      </div>
    </div>
  );
}
