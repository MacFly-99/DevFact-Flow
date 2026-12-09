import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mentions Légales",
  description:
    "Mentions légales de DevFact Flow. Informations sur l'éditeur, l'hébergement et la propriété intellectuelle.",
  robots: { index: true, follow: true },
};

export default function LegalPage() {
  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto w-full">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-brand-accent hover:text-brand-accent/80 transition-colors mb-8 text-sm font-medium"
      >
        <ArrowLeft className="h-4 w-4" /> Retour à l&apos;accueil
      </Link>

      <h1 className="text-3xl font-bold mb-8">Mentions légales</h1>

      <div className="space-y-8 text-text-muted leading-relaxed">
        <section>
          <h2 className="text-xl font-bold text-white mb-3">
            1. Éditeur du site
          </h2>
          <p>
            Le site <strong>DevFact Flow</strong> est édité par :
          </p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>Nom / Raison sociale : [Ton Nom ou Ta Société]</li>
            <li>Statut juridique : [Auto-entrepreneur / SASU / SAS]</li>
            <li>Siège social : [Ton Adresse]</li>
            <li>SIRET : [Ton Numéro SIRET]</li>
            <li>Numéro de TVA Intracommunautaire : [Ton Numéro de TVA]</li>
            <li>Directeur de la publication : [Ton Nom]</li>
            <li>Contact Email : admin@devfact-flow.com</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-3">2. Hébergement</h2>
          <p>Le site est hébergé par :</p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>
              <strong>Vercel Inc.</strong>
            </li>
            <li>440 N Barranca Ave #4133, Covina, CA 91723 - États-Unis</li>
            <li>Site web : https://vercel.com</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-3">
            3. Sous-traitants techniques
          </h2>
          <p>
            Dans le cadre de son activité, DevFact Flow fait appel aux
            sous-traitants suivants :
          </p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>
              <strong>Neon Inc.</strong> (Hébergement de la base de données -
              PostgreSQL)
            </li>
            <li>
              <strong>Upstash Inc.</strong> (Sécurité et Rate Limiting - Redis)
            </li>
            <li>
              <strong>Resend</strong> (Envoi d&apos;emails transactionnels)
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-3">
            4. Propriété intellectuelle
          </h2>
          <p>
            L&apos;ensemble du contenu de ce site (textes, images, logos, code,
            architecture) est la propriété exclusive de DevFact Flow. Toute
            reproduction, représentation, modification ou adaptation, totale ou
            partielle, est strictement interdite sans autorisation écrite
            préalable.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-3">
            5. Médiation et litiges
          </h2>
          <p>
            En cas de litige, une solution amiable sera recherchée avant toute
            action judiciaire. Le droit applicable est le droit français. Les
            tribunaux français seront seuls compétents.
          </p>
        </section>
      </div>
    </div>
  );
}
