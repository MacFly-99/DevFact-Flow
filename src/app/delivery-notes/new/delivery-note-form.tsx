"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createDeliveryNote } from "../actions";
import { toast } from "sonner";
import { Trash2, Plus, Loader2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Client = { id: string; name: string };
type PurchaseOrder = { id: string; number: string };
type Item = { description: string; quantity: number };

export function DeliveryNoteForm({
  clients,
  purchaseOrders,
}: {
  clients: Client[];
  purchaseOrders: PurchaseOrder[];
}) {
  const [items, setItems] = useState<Item[]>([
    { description: "", quantity: 1 },
  ]);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const addItem = () => setItems([...items, { description: "", quantity: 1 }]);
  const removeItem = (index: number) => {
    if (items.length > 1) setItems(items.filter((_, i) => i !== index));
  };
  const updateItem = (
    index: number,
    field: keyof Item,
    value: string | number,
  ) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  async function onSubmit(formData: FormData) {
    formData.append("items", JSON.stringify(items));

    startTransition(async () => {
      try {
        await createDeliveryNote(formData);
        toast.success("Bon de livraison créé !");
        router.push("/delivery-notes");
        router.refresh();
      } catch {
        toast.error("Erreur", { description: "Impossible de créer le BL." });
      }
    });
  }

  return (
    <form
      action={onSubmit}
      className="space-y-8 bg-white/5 p-4 md:p-8 rounded-xl border border-white/10"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label
            htmlFor="clientId"
            className="block text-sm font-medium mb-2 text-text-main"
          >
            Client *
          </label>
          <Select
            name="clientId"
            required
            items={clients.map((c) => ({ value: c.id, label: c.name }))}
          >
            <SelectTrigger className="w-full bg-black/50 border-white/20 text-white focus:ring-brand-accent h-11 transition-colors hover:border-white/40">
              <SelectValue placeholder="Sélectionnez un client..." />
            </SelectTrigger>
            <SelectContent
              alignItemWithTrigger={false}
              side="bottom"
              sideOffset={4}
              className="bg-[#151c2e] border border-white/10 text-text-main shadow-2xl rounded-lg max-h-60"
            >
              {clients.map((client) => (
                <SelectItem
                  key={client.id}
                  value={client.id}
                  className="py-3 px-4 focus:bg-brand-accent/15 focus:text-brand-accent cursor-pointer rounded-md transition-colors"
                >
                  {client.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <label
            htmlFor="purchaseOrderId"
            className="block text-sm font-medium mb-2 text-text-main"
          >
            Lier à un Bon de Commande (Optionnel)
          </label>
          <Select
            name="purchaseOrderId"
            items={[
              { value: "none", label: "Aucun" },
              ...purchaseOrders.map((po) => ({
                value: po.id,
                label: po.number,
              })),
            ]}
          >
            <SelectTrigger className="w-full bg-black/50 border-white/20 text-white focus:ring-brand-accent h-11 transition-colors hover:border-white/40">
              <SelectValue placeholder="Sélectionnez un BC..." />
            </SelectTrigger>
            <SelectContent
              alignItemWithTrigger={false}
              side="bottom"
              sideOffset={4}
              className="bg-[#151c2e] border border-white/10 text-text-main shadow-2xl rounded-lg max-h-60"
            >
              <SelectItem
                value="none"
                className="py-3 px-4 focus:bg-brand-accent/15 cursor-pointer"
              >
                Aucun
              </SelectItem>
              {purchaseOrders.map((po) => (
                <SelectItem
                  key={po.id}
                  value={po.id}
                  className="py-3 px-4 focus:bg-brand-accent/15 cursor-pointer"
                >
                  {po.number}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between items-center border-b border-white/10 pb-2 mb-4">
          <h3 className="text-lg font-bold">Articles livrés</h3>
          <button
            type="button"
            onClick={addItem}
            className="text-sm bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-md flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Ajouter une ligne
          </button>
        </div>

        <div className="hidden md:grid grid-cols-12 gap-3 mb-2 px-3 text-xs font-semibold text-text-muted uppercase tracking-wider">
          <div className="col-span-10 text-left">Description</div>
          <div className="col-span-2 text-center">Quantité</div>
        </div>

        {items.map((item, index) => (
          <div
            key={index}
            className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center bg-black/20 p-3 rounded-lg border border-white/5"
          >
            <div className="col-span-1 md:col-span-10 w-full">
              <label className="md:hidden text-xs text-text-muted mb-1 block">
                Description
              </label>
              <input
                type="text"
                placeholder="Ex: Ordinateur portable"
                value={item.description}
                onChange={(e) =>
                  updateItem(index, "description", e.target.value)
                }
                required
                className="w-full bg-transparent border border-white/20 rounded-md p-2 text-sm text-white focus:outline-none focus:border-brand-accent"
              />
            </div>
            <div className="col-span-1 md:col-span-2 flex items-center gap-4 w-full">
              <div className="flex-1">
                <label className="md:hidden text-xs text-text-muted mb-1 block">
                  Qté
                </label>
                <input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(e) =>
                    updateItem(index, "quantity", Number(e.target.value))
                  }
                  required
                  className="w-full bg-transparent border border-white/20 rounded-md p-2 text-sm text-white text-center focus:outline-none focus:border-brand-accent"
                />
              </div>
              <button
                type="button"
                onClick={() => removeItem(index)}
                disabled={items.length === 1}
                className="p-1.5 mt-5 md:mt-0 text-text-muted hover:text-red-400 disabled:opacity-30 transition-colors cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end pt-4">
        <button
          type="submit"
          disabled={isPending}
          className="w-full md:w-auto flex items-center justify-center gap-2 bg-brand-accent text-brand-night px-8 py-3 rounded-md font-bold hover:bg-brand-accent/90 transition-colors cursor-pointer disabled:opacity-50"
        >
          {isPending ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" /> Enregistrement...
            </>
          ) : (
            "Enregistrer le BL"
          )}
        </button>
      </div>
    </form>
  );
}
