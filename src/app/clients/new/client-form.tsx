"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../actions";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export function ClientForm() {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  async function handleSubmit(formData: FormData) {
    startTransition(async () => {
      try {
        await createClient(formData);
        toast.success("Client créé !");
        router.push("/clients");
        router.refresh();
      } catch (error) {
        toast.error("Erreur", {
          description:
            error instanceof Error
              ? error.message
              : "Impossible de créer le client.",
        });
      }
    });
  }

  return (
    <form action={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium mb-2">
          Nom de l&apos;entreprise
        </label>
        <input
          type="text"
          name="companyName"
          className="w-full bg-black/50 border border-white/20 rounded-md p-3 text-white focus:outline-none focus:border-brand-accent"
          placeholder="Ex: Acme Corp (Optionnel)"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-2">
          Nom du contact *
        </label>
        <input
          type="text"
          name="name"
          required
          className="w-full bg-black/50 border border-white/20 rounded-md p-3 text-white focus:outline-none focus:border-brand-accent"
          placeholder="Ex: Jean Dupont"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-2">Email *</label>
        <input
          type="email"
          name="email"
          required
          className="w-full bg-black/50 border border-white/20 rounded-md p-3 text-white focus:outline-none focus:border-brand-accent"
          placeholder="contact@acme.com"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-2">Téléphone</label>
        <input
          type="tel"
          name="phone"
          className="w-full bg-black/50 border border-white/20 rounded-md p-3 text-white focus:outline-none focus:border-brand-accent"
          placeholder="06 12 34 56 78 (Optionnel)"
        />
      </div>

      <div className="pt-4 border-t border-white/10">
        <button
          type="submit"
          disabled={isPending}
          className="w-full md:w-auto bg-brand-accent text-brand-night font-bold py-3 px-8 rounded-md hover:bg-brand-accent/90 transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Enregistrement...
            </>
          ) : (
            "Enregistrer le client"
          )}
        </button>
      </div>
    </form>
  );
}
