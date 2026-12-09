import { NextRequest, NextResponse } from "next/server";
import { renderToStream } from "@react-pdf/renderer";
import { PdfDocument } from "@/lib/pdf/document-template";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import React from "react";
import { z } from "zod";

const PdfParamsSchema = z.object({
  id: z.string().uuid("L'ID du document est invalide."),
  type: z.enum(["quote", "invoice", "purchase_order", "delivery_note"]),
  variant: z.enum(["client", "internal"]).default("client"),
});

export async function GET(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user?.id)
      return new NextResponse("Non autorisé", { status: 401 });

    const searchParams = req.nextUrl.searchParams;
    const rawParams = {
      id: searchParams.get("id"),
      type: searchParams.get("type"),
      variant: searchParams.get("variant") || "client",
    };

    const validatedParams = PdfParamsSchema.safeParse(rawParams);
    if (!validatedParams.success) {
      return new NextResponse("Paramètres invalides", { status: 400 });
    }

    const { id, type, variant } = validatedParams.data;

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });
    if (!user)
      return new NextResponse("Utilisateur introuvable", { status: 404 });

    const issuer = {
      companyName: user.companyName,
      companyAddress: user.companyAddress,
      companySiret: user.companySiret,
      companyVat: user.companyVat,
      phone: user.phone,
      email: user.email,
    };

    let documentData;
    let docTypeLabel:
      | "DEVIS"
      | "FACTURE"
      | "BON DE COMMANDE"
      | "BON DE LIVRAISON" = "DEVIS";
    let fileName = "";
    let rawExpenses: Awaited<ReturnType<typeof prisma.expense.findMany>> = [];

    if (type === "quote") {
      const quote = await prisma.quote.findFirst({
        where: { id, userId: session.user.id },
        include: { client: true, items: true },
      });
      if (!quote) return new NextResponse("Devis introuvable", { status: 404 });

      if (variant === "internal") {
        rawExpenses = await prisma.expense.findMany({
          where: { quoteId: quote.id },
        });
      }

      documentData = {
        number: quote.number,
        date: new Date(quote.createdAt).toLocaleDateString("fr-FR"),
        status: quote.status,
        client: quote.client,
        items: quote.items,
        total: quote.total,
        taxRate: quote.taxRate,
        taxAmount: quote.taxAmount,
        totalTTC: quote.totalTTC,
      };
      docTypeLabel = "DEVIS";
      fileName = `Devis-${quote.number}${variant === "internal" ? "-INTERNE" : ""}.pdf`;
    } else if (type === "invoice") {
      const invoice = await prisma.invoice.findFirst({
        where: { id, userId: session.user.id },
        include: { client: true, items: true, quote: true },
      });
      if (!invoice)
        return new NextResponse("Facture introuvable", { status: 404 });

      const dueDate = new Date(invoice.createdAt);
      dueDate.setDate(dueDate.getDate() + 30);

      if (variant === "internal" && invoice.quoteId) {
        rawExpenses = await prisma.expense.findMany({
          where: { quoteId: invoice.quoteId },
        });
      }

      documentData = {
        number: invoice.number,
        date: new Date(invoice.createdAt).toLocaleDateString("fr-FR"),
        dueDate: dueDate.toLocaleDateString("fr-FR"),
        status: invoice.status,
        client: invoice.client,
        items: invoice.items,
        total: invoice.total,
        taxRate: invoice.taxRate,
        taxAmount: invoice.taxAmount,
        totalTTC: invoice.totalTTC,
      };
      docTypeLabel = "FACTURE";
      fileName = `Facture-${invoice.number}${variant === "internal" ? "-INTERNE" : ""}.pdf`;
    } else if (type === "purchase_order") {
      const order = await prisma.purchaseOrder.findFirst({
        where: { id, userId: session.user.id },
        include: { client: true, items: true },
      });
      if (!order)
        return new NextResponse("Bon de commande introuvable", { status: 404 });

      documentData = {
        number: order.number,
        date: new Date(order.createdAt).toLocaleDateString("fr-FR"),
        status: order.status,
        client: order.client,
        items: order.items,
        total: order.total,
        taxRate: order.taxRate,
        taxAmount: order.taxAmount,
        totalTTC: order.totalTTC,
      };
      docTypeLabel = "BON DE COMMANDE";
      fileName = `BC-${order.number}.pdf`;
    } else {
      const note = await prisma.deliveryNote.findFirst({
        where: { id, userId: session.user.id },
        include: { client: true, items: true },
      });
      if (!note)
        return new NextResponse("Bon de livraison introuvable", {
          status: 404,
        });

      documentData = {
        number: note.number,
        date: new Date(note.date).toLocaleDateString("fr-FR"),
        status: note.status,
        client: note.client,
        items: note.items,
      };
      docTypeLabel = "BON DE LIVRAISON";
      fileName = `BL-${note.number}.pdf`;
    }

    const expenses = rawExpenses.map((exp) => ({
      description: exp.description,
      montant: exp.montant,
      categorie: exp.categorie,
      date: new Date(exp.date).toLocaleDateString("fr-FR"),
    }));

    const stream = await renderToStream(
      <PdfDocument
        type={docTypeLabel}
        {...documentData}
        issuer={issuer}
        expenses={expenses}
        variant={variant}
      />,
    );

    const chunks: Uint8Array[] = [];
    for await (const chunk of stream) {
      chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
    }
    const buffer = Buffer.concat(chunks);

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
      },
    });
  } catch (error) {
    console.error("Erreur génération PDF:", error);
    return new NextResponse("Erreur interne", { status: 500 });
  }
}
