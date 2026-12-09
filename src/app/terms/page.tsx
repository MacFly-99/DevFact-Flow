import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Conditions Générales d'Utilisation",
  description:
    "Conditions Générales d'Utilisation et de Vente de la plateforme DevFact Flow.",
  robots: { index: true, follow: true },
};

export default function TermsPage() {
  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto w-full">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-brand-accent hover:text-brand-accent/80 transition-colors mb-8 text-sm font-medium"
      >
        <ArrowLeft className="h-4 w-4" /> Retour à l&apos;accueil
      </Link>

      <h1 className="text-3xl font-bold mb-8">
        Conditions Générales (CGU / CGV)
      </h1>

      <div className="space-y-8 text-text-muted leading-relaxed">
        <section>
          <h2 className="text-xl font-bold text-white mb-3">1. Objet</h2>
          <p>
            Les présentes Conditions Générales régissent l&apos;utilisation de
            la plateforme SaaS DevFact Flow. En créant un compte, vous acceptez
            sans réserve les présentes conditions.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-3">
            2. Accès au service
          </h2>
          <p>
            Le service est accessible via internet. L&apos;utilisateur est
            responsable de son équipement informatique et de sa connexion
            internet. DevFact Flow s&apos;engage à mettre tout en œuvre pour
            assurer une disponibilité du service 24h/24 et 7j/7, hors
            maintenance.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-3">
            3. Compte utilisateur
          </h2>
          <p>
            L&apos;utilisateur s&apos;engage à fournir des informations exactes
            lors de l&apos;inscription. Il est seul responsable de la
            confidentialité de ses identifiants et de toute activité effectuée
            sous son compte.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-3">
            4. Tarification et Paiement
          </h2>
          <p>
            L&apos;utilisation de DevFact Flow peut être soumise à un abonnement
            payant. Les tarifs sont indiqués en euros TTC. Le paiement est
            effectué par carte bancaire via notre prestataire sécurisé. Les
            abonnements sont renouvelés automatiquement sauf résiliation.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-3">
            5. Responsabilité
          </h2>
          <p>
            DevFact Flow ne saurait être tenu responsable des pertes de données,
            des erreurs de calcul ou des préjudices indirects résultant de
            l&apos;utilisation du service. L&apos;utilisateur reste seul
            responsable des documents (devis, factures) générés via la
            plateforme.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-3">6. Résiliation</h2>
          <p>
            L&apos;utilisateur peut supprimer son compte à tout moment depuis
            ses paramètres. DevFact Flow se réserve le droit de suspendre un
            compte en cas de violation des présentes conditions ou de
            non-paiement.
          </p>
        </section>
      </div>
    </div>
  );
}
