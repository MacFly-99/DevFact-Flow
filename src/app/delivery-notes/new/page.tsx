import prisma from "@/lib/prisma";
import { DeliveryNoteForm } from "./delivery-note-form";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Créer un Bon de Livraison",
  robots: { index: false, follow: false },
};

export default async function NewDeliveryNotePage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) redirect("/login");

  const clients = await prisma.client.findMany({
    where: { userId: session.user.id },
    orderBy: { name: "asc" },
  });

  const purchaseOrders = await prisma.purchaseOrder.findMany({
    where: { userId: session.user.id, status: "CONFIRMED" }, // On ne peut lier que des BC confirmés
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto w-full">
      <Link
        href="/delivery-notes"
        className="text-brand-accent hover:underline mb-6 inline-block text-sm"
      >
        ← Retour aux bons de livraison
      </Link>

      <h1 className="text-3xl font-bold mb-8">Créer un nouveau BL</h1>

      {clients.length === 0 ? (
        <div className="bg-white/5 p-6 rounded-xl border border-white/10 text-center">
          <p className="text-text-muted mb-4">
            Tu dois d&apos;abord créer un client.
          </p>
          <Link
            href="/clients"
            className="bg-brand-accent text-brand-night px-4 py-2 rounded-md font-bold"
          >
            Créer un client
          </Link>
        </div>
      ) : (
        <DeliveryNoteForm clients={clients} purchaseOrders={purchaseOrders} />
      )}
    </div>
  );
}
