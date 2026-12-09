"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FileText,
  Trash2,
  FileCheck,
  Loader2,
  Wallet,
  TrendingUp,
  AlertCircle,
  Lock,
} from "lucide-react";
import { deleteQuote, convertToInvoice } from "../actions";
import { StatusDropdown } from "./status-dropdown";
import { PdfDownloadButton } from "@/components/documents/pdf-download-button";
import { SendDocumentButton } from "@/components/documents/send-document-button";
import { AddExpenseButton } from "@/components/expenses/add-expense-button";
import { QuoteStatus, Expense } from "@/lib/generated/prisma/client";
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

type QuoteWithRelations = {
  id: string;
  number: string;
  status: QuoteStatus;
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
  invoice: { id: string; number: string } | null;
  expenses: Expense[];
};

export function QuoteModal({ quote }: { quote: QuoteWithRelations }) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const isAccepted = quote.status === "ACCEPTED";

  const totalExpenses = quote.expenses.reduce(
    (acc, exp) => acc + exp.montant,
    0,
  );
  const netProfit = quote.totalTTC - totalExpenses;
  const isProfitable = netProfit > 0;

  // Textes pré-remplis pour l'email
  const mailSubject = `Votre devis #${quote.number}`;
  const mailBody = `Bonjour ${quote.client.name},\n\nVeuillez trouver ci-joint votre devis #${quote.number}.\n\nN'hésitez pas à nous contacter si vous avez la moindre question.\n\nCordialement,`;

  const handleConvert = () => {
    startTransition(async () => {
      try {
        const result = await convertToInvoice(quote.id);
        toast.success(result.message || "Facture générée !", {
          description: "Le devis a bien été converti.",
        });
        setOpen(false);
        router.push(`/invoices`);
        router.refresh();
      } catch (error) {
        toast.error("Erreur", {
          description:
            error instanceof Error ? error.message : "Impossible de convertir.",
        });
      }
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      try {
        await deleteQuote(quote.id);
        toast.success("Devis supprimé.");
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
                  {quote.number}
                </span>
                <h3 className="font-bold text-lg text-text-main">
                  {quote.client.companyName || quote.client.name}
                </h3>
              </div>
              <p className="text-xs text-text-muted">
                Créé le {new Date(quote.createdAt).toLocaleDateString("fr-FR")}
              </p>
            </div>
          }
        />

        <div className="p-4 pt-0 md:pt-4 w-full md:w-auto flex md:block justify-between items-center border-t border-white/10 md:border-transparent">
          <p className="font-bold text-lg">{quote.totalTTC.toFixed(2)} €</p>
          <StatusDropdown quoteId={quote.id} currentStatus={quote.status} />
        </div>
      </div>

      <DialogContent className="bg-brand-night border-white/10 text-white sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="flex flex-row items-center justify-between pb-2 border-b border-white/10 pr-8">
          <DialogTitle className="text-2xl flex items-center gap-3">
            <FileText className="h-6 w-6 text-brand-accent" />
            Devis #{quote.number}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">
                Facturé à
              </p>
              <p className="font-bold text-white">
                {quote.client.companyName || quote.client.name}
              </p>
              <p className="text-sm text-text-muted">{quote.client.email}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">
                Date
              </p>
              <p className="text-sm">
                {new Date(quote.createdAt).toLocaleDateString("fr-FR")}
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
            {quote.items.map((item) => (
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
                <span>{quote.total.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between text-text-muted">
                <span>TVA ({quote.taxRate}%)</span>
                <span>{quote.taxAmount.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between text-xl font-bold text-white pt-2 border-t border-white/10 mt-1">
                <span>Total TTC</span>
                <span className="text-brand-accent">
                  {quote.totalTTC.toFixed(2)} €
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 justify-end">
              {isAccepted &&
                (quote.invoice ? (
                  <Link
                    href={`/invoices`}
                    className="flex items-center gap-2 bg-green-500/20 border border-green-500/50 text-green-400 hover:bg-green-500/30 px-4 py-2 rounded-md font-bold transition-colors"
                  >
                    <FileCheck className="h-4 w-4" /> Voir la facture (
                    {quote.invoice.number})
                  </Link>
                ) : (
                  <button
                    onClick={handleConvert}
                    disabled={isPending}
                    className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md font-bold transition-colors disabled:opacity-50"
                  >
                    {isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <FileCheck className="h-4 w-4" />
                    )}
                    {isPending ? "Conversion..." : "Convertir en Facture"}
                  </button>
                ))}
              <PdfDownloadButton id={quote.id} type="quote" />
              <SendDocumentButton
                email={quote.client.email}
                subject={mailSubject}
                body={mailBody}
              />

              {!isAccepted && (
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
                        Supprimer ce devis ?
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

          <div className="bg-black/20 border border-white/5 rounded-xl p-4 md:p-6 mt-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Wallet className="h-5 w-5 text-brand-accent" />
                Coûts & Rentabilité
              </h3>

              {isAccepted ? (
                <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-md font-medium text-xs">
                  <Lock className="h-3 w-3" /> Dépenses verrouillées
                </div>
              ) : (
                <AddExpenseButton quoteId={quote.id} variant="outline" />
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="bg-white/5 border border-white/5 p-3 rounded-lg">
                <p className="text-xs text-text-muted mb-1">
                  Total des dépenses
                </p>
                <p className="text-lg font-bold text-red-400">
                  -{totalExpenses.toFixed(2)} €
                </p>
              </div>
              <div
                className={`p-3 rounded-lg border ${isProfitable ? "bg-green-500/10 border-green-500/20" : "bg-red-500/10 border-red-500/20"}`}
              >
                <p
                  className={`text-xs mb-1 ${isProfitable ? "text-green-400/80" : "text-red-400/80"}`}
                >
                  Bénéfice net
                </p>
                <div className="flex items-center gap-2">
                  <p
                    className={`text-lg font-bold ${isProfitable ? "text-green-400" : "text-red-400"}`}
                  >
                    {netProfit.toFixed(2)} €
                  </p>
                  {isProfitable ? (
                    <TrendingUp className="h-4 w-4 text-green-400" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-red-400" />
                  )}
                </div>
              </div>
              <div className="bg-white/5 border border-white/5 p-3 rounded-lg">
                <p className="text-xs text-text-muted mb-1">Marge</p>
                <p className="text-lg font-bold text-white">
                  {quote.totalTTC > 0
                    ? ((netProfit / quote.totalTTC) * 100).toFixed(1)
                    : 0}
                  %
                </p>
              </div>
            </div>

            {quote.expenses.length > 0 ? (
              <div className="space-y-2">
                {quote.expenses.map((exp) => (
                  <div
                    key={exp.id}
                    className="flex justify-between items-center p-2 bg-white/5 rounded-md border border-white/5 text-sm"
                  >
                    <div>
                      <p className="text-white font-medium">
                        {exp.description}
                      </p>
                      <p className="text-[10px] text-text-muted">
                        {new Date(exp.date).toLocaleDateString("fr-FR")} •{" "}
                        {exp.categorie}
                      </p>
                    </div>
                    <p className="font-mono text-red-400">
                      -{exp.montant.toFixed(2)} €
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-text-muted italic text-center py-2 bg-white/5 rounded-md">
                Aucune dépense enregistrée. Marge de 100%.
              </p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
