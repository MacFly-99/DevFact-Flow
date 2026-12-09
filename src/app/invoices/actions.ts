"use server";

import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { revalidatePath, revalidateTag } from "next/cache";
import {
  InvoiceStatusSchema,
  IdSchema,
  CreateInvoiceSchema,
} from "@/lib/validations";
import { limiters } from "@/lib/rate-limit";

// 1. Création manuelle d'une facture
export async function createInvoice(formData: FormData) {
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

  const validatedFields = CreateInvoiceSchema.safeParse(rawData);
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
  const prefix = `FAC-${year}-`;

  // Récupération du dernier numéro de facture
  const lastInvoice = await prisma.invoice.findFirst({
    where: { userId: session.user.id, number: { startsWith: prefix } },
    orderBy: { createdAt: "desc" },
    select: { number: true },
  });

  let nextNumber = 1;
  if (lastInvoice) {
    const parts = lastInvoice.number.split("-");
    if (parts.length >= 3) nextNumber = parseInt(parts[2], 10) + 1;
  }
  const invoiceNumber = `${prefix}${String(nextNumber).padStart(3, "0")}-${userSuffix}`;

  await prisma.invoice.create({
    data: {
      number: invoiceNumber,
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

  revalidatePath("/invoices");
  revalidateTag("invoices", "default");
  return { success: true };
}

// 2. Changement de statut
export async function updateInvoiceStatus(
  invoiceId: string,
  newStatus: string,
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) throw new Error("Non autorisé");

  const { success, reset } = await limiters.actions.limit(session.user.id);
  if (!success)
    throw new Error(
      `Trop de tentatives. Réessayez dans ${Math.ceil((reset - Date.now()) / 1000)} secondes.`,
    );

  const validatedId = IdSchema.safeParse(invoiceId);
  const validatedStatus = InvoiceStatusSchema.safeParse(newStatus);
  if (!validatedId.success || !validatedStatus.success)
    throw new Error("Données invalides.");

  const invoice = await prisma.invoice.findFirst({
    where: { id: validatedId.data, userId: session.user.id },
  });

  if (!invoice) throw new Error("Facture introuvable");
  if (invoice.status === "PAID")
    throw new Error("Une facture payée ne peut plus être modifiée.");

  await prisma.invoice.update({
    where: { id: validatedId.data },
    data: { status: validatedStatus.data },
  });

  revalidatePath(`/invoices/${invoiceId}`);
  revalidatePath("/invoices");
  revalidateTag("invoices", "default");
}

// 3. Suppression d'une facture
export async function deleteInvoice(invoiceId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) throw new Error("Non autorisé");

  const { success, reset } = await limiters.actions.limit(session.user.id);
  if (!success)
    throw new Error(
      `Trop de tentatives. Réessayez dans ${Math.ceil((reset - Date.now()) / 1000)} secondes.`,
    );

  const validatedId = IdSchema.safeParse(invoiceId);
  if (!validatedId.success) throw new Error("Identifiant invalide.");

  const invoice = await prisma.invoice.findFirst({
    where: { id: validatedId.data, userId: session.user.id },
  });

  if (!invoice) throw new Error("Facture introuvable");
  if (invoice.status === "PAID")
    throw new Error("Une facture payée ne peut pas être supprimée.");

  await prisma.invoice.delete({ where: { id: validatedId.data } });
  revalidatePath("/invoices");
  revalidateTag("invoices", "default");
}
