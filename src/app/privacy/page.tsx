import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Politique de Confidentialité",
  description:
    "Découvrez comment DevFact Flow protège vos données personnelles et respecte votre vie privée conformément au RGPD.",
  robots: { index: true, follow: true },
};

export default function PrivacyPage() {
  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto w-full">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-brand-accent hover:text-brand-accent/80 transition-colors mb-8 text-sm font-medium"
      >
        <ArrowLeft className="h-4 w-4" /> Retour à l&apos;accueil
      </Link>

      <h1 className="text-3xl font-bold mb-8">Politique de Confidentialité</h1>

      <div className="space-y-6 text-text-muted leading-relaxed">
        <section>
          <h2 className="text-xl font-bold text-white mb-3">1. Objet</h2>
          <p>
            La présente politique de confidentialité régit l&apos;utilisation du
            service DevFact Flow, une application SaaS de gestion de devis et de
            facturation avec suivi des dépenses.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-3">
            2. Accès au service
          </h2>
          <p>
            L&apos;accès au service nécessite la création d&apos;un compte
            utilisateur. L&apos;utilisateur est responsable de la
            confidentialité de ses identifiants.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-3">
            3. Données et documents
          </h2>
          <p>
            L&apos;utilisateur reste seul propriétaire des données qu&apos;il
            saisit. DevFact Flow s&apos;engage à ne pas exploiter ces données à
            des fins commerciales.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-3">
            4. Responsabilité
          </h2>
          <p>
            DevFact Flow met tout en œuvre pour assurer un service de qualité
            mais ne saurait être tenu responsable des interruptions de service
            ou des pertes de données.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-3">5. Contact</h2>
          <p>
            Pour toute question : <strong>admin@devfact-flow.com</strong>
          </p>
        </section>
      </div>
    </div>
  );
}
