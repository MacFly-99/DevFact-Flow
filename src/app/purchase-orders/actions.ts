"use server";

import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { revalidatePath, revalidateTag } from "next/cache";
import {
  CreatePurchaseOrderSchema,
  PurchaseOrderStatusSchema,
  IdSchema,
} from "@/lib/validations";
import { limiters } from "@/lib/rate-limit";

export async function createPurchaseOrder(formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) throw new Error("Non autorisé");

  const { success, reset } = await limiters.actions.limit(session.user.id);
  if (!success)
    throw new Error(
      `Trop de tentatives. Réessayez dans ${Math.ceil((reset - Date.now()) / 1000)} secondes.`,
    );

  const rawData = {
    clientId: formData.get("clientId"),
    taxRate: Number(formData.get("taxRate")),
    items: JSON.parse(formData.get("items") as string),
  };

  const validatedFields = CreatePurchaseOrderSchema.safeParse(rawData);
  if (!validatedFields.success)
    throw new Error(validatedFields.error.issues[0].message);

  const { clientId, taxRate, items } = validatedFields.data;

  const totalHT = items.reduce(
    (acc, item) => acc + item.quantity * item.unitPrice,
    0,
  );
  const taxAmount = totalHT * (taxRate / 100);
  const totalTTC = totalHT + taxAmount;

  const year = new Date().getFullYear();
  const userSuffix = session.user.id.slice(0, 4).toUpperCase();
  const prefix = `BC-${year}-`;

  // On récupère le dernier BC créé pour trouver le bon numéro
  const lastOrder = await prisma.purchaseOrder.findFirst({
    where: {
      userId: session.user.id,
      number: { startsWith: prefix },
    },
    orderBy: { createdAt: "desc" },
    select: { number: true },
  });

  let nextNumber = 1;
  if (lastOrder) {
    // On extrait la partie centrale du numéro (ex: "BC-2026-003-USER" -> "003")
    const parts = lastOrder.number.split("-");
    if (parts.length >= 3) {
      nextNumber = parseInt(parts[2], 10) + 1;
    }
  }

  const orderNumber = `${prefix}${String(nextNumber).padStart(3, "0")}-${userSuffix}`;

  await prisma.purchaseOrder.create({
    data: {
      number: orderNumber,
      clientId: clientId,
      total: totalHT,
      taxRate: taxRate,
      taxAmount: taxAmount,
      totalTTC: totalTTC,
      userId: session.user.id,
      items: {
        create: items.map((item) => ({
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
      },
    },
  });

  revalidatePath("/purchase-orders");
  revalidateTag("purchase-orders", "default");
  return { success: true };
}

export async function updatePurchaseOrderStatus(
  orderId: string,
  newStatus: string,
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) throw new Error("Non autorisé");

  const { success, reset } = await limiters.actions.limit(session.user.id);
  if (!success)
    throw new Error(
      `Trop de tentatives. Réessayez dans ${Math.ceil((reset - Date.now()) / 1000)} secondes.`,
    );

  const validatedId = IdSchema.safeParse(orderId);
  const validatedStatus = PurchaseOrderStatusSchema.safeParse(newStatus);
  if (!validatedId.success || !validatedStatus.success)
    throw new Error("Données invalides.");

  const order = await prisma.purchaseOrder.findFirst({
    where: { id: validatedId.data, userId: session.user.id },
  });

  if (!order) throw new Error("Bon de commande introuvable");

  if (order.status === "CONFIRMED") {
    throw new Error("Un bon de commande confirmé ne peut plus être modifié.");
  }

  await prisma.purchaseOrder.update({
    where: { id: validatedId.data },
    data: { status: validatedStatus.data },
  });

  revalidatePath(`/purchase-orders/${orderId}`);
  revalidatePath("/purchase-orders");
  revalidateTag("purchase-orders", "default");
}

export async function deletePurchaseOrder(orderId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) throw new Error("Non autorisé");

  const { success, reset } = await limiters.actions.limit(session.user.id);
  if (!success)
    throw new Error(
      `Trop de tentatives. Réessayez dans ${Math.ceil((reset - Date.now()) / 1000)} secondes.`,
    );

  const validatedId = IdSchema.safeParse(orderId);
  if (!validatedId.success) throw new Error("Identifiant invalide.");

  const order = await prisma.purchaseOrder.findFirst({
    where: { id: validatedId.data, userId: session.user.id },
    include: { deliveryNotes: true },
  });

  if (!order) throw new Error("Bon de commande introuvable");

  if (order.status === "CONFIRMED") {
    throw new Error("Impossible de supprimer un bon de commande confirmé.");
  }

  if (order.deliveryNotes.length > 0) {
    throw new Error(
      "Impossible de supprimer ce bon de commande car il est lié à un ou plusieurs bons de livraison.",
    );
  }

  await prisma.purchaseOrder.delete({ where: { id: validatedId.data } });
  revalidatePath("/purchase-orders");
  revalidateTag("purchase-orders", "default");
}
