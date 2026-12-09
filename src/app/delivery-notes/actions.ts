"use server";

import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { revalidatePath, revalidateTag } from "next/cache";
import {
  CreateDeliveryNoteSchema,
  DeliveryNoteStatusSchema,
  IdSchema,
} from "@/lib/validations";
import { limiters } from "@/lib/rate-limit";

// 1. Création d'un Bon de Livraison
export async function createDeliveryNote(formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) throw new Error("Non autorisé");

  const { success, reset } = await limiters.actions.limit(session.user.id);
  if (!success)
    throw new Error(
      `Trop de tentatives. Réessayez dans ${Math.ceil((reset - Date.now()) / 1000)} secondes.`,
    );

  const rawData = {
    clientId: formData.get("clientId"),
    purchaseOrderId: formData.get("purchaseOrderId") || null,
    items: JSON.parse(formData.get("items") as string),
  };

  const validatedFields = CreateDeliveryNoteSchema.safeParse(rawData);
  if (!validatedFields.success)
    throw new Error(validatedFields.error.issues[0].message);

  const { clientId, purchaseOrderId, items } = validatedFields.data;

  const count = await prisma.deliveryNote.count({
    where: { userId: session.user.id },
  });
  const year = new Date().getFullYear();
  const userSuffix = session.user.id.slice(0, 4).toUpperCase();
  const noteNumber = `BL-${year}-${String(count + 1).padStart(3, "0")}-${userSuffix}`;

  await prisma.deliveryNote.create({
    data: {
      number: noteNumber,
      clientId: clientId,
      purchaseOrderId: purchaseOrderId || null,
      userId: session.user.id,
      items: {
        create: items.map((item) => ({
          description: item.description,
          quantity: item.quantity,
        })),
      },
    },
  });

  revalidatePath("/delivery-notes");
  if (purchaseOrderId) revalidatePath(`/purchase-orders/${purchaseOrderId}`);
  revalidateTag("delivery-notes", "default");
  return { success: true };
}

// 2. Changement de statut (Marquer comme livré)
export async function updateDeliveryNoteStatus(
  noteId: string,
  newStatus: string,
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) throw new Error("Non autorisé");

  const { success, reset } = await limiters.actions.limit(session.user.id);
  if (!success)
    throw new Error(
      `Trop de tentatives. Réessayez dans ${Math.ceil((reset - Date.now()) / 1000)} secondes.`,
    );

  const validatedId = IdSchema.safeParse(noteId);
  const validatedStatus = DeliveryNoteStatusSchema.safeParse(newStatus);
  if (!validatedId.success || !validatedStatus.success)
    throw new Error("Données invalides.");

  const note = await prisma.deliveryNote.findFirst({
    where: { id: validatedId.data, userId: session.user.id },
  });

  if (!note) throw new Error("Bon de livraison introuvable");

  await prisma.deliveryNote.update({
    where: { id: validatedId.data },
    data: { status: validatedStatus.data },
  });

  revalidatePath(`/delivery-notes/${noteId}`);
  revalidatePath("/delivery-notes");
  revalidateTag("delivery-notes", "default");
}

// 3. Suppression d'un Bon de Livraison
export async function deleteDeliveryNote(noteId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) throw new Error("Non autorisé");

  const { success, reset } = await limiters.actions.limit(session.user.id);
  if (!success)
    throw new Error(
      `Trop de tentatives. Réessayez dans ${Math.ceil((reset - Date.now()) / 1000)} secondes.`,
    );

  const validatedId = IdSchema.safeParse(noteId);
  if (!validatedId.success) throw new Error("Identifiant invalide.");

  const note = await prisma.deliveryNote.findFirst({
    where: { id: validatedId.data, userId: session.user.id },
  });

  if (!note) throw new Error("Bon de livraison introuvable");

  await prisma.deliveryNote.delete({ where: { id: validatedId.data } });
  revalidatePath("/delivery-notes");
  revalidateTag("delivery-notes", "default");
}
