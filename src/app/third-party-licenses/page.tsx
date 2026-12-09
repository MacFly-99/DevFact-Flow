import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Licences Tierces",
  description:
    "Liste des bibliothèques open-source utilisées par DevFact Flow.",
  robots: { index: true, follow: true },
};

export default function ThirdPartyLicensesPage() {
  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto w-full">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-brand-accent hover:text-brand-accent/80 transition-colors mb-8 text-sm font-medium"
      >
        <ArrowLeft className="h-4 w-4" /> Retour à l&apos;accueil
      </Link>

      <h1 className="text-3xl font-bold mb-8">
        Licences Tierces (Open Source)
      </h1>
      <p className="text-text-muted mb-8">
        DevFact Flow est construit sur les épaules de géants. Nous remercions
        chaleureusement tous les mainteneurs des projets open-source suivants :
      </p>

      <div className="space-y-4">
        {[
          {
            name: "Next.js",
            license: "MIT License",
            url: "https://github.com/vercel/next.js",
          },
          {
            name: "React",
            license: "MIT License",
            url: "https://github.com/facebook/react",
          },
          {
            name: "Prisma ORM",
            license: "Apache License 2.0",
            url: "https://github.com/prisma/prisma",
          },
          {
            name: "Better Auth",
            license: "MIT License",
            url: "https://github.com/better-auth/better-auth",
          },
          {
            name: "Recharts",
            license: "MIT License",
            url: "https://github.com/recharts/recharts",
          },
          {
            name: "Lucide Icons",
            license: "ISC License",
            url: "https://github.com/lucide-icons/lucide",
          },
          {
            name: "Tailwind CSS",
            license: "MIT License",
            url: "https://github.com/tailwindlabs/tailwindcss",
          },
          {
            name: "Radix UI / Base UI",
            license: "MIT License",
            url: "https://github.com/radix-ui/primitives",
          },
          {
            name: "Sonner",
            license: "MIT License",
            url: "https://github.com/emilkowalski/sonner",
          },
          {
            name: "Zod",
            license: "MIT License",
            url: "https://github.com/colinhacks/zod",
          },
        ].map((lib) => (
          <div
            key={lib.name}
            className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-white/5 border border-white/10 rounded-lg"
          >
            <div>
              <p className="font-bold text-white">{lib.name}</p>
              <p className="text-sm text-text-muted">{lib.license}</p>
            </div>
            <a
              href={lib.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-brand-accent hover:underline mt-2 sm:mt-0"
            >
              <ExternalLink className="h-4 w-4" /> Voir le dépôt
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
