import prisma from "@/lib/prisma";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { FileText, Truck } from "lucide-react";
import { Metadata } from "next";
import { DeliveryNoteModal } from "./[id]/delivery-note-modal";

export const metadata: Metadata = {
  title: "Bons de Livraison",
  robots: { index: false, follow: false },
};

export default async function DeliveryNotesPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) redirect("/login");

  const notes = await prisma.deliveryNote.findMany({
    where: { userId: session.user.id },
    include: {
      client: { select: { name: true, companyName: true, email: true } },
      items: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto w-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Truck className="h-8 w-8 text-brand-accent" />
          Bons de Livraison
        </h1>
        <Link
          href="/delivery-notes/new"
          className="w-full md:w-auto text-center bg-brand-accent text-brand-night px-4 py-2 rounded-md font-bold hover:bg-brand-accent/90 transition-colors"
        >
          + Nouveau BL
        </Link>
      </div>

      {notes.length === 0 ? (
        <div className="text-center py-20 bg-white/5 rounded-xl border border-white/10">
          <FileText className="h-12 w-12 text-text-muted mx-auto mb-4 opacity-50" />
          <p className="text-text-muted text-lg mb-2">
            Aucun bon de livraison.
          </p>
          <p className="text-sm text-text-muted mb-6">
            Créez votre premier BL pour vos clients.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {notes.map((note) => (
            <DeliveryNoteModal key={note.id} note={note} />
          ))}
        </div>
      )}
    </div>
  );
}
