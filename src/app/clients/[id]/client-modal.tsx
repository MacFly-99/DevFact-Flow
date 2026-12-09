"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Building2,
  Mail,
  Phone,
  FileText,
  FileCheck,
  Trash2,
} from "lucide-react";
import { deleteClient } from "../actions";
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

type ClientWithStats = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  companyName: string | null;
  _count: { quotes: number; invoices: number };
};

export function ClientModal({ client }: { client: ClientWithStats }) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleDelete = () => {
    startTransition(async () => {
      try {
        await deleteClient(client.id);
        toast.success("Client supprimé");
        setOpen(false);
        router.refresh();
      } catch (error) {
        toast.error("Suppression impossible", {
          description:
            error instanceof Error ? error.message : "Une erreur est survenue.",
        });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div className="bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 hover:border-brand-accent/50 transition-all duration-200 group">
        <DialogTrigger
          nativeButton={false}
          render={
            <div className="p-4 w-full cursor-pointer flex flex-col md:flex-row justify-between items-start md:items-center gap-3 md:gap-0">
              <div className="flex-1">
                {client.companyName && (
                  <p className="text-xs text-brand-accent font-semibold uppercase tracking-wider mb-1 group-hover:text-brand-accent/80 transition-colors">
                    {client.companyName}
                  </p>
                )}
                <h3 className="font-bold text-xl text-text-main">
                  {client.name}
                </h3>
                <p className="text-text-muted text-sm">{client.email}</p>
              </div>
              <div className="text-sm text-brand-accent font-mono bg-brand-accent/10 px-2 py-1 rounded md:bg-transparent md:p-0">
                {client.phone || "Pas de téléphone"}
              </div>
            </div>
          }
        />
      </div>

      <DialogContent className="bg-brand-night border-white/10 text-text-main sm:max-w-106.25">
        <DialogHeader className="flex flex-row items-center justify-between pb-2 border-b border-white/10 pr-8">
          <DialogTitle className="text-2xl">
            {client.companyName || client.name}
          </DialogTitle>

          <AlertDialog>
            <AlertDialogTrigger
              render={
                <button
                  className="p-2 text-red-400 hover:bg-red-500/10 rounded-md transition-colors cursor-pointer"
                  title="Supprimer le client"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              }
            />
            <AlertDialogContent className="bg-brand-night border-red-500/30 border-2 text-text-main">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-red-400">
                  Supprimer ce client ?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-text-muted">
                  <span className="block mb-2">
                    Êtes-vous sûr de vouloir supprimer{" "}
                    <strong className="text-white">{client.name}</strong> ?
                  </span>
                  <span className="block text-sm">
                    Cette action supprimera également tous ses devis et factures
                    en cours.
                  </span>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="bg-white/5 border-white/10 text-white hover:bg-white/10">
                  Annuler
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={(e) => {
                    e.preventDefault();
                    handleDelete();
                  }}
                  disabled={isPending}
                  className="bg-red-500 hover:bg-red-600 text-white font-bold"
                >
                  {isPending ? "Suppression..." : "Supprimer définitivement"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          <div className="bg-black/20 p-4 rounded-lg border border-white/5 space-y-3">
            <div className="flex items-center gap-3">
              <Building2 className="h-4 w-4 text-text-muted" />
              <div>
                <p className="text-xs text-text-muted">Entreprise</p>
                <p className="font-medium">
                  {client.companyName || "Non renseignée"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-text-muted" />
              <div>
                <p className="text-xs text-text-muted">Email</p>
                <p className="font-medium">{client.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-text-muted" />
              <div>
                <p className="text-xs text-text-muted">Téléphone</p>
                <p className="font-medium">{client.phone || "Non renseigné"}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/quotes"
              className="bg-white/5 p-3 rounded-lg text-center border border-white/5 hover:bg-white/10 hover:border-purple-500/30 transition-all group block"
            >
              <FileText className="h-5 w-5 text-purple-400 mx-auto mb-1 group-hover:scale-110 transition-transform" />
              <p className="text-xs text-text-muted">Devis</p>
              <p className="text-xl font-bold">{client._count.quotes}</p>
            </Link>
            <Link
              href="/invoices"
              className="bg-white/5 p-3 rounded-lg text-center border border-white/5 hover:bg-white/10 hover:border-orange-500/30 transition-all group block"
            >
              <FileCheck className="h-5 w-5 text-orange-400 mx-auto mb-1 group-hover:scale-110 transition-transform" />
              <p className="text-xs text-text-muted">Factures</p>
              <p className="text-xl font-bold">{client._count.invoices}</p>
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
