"use client";

import { useState, useTransition } from "react";
import { updateQuoteStatus } from "../actions";
import { QuoteStatus } from "@/lib/generated/prisma/client";
import { ChevronDown, Lock } from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export function StatusDropdown({
  quoteId,
  currentStatus,
}: {
  quoteId: string;
  currentStatus: QuoteStatus;
}) {
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  const isLocked = currentStatus === "ACCEPTED";
  const statuses: QuoteStatus[] = ["DRAFT", "SENT", "ACCEPTED", "REJECTED"];

  const getStatusColor = (status: QuoteStatus) => {
    switch (status) {
      case "ACCEPTED":
        return "bg-green-500/20 text-green-400 border-green-500/30";
      case "REJECTED":
        return "bg-red-500/20 text-red-400 border-red-500/30";
      case "SENT":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      default:
        return "bg-brand-accent/20 text-brand-accent border-brand-accent/30";
    }
  };

  // Traduction des statuts
  const getStatusLabel = (status: QuoteStatus) => {
    switch (status) {
      case "DRAFT":
        return "Brouillon";
      case "SENT":
        return "Envoyé";
      case "ACCEPTED":
        return "Accepté";
      case "REJECTED":
        return "Refusé";
      default:
        return status;
    }
  };

  const handleStatusChange = (newStatus: QuoteStatus) => {
    if (isLocked) return;
    setOpen(false);
    startTransition(async () => {
      try {
        await updateQuoteStatus(quoteId, newStatus);
        toast.success("Statut mis à jour", {
          description: `Le devis est maintenant au statut ${getStatusLabel(newStatus)}.`,
        });
      } catch (error: unknown) {
        toast.error("Erreur", {
          description:
            error instanceof Error
              ? error.message
              : "Impossible de mettre à jour le statut.",
        });
      }
    });
  };

  if (isLocked) {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-bold tracking-wider uppercase border",
          getStatusColor(currentStatus),
        )}
      >
        <Lock className="h-3 w-3" /> {getStatusLabel(currentStatus)}
      </div>
    );
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        render={
          <button
            disabled={isPending}
            className={cn(
              "inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-bold tracking-wider uppercase border transition-all cursor-pointer hover:opacity-80",
              getStatusColor(currentStatus),
              isPending && "opacity-50 cursor-wait",
            )}
          />
        }
      >
        {getStatusLabel(currentStatus)}
        <ChevronDown className="h-4 w-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="bg-[#151c2e] border-white/10 text-text-main shadow-xl w-40"
      >
        {statuses.map((status) => (
          <DropdownMenuItem
            key={status}
            onClick={() => handleStatusChange(status)}
            className={cn(
              "cursor-pointer font-medium py-2 focus:bg-white/10",
              currentStatus === status
                ? "text-brand-accent"
                : "text-text-muted hover:text-white",
            )}
          >
            {getStatusLabel(status)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
