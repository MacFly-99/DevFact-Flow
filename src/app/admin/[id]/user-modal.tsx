"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Building2, Phone, Shield, Trash2, AlertTriangle } from "lucide-react";
import { deleteUser } from "../actions";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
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

type UserWithStats = {
  id: string;
  name: string | null;
  email: string;
  role: string;
  companyName: string | null;
  phone: string | null;
  createdAt: Date;
  _count: { clients: number; quotes: number };
};

export function UserModal({
  user,
  isCurrentUser,
}: {
  user: UserWithStats;
  isCurrentUser: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleDelete = () => {
    startTransition(async () => {
      try {
        await deleteUser(user.id);
        toast.success("Utilisateur supprimé", {
          description: `Le compte de ${user.name || user.email} a été définitivement supprimé.`,
        });
        setOpen(false);
        router.refresh();
      } catch (error) {
        toast.error("Erreur", {
          description:
            error instanceof Error
              ? error.message
              : "Impossible de supprimer l'utilisateur.",
        });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {/* La carte cliquable */}
      <DialogTrigger
        nativeButton={false}
        render={
          <div className="bg-white/5 rounded-lg border border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center p-4 hover:bg-white/10 hover:border-brand-accent/50 transition-all duration-200 group cursor-pointer w-full">
            <div>
              <p className="font-bold text-lg text-text-main group-hover:text-brand-accent transition-colors">
                {user.name || "Sans nom"}
              </p>
              <p className="text-sm text-text-muted">{user.email}</p>
            </div>

            <div className="mt-2 md:mt-0 flex items-center gap-3">
              <span
                className={cn(
                  "px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border",
                  user.role === "ADMIN"
                    ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
                    : "bg-blue-500/20 text-blue-400 border-blue-500/30",
                )}
              >
                {user.role}
              </span>
            </div>
          </div>
        }
      />

      {/* La modale de détails */}
      <DialogContent className="bg-brand-night border-white/10 text-text-main sm:max-w-125">
        <DialogHeader className="flex flex-row items-center justify-between pb-2 border-b border-white/10 pr-8">
          <DialogTitle className="text-2xl flex items-center gap-3">
            {user.name}
            {user.role === "ADMIN" && (
              <Shield className="h-5 w-5 text-amber-400" />
            )}
          </DialogTitle>

          {/* Bouton supprimer (caché si c'est l'utilisateur actuel) */}
          {!isCurrentUser && (
            <AlertDialog>
              <AlertDialogTrigger
                render={
                  <button
                    className="p-2 text-red-400 hover:bg-red-500/10 rounded-md transition-colors cursor-pointer"
                    title="Supprimer l'utilisateur"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                }
              />
              <AlertDialogContent className="bg-brand-night border-red-500/30 border-2 text-text-main">
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-red-400 flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5" /> Supprimer ce compte ?
                  </AlertDialogTitle>
                  <AlertDialogDescription className="text-text-muted">
                    <span className="block mb-2">
                      Êtes-vous sûr de vouloir supprimer{" "}
                      <strong className="text-white">
                        {user.name || user.email}
                      </strong>{" "}
                      ?
                    </span>
                    <span className="block bg-red-500/10 p-2 rounded text-red-300 text-sm">
                      Attention : Tous ses clients, devis et factures seront
                      définitivement supprimés.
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
          )}
        </DialogHeader>

        <div className="space-y-6 mt-4">
          <div className="flex justify-between items-center bg-black/20 p-4 rounded-lg border border-white/5">
            <div>
              <p className="text-xs text-text-muted mb-1">Email</p>
              <p className="font-medium">{user.email}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-text-muted mb-1">Inscrit le</p>
              <p className="font-medium">
                {new Date(user.createdAt).toLocaleDateString("fr-FR")}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white/5 p-3 rounded-lg text-center border border-white/5">
              <p className="text-text-muted text-xs mb-1">Clients</p>
              <p className="text-xl font-bold">{user._count.clients}</p>
            </div>
            <div className="bg-white/5 p-3 rounded-lg text-center border border-white/5">
              <p className="text-text-muted text-xs mb-1">Devis</p>
              <p className="text-xl font-bold">{user._count.quotes}</p>
            </div>
            <div className="bg-white/5 p-3 rounded-lg text-center border border-white/5">
              <p className="text-text-muted text-xs mb-1">Rôle</p>
              <p
                className={cn(
                  "text-sm font-bold mt-1",
                  user.role === "ADMIN" ? "text-amber-400" : "text-blue-400",
                )}
              >
                {user.role}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 bg-black/20 p-4 rounded-lg border border-white/5">
            <div>
              <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-1 flex items-center gap-2">
                <Building2 className="h-4 w-4" /> Entreprise
              </p>
              <p>{user.companyName || "Non renseignée"}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-1 flex items-center gap-2">
                <Phone className="h-4 w-4" /> Téléphone
              </p>
              <p>{user.phone || "Non renseigné"}</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
