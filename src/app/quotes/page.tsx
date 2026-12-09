import prisma from "@/lib/prisma";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { FileText } from "lucide-react";
import { Metadata } from "next";
import { QuoteModal } from "./[id]/quote-modal";

export const metadata: Metadata = {
  title: "Mes Devis",
  robots: { index: false, follow: false },
};

export default async function QuotesPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) redirect("/login");

  const quotes = await prisma.quote.findMany({
    where: { userId: session.user.id },
    include: {
      client: {
        select: { name: true, companyName: true, email: true, phone: true },
      },
      items: true,
      invoice: { select: { id: true, number: true } },
      expenses: true, // <-- AJOUT CRUCIAL ICI
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto w-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <h1 className="text-3xl font-bold">Mes Devis</h1>
        <Link
          href="/quotes/new"
          className="w-full md:w-auto text-center bg-brand-accent text-brand-night px-4 py-2 rounded-md font-bold hover:bg-brand-accent/90 transition-colors"
        >
          + Nouveau Devis
        </Link>
      </div>

      {quotes.length === 0 ? (
        <div className="text-center py-20 bg-white/5 rounded-xl border border-white/10">
          <FileText className="h-12 w-12 text-text-muted mx-auto mb-4 opacity-50" />
          <p className="text-text-muted text-lg mb-2">
            Tu n&apos;as pas encore de devis.
          </p>
          <p className="text-sm text-text-muted mb-6">
            Créez votre premier devis pour le convertir en facture.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {quotes.map((quote) => (
            <QuoteModal key={quote.id} quote={quote} />
          ))}
        </div>
      )}
    </div>
  );
}
