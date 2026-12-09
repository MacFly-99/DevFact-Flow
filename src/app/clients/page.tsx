import prisma from "@/lib/prisma";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Users } from "lucide-react";
import { Metadata } from "next";
import { ClientModal } from "./[id]/client-modal";

export const metadata: Metadata = {
  title: "Mes Clients",
  robots: { index: false, follow: false },
};

export default async function ClientsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) redirect("/login");

  const clients = await prisma.client.findMany({
    where: { userId: session.user.id },
    include: {
      _count: { select: { quotes: true, invoices: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto w-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Users className="h-8 w-8 text-brand-accent" />
          Mes Clients
        </h1>
        <Link
          href="/clients/new"
          className="w-full md:w-auto text-center bg-brand-accent text-brand-night px-4 py-2 rounded-md font-bold hover:bg-brand-accent/90 transition-colors"
        >
          + Nouveau Client
        </Link>
      </div>

      {clients.length === 0 ? (
        <div className="text-center py-20 bg-white/5 rounded-xl border border-white/10">
          <p className="text-text-muted text-lg mb-4">
            Tu n&apos;as pas encore de clients.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {clients.map((client) => (
            <ClientModal key={client.id} client={client} />
          ))}
        </div>
      )}
    </div>
  );
}
