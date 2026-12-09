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
      <p className="text-sm text-text-muted mb-8">
        Dernière mise à jour : {new Date().toLocaleDateString("fr-FR")}
      </p>

      <div className="space-y-8 text-text-muted leading-relaxed">
        <section>
          <h2 className="text-xl font-bold text-white mb-3">
            1. Responsable du traitement
          </h2>
          <p>
            Le responsable du traitement des données est DevFact Flow. Pour
            toute question relative à vos données, vous pouvez nous contacter à
            : <strong>admin@devfact-flow.com</strong>.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-3">
            2. Données collectées
          </h2>
          <p>Nous collectons les catégories de données suivantes :</p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>
              <strong>Données d&apos;identification :</strong> Nom, prénom,
              adresse email.
            </li>
            <li>
              <strong>Données professionnelles :</strong> Nom de
              l&apos;entreprise, adresse, numéro SIRET, numéro de TVA.
            </li>
            <li>
              <strong>Données de facturation :</strong> Devis, factures,
              dépenses, coordonnées bancaires (gérées par nos prestataires de
              paiement).
            </li>
            <li>
              <strong>Données de connexion :</strong> Adresse IP, logs de
              connexion, type de navigateur.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-3">
            3. Finalités du traitement
          </h2>
          <p>Vos données sont utilisées pour :</p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>Fournir et maintenir le service DevFact Flow.</li>
            <li>Gérer votre compte utilisateur et l&apos;authentification.</li>
            <li>Générer vos devis, factures et documents PDF.</li>
            <li>
              Assurer la sécurité de la plateforme (prévention de la fraude,
              rate limiting).
            </li>
            <li>
              Vous envoyer des emails transactionnels (bienvenue,
              réinitialisation de mot de passe, envoi de factures).
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-3">
            4. Durée de conservation
          </h2>
          <p>
            Les données de votre compte sont conservées tant que votre compte
            est actif. En cas de suppression du compte, les données sont
            effacées sous 30 jours, sauf obligations légales de conservation
            (ex: factures conservées 10 ans pour la comptabilité).
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-3">
            5. Vos droits (RGPD)
          </h2>
          <p>Conformément au RGPD, vous disposez des droits suivants :</p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>
              Droit d&apos;accès, de rectification et d&apos;effacement de vos
              données.
            </li>
            <li>Droit à la limitation du traitement.</li>
            <li>Droit à la portabilité de vos données.</li>
            <li>Droit d&apos;opposition.</li>
          </ul>
          <p className="mt-2">
            Pour exercer ces droits, contactez-nous à{" "}
            <strong>admin@devfact-flow.com</strong>.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-3">6. Cookies</h2>
          <p>
            DevFact Flow utilise des cookies strictement nécessaires au
            fonctionnement de l&apos;application (maintien de la session,
            sécurité). Aucun cookie publicitaire tiers n&apos;est utilisé.
          </p>
        </section>
      </div>
    </div>
  );
}
