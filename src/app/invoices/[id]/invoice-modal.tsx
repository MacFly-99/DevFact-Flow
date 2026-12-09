"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FileText, Trash2 } from "lucide-react";
import { deleteInvoice } from "../actions";
import { InvoiceStatusDropdown } from "./status-dropdown";
import { PdfDownloadButton } from "@/components/documents/pdf-download-button";
import { SendDocumentButton } from "@/components/documents/send-document-button";
import { InvoiceStatus } from "@/lib/generated/prisma/client";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

type InvoiceWithRelations = {
  id: string;
  number: string;
  status: InvoiceStatus;
  totalTTC: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  createdAt: Date;
  client: {
    name: string;
    companyName: string | null;
    email: string;
    phone: string | null;
  };
  items: {
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
  }[];
};

export function InvoiceModal({ invoice }: { invoice: InvoiceWithRelations }) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const isLocked = invoice.status === "PAID";

  // Textes pré-remplis pour l'email
  const mailSubject = `Votre facture #${invoice.number}`;
  const mailBody = `Bonjour ${invoice.client.name},\n\nVeuillez trouver ci-joint votre facture #${invoice.number}.\n\nN'hésitez pas à nous contacter si vous avez la moindre question.\n\nCordialement,`;

  const handleDelete = () => {
    startTransition(async () => {
      try {
        await deleteInvoice(invoice.id);
        toast.success("Facture supprimée.");
        setOpen(false);
        router.refresh();
      } catch (error) {
        toast.error("Erreur", {
          description:
            error instanceof Error ? error.message : "Erreur inconnue",
        });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div className="bg-white/5 rounded-lg border border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center hover:bg-white/10 hover:border-brand-accent/50 transition-all duration-200 group">
        <DialogTrigger
          nativeButton={false}
          render={
            <div className="p-4 flex-1 w-full cursor-pointer">
              <div className="flex items-center gap-3 mb-1">
                <span className="font-mono text-brand-accent bg-brand-accent/10 px-2 py-0.5 rounded text-sm group-hover:bg-brand-accent/20 transition-colors">
                  {invoice.number}
                </span>
                <h3 className="font-bold text-lg text-text-main">
                  {invoice.client.companyName || invoice.client.name}
                </h3>
              </div>
              <p className="text-xs text-text-muted">
                Créée le{" "}
                {new Date(invoice.createdAt).toLocaleDateString("fr-FR")}
              </p>
            </div>
          }
        />

        <div className="p-4 pt-0 md:pt-4 w-full md:w-auto flex md:block justify-between items-center border-t border-white/10 md:border-transparent">
          <p className="font-bold text-lg">{invoice.totalTTC.toFixed(2)} €</p>
          <InvoiceStatusDropdown
            invoiceId={invoice.id}
            currentStatus={invoice.status}
          />
        </div>
      </div>

      <DialogContent className="bg-brand-night border-white/10 text-white sm:max-w-2xl">
        <DialogHeader className="flex flex-row items-center justify-between pb-2 border-b border-white/10 pr-8">
          <DialogTitle className="text-2xl flex items-center gap-3">
            <FileText className="h-6 w-6 text-brand-accent" />
            Facture #{invoice.number}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">
                Facturé à
              </p>
              <p className="font-bold text-white">
                {invoice.client.companyName || invoice.client.name}
              </p>
              <p className="text-sm text-text-muted">{invoice.client.email}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">
                Date
              </p>
              <p className="text-sm">
                {new Date(invoice.createdAt).toLocaleDateString("fr-FR")}
              </p>
            </div>
          </div>

          <div className="w-full">
            <div className="grid grid-cols-12 gap-4 border-b border-white/10 pb-2 mb-2 text-xs font-semibold text-text-muted uppercase tracking-wider">
              <div className="col-span-6">Description</div>
              <div className="col-span-2 text-center">Qté</div>
              <div className="col-span-2 text-right">P.U.</div>
              <div className="col-span-2 text-right">Total</div>
            </div>
            {invoice.items.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-12 gap-4 py-2 border-b border-white/5 items-center text-sm"
              >
                <div className="col-span-6 font-medium text-white">
                  {item.description}
                </div>
                <div className="col-span-2 text-center text-text-muted">
                  {item.quantity}
                </div>
                <div className="col-span-2 text-right text-text-muted">
                  {item.unitPrice.toFixed(2)} €
                </div>
                <div className="col-span-2 text-right font-mono font-bold text-white">
                  {(item.quantity * item.unitPrice).toFixed(2)} €
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col md:flex-row justify-between items-end md:items-center pt-4 border-t border-white/10 gap-4">
            <div className="w-full md:w-1/2 flex flex-col gap-1 text-sm">
              <div className="flex justify-between text-text-muted">
                <span>Total HT</span>
                <span>{invoice.total.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between text-text-muted">
                <span>TVA ({invoice.taxRate}%)</span>
                <span>{invoice.taxAmount.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between text-xl font-bold text-white pt-2 border-t border-white/10 mt-1">
                <span>Total TTC</span>
                <span className="text-brand-accent">
                  {invoice.totalTTC.toFixed(2)} €
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 justify-end">
              <PdfDownloadButton id={invoice.id} type="invoice" />
              <SendDocumentButton
                email={invoice.client.email}
                subject={mailSubject}
                body={mailBody}
              />

              {!isLocked && (
                <AlertDialog>
                  <AlertDialogTrigger
                    render={
                      <button
                        disabled={isPending}
                        className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 px-4 py-2 rounded-md font-medium transition-colors"
                      >
                        <Trash2 className="h-4 w-4" /> Supprimer
                      </button>
                    }
                  />
                  <AlertDialogContent className="bg-brand-night border-red-500/30 border-2 text-text-main">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="text-red-400">
                        Supprimer cette facture ?
                      </AlertDialogTitle>
                      <AlertDialogDescription className="text-text-muted">
                        Cette action est irréversible.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="bg-white/5 border-white/10 text-white hover:bg-white/10">
                        Annuler
                      </AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleDelete}
                        className="bg-red-500 hover:bg-red-600 text-white font-bold"
                      >
                        Supprimer
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
