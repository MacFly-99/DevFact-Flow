"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Pencil, Trash2, Lock, Building2, Tag } from "lucide-react";
import { Expense } from "@/lib/generated/prisma/client";
import { updateExpenseAction, deleteExpenseAction } from "../actions";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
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

type ExpenseModalProps = {
  expense: Expense;
  linkedQuote?: {
    id: string;
    number: string;
    clientName: string;
    status: string;
  } | null;
};

export function ExpenseModal({ expense, linkedQuote }: ExpenseModalProps) {
  const [open, setOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isPending, startTransition] = useTransition();

  const isLocked = linkedQuote?.status === "ACCEPTED";

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      description: formData.get("description") as string,
      montant: parseFloat(formData.get("montant") as string),
      categorie: formData.get("categorie") as string,
      date: formData.get("date") as string,
    };

    startTransition(async () => {
      const result = await updateExpenseAction(
        expense.id,
        data,
        expense.quoteId,
      );
      if (result.success) {
        toast.success("Dépense modifiée !");
        setIsEditing(false);
        setOpen(false);
      } else {
        toast.error("Erreur", { description: result.error });
      }
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteExpenseAction(expense.id, expense.quoteId);
      if (result.success) {
        toast.success("Dépense supprimée !");
        setOpen(false);
      } else {
        toast.error("Erreur", { description: result.error });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div className="bg-white/5 rounded-lg border border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center hover:bg-white/10 hover:border-brand-accent/50 transition-all duration-200 group">
        <DialogTrigger
          nativeButton={false}
          render={
            <div className="p-4 flex-1 w-full cursor-pointer flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex flex-col gap-1 items-start">
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-mono text-brand-accent bg-brand-accent/10 px-2 py-0.5 rounded text-sm group-hover:bg-brand-accent/20 transition-colors">
                    {new Date(expense.date).toLocaleDateString("fr-FR")}
                  </span>
                  <h3 className="font-bold text-lg text-text-main">
                    {expense.description}
                  </h3>
                </div>

                <div className="flex items-center gap-2 mt-1">
                  <span className="bg-white/10 px-2 py-0.5 rounded-md text-xs flex items-center gap-1 text-text-muted">
                    <Tag className="h-3 w-3" /> {expense.categorie}
                  </span>

                  {linkedQuote && expense.quoteId && (
                    <span className="flex items-center gap-1 text-[10px] text-brand-accent bg-brand-accent/10 px-2 py-0.5 rounded-md border border-brand-accent/20">
                      <Building2 className="h-3 w-3" />
                      {linkedQuote.clientName} (#{linkedQuote.number})
                    </span>
                  )}
                </div>
              </div>

              <div className="text-left md:text-right w-full md:w-auto flex md:block justify-between items-center border-t md:border-t-0 border-white/10 pt-3 md:pt-0 mt-2 md:mt-0">
                <p className="font-mono text-red-400 font-bold text-lg">
                  -{expense.montant.toFixed(2)} €
                </p>
                {isLocked && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-gray-500 bg-black/20 px-2 py-0.5 rounded mt-1 md:mt-0">
                    <Lock className="h-3 w-3" /> Verrouillé
                  </span>
                )}
              </div>
            </div>
          }
        />
      </div>

      <DialogContent className="bg-brand-night border-white/10 text-white sm:max-w-md">
        <DialogHeader className="pb-2 border-b border-white/10">
          <DialogTitle className="text-xl flex items-center justify-between">
            Détails de la dépense
            {linkedQuote && expense.quoteId && (
              <Link
                href={`/quotes`}
                className="text-xs font-medium text-brand-accent bg-brand-accent/10 px-2 py-1 rounded-md hover:bg-brand-accent/20 transition-colors flex items-center gap-1"
              >
                <Building2 className="h-3 w-3" /> Voir le devis
              </Link>
            )}
          </DialogTitle>
        </DialogHeader>

        {!isEditing ? (
          <div className="space-y-4 mt-2">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-text-muted mb-1">Description</p>
                <p className="font-medium text-white">{expense.description}</p>
              </div>
              <div>
                <p className="text-xs text-text-muted mb-1">Montant</p>
                <p className="font-mono font-bold text-red-400 text-lg">
                  -{expense.montant.toFixed(2)} €
                </p>
              </div>
              <div>
                <p className="text-xs text-text-muted mb-1">Date</p>
                <p className="text-sm">
                  {new Date(expense.date).toLocaleDateString("fr-FR")}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-muted mb-1">Catégorie</p>
                <p className="text-sm bg-white/10 w-fit px-2 py-0.5 rounded-md">
                  {expense.categorie}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex justify-between items-center">
              {isLocked ? (
                <p className="text-xs text-amber-400 italic flex items-center gap-1">
                  <Lock className="h-3 w-3" /> Dépense liée à un devis accepté :
                  verrouillée.
                </p>
              ) : (
                <div className="flex gap-2 ml-auto">
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 px-4 py-2 rounded-md font-medium transition-colors cursor-pointer"
                  >
                    <Pencil className="h-4 w-4" /> Modifier
                  </button>
                  <AlertDialog>
                    <AlertDialogTrigger
                      render={
                        <button className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 px-4 py-2 rounded-md font-medium transition-colors cursor-pointer">
                          <Trash2 className="h-4 w-4" /> Supprimer
                        </button>
                      }
                    />
                    <AlertDialogContent className="bg-brand-night border-red-500/30 border-2 text-text-main">
                      <AlertDialogHeader>
                        <AlertDialogTitle className="text-red-400">
                          Supprimer cette dépense ?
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
                          onClick={(e) => {
                            e.preventDefault();
                            handleDelete();
                          }}
                          disabled={isPending}
                          className="bg-red-500 hover:bg-red-600 text-white font-bold"
                        >
                          Supprimer
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleUpdate} className="space-y-4 mt-2">
            <div>
              <label className="text-sm text-gray-400">Description</label>
              <input
                name="description"
                defaultValue={expense.description}
                required
                className="w-full bg-black/40 border border-white/10 rounded-md p-2 mt-1 text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-400">Montant (€)</label>
                <input
                  name="montant"
                  type="number"
                  step="0.01"
                  defaultValue={expense.montant}
                  required
                  className="w-full bg-black/40 border border-white/10 rounded-md p-2 mt-1 text-white"
                />
              </div>
              <div>
                <label className="text-sm text-gray-400">Date</label>
                <input
                  name="date"
                  type="date"
                  defaultValue={
                    new Date(expense.date).toISOString().split("T")[0]
                  }
                  required
                  className="w-full bg-black/40 border border-white/10 rounded-md p-2 mt-1 text-white"
                />
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-400">Catégorie</label>
              <input
                name="categorie"
                defaultValue={expense.categorie}
                required
                className="w-full bg-black/40 border border-white/10 rounded-md p-2 mt-1 text-white"
              />
            </div>
            <DialogFooter className="pt-4">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 text-sm text-gray-400 hover:text-white"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="bg-brand-accent hover:bg-brand-accent/80 text-white px-4 py-2 rounded-md font-bold disabled:opacity-50"
              >
                {isPending ? "Enregistrement..." : "Enregistrer"}
              </button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
