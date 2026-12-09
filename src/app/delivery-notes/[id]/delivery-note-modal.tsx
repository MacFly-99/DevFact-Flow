"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FileText, Trash2, Eye } from "lucide-react";
import { deleteDeliveryNote } from "../actions";
import { DeliveryNoteStatusDropdown } from "./status-dropdown";
import { SendDocumentButton } from "@/components/documents/send-document-button";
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

type NoteWithClient = {
  id: string;
  number: string;
  status: string;
  date: Date;
  client: { name: string; companyName: string | null; email: string };
  items: { id: string; description: string; quantity: number }[];
};

export function DeliveryNoteModal({ note }: { note: NoteWithClient }) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const isLocked = note.status === "DELIVERED";

  // Textes pré-remplis pour l'email
  const mailSubject = `Votre bon de livraison #${note.number}`;
  const mailBody = `Bonjour ${note.client.name},\n\nVeuillez trouver ci-joint votre bon de livraison #${note.number}.\n\nN'hésitez pas à nous contacter si vous avez la moindre question.\n\nCordialement,`;

  const handleDelete = () => {
    startTransition(async () => {
      try {
        await deleteDeliveryNote(note.id);
        toast.success("Bon de livraison supprimé.");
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
                  {note.number}
                </span>
                <h3 className="font-bold text-lg text-text-main">
                  {note.client.companyName || note.client.name}
                </h3>
              </div>
              <p className="text-xs text-text-muted">
                Livré le {new Date(note.date).toLocaleDateString("fr-FR")}
              </p>
            </div>
          }
        />

        <div className="p-4 pt-0 md:pt-4 w-full md:w-auto flex md:block justify-between items-center border-t border-white/10 md:border-transparent">
          <DeliveryNoteStatusDropdown
            noteId={note.id}
            currentStatus={note.status}
          />
        </div>
      </div>

      <DialogContent className="bg-brand-night border-white/10 text-white sm:max-w-2xl">
        <DialogHeader className="flex flex-row items-center justify-between pb-2 border-b border-white/10 pr-8">
          <DialogTitle className="text-2xl flex items-center gap-3">
            <FileText className="h-6 w-6 text-brand-accent" />
            BL #{note.number}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">
                Client
              </p>
              <p className="font-bold text-white">
                {note.client.companyName || note.client.name}
              </p>
              <p className="text-sm text-text-muted">{note.client.email}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">
                Date
              </p>
              <p className="text-sm">
                {new Date(note.date).toLocaleDateString("fr-FR")}
              </p>
            </div>
          </div>

          <div className="w-full">
            <div className="grid grid-cols-12 gap-4 border-b border-white/10 pb-2 mb-2 text-xs font-semibold text-text-muted uppercase tracking-wider">
              <div className="col-span-10">Description</div>
              <div className="col-span-2 text-center">Qté</div>
            </div>
            {note.items.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-12 gap-4 py-2 border-b border-white/5 items-center text-sm"
              >
                <div className="col-span-10 font-medium text-white">
                  {item.description}
                </div>
                <div className="col-span-2 text-center font-mono font-bold text-white">
                  {item.quantity}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col md:flex-row justify-between items-end md:items-center pt-4 border-t border-white/10 gap-4">
            <div className="text-lg font-bold text-text-muted">
              Statut : {note.status === "DELIVERED" ? "Livré" : "En attente"}
            </div>

            <div className="flex flex-wrap gap-2 justify-end">
              <a
                href={`/api/pdf?id=${note.id}&type=delivery_note`}
                target="_blank"
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-md font-medium transition-colors cursor-pointer"
              >
                <Eye className="h-4 w-4" /> PDF
              </a>
              <SendDocumentButton
                email={note.client.email}
                subject={mailSubject}
                body={mailBody}
              />

              {!isLocked && (
                <AlertDialog>
                  <AlertDialogTrigger
                    render={
                      <button
                        disabled={isPending}
                        className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 px-4 py-2 rounded-md font-medium transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" /> Supprimer
                      </button>
                    }
                  />
                  <AlertDialogContent className="bg-brand-night border-red-500/30 border-2 text-text-main">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="text-red-400">
                        Supprimer ce BL ?
                      </AlertDialogTitle>
                      <AlertDialogDescription className="text-text-muted">
                        Cette action est irréversible.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="bg-white/5 border-white/10 text-white hover:bg-white/10 cursor-pointer">
                        Annuler
                      </AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleDelete}
                        className="bg-red-500 hover:bg-red-600 text-white font-bold cursor-pointer"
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
